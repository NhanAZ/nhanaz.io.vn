---
kind: blog
title: "What does a reliable capture need to retain?"
description: "Integrity, completeness and provenance are separate questions."
category: technology
topics: [bedrock, capture, bes, programming]
translationKey: reliable-capture
path: /en/posts/what-a-reliable-capture-needs/
date: "2026-12-27"
order: 26
---

## Why can a valid capture lead to a wrong conclusion?

In the 18 October 2026 review, the Bedrock Engineering Suite project inventoried 29 captures. Twenty-three sessions had closed and six had failed. Seven sessions were selected for a closer look at packet ordering and terminal events. All seven passed the capture integrity verifier. The word “passed” is easy to misread here. One session stopped during a TLS handshake with the authentication service. Another retained all seven offered resource packs and disconnected before the downstream client entered the world. Both could preserve everything the recorder had received. The [failure review][review] classified the stages separately and left unresolved causes open.

This is a practical problem when handing a capture directory to an AI agent. An agent can parse JSON, see matching hashes and announce that the server worked. Another can find the last error and blame the server for the whole failure. Both conclusions exceed the evidence. Separate storage integrity, observation scope and session behavior when designing the report, before asking a model to summarize it.

This article uses the BES capture v1 format as a case study. Format and implementation details refer to revision `ef2b772`. Small examples are synthetic and do not contain a real account or session. An agent working with another revision should check the schema and CLI behavior at that revision before applying the procedure.

## Three questions, three different answers

**Integrity** asks whether the material present matches its stored references and format rules. The BES verifier checks event order, capture identity, counts, paths, sizes and blob SHA-256 digests. If a file changes after recording while its reference stays the same, verification can detect the mismatch. A matching digest establishes consistency with the reference being checked. It cannot establish who created the reference or whether the original observation was truthful.

**Completeness** asks what was collected relative to an intended scope. The manifest records status, a completeness flag and known limitations. A session may stop before world entry, or a particular observation layer may never have been enabled. Every referenced blob can be present while an unknown amount of data never reached the recorder. A completeness claim is bounded by the producer's definition and the recorded limitations.

**Provenance** asks where the data came from and what transformed it. An offline import can contain a file produced by another tool. A digest identifies the input bytes that were imported. It cannot authenticate the file's author or prove that it describes a real gameplay session. A report should identify the producer, whether the session is native or imported, and which transformations produced each view.

| Question | Relevant evidence | What remains unproven |
| --- | --- | --- |
| Are stored files consistent? | Verifier result, blob paths and hashes | Whether the session succeeded |
| How far did the session get? | Stage events, status and limitations | Whether every server feature works |
| Where did data originate? | Generator, revision, import source and explicit parents | The identity of the original author |
| What did a client display? | A separately scoped graphical-client test | What a headless client would have displayed |

This table is a classification proposed for reports. Keep each conclusion with its evidence and unknowns. A single boolean such as `passed=true` discards the distinction between an intact file and a completed session.

## Read the directory before reading packets

A v1 capture is a directory containing `manifest.json`, `events.jsonl` and `blobs/sha256/`. The manifest records the identity, opening and closing times where available, generator, options, counts and limitations. The event stream retains observation order. Blobs hold binary data referenced by digest. The first two hexadecimal characters form a subdirectory and the full digest forms the filename. The [format document][format] and [Go schema][schema] define the fields.

The following tree illustrates the layout. The shortened digest is a placeholder, so the path is not a valid reference.

~~~text
capture/
  manifest.json
  events.jsonl
  blobs/
    sha256/
      ab/
        ab...full-digest...bin
~~~

In v1, `events_path` and `blob_root` describe fixed locations. An untrusted manifest cannot make a reader safely open an arbitrary path merely by naming it. A reader should verify the digest syntax, the canonical path derived from the digest and containment within the capture root. A symlink can make an apparently local path resolve outside that root. The official verifier also checks file type, byte length and repeated references. Use it rather than treating a path string comparison as a complete security check.

Read `schema` before interpreting other fields. If the version is unsupported, record it and stop interpretation. An `open` manifest left after a process crash may have stale counters even though the event stream contains newer records. Preserve the original and report the observed state. Editing the manifest to make the numbers agree destroys evidence of the interrupted run.

## Why are there three notions of time?

An event has a monotonically increasing `sequence` starting at one, a UTC `time`, `unix_nano` and `elapsed_nano`. The two nanosecond fields are decimal JSON strings. This avoids losing integer precision when a consumer uses a floating point number type with limited exact integer range. The [Go schema][schema] declares the JSON representation. [RFC 8259][json] discusses interoperability limits for JSON numbers.

Use sequence to determine recording order. Use elapsed time to measure intervals within the same recorder process. Use UTC to compare with an external log, while allowing for clock skew and the difference between observation time and actual wire order. A clock reading from another machine does not automatically provide a common ordering authority.

Suppose events 41, 42 and 43 display the same second. Event 42 explicitly names 41 as its parent; 43 has no parent. The recorded relationship between 41 and 42 is evidence. The visual adjacency of 42 and 43 adds no relationship. A graph built from timestamp proximity can silently invent a response that the source never recorded.

The same issue appears in an imported file whose clock moves backwards. BES preserves source order and original source time, adjusting its displayed timeline when necessary and recording a limitation. Sorting all records by the original timestamp can reverse the order the producer actually wrote. The [offline import decision][import] explains why source order remains authoritative.

## Byte boundaries change what a count means

A terminating proxy has a client-facing connection and a server-facing connection. Each can be at a different stage. On the way to an application packet, transport may reassemble fragments and the library may decrypt and decompress a batch. BES records observations at distinct boundaries. A `transport.payload` is an application batch at the library network boundary. A `packet.raw` is a packet observation, while `packet.decoded` contains a structured view. The [capture-first decision][architecture] and [observability review][observability] explain the boundaries.

Imagine one batch containing three application packets. Adding the batch length to the three packet lengths counts representations of the same traffic more than once. Adding decoded JSON size measures a different encoding again. An agent asked for “traffic volume” should first specify the boundary, direction, connection and whether the result counts observations or unique stored blobs. If the requested metric is unavailable, return an explicit unknown value.

A library-level batch is not a raw UDP datagram. Optional socket observations use a separate `transport.datagram` kind and the `raknet_udp_payload` representation. The default does not enable them. A selected route may not use RakNet at all. The [datagram decision][datagrams] describes what is recorded at the socket and what remains outside scope. A read that fills the caller's buffer may be truncated. A shared listener may lack a connection ID.

An ACK, NACK or repeated sequence number is useful evidence about observed transport data. It does not independently prove that an application delivered a packet, that the network lost it or that a retransmission occurred. Likewise, a proxy's write timing is not a measurement of when a graphical client applied a chunk. State the observation point in the report so another reader can judge the inference.

## Follow explicit relationships

An event may contain `packet`, `blob`, `data`, `error` and `parent_sequence`. These are not present on every kind. `packet.id` identifies a packet type, while `packet.name` may be absent for an unknown type. A blob reference identifies a digest, size, path and representation. `data` is kind-specific structured content. Read it using the schema and event kind rather than assuming every event has the same shape. The [Go schema][schema] provides the exact JSON field names.

Here is a synthetic partial event. It illustrates a declared relationship and is not a complete event suitable for the verifier.

~~~json
{
  "sequence": 42,
  "kind": "packet.decoded",
  "direction": "server_to_client",
  "parent_sequence": 41,
  "packet": {"id": 9, "name": "Text"}
}
~~~

The example declares a parent. It contains neither a blob reference nor the decoded data. It cannot establish the contents of a message or whether the original bytes are retained. In a real capture, locate sequence 41 in the same capture, inspect its kind and representation, and check whether the relationship answers the question being asked. Do not infer a child from adjacency if the parent field is absent.

Decoded binary fields can be represented by size, digest and a short preview. The preview is not the original byte sequence. When exact bytes matter, follow the raw event and its blob reference. An absent field, an empty byte string and a zero value are distinct cases. A reader that substitutes zero for all three can invent a measurement that was never recorded.

A useful evidence reference includes the capture ID and sequence, the kind and direction, and the blob digest when relevant. Keep the reference within the private report if identifiers are sensitive. A public summary can use a locally assigned case label and a separately controlled mapping. The label is a navigation aid; it does not replace the underlying evidence.

## Run a repeatable CLI review

The [CLI guide][cli] and [analysis contract][analysis] describe the read-only commands. The following PowerShell example assumes the executable is installed and the directory is a local capture you may inspect. The output directory should have appropriate access controls. The commands may write sensitive information to the named files.

~~~powershell
$capture = "C:\private\capture"
bedrock-engineering-suite verify $capture > verification.json
$verifyExit = $LASTEXITCODE
bedrock-engineering-suite analyze $capture > analysis.json
$analysisExit = $LASTEXITCODE
bedrock-engineering-suite explain $capture > explanation.md
~~~

Save the exit code immediately after each command whose outcome matters. The analysis command can write a JSON summary and then exit with status 1 when verification finds integrity issues. A file existing on disk is therefore insufficient evidence of success. When invoking the process from a program, keep standard output separate from standard error, retain the exit status and parse the output only under the expected contract.

Start with verification, then read the manifest status and limitations. Next inspect the session milestones relevant to the question. A pack-only session can authenticate and exchange resources without a downstream world spawn. A direct Golem connection has no proxy bridge. An imported session cannot certify a native gameplay flow. These producer differences change which milestones can reasonably be expected.

For a bounded investigation of decode failures, use a selection rather than dumping the entire capture.

~~~powershell
bedrock-engineering-suite inspect --kind packet.decode_error --limit 20 $capture
~~~

The limit applies to matching events. Twenty returned rows do not establish that the capture contains only twenty errors. Record the filter and limit in the report. Use the aggregate analysis for counts, or scan the complete matching set under an appropriate resource budget. The [analysis contract][analysis] documents the selection semantics and the differences between the viewer and individual output formats.

A display predicate operates on one event at a time. Missing values do not satisfy a comparison, including inequality. For example, an event without a packet ID does not match `id != 9`. If the intent is to exclude ID 9 while keeping events without an ID, the documented predicate is `not (id == 9)`. Check the selected event kinds before comparing counts. The parser bounds predicate size and token count.

## Distinguish decode errors from transport errors

`packet.decode_error` reports a failure in a packet decoding step. `bridge.read_error` belongs to the bridge's read path. One can occur while another part of the session continues. In a same-protocol path, the bridge may retain and forward intact raw bytes while the derived decoded view fails. Counting decode errors and declaring every corresponding packet blocked would overstate the evidence. The [format document][format] describes this behavior.

Investigate backwards from the terminal event to the last established milestone. Record direction, hop and connection context. Separate errors generated during an offline view from errors observed during the live session. If there is no terminal event, say that termination was not observed in the available capture. If raw bytes exist but decoding is missing, identify the reader version needed for further investigation.

The [wire-fields review][wire] gives a concrete example. A 25-byte SubChunk sample initially had only 14 bytes attributed to named fields. Slice elements were allocated while reading, and Optional used separate presence and value destinations. The improvement followed actual reader destinations after allocation. Searching for a decoded value in the payload would have been ambiguous when values repeated. Unattributed bytes did not mean the bytes were absent.

For an agent, the lesson is to report both the observation and the coverage of the decoder. “The field tracer attributed 14 of 25 bytes in this sample” is checkable. “The other 11 bytes are corrupt” is not established by that observation. A new decoder may improve attribution while the original capture remains unchanged.

## A failed session can be a useful capture

Return to the October review. A TLS handshake failure occurred before resource negotiation. Another session reported an invalid ZIP during URL delivery, followed by a disconnect on the fallback path. A third retained seven packs and disconnected during world startup. These are different observations. The review did not recover the original HTTP body for the ZIP case, so it could not establish whether the remote body was malformed or a read error had been swallowed.

A later source inspection found that a library function discarded the return values from `io.Copy`. A synthetic reader could deliver a complete ZIP and then report an error. Parsing the ZIP alone could accept that case as success. The correction preserved copy and close failures before parsing, and a local HTTP regression omitted the final chunk after sending the ZIP. The test checked that the cache returned an unexpected EOF and retained no successful archive. This established a local defect and its correction. It did not retroactively prove the cause of the original remote failure. See the [failure review][review] for the distinction.

An agent can turn that investigation into three report entries. The observation is that a recorded delivery failed before spawn. The verified code finding is that the reviewed reader could lose a copy error, reproduced with a synthetic input. The unresolved question is whether that defect caused the particular remote failure. Keep the source and revision for each entry. This makes it possible to revise the last conclusion without rewriting the first two.

## Interpret summary counts carefully

The analysis output contains session milestones, capture status, counts, traffic dimensions, packet groups and verification issues. Packet groups use direction, numeric ID, decoded name and decode status. Artifact groups distinguish representations. Unique byte totals count a content-addressed blob once within each representation. The [analysis contract][analysis] defines these groupings.

Suppose three events refer to one 100-byte blob. There are three references and one unique blob. A storage question about that blob has an answer of 100 bytes. A question about observation count has an answer of three. Neither number alone gives network traffic volume. If the same digest appears under different representations, inspect the grouping rules before adding totals. The directory also contains the event stream and manifest, so blob totals do not equal filesystem usage.

The resource-pack summary reports whether a content key was retained without repeating the key. Other metadata can still be sensitive. Exact event inspection has a different exposure level from an aggregate report. Before sending data to a model service, identify the minimum fields required for the question. A question about spawn usually needs milestone states and supporting references, not login payloads, device identifiers or resource contents.

## A small counter for an agent

The following Python example counts event kinds and checks sequence continuity in a local directory. It opens two fixed files, does not open blobs, does not print payloads and makes no network requests. It is a teaching aid, not a replacement for the official verifier. Its 8 MiB line limit is a local example policy. A larger event will be rejected even if another reader accepts it. Use an authorized local copy.

~~~python
import argparse
import collections
import json
import pathlib
import sys

SCHEMA = "bedrockdebugproxy.capture.v1"
MAX_LINE = 8 * 1024 * 1024

def summarize(root):
    with (root / "manifest.json").open(encoding="utf-8") as f:
        manifest = json.load(f)
    if manifest.get("schema") != SCHEMA:
        raise ValueError("unsupported schema")
    if manifest.get("events_path") != "events.jsonl":
        raise ValueError("unexpected events path")
    counts = collections.Counter()
    expected = 1
    with (root / "events.jsonl").open("rb") as f:
        while True:
            line = f.readline(MAX_LINE + 1)
            if not line:
                break
            if len(line) > MAX_LINE or not line.endswith(b"\n"):
                raise ValueError("oversized or unfinished line")
            event = json.loads(line)
            seq = event.get("sequence")
            if type(seq) is not int or seq != expected:
                raise ValueError("sequence mismatch")
            if event.get("capture_id") != manifest.get("capture_id"):
                raise ValueError("capture identity mismatch")
            kind = event.get("kind")
            if not isinstance(kind, str):
                raise ValueError("invalid event kind")
            counts[kind] += 1
            expected += 1
    return {
        "events_scanned": expected - 1,
        "status": manifest.get("status"),
        "complete_claim": manifest.get("completeness", {}).get("complete"),
        "kinds": dict(sorted(counts.items())),
        "integrity_verified": False,
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("capture", type=pathlib.Path)
    args = parser.parse_args()
    try:
        print(json.dumps(summarize(args.capture), ensure_ascii=False))
    except (OSError, ValueError, TypeError, AttributeError):
        print("Cannot summarize this capture", file=sys.stderr)
        sys.exit(2)
~~~

The output deliberately sets `integrity_verified` to false. The script has not checked blob hashes, paths or all event fields. It also does not establish source authenticity. If the agent needs an integrity verdict, run the official verifier on the same finalized capture and retain its result separately. If the directory is still being written, the manifest and event stream can change between reads. Report the observation time and avoid presenting the counter as a stable snapshot.

For a test of the counter, create a temporary directory with a minimal manifest containing the schema, capture ID, fixed event path, status and completeness claim. Write two newline-terminated JSON objects with matching capture IDs, sequences one and two, and distinct kinds. The expected count is two. Change the second sequence to three and check that the program exits with status 2. Remove the final newline and check that it rejects the unfinished line. These fixtures test the example's behavior only. They are deliberately insufficient for BES verification.

## Imported captures and derived artifacts

BES can import selected ProxyPass and BTCP containers into a new local capture. The original file is retained as an `import.source` event and imported packet observations refer back to it. A readable header may be stored separately in metadata while the blob holds only the body. An unreadable or conflicting header can instead produce a decode-error event with unsplit bytes. The [import decision][import] and [analysis contract][analysis] describe these differences.

Do not assume every `packet.raw` blob has the same boundary as a native capture. Read the representation and producer context. The importer does not decode foreign packet bodies with the current packet pool, infer missing receive/send pairs or reconstruct omitted packets. Source timestamps can be imprecise or move backwards. A source correlation value is useful only within the scope in which the producer recorded it.

Native sessions can also produce an `artifacts/` directory with images, pack copies and observation indexes. These convenience views have their own status and limits. They may lag behind the canonical event stream. The [artifact guide][artifacts] explains which observations produce each view and how to trace an index back to source sequences. An absent cape image may simply mean no applicable image was observed.

A view marked complete means its reader reached the closed capture without a derivation error. It does not establish that an entire world was received or that a graphical client rendered every asset. A view failure can occur while the original bytes remain in the canonical capture. Inspect the view status and source references before deciding what must be repeated.

## Handoff and reproducible reports

The `.bdpcap` export is a ZIP-compatible portable copy of a verified, finalized capture. The format document describes deterministic entry ordering and metadata, so exporting an unchanged capture twice produces identical archive bytes. The export includes the manifest, event stream and referenced blobs. Convenience artifact folders are outside that canonical archive. An archive digest identifies the delivered file; blob digests identify individual objects inside it. Each answers a different question.

Export does not redact the source. Identifiers, endpoints, chat, login metadata, keys or third-party resources may be present. The [handoff guide][handoff] calls for private handling of raw inputs, reports and mappings. Decide who may receive the data and why before copying it. For a public report, prefer a synthetic example and aggregated findings. Do not include a private path merely because a local tool printed it.

A useful report can be structured as follows. This is a proposed report template, not the BES JSON schema.

~~~json
{
  "case": "example-01",
  "schema": "bedrockdebugproxy.capture.v1",
  "tool_revision": "record-the-tested-revision",
  "integrity": "verified-or-failed-or-unknown",
  "session_status": "failed",
  "observed_milestones": ["resource_pack_exchange"],
  "evidence": [{"sequence": 42, "claim": "pack exchange observed"}],
  "unknowns": ["world entry not observed"],
  "scope": "native upstream connection"
}
~~~

The example is synthetic. A real report must use the actual event sequence and the exact milestone definition supported by the tool revision. If a milestone is inferred from several events, say which ones and label the inference. Do not populate a field merely because the template has a place for it. A missing result should remain unknown, with a reason.

The [validation guide][validation] distinguishes authentication, pack exchange, spawn, post-spawn stability and bidirectional traffic. A headless protocol client cannot establish what the retail graphical client displayed. Match validation results to the tested build and named server. A later build can change behavior even if the protocol number stays the same.

## When an agent should stop

Stop interpreting a capture when the schema is unsupported, the input is changing during a supposedly final review, or verification reports an integrity issue relevant to the claim. Preserve the diagnostic result. A limited inventory can still be useful if it is labeled unverified. Do not silently repair the source or replace an unknown field with a guess.

When the question requires a missing observation layer, report that limitation. A packet capture cannot establish socket retransmission behavior without the relevant socket evidence. A completed pack archive cannot establish world entry. A successful file read cannot establish that an imported source was authentic. Each of these gaps has a different next step, and repeating a live connection is not automatically necessary.

The strongest report lets another reader follow the path from a claim to a source event, from that event to its bytes when needed, and from the observation to the precise tool revision. It also says what remains unknown. That is the practical value of a technical agent working with evidence: its conclusions can be checked, corrected and reused without asking a reader to trust an unexplained verdict.

## Sources and scope

The BES links below are pinned to revision `ef2b772` and describe that implementation. RFC 8259 is used for the JSON number interoperability discussion. The JSON and Python examples are original teaching examples, not records from a real session.

[Capture format][format] · [Go schema][schema] · [Analysis contract][analysis] · [CLI][cli] · [Failure review][review] · [Observation boundaries][observability] · [Capture-first decision][architecture] · [Datagrams][datagrams] · [Wire fields][wire] · [Offline import][import] · [Artifacts][artifacts] · [Handoff][handoff] · [Validation][validation] · [RFC 8259][json]


[format]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md
[schema]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/internal/capture/schema.go
[analysis]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md
[cli]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/cli.md
[review]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md
[observability]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-observability.md
[architecture]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0001-capture-first-terminating-proxy.md
[datagrams]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md
[wire]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md
[import]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0022-offline-capture-import.md
[artifacts]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md
[handoff]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md
[validation]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md
[json]: https://www.rfc-editor.org/rfc/rfc8259
