---
path: /en/library/minecraft/bedrock/engineering-suite/
kind: wiki
title: "Bedrock Engineering Suite"
description: "An overview of the toolkit for recording and examining Bedrock sessions."
category: technology
topics: [minecraft, bedrock, bes, open-source]
translationKey: bedrock-engineering-suite
order: 21
---

## Begin with the question

Bedrock Engineering Suite (BES) is a collection of tools for observing and testing Minecraft Bedrock sessions. A session can pass through a proxy, recorder, viewer and analyzer. Golem provides ways to run scenarios against a test server or through a network connection. Choosing a component from the question helps avoid unnecessary collection and conclusions beyond what the tool observed.

This page uses the [command reference](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/cli.md), [account guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) and [artifact description](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md) at the pinned revision. Commands can change between builds. Check the version and help for the actual build before running them. Examples assume an authorized server and test account.

## Map the components

| Component | Evidence | Limit |
| --- | --- | --- |
| Proxy | Exchanges at both endpoints | Does not observe client rendering |
| Capture | Events and bytes at the recording boundary | Does not contain all server state |
| Viewer and CLI | Queries and checks on recorded data | Views can be bounded or incomplete |
| Server side Golem | State and events on the test server | Does not use a real client connection |
| Golem Network | Protocol login, spawn and interactions | Does not model full physics or graphics |


The proxy accepts a local client and establishes an independent upstream session. The endpoints may negotiate at different times. The recorder stores ordered events and references original bytes by hash. The viewer reads the recording to support inspection. The CLI provides verification and analysis operations suitable for automation.

Server side Golem controls simulated players on a test server. Golem network uses a direct protocol client. MCP exposes tools to an agent host according to its configured mode. Each mode has different permissions and evidence sources. A result submitted by an agent does not by itself prove that the server applied an action.

Artifacts are convenience folders derived from a recording, including pack indexes, skin images and groups of events. Canonical data and artifacts have different verification lifecycles. An image file existing does not prove that every event was processed. Conversely, an image derivation error does not necessarily mean the canonical capture lost its bytes.

## Identify the build

Use version to record the build and protocol. Use help to inspect current syntax, especially when switching between run, golem network and golem mcp. Put flags before positional paths as specified in the CLI guide. Include the version, command and environment in the report.

~~~powershell
.inedrock-engineering-suite.exe version
.inedrock-engineering-suite.exe help run
.inedrock-engineering-suite.exe help golem network
.inedrock-engineering-suite.exe help golem mcp
~~~

The executable name and location depend on the installation. If a command is missing, check the path and build help rather than guessing flags. Distinguish terminal tools from the desktop interface. Automation should invoke the executable and read its process exit code.

## Choose a collection path

For a real client, use the proxy on an authorized endpoint. Run mode can record a capture and optionally open the viewer. When only pack exchange matters, packs-only mode can stop before spawn. For a scenario using a protocol client, inspect Golem network. When the question concerns processing on a server you control, server side simulation can provide evidence closer to the handler.

Avoid enabling every option by habit. Datagram recording adds sensitive data and storage cost. Resource pack decryption is a separate option with content permission implications. Synchronizing every event to disk can slow forwarding when the queue fills. Record the options and reasons for selecting them in the test plan.

~~~powershell
.inedrock-engineering-suite.exe run --upstream "<UPSTREAM>" --auth device
~~~

Replace the placeholder with an authorized endpoint. Check authentication policy for each side and retain default checks for real servers. Reading an existing file does not require opening a new session or signing in.

## Follow a session from start to finish

Before starting, write a specific question, such as which stage the session reached after resource exchange. Define the expected signal and stop condition. After the client connects, record the start milestone, endpoint roles and relevant events. On completion, wait for the recorder and artifact writer to finish.

On Windows, press Ctrl+C once in the proxy terminal and leave the window open during shutdown. A clean stop describes the shutdown process. Read the session status and limitations separately. A session without a connected client can produce an incomplete capture even when the process stops orderly.

~~~powershell
.inedrock-engineering-suite.exe verify "<CAPTURE_DIR>"
.inedrock-engineering-suite.exe analyze "<CAPTURE_DIR>"
~~~

Check the exit code and JSON output. Verify checks the integrity of events and referenced blobs. Analyze summarizes milestones, traffic and limitations under its own contract. The commands answer different questions. Integrity does not establish that the session achieved the test objective.

## Read the storage layout

A capture contains a manifest, an event stream and content addressed blobs. References from events allow inspection of source bytes. Artifact folders appear when relevant data exists. A missing cape file can simply mean that no cape was observed. An open status after an interrupted process does not establish that the folder finished.

Artifacts have their own status and can lag network traffic. A background reader follows written events instead of performing all image and ZIP work on forwarding paths. Compare the final source sequence with the closed manifest and inspect errors if present. A bdpcap export focuses on canonical data and does not include every convenience folder.

## Analyze and hand off

A useful report identifies the question, source, event range and limits. To explain a failure, select the smallest sequence that distinguishes competing hypotheses. Seeing a disconnect at the client does not establish the cause inside a plugin. Compare authorized server logs or run a controlled server side test.

Data may contain identifiers, chat, account information and third party resources. Share only what is necessary and permitted. Avoid committing tokens, keys or decrypted packs. When creating a sanitized sample, record that it was edited and check whether it still reproduces the problem.

## Worked choices

Suppose the goal is to determine whether pack transfer completed before a disconnect. Use the capture to inspect the order of exchange milestones and errors. If the question is whether a server received a post-spawn action, use server logs or an appropriate Golem scenario. A saved ZIP does not establish that the whole world loaded.

For an algorithm tested on an old recording, start with offline tools. A new connection introduces additional timing and access variables. Keep the original, work on a copy when edits are necessary and record the analyzer version. Reproducible testing needs the input and decoding conditions.

## Source boundaries

Project documentation describes behavior at the pinned revision. Other builds can change options, limits or formats. When citing behavior, record the revision and document path. The project studies distinguish observations from design decisions. Avoid extending a result from one test server into a compatibility guarantee for every server.

## Contracts between stages

Picture the data path as connection acceptance, negotiation, forwarding, event recording, view generation and analysis. Each stage has its own inputs and results. A view generation error does not necessarily damage the canonical recording. A failure before negotiation can leave connection events without world data. In a report, identify the last evidenced stage before guessing what happened next.

Proxy events need their endpoint role and order. Observing a packet on one side does not establish that the other side received it. To investigate forwarding, find corresponding evidence on both sides and check what the recording milestone means. Avoid matching solely by nearby timestamps when several packets can have identical content.

A recording can reference blobs by hash. A hash can check that stored content matches the reference. It does not authenticate the originating server or establish permission to collect the data. A recording missing a business milestone can still have valid blobs. Keep integrity and scenario completeness as separate questions.

## Automate recording verification

A script should check the process exit code before reading its output. The following example assumes the operator selected the executable and capture directory. It keeps the report in memory. Establish access controls before saving a report to disk.

~~~powershell
$tool = ".inedrock-engineering-suite.exe"
$capture = "<CAPTURE_DIR>"
$report = & $tool verify $capture
if ($LASTEXITCODE -ne 0) {
    throw "Verification failed"
}
$result = $report | ConvertFrom-Json -ErrorAction Stop
$result
~~~

This example checks command execution and JSON syntax. To decide whether a session met its objective, read the fields under the current version's contract and check the expected milestones. Text on stdout is insufficient. A tool can produce valid JSON describing a failed session. Collect stderr separately if the workflow needs diagnostics.

For a batch, associate each directory with its own identifier and verification result. A missing file should not cause earlier successful results to be applied to the entire batch. Restrict report access because paths, endpoints and metadata may be sensitive. If a process is interrupted, mark the result incomplete and rerun against a closed recording.

## Choose a mode for the investigation

For an issue specific to the graphical client, a proxy can observe that client's exchange. For a plugin handler issue, server logs and a server side scenario can help establish whether an action reached the handler. For a decoder issue, a fixed capture lets multiple analyzer versions process the same input.

Golem network is suitable for a protocol client controlled by a scenario. Its behavior can differ from a graphical client in what it sends or receives. Record the client type in the result. MCP is an interface for an agent to call tools, and the permissions depend on the mode started by the host. Reading a capture and controlling simulation are different capabilities.

A test can combine sources. For example, record a valid client action, inspect its arrival at the server and compare a server state change in logs. Use an operator managed test identifier where the environment permits one. If there is no reliable correlation, describe the two observations separately and limit the conclusion to what they support.

## A small controlled experiment

Suppose a test server has a plugin that records a player interacting with an object. The question is whether an action reaches the handler. Record the initial state and the procedure for resetting the object. Choose a simple action with an observable result. Run it with the selected client, collect a capture if needed and retain authorized server logs.

Compare three milestones. The client sends the action, the server receives corresponding data and the handler records a result. If only the first milestone exists, the plugin cannot yet be blamed for ignoring the action. If the handler receives it without a state change, inspect the plugin conditions and input. If state changes, establish that the change belongs to the same attempt and object.

Run a control without the action to identify background events. Reset the test state before repeating. Record server, plugin and BES versions together with relevant configuration. Document uncontrolled factors so the reader can judge the limits of the result.

## Interpret results in an agent workflow

An agent should receive a question, permitted sources and a stopping condition. For offline analysis, provide the path to the necessary recording. For simulation, identify the test server, allowed actions and attempt budget. Tool permissions should match the task. Never place tokens in prompts for convenience.

The output should include a conclusion, evidence milestones, unknowns and reproduction steps. When a tool fails, retain the error category and exit code. If an expected event is absent, distinguish a failure to observe it from evidence that it did not occur. An incomplete attempt cannot prove that behavior never happens.

## When to open another session

Open a new session to test behavior that depends on live timing or a changed server configuration. Hold other conditions constant where possible. For a decoding issue, first rerun the reader on the same capture. Changing the input and reader version together makes the difference difficult to attribute.

For exports, record the format, version and limitations. A world export represents only observed regions and state. An image view does not replace source bytes. Retain controlled references so a reviewer can check the conclusion without collecting the entire session again.

## Handoff and maintenance

Provide the commands, versions, recording identifier and verification procedure. Transfer sensitive data only through an authorized channel. If only a sanitized sample is shared, identify what changed and which tests still reproduce. Account cache files never belong in the handoff.

When upgrading, inspect contract changes and run existing fixtures first. Compare event milestones, field types and verification status. If results differ, determine whether the input, decoder or aggregation rules changed. Retain old and new results with their revisions so the decision can be reviewed later.

## Separate availability from correctness

A viewer that opens successfully establishes that the interface can read enough data to start. It does not establish that every derived artifact is complete. Inspect the artifact status and source sequence, then compare any relevant errors with the canonical recording. A missing optional image and a failed image conversion have different explanations.

Likewise, a process that exits successfully may have completed its own task while the recorded game session ended early. Define acceptance criteria at the scenario level. For a pack exchange test, require evidence of the expected completion milestone. For a world reconstruction test, specify the region and unresolved data allowed. These criteria make a report useful to the next reviewer.

## Preserve a reproducible baseline

Keep a closed baseline capture under the applicable retention policy. Record its verification result and the tool revision used to analyze it. Run a candidate analyzer against the same input and compare a small set of meaningful outputs. If a field changes, trace it back to the original event before accepting a new expected result.

A baseline may contain private information. A synthetic fixture is often preferable for routine regression tests, provided it exercises the same contract boundary. If the failure needs a real sample, restrict access and document the sample's origin and any sanitization. Do not turn a private recording into a public repository fixture by default.

## Close the experiment

A conclusion should name the tested version and conditions. State which milestones were observed, which were missing and what evidence would resolve the remaining uncertainty. A passing run on one server establishes that run's result. Repeat controlled cases when the claim requires broader coverage. Keep the report concise enough to review while linking to the detailed evidence.

## Interpret a limited result

Suppose a recording passes integrity checks while the artifact viewer reports an image conversion error. Identify the source event named by the error, then compare its blob reference and decoded data. If the blob remains intact, the view generation step can be investigated without collecting another session. If the source was truncated, investigate integrity before trusting derived outputs.

In another case, a capture has no spawn milestone. A successful verify result establishes consistency of the recorded data. Inspect session status, connection events and the termination reason. If the operator stopped before the client entered, the recording can have closed correctly while the spawn test remained incomplete.

When defining acceptance criteria, list required and unobserved conditions. A block update test might require the position, layer, initial state and update event. Without the initial state, the report can describe the observed update but cannot establish the state of the entire region.

## Plan storage and shutdown

Budget for raw bytes, events and artifact copies. Convenience ZIP files are independent copies and can consume additional space. Long recordings also increase the cost of rereading. Choose a directory with sufficient capacity and appropriate access controls. Monitor terminal warnings about write failures.

After an abnormal stop, preserve the data for investigation. Inspect the manifest and view status and record which files remain open or incomplete. Work on a copy before attempting repairs. Avoid manually marking a recording complete merely because the expected filenames exist.

## Compare three investigation plans

For a client rendering issue, record the client exchange and identify the data that reached the client. A server log can show what the server intended to send, but it may not explain the client's rendering decision. The graphical client's own observations remain important.

For a server rule issue, start with a controlled server and a known initial state. A scenario can exercise the relevant action and the server log can record the resulting state. A packet capture adds evidence about the exchange, but its absence of an event is only meaningful within the capture's coverage.

For a parser regression, freeze the input and compare the old and candidate readers. Record the first differing field and its source sequence. Avoid using a fresh network session for each reader because the server may send different data. Once the discrepancy is isolated, build a small synthetic fixture under the correct protocol revision.

Each plan has a different acceptance condition. Rendering requires a client observation, server behavior requires an authoritative server result, and parsing requires a contract and independent expected output. Combining them can be valuable, but a passing result from one plan cannot automatically satisfy the others.

## Review a handoff package

A reviewer should be able to locate the build, input, command, result and known limitations. Include a short index that points to the evidence needed for each conclusion. For a derived world, specify the dimension and region. For a network scenario, specify the authorized target and scenario revision without exposing account secrets.

Check that the report can be read without opening private content. Where private evidence is necessary, provide an access-controlled reference. A sanitized reproduction should preserve the property under investigation. If sanitization changes byte lengths or timing, repeat the test and record the difference.

## Preflight and acceptance record

Before connecting, confirm endpoint permission, storage capacity and the tool revision. Write down the question, stopping condition and minimum data required. After the session, check recorder shutdown, artifact status and verification. Review the evidence for each conclusion. If a required milestone is absent, mark the attempt inconclusive and explain the missing observation.

For a repeatable comparison, assign each attempt an identifier and keep a short record of changed variables. A second attempt that changes both the server configuration and the client cannot isolate either change. Where possible, vary one condition at a time and retain the baseline. If an environmental difference cannot be controlled, include it in the result.

A completed investigation also records what would falsify the conclusion. For example, a server handler log showing the same action reached the handler would challenge a claim that forwarding failed. Identifying that evidence in advance makes the next test more useful and reduces the temptation to explain every outcome with the same hypothesis.
