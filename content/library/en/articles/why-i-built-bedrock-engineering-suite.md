---
kind: blog
title: "Why I built Bedrock Engineering Suite"
description: "Connecting session recording, packet inspection and Bedrock testing in one workflow."
category: technology
topics: [minecraft, bedrock, bes, open-source]
translationKey: why-bes
path: /en/posts/why-i-built-bedrock-engineering-suite/
date: "2026-12-27"
order: 20
---

## Downloading every pack can still leave a session unfinished

A capture shows seven resource packs downloaded successfully. Counting the files alone might suggest that login completed. In the session review dated October 18, 2026, one session stopped after the downloads and before the downstream client entered the world. The review did not establish the final cause on the server side. Keeping that uncertainty matters more than writing a tidy explanation.

This is the kind of question that made me want to connect session recording with inspection and testing. A packet list shows data, but the reader still needs to know where it was observed, which connection produced it and whether it came before a disconnect. If those pieces must be assembled manually every time, another run can turn into an entirely different evidence set. The [session review](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md) provides the starting point for this example.

## The work sits between the tools

Imagine a report that a client can enter a lobby but cannot transfer to the next world. The investigator needs the session, destination, version and last observed event. A reader of the implementation needs the packet type and corresponding bytes. A test author needs a condition that can be checked in a later run. These needs share a timeline while asking different questions of it.

Bedrock Engineering Suite, or BES, uses the capture as the connection between these tasks. The proxy records observations, the CLI reads them into reports and Golem supplies a route for agent-driven testing. A readable report does not establish that a test ran. A working scenario does not establish compatibility with every client. The [project roadmap](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/roadmap.md) separates existing capabilities from work that still needs evidence.

## Why the proxy has two sessions

The client talks to the proxy listener. The upstream server uses a different connection opened by the proxy. Each side has its own negotiation and state. One side can finish a step while the other is still waiting. A generic success message therefore cannot identify which side is ready.

The first adapter uses gophertunnel for Bedrock communication. BES owns a capture model that is independent of that library. A file reader can inspect the evidence without opening a connection or loading a Go codec. The tradeoff is that the adapter must identify the boundary that produced each byte representation. Otherwise a reader may mistake decompressed data for bytes on the wire. The [architecture decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0001-capture-first-terminating-proxy.md) describes the choice and its limits.

## Three representations answer different questions

At the library transport boundary, a payload is application data after RakNet reassembly on reads or before fragmentation on writes. It helps answer what the library exchanged. It does not capture every UDP datagram at the network interface. Studying datagram loss or acknowledgements requires an observation source at the corresponding layer.

At the packet boundary, raw bytes contain the header and payload exposed by the adapter after the relevant processing. At the decoded boundary, a field tree records what the codec understood. A convenient tree can omit unread bytes or fail to represent unknown data. The decoded view therefore cannot replace the original bytes. When decoding fails, retaining both an error event and the observed bytes allows another reader to inspect them later.

Ask two questions of the same record. If the question is which named message the server sent, a decoded view may suffice when the codec matches the version. If the question is whether the reader consumed the entire payload, inspect length and decode status. The first answer does not settle the second question. The [capture format](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) defines these boundaries.

## Why a directory instead of one file

A capture directory contains a manifest, an event stream and content-addressed blobs. While the session runs, the recorder can append events without rewriting the entire dataset. A blob is published before the event that references it. After an abrupt stop, a reader can inspect the committed portion and recognize that the session did not close cleanly.

A hash identifies content and helps verify it on read. It cannot tell whether the recorder observed the whole session. Two events may reference the same blob while describing separate occurrences at different times. To count sends, count events at the relevant boundary. Counting blob files measures unique content instead. The [analysis documentation](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md) explains how to choose an output for the question.

## What happens when the queue fills

Disk writes may be slower than the rate at which a session produces events. An unbounded queue temporarily hides that difference and eventually turns it into memory pressure. BES uses an ordered writer with a bounded queue. When the queue fills, submission waits. Under normal operation this preserves accepted job order, but it can also change the time spent processing the session.

When comparing latency across runs, record the capture configuration and queue conditions. Recording more bytes may have a different cost from recording a small set of observations. Do not attribute the entire difference to the server. If the writer fails, inspect completeness and the error propagated to the forwarding path. The number of lines left on disk does not reveal how many accepted jobs could not be persisted.

## Turn a report into a testable question

For the completed-download example, I would first identify the connection and last stage supported by evidence. Then I would compare resource-pack events, connection closure and decode errors on the same timeline. If there are two hops, keep them separate even when timestamps are close. Without a spawn event, the report should retain the fact that spawn was not observed.

One hypothesis might be that the client never completed a step after downloading. Distinguishing that from a server-side problem requires another milestone or an authorized log from the relevant side. Add observation where the evidence is missing. A larger capture cannot reveal a layer that was never recorded. Without access to server logs, the conclusion stays within the observed scope.

## What Golem can check

Golem has simulation and network paths. Local simulation fits cases that need controlled state, repeatable actions and an observable result in a test environment. The network path uses a Bedrock client to run a session against an authorized target. The same operation need not mean the same thing in both paths because one uses simulated state and the other depends on the server and network.

For a startup test, define success through an observable milestone. A connection or completed authentication alone does not establish spawn. For a test that ends at spawn, quit after that milestone and record the limit. Do not open forms, move or perform gameplay actions merely to make the report look more complete. [Golem Network](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) and the [validation process](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) describe the boundary.

## Replace a broad support label with a small matrix

Suppose two servers advertise the same game version. One session passes authentication, resource packs and spawn. The other stops before spawn. A table with only version and support status hides the difference. A useful table records the tested client revision, target, connection route, last milestone and reason for incompleteness.

Each result belongs to a particular run. If a code change alters authentication, an old report does not become evidence for the new runtime just because the version name remains the same. The project has a specific rule for reusing reports across documentation-only changes while preserving the tested runtime revision. Readers need both the tested revision and the candidate revision. The [release process](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/releasing.md) states the conditions of that exception.

## When decoding fails but bytes remain

A protocol update can append a field to a packet. An older reader may return an object while leaving unread bytes. An older writer may omit the new field. If a proxy always decodes and reserializes before forwarding, it can unintentionally change the data. On a same-protocol route, it may retain the raw bytes and record a failure of the decoded view separately.

That does not mean every route forwards identical bytes. Changing a field or translating versions may require serialization. A report should distinguish raw and typed writes and identify the codec revision. To investigate a new field, compare bytes consumed and field values across codecs. Read the [protocol update process](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) before generalizing one sample to all versions.

## Resource packs form a sequence of states

A pack offer, received chunks, a reconstructed archive and client acceptance are different milestones. A matching file hash establishes agreement with the value being checked. It does not establish that the client applied the pack or entered the world. For an encrypted pack, the original archive and a decrypted result are separate artifacts.

Keep pack identity and observed order in the report. With several packs, completing the last listed pack does not establish that every pack was applied in the intended order. When a key is missing or a format is unsupported, record the status. Do not publish keys, tokens or third-party assets in an article. The [resource-pack documentation](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/resource-packs.md) and [responsible-use scope](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/legal-and-responsible-use.md) explain the relevant limits.

## A task for an agent

I would assign a narrow question such as identifying the last observed milestone before a session ended. The input is a closed capture directory, the tool revision and the authorized reading scope. The agent checks integrity first, reads the summary and selects relevant events. Counting milestones does not require putting every blob into the conversation.

The output should include a short conclusion, evidence sequence numbers, unknown conditions and a way to read the evidence again. If integrity fails, the agent can describe the diagnostic without relying on the capture for a confident server conclusion. If the question concerns post-spawn behavior and the session ended before spawn, say so. The [handoff contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md) helps distinguish original evidence from derived reports.

## Read results without losing context

A report may contain many decode errors. Before concluding that the session failed, inspect the direction, packet kind and subsequent events. A viewer error may arise after the session. A bridge error belongs to the forwarding process. Similar error descriptions can call for different investigations.

Consider a hypothetical sequence with a received packet, a decode error, an unknown view and a raw-forward event. It supports the claim that the decoded view failed while the raw route continued as recorded. It does not establish that the destination processed the content. That stronger claim needs a response or destination state with an explicit relationship. Keeping the boundary clear helps a test author choose the right assertion.

## Operational costs and open questions

Detailed captures consume disk and may contain sensitive data. Choose storage, access controls and retention before running. Review shared exports separately because even a summary may contain addresses or account labels. Keep the original within its authorized scope with hashes and tool information so it can be checked later.

BES also depends on adapter capabilities and exercised sessions. A compiling codec is not evidence of support for every server. One spawn does not establish long-term gameplay. When a layer lacks an observation source, state the limitation and propose a specific measurement. Additional labels in a report cannot replace a missing milestone.

## What I want to preserve in the next tool

The useful property is the path from a conclusion back to evidence. If a report says a session stopped during pack loading, another reader needs the event confirming that stage and the event showing closure. If the cause remains unknown, preserve that uncertainty. A tool should make checking faster and allow a hypothesis to change when new evidence arrives.

For an extension, I would prioritize a change with a concrete verification question. A new observation boundary needs field names, limits and an example distinguishing it from the old boundary. A test needs inputs, a success condition and an explanation of failure. Small changes of this kind keep the suite useful when protocols change and the next reader is an agent unfamiliar with the project.
## Walk through a report from beginning to end

Suppose a capture contains a pack offer at sequence 120, the last received chunk at 148 and a connection closure at 163. These numbers are illustrative and do not identify the reviewed session. We know the recorder observed those events in that order. Without a successful reconstruction event, the archive may still be incomplete. Even with an archive, the absence of a spawn milestone prevents a claim that the client entered the world.

The intervals are useful places to ask questions. Between the offer and the last chunk, did the expected pack identity remain the same? Between the last chunk and closure, was there an explicit acknowledgement? An acknowledgement may describe receipt rather than application. Check the event contract before treating it as proof of a later state. If the capture does not contain the relevant observation, record the gap.

When there are multiple connections, select the connection identifier before interpreting the order. A new hop can begin shortly after an old hop closes. Joining them by wall time alone can attach a failure to the wrong connection. Parent links are stronger only when the recorder could establish the relationship. Without such a link, label the connection as an inference and explain what supports it.

## Design a focused regression test

A test can check whether a same-protocol forwarding path preserves bytes when the decoded view fails. Create a fixture with known input bytes and a deliberately failing decoder. Run the forwarding path, compare the output bytes with the input, and check that the decode error was recorded. These assertions cover separate parts of the contract. A test that only checks the return value could miss a silent change to the payload.

If the path must rewrite a field, byte equality is no longer the right assertion. Specify which fields may change and which must be preserved. Decode the result with the appropriate version, then compare the values. Keep the fixture small enough that a reviewer can inspect the difference. Synthetic data is sufficient for a serialization test and avoids introducing account material.

A useful failure message identifies the assertion and the boundary. For example, a mismatch in the raw packet is different from a missing decoded-view error. If both are reported as a generic forwarding failure, the next investigator must repeat the experiment to learn what broke. Preserve the input fixture and the relevant output in the test artifacts.

## Record the conditions for a repeatable run

A report should identify the binary revision, observation options, authorized target and stopping point. For a public summary, remove private addresses and account labels. Keep the original within its authorized storage scope. If a second run uses different options, record that difference before comparing outcomes.

Consider two runs where one enables extra transport observations. A higher processing time in the second run does not by itself establish a slower server. The recorder performs additional work and may apply backpressure. To investigate, hold the target and workload as steady as possible, repeat both configurations and record the conditions. Even then, external network variation remains a possible explanation.

I would ask every report to answer three questions. What was observed, what was inferred, and what measurement could disprove the inference? When another authorized measurement is unavailable, the unknown remains part of the result. A later reader can continue the investigation without guessing which claims were measured.

## Know when to stop recording

A session may be sufficient for a login question and insufficient for a chunk question. Define the stopping milestone and storage budget before starting. If the milestone does not appear within the allowed time, close the session and record the last observed stage. A retry should produce a new capture with a new identity. Combining the two timelines can make separate attempts look like one continuous session.

Before comparing captures, check the target, version and observation configuration. Then compare milestones in the logical order of each session. An additional event on one side is a difference to investigate. Do not remove an unfamiliar event just to align the timelines. It may represent a valid branch, a configuration difference or a defect. The comparison becomes useful when a reviewer can inspect the event and decide which explanation fits.

A small comparison table can use milestones as rows and runs as columns. Distinguish observed, not observed and not applicable. A missing milestone does not establish failure when the recorder could not observe that boundary. Evaluate a test as failed only when the test requires the milestone and the observation scope is sufficient to establish its absence.

Keep the original reports alongside the comparison. If a later codec can interpret an unknown packet, produce a new derived view and identify the codec revision. The original observation remains valuable because it records what the earlier tool could see. A reader can then distinguish a change in the session from a change in the analysis.

For example, a new decoder may name a field that the old decoder left unread. The bytes have not changed. The interpretation has. Report both revisions before treating the new field name as a property established during the original recording.

## Review the evidence before publishing

Take the sentence “the server rejected the client.” Does the evidence include a rejection from that server, or only a local timeout? A timeout establishes that an expected response did not arrive within the observed interval. It does not identify who caused the delay. Replace the sentence with the narrower observation until the source of the rejection can be demonstrated.

Next check the granularity of the claim. A successful login belongs to one connection and one tested revision. A resource archive belongs to a pack identifier and a particular observation. A report that combines these without their identifiers can accidentally turn several partial successes into one apparent success. Include the relevant sequence numbers and distinguish missing observations from negative results.

Finally, check that the source can be opened by the intended reviewer. A private capture path on your machine is not a usable public citation. A sanitized report can explain the result and point to the project contract, while access to original evidence remains controlled. The public claim should be no stronger than the evidence available to its readers.
