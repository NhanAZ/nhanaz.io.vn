---
path: /en/library/minecraft/bedrock/golem/
kind: wiki
title: "Golem"
description: "Testing behavior on a controlled server with Golem."
category: technology
topics: [minecraft, bedrock, golem, testing]
translationKey: golem
order: 31
---

## What server side Golem can test

Golem simulates players inside a test server. It is useful when the question concerns rules, permissions, commands, forms or transactions handled by a plugin. A simulated player invokes runtime paths, while a protocol client also goes through login and network connection. These approaches provide evidence at different boundaries.

This page follows the [Golem guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) and [CLI reference](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/cli.md) at the pinned revision. Use a disposable server and world. The companion can change blocks, inventories, permissions and plugin state. Write access to its data directory can grant control over simulated players.

## Install in a test environment

The project describes a pinned Golem runtime and GolemAgent adapter for PocketMine-MP and Axolotl-PM. The build script checks the revision, patch and runtime source hashes. It stops when an existing checkout is dirty or at the wrong revision. Avoid modifying source to bypass those checks. Check plugin compatibility with the actual server build.

~~~powershell
./tools/build-golemagent.ps1
~~~

Copy both generated PHAR files into the test server's plugins directory and start it. Successful companion startup creates ready.json and the requests, responses and scripts directories. The location depends on the server's plugin data configuration. Supply the exact directory through the data flag and restrict access to it.

~~~powershell
$data = "C:/dev-server/plugin_data/GolemAgent"
.inedrock-engineering-suite.exe golem --data $data --request '{"op":"capabilities"}'
~~~

Capabilities from the running server provide the actual action and argument catalog. If the server is not ready, inspect its log and ready.json. Avoid assuming every action in the documentation exists on every runtime.

## Request and response contract

The CLI accepts one JSON object through request, a JSON Lines file through input or requests from stdin. Request and input are mutually exclusive. Each line must be a valid request object. Blank scenario lines are ignored. A request has op, optional id, optional player and action specific args. Unknown fields and incorrect types fail.

~~~json
{"id":"spawn-a","op":"spawn","args":{"name":"Scout"}}
~~~

The response contains a schema, boot identity, transport request UUID, caller id, ok, tick and either result or error. Correlate requests using id. Keep stdout for JSON and stderr for diagnostics. Exit 0 means submitted requests succeeded under the tool contract. Exit 1 indicates a runtime, transport or assertion failure. Exit 2 indicates invalid CLI or JSON input.

An action can return ok while a plugin cancels the underlying event. To test a game rule, inspect resulting state or events and use assert or waitFor under the contract. Exit status alone cannot establish that the game behaved correctly.

## Separate setup from actions

Spawn creates a companion owned player. Names are case insensitive and can be rejected when they conflict with existing or saved players. Players persist between CLI invocations. List reports the current state. Reset disconnects companion owned players and removes operator status granted through the factory under the documented contract.

Give, setSlot, op, teleport and health setters are setup operations through server APIs. They do not simulate survival acquisition or a client request. ClickSlot executes a server inventory transaction. Chat uses the chat path including slash command handling, whereas command dispatches directly. Choose chat to test events associated with typed commands.

## Run an ordered scenario

A JSON Lines file can create a player, perform an action, check state and clean up. Establish initial server state and permissions first. Use one scenario rather than several concurrent CLI processes when order matters. The server runs only one request at a time and ordering between processes is unspecified.

~~~jsonl
{"id":"join","op":"spawn","args":{"name":"Scout"}}
{"id":"state","op":"state","player":"Scout"}
{"id":"say","op":"chat","player":"Scout","args":{"message":"hello"}}
{"id":"leave","op":"quit","player":"Scout"}
~~~

This is a lifecycle example, not proof that a plugin accepted the chat. Add assertions appropriate to the running capabilities. A scenario stops at the first failed response. If quit occurs after a failure, the player may remain online. Inspect list and clean up using the test server's procedure.

## Time and movement

The wall clock timeout defaults to 30 seconds and must be positive and at most 10 minutes. Tick based waits use the server scheduler without blocking the main thread. Under load, the same tick count can take different wall time. Record both ticks and elapsed time when investigating a failure.

Move starts movement and returns immediately. State reports movement as pending, arrived, failed, cancelled or idle. Stop cancels movement and a new move replaces the destination. Walk and walkTo wait for arrival, potentially occupying the mailbox. Use move when observation or intervention must remain available during movement.

The walkTo collision and gravity model is simpler than a client. The destination height is ignored under the guide, and full swimming, ladder climbing and client physics are not implemented. Choose coordinates from observed state. A successful Golem path does not establish identical graphical client movement.

## Personality and autonomy

Personality can use a profile, seed and traits according to runtime capabilities. Autonomy controls background activity with parameters such as ticks, radius and combatTarget. For deterministic rule tests, disable autonomy or record its configuration. For multiple player behavior, retain seeds, initial conditions, tick schedule and journal.

A seed controls randomness within the configured model. It does not guarantee that the entire server, plugins and scheduler are deterministic. If runs differ, locate the first diverging event and compare the preceding state. One result is insufficient to characterize a distribution of behavior.

## Events and plugins

Subscribe and events provide server event observation under the contract. To test a plugin, select the event type and relevant interval. An action can reach a handler and then be cancelled. Record cancellation and final state, and compare plugin logs when necessary.

For forms, read formData before submit or clickButton. For inventory, observe the window and slot before clicking. Event order can depend on a plugin opening the interface. Use a bounded waitForWindow instead of sleeping for a fixed duration and assuming the window opened.

## Failures and evidence

Each request is claimed once and is never automatically retried. An active timeout can cancel its coroutine and reset simulated players. Effects already applied to the world or plugins are not rolled back. After a lost response, inspect the journal and state before deciding whether to retry.

Trusted PHP scripts have plugin authority and can block the server thread or make irreversible changes. Their deadline is cooperative. Run only reviewed scripts on a disposable server. MCP simulation does not expose PHP execution through simulate.

## Sources and scope

The [Golem guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) describes actions, timeouts and the journal. The [validation guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) distinguishes simulation from connection testing. The examples above are proposed tests, not results from running the reader's server.

## Test a menu with an observable result

Assume a test plugin registers a menu command and a Confirm button. Create a fresh player, open the menu through chat, inspect formData and select the button. Use waitFor to find a confirmation in messages. Adapt the command, button and text to the installed plugin.

~~~jsonl
{"id":"join","op":"spawn","args":{"name":"AgentOne"}}
{"id":"open","op":"chat","player":"AgentOne","args":{"message":"/menu"}}
{"id":"form","op":"formData","player":"AgentOne"}
{"id":"choose","op":"clickButton","player":"AgentOne","args":{"button":"Confirm"}}
{"id":"check","op":"waitFor","player":"AgentOne","args":{"path":"messages","contains":"Confirmed","ticks":100}}
{"id":"cleanup","op":"reset"}
~~~

If the plugin opens the form asynchronously, inspect capabilities and use an appropriate wait before reading. If Confirmed already exists from an earlier attempt, the assertion can pass incorrectly. Clear the inbox deliberately before the test phase or use an attempt specific message. If an earlier step fails before reset, inspect the journal and clean up the player on the test server.

## Assertions and time

Assert reads state through a dot separated path and compares equals or contains. Contains can mean an exact array element or a substring. WaitFor repeats the check on ticks, defaulting to 100 ticks. Wait pauses for a tick count and does not verify a condition. Choose a deadline from the plugin's behavior and record it in the report.

If the condition was true before the action, the test does not establish the action's effect. Record the initial state, perform the action and check the new state. For messages, clear old data or record a prior boundary. For inventory, record slot and count before and after. When a plugin changes state asynchronously, wait for the condition rather than using an arbitrary sleep.

## Observe plugin events

Subscribe before the action under test. For example, the BlockBreakEvent class identifies the kind of event to observe.

~~~jsonl
{"op":"subscribe","args":{"class":"pocketmine\\event\\block\\BlockBreakEvent"}}
{"op":"events","args":{"after":0}}
~~~

Events returns a monotonic sequence, concrete class, tick, cancellation state and supported getters. After is an exclusive cursor and next is the cursor for the following read. Subscribing to both a parent and child class can observe one event more than once. Use exact classes when counting. A later MONITOR handler can still change cancellation, so the snapshot reflects the observer's position in handler order.

For a plugin specific field, a listener in a trusted PHP script can inspect the original object. The script has plugin authority and is unsandboxed. Return a focused projection, record the script source hash and respect the configured script directory. Keep credentials out of source and parameters.

## Handle a lost response

Suppose the CLI times out after submitting a block placement. Avoid immediately repeating it. The request may have been claimed and partially applied before the timeout. Inspect the journal, block and player state first. If the result cannot be determined, reset the test world under its procedure and start a new attempt with a new identifier.

An active timeout can reset companion owned players. It does not roll back world or plugin effects. To test recovery, use a disposable world and an action whose resulting state can be inspected. Record the state before the failure and after cleanup.

## Review a movement test

Choose a starting position and a destination from observed terrain. Record the initial state, issue move and inspect state while the operation is pending. If intervention is required, send stop and verify cancelled status. A new move replaces the old destination. A completion from the previous movement must not complete the replacement.

For a sequential arrival test, walkTo waits for completion. That can occupy the mailbox and prevent another request from being handled while it waits. Use a bounded timeout and account for server tick rate. The documented collision model ignores destination height and does not implement full client swimming or ladder physics.

A useful fixture has a flat path and a path with a known obstruction. Compare outcomes, movement status and journal entries. If a path fails, inspect the error and starting terrain before changing the destination. A successful simulation establishes the runtime result for that path, not the graphical client's physics.

## Design a permission test

Suppose a plugin allows only players with example.use to open a menu. Create two cases on the test server. The first uses a player without that permission under the initial configuration. The second grants it through a supported setup action. Before each attempt, record state and effective permission through an appropriate plugin observation. Open the command through chat when typed command handling is part of the test.

The expected result without permission might be a denial message and no form. With permission, observe the form or other result specified by the plugin contract. A successful chat response is insufficient as an assertion. A handler can cancel or alter the action. Inspect messages, formData or the relevant event to establish the effect.

To avoid a false result, run a control without the command and check that an old form is closed. Reset state between cases under the test server's procedure. If permission is granted directly through a server API, label it as setup. That does not establish that the plugin's own permission assignment worked. If the plugin persists permissions, include its storage and restoration procedure in the disposable environment.

## Interactive agent control

An agent can keep the CLI process open, send a newline terminated JSON request and read a response before deciding on the next action. Check id and ok, then interpret result under the running capabilities. On an error, stop the sequence and retain context. Avoid automatically repeating a state changing action when its outcome is unknown.

For a form, read the form data first, identify the button relevant to the test and then send clickButton. If the form changes between calls, inspect the new state. Avoid using a button index from an old form without checking its content. Bound both the attempt count and the total test time.

When EOF ends the CLI, a player can remain online. Another process can list players and continue. Retain the test player name and journal to avoid controlling the wrong player. If multiple processes submit requests, their relative order is unspecified. Use one coordinator when deterministic sequencing matters.

## Read the journal by attempt

The journal connects actions, results and server ticks. Assign meaningful request IDs to make them easier to locate. A successful transport response establishes that the tool handled the request under its contract. To claim that a plugin changed state, obtain the relevant state or event evidence.

Suppose two clicks return ok but only one produces an item. Compare inventory before and after, window type and cancellation events. Check whether another actor could have changed the slot. Without an earlier snapshot, the click cannot be credited with creating the item. Record the unknown rather than inferring the effect from the CLI response.

## Autonomy and reproducibility

For a deterministic scenario, disable autonomy if it could generate actions outside the scenario. For a behavioral experiment, record profile, seed, traits, radius and tick settings actually used. Run multiple trials from comparable initial state. Compare the first differing event and the server conditions at that point.

A seed controls only the randomness used by the configured model. Other plugins, tick scheduling and world changes can still affect results. Report the number of trials and kinds of divergence rather than calling the entire server deterministic. For multiple players, retain separate identities and track each player's action order.

## Controlled cleanup

Reset affects all companion owned players, so use it in a dedicated test session. If operators share a companion, reset can disconnect someone else's players. Check ownership and coordinate cleanup. Changes already made to the world or plugin data require a separate restoration procedure. A disposable world copy is often the simplest way to restore the initial conditions.

A scenario that stops on failure will not execute its later cleanup line. Inspect the result and journal before sending a separate cleanup request. If the test requires guaranteed cleanup, place it in a trusted outer controller with a finally path and preserve the original failure. Even then, a server crash can prevent cleanup. Record the remaining state for the operator.

## Review a custom script boundary

A trusted PHP script can access server APIs beyond the JSON actions. Review its source and parameters as plugin code. A script may return a focused JSON compatible projection or use the documented coroutine mechanism for waits. Avoid returning entire player or world objects. The journal retains the script source and digest, so do not embed secrets.

A cooperative deadline cannot interrupt arbitrary blocking PHP safely. Test scripts on a disposable server and avoid unbounded work on the server thread. A host using MCP simulation does not receive script execution through simulate. For an unsupported assertion, decide whether a reviewed local script is appropriate rather than expanding the agent's permissions silently.

## Acceptance record

For each scenario, keep the server and plugin versions, tool revision, initial state, request sequence and expected effects. Include the actual responses and relevant event cursors. Mark failures, timeouts and missing evidence separately. A repeatable result needs enough information for another operator to reconstruct the conditions without using private account data.

## Analyze a cancelled event

Suppose a plugin protects a region by cancelling block breaks. Subscribe to BlockBreakEvent before the action and read the current cursor. Choose a block inside the test region, record its initial state and submit breakBlock. After the response, read events after the cursor and inspect the block. A cancelled event and unchanged block support the protection hypothesis, subject to the actual position and other handlers.

Run a control outside the protected region with the same player and tool. If both cases are cancelled, inspect permissions and other conditions before attributing the result to the region. If an event appears twice because parent and child classes were subscribed, use the concrete class to avoid double counting. A MONITOR snapshot can precede another handler that changes cancellation.

Retain position, tick, sequence, cancellation and the block before and after. When the expected event is absent, check subscription and cursor scope. An ok action without the expected event may require investigation of the runtime call path. It does not establish that the plugin was never invoked.

## Record scenario outcomes

For each step, retain id, operation, wall time, tick and response. Associate assertions with state before and after. If an early step fails, do not mark later unsent steps successful. If the process is interrupted, identify remaining state for inspection.

Before repeating, use a new test name or establish that the old player was cleaned up. Check that the world and plugin storage returned to their initial state. Resetting players alone does not restore a changed block. Include restoration in the plan before running the test.

## Avoid stale assertions

A message assertion can match an old notification. Start with an empty inbox or record the prior message boundary. Send the command, wait for the expected message and retain the new message with the request ID. If the same text can arrive from background activity, correlate the result with a more specific state change.

For an asynchronous form, inspect the current form before clicking. A timeout waiting for a form establishes that the condition was not observed within the selected window. It does not establish that the form could never appear. Record the tick budget and actual elapsed time when reviewing the failure.

A report should state what evidence would disprove its conclusion. If permissions change during a run or a plugin reloads, the conditions are no longer equivalent. Record that event and repeat on a restored environment. Keep the original result to explain why the later attempt was necessary.
