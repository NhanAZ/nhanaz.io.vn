---
path: /en/library/minecraft/bedrock/chunks/
kind: wiki
title: "Chunks and subchunks in Bedrock"
description: "Observed terrain sections, palettes and the limits of world reconstruction."
category: technology
topics: [minecraft, bedrock, nbt]
translationKey: bedrock-chunks
order: 26
---

## Chunks, columns and sections

Bedrock organizes block data by region so a client need not receive the whole world. A chunk column spans the x and z plane; sections divide its height. Keep column coordinates, section coordinates and dimension separate. A block position has meaning within its world context.

This page follows the pinned BES [section study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-sections.md). The coordinates below are synthetic examples for testing a materializer. They do not describe terrain on a particular server.

## Convert block coordinates to chunks

For a section with sixteen cells per axis, use floor division to calculate a chunk index. X equal to 15 is chunk 0, local 15. X equal to 16 is chunk 1, local 0. X equal to -1 is chunk -1, local 15. Languages that truncate integer division toward zero require a correction for negative coordinates.

The local coordinate is x minus sixteen times the chunk index. Repeat for z. Height requires the section origin and dimension range. An array position is not automatically an absolute y coordinate when a packet uses relative offsets.

## Full columns and subchunks

LevelChunk can carry column data or cache references under the contract. A SubChunk entry has its own position and result. For a signed offset from a center, add it to the correct center. A center of x 10, z -4 plus offset x -1, z 2 identifies column 9, -2.

An unsuccessful entry does not supply a complete section. Retain the result code and missing state. If a separate block update arrives there, only the updated cell becomes known. Other cells remain unknown.

## Palettes and indices

A section can use a palette of block states and packed indices. Each cell refers to a palette entry. Bit width and padding rules determine how to read a word. Do not treat all bits as one continuous stream when the format pads the end of a word.

The Dragonfly comparison in the study describes network palettes using little-endian 32-bit words and axis significance X, Z, Y. A zero-bit case can contain one palette value and no index array. Select that branch before reading the next field.

## Logical indices and words

For local coordinates from 0 through 15, the logical index under that order is x times 256 plus z times 16 plus y. This is not a byte offset. To locate a word and bit position, determine the bit width and number of indices per word under the format.

For example x 1, z 2, y 3 gives logical index 291. Changing y to 4 increases it by one. Test cells on both sides of a word boundary to detect padding errors. Check the index against palette length before accessing it.

## Cache hashes and storage hashes

A server-declared cache hash is a reference under the cache protocol. It differs from the SHA-256 used for capture blobs. An intact file on disk does not authenticate the server's cache hash. Keep both values with distinct names and provenance.

If a reference has no observed response containing its blob, the section remains unresolved. If one reference has conflicting content in the same flow, report the conflict. Do not choose the last value merely to complete a map. A column hash list can also include biome data after the sections.

## Biomes and dimension height

Biome data is separate from blocks. The study records standard dimension block bounds and the reading of biome columns by dimension section count. A network repeat marker needs a valid preceding storage. It cannot establish the first section by itself.

For custom dimensions, reviewed sources disagree about the meaning of a height-range field. Retain unplaced data until the contract is resolved. Applying the overworld range by default could misplace every biome section.

## Apply block updates in order

After initialization, update events can change cells. Apply them in recorded order within the correct dimension and layer. One coordinate can have multiple layers. An update on the second layer must not overwrite the first.

Suppose a cell receives ID 5 and then ID 9. At a cutoff between the events its value is 5. After the second event it is 9 on the relevant layer. Retain the last update's source so the reader can trace the value.

## Coverage and unknown state

An unreceived section differs from one observed to contain only air. Store a coverage mask or unknown state. If only one update exists in an unknown section, mark that cell known and leave the rest unknown.

A coverage percentage needs a region defined as its denominator. Dividing the observed section count by itself says nothing about the whole world. Report resolved sections, missing blobs, decoding failures and partially known sections separately.

## Block entities

A block entity has NBT and its own position. A resolved runtime block ID does not establish the associated NBT. Retain NBT types, location and source event. Preserve an unexplained payload tail rather than discarding it to make parsing appear complete.

A JSON view can lose type distinctions. A save export needs typed data and the correct disk contract. The [world-save study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) records network and disk boundaries.

## Export and read back

A runtime ID requires a matching palette to map to a stored block state. Do not use another server's table without establishing compatibility. For custom blocks, names alone do not establish every property combination.

Reopen a small exported region and compare coordinate keys, sections, states and NBT. Include negative coordinates, a chunk boundary and an update after initialization. A file that opens successfully can still contain incorrect blocks.

## Merge sources and limits

Two captures can observe the same region at different times. To merge them, establish world context and registry compatibility, then use a documented priority rule. Retain each value's source and conflicts. Do not infer continuous history in the gap between sessions.

For an agent handoff, request dimension, region, cutoff, decoder revision, palette and unresolved section count. A capture describes what the client observed. It does not automatically contain the seed, unloaded regions or all server state.

## Calculate a three-bit word

Suppose an illustrative section uses three bits per index and 32-bit words. A word holds at most ten indices, using 30 bits and leaving two padding bits. For logical index 291, the word is 29 and the position within it is 1, counting from zero. If the format places the first index in the low bits, shift by three and mask with 7 to read the second index.

This calculation depends on the stated packing convention. Check the codec for the actual layout. For 4096 cells, this arrangement needs 410 words rounded up. Do not interpret the padding as another element. Verify that the extracted index is smaller than the palette length before accessing it.

## A small palette example

Suppose a synthetic palette contains runtime IDs 40, 71 and 93. A packed index of 2 selects ID 93. The index itself is not a runtime ID. An index of 3 is outside this palette and should be reported instead of being converted to air.

In the zero-bit case with one palette entry, every cell uses that value under the contract. Do not read 4096 indices from the following data. A fixture with a known field immediately after the palette detects an overread. Retain the raw palette value if no matching block name is available.

## Standard height bounds

The reviewed sources give standard block bounds for dimension IDs 0, 1 and 2 as [-64, 320), [0, 128) and [0, 256). With sixteen-block sections these span 24, 8 and 16 sections. The upper bound is excluded. These are the reviewed source's bounds and should be checked for another baseline.

For y equal to -64 in dimension 0, the section starts at -64. At y 319, the final section starts at 304. Y 320 is outside the range. Record whether a packet uses absolute section Y or an offset from a center. Do not apply standard bounds to an unverified custom dimension.

## Resolve cache data within a flow

A hash list may describe sections and biome data at different positions. Record the order and data type for each reference. A cache response supplies content under the contract, but it must be associated with the correct flow. Use the capture storage hash to verify a stored blob, separately from the server-declared cache hash.

If a reference is unresolved, keep it pending. When a blob appears later, apply the report's time rule. A cutoff before the response must not silently use future evidence. If a later analysis resolves the reference retrospectively, label that derivation.

## Update an unknown section

Suppose a section has no payload, but an UpdateBlock supplies one position at x 0, y 5, z 0. The materializer can know that cell on the specified layer. It does not know the other 4095 cells. When a full section arrives later, apply the event-order contract and retain provenance for the resulting state.

Add an update at the same coordinates on another layer. The layers must remain independent. A key containing only x, y and z would lose a value. Check value, coverage and source sequence in the fixture.

## Read a saved region back

Create a test region containing x -1 and x 0, distinct palettes and a block entity with typed NBT. Export using a matching registry and reopen the corresponding keys. Compare position, name, typed state and entity data. Check unknown regions against the accompanying coverage map.

If the save opens but states differ, inspect runtime-to-palette mapping before changing the LevelDB writer. If positions differ, inspect coordinate division and chunk keys. Separate assertions locate the failure in materialization or export.

For the disk contract, the [world-save study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) identifies the reviewed key and storage versions. A successful database open checks container readability. It does not establish that all selected block states were mapped correctly.

## Logical index and byte offset are different

A sixteen by sixteen by sixteen section has 4096 cells. Under the reviewed axis order, the logical index is 256x + 16z + y for local coordinates. Coordinates x 1, y 3, z 2 give 291. Increasing x by one adds 256, increasing z adds 16, and increasing y adds one.

To invert the calculation, divide by 256 for x, divide the remainder by 16 for z, and use the final remainder for y. Check that the index is between zero and 4095 first. This inverse provides a coordinate check independent of the word reader.

## Map a logical index to a word

For b bits per index and 32-bit words, a padded packing can hold floor(32/b) indices per word. Call that value k. The word for logical index i is floor(i/k), and its position within the word is i modulo k. If indices start at the low bits, shift by position times b and mask with 2 to the power b minus 1.

This formula depends on the stated layout. Check the version, supported b values and bit order in the codec. The zero-bit case has a separate branch and must not divide by zero. An unsupported width should stop under the contract rather than select a nearby width.

## Cross a word boundary

With b equal to 3, k is 10. Logical index 9 is in word 0 at position 9, starting at bit 27. Index 10 is in word 1 at position 0. Reading a continuous bitstream would mistake two padding bits in word 0 for part of the next index.

Create a fixture with different values at positions 9 and 10. Check both and a cell at the end of the section. Read the four bytes into a word with the required little-endian order before shifting. Do not reverse the byte order again after obtaining the integer.

## An independent coordinate check

The following Python checks coordinate conversion and logical indexing only. It does not read a Bedrock file. Python floor division handles the negative coordinates in this example. Use it to verify a fixture before testing the packed decoder.

~~~python
def chunk_local(block: int):
    chunk = block // 16
    return chunk, block - 16 * chunk

def logical_index(x: int, y: int, z: int):
    if not all(0 <= v < 16 for v in (x, y, z)):
        raise ValueError("local coordinate out of range")
    return 256 * x + 16 * z + y

assert chunk_local(-1) == (-1, 15)
assert chunk_local(-17) == (-2, 15)
assert logical_index(1, 3, 2) == 291
~~~

These assertions do not establish network palette layout. They check coordinate arithmetic under the selected axis order. A codec test still needs independent byte fixtures for bit placement and numeric types.

## Palette index versus runtime ID

An index selects a position in the current storage palette. Two storages can both use index 0 while holding different values there. Comparing indices across sections cannot establish that blocks match. Resolve the index through its own palette before retaining the runtime ID.

A runtime ID then needs a matching registry to become a name and state. Two servers may use different registry contexts. When comparing, record registry provenance and mapping. Without a registry, limit the claim to the ID in the corresponding session.

## Track pending cache references

A reference can arrive before its blob. An analyzer may retain pending references by flow, with bounds on entries and bytes. When a response arrives, check declared hash and context under the contract before resolving matching references.

A report cut before the response needs to distinguish knowledge available at that moment from retrospective resolution. If a tool uses later data to reconstruct an earlier state, label that derivation. The distinction matters when the question is what the client actually had at the time.

## Read a failed subchunk entry

A SubChunk response can contain an unsuccessful result for an entry. Do not read a success body when the result does not permit it. Check signed relative offsets, center and dimension before placing a section. For a packet with several entries, retain each result rather than assigning one status to the whole packet.

When one entry fails and another is valid, report both resolved and unresolved data. Do not discard the entire packet if the contract permits independent processing, and do not turn a failed entry into air. A mixed-result fixture detects incorrect batch handling.

## Check a column with a synthetic fixture

Construct a capture with two sections in the same column. Give the first section a complete decoded palette and omit the blob for the second. Choose a cell at the vertical boundary and record both its world coordinates and its local coordinates. Apply a block update to one cell in the missing section. The expected result is one known cell in that section, with all other cells still unknown. An export that turns the entire section into air must fail this test.

Add a second layer at the same position. Set the first layer, update the second layer, and read both values and their source event identifiers. This catches an implementation that uses only the coordinate triple as its key and overwrites the first layer when processing the second. Repeat the test with a negative vertical coordinate to expose truncation toward zero where floor division is required.

A useful fixture has an explicit expected result for every checkpoint. Before initialization, neither section is known. After initialization, only the first section is complete. After the update, the second section is partial. If the update arrives before its initialization record, the implementation must either replay the update after the base data or preserve the ordering rule explicitly. Sorting by a wall clock timestamp alone is insufficient when timestamps collide.

## Review an export without opening the whole world

Select a small region that crosses a horizontal chunk boundary and a vertical section boundary. Record the region bounds and dimension in the export manifest. Choose cells on each side of both boundaries and list their expected stored block states. Include a cell with block entity data and a cell whose runtime identifier cannot be mapped. The latter should appear in an unresolved report rather than silently becoming a default block.

Read the exported region through the same disk contract used to write it. Compare the decoded values against the fixture, including property types and the position of the block entity. A successful file open only establishes that the outer structure is readable. It does not establish that the palette, coordinate conversion, or update ordering was correct.

Keep the capture identifier and event sequence alongside each expected value. This makes a mismatch actionable. A reviewer can determine whether it originated in network decoding, world placement, palette mapping, or disk serialization. If the fixture contains no observation for a cell, report that limitation even when the target format requires a default value. The default is an export decision and should remain distinguishable from an observed block.

## Diagnose a displaced section

When an exported wall appears sixteen blocks above its expected position, first compare section identifiers with their recorded positions. A relative section index is not necessarily an absolute height. Check the dimension's lower bound and the meaning of the field in the negotiated protocol version. Write down the conversion before changing the decoder.

For example, with a minimum height of minus sixty-four, a section index of zero can designate the interval from minus sixty-four through minus forty-nine. The next section begins at minus forty-eight. If the field already contains a signed section coordinate, adding the minimum again would produce a second offset. The fixture should distinguish these contracts using the first section and a section above zero.

Check the cell order independently. Populate three cells that differ along one axis at a time and assign distinct palette entries. A uniform section cannot reveal a swapped axis because every permutation produces the same values. Compare the reconstructed coordinates with the fixture before testing compression or world storage.

Finally inspect the first block update after initialization. If base placement is correct and the later value is displaced, the problem may be in the update coordinate path rather than the section decoder. Keep separate tests for these paths and only combine them after both pass.
