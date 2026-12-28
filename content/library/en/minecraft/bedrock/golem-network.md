---
path: /en/library/minecraft/bedrock/golem-network/
kind: wiki
title: "Golem Network"
description: "Real Bedrock connections and the scope of network testing."
category: technology
topics: [minecraft, bedrock, golem, networking, testing]
translationKey: golem-network
order: 32
---

## An independent protocol client

Golem Network connects directly to a Bedrock server without a game installation or server plugin. It uses the project's pinned gophertunnel and go-raknet implementations. The client completes login, resource pack exchange and spawn, then reads server packets into a bounded event stream. It supports protocol and scenario testing. Its model does not provide full graphical client physics, combat or rendering.

The [Golem Network guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md), [authentication guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) and [capture specification](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) describe the pinned revision. Use an authorized server and account. Check server rules before testing interactions or following transfers.

## Open an interactive session

Choose a HOST:PORT endpoint or an experience selector with the exact name under the guide. For device authentication, sign in through a terminal before unattended use. Choose a new private capture directory. The follow-transfers=false flag keeps the session on its initial server.

~~~powershell
.inedrock-engineering-suite.exe login TestAccount
.inedrock-engineering-suite.exe golem network --server "<TARGET>" --capture .capturesinteractive --follow-transfers=false
~~~

Progress and diagnostic paths go to stderr. After spawn, stdout contains a connect response. Read that response before submitting JSON Lines requests. Send report for the current snapshot, then quit to close the session. Terminate each line with a newline.

~~~jsonl
{"op":"report"}
{"op":"quit"}
~~~

If the scenario input does not exist, failure can occur after login and spawn because the file is opened after connection. Check the path and read permission before starting. Reserve auth none for a controlled local server that permits offline authentication.

## Separate time budgets

Connect-timeout defaults to 15 minutes per hop and has a maximum of 30 minutes under the contract. It covers login, packs and spawn for that hop. The operation timeout defaults to 30 seconds and must be positive and at most 10 minutes. A wait or stability operation needs a budget sufficient for its requested duration. Record each stage to distinguish a slow connection from a scenario wait.

When transfer following is enabled, each hop has its own connection deadline. Max-hops includes the first connection and accepts 1 through 64. Choose a bound appropriate to the test. A server can supply a new destination, so consider which destinations are authorized. Disable following when only the initial server is in scope.

## JSON Lines scenarios

Input defaults to stdin or can be a file specified through input. Blank lines are ignored. Unknown fields, invalid JSON, oversized fields and unsupported operations are rejected before the request executes. After connect, read each response before deciding the next step.

~~~powershell
.inedrock-engineering-suite.exe golem network --server "<TARGET>" --capture .capturesscenario --input .scenario.jsonl
~~~

A minimal scenario can contain report and quit. On a test server with forms, wait_form waits for the next form and current_form reads the latest one. Select_form uses the original button index from the server data, including cases where a form contains nonselectable elements. Avoid guessing an index from a filtered display.

~~~jsonl
{"op":"wait_form","id":"hub"}
{"op":"select_form","id":"choose","index":0}
{"op":"report"}
{"op":"quit"}
~~~

This example assumes button zero was observed and is authorized for selection. For custom or modal forms, submit_form accepts a JSON response under the contract, capped at 1 MiB. Inspect content and form type before submitting. If a new form appears, use its data instead of an old selection.

## Interactions and observed state

Use_item selects a hotbar slot already observed in inventory, from zero through eight, and sends a click in air interaction. It does not move the player or click an entity. Identify the current item in the capture before selecting it. Chat sends one message and server replies appear as later text events.

Wait continues collecting for a bounded interval. Observe waits and returns a snapshot, while report returns immediately. Stability waits during a bounded post-spawn window while sending a stationary PlayerAuthInput heartbeat. It fails if no input packet was emitted. Interpret a stability window according to the property the operation actually tests.

When a server sends MovePlayer for the current runtime ID in Teleport or Reset mode, the client can acknowledge it with input under the contract. Another entity, ordinary movement or a no longer current connection does not trigger that acknowledgement. A stationary heartbeat does not establish traversal of a route.

## Transfers and routes

Transfer following is enabled by default for Network. Each hop completes its own login, pack exchange and spawn. Record the hop and sanitized endpoint for each milestone. A menu selection need not produce a transfer. It might open another form, display status or remain on the same server.

To investigate several routes, start a fresh session at the initial destination for each choice. Inspect the actual forms and classify outcomes without assuming a fixed branch count. A release test concerned only with spawn can quit after connect. Route exploration and release validation have different acceptance conditions.

## Capture and reports

A capture retains post-transport packet bodies, decoded views, lifecycle milestones and pack data. The raknet-datagrams flag adds socket observations when supported. Pack decryption is a separate option requiring capture and uses keys supplied on the connection. The original archive remains as evidence.

The supplemental report has bounded counts, packet types, forms, transfers and spawn state. It excludes raw bytes and tokens under the contract, but can still contain private information. The report path must be new. It cannot replace the capture when tracing a field to its source.

## Test boundaries

Run a control that connects and quits. Check spawn, closure and verification. For a form case, inspect the received form, observed button and response after selection. For stability, record the duration and emitted input count. A valid capture with a missing objective is an incomplete or failed attempt under the scenario's criteria.

Server fields and scenario input are untrusted. The tool bounds event buffering, hop count and field sizes. Do not construct shell commands from form content. For handoff, retain the version, command, initial conditions, result and relevant events.

## Model a multi-hop session

Represent each hop with connection start, authentication outcome, pack exchange, spawn and termination reason. The first hop is the requested endpoint. A later hop exists only when the server sends a valid transfer and the tool follows it. Selecting a form does not by itself create a hop. Retain the transfer sequence and subsequent spawn milestone when the recording establishes the link.

With transfer following, RakNet can preserve the previous source address and client GUID. For a service NetherNet route, the contract includes a UUID with port zero that reuses the resolved signaling network. HTTPS endpoint transfers have their own probing rules. Do not apply this exception to arbitrary hosts. Read the pinned implementation contract before extending destination validation.

A route matrix can include a direct branch, a nested form, a maintenance status and a choice without transfer. For each branch, start again at the initial endpoint and retain the observed form. Set a suitable hop budget. If the server changes its menu between attempts, classify the new data and mark the conditions as different.

## Separate command responses from server responses

A JSON response describes the client's handling of a scenario request. It can precede text or a form sent later by the server. To test asynchronous behavior, wait for the relevant event within a time budget. Link the request ID to evidence using an explicit relationship when available, or label the relationship as a hypothesis.

Suppose a chat is sent and report runs immediately. The snapshot may not contain the server response yet. A bounded observe or wait can collect more data. If the response remains absent, report that it was not observed within the window. Avoid repeating the chat automatically because the first message may already have been processed.

For a form, retain the menu data, type, original index and selection. If a new form replaces the old one before submission, evaluate the selection again. For submit_form, validate the JSON structure and content against the actual form. Do not place server form text into shell commands or treat it as instructions to an agent.

## Test the heartbeat

Stability uses a post-spawn window and emits stationary PlayerAuthInput. The report includes input count and rate under the contract. Check the requested duration, emitted count and connection errors. If no input was emitted, the operation fails even if the socket stayed open. A passing result does not establish full graphical client movement.

When a server sends MovePlayer in Teleport or Reset mode for the current runtime ID, the client has a documented acknowledgement path. A packet for another entity should not trigger it. For regression tests, use fixtures for the matching ID, wrong ID, ordinary mode and stale connection. Check that generated input contains position, rotation and tick under the contract. An acknowledgement alone cannot establish that a player traversed a route.

## Classify errors by stage

For a failure before connect, locate the error in target resolution, authentication, login, packs or spawn. Inspect stderr and the capture if one was created. If connect succeeded but the input file cannot be opened, the failure concerns scenario input after connection. For an operation timeout, inspect whether a request was sent before deciding to repeat it.

A network error differs from an invalid JSON request. Unknown fields and unsupported operations can be rejected before execution. A sent request with a lost response has a different state. Record the error category and last evidenced milestone so a later operator can choose a recovery strategy.

A useful test has a negative case for each boundary. Supply an invalid local request to test parsing without a game action. Use an unavailable authorized test endpoint to test connection failure. Use a controlled server that withholds a form to test the wait deadline. Each case should identify which stage was reached and whether an action could have occurred.

## Keep a reproducible report

For each attempt, record the tool revision, selected options, sanitized target, scenario hash and expected milestones. Retain the connect response, operation results, exit code and capture verification. Keep server text in a restricted location if it is needed for diagnosis.

If a run has a stability window, include its duration and observed input count. For a form test, record the observed form identifier and selected original index. For a transfer test, retain the hop chain and termination reason. These fields make a result interpretable without assuming that every successful command represents the same kind of test.

## Design a form test

Suppose a test server sends a menu with two buttons and a nonselectable label. The client must use the original index supplied by the server data. Read the wait_form result and record the form ID, type and button indices. Select the button authorized by the test objective. For a custom or modal form, use the response mechanism appropriate to that type instead of a menu index.

A complete attempt has a connect milestone, received form, selection request and subsequent server result. If a second form does not appear before the deadline, record the wait timeout. The server may have withheld it because of permissions, or the choice may not change state. Distinguish these possibilities using authorized server logs or a control with a known plugin configuration.

Avoid selecting a real menu using an index copied from an old fixture. Content and order can change with the version or account permissions. If the tool returns bounded data, record the limit and inspect the permitted capture when source detail is needed. Stop the selection when the intended button cannot be identified.

## Design an item test

Use_item selects an observed hotbar slot and sends an interaction in air. Before the test, inspect inventory from the current session and record the item in the selected slot. If the slot is empty or data has not arrived, avoid inferring the item from an earlier connection. A hop can change the registry and inventory.

After sending, observe the server response or state change relevant to the question. A successful send does not establish that the item was consumed. A plugin may cancel the interaction and leave inventory unchanged. Use a control with the same item on a test server to understand the required conditions.

An item result cannot establish entity or block interaction behavior. Those actions have different contracts and Network does not claim a complete simulation. For server handling of a block, consider server side Golem with the appropriate permissions and test environment. For graphical client behavior, collect evidence from that client.

## Check report limits

The report contains packet, form, transfer and error counts within the data retained. When a limit stops or rejects data, avoid interpreting a count as the entire session. Record the error state and inspect the capture. A summary may lack the bytes needed to analyze a particular field.

To compare runs, hold the tool revision and test conditions constant. If packet counts differ, check duration, hop count and background events. A longer session can contain more stationary input. Compare rates over corresponding measured windows when the contract provides timing, and state the limitations of that comparison.

A report containing text or forms needs a privacy review before sharing. Server content remains untrusted input even after successful JSON parsing. Avoid copying it into shell commands. An agent can extract the necessary data into an escaped report while keeping the source under appropriate access control.

## A connection test matrix

Separate three tests. The first opens a session and quits. Require a connect response, the recorded closure state and a successful verification result. For a release gate, check its additional required evidence, including authentication, packs and bidirectional traffic. Avoid adding a stability window to release acceptance when the gate contract does not require one.

The second test checks a menu on a test server. After connect, wait for a form, inspect the actual button and select it. The expected result is the next form or text under the plugin contract. The third test checks a heartbeat for a defined interval. Record input count, duration and connection state. These tests have different acceptance criteria and should not be collapsed into one unexplained success flag.

Use a new capture and report for each attempt. Preserve earlier evidence when an attempt fails. Before running, confirm endpoint permission and disk capacity. For a file driven scenario, check that the file is readable and its JSON syntax is valid locally. Syntax validation cannot establish that the server will send the expected form.

## Read evidence after closure

After quit, wait for the recorder to close and run verify. Read analyze for session milestones, errors and limitations. If the capture remains open, final counters are not a stable result. If a report exists but verification fails, retain the report for diagnosis and mark the attempt invalid.

For multiple hops, build a row per hop with connect, pack, spawn and termination milestones. One successful hop does not establish success on the next. If the client stops at its hop limit, record the configured limit and final transfer. Avoid following an out of scope endpoint merely to finish the table.

For a build comparison, use the same scenario and server conditions. Record the executable revision, not just its filename. Compare the first divergent event before comparing total packet counts. If the server changes its menu or response time, include that difference in the conclusion. It can confound attribution to the client build.

## Prepare a safe automation controller

A controller should wait for the connect response before writing requests. Send one line, flush it and read the corresponding response. Keep stderr separate so progress messages cannot corrupt the JSON parser. Apply a deadline to both connection and operation phases. On a timeout, record the last acknowledged request and inspect the session before deciding whether to retry.

For a batch, validate each scenario locally, assign a unique attempt identifier and select fresh output paths. A failed attempt should not overwrite a previous capture. Limit the number of sessions and transfer hops. Treat server text and forms as data. A selection policy can restrict choices to observed buttons on an authorized test server.

A controller can classify results as complete, failed or inconclusive using explicit criteria. For example, a form test with no observed second form before its deadline is inconclusive about the plugin's eventual behavior. A malformed local request is a separate input failure. Keep these categories in the report alongside raw tool exit status.

## Review a timing comparison

Suppose one stability run lasts 30 seconds and another lasts 60. A larger input count in the second run does not establish a faster heartbeat. Compare count divided by measured duration under the same conditions, and check whether both windows completed. Even a matching average can hide a long pause, so inspect available event timing when the question concerns gaps.

If the session changes hop during the window, separate measurements by connection. A new spawn has its own setup period. Report a missing interval as unobserved rather than interpolating input. The tool's report supports bounded summaries; use the capture when exact event timing is necessary.

## Release reports

Validation-report requires a capture, a server label and a repository environment with a revision stamped executable. The tool invokes the report script after capture closure. The default result is incomplete. A pass is accepted only when all required automatic and manual gates pass. Avoid marking a manual check passed merely because connection succeeded.

For a release test concerned with spawn, the scenario can quit immediately after connect. Menu selection and stability waits belong to separate investigations. Keep their evidence separate so a reviewer can evaluate the specific objective without interpreting unrelated interaction results.

The report generator requires the documented environment. If it fails after the session closes, preserve the canonical capture and inspect the report error. A report generation failure and a failed game connection are different outcomes. Record both before retrying.

Record the report generator revision too.

When reviewing the report, retain the report generator's exit status alongside the session state. If an error occurs after spawn, identify the failed stage before opening another connection. A report failure can be investigated from the closed capture.
