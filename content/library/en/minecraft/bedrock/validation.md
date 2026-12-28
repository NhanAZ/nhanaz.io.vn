---
path: /en/library/minecraft/bedrock/validation/
kind: wiki
title: "Bedrock compatibility validation"
description: "Automated tests, live sessions and evidence of server support."
category: technology
topics: [minecraft, bedrock, testing, bes]
translationKey: bedrock-validation
order: 34
---

## What compatibility testing establishes

A local test suite establishes that an implementation matches its test expectations in that environment. It does not establish that those expectations match every Bedrock server. Compatibility work combines fixtures, loopback integration and authorized live session evidence. Each layer has a different scope. A successful connection cannot establish that a graphical client rendered correctly or that every plugin handled an action.

This page follows the [live validation workflow](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md), [release guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/releasing.md) and [capture contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) at the pinned revision. The project workflow defines the gates described here. Check server policies and owner permission before connecting. A project requirement does not grant permission to test a public server.

## Local test layers

Fixtures check encoding, decoding, length boundaries and invalid inputs. Select expected bytes independently from the contract and retain the source version. Writing and reading with the same library can miss a matching error in both directions. For a codec change, add boundary cases and compare against an independent source where possible.

The project's loopback integration uses RakNet, offline login, an exchange with no resource packs, StartGame, spawn and typed forwarding in both directions. It checks shutdown, raw packet bodies, decoded views, connection metadata and GameData. It does not exercise Microsoft authentication, public routing, live packs or retail client rendering.

If a change concerns a path outside loopback coverage, add focused tests. A transfer change needs the rewrite, next hop connection and pack exchange when offered. A first hop packs-only login cannot exercise that path. A pack decryption change needs evidence for the supported decryption path.

## Choose tests from the change

For a parser change, hold the payload constant and compare decoded fields. For a bridge change, inspect input and forwarding events at the correct boundaries. For authentication, separate local cache policy from provider and endpoint responses. For viewer changes, check assets, HTTP and JavaScript, and use browser smoke tests when presentation or interaction changes.

Build a table of change, execution path, evidence and untested behavior. A test that does not traverse the changed path can still help general regression coverage. It cannot establish the specific behavior. When runtime impact is uncertain, inspect the call path and obtain appropriately scoped evidence.

## Stamp the build

The project workflow requires the tested commit, a clean working tree, the quality gate and a revision stamped build. The build script refuses a dirty tree so that evidence cannot silently refer to code outside the recorded commit.

~~~powershell
.	oolsquality.ps1
.	oolsuild.ps1 -Version dev
.inedrock-engineering-suite.exe version
~~~

Record the full commit and check that the build reports it. Executables with identical filenames can come from different commits. If code changes after a test, the previous result does not automatically apply to the new revision. Retain environment versions and commands.

## The packs-only smoke check

Packs-only mode logs in upstream, exchanges packs and stops before spawn without opening a graphical client listener. It can help validate login or resource exchange changes. It cannot be combined with listen or transfer following. If no pack is offered, avoid claiming that an offered pack completed.

A report for this check commonly has result incomplete and normal_session not_observed. That reflects the scope before spawn. Mark packs_exchange pass only when the capture establishes completion of the offered exchange. A successful connection alone does not establish that milestone.

## The release gate

The documented release process requires an authenticated Go Golem Network session for each of six baseline servers. Complete offered packs, reach lobby spawn and quit immediately. Avoid selecting forms, using items or entering minigames for this minimal gate. Route exploration is a separate task.

Check spawn, traffic in both directions, decoded packets, clean closure, capture integrity and unexplained protocol errors. For each encrypted offered pack, require one successful decrypted archive and no decryption errors. The release workflow requires decrypt-resource-packs. Missing keys or unsupported formats leave the gate incomplete or failing.

Baseline targets and server policies can change. Check current documentation and permission before running. An internal requirement does not authorize violating server rules. Avoid substituting accounts to evade enforcement or modifying packets to bypass checks.

## Reports and privacy

A sanitized report retains revision, timestamps, protocol versions, counts and safe error categories. It omits addresses, payloads, keys and sensitive pack metadata under its contract. Review the JSON before sharing. The original capture can contain private data and third party resources.

Record each check as pass, fail, not_observed or not_applicable under the applicable conditions. Not applicable is appropriate only when a conditional flow genuinely does not apply. An unreachable server or missing evidence calls for incomplete. Keep failed baselines visible.

## Check release readiness

Once reports exist for the same revision, the readiness script checks required server labels, gates and revision. It does not replace capture review for anomalies. If runtime code changes, rebuild the stamped binary and rerun affected reports under the project procedure.

A documentation only delta can permit report reuse within the allowlisted paths and with the required commit ancestry. Preserve the original tested_revision. Product code, workflow or configuration changes outside the allowlist require a fresh matrix. Inspect the checker for the allowlist at the revision being used.

## Investigate a failed gate

Identify the last evidenced milestone and classify the issue as a tool bug, protocol misunderstanding, valid server behavior or external outage. Use focused fixture or loopback checks where possible. If code changes, document the cause and regression test, rebuild and rerun the necessary scope. Avoid server specific workarounds solely to turn a gate green.

A run establishes only the observed conditions. CLI evidence cannot establish graphical rendering, input handling or gameplay. If the question requires those claims, design a separate operator test and state its scope.

## Build an evidence matrix

A useful matrix has one row per execution path and columns for revision, environment, initial conditions, expected result and observation. Link each conclusion to a specific test or capture. A pass without a source is difficult to review. When evidence is insufficient, record the last observed milestone and what remains to be checked.

A packet reader change might have three rows. A fixture checks bytes and field types at boundaries. Loopback checks the reader during an active connection. An authorized live session checks data shapes supplied by that server. If the live session contains no relevant packet, that row has not established the change even if the session spawned.

For a failure dependent on event history, preserve the preceding state and order in the fixture. The final packet alone may not reproduce the problem when an earlier packet determines its interpretation. A regression test should fail under the old behavior and pass after the fix where this can be checked safely.

## Interpret conditional statuses

Pass means the defined condition was established within scope. Fail means the observation contradicted it. Not_observed means evidence was missing or the stage was not reached. Not_applicable is appropriate only when the condition genuinely does not apply under the workflow. A connection failure cannot become not_applicable merely to complete a gate.

Suppose a server offered no encrypted pack. Decryption may be inapplicable under the documented condition. If it offered an encrypted pack but the key was missing, the evidence is incomplete or failing. Neither case produces a decrypted archive, yet the conclusions differ.

For bidirectional traffic, count decoded packets by direction in the finalized verified capture. A total line count cannot establish both directions. If raw data exists without decoded data, inspect decode errors and codec coverage. Explain an unsupported packet under the gate instead of treating it as a pass.

## Design negative cases

Create fixtures with an incorrect length, truncated payload or invalid order. Check that the error appears at the expected boundary and does not become a successful result. In loopback, stop one endpoint under controlled conditions and inspect the close reason. Separate the expected negative case error from an unexpected test harness failure.

A timeout test should identify the milestone sent and the one not received. Use a bounded deadline and wait for a condition instead of guessing state from a fixed sleep. When cleanup fails, record both the original and cleanup errors. Process exit alone does not make the test pass.

## Review evidence after a change

After a runtime change, compare the binary revision with the commit under test. An old binary cannot validate new code even when the filename matches. Run the quality gate on a clean tree under the project workflow. Retain commands and status, then create a capture from the corresponding build.

If an old report is reused for a documentation delta, check ancestry and every changed path. A runtime configuration file outside the allowlist invalidates the exception. Keep tested_revision unchanged in the report and record the candidate separately. Editing metadata cannot make an old test a new execution.

## Compare two failed runs

Consider a baseline that closes after pack exchange and a candidate that fails before negotiation. First compare endpoint, authentication policy and build identity. Then inspect the earliest differing milestone. A server outage can resemble a client regression when only the final exit code is considered.

Use a controlled loopback to isolate the affected code path. If loopback passes, record its scope and inspect authorized live evidence. If an external condition prevents a valid run, retain an incomplete result and the reason. A later successful run does not erase the earlier observation.

For every fix, retain the failing fixture or scoped reproduction and the new result. A reviewer should be able to trace the claim from changed code to test path to recorded evidence. The matrix remains useful when a target changes behavior because its rows identify the conditions actually tested.

## Read a release report

Each baseline in the pinned workflow has a report for the same runtime revision. The documented list includes The Hive, Galaxite, Lifeboat, Mineville Zeqa, Enchanted and CubeCraft. This list describes the project workflow and grants no access or permission from an individual server. Check current rules before running. If a target is unauthorized or unavailable, record the limitation and keep the gate incomplete.

The minimal session uses the Go client, completes offered packs, reaches lobby spawn and closes immediately. It does not require a minigame or form selection. For Enchanted, an automatically sent hub form can be recorded, while route selection belongs to a separate investigation. Route coverage needs its own authorized objective.

The report needs connection, authentication, pack milestones, spawn, bidirectional traffic, decoded packets and clean closure. For encrypted packs, each requires successful decryption under the contract without decryption errors. When automatic artifacts are enabled, inspect completion and the final source milestone. Capture integrity remains an independent check.

A pass does not establish that all servers send packets in the same order. They can differ in software, infrastructure, optional messages and timing. Compare protocol contracts and meaningful milestones rather than requiring byte identical streams. Keep unexplained errors visible for review.

## Example evidence decisions

Suppose a session reaches spawn, closes cleanly and passes verify, but contains no decoded packet in the outgoing direction. The bidirectional traffic gate is unsatisfied. Inspect the producer, filter and raw events to distinguish missing observation from decode failure. Incoming packet counts cannot substitute for outgoing evidence.

Another session offers an encrypted pack but fails to create its derived archive. The original can remain intact. Inspect the decryption error and reader support. The decryption gate is unsatisfied even when canonical verification succeeds. A missing key does not make the check inapplicable.

A packs-only run may complete exchange without spawning. That is useful evidence for a pack exchange change, while the release result remains incomplete because a normal session was not observed. A transfer change needs an additional next hop test. If no pack was offered, record the actual milestone instead of claiming an offered pack completed.

## Separate tool errors from external conditions

When a connection fails, record time, build, failed stage and a sanitized error code. Compare a local control and earlier evidence under equivalent conditions when permitted. An external service can be unavailable or change policy. A rejection from an endpoint alone cannot establish a decoder defect.

If a fixture reproduces the issue, minimize the data and add a regression test. If it appears only in a live session, identify the first divergent milestone and the evidence needed to explain it. Avoid changing behavior solely by server name to make a gate pass. Every runtime change needs a new build and appropriate retesting.

## Final readiness review

The check-release-readiness script accepts a 40 character revision and checks required reports and gates. For the documentation exception, it also checks ancestry and allowed paths. A script result does not replace review of anomalies. Retain the quality gate result and binary revision in the evidence record.

Public reports need content review. Keep original captures under appropriate access and retention controls. Never commit account caches, pack keys or third party assets. When evidence must be referenced, use an authorized reference and describe how the sanitized report was produced.

## Plan a repeatable release matrix

Before testing, freeze the runtime revision and list each required target with its expected protocol milestones. Record the build command, binary version and environment. Reserve separate private output paths per attempt. A report from another revision is not interchangeable merely because the server label matches.

Run the authorized sessions under the documented scope, one account session at a time. After each closure, check the capture and inspect the generated report. Record unavailable targets with the reason and retain failed attempts. A matrix with a missing row cannot establish the complete release gate.

For a documentation-only candidate, compare the full diff against the validated runtime ancestor. The documented exception allows only specific paths and tools. If a configuration or product file changed outside that list, request fresh evidence through the normal workflow. Keep the original tested revision visible in the bundle.

## Review a regression proposal

A useful proposal connects the first observed discrepancy to a specific changed path. Include a failing test under the old implementation, the expected behavior from a pinned contract and the result under the candidate. If a live server is involved, explain why local evidence does or does not cover the same flow.

For a timeout regression, record the start milestone, configured deadline and last observed stage. A longer wall time can reflect network delay, server scheduling or local blocking. Use a controlled test to isolate the relevant component. Reproduce under the same conditions before attributing the difference.

For an output regression, compare canonical events and derived views separately. A missing artifact can result from a derivation limit while the capture is intact. Verify the source, inspect the artifact status and compare the first differing field. A fix should include a test at the boundary where information was lost.

## Document what remains untested

The release workflow does not require a retail graphical client. Its evidence concerns the observed protocol session. If a claim concerns rendering, input or gameplay, define a separate test with the appropriate client and authorization. Record the observation method and its limits. A successful headless spawn cannot establish visual correctness.

## Evidence for a transfer change

Suppose the change handles transfers. The first case checks a valid destination and rewrite under the contract. The next checks connection to the following hop, pack completion and spawn. If the transport supports preserving the client GUID, inspect the corresponding evidence. Negative cases cover an invalid target and the hop limit. A failed preliminary ping is not blocking when marked best_effort and the main flow completes.

Record ping, login and pack timing separately. The documentation gives optional discovery ping its own bound for the initial connection and subsequent hops. When the overall deadline expires, identify the stage consuming time before increasing the timeout. A failed ping alone does not establish that the target cannot connect.

Local evidence must traverse the next hop. If only the initial connection occurred, mark transfer untested. For an authorized live session, record a sanitized destination and milestones per hop. Avoid following a destination outside the permitted scope. Keep a separate capture for each attempt and share a report without payloads when possible.

## Review documentation changes

A text only change may leave runtime behavior unchanged, but the paths and described contracts still need review. Compare commands against help at the pinned revision, check source links and avoid describing an unexecuted example as a completed test. When documentation changes a workflow, review its commands and safety conditions.

If earlier evidence is reused, state the revision actually tested. A previous report can support an explanation without automatically validating a new change. Apply only the exception allowed by the checker and workflow. For a candidate outside that exception, retain the older report as history and obtain the required new evidence.

## Stop conditions for an attempt

Define the stopping milestone and time budget in advance. If the server refuses the connection or policy prohibits testing, stop and record the reason. Avoid switching accounts to evade a refusal. When an attempt is interrupted, retain its incomplete state and the evidence already collected. Retry only after the conditions and authorization are established.

A final report should distinguish local test results from live observations. If no live test was performed, state that explicitly. A fixture path and reproduction command can be sufficient for the local part without publishing a private capture. Keep the expected outcome and the actual result separate so a reviewer can assess the claim.

Give each attempt a distinct identifier to avoid confusing it with an earlier result. When the same revision is tested again, record the reason and retain both outcomes. A passing retry can be useful evidence while the earlier failure remains relevant to reliability. Compare the environment and the first differing milestone before classifying the failure as intermittent.

When reviewing a gate, compare the predefined criterion with the actual result. Explain any change to the criterion made after the run. Otherwise, a comparison between revisions may be measuring two different things. Keep the original acceptance record alongside the revised one.
