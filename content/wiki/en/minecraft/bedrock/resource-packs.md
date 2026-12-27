---
title: "Resource packs in Bedrock"
description: "Resource pack negotiation and what each observation establishes."
category: technology
topics: [minecraft, bedrock, protocol]
translationKey: bedrock-resource-packs
order: 25
---

## From offer to stack

The server advertises available packs, the client reports its state and receives required data. The applied pack stack also has an order. A collection of ZIP files alone therefore does not describe the session's full stack.

## Recording evidence

BES retains packs and links them to source events when observed. Packs may be delivered by URL or through the connection. Keep offer metadata to distinguish delivery paths.

## Limits

Retaining complete archives does not establish that a client entered the world. Sharing packs also depends on usage rights. Review [capture](/en/wiki/minecraft/bedrock/capture/) data before exporting it.

## Reading a sample session

An offer and an archive without a world-entry event establish only the observed resource stage. The ordered stack also helps explain cases where multiple packs provide resources with the same name.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [resource-packs.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/resource-packs.md) - [research/resource-pack-negotiation.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/resource-pack-negotiation.md) - [archive-handoff.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md)
