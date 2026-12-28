---
kind: blog
title: "Why can two Bedrock servers on the same version behave differently?"
description: "A version number starts a compatibility matrix but does not replace testing."
category: technology
topics: [minecraft, bedrock, testing, protocol]
translationKey: server-differences
path: /en/posts/why-bedrock-servers-on-the-same-version-differ/
date: "2026-12-27"
order: 23
---

## A matching version is only the starting point

Two servers advertising the same Bedrock version can take players through different startup paths. The advertised version helps select a client. It does not describe the server implementation, pack configuration, transfer route or account state. When one session joins and another stops, compare observed milestones before attributing the difference to a codec.

The BES target catalog separates display names, selectors and reference addresses. These values can differ. Discovery may select another endpoint at runtime. The [target catalog](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/server-targets.md) records examples where displayed names and catalog selectors differed at the time of review.

## Three identities for one target

A display name serves the player. A selector is a value supplied to discovery. An endpoint is the address selected for a connection. A display name can change while a selector remains in use, and a selector may resolve to different endpoints over time. Record all three when available to distinguish an input-name problem from a connection problem.

In the December review, the Enchanted name shown in a screenshot differed from the catalog selector. This is a historical example, not a guarantee of the current name. If the service rejects a name copied from a screenshot, inspect the authorized catalog before changing the codec. Do not silently substitute a different target with a similar name.

## Compare milestones

A validation table can include transport connection, authentication, pack negotiation, world initialization, spawn and closure. Each row needs its own evidence. If transport succeeds and authentication fails, the absence of spawn follows from an earlier failure. It does not establish a chunk-loading defect.

For each milestone distinguish observed, not observed, explicit failure and not applicable. A direct client has no downstream bridge, so missing bridge events are normal. A packs-only session intentionally stops before spawn. Treating both as spawn failures would measure the wrong contract.

## Resource packs change the sequence

Servers can offer different packs and metadata. An offer, received chunks, a reconstructed archive and client acknowledgement are separate steps. A shared protocol version does not guarantee the same pack count or order. Compare pack identity and event relationships. Equal sizes do not establish that two packs are the same.

If an encrypted pack cannot be decrypted by the tool, record that failure separately from connection state. A missing key or unsupported format can prevent a decryption gate from passing even when the session progressed further. Keep keys and pack content out of public reports. The [pack documentation](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/resource-packs.md) describes the storage boundaries.

## A transfer adds another hop

A lobby can send a Transfer to another target. The new session has its own connection and context. Keeping only the first target can misattribute a later failure to the lobby. Keeping only the final target loses the path that led there. Record the transfer relationship, timing and last milestone for each hop.

A proxy may need a transfer-following mode to continue observation. Following is a tool configuration and does not establish that a retail client takes the same path. Define in advance whether an authorized test follows the hop or stops at transfer. A configured stopping point is not a server failure.

## Authentication has several boundaries

A local account label selects stored sign-in material. It does not establish which identity the server accepted. A TLS failure at an authentication service can occur before the server receives a Bedrock session. Reading only the final message could confuse a service failure with a server rejection.

Record the stage, error type and origin. Never put tokens in an issue. Without an authentication response from the server, keep the conclusion at the observed boundary. Do not switch accounts to probe enforcement behavior. Each server's rules still apply to an observational tool.

## Separate policy from technical capability

An endpoint may answer a ping while prohibiting proxy connections. Technical connectivity does not grant permission to test. The BES target catalog includes separate policy and usage cautions. When a server prohibits a connection method, do not evade the restriction by changing accounts or disguising the source.

Prefer a local environment under your control for regression tests. For external targets, stay within the authorized scope and stop at the required milestone. An unperformed result due to missing permission is more accurate than substituting a different target and reporting it as the original one.

## The same version can use different codecs

Two clients may report the same protocol number while using different library revisions. A serializer fix or local patch can affect processing. Record the binary version command, commit and configuration. Compare a fixture at the same boundary before attributing the difference to the server.

If the same packet decodes differently, retain bytes and direction. One reader may leave trailing data or select the wrong pool. If corresponding bytes truly differ, examine session state and server choices next. Matching packet names do not establish matching payloads.

## An illustrative comparison

Suppose A and B both advertise 1.26.x. A has authentication, pack completion and spawn milestones. B has authentication and a pack offer followed by closure. The table establishes that spawn was not observed in B's recording window. It does not identify the cause of closure. If B has an explicit download error, add that error with its sequence.

If B is marked incomplete, confidence in the absence of other milestones decreases further. Check integrity and limitations before comparing. Equal pack counts do not establish that both clients applied packs in the same order.

## When an optional branch appears

A server may automatically send a form in the lobby. A form event establishes that the server sent an interface, not that a player selected anything. A startup test ending at spawn need not submit a choice. For a separately authorized child-route investigation, read the current form because its entries can change.

Distinguish navigation, maintenance and actionable entries. After selecting an authorized route, record whether the server sends another form, a transfer or an error. Do not assume an index from an earlier form still names the same item in a later run.

## Compare reports by revision

A live report belongs to the binary that actually ran. After a code change, an old result does not establish the new binary's behavior. The BES release decision has a documentation-only exception checked against an ancestor revision and file scope. Retain both tested and candidate revisions when using that exception.

Do not mix local fixture results with real server sessions in a comparison table. A local fixture checks a contract in a controlled environment. A live session checks one particular communication path. Both matter and can expose different defects.

## An investigation with a stopping point

Begin with a narrow question such as the first milestone that differs between two sessions. Check versions and authorization, then read the manifest, integrity status and milestones by connection. Compare the same boundaries. Open packet details when they can distinguish a specific hypothesis.

If the first difference is pack acquisition, inspect pack identity, download state and related errors. If the difference precedes authentication, inspect discovery and authentication service stages. Without a source on the server side, record what remains unknown. Do not run unlimited connections in search of an answer.

## Hand the result to an agent

Ask for the logical target, observed endpoint where permitted, revision, configuration and stopping milestone. Cite event sequences. Separate observations from hypotheses. For each hypothesis, name a test that could distinguish it from another explanation.

Public reports should omit private addresses, account labels and sensitive bytes. Keep original captures in appropriately controlled storage. The [validation process](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) and [spawn stopping decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0018-minimal-spawn-release-validation.md) define the release report's scope.

## What the seven reviewed sessions show

The October 18, 2026 review inventoried 29 captures, with 23 closed and six failed. Seven focused sessions were examined for packet order and terminal evidence. All seven passed the canonical integrity check. These numbers answer different questions. A failed session can be recorded correctly according to the capture contract. A valid hash and event order do not turn it into a successful session. The [failure review](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md) keeps verification and interpretation separate.

### Two errors before pack negotiation

One session encountered a TLS handshake timeout on a Minecraft authentication HTTPS request. Another encountered unexpected EOF on the authentication path. Both stopped before pack negotiation. Neither observation establishes a gameplay failure at the server. They also do not identify exactly which network component caused the error. A fair comparison records the authentication stage and reported error, then considers server behavior only when there is evidence from the server connection.

If a later run succeeds, retain both results. The success shows that the later run passed that milestone. It does not establish that the earlier error came from the codec or account. To test error handling in code, a synthetic reader or service can fail at the relevant stage. This gives a repeatable test without opening many live sessions.

### URL failure and fallback

One Hub session reported an invalid ZIP from the URL cache, followed by an upstream disconnect during chunk fallback. The capture could not recover the complete original HTTP body to establish why the ZIP was invalid. A Box PvP session instead recorded three URL requests with remote TCP resets, followed by a rejected fallback. Both lacked a successful archive, but their initial errors differed.

Counting final archives alone could show zero for both. Read the pack source, download error, fallback decision and disconnect in order. Do not infer identical URL responses from the absence of files. A parser error can conceal a reader error, but a separate code review and fixture are needed to establish that defect.

### From an observation to a reproduced defect

The review found that an archive reader discarded both return values from io.Copy. With synthetic inputs, a reader failure before or during a ZIP appeared only as an invalid-ZIP error. More importantly, a complete ZIP followed by a reader error could be accepted. The correction preserves copy and close failures before parsing and removes the temporary file on failure.

This establishes a stream-handling defect in the tested code. It does not establish that the defect caused the historical Hub response. To test the correction, the project used local HTTP with a synthetic ZIP and an incomplete chunked response. The expected result is a stream error with no successful archive retained. The fixture requires no account, key or real resource pack.

### Startup after all downloads

The OP SMP session retained all seven offered packs, then received an upstream Disconnect before downstream spawn. Later startup writes encountered the closed downstream connection. That order helps prevent attributing the final error to the first write. The backend reason and any local contribution remained unresolved in the original review.

Later tests at a different revision recorded deferred upstream pack completion and cold-cache sessions reaching spawn. Those are new observations for the exercised path. Preserve the original report so readers can distinguish the initial evidence from the result after a change. A later successful run cannot establish the previously unknown cause of the earlier session.

### Transfer without a second dial

One Hub session spawned and sent Transfer. The route probe reported DNS timeout, and no second-hop upstream dial followed before closure. This does not establish that the destination rejected a connection. The recorded path did not reach the dial. Combining both hops into one status would erase that boundary.

In the Mines session, the offer and a ten-pack exchange completed before the upstream refused the selected backend. No child archive event was emitted. Zero child archives does not mean zero offered packs. For handoff, retain each hop's identity, final milestone and separate classification.

## Build a comparison table

Create a row for each milestone and a column for each run. Enter the status and an evidence sequence. For a not-observed cell, record the observation window and recorder capabilities. If a packs-only mode intentionally stops early, mark the later milestone not applicable. If an explicit error exists, preserve its origin and stage. The table then identifies the first differing milestone instead of merely contrasting final status messages.

Check the comparison conditions next. Did the binaries use the same revision, codec and recording options? Did the logical target resolve to the same route? If several variables changed, the result can still be useful while leaving the cause unresolved. Select a local fixture for a controllable hypothesis. Request a live run only when it is needed and authorized.

A falsifiable hypothesis says what would disprove it. If the suspected cause is a field decoded incorrectly, give two readers the same bytes and compare consumed offsets. If both read correctly and the failure occurred before that packet, the hypothesis does not explain the first difference. Keep this negative result in the report. It prevents a later investigation from repeating the same dead end.

## Decide what the next run would establish

Suppose the first run stops during an HTTP pack download. A second run with the same binary succeeds. The second run establishes that the download path worked on that attempt. It does not distinguish a transient remote failure from a local race that did not recur. To test the race hypothesis, construct a local fixture that controls when the download finishes relative to connection closure. Keep the network response and ordering explicit.

If the suspected cause is a malformed archive, compare the bytes actually received with the expected fixture. An error message from the ZIP parser alone cannot establish whether the origin sent invalid content or the reader stopped early. The distinction changes which component needs a fix. A stream test that returns an error after a complete archive is particularly useful because a parser may otherwise accept the content.

For a live comparison, document the observation window and stop condition before running. A test ending at spawn has no evidence about a later minigame transfer. A test that follows a transfer needs an additional identity and milestone for the new hop. Compare the common prefix of the two sessions first, then report the extra route separately.

When a report reaches a human reviewer, include the smallest evidence set needed to check its claim. A sequence reference and sanitized error may suffice. Keep private captures and credentials out of the public issue. If an authorized reviewer needs the original, use the project's controlled evidence handoff and verify the archive digest. A local path on the author's machine cannot serve as a public citation.

## Read a conditional pass

A passing spawn-level report can require additional checks such as bidirectional traffic, decoded packets and successful handling of encrypted packs within the release scope. If spawn was observed but pack decryption did not finish, do not mark the entire gate as passed. Conversely, a packs-only report can meet its acquisition goal without making any claim about spawn.

When reading a pass label, open the definition of each check. One may verify capture integrity while another checks clean closure. Neither replaces the other. If a tool changes a check's definition between revisions, record the contract revision in the comparison. Identical labels can otherwise conceal a changed measurement.

## Control the observation window

A longer session may see events that a shorter one never had a chance to observe. Record the stopping condition, timeout and closure reason. When comparing timeouts, inspect where each timer starts. Time since opening a socket differs from time waiting after authentication.

Without synchronized clocks across machines, measure intervals within one process. Use sequence numbers for recorded order and avoid subtracting timestamps from different clock domains. An event appearing late in a file may also reflect writer behavior. Understand the source's timing contract before attributing delay to the server.

Consider a test that stops immediately at spawn. It cannot establish whether a later transfer would succeed. Another test that runs through a transfer has a larger observation window and a different purpose. Align the shared startup portion before comparing outcomes. Treat the additional route as a separate test with its own stopping condition.

## When a local test is enough

For an archive-handling hypothesis, create a synthetic ZIP and a reader that returns an error after a chosen number of bytes. Check that the error is propagated and temporary files are removed. This distinguishes a stream failure from a parser failure without opening a server session. For a transfer-analysis hypothesis, construct events with a second hop and check that the analyzer keeps the identities separate.

A local fixture checks the code path it models. If it passes while a live session still fails, retain both results. The fixture may omit negotiation state or timing. Add the missing condition when evidence supports it. An arbitrary delay can make a test green while leaving the original cause unexplained.

A useful regression has a clear failure before the fix. Record which assertion fails and why. If the fixture passes on both revisions, it does not yet demonstrate the proposed defect. Keep the live observation as motivation and continue narrowing the local reproduction.

## A bounded conclusion

An illustrative report might say that at revision R, session A reached spawn and closed cleanly. Session B completed pack exchange but closed before a spawn milestone. Its capture contains an upstream Disconnect. The backend reason remains unknown. In a real report, replace R with the full revision and cite event sequences for each milestone.

If an agent wants to strengthen the conclusion to “server B is incompatible,” ask it to identify the violated contract and evidence distinguishing the issue from network or configuration failures. One failed session can refute a claim that every session succeeds. It does not establish the cause or the scope of impact.

For each remaining hypothesis, record what would change the conclusion. A matching local fixture may establish a codec defect. An authorized server-side log may establish a backend decision. Without either, leave the causal question open and preserve the observed difference for the next reviewer.

A missing cell should have a reason. A recorder with socket observation disabled differs from an observer that saw no response within its window. Those cases call for different follow-up measurements.
