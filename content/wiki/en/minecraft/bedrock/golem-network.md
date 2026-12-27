---
title: "Golem Network"
description: "Real Bedrock connections and the scope of network testing."
category: technology
topics: [minecraft, bedrock, golem, networking, testing]
translationKey: golem-network
order: 32
---

## Protocol connection

Golem Network uses a Go client to connect to a Bedrock server. Unlike simulation inside the server process, it exercises a network connection.

## Scenarios and observations

Requests can be supplied as JSON Lines or scenarios. Network events help inspect session progression and can be recorded in a capture.

## Limits

A command-line client cannot verify graphical rendering or interactions on a retail client. Record versions and connection conditions in reports. See [validation levels](/en/wiki/minecraft/bedrock/validation/).

## Related article

[Golem and automated Minecraft testing](/en/posts/golem-and-minecraft-testing/)

## Record results by stage

A test can distinguish connection, resource negotiation and world entry. If it stops during negotiation, report that stage and the observed events. A capture allows later review after the connection closes.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [golem-network.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) - [decisions/0017-go-network-client-golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0017-go-network-client-golem.md)
