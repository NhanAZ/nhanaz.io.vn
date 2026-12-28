---
kind: blog
title: "From session data to a Minecraft world"
description: "What observed world sections can reconstruct, and which gaps remain."
category: technology
topics: [minecraft, bedrock, capture, nbt]
translationKey: world-reconstruction
path: /en/posts/from-session-data-to-a-minecraft-world/
date: "2026-12-27"
order: 22
---

## A world from a session is not a server copy

A capture can contain initialization data, chunks and block changes received by a client. Those observations can support a model of the part of the world seen in the session. The server also has unobserved regions, plugin state and data never sent to that client. Calling the export a complete server copy would exceed the evidence.

This article follows events into an observed model and then a saved representation. The [section study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-sections.md), [world save study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) and [actor study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-actors-and-merge.md) document the boundaries. Coordinates below are illustrative.

## Establish world context

Before reading blocks, identify the session, dimension and initialization point. The same coordinates in two dimensions do not identify one location. If capture starts midway through a session, some references may remain unresolved. Keep them unknown until suitable evidence appears.

A block runtime ID is not a durable name across all servers. Converting it to a name and state requires the matching palette. Without that palette, retain the raw ID in the observed model. Guessing from another table can produce a plausible but incorrect world.

## Chunk columns and sections

A chunk column contains sections along the height axis. A packet may carry data directly or refer to a cache. Section positions can be relative to a supplied center. Add signed offsets to the correct center and retain the current dimension.

For example, a center at x 10, z -4 and an entry offset of x -1, z 2 identify column 9, -2. Reading the negative offset as unsigned moves the result far away. Test a fixture with negative and zero offsets, then check the resulting coordinates.

## Palettes inside a section

Section data uses a palette and packed indices to avoid repeating a block state for every cell. The reader needs the correct format version, bit width and padding rules. Treating every consecutive bit as part of an index ignores padding in a word. A small error can corrupt the interpretation of an entire section.

The Dragonfly comparison records axis order and the zero-bit case. With a single palette value, index data may be absent. Select that branch before reading the next count. Bound element counts and check indices against the palette before allocation or access.

## A cache reference is not its content

A server-declared hash list references blobs under the cache contract. If the capture includes a response with the blob, resolve it within the correct flow. If the blob never appeared, data remains missing. The capture file's SHA-256 checks storage integrity. It does not authenticate the server's cache hash.

When one declared hash has conflicting contents, retain the evidence and report the conflict. Do not choose the last value just to finish a map. For biomes, the hash list can contain an entry after the sections. Read the matching schema so biome data is not interpreted as a block section.

## Apply updates in order

After an initial section, the server can send block updates. Apply them in recorded event order, within the correct dimension and layer. A cell may change repeatedly. Its state at time T is the result of observations through T, not a claim about the server's present state.

Suppose one cell receives ID 5 and then ID 9. If both refer to the same world and layer, its last observed state is 9. If the second update belongs to another layer, retain both. Coordinates alone do not justify overwriting the first value.

## Missing does not mean air

An unobserved section differs from a section observed to contain air. Preserve a coverage mask or unknown state. Filling every gap with air implies evidence of empty space that was never collected. It also distorts comparisons between sessions with different loading ranges.

A coverage report can count resolved sections, missing blobs and isolated updates by dimension and region. An update to a cell in an unknown section establishes that cell at the update point. It does not establish the rest of the section.

## Biomes and block entities

Biome data is separate from block data. Read a cached tail or payload under the producer's contract. The study describes standard biome columns and an unresolved disagreement about custom dimension height bounds. Until that is resolved, retain unplaced data rather than forcing it into a default range.

A block entity can carry typed NBT. A JSON view may lose distinctions between types. Keep the typed representation and original coordinates. A correctly named block does not establish that its associated entity data was interpreted correctly.

## Actors have a lifecycle

Actors can be added, moved and removed from observation. Runtime IDs are scoped to a session. A remove event does not necessarily establish death. It can mean the actor is no longer visible to the client. Retain identity and event provenance within the session.

A delta can supply only some axes. When the fields are optional replacement coordinates, do not add them as velocity. For a missing axis, retain the previous value when the contract allows it. Without an initial position, a delta cannot establish a complete position.

## Export a storage representation

Bedrock saves have their own key layout and NBT types. Network and disk data do not always encode numbers the same way. An exporter needs a matching palette and supported LevelDB representation. An opening file is insufficient if block states were mapped incorrectly.

Do not fetch palettes or assets of uncertain rights during inspection. The BES study requires an operator-supplied palette matching the reviewed baseline. Record its hash and provenance. If a custom block mapping is absent, report the unresolved state rather than inventing a substitute name.

## Verify an export

Choose a small region with negative coordinates, an update after initialization and an unknown section. Compare each known cell between the model and a reopened save. Check dimension, layer and cutoff time. Unknown coverage must remain identifiable, even if the destination format requires a separate representation.

For entities, check NBT types and positions as well as display text. For actors, check add, update and remove against the same session-scoped ID. If an export cannot represent a field, report the loss and retain a reference to the source.

## Merge observations

Two sessions may observe the same region at different times. Merging is more than selecting the newest file timestamp. Establish a priority rule, world context and evidence that IDs use the same registry. When sources conflict, retain provenance for each value and report the conflict.

An ordered overlay can help review observations. It does not create a continuous history between sessions. The unobserved interval remains unknown. Readers need to know which capture supplied a value and why the merge selected it.

## Hand off to an agent

Ask the agent to record source capture, decoder revision, palette, dimension, region and cutoff. Report unresolved sections and their reasons. Each claim about a block or actor should trace to an original event or a documented update rule.

A question about the seed, unloaded regions or server data never transmitted cannot be answered from the capture alone. State that limit. A model with explicit provenance is more useful than a complete-looking map filled with invented values.

## Calculate coordinates with floor division

For a grid of sixteen cells per axis, x equal to -1 belongs to chunk -1 with local coordinate 15. Division that truncates toward zero gives a different result in some languages. Use floor division for the chunk index, then subtract sixteen times that index from the block coordinate to obtain the local coordinate.

For z equal to -17, the chunk index is -2 and the local coordinate is 15. Test zero, 15, 16 and -16 as well. Boundary fixtures expose off-by-one errors hidden by positive coordinates. Dimension and layer remain part of the key even when the coordinate calculation is correct.

## Read packed indices

In the reviewed axis order, X has higher significance than Z, followed by Y. A logical index can be expressed as x times 256 plus z times 16 plus y. This is the logical position before mapping to packed words. Bit width and padding determine how to extract the actual palette index.

A 32-bit word may hold only an integer number of indices. Remaining bits can be padding under the format. Do not read padding as another index. Create a fixture with different values around a word boundary and check cells on both sides. For a single-entry palette, follow the documented zero-bit branch.

## An update in an unknown section

Suppose no section was received at a location, but an UpdateBlock arrives for one cell. Record that cell as known on the relevant layer. The remaining cells are still unknown. If a full section arrives later, apply the chosen ordering rule and retain the provenance of each change.

A model storing values without coverage can confuse unknown cells with a default ID. Use a separate state or mask. If the destination format cannot represent unknown cells, retain a coverage map alongside the save and explain how a reader will display missing regions.

## Verify cache provenance

A cache reference needs a lookup scope shown to belong to the same flow. Record the server-declared hash, event supplying the blob and capture storage hash. These hashes serve different purposes. If the blob is missing, mark the section unresolved and continue with other regions when the contract permits.

If one reference has two contents, do not arbitrarily choose the last. Retain both sequences and inspect connection context. The data may belong to different flows. When the evidence cannot distinguish them, report a conflict and avoid exporting a definite value.

## Actors and relationships

A runtime ID has session scope. When an actor is removed from observation, retain its history and mark it no longer present. If an ID is reused, do not join two lifecycles solely because the number matches. Rider and owner relationships need their own evidence and may arrive after the actor record.

For a delta containing only x and z, retain the previous y if a valid base position exists. Without a base, only two components are known. Do not invent y equal to zero to complete the vector. When exporting a position, identify unresolved fields and the event that supplied each known value.

## Read the save back

After writing LevelDB, open it with a compatible reader and select a small set of keys. Check coordinate keys, chunk version, palette and block-entity NBT. Compare numeric types and meaningful ordering, not just converted JSON. A save that opens can still map runtime IDs incorrectly.

Keep a fixture with a block at a chunk boundary and an entity carrying a typed NBT field. Compare the pre-export model with the reopened data. If the destination cannot preserve a field, report the specific loss. Do not modify the source to make the comparison pass.

## Block states carry types

A block name does not distinguish every permutation. A state may contain properties with distinct types and values. Converting everything to strings can lose the difference between a number and a boolean. The world-save study requires a palette matching startup declarations and preserves NBT types.

For a custom block, a list of names does not establish the ordering of all property combinations. A supplied registry needs coverage checks. If a combination is unknown, retain its runtime ID and report the missing mapping. Do not invent a name or generate a behavior pack to fill the gap.

## Actor inventories

An actor may have separately observed items, equipment and attributes. An equipment event does not establish the entire inventory. Keep time and source for each part. When a slot has not been observed, distinguish it from a slot explicitly reported empty.

A transaction can contain several related changes. When materializing state, inspect stack identity and update provenance under the relevant contract. If only part of a transaction is available, do not invent the counterpart to balance it. A final count applies only to observed data. The [item study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-items-and-permutations.md) and [relationship and transaction study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-relationships-and-transactions.md) describe these limits.

## A dimension transition

A session can change dimension while old data remains in memory. Do not interpret all earlier events using the current dimension. Attach the dimension to each observation. If data arrives before its context is established, leave it pending rather than defaulting to the overworld.

For a custom dimension, the meaning of height bounds needs confirmation. Two sources may treat a field as a block count or an upper bound. Confusing the two can misplace biome or section data. Record the disagreement and avoid placing data in a default range merely because it is large enough.

## Test properties of the materializer

Process a small fixture sequentially and compare it with a hand-calculated sequence of updates. Then swap two updates to the same cell. The result should change according to the ordering rule, while an update on another layer should leave the first layer intact. This checks more than the number of generated chunks.

Add a missing cache reference and an actor without a base position. The materializer should preserve unknown state in the appropriate places. If it invents air or coordinate zero, the test should detect the fill. Check the export loss report as well as the in-memory model.

## Report coverage

Divide a defined region into resolved sections, partially known sections and sections without data. Report counts by dimension and reasons such as a missing blob or palette. A coverage percentage needs a denominator established in advance. Counting only observed sections cannot establish coverage of the entire world.

For a query about one block coordinate, return the value with its status and source. Unknown is a useful answer. An agent can propose an additional authorized observation instead of extrapolating from nearby cells. A coverage map also helps a reviewer see why two exported regions differ in apparent completeness.

## Reproducible export metadata

Retain the source identifiers, cutoff, decoder revision, palette hash and export settings with the derived save. Keep originals unchanged. If a later decoder resolves a previously unknown field, create a new derived result and compare its changes. The new result does not rewrite what the original reader understood.

When an export is distributed, review whether it contains private coordinates, player data or third-party assets. A local analysis permission does not automatically authorize redistribution. The public report can describe the method and synthetic fixtures while keeping original evidence under controlled access.

## Separate the observed model from the export

An internal model can retain unknown state and per-cell provenance. A save format may not represent every such state. Export therefore needs its own loss contract. Record what was converted, what remains in a sidecar and what could not be exported. Do not replace the source model with a flattened result.

On readback, compare the representable portion under the same rules. If an unmapped block was omitted, report the omission. Do not call the result identical. Someone opening the save needs to know which regions contain display values introduced by format limitations.

A sidecar is useful only if it is tied to the save and source. Record identifiers and hashes where appropriate. If a save is edited after export, the old coverage map may no longer describe it. Make that distinction visible before a reviewer uses the map as current evidence.

## Compare a chunk boundary

Consider blocks at x 15 and 16. They belong to adjacent chunks. An update at 16 changes only the cell in the second chunk. If both change, inspect coordinate conversion and the materializer's key. Add x equal to -1 to catch incorrect division for negative coordinates.

Keep dimension and layer fixed in the first fixture. Then add an event at the same coordinates in another dimension. It must not alter the first two cells. If the key includes only x, y and z, the fixture exposes the mixing of worlds.

For each assertion, retain the source sequence and expected key. A mismatch can then identify whether coordinate conversion, event ordering or dimension selection failed. A count of created chunks would not distinguish those defects.

## Explain a selected block

A query result can include dimension, coordinates, layer, value, coverage status and the sequence that last supplied it. When the value came from a palette, include the palette identity. When it came from a later update, point to that update rather than only the initial section.

If the query returns unknown, include the reason when available, such as a missing cache blob. An agent can then request an authorized additional observation or leave the question open. A nearby block with a similar name cannot establish the missing value.

## A worked cutoff

Consider a synthetic cell observed as ID 5 at sequence 20 and ID 9 at sequence 40. A report cut at sequence 30 should show 5. A report cut at 50 should show 9, assuming the same dimension and layer. A third update on an extra layer must not replace either value on the first layer.

Now remove the initial section from the fixture. At cutoff 30 the updated cell is known, but neighboring cells are unknown. The same final value can therefore have different coverage depending on the available history. A useful export reports both value and coverage.

## Compare two sessions carefully

Session A may cover a region before an update and session B after it. Wall timestamps alone do not establish a continuous history or a shared registry. Verify world identity and palette compatibility, then choose and document an overlay rule. Keep conflicting source references.

If the rule prefers B, the resulting cell is a selected observation from B. It is not evidence that the server changed at a particular time between sessions. The gap remains unobserved. A reviewer should be able to remove B and reproduce the earlier view from A.

When comparing exports, hold the cutoff and palette constant. If only the decoder changes, identify cells changed by the new interpretation. If the source capture also changes, the difference cannot be attributed to the decoder alone. Compare the two changes separately to locate the cause.
