---
kind: blog
title: "When a Bedrock update changes the protocol"
description: "The 1.26.70 review illustrates why schemas, codecs and tests need to be tracked together."
category: technology
topics: [minecraft, bedrock, protocol, testing]
translationKey: protocol-update
path: /en/posts/when-a-bedrock-update-changes-the-protocol/
date: "2026-12-27"
order: 24
---

## What changed in the release

The BES review of Bedrock 1.26.70 moved the selected baseline from protocol 2225 to 2259. Its stable changelog comparison lists 35 packet entries, with seven added, two removed and 26 changed. That is a count of changed entries, not a count of server defects. Even one new trailing byte can expose a mismatch in an older reader. The [1.26.70 review](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md) records the evidence and decisions for the changes.

Start by separating game version, protocol number and codec revision. The game version serves users and login metadata. The protocol number selects a wire layout. The codec revision identifies an implementation of that layout. Two game releases can share a protocol while changing metadata. A library revision can fix an implementation without changing the protocol number. Recording only one of the three makes a result difficult to reproduce.

## Read sources according to what they establish

A Mojang schema release describes the published definition at a particular revision. Go and Java codecs show how two implementations interpret it. A capture shows what one session exchanged. A fork and its upstream are not independent confirmations. Two generated implementations may also share the same underlying assumption.

For each claim, record its URL, commit, protocol version and evidence type. When sources disagree, identify the field and affected bytes and explain the decision. Without a live sample, the conclusion may remain a comparison of definitions. One successful session against a particular server does not make every optional behavior of that server a protocol requirement. The [update procedure](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) describes the evidence requirements.

## NetworkSettings and one trailing byte

At protocol 2259, NetworkSettings adds a uint8 after the client throttle scalar. The review records Default as 0, Fast as 1 and Balanced as 2. An older reader may finish the fields it knows while leaving a byte unread. An older writer may omit the required byte. A test that only checks the returned object type can miss both problems.

Use a byte fixture independent of the writer under test. Read it, assert the new field and check remaining input. Then write each known value and compare it with its fixture. Truncate the input before the final byte to check that the reader reports insufficient data. Do not invent a meaning for values outside the documented set.

## A boolean cannot preserve a bitset

ResourcePackStack changes the editor-pack inclusion flag to an editor-pack type bitset. Both may occupy one byte, but the meanings differ. A boolean retains only two states. Converting every nonzero value to true can discard bits that the model does not represent. Tests using only zero and one may pass while other combinations are lost.

Use synthetic fixtures with multiple bits set and require their preservation through a round trip. Name only bits established by the source. A display can retain both the raw value and its interpretation. A later version may then understand a newly named bit without reconstructing the original data.

## Optional fields have several states

Transfer may append loading-screen UI options with independently optional values. An absent structure, a present structure with a missing member and a present member with its default value need separate representation. If the data model collapses them, a writer cannot reproduce the distinction it read.

Build a small fixture matrix. Include a missing structure, a present structure without a member and a structure with an explicit value. For each case check presence, value and consumed length. If a forwarding path rewrites the transfer destination, separately assert the permitted destination change and preservation of the options. Successful serialization does not establish correct routing.

## New and removed IDs

The review lists new IDs from 361 through 367, covering Chat and packets related to music, armor visibility and virtual containers. IDs 166 and 167 are removed from the old registration. When updating a packet pool, check the intended direction. An ID present in one version need not be valid in every direction or version.

For a removed ID, preserve unrecognized bytes as unknown rather than decoding them with the old type. A fixture should show that the old serializer is no longer selected. For a new ID, test registration and layout. Adding a name to an ID table does not establish that the payload codec works.

## Unions and strings

ClientboundAttributeLayerSync adds a string value variant. The review records the value and override strings in its operation data. A union reader selects a branch using a discriminator. Choosing the wrong branch can make the next length appear invalid, so the eventual error may occur far from the original mistake.

Create fixtures for the old branch and the new branch, then compare consumed lengths. When an operation is an enum serialized as a string, check the exact wire string. Do not substitute the programming language's enum ordinal. Preserve the original data and report the reader's limit if an unfamiliar label appears.

## Metadata changes are not wire changes

The BES documentation describes 1.26.62 and 1.26.66 as metadata extensions with protocol 2225 unchanged. Updating an advertised version in such a case does not by itself require a packet layout change. Conversely, when the protocol changes to 2259, editing only the version string produces a client claiming the new version while still writing old bytes.

Use separate columns for metadata and wire changes. A login test may require correct metadata even when the codec is unchanged. A serializer test needs a fixture exercising the new field. A test that only reads the version command cannot detect a missing packet field.

## Keep old captures interpretable

Capture v1 has a schema version separate from the protocol version. This allows codec changes without replacing the storage format. When reading an old capture, select the interpretation using session metadata. If producing a new decoded view, record the new codec revision and retain the original byte reference. Do not overwrite the old interpretation and erase the history of the change.

If a new reader finds unread bytes, distinguish damaged input from an earlier codec limitation. Reading the same fixture with two revisions can narrow the cause. A difference in JSON does not itself establish that the wire bytes changed. The [capture contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) describes representations and error states.

## A review procedure

First pin the baseline, official source and implementations of different origin where possible. Make separate claims for IDs, fields, order, types and presence conditions. Each claim needs a source and a test that could fail. Keep preview-only definitions outside the stable baseline until an explicit decision is made.

After changing a codec, run read and write fixtures, check unread bytes and try truncated inputs. Run the relevant compatibility tests. When a live session is needed, use an authorized target and record binary revision, server, route and stopping point. One session reaching spawn does not establish support for all servers.

## Resolve disagreement without voting

Suppose a schema places a field after a list while a codec places it before the list. Do not choose by counting repositories with the same code. Determine whether they share a generator. Compare fixtures, revision history and authorized capture evidence. If the conflict remains unresolved, mark the claim unconfirmed and preserve the original bytes.

A useful discrepancy report identifies the first difference and its consequences for later fields. It also names evidence that would change the decision. A single capture containing default values may not distinguish two layouts. A fixture with a nondefault value or another suitable observation may be needed.

## What belongs in the change table

For NetworkSettings, a row can record packet ID 143, protocol 2259, the position after the client throttle scalar, the uint8 type and the three values identified by the review. The primary definition is the pinned Mojang release. Two codecs provide corresponding serialization evidence. The row should identify the missing byte in the earlier layout and tests for incomplete input. A source that names a field without describing its type cannot establish its width alone.

For ResourcePackStack, the important change is from boolean to bitset. Record the bits identified by the source and how other bits are preserved. Equal width does not imply an equal contract. A test using only zero and one cannot distinguish the models. Include a synthetic value with multiple bits set and check the output byte.

## Separate layout errors from registration errors

A new packet can be registered under the correct ID while its serializer is wrong. Conversely, a serializer can work when called directly while the pool selects the wrong type for a direction. Test ID and direction selection separately from fixture decoding. For a removed ID, check unknown handling and byte preservation. A round trip of an already constructed object will not detect a registration error.

Consider a fixture carrying ID 166 under baseline 2259. The review says the old registration was removed. The test should establish that the reader does not return the old AddVolumeEntity type. It does not establish that every payload with that ID is valid in another version. It checks the pool selected for the current baseline.

## Test a field after a list

In TextPacket, the MessageAndParams variant adds a Queue flag after its parameter list. An empty list and a list with several elements place the flag at different offsets. Use both fixtures to detect a reader that assumes a fixed position. Test true and false and check that the final byte is consumed. A writer and reader that both omit the flag can still pass their own round trip.

Truncate the fixture immediately before the flag. The reader should report insufficient input according to that version's contract. Silently defaulting to false can conceal a truncated packet. Document when a field is required and when it is genuinely optional. These cases cannot automatically share the same end-of-input rule.

## Test a string union

For the string branch of ClientboundAttributeLayerSync, the review records value and override strings. A fixture should use distinct nonempty strings so a swapped order is visible. Check the discriminator before checking the strings. If the reader selects a numeric branch, a later length error may direct the investigation to the wrong field.

When an operation is encoded as a string, the fixture needs the exact wire spelling established by the source. Go or Java enum names may differ. Check the documented behavior for an unknown label. If the contract is unclear, record the question before assigning the value to a default branch.

## Compare versions with controlled inputs

Create one fixture for the old layout and another for the new layout. Run the matching reader on each and verify values and consumed length. Then deliberately give the new fixture to the old reader as a diagnostic experiment. It may fail, leave bytes unread or return an object without the new field. The aim is to identify mismatch symptoms. The old reader need not understand the new protocol.

A results table can record fixture origin, reader revision, input length, consumed length and status. If the old reader returns success with bytes remaining, retain both facts. A full-consumption check is useful where the contract requires it. Do not apply it to a container that also holds the next packet.

## Preserve observation hooks when replacing dependencies

BES uses a composite codec with local patches. Before replacing a dependency, inventory the patches. For each one, record its purpose, code path and protecting test. A new upstream serializer may implement the layout correctly while omitting the project's capture hook. A codec-only test will not detect that loss.

After the update, run an integration path with a synthetic fixture. Inspect raw, decoded and error events as appropriate. Compare representation and connection context with the capture contract. A missing hook may leave the session apparently functional while making later investigations incomplete.

## Evaluate a live run

An authorized session reaching spawn provides evidence for that target, route, revision and time. Record authentication, resource packs and spawn separately. If the session stops, retain the incomplete report and the last observed stage. Do not edit metadata to turn the result into a pass. For transfer paths, record the initial target and subsequent hop separately.

When a live result differs from a fixture, revisit the fixture assumptions. The server may have selected an optional branch that the sample did not cover. A connection-state problem may also precede the packet. A small capture with complete context is often more useful than a large byte dump without stage information.

## Hand over the change

The handoff should identify old and new baselines, pinned schema and codec sources, changed IDs and unresolved claims. For each claim, name the fixture and actual test command. Separate build checks, local tests and live sessions. If live testing is unavailable, mark it unperformed and specify what authorization or environment would be needed.

For unresolved source disagreements, preserve original bytes and limit the supported path. The next reader needs to know which parts can be relied on and which remain hypotheses. A provisional decision that can be checked is more useful than a broad support label without a record of what was confirmed.

## Handoff to an agent

Give the agent a set of pinned claims, a baseline and the permitted edit scope. Ask for changed files, fixtures, commands and actual results. Separate local tests, schema comparison and live validation. If an account or authorized target is unavailable, mark live validation as unperformed.

Preserve local patches when updating a dependency. A library replacement can remove observation hooks that serializer tests do not cover. Compare the patch inventory, run capture tests and check that byte boundaries are still recorded correctly. A successful build alone cannot establish completion.

## Review the first differing byte

For a minimal fixture, annotate offsets before and after the changed field. If the old layout consumes four bytes and the new layout consumes five, every following offset can shift. The first mismatch is often more informative than the final error. Show both lengths and the remaining input at the mismatch.

A writer and reader from the same implementation can agree on an incorrect layout. Compare against an independently sourced fixture as well as a round trip. Record how the fixture was obtained so reviewers can distinguish a source-derived example from captured traffic. If no independent fixture exists, state that limitation explicitly.

## An error can appear after the first mismatch

Imagine an old reader expecting a length-prefixed list. A new layout inserts a field before that list. If the new byte happens to look like a small valid length, the old reader may continue and fail much later. The reported error location is far from the first mismatch. Record offsets before each read and find the first operation where the readers consume different amounts.

A minimal fixture should contain two distinct elements so a swapped order is visible. Add an empty list and truncated input. Compare the results with the pinned schema. If the only fixture was generated by the writer under test, record that limitation on its independence.

## A release watcher does not update a codec

The BES documentation describes a watcher that reports schema releases. Its report is a signal for review. A new tag may retain the protocol number or change metadata only. When a notification arrives, check whether the tag is stable or a preview. Open the exact commit behind it, compare schemas and record the actual protocol value before identifying claims that need implementation changes.

An automatically created issue cannot establish that a serializer change is correct. A dependency update also requires an inventory of local observation patches. Run the integration path to confirm that raw, decoded and error events still appear at the correct boundaries.

## Bound the conclusion

A passing fixture set establishes the cases it exercised. A live capture reaching spawn does not establish post-spawn behavior. If behavior changes after an update, inspect input, version selection, pool registration, serialization and session context in order. Keep changes separable so the responsible step can be identified.

If the issue cannot be reproduced, retain the conditions tested and open hypotheses. A server-specific branch may conceal a general codec defect. Before adding one, establish that the behavior is specific and create a fixture that distinguishes the cases.

## Revisit the decision later

A useful review has a date, revision and rationale. When new evidence appears, a reader can see what the earlier decision relied on. If an independent implementation fixes a discrepancy, update the comparison and add a fixture that distinguishes the interpretations. Preserve the history so older reports retain their context.

Avoid replacing every version number in the documentation with the new value. A historical example needs its original baseline. Update statements about the current baseline only after checking the corresponding sources. For an old capture, session metadata remains the basis for choosing a codec even when the current tool supports another version.

A fixture containing only default values may not distinguish two layouts. Choose a nondefault value when the contract permits it. If both layouts still produce the same result, record that the fixture does not distinguish them. Add another case before using it as evidence for the field order.
A minimal matrix for a trailing byte has four rows. The first uses a known value of zero, the second uses one, the third uses two and the last removes the byte. The first three check the value and full input consumption. The last checks insufficient input. If the contract permits unknown values, add a row checking preservation of the raw value. Do not invent a rejection rule when the source does not specify one.

For a pool test, hold direction fixed and then exercise the same ID in the opposite direction according to the actual registration. Obtain expectations from the versioned source rather than the packet name. A name suggesting a client action is not proof of its permitted direction.

Store the matrix with the fixture origin. A reviewer should be able to tell which rows come from a published definition and which are synthetic boundary cases. This makes a later protocol update easier to review because the expected behavior has a visible basis.
