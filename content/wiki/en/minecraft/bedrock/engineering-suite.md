---
title: "Bedrock Engineering Suite"
description: "An overview of the toolkit for recording and examining Bedrock sessions."
category: technology
topics: [minecraft, bedrock, bes, open-source]
translationKey: bedrock-engineering-suite
order: 21
---

## What does it cover?

Bedrock Engineering Suite (BES) brings together a proxy, session recording, packet viewing and analysis. A saved capture can be examined after the session without reconnecting to the server.

## Components

- The proxy observes authorized sessions and records captures.
- The CLI and viewer inspect, verify and export capture data.
- Golem supports testing on controlled servers. Its network mode and MCP integration have separate scopes.

## Limits

A session contains only data visible at the observation point. It cannot establish the server's entire state or what a retail client rendered. See [captures](/en/wiki/minecraft/bedrock/capture/) and [validation](/en/wiki/minecraft/bedrock/validation/) for how to interpret results.

## Related article

[Why I built Bedrock Engineering Suite](/en/posts/why-i-built-bedrock-engineering-suite/)

## Where to start

For an existing capture, use [analysis](/en/wiki/minecraft/bedrock/analysis/) to choose an output. For plugin testing, start with [golem](/en/wiki/minecraft/bedrock/golem/). A test can also retain session evidence when capture is enabled.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [roadmap.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/roadmap.md) - [capture-format.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) - [golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md)
