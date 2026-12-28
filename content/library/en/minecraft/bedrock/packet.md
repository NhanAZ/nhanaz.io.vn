---
path: /en/library/minecraft/bedrock/packet/
kind: wiki
title: "Bedrock packet structure"
description: "How packets, fields and evidence of byte boundaries differ."
category: technology
topics: [minecraft, bedrock, protocol, capture]
translationKey: bedrock-packet
order: 23
---

## Where a packet sits

A Bedrock packet is a typed message with a payload in a communication session. It is distinct from a UDP datagram or a socket read. Before reading fields, identify whether the bytes belong to a packet, batch or transport boundary. A buffer whose header was removed needs different treatment from one still containing it.

This page follows baseline 2259 in the [protocol review](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md). The [capture contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) describes stored bytes and context. For an older capture, select the version from the session rather than assuming this baseline.

## Header and body

The header provides information for selecting a packet type and processing context. The body contains fields under that type's layout. In the BES adapter hook, a header may be passed separately from the body. Other paths may store both. Representation and producer determine the split.

Suppose a blob starts with a byte equal to 9. If it is body-only, that byte does not establish packet ID 9. Inspect packet metadata and producer documentation first. If the boundary is unknown, retain the blob as unclassified instead of trying types until one looks plausible.

## ID, direction and pool

An ID selects a type in a versioned directional pool. It may have no registration in the direction being read. Record ID, direction, protocol and selected type when checking a codec. A displayed name alone does not establish correct registration.

The 2259 review removes old registrations for 166 and 167. An older reader may select a type that once existed. A fixture should establish that the new pool no longer selects it and preserves unknown data under the contract.

## Field order is part of the format

A struct can declare fields in a convenient programming order, while serialization must follow the wire contract. Reading the second field before the first can shift the rest of the input. Inspect the actual read and write methods alongside the versioned schema.

For a length-prefixed string, count encoded bytes rather than displayed characters. A Unicode string can use multiple bytes for a character. If a reader advances by character count, the string may look correct while the next field is misaligned.

## Conditional fields

A branch may exist only when a discriminator or presence flag selects it. Read the condition before selecting the branch. A default value in an object does not establish that the field appeared on the wire.

The reviewed Transfer layout has loading-screen options with optional members. Create fixtures for an absent structure, a present structure with a missing member and an explicit value. Check presence, value and remaining bytes.

## Lists and limits

A list often has a count before its elements, but count encoding depends on the field. Read the correct numeric type and enforce the contract's limits before allocation. A huge count in malformed input does not justify allocating that amount of memory.

Try an empty list, one element, several elements and input ending midway through an element. For a field after the list, check its variable offset. A reader and writer using the same wrong count may still pass their own round trip.

## Numeric types and bitsets

Two fields occupying one byte can have different meanings. A boolean represents two states, while a bitset can retain several flags. ResourcePackStack changes an editor-pack flag to a bitset in the reviewed 2259 baseline. Converting every nonzero value to true loses information.

For variable-length integers, use the field's sign and length rules. Do not assume every integer in a packet has the same type. Test documented boundaries and input truncated inside the number. Report insufficient bytes rather than reading into the next field.

## Enums and unions

An enum can be serialized as a number or string. Its programming-language ordinal need not be the wire value. The string branch of ClientboundAttributeLayerSync illustrates the need to check value and override strings in the review.

A union selects a branch using a discriminator. A wrong branch may interpret data as the length of another field. During debugging, find the first discriminator read that differs from the source. The final error can be far from the original mismatch.

## A successful reader with trailing bytes

A returned object does not establish that the reader consumed the entire body. Compare consumed bytes with body length at the same boundary. If bytes remain, record the count and check whether the contract permits a tail. Do not automatically discard it.

NetworkSettings in protocol 2259 adds a uint8 after the client throttle scalar. An old reader can return a result while leaving a byte. A new fixture, a truncated fixture and a final-byte check expose that case.

## Raw and decoded views

A decoded view is a field tree produced by a codec. It may summarize binary values with a hash or preview and omit detail. Raw data retains bytes at the recorded boundary. Checking offsets or unknown fields requires raw data and representation metadata.

On a same-protocol route, the bridge may continue raw forwarding when the decoded view fails. packet.decode_error and packet.unknown help distinguish a view failure from a forwarding failure. Inspect direction and connection to identify the side involved.

## Measure field offsets

Searching a blob for a hex value does not establish an offset. The same bytes can occur several times, and a writer may choose a different representation for the same value. Measuring reader positions before and after a read associates a byte range with an actual destination.

The [wire-field study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) records an initial SubChunk sample where only 14 of 25 bytes were linked to named fields. Allocation and Optional values accounted for tracing difficulties. A gap in the trace does not mean the bytes are absent.

## Nested structures and allocation

A reader may allocate slices during decoding. An address table built before allocation cannot identify the new elements. To trace nested fields, observe actual destinations at read operations and bound depth and element count.

Optional can read a presence flag and value into different destinations. Record both when supported by evidence. If a destination is only a temporary variable, leave the range unnamed. Do not infer a field name from length or proximity.

## A discriminating fixture

Create a fixture with two distinct strings, an empty list and a final flag. Read it with the matching codec and record values and consumed length. Add a longer list to move the flag. Then truncate the final byte and check the documented error behavior.

Compare with an independent source. If the writer under test generates all inputs, reader and writer may omit the same field. Keep fixtures small and exclude tokens or live session data. Record origin and revision with results.

## Reporting an unknown packet

Retain raw ID, direction, protocol, representation and sequence. For a decode error, record its type and remaining bytes. Do not assign a type name from a different version without evidence. When a new codec becomes available, create a separate interpretation linked to the original bytes.

If only decoded JSON exists, offset verification is limited. State that limitation. A readable tree does not establish that the original bytes match the current writer's layout.

## Check session context

A packet valid by layout can arrive in an unsuitable state. Record the prior milestone, packet and subsequent milestone on the correct connection. A parsed Transfer does not establish that the new hop connected successfully.

If the capture ends before the next milestone, inspect its stopping reason and observation capabilities. A missing event alone does not establish a server protocol violation. Compare the session contract with producer configuration.

## Hand off a lookup

A report should include schema source, codec revision, ID, direction, boundary and fixture. State expected and actual values, first differing offset and remaining byte count. If only source code was reviewed, mark the fixture untested.

When an agent needs to change code, bound the claim. Request read and write tests, truncated input and unknown handling. If the bridge is affected, check raw forwarding and capture events separately. A serializer test does not replace a session-context test.

## Read a length-prefixed string

Consider an illustrative format with a one-byte UTF-8 length, content and a flag. If the content is three bytes, the reader consumes one prefix byte and three content bytes. The flag starts at offset 4. If a different string has two characters but still three encoded bytes, the flag offset remains the same.

This is not the layout of every Bedrock string. Fields can use different length encodings. Determine the actual byte count from the field's codec. If the declared length exceeds remaining input, report an error at the string. Do not borrow bytes from the next packet buffer to complete it.

## Measure one read operation

Suppose the reader is at position 12 before an operation and 17 afterward. The half-open range [12, 17) contains five bytes. For a prefixed field, the range can include the prefix. Assign a field name only when the actual destination corresponds to that field.

An operation may read a count into a temporary and allocate a list. The count bytes exist even if no Go field corresponds to the temporary. A tracer should retain an unnamed range instead of assigning it to the next field. Check that measured ranges remain within the input.

## Preserve a bitset

Use the synthetic value 0b00000101 to see why a boolean loses information. Converting it to true and writing 1 loses the bit with value 4. A byte-preserving round trip should compare the original byte. This example illustrates a bitset and does not assign meaning to undocumented bits.

If a source defines only some bits, a model can retain the raw byte alongside its known interpretation. Report unknown bits according to the contract. Do not silently clear them when preservation is required.

## Distinguish truncation from a wrong branch

Input truncated before a required field usually produces an insufficient-input error. Complete input read through the wrong branch can instead produce an implausible length later. Compare the first differing offset with a known fixture and inspect the discriminator. The final error may be a consequence of the earlier choice.

A report should retain remaining bytes, read operation and selected type. If the capture itself was truncated, inspect completeness before blaming the codec. Do not invent bytes to make the reader finish.

## Completeness of a decoded view

A JSON tree may not preserve a Go type or full binary content. Under the BES contract, binary can be summarized with size, hash and a short preview. That can identify data for some queries but cannot recover the bytes. Use the raw blob for content verification when authorized.

A decoded view can also omit Optional internals. If a field is absent from the tree, inspect the codec and trace before declaring it absent on the wire. Identical JSON views can conceal different presence states.

## Compare two serializations

For byte equivalence, hold version, direction and typed input constant. Compare length and the first differing position. Where the contract permits multiple encodings, different bytes need not mean different values. Decode under the contract and compare values and presence as well.

For semantic equivalence, state which fields are ignored and why. Do not discard every unfamiliar field to make a test pass. Keep the original byte fixture for review after codec changes.

## Bound the reader

A parser handling untrusted input needs limits on depth, element count and blob size under the contract. Check counts before allocation and remaining bytes before reads. A count can fit its numeric type while exceeding available input or resource limits.

On a limit violation, return a clear error and retain the location. Do not silently truncate a list and report success. A preview tool may deliberately shorten output, but it should label the preview and reference its source when available.

## Review a packet change

For a field change, update the schema interpretation, reader, writer and fixtures. Check pool selection in the correct direction. Exercise valid input, boundary values, truncated input and unknown IDs. Run capture checks to ensure raw bytes are retained.

If the bridge changes, add assertions for forwarded bytes or explicitly rewritten fields. A struct round trip does not test session logic. Record results for each layer so a later maintainer can distinguish registration, serialization and forwarding defects.

## A byte example checked by hand

Use a synthetic format containing a one-byte length, ASCII text and a one-byte flag. The sequence 03 63 61 74 01 has prefix 03, three bytes spelling cat and flag 01. The reader moves from offset 0 to 1 after the prefix, to 4 after the text and to 5 after the flag. This is a boundary exercise, not a Bedrock packet layout.

For input 03 63 61, the string declares three bytes but only two remain. The reader should report truncation at the string. For 03 63 61 74, the string is complete but the flag is missing. A report with the operation, offset and remaining length distinguishes these failures.

Adding byte 00 after the flag can leave a returned object with one byte remaining. If the contract requires full body consumption, report the discrepancy. If the container permits extensions, inspect its version rules first. The same bytes can have different handling under different contracts.

## A bounded example parser

A reader for the exercise can check length before slicing the text. Return the value and consumed length so the caller can decide whether a tail is permitted. This example is not a Bedrock codec and should not be used to read a real capture.

~~~python
def read_example(data: bytes):
    if not data:
        raise ValueError("missing length")
    size = data[0]
    end = 1 + size
    if len(data) < end + 1:
        raise ValueError("truncated string or flag")
    text = data[1:end].decode("ascii")
    flag = data[end]
    return text, flag, end + 1
~~~

For a byte string containing the five example bytes, the expected result is cat, flag 1 and length 5. Truncated input raises an error. To distinguish a missing string byte from a missing flag, split the length check. A real reader needs the actual prefix type and field limits.

## Why a hex search is insufficient

Suppose two fields both contain cat. Searching for bytes 63 61 74 yields two matches. To determine which field consumed which range, follow the read order and destination. When an optional field is absent, the next field's position may change even if the displayed object has the same defaults.

Some numeric types admit multiple representations accepted by the reader. Serializing a value and searching for the new bytes in the old buffer may fail. A measured read position provides more direct evidence. When the tracer does not support a nested destination, retain the unnamed range.

## Check pool selection

A registration test can ask the pool for the type selected by a specific ID, version and direction. Then run a fixture through its serializer. A test that constructs a concrete type and calls marshal directly cannot detect a pool selecting the wrong type.

Add an unregistered ID to check the unknown path. Preserve payload and metadata under the contract. If the old version used that ID, test its old pool separately. A registration update should not accidentally break interpretation of historical captures.

## Find the first difference

Suppose two readers agree on the first two fields and disagree on the third. Record offsets before and after each field, wire type and value. If the second field consumed a different number of bytes, inspect its length prefix or optional branch. The error at the third field may be a consequence.

A useful fixture gives fields distinguishable values. Two zero values can conceal a swap. Use different valid values under the schema and test boundaries. An out-of-contract value rejected by a reader does not establish a reader defect.

## Classify the result

Possible outcomes include byte equality, value equality under the contract and unresolved interpretation. Byte equality is appropriate for a raw-preservation path. Value equality can fit a serializer allowed to choose an encoding. State the version and direction for either test.

For an unresolved input, retain the source and error. A later view may add an interpretation without overwriting the original. Readers need to distinguish observed bytes from fields inferred by a codec.

## Check a field map against the reader

For a reviewed packet type, a field map can record the start and end positions of each supported read. Check that ranges are ordered and do not extend beyond the body. A length prefix belongs to the read that consumed it. A temporary count may have no named destination, so the map can legitimately contain an unnamed region.

Nested allocation complicates pointer-based tracing. A slice element may not exist when the top-level object is first inspected. Observe the destination when the reader actually uses it, within limits on depth and collection size. The Optional presence flag and its value can be separate destinations. A missing name in the map does not establish a missing field on the wire.

For a discrepancy, retain the packet type, direction, codec revision and first unexplained range. Compare a fixture with a known optional field present against one where it is absent. If the trace is incomplete in both cases, report tracer coverage separately from decode success. This distinction prevents a display limitation from being mistaken for a protocol change.

When a reader consumes a length prefix but cannot read the declared content, retain the offset of the prefix and the remaining byte count. That diagnostic distinguishes a truncated field from a failure to select the correct packet pool. It also gives a reviewer a precise place to inspect the synthetic fixture.

For example, a field trace may identify a four-byte vector as one codec operation rather than four separate named coordinates. The trace should reflect the operation actually measured. A UI can offer a derived interpretation, but it must distinguish that interpretation from directly measured field ranges. The same applies when an optional presence flag has no corresponding field in the displayed JSON. Keep the original bytes available for a later reader.
