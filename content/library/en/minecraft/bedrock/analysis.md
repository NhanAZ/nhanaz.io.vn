---
path: /en/library/minecraft/bedrock/analysis/
kind: wiki
title: "Capture analysis and export"
description: "Choosing outputs for inspection, verification and storage after a Bedrock session."
category: technology
topics: [bedrock, capture, bes, programming]
translationKey: bedrock-analysis
order: 30
---

## Begin with the question

A capture can contain millions of events while an investigation asks a much smaller question. Whether the session spawned, whether a packet decoded and which world region was observed are different questions. Select the analysis mode from the question and retain the canonical capture as the comparison source.

This page follows the [analysis and export contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md) and [capture specification](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md). Commands and limits refer to the pinned revision. Check the help for the actual build before automating, and use data you are authorized to access.

## Structured summaries

The analyze command verifies a capture and emits a deterministic JSON object. The result contains build identity, configured and negotiated protocol values, session milestones, capture status, counts, packet groups, artifacts, packs and errors. Read these groups under the contract instead of depending on JSON field order.

For a connection issue, begin with the connected, negotiated, spawned and closed milestones. A session can close before spawning. Inspect capture limitations and grouped errors before concluding what happened. A missing milestone can reflect early termination or a producer that did not observe it.

Analyze can write diagnostic JSON and then return exit status 1 when integrity verification finds issues. A script should retain the output for investigation without marking the capture valid merely because the JSON parses. Explain renders Markdown from the same typed summary. It supports navigation and does not issue a protocol compatibility verdict.

~~~powershell
.inedrock-engineering-suite.exe analyze "<CAPTURE>"
.inedrock-engineering-suite.exe explain "<CAPTURE>"
~~~

Record stdout, stderr and the exit code separately. When the command fails, avoid treating the summary as a passing test. Keep paths and sensitive data in an authorized environment.

## Filter events under the contract

Inspect emits JSON Lines in capture order by default. Filters intersect. Select kind, channel, direction, stage or connection to establish the observation boundary. Packet names are case sensitive. IDs can be decimal or hexadecimal, including zero. A raw event may have an ID without a decoded name.

~~~powershell
.inedrock-engineering-suite.exe inspect --kind packet.decode_error --from-sequence 100 --limit 20 "<CAPTURE>"
~~~

The limit counts matching events before formatting. Sequence ranges include both ends. Since and until use elapsed time from capture start, with an inclusive start and exclusive end. Check the disabling value for each flag. An empty result does not establish that the packet was absent outside the selected scope.

The field filter uses a JSON Pointer within data and a JSON scalar value. Repeat the flag to combine conditions. Array indexes start at zero. Tilde and slash characters in field names need JSON Pointer escaping. A missing field differs from null, and number spelling can matter for exact matching.

## Display expressions

A display filter evaluates an expression over event metadata. Use parentheses to make grouping explicit. Precedence from highest to lowest is not, and, or. The parser bounds length and token count. When an expression is invalid, the viewer retains the previous result. Inspect the error before interpreting the visible list.

~~~powershell
.inedrock-engineering-suite.exe inspect --display-filter 'failed or (received and frame.len >= 1024 and id != 0x09)' --format summary "<CAPTURE>"
~~~

This example selects failed events or received events with the specified size and different ID. Not every field exists on every event type. Inspect a few unfiltered rows before using a filter for statistics, so the field has a meaningful interpretation in that scope.

## Wire fields and byte ranges

The fields, frames, maps and world views require a finalized capture that passes verification under the documented contract. Fields links supported fields to byte ranges in a blob. Offsets start at zero and ranges include the start but exclude the end. A string or byte array can include its length prefix. Unsupported fields leave gaps in attribution.

~~~powershell
.inedrock-engineering-suite.exe inspect --format fields --sequence 15 "<CAPTURE>"
~~~

A trace limits spans and nesting depth. Check the limited flag and any issue. Integer values are represented as decimal strings to avoid precision loss. Wire paths can differ from names in the decoded JSON. Do not pair raw and decoded observations merely because they are adjacent.

## Export to another tool

Raw output writes one exact blob. A missing blob fails, while an empty blob can succeed with empty output. Use binary safe redirection, such as PowerShell 7.4 or later under the project guidance. Choose a fresh file outside the capture because the shell can overwrite a destination.

PCAPNG uses Upper PDU data and metadata comments. It does not fabricate UDP or RakNet headers. Select one observation layer, such as packet.raw, transport.payload or transport.datagram. A large blob can span multiple frames sharing a sequence. Reassemble by offset, then check size and digest. Frame count need not equal event count.

## Reassemble RakNet messages

Frames groups datagrams using identity and ordering information allowed by the contract. It needs a verified capture with datagram recording. Filters apply before grouping, so a narrow limit can remove a required fragment. The summary line contains issues even when the command succeeds.

For split groups, a payload is assembled only when fragments are complete and consistent under the grouping keys. Identical repeated parts remain visible. Missing or conflicting groups have no complete body. An ACK or NACK alone cannot establish delivery or loss. Compression and encryption can remain intact in the assembled payload.

## Export observed terrain

World and mcworld aggregate observed events. A world export does not contain the original seed, player profiles or all unobserved regions. Read the report for unresolved fields and omitted data. A fill value is an export decision. It is not evidence that the actual world contained that value.

The mcworld exporter creates a new creative snapshot in supported dimensions. Missing primary cells can be filled with air and missing biome sections can use ID zero. Only block entities with a known nonair primary block are placed. Examine fill counts, unplaced actors, omitted items and tails before judging the result.

## Import an external recording

Import converts supported ProxyPass or pcap2 files into a new directory. Select the format explicitly and leave the source unchanged. The first event references the entire source file. The tool does not open a network session, replay traffic or authenticate the server that produced the file. Backward times retain the original instant and receive a visible adjustment annotation.

Check the file size, packet count and record size limits before importing. If writing fails after reserving the directory, retain the incomplete directory for investigation and choose a new name when retrying. A verified import establishes consistency of the converted local data.

## Investigate a missing block

Suppose a block is absent from an export. Identify the capture, dimension, coordinates and time cutoff. Inspect chunk, update and palette events. If base data is missing, an update can establish only one cell. When a runtime ID cannot be mapped, avoid choosing a similar looking block name.

Record the question, commands, sequences and mapping status. Compare the world view with source events and issues. If the exported file opens but the region is incomplete, inspect fill and unresolved counts before changing the writer. Distinguish unobserved, observed and exported state.

## Protect the data

Captures, JSONL, raw and PCAPNG files can contain private information. Some summaries deliberately omit keys while the source retains them. Restrict access, inspect the exact files before sharing and use synthetic fixtures for public reports. Avoid committing an export simply because its file extension looks familiar.

## Design a query that can be checked

Begin with a small unfiltered event set and identify which fields actually exist. A packet name filter applies where the name was recorded. To find raw events upstream, use kind and channel, then compare IDs and established links. Do not infer a raw to decoded association from adjacent positions.

Suppose the question concerns decode errors after sequence 100. Filter kind packet.decode_error and the starting range, then inspect the matching rows and metadata. If none match, check scope, producer and capture status. A transport error has a different kind. Broaden the query in controlled steps and record each changed condition.

For a nested field, imagine data containing an observation with a correlation value. The field flag takes a path and an exact JSON value.

~~~powershell
.inedrock-engineering-suite.exe inspect --field '/observation/correlation=12' "<CAPTURE>"
~~~

This example applies when the source contains that field, as in the documented ProxyPass import. The string "12" differs from the number 12. A slash in a field name is encoded as ~1 in JSON Pointer. Encode a tilde as ~0. Inspect a sanitized sample row before constructing a batch query.

## Ordering and query limits

Suppose events 101, 102 and 103 match while 104 does not. A limit of two returns 101 and 102 in capture order. It does not select the two most recent wall clock timestamps. For an entire interval, set appropriate lower and upper bounds and inspect the number of rows.

A single sequence or a sequence list can intersect other conditions. Duplicate numbers in a list match once. Parent sequence selects direct children through recorded links. It does not traverse an entire relationship tree. To investigate multiple steps, collect explicit links and build a separate graph.

The display filter precedence is not, then and, then or. Use parentheses for multiple branches. An expression selecting failures or large received frames includes small failures too. Changing the grouping can change the result set. Save the expression with the report so another reviewer can reproduce it.

## Interpret byte statistics

A 100 byte blob referenced by two events occupies 100 unique bytes and contributes 200 referenced bytes. If the events belong to different observation layers, adding their sizes can count the same information again. Select a layer first, then define whether the measure is event count, referenced bytes or unique storage. Each answers a different question.

For PCAPNG, select an explicit kind. A large blob can span several frames for the reader. Comments contain sequence and offset to support reconstruction. Check for contiguous nonoverlapping ranges, total length and digest. Avoid inventing network headers to make application data look like a real UDP packet.

~~~powershell
.inedrock-engineering-suite.exe inspect --kind packet.raw --channel upstream --format pcapng "<CAPTURE>" > upstream.pcapng
~~~

Use a shell with binary safe redirection and a new output file. If the command fails after writing part of the file, discard the incomplete result under your workflow. Never write output into the capture directory.

## Inspect a reassembled message

A fragment group is meaningful only within its grouping context, including session, connection, hop, direction, channel and relevant ordering information. Two fragments sharing a split ID do not necessarily belong to the same message. Check count, indices and duplicate content. If an index is missing, retain the incomplete state rather than joining the remaining parts into a complete message.

An early filter limit can remove a required fragment outside the selection. Broaden the range carefully and compare the summary and issues. Compression or encryption can remain intact after reassembly. Avoid associating a message with an application packet solely from nearby timestamps.

## World export and uncertainty

For a world export, identify dimension, region and cutoff. A chunk can receive multiple updates. When only part of it was observed, report coverage and fill decisions. A mcworld file that opens can contain air in unknown cells and default biome IDs. A screenshot cannot establish that unobserved regions match the server.

Suppose a runtime ID cannot be mapped. Inspect the registry for the same source and time. If it is absent, retain the ID and sequence in the unresolved report. For an actor, check its location, identity and representable item data. Count unobserved or unsupported attributes as omitted rather than inventing values.

## Import and clocks

The two import formats have different contracts. ProxyPass uses JSON Lines with base64 packet bytes. pcap2 supports the documented BTCP versions. The tool checks framing and limits before creating the new output. An unreadable header can produce an error event retaining the original bytes.

If a source timestamp moves backward, the importer preserves file order and annotates the adjusted time. Compare the source time for reproduction and use the adjusted capture time under the capture contract. Avoid deriving negative latency or reordering packets. Inspect the count of clock adjustments.

## Output for an agent

A report can contain the question, tool revision, source, filter, verification result and evidence sequences. Add limitations for each observation. If analyze reports an integrity failure, record failure even when JSON contains all expected fields. If a query is empty, state its scope and which data kinds remain unchecked.

## Check byte ranges independently

Suppose a 150000 byte blob is split into two PCAPNG frames. The comment on each frame retains its source sequence and offset. Sort the parts by offset. Check that the first begins at zero, that the next begins exactly where the previous part ends and that the final end equals the declared length. After joining, calculate SHA-256 and compare the source digest. Do not fill a missing part with zero bytes to obtain the expected length.

For a fields trace, a string span can include its length prefix. The byte range need not equal the decoded string content. Inspect the wire path, type and trace limits. If bytes remain unlinked, report them as unattributed. They may belong to fields that the tracer does not support.

A synthetic test can deliberately omit a frame and verify that reconstruction fails. Another test can duplicate a frame at the same offset. Decide whether identical duplicates are permitted and reject conflicting overlaps. Keep this policy separate from the canonical capture, where the original events remain available.

## Examine a fragment group

Imagine a group with indices 0, 1 and 2 observed in the order 2, 0, 1. If the grouping identity and content are consistent, assembly by index produces 0, 1, 2. If another part with index 1 contains different bytes, the group is conflicting. Do not select the newest part without explaining the decision. If the filter retains only 0 and 2, report the missing index and review the selection range.

A group identity needs sufficient context. A split ID can be reused. Retain session, connection, hop, direction, endpoints and ordering fields under the contract. Even a consistent group cannot rule out every possible full identifier wrap. State that limitation when using the result to reason about transport behavior.

An ACK indicates an observed acknowledgement at the recorded boundary. A NACK identifies an observed request according to the protocol interpretation. Neither alone proves that an application consumed a message. For delivery questions, define the endpoint and the evidence that would establish receipt there.

## Compare two analyzers

Run the old and new reader on the same finalized capture. Record revision, command and verification result for each run. Compare session milestones and packet groups first, then select a sequence with a difference. If totals change, check the filter scope and counting rule. If only a field changes, trace it to source bytes and the versioned contract.

Avoid updating expected results before explaining the difference. A new reader may correct an old error or lose information. Build a small fixture from the contract, verify it independently and record the reason for the expectation change. When evidence is insufficient, leave the discrepancy unresolved.

For a world comparison, hold dimension, coordinates and cutoff constant. Compare known cells separately from filled cells. A new exporter can change the fill policy without changing any observed block. Report changes in coverage and mapping alongside changes in the resulting file. This prevents a visually different world from being mistaken for a changed server state.

## A controlled import test

Create a synthetic ProxyPass file under the supported contract with two valid records and a truncated final record. Import to a new path. Check the exit code and error before interpreting any output directory. A directory remaining after a write failure does not establish a valid import.

Next use a valid fixture with two backward timestamps. Check that file order is retained, original time remains in metadata and the adjustment count is reported. For pcap2, record the BTCP version and size limits. Avoid deriving a game version when the source does not provide one.

A regression test should compare imported results and source sequences. There is no need to replay packets to test an offline importer. It performs no authentication or network connection, and local integrity cannot establish the origin of the input file.

For ProxyPass, distinguish a missing byte field from a present empty field. For pcap2, inspect the declared block boundary and record number. If a header cannot be read, inspect the error event and retained bytes instead of assuming a decoded body exists. The source file is retained as evidence, so restrict access to both the input and the converted session.

## Review a report before sharing

A useful report identifies the source schema, selected event range, filter and output mode. Include the verifier outcome and the limits that affect the conclusion. For a missing world cell, report dimension, coordinate, cutoff and mapping status. For a missing message, report the grouping identity and missing indices.

Remove private content only through an explicit sanitization step. A transformed report can no longer be assumed to match the original byte digest. Keep the original under access control and identify the transformation. If the transformation changes the behavior under investigation, construct a new synthetic fixture and document its expected result.

An agent can then cite a sequence without embedding its sensitive contents. A human with permission can follow the reference. When the evidence is unavailable to the recipient, describe the limitation and avoid presenting an unverified inference as an observed fact.

## Distinguish an empty result from failure

A valid query can match no events. A failed command can also produce no rows. Check the exit code, stderr and verification status before interpreting the result. If partial output was written before failure, do not treat it as a complete result set. Save the filter and range so another reader can distinguish no matches from an unreadable input.

For an automated pipeline, make these outcomes separate states. A successful empty selection can be recorded with its scope. A verification failure should stop downstream processing. A partial result can be retained for diagnosis only with an explicit incomplete status. Test each state using a synthetic capture and a deliberately invalid input.
