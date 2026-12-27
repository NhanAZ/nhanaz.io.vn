---
title: "Bedrock compatibility validation"
description: "Automated tests, live sessions and evidence of server support."
category: technology
topics: [minecraft, bedrock, testing, bes]
translationKey: bedrock-validation
order: 34
---

## Evidence levels

Automated tests establish behavior under simulated conditions. A live connection adds evidence about interaction with a particular server. Both can be necessary.

## Compatibility matrix

Record client, server and tool build versions alongside each result. Servers with the same version can differ in implementation. A successful connection does not establish every feature.

## Release checks

Match results to the build being released. Headless client tests cannot verify what a player sees on screen. See [Golem Network](/en/wiki/minecraft/bedrock/golem-network/).

## Related article

[Why can two Bedrock servers on the same version behave differently?](/en/posts/why-bedrock-servers-on-the-same-version-differ/)

## A comparable result

A matrix row should include the tool build, protocol version, server, last completed stage and untested areas. After a tool change, the old result still describes the old build. Retest affected stages.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [validation.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) - [server-targets.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/server-targets.md) - [releasing.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/releasing.md)
