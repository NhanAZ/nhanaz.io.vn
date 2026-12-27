---
title: "Golem"
description: "Testing behavior on a controlled server with Golem."
category: technology
topics: [minecraft, bedrock, golem, testing]
translationKey: golem
order: 31
---

## Server-side simulation

Golem has a mode that uses a PHP component on a test server to control simulated players. Scenarios describe actions and conditions to check.

## Reading results

The journal records what the simulation observed or performed. This helps test server and plugin logic, but does not establish that a graphical client rendered correctly.

## Choosing a mode

Use [Golem Network](/en/wiki/minecraft/bedrock/golem-network/) for questions about a real protocol connection. [Golem MCP](/en/wiki/minecraft/bedrock/golem-mcp/) exposes local control to compatible tools. Run only on authorized environments.

## Related article

[Golem and automated Minecraft testing](/en/posts/golem-and-minecraft-testing/)

## A test scenario

A scenario can create a simulated player, send a test message and inspect the resulting journal. Record the server and build used. Use a disposable test server because actions can change world state.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) - [research/golem-development-runtime.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/golem-development-runtime.md)
