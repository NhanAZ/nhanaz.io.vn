---
title: "Golem MCP"
description: "The local MCP interface for controlling and querying Golem."
category: technology
topics: [bedrock, golem, mcp, testing]
translationKey: golem-mcp
order: 33
---

## Role

MCP lets compatible tools send requests and read Golem results. Available capabilities depend on the running Golem mode.

## Access boundary

The integration uses local standard input and output. Manage access to the process and test server data as with other local tools.

## Before testing

Read the advertised capabilities, select an authorized test environment and define stopping conditions. See [Golem](/en/wiki/minecraft/bedrock/golem/) and [Golem Network](/en/wiki/minecraft/bedrock/golem-network/) for the two observation scopes.

## Related article

[Golem and automated Minecraft testing](/en/posts/golem-and-minecraft-testing/)

## Authority per process

Capture mode queries existing data. Network mode opens a configured connection, while simulation mode uses the test server's GolemAgent data. Configure each mode separately and grant access only to trusted hosts.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [golem-mcp.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md) - [decisions/0020-golem-mcp.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0020-golem-mcp.md)
