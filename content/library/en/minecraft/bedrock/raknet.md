---
path: /en/library/minecraft/bedrock/raknet/
kind: wiki
title: "RakNet in Bedrock"
description: "The transport layer's role and the limits of observing Bedrock packets."
category: technology
topics: [minecraft, bedrock, networking, protocol]
translationKey: bedrock-raknet
order: 24
---

## What RakNet does

On a RakNet Bedrock route, this layer organizes data over UDP with reliability and ordering modes. An application message can be split into parts. A datagram is a socket observation; an encapsulated part inside it has its own metadata. A decoded Bedrock packet cannot recover the original datagram sequence.

This page follows the pinned go-raknet adapter in the [datagram observation decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md). The bit details below apply to the reviewed implementation. NetherNet uses a different path. A successful Bedrock connection alone does not establish that it used RakNet.

## Observation boundaries

The library's application transport recorder sees reassembled data on reads and data before fragmentation on writes. It does not see each datagram or the complete UDP headers. Optional RakNet socket recording is a separate observation of bytes returned by reads and bytes attempted on writes to the wrapped socket.

Socket observation is not interface-wide capture. It lacks IP headers and does not establish delivery to the remote application. Record read or write operation, outcome and endpoints. A write attempt may fail. Do not count attempted bytes as successfully sent bytes.

## Datagram flag byte

In the reviewed adapter, bit 0x80 identifies a datagram, 0x40 marks ACK and 0x20 marks NACK. Interpret the flags before selecting the layout of the remaining bytes. An ordinary data layout is not an ACK layout.

A short record may lack a complete header. Retain the original bytes and error status. For an unsupported flag combination, report the unrecognized variant rather than guessing. The [wire-field study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) records the project's parser limits.

## Reliability and encapsulation

The encapsulated header carries reliability in its high bits. The reviewed adapter handles unreliable, unreliable sequenced, reliable, reliable ordered and reliable sequenced classes. The class determines which message, sequence and order indices are present.

Do not read every index for every class. Reading an extra three bytes for an absent field shifts the rest of the input. Ordered or sequenced cases include order context under the contract. Retain direction and connection because the counters are not global identities.

## Numeric types and byte order

The adapter reads certain 24-bit indices in little-endian order. The encapsulated bit length uses a 16-bit big-endian value. Split metadata has its own count, ID and index types and byte orders. One endian rule does not describe the entire datagram.

For example, the three bytes 01 00 00 represent 1 as a little-endian uint24. Read as big-endian, they would represent 65536. For a bit length, check divisibility by eight within the supported parser scope. Do not round an unknown length and continue at the wrong offset.

## ACK and NACK

ACK and NACK contain single-index or range records under the adapter contract. A record count precedes records that represent one index or an inclusive range. Retain ranges rather than expanding them into a potentially large array.

An observed ACK describes the transport boundary at the time of recording. It does not confirm that the game client applied a packet. A NACK alone does not establish the cause of loss. Direction, sequence and observation window remain relevant.

## Splitting and reconstruction

A split message has a split count, split ID and split index. IDs can recur. Offline grouping needs matching connection, endpoints, direction, hop, channel, stage, session, order channel and order index. A shared listener alone cannot establish that fragments belong to one connection.

Check consistent counts, in-range indices and nonconflicting duplicate content. The review records a 512-fragment limit when adapter limits are enabled. Do not allocate from an unchecked count. If a fragment is missing, retain an incomplete group instead of constructing a body.

## Three fragments

Suppose a confirmed group has count 3 and indices arrive in order 2, 0, 1. Combine content by index, not file order. If index 1 appears again with identical content, retain the duplicate observation. If its content differs, report a conflict.

If index 1 never appears, the observed group is incomplete. Some data may lie outside the recording window. Do not claim network loss without appropriate evidence. Even a complete observed group does not establish that the application received or applied the message.

## Ordering and counter wrap

An index has finite width and can wrap. Equal values far apart do not establish one message. Retain connection context and a suitable interval. If a full wrap cannot be disambiguated, report the ambiguity.

Socket read order, capture write order and application processing order can differ. Capture sequence is the recorder's committed order. A timestamp alone does not establish a forwarding relationship. Preserve links that the producer could establish explicitly.

## Parser limits

Check available bytes before every fixed-width field. For range records, validate endpoints and bound the record count before storing them. Do not expand a range merely to count it. Preserve source bytes with errors for short input, unknown variants or unsupported bit lengths.

Only decode reliability classes supported by the reviewed adapter. Another RakNet implementation may use additional variants. A few familiar-looking bytes are insufficient evidence for extending support. Obtain a source and fixture for each branch.

## Read a datagram report

Record representation, direction, endpoints, connection and sequence. Separate read bytes from attempted writes. Inspect parser status and the fields actually established. If a report contains a reconstructed group, trace it to the source datagrams.

Socket totals may include repeated sends. A reassembled body has a different unit. When comparing totals, identify which headers were counted and the interval. Wrapped sockets cannot establish whole-machine bandwidth.

## Enable observation deliberately

Datagram recording is optional because it can collect private traffic, including pre-accept listener traffic. It adds disk and recording cost. Define authorization, purpose and retention before enabling it. Use private storage and check capacity.

Observation must stop before recorder closure and synchronize active callbacks. Surface recording failures rather than presenting a seemingly complete capture. Preserve GUID, bind and MTU settings, and avoid changing other transports merely to add observation.

## Fixtures and handoff

Create small fixtures for a valid header, truncated header, single ACK, NACK range and incomplete split. Check offsets, remaining bytes and status. Include two connections with the same split ID to detect accidental grouping.

For an agent, request source references, parser revision and conclusion limits. An application batch cannot answer an ACK question. If new socket evidence is needed, specify the authorized observation scope instead of inventing headers.

## A worked encapsulated frame

Consider synthetic bytes 60 00 18 01 00 00 02 00 00 00 63 61 74 at the encapsulated boundary, without a datagram header. Under the reviewed adapter layout, 0x60 selects reliable ordered and does not set split. The next two bytes encode 24 bits, or three content bytes. The little-endian message index is 1, the order index is 2, and the order channel is 0. The final three bytes spell cat.

The body starts at offset 10. If a reader skips the order channel, it takes 00 as the first body byte and leaves one byte behind. If it treats the bit length as 24 bytes, the input is short. The example shows why the header class must be selected before reading content. This fixture is not a complete UDP datagram.

## Calculate split overhead

In the adapter, split adds a four-byte count, two-byte ID and four-byte index. This is separate from datagram and encapsulated headers. To estimate fragment count, use the MTU and overhead of the particular implementation path. Dividing body length directly by MTU does not establish the actual count.

In a simplified calculation, if each fragment can carry C bytes and the body has N bytes, the minimum count is N divided by C rounded upward. Establish C from the actual overhead first. The implementation may also impose a fragment limit. A short final fragment still carries its own headers.

## Read an ACK range without expanding it

A range record includes both endpoints. If the first is 100 and the last 104 in a nonwrapping interval, it covers five indices. Retain the endpoints and calculate the count with checked arithmetic. A list of five values is unnecessary when only the count is needed.

For inconsistent endpoints, inspect the versioned contract and report an error or unsupported state. A large range from untrusted input can consume excessive memory if expanded. Bound the number of records and the input size independently. Preserve original records when order matters.

## Check duplicate fragments

Suppose a group with count 3 receives indices 0, 1, 1, 2. Identical bytes for index 1 can represent a repeated observation. Different bytes make the group inconsistent. Retain references to both observations and avoid selecting the later one just because it arrived last.

Even after all indices appear, check the group context. The same split ID and order index on two connections do not form one group. A tuple on a shared listener may be insufficient to establish a connection. Leave the group unresolved when identity cannot be established.

## Handle counter wrap

A 24-bit index ranges from 0 through 16777215. Under the implementation's rules, it can wrap to zero. Ordinary integer comparison places zero below the previous value even when it may be the next index. Ordering requires a window rule and connection context.

Do not infer a complete wrap from sparse observations. Equal indices far apart may span multiple cycles. Report ambiguity when the available milestones cannot distinguish them. Keep the raw indices so another analysis can apply a better-supported interpretation.

## Test truncated records

Take the encapsulated fixture and truncate it before the length, inside the message index, before the channel and within the body. Each case should fail at its corresponding boundary. Record the first missing offset and available byte count.

Also test an unsupported reliability value and a split count above the limit. The parser must not allocate from the count before checking the bound. A preview should label truncation. A contract requiring complete data should return an error. Retain source bytes for a later parser review.

## The adapter's datagram window

The adapter keeps a window with lowest and highest indices and a set of observed entries. Adding an already known index can identify a duplicate. When consecutive entries have been processed, a shift operation removes them and advances the lower boundary. A temporary gap does not by itself establish packet loss.

The reviewed missing-index function also uses elapsed time for entries in the window. A NACK can therefore reflect a receiver decision at a particular time. It is not a physical measurement that a UDP datagram was permanently lost. A late arrival must be interpreted under the window and implementation rules.

## The resend map

The resend map retains unacknowledged packets with their insertion timestamps. On acknowledgement or retransmission, the adapter looks up the index and updates the map. These times belong to the sending process. A single ACK does not establish that the game server applied the payload.

In the reviewed code, the RTT estimate uses delay records within a time window and has a default when no samples exist. Interpret a reported RTT with its calculation method. It cannot be directly compared with an interval between two proxy events if the measurement boundaries differ. [The observation decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md) identifies the adapter scope.

## An out-of-order sequence

Suppose the window has processed through index 99, then observes 100 and 102. Index 101 is currently missing from the observations. If 101 arrives before the receiver marks it missing, the state differs from a late arrival. Socket records show observed read order, but reproducing the queue decision also requires the implementation's rules.

Record datagram sequence, observation time and related ACK or NACK. Without a direct link, label an association as inference. Do not derive whole-network latency from the interval between two log lines.

## Read a sample ACK record

The record section begins with a two-byte big-endian count. In the adapter, a single record has a type byte and one 24-bit index. A range record has two indices. For example, the synthetic single-record body 01 01 00 00 represents a single type and index 1 under the adapter's byte order.

This is only a record, without the datagram flag and record count. If the count declares two records but only one remains, the parser should report insufficient input. A range requires seven bytes before reading its endpoints. Bound any expansion into indices separately from the number of records.

## Compare two counting units

A datagram can contain multiple encapsulated frames, and one message can span multiple datagrams. Datagram count, frame count and message count are distinct. A retransmission can increase socket observations without increasing application messages.

Build separate totals by direction and interval. State whether duplicates and failed write attempts are included. Keep incomplete split groups out of the complete-message total and report their count separately. A group with three rows may still lack an index if one row is a duplicate.

## Test a datagram decoder

Include a valid fixture for each supported reliability class. Check the indices present and the body offset. Truncate input before each field to detect out-of-bounds reads. Add an unsupported variant and a bit length outside the parser's supported scope.

Then test split groups with out-of-order arrival, identical duplicates, conflicting duplicates and a count above the limit. Each case needs a distinct status. Keep bounds on record count, fragment count and total retained bytes independent. Passing the small valid case does not establish safe handling of a large malformed count.

## Preserve the source for later analysis

A decoded datagram is a derived view. Retain original socket bytes, sequence and parser revision. When a later parser supports another variant, derive a new result and record differences. Do not replace the original blob with reassembled content and call it a datagram.

An agent report may contain offsets, fields and hash references while keeping full bytes in authorized storage. If only an application batch was observed, state that limit and stop the ACK question there. A generated header would be an invention rather than evidence.

## Choose fields from the reliability class

The reviewed packet reader extracts reliability from the high three bits of the encapsulated header. Its split flag occupies a separate bit. The reliable classes include a message index. Sequenced classes include a sequence index. Sequenced or ordered classes include an order index and channel. These conditions determine the cursor position before the payload.

For a synthetic comparison, start with the reliable-ordered example and remove its order fields while changing the class to reliable. The expected body offset changes. A parser that always skips the order fields would now consume content as metadata. Check the two fixtures independently and report the first missing byte if the header is truncated.

The adapter's implementation is the source for these conditions. The observation decision describes which variants the offline reader supports. A different RakNet implementation may accept additional forms, so a successful read in one adapter cannot establish universal compatibility. Pin the source revision when comparing behavior.

For an ACK record, first identify the datagram class, then read the record count and the record type. A single record and an inclusive range have different lengths. The reviewed transport implementation bounds acknowledgement processing. An offline report can retain endpoints without expanding them into individual indices, while also bounding the number of records it accepts.

## An offset ledger

For the synthetic frame, offset 0 carries reliability, offsets 1 through 2 the bit length, 3 through 5 the message index, 6 through 8 the order index and 9 the order channel. The body starts at 10. In a tool, half-open ranges can express the body as [10, 13).

If the parser returns three body bytes but its cursor ends at 12, inspect whether it skipped a header byte. If the cursor ends at 13 but the body differs, compare the index values and content. An offset ledger helps locate the first error instead of reporting only the final symptom.

## Classify a possible retransmission

Two datagrams with identical application content need not be the same send. Compare connection, direction, datagram indices and encapsulated metadata. A failed write attempt differs from a successful write. A repeated observation may also result from recording at two boundaries.

To claim that the implementation retransmitted, obtain evidence from its resend path or an index relationship justified by the contract. ACK or NACK plus matching bytes may still leave ambiguity. Retain plausible alternatives when the observation cannot distinguish them.

## Observation and simulation

An offline analyzer can reconstruct the fragments it observed. It does not have the peer's entire queue state. Successful reconstruction establishes consistency under the selected grouping rule. It does not establish that the peer assembled the message or that the application read it.

If simulating a receive window, record assumptions about time and initial state. A capture starting midway through a session may omit that state. A simulation starting with an empty window cannot be presented as the actual history of the connection.

## Preserve socket behavior while observing

A wrapper needs to preserve the methods and attributes used by the transport, including bind and GUID context. If observation changes socket behavior, the measurement can introduce the difference it is meant to explain. Exercise both enabled and disabled recording paths in a controlled fixture.

During shutdown, stop new callbacks and synchronize callbacks still using the recorder under its contract. Surface write failures. A capture that continues silently after a recording error can mislead a reader into treating missing datagrams as observed absence.

## Hand off a reproducible result

A report can retain a table of sequence, direction, frame class, offset, indices and reconstruction status. Link each row to its source blob in authorized storage. Record parser revision and enabled limits. Keep private addresses out of public examples.

If a problem appears only in an unsupported variant, construct a minimal synthetic fixture for the structure under review. Confirm the relevant definition before adding a branch. A new test should establish that the old parser stopped clearly and that the new parser accepts only the reviewed variant.
