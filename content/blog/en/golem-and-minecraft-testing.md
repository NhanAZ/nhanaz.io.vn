---
title: "Golem and automated Minecraft testing"
description: "Two ways to observe server behavior and the limits of each test."
category: technology
topics: [minecraft, bedrock, golem, testing, mcp]
translationKey: golem-testing
path: /en/posts/golem-and-minecraft-testing/
date: "2026-12-27"
order: 25
---

## Simulated players

Golem can control simulated players inside a test server through a PHP component. This helps check plugin logic and read behavior journals within the server.

## A real connection

Golem Network uses a Go client over a Bedrock connection. It answers questions about protocol progression that in-process simulation does not exercise by itself.

## Bounded control

MCP lets compatible tools submit requests and read results through a local interface. Define the authorized environment, success criteria and stopping conditions for a scenario. Neither mode replaces visual inspection of a graphical client.

See [Golem](/en/wiki/minecraft/bedrock/golem/) and [Golem MCP](/en/wiki/minecraft/bedrock/golem-mcp/) when choosing the test scope.

## Choose by the question

To check whether a plugin records an action inside the server, inspect the simulation journal. To check whether a network session reaches world entry, use the network client and record its session events. The results answer different questions.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) - [golem-network.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) - [golem-mcp.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md) - [decisions/0017-go-network-client-golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0017-go-network-client-golem.md)
