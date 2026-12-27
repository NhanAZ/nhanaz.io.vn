---
title: "Bedrock session captures"
description: "The BES capture format, integrity and the limits of a recorded session."
category: technology
topics: [minecraft, bedrock, capture, bes]
translationKey: bedrock-capture
order: 29
---

## Layout

The canonical BES capture is a directory with `manifest.json`, `events.jsonl` and SHA-256-addressed blobs. The manifest describes the session, events retain order and blobs hold referenced binary data.

## Integrity and completeness

Hash and reference checks can detect damaged or missing recorded data. A session stopped early can still pass integrity verification. Read the final status and recorded limitations too.

## Derived data

Images, summaries and exports help with reading. Keep the original capture to verify provenance. Review account information and third-party assets before sharing. See [capture analysis and export](/en/wiki/minecraft/bedrock/analysis/).

## Related article

[What does a reliable capture need to retain?](/en/posts/what-a-reliable-capture-needs/)

## Fields for tracing evidence

Events carry session, connection, direction and stage context. A derived event may reference its parent sequence when the relationship is established. Multiple events can reference the same blob.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [capture-format.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) - [session-artifacts.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md)
