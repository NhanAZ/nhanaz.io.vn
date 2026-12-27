---
title: "Bedrock session authentication"
description: "Account identity, connection authentication and display labels in tooling."
category: technology
topics: [minecraft, bedrock, security]
translationKey: bedrock-authentication
order: 28
---

## Connection sides

A proxy can connect to both a client and a server. Authentication on one side does not automatically establish verified identity on the other.

## Labels and evidence

Display names make logs readable but are not independent authentication evidence. When assessing a session, identify which component verified the information and when.

## Sensitive data

Account caches and captures may contain private information. Restrict access and keep tokens and real identifiers out of public examples. Test only systems you have permission to use.

## Read logs by connection side

A proxy can record separate metadata for the client and server sides. If labels differ, check each side's authentication state and the metadata source before drawing an identity conclusion.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [authentication.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) - [research/session-auth-interfaces.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/session-auth-interfaces.md) - [legal-and-responsible-use.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/legal-and-responsible-use.md)
