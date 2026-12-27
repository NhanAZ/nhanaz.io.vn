---
title: "NBT in Bedrock"
description: "NBT types and why network and disk representations differ."
category: technology
topics: [minecraft, bedrock, nbt]
translationKey: bedrock-nbt
order: 27
---

## Typed data

NBT stores typed tags including numbers, strings, lists and compounds. A list's element type still matters when the list is empty.

## Network and disk

NBT variants used in packets and on disk have different encoding conventions. An untyped map followed by re-encoding is not a faithful copy of the original.

## Conversion

Preserve tag types and bound input size and depth. Retain the source when a section is unknown. [Chunks and subchunks](/en/wiki/minecraft/bedrock/chunks/) may be accompanied by block actor data using NBT.

## Related article

[From session data to a Minecraft world](/en/posts/from-session-data-to-a-minecraft-world/)

## Empty lists still have types

Two empty lists may have different element types. Converting both to an untyped empty array loses the information needed to distinguish them on write. Preserve type metadata with values.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [research/world-save.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) - [research/world-items-and-permutations.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-items-and-permutations.md)
