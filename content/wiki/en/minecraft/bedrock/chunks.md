---
title: "Chunks and subchunks in Bedrock"
description: "Observed terrain sections, palettes and the limits of world reconstruction."
category: technology
topics: [minecraft, bedrock, nbt]
translationKey: bedrock-chunks
order: 26
---

## Dividing terrain

A chunk covers a horizontal area. Subchunks divide it vertically into smaller sections. Block data may use a palette to map indices to block states.

## What the client sees

A client receives only the parts needed for its session. Block updates, block actor data and entity information may arrive as separate events. Their order and provenance matter when reconstructing a view.

## Export limits

A palette may be insufficient to identify block names. Unobserved areas cannot be declared empty. Combining sessions requires explicit sources and conflict handling. See [NBT](/en/wiki/minecraft/bedrock/nbt/).

## Related article

[From session data to a Minecraft world](/en/posts/from-session-data-to-a-minecraft-world/)

## Composing observations

A full column can be followed by individual block updates. Apply those updates in the source's order when reconstructing it. Across sessions, specify composition order and check identity before combining data.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [research/world-sections.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-sections.md) - [research/world-save.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) - [decisions/0025-world-composition.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0025-world-composition.md)
