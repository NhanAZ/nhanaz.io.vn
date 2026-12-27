---
title: "When a Bedrock update changes the protocol"
description: "The 1.26.70 review illustrates why schemas, codecs and tests need to be tracked together."
category: technology
topics: [minecraft, bedrock, protocol, testing]
translationKey: protocol-update
path: /en/posts/when-a-bedrock-update-changes-the-protocol/
date: "2026-12-27"
order: 24
---

## Establish the baseline

The BES 1.26.70 review records protocol 2259 and compares it with the preceding baseline. Versioning the result tells readers which update the conclusion covers.

## From schema to reader

A schema describes the published structure. A codec shows what the tool reads and writes. When they differ, check which fields changed and what data was actually observed.

## Regression checks

A change can affect several processing paths. Keep sourced examples, test old and new data, and record what remains unverified. The number 2259 is the review's baseline, not a claim about the latest release.

Read [Minecraft Bedrock protocol](/en/wiki/minecraft/bedrock/protocol/) for the distinction between game and protocol versions.

## One concrete change

The 1.26.70 review records 35 changed packet entries, including 7 additions, 2 removals and 26 revisions. NetworkSettings, for example, gains a final byte field. Both reader and writer need checks for that field against version-matched samples.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [protocol-updates.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) - [research/protocol-1.26.70.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md)
