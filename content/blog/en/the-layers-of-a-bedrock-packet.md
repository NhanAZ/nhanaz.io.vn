---
title: "The layers of a Minecraft Bedrock packet"
description: "From network datagrams to fields, each observation point answers a different question."
category: technology
topics: [minecraft, bedrock, protocol, networking, capture]
translationKey: packet-layers
path: /en/posts/the-layers-of-a-bedrock-packet/
date: "2026-12-27"
order: 21
---

## Start with the measurement point

A byte count in a log looks straightforward. Its meaning depends on where the log was created. A socket datagram, an assembled message and an application packet payload are different observation points.

## When layers change the data

Transport can split and assemble messages. Decryption and decompression change the representation before the packet reader sees it. An application capture therefore need not contain the original UDP bytes.

## Attribute fields to evidence

To say where a field lived, track the bytes the reader actually consumed. Re-encoding a decoded value can produce another representation. Keeping unknown data gives later readers something to check.

See [RakNet](/en/wiki/minecraft/bedrock/raknet/) and [packet structure](/en/wiki/minecraft/bedrock/packet/) when interpreting logs.

## Why can counts differ?

An application message may span several transport units. At the packet boundary those parts have been assembled. Comparing datagram and packet counts without naming the measurement point creates an apparent discrepancy.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [research/capture-observability.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-observability.md) - [research/wire-fields.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) - [decisions/0023-raknet-datagrams.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md)
