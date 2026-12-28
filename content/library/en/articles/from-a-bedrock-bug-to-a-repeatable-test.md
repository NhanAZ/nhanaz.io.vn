---
kind: blog
title: "From a Bedrock bug to a repeatable test"
description: "Reading a fix history through evidence, reproduction conditions and regression tests."
category: technology
topics: [minecraft, bedrock, testing, capture]
translationKey: failure-to-test
path: /en/posts/from-a-bedrock-bug-to-a-repeatable-test/
date: "2026-12-27"
order: 28
---

## A valid ZIP can arrive through a failed stream

A pack download can fail in a subtle way. A parser sees only the bytes already available. If the reader returns an error after those bytes happen to contain a complete ZIP, the parser may still open it. Checking the ZIP alone can turn an incomplete transport into apparent success.

The BES review dated October 18, 2026 records code that discarded both return values from io.Copy. Three synthetic reader fixtures distinguish failure before data, during data and after a complete ZIP. The final case could be accepted before the correction. The [failure review](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md) records the results and the limits of their connection to a live session.

## Start with the actual observation

One Hub session reported an invalid ZIP in the URL cache and then disconnected during chunk fallback. That observation motivated a review of stream reading. The capture did not retain enough of the original HTTP body to establish that the code defect caused that particular response. The body itself may have been malformed.

Keep two claims. The first describes the errors recorded in the session. The second describes how the code can mishandle a reader. Synthetic fixtures establish the second claim. Separating them makes the correction valuable without assigning an unproven cause to the server.

## The reader contract

A Go read can return both a byte count and an error. io.Copy returns the total copied bytes and an error when one occurs. The caller must handle the error and the file's close state. A parseable ZIP cannot replace a successful stream completion check.

If copying fails, preserve the underlying cause through wrapping so callers can classify it. A temporary file is not a successful artifact. If closing also fails, report the appropriate failure and clean up under the contract. Parse only after the write path has completed as required.

## Three failure fixtures

The first fixture returns an error before any data. The second returns part of a ZIP and then an error. The third returns a complete valid ZIP and then an error. All three must pass through the copy path under test. In the last case the parser can open the archive, so it distinguishes stream validation from format validation.

Check the returned error, temporary file cleanup and absence of a published successful archive. A test that only expects an error for a truncated ZIP can pass the old implementation because the parser itself fails. Such a test does not protect the correction.

## An independent reader example

This synthetic Go reader illustrates the contract. It emits data and then returns a chosen error. Use a ZIP created by the test, without a real pack or network account.

~~~go
type failingReader struct {
    data []byte
    err  error
}

func (r *failingReader) Read(p []byte) (int, error) {
    if len(r.data) == 0 {
        return 0, r.err
    }
    n := copy(p, r.data)
    r.data = r.data[n:]
    return n, nil
}
~~~

When passed to io.Copy, the reader returns its error after the final byte. The copied count can equal the ZIP size while the error still matters. Another reader can return a positive count and an error in the same call. Add that case if the implementation under test supplies its own read loop.

## Test the HTTP boundary

A local integration test can send a synthetic ZIP using chunked HTTP while omitting the terminating chunk. The client may receive all ZIP bytes even though the HTTP stream did not end correctly. The BES review records a regression of this kind, expecting unexpected EOF from the cache and no successful archive retained.

The HTTP fixture exercises the path from the network library to the cache. It needs no game server. A parser test using only a byte slice misses the stream error. A test checking only the network error can miss an incorrectly retained successful artifact.

## Establish a real failing test

Run the fixture against the pre-correction revision and record the first failed assertion. For a complete ZIP followed by an error, the old path may return no error. This is more direct evidence than a change to the wording of an invalid-ZIP message. Run the same fixture under the corrected conditions.

Do not change the fixture between runs merely to make it pass. If the test contract was wrong, explain the change and rerun both revisions. Keep input bytes and any seed stable. A test passing on both versions has not demonstrated the defect.

## Protect the consumer

A stream correction should not silently change successful archive bytes or the capture format. The review records a consumer fixture with root and nested manifests, preserving ordering and metadata. A separate version gate also needed review when the producer released a new version.

Separate producer errors from consumer errors. If an archive is valid but the consumer rejects the producer version, update the gate only for the reviewed range. Do not accept every version to make the test pass. A paired producer and consumer fixture can expose a contract mismatch that separate unit tests miss.

## When only a live session shows the problem

One OP SMP session retained seven packs and then received Disconnect before downstream spawn. The initial review did not establish the backend cause. A later audit records a change to upstream pack completion order and authorized sessions reaching spawn on a specific runtime. Keep both historical observations.

If a local fixture passes while a live session still stops, locate the first differing milestone. Inspect connection lifecycle, pack order and closure timing. An arbitrary sleep can hide a race. A fixture controlling completion and closure order can test the proposed mechanism more directly.

## Hand over a regression

Record before and after revisions, fixture construction, commands and actual results. Identify the claim tested and the claim still open. For a live session, record binary, route, stopping point and limits. Keep tokens, private addresses and archives out of public reports.

A useful test identifies the failed boundary. If it only says the session failed, the next reader must inspect the whole timeline. If it says copy received all bytes but lost the stream error, the relevant branch is clear. Retain the pre-fix failure alongside the post-fix result.

## Know when the investigation is complete

A correction can resolve a reproduced code defect without fully explaining a historical incident. State that distinction. Establishing the cause of a real session may require additional authorized evidence. A passing test cannot prove that every earlier invalid ZIP had the same cause.

Keep a small reader contract test, an HTTP integration test and a format consumer check. Each can fail for a different reason. When a regression appears, the reviewer can identify the changed boundary before opening another network session.

## Separate three outcomes

A download function has at least three outcomes to check. Did the stream finish, is the container valid, and was an artifact published? A valid ZIP can arrive through a failed stream. A complete stream can contain a broken ZIP. A test that only opens the file does not check the other conditions.

Create a matrix with the three failure fixtures and a successful case. For a failed stream, require the error and no published successful artifact. For a clean stream containing a broken ZIP, require a parse error. For a valid ZIP and clean stream, compare output bytes with the source. The matrix distinguishes correct error classification from rejecting everything.

## Failure after the final byte

The example reader returns an error on the call after it has emitted its data. This resembles a source that discovers an abnormal ending after delivering the body. Another reader may return a positive byte count and an error in the same call. A custom loop must account for the bytes under the io.Reader contract while retaining the appropriate error.

Do not discard bytes solely because the error is non-nil. Do not discard the error because the count is positive. io.EOF has a specific meaning for normal completion; other errors need handling. Include both return patterns if the implementation owns the loop. A fix covering one pattern can leave the other broken.

## Check resource cleanup

A test can receive the right error while leaving a temporary file behind. Use a dedicated temporary directory, inspect it after the call and confirm that no successful artifact was published. Testing a close failure may require an injectable writer or another controlled seam. Do not fill a real disk to produce it.

If success renames a temporary file, check that publication follows successful copy and close. Preserve the cause on failure so a caller can classify it. Do not add automatic retries unless the contract permits them. Retrying can change the observed behavior and hide the original failure.

## Separate unit and integration tests

A synthetic reader tests the error contract at a function boundary. A local HTTP test checks whether the network library propagates an incomplete stream through the cache. They detect different defects. An HTTP test sending only a complete body misses the failure branch. A reader test alone does not establish which error the HTTP client returns.

For a chunked HTTP fixture, the terminating chunk is part of the HTTP contract. Deliberately omit it after the synthetic body so the client can detect incomplete framing. Use a bounded timeout and close the test server afterward. An external endpoint would add uncontrolled network conditions and make ordering difficult to reproduce.

## Check pack completion order

A later BES audit records a particular tested runtime and cold-cache sessions reaching spawn after upstream pack completion was deferred. This is a different result from the io.Copy test. An ordering defect can occur even when every archive is valid. Do not merge the two causes merely because both concern resource packs.

An ordering fixture should control upstream completion, downstream readiness and connection closure. Exercise valid orderings and early closure. Assert that completion is not sent before its prerequisites. The [deferral decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0014-defer-upstream-pack-completion.md) and [validation audit](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/audits/AUDIT-0226-deferred-pack-live-validation.md) describe the scope of the change.

## Read before and after results

A results table can include revision, fixture, expected error, actual error and remaining artifacts. If the old path reported a parse error and the new path reports a stream error, retain both the type and wrapped cause. If a complete ZIP followed by an error previously returned success, that is direct evidence of the contract violation.

For live sessions, record the route and last milestone as well. The later audit describes sessions reaching spawn and an observation interval at one runtime. Do not turn that historical result into a guarantee for every server or future runtime. If release requirements change, preserve the original scope with its revision.

## Choose the smallest next test

Suppose a new failure reports an invalid ZIP. First determine whether the reader reported a stream error. If the error is lost, reproduce that contract locally. If the stream completed cleanly, inspect the supplied bytes and parser behavior instead. A format error and a transport error can look similar at the user interface.

If both local contracts pass, examine the session timeline for a different first deviation. A pack may have downloaded successfully while the connection closed before a later milestone. Record the distinction before changing code. The next test should fail when the suspected mechanism is present and pass when it is absent.

## A small Go contract test

An independent test can combine a bytes.Reader with a reader that fails after the body. Check errors.Is against the chosen error and check the byte count. This tests io.Copy and the fixture, rather than the BES cache function. To protect the actual correction, call the archive-reading function and also assert temporary-file cleanup.

~~~go
package streamtest

import (
    "bytes"
    "errors"
    "io"
    "testing"
)

type errorReader struct{ err error }

func (r errorReader) Read(p []byte) (int, error) {
    return 0, r.err
}

func TestCompleteBodyStillReportsStreamError(t *testing.T) {
    body := []byte("synthetic body")
    sentinel := errors.New("stream interrupted")
    src := io.MultiReader(bytes.NewReader(body), errorReader{sentinel})
    var dst bytes.Buffer
    n, err := io.Copy(&dst, src)
    if n != int64(len(body)) || !bytes.Equal(dst.Bytes(), body) {
        t.Fatalf("unexpected copied body: %d bytes", n)
    }
    if !errors.Is(err, sentinel) {
        t.Fatalf("expected stream error, got %v", err)
    }
}
~~~

The test shows how a complete byte count and a stream error can coexist. For an archive test, replace the body with a synthetic ZIP that can be opened. More importantly, call the archive reader under test and check its error. Testing io.Copy alone cannot detect a caller that discards the error.

## Verify the wrapped cause

A caller may need to distinguish a transient stream error from a format error. With appropriate Go error wrapping, errors.Is can inspect the cause. Assert the sentinel rather than searching the error message. Wording can change while the contract remains correct.

If copy and close both fail, define the function's priority. Record which error is returned and how the other is reported. Cleanup must not silently turn failure into success. A close failure test may need a fake writer that returns an error on close.

## A controlled ordering fixture

For an ordering race, create signals for upstream data completion and downstream readiness. Coordinate the fixture so each signal can arrive first. Assert that the final completion step is sent only after its prerequisites are satisfied. Include early downstream closure and verify cleanup.

Use synchronization signals instead of fixed sleeps. A sleep cannot establish order under a slow scheduler. Set a finite deadline so the test cannot hang. If it expires, report the missing milestone and retain the fixture timeline.

## A negative control for the correction

A useful regression explains why it fails on the old revision. Run the same fixture under the same conditions before the change and record the first failed assertion. Then run it against the correction. If both pass, the fixture may not reach the defective path or the assertion may be too weak.

Keep a successful case as well so the correction cannot simply reject everything. A valid ZIP with clean completion should remain readable. An ordering fixture with all prerequisites should complete. Check output and resource state for each case.

## Turn evidence into a bounded task

An agent can receive a task to repair the copy path within a specified file scope. Supply the failing fixture, error contract and cleanup criteria. Ask for commands actually run and their results. Do not ask it to infer a server cause from a parser error.

Review the diff against the claim. If a change affects successful archive bytes, schema or a version gate, check the corresponding contract. A small correction can still affect a consumer. Retain the producer and consumer fixture where the interface crosses projects.

## Report an unresolved cause

A report might say that the fixture reproduces a discarded stream error after a complete ZIP, and the correction returns the error without retaining an artifact. The historical Hub session reported an invalid ZIP, but its complete HTTP body was unavailable to establish the same cause. This separates the corrected defect from the unresolved incident.

If additional authorized evidence arrives, update the historical claim separately. Do not reclassify every earlier ZIP failure as the same defect. Without further evidence, stop at the reproduced result. The next reader still has a useful regression and an accurate account of the uncertainty.

## A common correction at the wrong layer

If the final message says invalid ZIP, a developer might add a parser retry. The parser only sees the available bytes. Before changing it, check whether the reader reported an ending error and whether the caller preserved it. If the error was lost during copying, parsing the same bytes again cannot complete the stream.

Conversely, when the stream ended cleanly and the ZIP is genuinely malformed, preserving copy errors does not make the archive valid. Keep separate fixtures for the two cases. A correct change at one layer can leave a different problem at another layer unresolved.

## Check the producer and consumer boundary

A producer can create a valid archive that a consumer rejects by version. Test metadata and archive bytes together in a paired fixture. If only the version gate changes, verify the newly reviewed version and confirm that unreviewed versions remain rejected under the contract.

In an error report, identify what the producer emitted, how far the consumer read and which condition caused rejection. Do not put keys or real pack contents in a public fixture. A small synthetic archive makes the structure reviewable and repeatable. If a change loses metadata, the test should identify the specific missing field.

Keep the successful output unchanged where the correction promises compatibility. Compare archive hashes, metadata fields and ordering under the documented contract. A byte difference may be permitted in a regenerated container, but that permission must come from the contract. Record the comparison method so a future reviewer can distinguish a real regression from an allowed representation change.

## Explain the first failure

A test report should identify the first assertion that failed and the boundary it checks. A later cleanup failure is still relevant, but it cannot replace the original stream error in the report. Retain both when they occur. This makes it possible to fix the root contract violation and the resource leak independently.

For a timed ordering test, include the sequence of signals and the deadline. If the deadline expires before a prerequisite, name that prerequisite. Increasing the timeout without understanding the missing signal can hide a deadlock. A test that controls the signals should make the intended order visible in its output.

Retain a successful fixture to establish that the correction still accepts a clean stream. A suite containing only failing inputs could pass an implementation that rejects every archive.

As a final review, check that the test can distinguish the old behavior from the correction. If it checks only that an error exists, both the old parser and the corrected copy path may pass. Assert the error type or sentinel and the remaining artifacts. If both implementations still produce the same result, add the complete-ZIP-then-stream-error case that exercises the lost error.
