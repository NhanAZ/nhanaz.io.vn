---
path: /en/library/minecraft/bedrock/nbt/
kind: wiki
title: "NBT in Bedrock"
description: "NBT types and why network and disk representations differ."
category: technology
topics: [minecraft, bedrock, nbt]
translationKey: bedrock-nbt
order: 27
---

## What NBT preserves

Named Binary Tag is a family of typed data formats representing trees of integers, floating point values, strings, arrays, lists and compounds. When reading a Bedrock record, treat the type as part of the evidence. Two values displayed as the number 1 in JSON may have originated as a byte and a wider integer. They can require different representations when written to disk. A tool that retains only displayed values may read the content successfully and still damage the exported result.

This page covers the boundary between network NBT, the internal representation and disk NBT. The contract must be tied to the version and the field containing the data. The [world save study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) and [fixed width array audit](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/audits/AUDIT-0200-nbt-fixed-width-arrays.md) provide the project evidence. The examples below use synthetic data to test a reader.

## Select the variant before reading

Do not guess the variant from the first few bytes. A stream can contain separately encoded coordinates followed by an NBT compound. Passing the coordinates into the NBT reader can produce an apparent invalid tag. The world save study describes three signed coordinates before network little endian NBT for block actor data. The packet reader must consume the coordinates first and pass the remaining slice to the NBT reader.

In the network contract some integers and lengths use variable width encoding. The reviewed disk contract uses different fixed width representations for relevant fields. Little endian describes byte order for a multi-byte field, while variable width describes how its length is encoded. These properties are independent. Pass the mode explicitly to the reader and writer together with a byte boundary for the payload.

An item can contain fixed little endian NBT while the surrounding packet uses a different network convention. The [item and permutation study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-items-and-permutations.md) records this case. One mode for an entire packet creates subtle failures when simple values or empty compounds happen to decode successfully.

## Keep types in the tree

A useful internal model retains the tag type, name where required, value and source byte range. For compounds, preserve observed order and define what happens when names repeat. Converting immediately into an ordinary dictionary can overwrite an earlier entry. A list has an element type even when it contains no elements.

This example illustrates an internal representation, not the NBT wire format.

~~~json
{
  "type": "list",
  "elementType": "compound",
  "value": [],
  "source": {"offset": 12, "length": 5}
}
~~~

If the reader stores only an empty array, the writer cannot recover the original element type. Two trees that look identical in a display can produce different bytes. When exact reproduction matters, retain the original bytes alongside their provenance and reader version. The typed tree supports analysis and editing, while the bytes preserve details that the current model may not represent.

Root naming also depends on the contract. A root compound can be named or nameless depending on its use. Avoid adding an empty name merely because a library writes one by default. Check the contract for the specific field and make fixtures for both cases if both are supported.

## Treat lengths as untrusted

A length field can request a large allocation even when only a few bytes remain. Before allocating, check the sign, configured limits and minimum required input. For a fixed width array, compare the element count with the remaining byte count divided by the element width. Division avoids a multiplication that could overflow in a language with bounded integers.

For example, if 20 bytes remain after the length and each element needs 4 bytes, at most 5 elements can be read. A length of 6 must fail even if the configured limit permits thousands of elements. A list of compounds has no single fixed width from which to calculate its entire size. Limit the element count, nesting depth, total tags and total consumed bytes.

Limits must apply across the entire tree. A compound containing many child lists can exceed the total budget while each individual list remains within its own limit. On failure, return the offset, tag type and reason. Avoid returning a partial tree as though it were complete. If a viewer needs the decoded prefix, mark it as partial and retain the unexplained bytes.

## Read sequentially with a bounded cursor

A safe reader maintains a cursor and an end position. Each read checks the available bytes before advancing. For strings, distinguish encoded byte length from the number of decoded characters. A Vietnamese character can occupy multiple UTF-8 bytes. Advancing by character count can leave the next tag starting in the middle of a string.

When reading consecutive compounds, return the number of bytes consumed with each result. Do not scan for a byte that resembles a terminator because that byte can occur inside an array. The world save study describes block actor data appearing as consecutive compounds. Retain any unexplained remainder with its offset for later inspection.

Distinguish a valid end of stream from a truncated value. If the contract permits no further compound and the cursor is exactly at the payload boundary, the stream can be complete. If a header was partially read before the input ended, the value is incomplete. Separate these outcomes in error reporting so that a count of successful records does not conceal damaged input.

## Build independently checkable fixtures

Start with a small tree containing an integer, a string and a typed empty list. Write it, read it back and compare the typed trees. A round trip alone is insufficient because both functions may share the same mistake. Add byte fixtures verified independently against the contract or a compatible implementation pinned to a specific revision.

Next truncate the fixture at each byte position. Every incomplete prefix should report missing input without allocating beyond the budget. Test negative lengths where the contract can represent them, excessive lengths, unsupported tags and excessive nesting. Check that failure cannot leave the cursor in a state that causes the next record to be interpreted incorrectly.

A fixture can include a Vietnamese string, a negative integer and values near width boundaries. Choose values for which fixed and variable width encodings differ in length. This makes the wrong mode visible early. For fixed width arrays, check the precise number of bytes consumed as well as the final values.

## Project to JSON for inspection

JSON is convenient for readers and automated agents, but it does not represent every NBT type directly. A projection can display simple values with type metadata or offer a detailed view. For large integers, consider the precision limit of JavaScript Number. Passing a value through floating point can change it before the writer sees it.

Do not use a display projection as the only input to a world export. Retain the typed tree and the disk writing contract. For unsupported data, provide an event identifier and original bytes or a reference to them. A report can distinguish decoded, mapped and written data. Reading a compound does not establish that the associated block or item has been fully identified.

## Investigate a mismatch

When a block entity appears in a viewer but loses a field after export, compare the original payload, the typed tree after reading, the mapped data and the tree read back from disk. Pick one field and record its type, value and source position at every stage. If the decoded tree is correct and the disk tree is wrong, inspect the disk mode, root name and list element type.

If the mismatch appears only in large arrays, check length calculations and byte order. If it follows a string containing accented characters, check UTF-8 byte counts. If only empty lists lose information, inspect the element type metadata. Each hypothesis can be tested with a small fixture without loading an entire world.

For a handoff, include the codec revision, NBT mode, offset, resource limits and fixture results. Link the pinned contract and state which bytes remain unexplained. The next reader can then reproduce the failure without inferring a cause from a screenshot.

## A bounded array reader

The following Python example reads only the body of a little endian array of 32 bit integers after the length has been read under the correct contract. It is not a complete NBT decoder. The input is a bounded payload and the caller has already checked the type of the count.

~~~python
import struct

def read_i32_array(data, offset, count, max_count=4096):
    if offset < 0 or offset > len(data):
        raise ValueError("offset")
    if count < 0 or count > max_count:
        raise ValueError("count")
    if count > (len(data) - offset) // 4:
        raise ValueError("truncated array")
    end = offset + count * 4
    values = tuple(v[0] for v in struct.iter_unpack("<i", data[offset:end]))
    return values, end
~~~

With eight body bytes and a count of two, the cursor advances by eight bytes. A count of three is rejected before constructing the tuple. A count of zero leaves the cursor unchanged. The calling reader still has to handle the length field and the total tree budget. If another thread can change the buffer, take a snapshot or establish ownership while reading.

## Separate structural and semantic errors

A compound can be structurally valid while containing a field inappropriate for the expected object. A coordinate might be a string where the world placement step requires an integer. The NBT reader can report a decoded tree while the world mapper reports the field error. Combining both stages into one generic error hides the evidence needed to investigate the problem.

For large integers, use a sufficiently wide integer type or a labeled decimal string in JSON. Test values around JavaScript's exact integer boundary, including 9007199254740991 and the next integer. If two distinct values become equal after conversion, the projection cannot restore the original. Retain the integer and its type in the underlying data.

A rejecting importer may be appropriate for duplicate names, while a research viewer can preserve both entries and warn. Check the specific contract before choosing. Silently retaining the last entry and calling the record intact hides a loss of information. When editing a field, identify its path and the occurrence to change.

## Make conversion explicit

Suppose a reader wants to edit one field in a decoded tree. First make a typed copy and retain references to the original bytes and mode. Verify that the target occurs once and has the expected type. After editing, write under the destination contract and read the result independently. Compare every field outside the edited path, including the element type of empty lists. For unsupported fields, stop the export or report the loss under an explicit policy.

Converting network data to disk is not necessarily a byte copy. Integers and lengths may need reencoding, and root naming can differ between contracts. A good verification record contains the trees before and after conversion and the variants used. If exact byte preservation is the objective, use the original bytes instead of assuming a writer will reproduce every detail.

## Review checklist

Confirm the payload start and end, NBT variant and resource limits. Check names, empty list types, large integers and fixed width arrays. Compare at least one independently verified fixture. Test truncated prefixes, unreasonable lengths and trailing bytes. Finally distinguish decoding errors from errors mapping a tree to a world object.

A useful report gives the first mismatching offset and expected type. An error labeled only as invalid NBT rarely tells the reviewer whether the packet reader consumed the wrong coordinate bytes or the tree reader selected the wrong mode. A small reproducible record usually reduces investigation time more than a complete world directory.

## Verify byte order independently

For a synthetic fixed width integer array, choose values that have visibly different bytes. Include a negative value and a value such as 16909060, whose hexadecimal representation is 01020304. In little endian order the four bytes appear as 04 03 02 01. This fixture tests byte order independently of the length field. It makes an accidental big endian reader immediately visible.

Then test the length field separately using the encoding specified by the selected contract. A small count can hide the difference between fixed width and variable width representations if a test merely checks the final values. Assert the cursor after the length and after the array. Place a known tag immediately after the array and verify its start offset. This catches a reader that produces the right values while consuming bytes belonging to the next tag.

For network fixtures, use the reviewed codec and protocol version to generate an independent reference. Record the revision and the procedure used to obtain the bytes. If the reference is a captured sample, retain its context and permissions. A synthetic fixture should remain clearly labeled as synthetic so it is never mistaken for evidence of a particular server behavior.

## Check the budget across the entire tree

A limit on each array does not prevent a tree from containing thousands of small arrays. Track total tags, total consumed bytes and current depth. Increase depth when entering a list or compound and restore it when leaving, including error paths. The total budget must not reset for each child.

A useful fixture contains two child compounds, each within its individual limit, whose combined tag count exceeds the global threshold. The reader should stop at the tag that exhausts the budget and report its position. Test a tree exactly at the depth limit and another one level deeper. For a recursive reader, choose a limit that cannot exhaust the runtime stack.

For compressed input, a limit on compressed bytes does not bound the decompressed size. Apply a budget during decompression and again during tree parsing. If the data exceeds the limit, report it as unread rather than interpreting the remainder as an empty tag.

## Record a comparison report

Record the contract revision, variant, starting offset, bytes consumed and termination status. For each failure, retain the field path when available and a specific reason such as missing input or a budget violation. When compounds are consecutive, record a separate offset for each compound.

Consider a synthetic stream with compounds starting at byte offsets 0, 14 and 29. If the last compound is truncated, report two complete compounds and an unread segment starting at 29. Treating the entire payload as an unexplained failure loses useful context. Marking all three successful is equally misleading. A downstream tool can retain the first two results and quarantine the remaining bytes.

A report should distinguish the offset where parsing began from the offset where the failure was detected. A long string can begin at one position and fail much later. Recording both positions helps the reviewer locate the enclosing field without searching backward through arbitrary bytes. Include the expected byte count and available count for a short read.

## Compare trees under an explicit policy

A semantic comparison can ignore compound order only when the contract and intended use allow it. A byte comparison cannot. Define which comparison a test performs and report the first differing path. A list comparison should include element type, length and the order of its values. A compound comparison should account for duplicate names if the reader preserves them.

For floating point values, decide whether the test requires bit preservation or numerical equivalence. Special values and signed zero can make ordinary equality surprising. A byte preserving test should compare the encoded bits under the same variant. A semantic test needs an explicit policy for special values and should not be used to claim a byte identical round trip.

When comparing two implementations, first normalize only the aspects the contract explicitly permits. Keep the original bytes and independent output alongside the normalized view. Otherwise a normalization step can erase exactly the difference the test was designed to find.

## Compare an item across representations

Suppose a viewer shows an item with count 2 and an extra compound. Locate the item field in the observed packet and retain the NBT byte range for that field. Decode it under the pinned item contract, then record the type of each field. If an exporter retains only the name and count, the extra fields can disappear even though the viewer still displays an apparently identical item.

To test this, construct two synthetic items with the same name and count but different extra fields. Give one a byte field and the other an integer field with the same numerical value. Compare both the simple projection and the typed tree. The projections may match, while the tree comparison must detect the difference. If the target format cannot represent the extra field, report the loss at its specific path.

After writing the target representation, read it back using an independent reader where possible. Check the position of the next field in the payload to detect overconsumption. Keep the small example as a regression fixture alongside the contract revision. When the protocol version changes, avoid automatically updating expected bytes just to make the test pass. First inspect the contract change and record why the expectation needs adjustment.

A reviewer can then answer three separate questions. Did the packet reader find the correct byte range? Did the NBT reader preserve the typed content? Did the destination writer retain every field that the target supports? A failure at any one stage has a different remedy. The original record and intermediate tree allow the reviewer to locate the first divergence without reconstructing the entire session.

A payload checksum can establish that two reviewers examined the same sample, but it cannot establish that either reader interpreted it correctly. Record the checksum alongside the contract revision and byte range. Then compare the typed trees to verify interpretation. Keep the checksum of the original record separate from the checksum of an edited or sanitized derivative.

When retaining original bytes, avoid publishing private data in a bug report. A minimal synthetic fixture often suffices for a type or offset error. If the problem occurs only with a real record, keep the original in an authorized location and describe how a sanitized sample was derived. Record any changes that could affect reproduction. A redacted sample can change lengths and offsets, so verify that it still demonstrates the same failure before using it as a regression test.
