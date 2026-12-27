---
title: "Minecraft Bedrock protocol"
description: "Communication layers and how to interpret Bedrock protocol versions."
category: technology
topics: [minecraft, bedrock, protocol, networking]
translationKey: bedrock-protocol
order: 22
---

## Communication layers

Bedrock exchanges application packets over a connection with transport and processing layers underneath. A network datagram does not necessarily correspond to one Bedrock packet.

## Game and protocol versions

Record both the game version and protocol number when describing compatibility. The BES review of 1.26.70 records protocol 2259. That is the review's baseline, not a claim about the latest release.

## Reading changes

Compare schemas, codecs and tests for the same version. A familiar packet name does not guarantee unchanged fields. Continue with [packet structure](/en/wiki/minecraft/bedrock/packet/) and [RakNet](/en/wiki/minecraft/bedrock/raknet/).

## Related article

[When a Bedrock update changes the protocol](/en/posts/when-a-bedrock-update-changes-the-protocol/)

## Reading a version baseline

The 1.26.70 review moved from 1.26.66, or protocol 2225 to 2259. It separates stable releases from previews and compares the schema against independent codecs. Preserve the review's version when reading historical reports.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [protocol-updates.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) - [research/bedrock-ecosystem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/bedrock-ecosystem.md) - [research/protocol-1.26.70.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md)
