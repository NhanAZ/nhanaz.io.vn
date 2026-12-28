---
path: /en/library/minecraft/bedrock/protocol/
kind: wiki
title: "Minecraft Bedrock protocol"
description: "Communication layers and how to interpret Bedrock protocol versions."
category: technology
topics: [minecraft, bedrock, protocol, networking]
translationKey: bedrock-protocol
order: 22
---

## Scope of the Bedrock protocol

The Bedrock protocol defines messages exchanged to establish a session and update game state. Looking up a packet requires the protocol version, direction and session stage. The game name shown to a player is only part of the context. A packet with the same name can have a different layout across revisions.

This page uses the BES review baseline of 1.26.70, protocol 2259. It is a pinned documentation baseline, not a claim that this is always the latest release. The [protocol review](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md) records official sources and the disagreements resolved in that review.

## Layers and responsibilities

Transport carries the library's data. On a RakNet route, messages can be divided into datagrams and reassembled. The Bedrock layer processes batches according to compression and encryption state, separates packets and passes payloads to a codec. The codec turns bytes into typed fields.

When analyzing data, record its boundary. A datagram has transport headers, a packet has a Bedrock header and a decoded tree is an interpretation. A blob without a representation does not establish whether its first byte is a packet ID. The [capture contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) defines the stored representations.

## Sessions and the proxy sides

A terminating proxy has two separate sessions. The downstream client and upstream server negotiate independently. A packet read on one side can be processed and written to the other. Do not merge connection IDs merely because events are close in time.

For a startup failure, identify which side reached which milestone. An upstream pack receipt does not establish downstream application. If a transfer creates a new hop, retain a separate identity and milestones for that hop.

## Version metadata

The game version is a string used in metadata. The protocol number selects a wire layout. The codec revision identifies the implementation. Record all three in a report. A codec correction can retain the same protocol, while a game release can change metadata only.

The BES version command reports the baseline compiled into the binary. For reproduction, retain the binary's commit as well. A version name alone can make two builds with different patches look identical.

## Negotiation and state

A session does not begin in an authenticated state. It can pass through transport setup, parameter negotiation, authentication, pack exchange and world initialization. The detailed order depends on version and connection path. A packet with valid bytes may still be inappropriate for the current state.

Record milestones before and after the packet. If the failure occurred before NetworkSettings, a chunk hypothesis is premature. If spawn occurred but a screen renders incorrectly, a protocol client cannot establish the retail client's rendering behavior.

## Packet pools and direction

An ID maps to a type through the versioned, directional pool. A type name does not settle every case. For an unknown ID, retain the payload and context. A packet removed from a newer pool may still occur in an older capture.

The 2259 review records removal of the old registrations for IDs 166 and 167. Readers for 2225 and 2259 can therefore select differently for the same ID. Choose the codec from the session, not the newest version installed on the analysis machine.

## Conditional fields

An optional field must distinguish absence from presence with a default value. If the model stores only the value, a writer may not know whether to emit a presence flag. In nested structures, individual members can have their own presence conditions.

The 2259 review describes loading-screen UI options in Transfer. Test an absent structure, a present structure with an absent member and a member with an explicit value. Check consumed bytes and values. A round trip using the same writer may miss a field omitted by both sides.

## A type change at the same width

ResourcePackStack changes an editor-pack flag to a bitset. One byte can represent multiple combinations. Converting every nonzero value to true loses other bits. Test a value with several bits set and check that the writer preserves the byte under the contract.

An enum may also be serialized as a string rather than a language-level ordinal. Read the wire definition before using the internal enum value. For an unknown value, retain the original data and the reader's documented status.

## Reading NetworkSettings

In the 2259 review, NetworkSettings adds a uint8 after the client throttle scalar. The listed values are Default 0, Fast 1 and Balanced 2. An old reader can leave a byte unread; an old writer can omit it. An object-type assertion can miss both defects.

Create a fixture with the final byte and another truncated before it. Check value, consumed length and insufficient-input behavior. If reader and writer both omit the field, their own round trip may still pass. Compare against a versioned definition and an independent implementation.

## Compression and encryption depend on state

Transport bytes can remain compressed or encrypted depending on session state. A packet hook after processing exposes a different representation. Do not compare sizes across boundaries as though they share a unit. A batch may contain several packets.

For traffic measurements, select a layer and direction. An application batch after RakNet reassembly cannot establish the number of UDP datagrams. Optional socket observation has a separate contract. The [datagram decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md) records its limits.

## Events and ordering

Capture sequence defines the recorded order. UTC helps correlate external logs. Monotonic elapsed time measures intervals within the process. Nanosecond values are decimal strings to avoid precision loss in limited numeric environments.

Equal timestamps do not make two events identical. When a parent sequence exists, use the relationship established by the producer. Without a parent, a time-based association is an inference and should be labeled. Do not reorder the entire stream by wall time.

## Read an unfamiliar packet

First establish capture schema, protocol and direction. Determine whether the producer stored a body or a header and body. Use the matching codec, recording consumed and remaining bytes. Retain the original bytes if decoding fails.

If the error appears in the last field, inspect the first offset that differs from the reference. A misread length prefix can shift every following field. Create a minimal fixture with distinct field values to reveal swaps. Keep account data out of public fixtures.

## Compare sources

Mojang supplies published schema definitions. gophertunnel and Cloudburst are implementations for comparison. Check revisions and code generation origins before treating two results as independent. A live capture establishes only the values present in that session.

The 1.26.70 review records a disagreement between a developer note and the packet table for MusicPlaybackFailure. The choice of ID 365 follows the specific packet schema and two codecs. Recording the disagreement explains why the prose value was not selected.

## Confirm a claim at the right boundary

An ID claim needs an ID source and pool check. A field-order claim needs a fixture that distinguishes layouts. A session-behavior claim needs the corresponding state observation. One kind of evidence cannot establish all three.

If no live sample exists, say the schema was compared and live behavior remains untested. If one server was exercised, identify the server and revision. A test through spawn does not establish post-spawn gameplay.

## Update a codec safely

List added, removed and changed IDs. For each field record type, order, presence condition and source. Test reading, writing, truncated input and boundary values. Preserve unknown data under the capture contract.

When updating a library, inventory local observation patches. A new codec can serialize correctly while omitting a capture hook. Run integration checks for raw, decoded and error events. The [update procedure](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) describes the comparison steps.

## Work through a mismatch

Suppose reader A finishes a structure with one byte remaining and reader B consumes all input. First check that both received the same bytes at the same boundary. If B already removed a header, their lengths are not directly comparable. With identical input, compare reads by offset.

If the extra byte is a new field under the schema, add a fixture for it. If its meaning remains unknown, retain the unexplained region. A trailing byte does not by itself prove the server sent invalid data. Report version, ID and first differing read.

## Handoff to an agent

Give a specific question, pinned sources and permitted edit scope. Ask for input hash, version, direction, sequence, consumed bytes and test results. Separate observations from causal inferences.

If the question needs unavailable server-side data, name the missing evidence. Do not replay packets or contact unauthorized targets to fill the gap. A suitable synthetic fixture is often enough to check the local codec.

## Reference limits

This page describes the pinned baseline and a method for checking it. Preview definitions can differ from stable releases. Version numbers are historical facts from the review and need rechecking for a new baseline.

When opening an old capture, preserve its metadata and create a separate decoded view with the new revision if needed. Do not overwrite original bytes. Later interpretations should remain traceable to the original data.

## A reproducible lookup

For a packet lookup, record the release tag, immutable source revision, packet ID and direction. Add the field order and any presence conditions. Note whether the source is a definition, an implementation or a captured observation. If two sources share a generator, record that dependency.

A reviewer should be able to select a fixture and repeat the read without guessing which version was intended. Keep the expected value and consumed length beside the fixture. If a later revision changes the layout, add a new row rather than overwriting the historical interpretation.

## Record the milestones

A startup report can record transport open, negotiated parameters, authentication, pack processing, spawn and closure. Each milestone needs its own evidence. A pack offer establishes that a list was sent. An archive on disk establishes storage under the recorder's contract. It does not establish that the client applied it.

When a milestone is absent, check whether the recorder could observe it. A packs-only session does not aim for spawn. A capture started midway through a session may omit initialization. Use not applicable or unknown where appropriate. A failure requires a test condition and adequate observation scope.

## Packet identity and event identity

A packet ID selects a message type in codec context. A sequence identifies one recorded observation. Two packets with the same ID can contain different values. Two events at different boundaries can describe the same logical content. Before counting, specify whether the unit is an ID occurrence, raw event or decoded view.

A discrepancy report can include ID, sequence, direction, connection and revision. If a parent sequence exists, check the referenced event. Without an explicit link, label a temporal association as inference. Adjacent lines are not automatically a request and response.

## Build a field comparison

For each field, record wire type, order, presence condition and source. A string may have a length prefix, and byte length can differ from the number of Unicode characters. Use the matching reader to establish consumed bytes. Do not calculate offsets from the displayed JSON string length.

For a list, record the count encoding and allocation limit. Test an empty list, one element and several elements. If another field follows the list, these cases expose a reader using a fixed offset. For truncated input, check that the failure occurs when an operation requires unavailable bytes.

## Separate definition from implementation policy

A published schema describes layout. An implementation can add connection policy. Skipping the download of certain packs is not automatically a wire rule. The 1.26.70 review excluded an upstream exemption-list change from the protocol port because it changed behavior outside the schema.

When reading a library, distinguish ID registration, serialization and session policy. A change in one does not establish that the others must change. Record a decision and rationale for each. This reduces the risk of importing unrelated behavior during a codec update.

## Resolve conflicting sources

The review found a difference between a developer note and a specific packet schema for MusicPlaybackFailure. The schema and two codecs selected 365; the note said 364. The review selected 365 and retained the discrepancy. In that release table, 364 was already assigned to another packet.

For a similar conflict, establish release scope and source origin. Compare the ID table with the serializer and direction. If the evidence remains insufficient, mark the claim unconfirmed. Avoid changing a whole pool based on a prose sentence when the structural source disagrees.

## Test version selection

Create old and new fixtures for a packet whose layout changed. Read each with its matching reader and record values and remaining bytes. Then give the new sample to the old reader as a diagnostic case. It may fail or leave bytes unread. The old reader need not understand the new data.

If the old reader returns an object, inspect the remainder before claiming compatibility. If the new reader and writer both omit a field, their own round trip can still pass. An independent fixture based on the schema or another implementation helps detect that shared error.

## From bytes to application state

Successful parsing does not establish application. A message may arrive before the session reaches the required state. For a behavioral test, retain the prior state, message and subsequent milestone. A write observed in the proxy establishes the write boundary only.

A Transfer can require a new connection. Parsing it establishes the advertised destination. To claim a successful transfer, obtain evidence of the new connection and the required milestone on that hop. When a configuration intentionally stops, report that stopping condition.

## A claim record

A minimal record includes protocol, codec revision, packet ID, direction, representation, definition source and fixture. Add read and write results, consumed length and truncated-input behavior. If a live session was tested, record its scope and observed milestone separately.

An agent should keep untested claims in a separate list. A passing fixture does not confirm every optional branch. When updating the reference, name the exact branch exercised so the next reader can see what remains to be checked.

## A worked NetworkSettings check

Take a fixture from the pinned 2259 definition with a known value in the final byte. Record the byte count before decoding. The matching reader should expose the value and consume the complete packet body. Now remove the last byte. The required-field read should fail instead of silently supplying a default. Repeat with the three documented values, checking the writer against the independently prepared bytes.

For the diagnostic comparison, pass the complete new fixture to the older reader. If it returns an object with one byte remaining, record that outcome. The object alone does not establish compatibility. If it fails earlier, compare the first differing read and check whether the input included a header.

For a writer test, avoid relying solely on the matching reader. Both can omit the same field and still round-trip their own output. The independent fixture is the check that connects the implementation to the published layout. Record its origin and the exact source revision.

## IDs in the pinned baseline

The 2259 review lists new IDs 361 through 367 and removal of the old registrations for 166 and 167. The new entries include Chat, music-related packets, armor visibility requests and virtual container open and close. For a lookup table, add direction and concrete type from the source. Do not infer direction from an English name alone.

For an ID no longer registered, retain unknown data under the new baseline. For an old capture, use the old table. A file containing ID 166 does not by itself establish whether it is a removed packet or malformed data. Session metadata and byte provenance determine the interpretation.

## Test a variable-length field sequence

The review records a Queue flag after the parameter list in the MessageAndParams text variant. The flag's offset depends on list length and string lengths. A reader cannot use a fixed offset. Try an empty list and two distinct strings, test both boolean values and check consumed bytes.

If the input ends immediately before a required flag, the reader should report insufficient data under the contract. A writer and reader that both omit the flag can pass their own round trip. An independent fixture detects that shared defect. Compare type and order against the packet-specific schema.

## Types and displayed values

An enum in a program can be serialized as a string. Its internal numeric ordinal need not be its wire value. For the string branch of ClientboundAttributeLayerSync, the review records string values and an operation. Use distinct strings in a fixture to detect a swapped order.

A readable JSON label will not reveal a writer that emits the wrong enum ordinal. Compare bytes under the contract and read them using an independent implementation. For an unknown label, retain the original value and the actual reader status.

## Test a packet in session context

A packet can have a valid ID and layout while arriving in an unsuitable state. A session test needs the prior state and following milestone. A pack offer is not an acknowledgement of completed application. For a transfer, observe the new connection when the authorized test scope permits it.

To distinguish decoding from state failure, retain raw bytes and reader results separately. If the raw route continued despite a failed decoded view, report the bridge observation. It does not establish that the destination application processed the message. Name the missing confirmation and the fixture that can test the local behavior.

## What the protocol table cannot tell you

An ID table does not describe every server policy, account condition, resource pack or world state. Two servers using the same protocol can exercise different optional branches. Record route and configuration before attributing a difference to layout.

An unfamiliar packet can come from another revision, an unsupported variant or invalid input. Preserve context and bytes. Choose the narrowest conclusion the evidence supports, then inspect the appropriate versioned source. A default interpretation can hide the very change the investigation needs to find.
