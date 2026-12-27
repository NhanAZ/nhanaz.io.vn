---
title: "RakNet in Bedrock"
description: "The transport layer's role and the limits of observing Bedrock packets."
category: technology
topics: [minecraft, bedrock, networking, protocol]
translationKey: bedrock-raknet
order: 24
---

## Transport

RakNet handles transport beneath Bedrock messages. Data can be split, assembled and processed before the application decoder sees it.

## Two observation points

An application capture may contain payloads after decompression and decryption. It does not automatically contain the UDP datagrams received by the socket. Transport evidence must be recorded at a separate boundary.

## Comparing data

Specify whether bytes came from the socket, an assembled message or an application packet. Counts and sizes are easy to misread without that context. See [packet structure](/en/wiki/minecraft/bedrock/packet/).

## Related article

[The layers of a Minecraft Bedrock packet](/en/posts/the-layers-of-a-bedrock-packet/)

## Counting data

Transport and application records can describe the same session data at different boundaries. Choose one boundary when totaling bytes to avoid double counting. Record the direction and connection too.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [decisions/0023-raknet-datagrams.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md) - [research/capture-observability.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-observability.md)
