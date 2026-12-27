---
title: "What does a reliable capture need to retain?"
description: "Integrity, completeness and provenance are separate questions."
category: technology
topics: [bedrock, capture, bes, programming]
translationKey: reliable-capture
path: /en/posts/what-a-reliable-capture-needs/
date: "2026-12-27"
order: 26
---

## Keep a path to the source

A summary is easy to read and hard to verify without source events. BES captures retain a manifest, event stream and hash-addressed blobs. Exports can refer back to those pieces.

## What does a hash check?

A hash helps verify that data matches its stored reference. An interrupted session may still be intact within the recorded portion. Read the manifest status and limitations to determine whether the session completed.

## Before sharing

Images, resource packs and account data may accompany a session. Review content, usage rights and privacy before handing it over. Keep the original under appropriate access controls.

See [Bedrock session captures](/en/wiki/minecraft/bedrock/capture/) for the storage layout.

## An interrupted session

Suppose every recorded blob matches its hash but the manifest marks the session failed. Integrity verification can still pass. The recorded data matches its references while the session remains incomplete.

## Sources and scope

Based on BES documentation at the pinned revision `ef2b772`. [capture-format.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) - [session-artifacts.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md) - [archive-handoff.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md)
