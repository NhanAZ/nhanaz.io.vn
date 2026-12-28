---
kind: blog
title: "What I learned comparing eleven Bedrock tools"
description: "Comparing scope, licenses and evidence helps determine what to build next."
category: technology
topics: [minecraft, bedrock, bes, open-source]
translationKey: tool-comparison
path: /en/posts/what-eleven-bedrock-tools-taught-me/
date: "2026-12-27"
order: 27
---

## Compare the questions a tool answers

A feature list can make two tools with a capture feature look interchangeable. Ask a concrete question instead. Are we inspecting a packet in a proxy, finding bytes after a session, observing a socket or reconstructing a world? Each question needs a different observation boundary. A tool can excel at one while lacking the data needed for another.

The BES tooling review pins revisions and the paths inspected. It does not claim exhaustive source review or a performance benchmark. The [tooling comparison](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/bedrock-tooling-2026-12.md) supports the observations below. Recheck the relevant paths when evaluating a newer revision.

## Gateway and live filtering

The reviewed bedrock-crustaceans/gateway path filters by name, client, direction, ID and size. That reduces noise during observation. To compare it with a BES CLI filter, ask when the filter runs and whether unmatched data remains stored. Filtering a display and discarding data at recording time have different contracts.

A comparison fixture can contain two packets with the same ID and opposite directions. An ID filter returning both is expected. Add the direction predicate and check that only the intended branch remains. Reopen the capture afterward to establish whether the filter changed the source or only the view.

## Spyglass and the client perspective

The review examines Spyglass overlay, export and statistics paths. Client-side offsets, bookmarks and field highlighting can help connect a packet to what a user sees. An offline viewer on another machine does not automatically have that context.

For directional totals, specify the byte boundary. A readable field tree does not establish that every byte offset was measured. If a tool highlights bytes from actual reader positions, test optional fields and elements allocated while reading. The [wire-field study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) documents limits of that measurement in BES.

## Bedrocktool and observed world data

bedrocktool has paths for its capture format and incremental map data. An exported map image does not establish a complete world reconstruction. Evaluate input framing, chunk data, actors and disk output independently.

BES has its own observation export paths. To import another format, verify its parser, provenance and fields that cannot be represented. Opening a file establishes only that the container was read to the indicated extent. It does not establish support for every variant sharing the same name.

## Gophertunnel is a building block

gophertunnel provides a Go dialer, listener and packet hooks. BES uses an adapter with local patches, so the library and suite are different products. The library supplies communication components. The suite adds storage, analysis and validation workflows.

When changing the library revision, inspect observation hooks as well as serializers. A session can connect while one kind of event stops being recorded. An integration fixture should check byte boundaries, direction and error state. A data-type round trip is a different test.

## PrismarineJS and JavaScript

bedrock-protocol provides a client and relay in the JavaScript ecosystem. An embeddable Node API serves a different goal from a standalone CLI. Decide whether the application needs a library interface or a durable capture that another person can review.

A working relay does not establish identical storage, discovery behavior or version coverage. Pin the client and relay revision actually used. For a JavaScript integration, importing an entire suite may be unnecessary. For an evidence handoff, inspect the available outputs and their provenance.

## Three ProxyPass branches

The review separates CloudburstMC/ProxyPass, Kas-tle/ProxyPass and SculkCatalystMC/ProxyPass by revision and file. One path describes packet storage, another pack downloading and another typed forwarding. A shared name does not establish a shared format or identical semantics.

To import one branch's capture, inspect magic, version and actual structure. Preserve unknown data as opaque where the contract allows it. A file extension cannot establish compatibility across forks. For typed forwarding, check which fields may be serialized again.

## Gophertunnel-debug and bounded history

A debug tool can expose callbacks and a buffer for viewing a flow as it happens. A ring buffer may overwrite old data when full. If investigation happens after a session, retention matters as much as display capability.

An agent reading a cursor needs to know when that cursor expires. If old records are gone, return an error or incomplete status. Do not present the remaining records as a complete history. A durable capture and a live callback serve different needs.

## MinecraftPacketDebugger and RakNet

A RakNet handling path exposes transport details absent from an application packet. For split or acknowledgement questions, obtain bytes at the relevant layer. A Bedrock JSON tree cannot supply missing UDP headers.

BES has an opt-in datagram observer at the socket boundary. It is not an interface-wide network capture. When comparing tools, record the interception point, data type and observation conditions. A datagram count cannot be directly compared with an application packet count.

## Wireshark and exported data

Wireshark provides dissectors and statistics across network layers. BES can export data from its recorded boundary for inspection. The export cannot create headers or metadata never observed. A compatible viewer format does not make the output a full network capture.

For a large payload exported in pieces, preserve event sequence and offsets under the export contract. Do not count pieces as distinct original packets. Check container size limits before interpreting the resulting records.

## Build a selection matrix

Use the question, required boundary, input format, retention and verification method as columns. A live overlay or filter can fit an in-session question. For a post-session handoff, durability, hashes and provenance may matter more.

For bandwidth, select a suitable socket source and define whether headers are counted. For plugin behavior, use a controlled simulation with a final-state assertion. A tool with many checked columns can still lack the one boundary required by the question.

## Read license evidence alongside capabilities

The review records license notices at each revision. A project license does not automatically grant rights to Minecraft assets or server data. When reusing code, inspect the specific terms and distribution obligations. When researching behavior, cite the source so another reader can check it.

Do not copy an implementation simply because it solves a similar problem. An independent implementation based on an authorized contract and synthetic fixtures can keep boundaries clear. Importing code calls for a separate license and engineering review.

## Verify a claim of equivalence

Choose a small fixture with two directions and an unknown field. Run both tools at the same boundary, recording input bytes and outputs. If one retains only a decoded tree and the other raw data, JSON field count cannot measure their relative completeness.

Then test truncated input and error handling. One tool may return success with a warning while another stops. Record the condition in the matrix. The result applies to the fixture and revisions actually tested.

## Hand off the comparison

Each row should contain a pinned source, question, observation, limit and missing test. When a source advances, check whether the relevant paths changed. If they did not, record the tree comparison rather than updating the claim solely from a version name.

When a capability is added, preserve the remaining gaps. Map export does not establish complete world reconstruction. Metadata filtering does not establish support for the entire Wireshark grammar. A useful matrix identifies the next concrete task.

## A worked selection

Suppose a team needs to investigate a missing resource pack after a session. Start with retention: can the tool preserve the offer, received chunks, archive result and disconnect? If it stores only the latest few events, the original offer may have disappeared. If it stores archives alone, the absence of an archive tells us little about negotiation.

Next check identity. Two packs can have the same size. A report must link observations through the pack identity and connection context. A tool that displays a name without a stable relationship may require manual verification. Record that limitation before comparing ease of use.

Finally check the export. A useful handoff includes a sanitized report, source reference and exact revision. If original bytes are restricted, explain how an authorized reviewer can verify them. A public screenshot can illustrate a view while leaving the underlying claim unverified.

## Review the costs of switching

A replacement tool can cover the current question while changing automation interfaces, file formats or retention. Inventory the existing workflow before migrating. List the commands used by scripts, the reports consumed by agents and the evidence needed for old cases. Test each against a representative fixture.

For a new importer, keep original files immutable and produce a separate derived capture. Record unsupported fields and the producer version. Compare known observations before and after conversion. A successful conversion should not imply that missing information was reconstructed.

If a required interface is absent, record the gap and decide whether a small adapter is justified. A feature name in a README is insufficient evidence of API compatibility. The decision should follow the actual task and its verification cost.

## Separate four kinds of equivalence

Protocol equivalence means two implementations process a set of bytes under the same versioned contract. Workflow equivalence means users can complete the same task with the required inputs and outputs. Format equivalence means one tool reads another's file with the intended semantics. API equivalence means a caller can use the same interface. Evidence for one does not establish the other three.

A library that decodes a Text packet correctly may have no way to inspect a session after the process exits. A good offline viewer may have no connection API. Name the kind of equivalence in the claim. When replacing a tool, test the kind the existing workflow actually depends on.

## Design a filter fixture

Create two events with the same packet ID but different directions and connections. Add an event without a decoded name. Filter by ID first, then add direction and connection. Record result count, event identities and order. If a name filter excludes unknown events, check whether that is its documented behavior.

Close and reopen the source. If the UI merely filtered a view, unmatched events should remain in the source. If the recorder deliberately discarded them, document the loss. For an investigation after a session, the inability to recover an excluded event may matter more than filter speed.

## Design an export fixture

Use a synthetic blob with known bytes and two events referring to it. Read the export and check both content hash and event count. An exporter may store the blob once while retaining two occurrences if the contract requires them. Counting files alone gives a different answer from counting occurrences.

If the destination format limits record size, test just below and above the limit. When data is split, check source identity and offsets. Do not count exported pieces as original packets. A clear rejection can be the correct outcome, depending on the integration contract.

## Test an older import format

Start with a valid fixture produced in the source format and a truncated copy. Check version recognition, event list and opaque data. On conversion, retain the source hash and importer version. Do not alter the original to make the sample pass. A parser failure and a field with no destination mapping are different results.

ProxyPass branches sharing a name need not share a format. Identify the branch and revision. When metadata has no direct mapping, retain it where the destination contract permits or report the loss. Creating a new file does not establish a lossless conversion.

## Include operational cost

An interactive tool may be awkward to automate if stdout mixes logs with data. Another may have stable JSON but require more setup. Measure the path from input to a reviewable report and record manual steps. A warm-cache run and a fresh dependency installation are not comparable without their conditions.

Storage needs a denominator too. Record session duration, events by layer and unique blob bytes. Deduplication means directory size does not equal total traffic. Enabling datagrams changes write cost. Include configuration and retention limits in the comparison.

## Read a source review as a source review

A row in the tooling study identifies a revision, file and observed workflow. It is evidence from that source scope. Without running a fixture, do not call the result a benchmark. Reading one path does not prove that a similar capability is absent everywhere else in the project.

When advancing a revision, compare the relevant path and dependencies that can affect it. An unchanged file may call changed code. If only the file hash was checked, state that limit. For an important claim, add a focused test or inspect the direct dependencies needed to support it.

## Make a selection decision

Suppose a team needs to find packet errors after a session and hand evidence to another reviewer. Mandatory criteria might include durable storage, clear byte provenance, connection filtering and report export. A live overlay can complement the workflow without replacing storage. Run a shared fixture and record which evidence meets each criterion.

If two tools meet the mandatory criteria, compare integration cost, license and ability to read old files. If one lacks a mandatory boundary, extra features cannot supply it. State the specific task, revision and conditions that would justify revisiting the decision.

## Keep the comparison reproducible

A reviewer should be able to repeat the selection without trusting a score. Keep the fixture, commands, tool versions and actual outputs. Mark untested claims as untested. If a source changed between runs, identify the changed path before attributing a different result to the tool.

The matrix can include a separate column for questions that remain open. For example, an export may preserve packet bodies while omitting a header stored in source metadata. That may be sufficient for one analysis and inadequate for another. The decision becomes useful when it explains the consequence for the task.

## When are two reviews independent?

A fork may retain most of its upstream code. Agreement between them is not necessarily two independent confirmations. The BES review distinguishes the Mojang schema from Go and Java codecs and pins particular files. For a field claim, check which implementations derive from the same schema and which have independently written read and write paths.

A live capture answers another question. It can establish bytes in one session without defining the full domain of valid values. Definitions, implementations and targeted fixtures can expose disagreements when used together. If the only sample carries a default value, retain that limitation in the conclusion.

## Select for the operator's task

A live observer needs to find an event quickly while retaining session context. An investigator the next day needs to reopen the evidence after the process stops. A conversion author needs a format and version contract. An interface that serves the first person well can lack an output useful to the other two.

Give each role the same test case. Ask the observer to find a packet, the investigator to reopen it and the integrator to export a report. Record manual steps, data sharing requirements and operations that could not be completed. The result identifies a concrete bottleneck instead of assigning a single score to the product.

## Test the failure path

A tool may display valid data well while handling a truncated file poorly. On synthetic copies, try a missing manifest, absent blob and unsupported version. Record the error, exit code and any output already created. If partial output resembles a passing report, automation needs an additional status check.

For filtering, test a predicate that matches nothing and one involving an unknown event. An empty result may be correct, but it must be distinguishable from an input read failure. An agent needs the number of examined events and filter scope before concluding that no error occurred in a session.

## A decision can change

A team might select BES for storage and analysis while using another library for a Node integration. Those choices can coexist when the boundary is explicit. A later requirement for an in-client view calls for another look at overlay capabilities. A UDP question calls for checking the scope of socket observations.

Keep the decision table with its date and revisions. After an update, recheck affected rows instead of changing every label. If a relevant file is unchanged, inspect its dependencies before retaining the conclusion. Mark a new path untested until it has actually been exercised.

For example, changing only an export UI may leave the stored format stable. A change to the parser underneath can alter the interpretation even when the UI file is unchanged. Compare a representative fixture on both revisions. Retain the old output and explain any difference before migrating an automated consumer.

## A selection case with explicit evidence

Suppose the task is to explain a session that downloaded packs and then closed. Ask the tool to identify the offer, pack identity, archive reconstruction result and closure event. A tool retaining only archives can inspect files but cannot answer the ordering question. A tool retaining events without original bytes may establish a milestone while leaving codec verification out of scope.

Then inspect the handoff. A report needs the revision, observation scope and unresolved error. If the original is private, use a synthetic fixture for a public example and preserve an authorized verification path. When selecting a tool, record why a mandatory criterion was unmet. A later review can retest that criterion when the tool changes.

For a second task, such as counting socket acknowledgements, repeat the selection from the beginning. The earlier choice may lack socket observations entirely. A tool can be appropriate for one task and unsuitable for another without any contradiction in the evaluation. Keep the two decisions separate so a future agent does not treat one result as a general ranking.

A criterion needs a concrete way to fail. If the requirement is to retain two occurrences of the same blob, the fixture needs two distinct events and the output must retain both identities. If the tool returns one row, record precisely what was lost. This gives an agent a repeatable check without requiring it to interpret a subjective score.
