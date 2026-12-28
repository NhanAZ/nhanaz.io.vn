---
path: /en/library/minecraft/bedrock/capture/
kind: wiki
title: "Bedrock session captures"
description: "The BES capture format, integrity and the limits of a recorded session."
category: technology
topics: [minecraft, bedrock, capture, bes]
translationKey: bedrock-capture
order: 29
---

## What boundary does a capture describe

A Bedrock Engineering Suite capture is a directory using the bedrockdebugproxy.capture.v1 schema. It contains ordered events, session metadata and bytes referenced by hash. Its purpose is to let a reader inspect and decode what the tool observed. A capture is neither a complete server memory image nor a screenshot of everything the player saw.

The primary references are the [capture specification](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) and [session artifacts guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md). Field names below follow the pinned revision. A reader should select behavior from the schema in the manifest. A newer tool build does not necessarily imply the same layout.

## Directory layout

A typical recording contains manifest.json, events.jsonl and blobs/sha256. The manifest describes the producer, options, known limitations, status and final counters. The JSONL stream contains one JSON object per newline terminated line. Blobs retain original bytes addressed by SHA-256. Many events can reference the same blob.

A blob path is relative and derived from its digest. This illustration shows the shape rather than a valid hash.

~~~text
capture/
  manifest.json
  events.jsonl
  blobs/
    sha256/
      ab/
        abcdef....bin
~~~

Do not let arbitrary manifest paths relocate the event stream or blob root in schema v1. The specification describes events_path and blob_root as a fixed layout. Reject absolute paths, parent traversal and paths inconsistent with the digest. Check containment after resolving paths to prevent escape through filesystem links.

## Order and time

Sequence numbers start at one and define canonical order within the recording. UTC wall time helps correlate other systems. Unix nanoseconds and monotonic elapsed time from capture start serve different purposes. Nanosecond values are decimal strings to avoid precision loss in environments that use floating point numbers.

Sort events from one capture by sequence. Wall clocks can be adjusted, and several events can share a displayed timestamp. For elapsed intervals, use the appropriate monotonic field and a sufficiently wide integer. Do not compare monotonic times from two processes as if they shared a clock origin.

A parent_sequence can link a derived view to an earlier event when the adapter can establish the relationship. Do not infer a parent relationship from adjacent lines. Proxy events from both endpoints and the bridge can interleave. Retain connection ID, hop, direction and channel to distinguish their sources.

## Distinguish three byte boundaries

packet.raw references a packet body at the packet boundary. transport.payload describes batch bytes at the Bedrock connection boundary. RakNet datagrams, when enabled and supported, are observations at another boundary. Adding sizes across these layers can count the same data multiple times.

packet.decoded is a structured view. A binary field may contain only size, digest and a preview. To inspect full bytes, follow the raw event and its blob. A view with a collection limit may omit some items while retaining source bytes. Check producer options before concluding that data was lost.

For the bridge, forward_timing describes read, view generation and write durations for supported packet types. Raw mode preserves same protocol bytes, while typed mode can serialize a decoded object. A bridge write does not establish that the graphical client applied a chunk. A later transport event can provide evidence at the transport boundary under the source contract.

## Manifest and completeness

The recorder creates a manifest when opening and replaces it on close. After interruption it may remain open even though the event stream has newer data. Preserve the original and investigate a copy when recovery is necessary. Avoid editing the complete flag merely to make another tool accept the recording.

An incomplete capture can still be useful. Limitations and counters describe known missing, truncated or failed data. Distinguish orderly session shutdown, data integrity and scenario success. A recorder can close cleanly before a client spawns. A successful hash check cannot supply a spawn milestone that was never recorded.

## Verify blobs

For each reference, check digest syntax, the canonical path derived from it, regular file type and containment inside the capture root. Then check byte length and SHA-256. If several references point to one blob, a verifier can cache the hash of a stable opened file, but it still needs to validate metadata for each reference.

Suppose two events reference one ten byte blob. If the second declares eleven bytes, that reference is wrong even after the file and hash were checked for the first. Unique blob count differs from reference count. Unique stored bytes also differ from the sum of bytes referenced by events.

A path prefix alone is insufficient for containment. Resolve paths using the filesystem and apply a safe policy to symbolic links. For untrusted input, use restricted access and avoid opening files outside the capture. Canonical verification does not require extracting arbitrary archives.

## Canonical data and artifacts

The artifacts directory is a convenience view generated from recorded events. It can contain pack indexes, skin images and topic specific observations. Folders without relevant data may never be created. A missing cape does not automatically indicate conversion failure.

The view has its own status and limits. Its background reader may lag network traffic. On close, compare the final source sequence with the manifest. Derivation errors can appear in errors.jsonl while canonical data remains intact. A convenient image or ZIP should not be the sole source for verifying the capture.

A bdpcap export focuses on canonical data and referenced blobs. It does not automatically preserve every artifact folder. If derived images are needed for handoff, label them as convenience copies and check sharing permissions. Packs, skins and metadata may belong to other people.

## Durability and queue pressure

The recorder uses an ordered writer and a bounded queue. A new blob is written to a temporary file and renamed before its referencing event is appended. When the queue fills, the producer waits. The documented policy does not sample, drop or reorder jobs.

By default, every event is not durably synced individually. On close, the stream is synced before the final manifest is published. A power failure can lose recent writes not yet persisted by the operating system. The sync-each-event option increases synchronization of blobs and events and can increase latency when the queue fills. Storage hardware and filesystem behavior still matter.

## A repeatable reading workflow

Start with verify on a closed capture, then use analyze to inspect milestones and limitations. Retain exit codes, JSON and stderr separately. Identify a specific question, filter relevant events and follow parent_sequence or blob references as needed. A summary cannot replace source evidence for an important conclusion.

~~~powershell
.inedrock-engineering-suite.exe verify "<CAPTURE_DIR>"
.inedrock-engineering-suite.exe analyze "<CAPTURE_DIR>"
~~~

Replace the path with an authorized directory. For a decoding issue, retain the raw sequence, codec revision, packet type and failure reason. If the bridge forwards raw data after a view failure under the applicable contract, the view error does not establish a client disconnect. Check connection events and later milestones.

## Sources and sharing limits

The [capture specification](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) describes the schema and writer policy. The [analysis guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md) describes inspection and export. A recording can contain identifiers, chat, device information, keys and resources. Restrict access, inspect content before sharing and respect the rights of data owners.

## Design an independent verifier

A verifier should open the manifest under a supported schema, confirm the fixed layout and read events one line at a time. Bound line length before decoding JSON. Check capture identity and sequence under the contract. For each reference, validate path, length and digest. Only after processing the stream should it compare the final counters with a closed manifest.

A simplified model of the loop is

~~~text
expected = 1
for line in bounded_lines(events):
    event = parse_json(line)
    require event.sequence == expected
    validate_identity(event, manifest)
    for ref in references(event):
        validate_path_and_size(ref)
        verify_digest_once(ref)
    expected += 1
compare_final_counts(expected - 1, manifest)
~~~

This pseudocode omits many schema rules and does not replace the project's verifier. The digest function must establish that the file read is permitted inside the capture root. If hash results are cached, do not reuse them after a file changes. For a recording still being written, use a stable snapshot or label the result provisional.

## Calculate the counters

Suppose three events reference blobs A, B and A. A contains 10 bytes and B contains 20. There are three references, two unique blobs, 30 unique stored bytes and 40 referenced bytes. If the last event declares A to contain 11 bytes, the verifier must flag that reference's metadata. A previously correct hash for A does not make the final reference valid.

If another event references A in two fields, count according to the schema's counter definition. A JSON line count is not a blob count. When reporting disk usage, remember that the manifest, event stream, filesystem overhead and artifact copies are outside the unique blob byte total.

## Recover after an interruption

If the manifest is open, check whether the writer is still running before concluding that it was interrupted. For a stopped recording, keep the original read only and make a copy for analysis. Walk complete lines in order. A truncated final line may not be valid JSON. Report its offset and avoid appending a brace to manufacture an event.

A blob can be published before its referencing event is appended. An interruption between those operations can leave an unreferenced blob. Its presence does not establish which event would have referenced it. List orphaned blobs for investigation and avoid deleting them before understanding the state. If recovery requires a new recording, retain provenance and the range of data carried forward.

## Test a hypothesis with event order

Suppose a sequence contains packet.raw on the upstream side, packet.decoded on the bridge and forward_timing linked to the view. This establishes a recorded path but does not prove that a client rendered the data. Inspect write_mode and the corresponding transport evidence. When a parent link is absent, keep the relationship unknown.

For comparisons between machines, account for possible clock offset. A sequence is meaningful only within its capture. An earlier UTC timestamp on another machine does not override canonical order. For internal latency, use a duration recorded by the producer at a defined boundary and state which stages it includes.

A useful timeline can have columns for capture ID, sequence, endpoint role, kind, parent, monotonic time and the specific evidence being tested. Do not sort all records by timestamp and then infer causality from proximity. For example, an unrelated background packet can appear between a raw event and its decoded view.

## Interpret a decode failure

A decode error can be a view failure while a same protocol bridge continues forwarding original bytes. Locate the raw event and unknown view, then inspect subsequent forwarding evidence. The failure describes the decoder's outcome. It does not automatically describe what the remote client did.

If the raw read itself failed, inspect the transport or bridge read error. A partial payload cannot be treated as a complete packet fixture. Record the first missing byte and the protocol revision. Compare against a known valid synthetic fixture before deciding whether the decoder or input changed.

## Export and verify a portable copy

The export command creates a ZIP compatible bdpcap file from a finalized capture in closed or failed state without verification issues. It rejects an existing output and a path inside the source directory. Choose a new path in a private directory. The archive contains the manifest, JSONL and each referenced blob once. Entry order, timestamps, modes and compression method are fixed so that two exports of an unchanged source produce the same bytes.

~~~powershell
.inedrock-engineering-suite.exe export "<CAPTURE_DIR>" ".session.bdpcap"
~~~

The JSON output reports path, digest, length and entry count. Review stderr warnings and information about decrypted packs or imported sources. A portable file is not automatically sanitized. It can contain payloads, identifiers, endpoints and resources. Creating an archive does not grant permission to publish it.

To reopen a trusted archive, extract it into a new restricted directory. For an untrusted archive, inspect entry paths and bound size and entry count before extraction. Avoid overwriting files and reject absolute paths or parent traversal. Then run verify on the directory containing the manifest. The archive digest can establish whether the handoff file changed, while verify checks its internal structure under the schema.

## Walk through an event sequence

Suppose sequence 40 is packet.raw upstream, 41 is a background event and 42 is packet.decoded on the bridge. Sequence 43 has a parent_sequence pointing to 42. Only the recorded relationship establishes the derivation. The intervening event does not change that link.

If 43 is forward_timing, inspect write_mode and the durations described by the contract. A write can finish at the tool boundary before the client processes the data. To establish what appeared on screen, obtain a client observation or other appropriate evidence. A write duration cannot measure rendering time.

Another packet might have decode_error and an unknown view. Check whether raw bytes remain intact and whether forwarding continued under the same protocol contract. If the connection later closes, temporal order alone does not establish that the decode error caused the closure. Inspect the close reason and related events before concluding a cause.

## Filter at the right boundary

A packet statistic needs a defined counting unit. To count upstream packets, filter the corresponding channel and direction. Do not count a bridge packet.decoded and its packet.raw as two independent packets. For transport bytes, select the transport boundary and state the time range. A difference from application byte counts is a consequence to investigate at the observation boundaries.

With a two sided proxy, source and destination events may contain different bytes when the tool reserializes a typed packet or rewrites a transfer. Compare fields and links under the contract instead of requiring equal hashes. For latency, use the recorded duration and identify the stages it includes.

## Test a reader across schema changes

Create a small synthetic fixture with a closed manifest, two events and one shared blob. Establish the expected result. Then change the sequence, second reference length, digest and path independently. Each mutation should produce the corresponding error. Add a truncated JSON line and an open manifest to test incomplete status reporting.

For an unsupported schema, stop or select an explicitly supported adapter. Trying the closest schema and reporting integrity would conceal unknown rules. A conversion should create a new recording and retain the source, converter revision and any fields that could not be preserved.

## Hand off evidence to an agent

Provide the capture identifier, tool revision, question, sequence range and an authorized path. Include verification status, limitations and acceptance criteria. If only a sanitized copy is available, record the transformations and calculate hashes for the new copy. Avoid placing sensitive bytes into prompts merely for convenience.

A useful report separates observation, inference and uncertainty. For example, a packet was observed upstream, it may relate to an update, and client application remains unverified. The reviewer can open the relevant source instead of relying on an unsupported summary.

## Check recovery and storage limits

A stopped writer may leave a complete blob without a corresponding event. This follows from publishing the blob before appending the reference. An orphan alone cannot identify the missing event. Preserve it during investigation and report the last complete event rather than inventing a continuation.

A full queue blocks submission under the documented policy. To investigate a slow session, compare queue peak counters, event volume and the configured synchronization policy. Peak memory counters do not establish how long the producer waited. Measure the relevant duration separately and account for disk speed and workload.

For a controlled comparison, use the same test scenario with the same build and storage location. Change one recording option at a time. A sync policy change can affect the live path when the queue fills. Record both the observed timing and whether the capture closed and verified. Do not infer packet loss simply from a longer duration.

## Preserve an auditable result

A closed capture can be valid while the intended scenario remains incomplete. State the expected milestone and identify the last observed one. A report about resource transfer might distinguish advertisement, archive storage and completion. The presence of an archive alone does not establish spawn.

Keep the source immutable and record the analyzer revision. If a later decoder interprets a field differently, compare both views against the raw packet and contract. Preserve the discrepancy until it is explained. Updating an expected result without reviewing the source can hide a regression.

## Review the sharing boundary

A canonical capture can contain player and device identifiers, chat and content keys. Derived folders can contain private skins or pack assets. Inspect the exact material being shared and obtain the relevant permission. An archive checksum detects changes and does not remove sensitive content.

For routine tests, prefer a synthetic fixture that reproduces the contract issue. If a real sample is essential, restrict access and document retention. A sanitized sample may have different offsets and lengths. Recheck the failure against that sample before handing it to another reviewer.

## Check archive reproducibility

Export an unchanged finalized capture twice to two new output paths. Compare the SHA-256 digests of the archives. The export contract fixes ZIP metadata to make the output reproducible. If the digests differ, first check whether the source changed between exports, then compare entry lists and contents. Equal hashes do not establish that a scenario succeeded.

A separate recovery test can use a synthetic copy. Truncate its last line while retaining the blobs and observe how the reader reports the error position. Restore the line from the original fixture and verify again. Never perform destructive tests on the only copy of a recording. In the result, distinguish bytes recovered from a known source from values inferred by an operator.

For an archive handoff, retain the expected digest through an authorized channel and verify the received file before extraction. Then verify the extracted capture. These checks protect different boundaries and neither proves that the recording contains all server state.

Record the verifier revision with the result so that a later comparison can reproduce the same contract checks.
