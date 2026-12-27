---
title: "Bedrock packet structure"
description: "How packets, fields and evidence of byte boundaries differ."
category: technology
topics: [minecraft, bedrock, protocol, capture]
translationKey: bedrock-packet
order: 23
---

## Packets and fields

A packet is a message recognized by a decoder. Its fields may be numbers, strings, lists or nested structures. Reading them depends on the packet type and protocol version.

## What byte offsets establish

Attributing a field to original bytes requires knowing which bytes the reader consumed. Re-encoding a decoded value can produce a different representation and cannot establish its original position.

## Undecoded data

Keep unknown bytes with their source context. A familiar-looking value is insufficient to name a field. A [capture](/en/wiki/minecraft/bedrock/capture/) preserves evidence for later decoder revisions.

## Related article

[The layers of a Minecraft Bedrock packet](/en/posts/the-layers-of-a-bedrock-packet/)

## A field boundary example

A string may have a length prefix and a content section. To identify the content bytes, record the reader position before and after reading them. A decoded string alone does not establish its original offset.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [research/wire-fields.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) - [research/capture-observability.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-observability.md)
