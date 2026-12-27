---
title: "Capture analysis and export"
description: "Choosing outputs for inspection, verification and storage after a Bedrock session."
category: technology
topics: [bedrock, capture, bes, programming]
translationKey: bedrock-analysis
order: 30
---

## Choose an output

The viewer helps browse events. The CLI is useful for machine-readable results and integrity checks. Keep the original for later comparison.

## Filter events

Display filters select events matching a condition. A missing field is different from zero. Compare the viewer and CLI using the same condition and capture.

## Handoff

A portable archive may contain sensitive information. Verify integrity and session status after extraction. An export cannot add data that was never recorded. See [the capture layout](/en/wiki/minecraft/bedrock/capture/).

## Related article

[What does a reliable capture need to retain?](/en/posts/what-a-reliable-capture-needs/)

## Comparing two filters

If the viewer and CLI return different counts, check the capture, predicate and missing fields. An event without a field does not automatically satisfy an inequality. Check decoder versions when comparing results.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [analysis-and-export.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md) - [research/display-filters.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/display-filters.md) - [archive-handoff.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md)
