---
kind: blog
title: "Golem and automated Minecraft testing"
description: "Two ways to observe server behavior and the limits of each test."
category: technology
topics: [minecraft, bedrock, golem, testing, mcp]
translationKey: golem-testing
path: /en/posts/golem-and-minecraft-testing/
date: "2026-12-27"
order: 25
---

## A successful command does not establish correct plugin behavior

Imagine a plugin that grants an item to players with permission. An agent submits the command and the CLI succeeds, but the inventory does not change. A test that checks only the exit code will pass. The plugin author needs to know whether an event was cancelled, permission was checked and the item reached the correct slot. Those are separate observations.

Golem provides a player simulation path inside a test server and a Bedrock network client path. This article focuses on designing checks with observable outcomes. The item command is an illustrative example, not a report of a specific public server defect. The [Golem documentation](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) describes the simulation contract.

## Choose the environment

Simulation fits a disposable server where the world, plugins and data are under your control. The companion can change permissions, inventories and world state. Write access to its data directory permits control of simulated players and execution of trusted PHP with plugin authority. Restrict access to the people administering the test environment.

The network path exercises the protocol, login and resource packs. It answers whether a client connected and reached spawn. In-server simulation does not establish the network flow. Conversely, a network session reaching spawn does not establish that a plugin handler updated an inventory. [Golem Network](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) describes the separate connection path.

## Check capabilities first

The simulation runtime and companion must match. The project's build procedure checks the pinned runtime revision and source hashes. At startup the companion verifies the locked source again. If it does not match, do not assume every action is available.

Once the server is ready, request capabilities to inspect supported operations and arguments. Player names are case insensitive. Choose a name reserved for testing, avoiding online players, saved players and operators. Simulated players persist across CLI invocations, so establish the initial state explicitly.

## A scenario has state

A scenario can check the environment, create a test player, establish initial state, perform an action and assert the result. Clean up companion-owned players afterward. When a step fails, retain the journal and inspect remaining state before retrying. Reset can disconnect simulated players and remove operator status granted by the factory.

Do not assume every action can be rolled back. A plugin may already have written to a data store or sent a message to another system. Use a separate world and test services. If an external effect is in scope, configure a test destination whose data can be checked and cleaned under its own contract.

## Request success and effect success

A chat request can succeed while a handler cancels the underlying event. The CLI exit code describes request or scenario handling. It does not establish the business outcome. Read inventory before and after, or inspect an authorized plugin state. For a denied action, the expected result may be no change.

Start a player without permission in a known state. Send the item command and read inventory. Check that no item was added and inspect relevant subscribed events. Then grant permission through the test server's mechanism and repeat. The two rows distinguish a correct denial from a command that always fails.

## Wait in ticks

An action may schedule a change for a later tick. Reading immediately can be too early. Golem provides tick waits and waitFor conditions. Choose a finite window, state the condition and check the final value. An unnecessarily long fixed wait slows the test. A short one can produce intermittent failures.

A wall-clock timeout is a different limit from a tick count. On a slow server the same number of ticks can take longer in real time. Allow enough request timeout for the intended window without making it unlimited. After a timeout, inspect which effects already occurred. They are not automatically rolled back.

## Events explain the path

Subscribe before the action to be observed. A projection can record the event class and cancellation state at the observer's position in handler order. A later handler may still change that state. The snapshot therefore does not establish the final effect by itself. Read server state afterward.

If a subscription covers both a parent class and a child class, one event may appear more than once. Use exact classes when counting requires them. Do not count every journal row as a distinct player action. Retain the cursor and subscription scope so later reads do not recount old data.

## Inspect a plugin-specific field

JSON actions cover a set of common operations. A trusted PHP script can inspect the original custom event or plugin service in the test server. The script has plugin authority and is not sandboxed. Run reviewed code from the managed scripts directory. Do not embed secrets in source because the journal may retain source and its hash.

Return a small projection containing only the fields needed for the assertion. Avoid returning an entire world or large plugin object. For tick waits, use the supported waiting mechanism so the main thread is not blocked. A CLI deadline cannot forcibly interrupt arbitrary PHP blocking the server.

## Interpret the journal

The simulation journal records boot identity, sequence, time and tick alongside requests, results and event projections. It differs from a network capture and cannot be verified with the network capture verifier. Packet bytes encoded from simulation objects were not received from a real socket. For compression or transport questions, use the appropriate network path.

The documentation specifies limits for players, subscriptions, inboxes and journal size. Reaching a bound can produce an error or close players. An expired cursor must not silently become a complete history. Read the needed outputs before clearing an inbox or resetting the simulation.

## Test both permission branches

An illustrative fixture can use player A without permission and player B with permission in the test server. Start both with empty inventories and issue the same command. After each command, wait with a bound, then inspect inventory and events. A should receive no item. B should receive the expected quantity. Check the exact count to catch duplication.

If neither receives an item, inspect cancellation and command registration. If both receive one, inspect permission checks and initial permission state. If only an occasional run differs, inspect tick order and background tasks. Testing only B would miss a defect that grants the item to everyone.

## Two players interacting

A transaction test may need two players in the same world. Establish each position and inventory first. Send actions in one scenario rather than starting two CLI processes and hoping their order is stable. After the transaction, check both the total item count and its distribution.

If a step fails halfway through, do not automatically repeat an action that may already have had an effect. Read the journal and current state. The test world may need to be reinitialized before another run. Repeating only the last step can create a completely different input situation.

## Give an agent a bounded task

Tell the agent which test server is authorized, the plugin revision, permissions, initial state and success conditions. Ask it to retain the scenario, per-step output, relevant journal entries and first deviation. Each conclusion should reference a sequence or tick and identify what was not observed.

For MCP, grant only the tools needed. Simulation mode exposes simulate but does not expose PHP execution through MCP. Do not expand code-execution authority for convenience. A maintainer can separately review a trusted script when a deeper plugin inspection is necessary. The [MCP contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md) describes the tool boundary.

## Decide when the test is finished

A useful failure identifies the submitted request, the state that actually changed and the unmet condition. After fixing the plugin, run the same fixture on a clean environment and retain the pre-fix result. If the test passes only after an arbitrary delay increase, investigate the missing synchronization condition.

Clean up test resources within the defined scope and keep necessary evidence private. A simulation report does not establish that every real client works. It establishes the actions and states checked in the recorded environment. That boundary makes the test useful to a reader working on a later revision.

## A worked assertion matrix

For the item example, write down the starting inventory, permission state, requested quantity and expected final inventory for each branch. Make the quantity small enough to fit the intended slot. Check for unexpected items as well as the requested item. If the command has a cooldown, use a fresh player or explicitly reset the test state according to the plugin contract.

A negative assertion needs an observation window. Checking immediately that the inventory is unchanged can pass before a delayed grant occurs. Wait through the relevant scheduled work or use a condition that establishes the operation completed. If the plugin has no observable completion signal, state that limit and choose a bounded window justified by its scheduling behavior.

## Diagnose a timeout

Suppose a wait for inventory change expires. Inspect whether the command reached the handler, whether the handler cancelled an event and whether the server advanced ticks during the window. A stopped scheduler and a denied command can both produce an unchanged inventory. Their journals and tick progress should differ.

Record the wall-clock deadline separately from the tick target. If the server was overloaded, repeat on a controlled server before changing the assertion. A larger deadline may be appropriate for a slow environment, but it should not conceal a handler that never schedules the change. Preserve the original failure and explain the revised condition.

## Review the test fixture itself

A test can accidentally depend on a saved player, a previous permission grant or an item left in a slot. Check the initial state before the action. Give each run a distinct identity or reset the controlled environment. A failed setup should stop the scenario before the business assertion, with a message identifying the setup condition.

For a regression, demonstrate that the fixture fails against the known defective behavior and passes after the intended change. Keep the assertion focused enough to explain the difference. If both versions pass, the test has not established the defect. Review the event ordering and expected state before adding more actions.

## A repeatable menu test

The Golem documentation gives an example that opens a menu through chat, reads the form, selects a button and waits for a message. For a test plugin, record the opening command, button name and expected message first. If the menu depends on permissions, check permissions and current form data before selecting. A fixed button index can point to another action after the plugin adds an entry.

After selection, wait for the message within a tick limit. Check the initial inbox so an old message cannot satisfy the assertion. If clearing the inbox is necessary, save the relevant evidence first. When a scenario stops midway, its final reset does not run. The administrator should inspect the journal and clean up through a separate request.

## Movement and control

Golem distinguishes move, which returns immediately, from walk or walkTo, which waits for arrival. With move, inspect movement status for pending, arrived, failed or cancelled. A new move replaces the previous destination. Completion of the old operation cannot establish arrival at the new destination. Use the nonblocking path when the test needs to observe movement in progress.

Autonomy can continue after the CLI closes. Reading state does not stop it. Before a test requiring fixed state, disable autonomy or take direct control according to the contract. Record the seed, profile and traits when investigating a decision. The same seed does not guarantee an identical world execution when event order, terrain or other plugins differ.

## What a block placement test proves

placeBlock uses the Player interaction path. The player needs a block item in hand, and the coordinates identify the existing block being clicked. The face matters. An interactive block may require sneaking for the intended interaction. The returned boolean describes acceptance at that path. To establish placement, inspect world state through an authorized test.

A fixture should record the original block, held item, clicked face and expected resulting position. Include a case where a plugin cancels the interaction. If a block appears despite rejection, check whether the fixture itself directly changed the world. Keep the test world separate because the operation can alter persistent data.

## Establish the initial conditions

Before running, inspect the companion-owned player list. Reset affects all players owned by that companion, so use a dedicated test session. Check the plugin and world revision. If setup fails, stop before the business action. An improvised state-changing command may put the test outside its intended scope.

Retain the request ID and result for each important step. On failure, find the first incorrect result rather than reading only the final line. A timeout can occur after an action has changed the world. Automatic repetition could grant a second item or repeat a transaction. Retry only after establishing that the initial state was restored.

## Interpret a wait

Suppose a plugin schedules confirmation for a later tick. waitFor checks the condition until its tick limit. If the condition is only a Confirmed string in the inbox, a stale message can make the test pass immediately. Separate inbox phases or check a value associated with the current request. If no transaction identity is available, record that limitation.

When the wait expires, inspect whether server ticks advanced and which events occurred. A handler that never ran differs from one that ran and denied the action. Both can leave an inventory unchanged. Event evidence helps distinguish them, while final state establishes the effect. Retain both in the report.

## When a plugin-authority script is necessary

A trusted script can inspect a plugin service that JSON actions cannot express. Return a small projection and define which fields are the result. Use the supported tick wait mechanism when needed so the main thread is not blocked. The CLI timeout is cooperative for arbitrary PHP and cannot forcibly interrupt code blocking the server.

A test script can use finally to clean up state it created. That does not undo every effect a plugin may have produced outside the script. The journal retains source and hash under the project's mechanism. Do not embed credentials. A reviewer needs to understand the script's authority and which resources it can change.

## Journal limits

A boot journal has size and in-memory projection limits. When a cursor expires, do not treat the remaining records as the complete history. Read required evidence before resetting, closing a player or clearing an inbox. If observation scope is lost, mark the test as lacking evidence.

The final report should identify the condition, initial state, action, wait milestone and actual value. Add sequence and tick for related events. An agent can then identify a setup, processing or assertion failure and hand a small fixture to the plugin author.

## A readable JSON Lines scenario

A line can carry an ID linking the request to its response. The documented menu scenario spawns a player, sends chat, reads the form, chooses a button and waits for a message. Replace the command, button and expected text with values belonging to the installed test plugin. The ID helps locate a failed step. It does not make the action idempotent.

An input-file scenario stops at the first failed response. The final cleanup line may therefore never run. Retain the input file and per-line output. If selecting a button times out, inspect state before selecting again because the server may already have handled it. Then decide whether cleanup or a fresh environment is needed.

## Separate simulation from network connections

A permission test inside the server can exercise the Player path and plugin handler. It does not exercise authentication, compression, RakNet or a retail Bedrock client. A network test can establish login and spawn without running the plugin command. If a change affects both, retain two distinct sets of evidence.

For a handler-only question, simulation makes initial state easier to control. If the issue appears only after a network pack exchange, use an authorized network path with its corresponding capture. Synthetic packet bytes from simulation cannot establish that the socket bytes were identical.

## Repeat after the correction

Keep a fixture that fails before the change. Record plugin, runtime and companion revisions along with world configuration. Run the fixture after the change from equivalent initial state. If permissions and configuration also changed, the outcome cannot be attributed solely to the fix.

For a multi-player test, check both the total and distribution of resources. A transaction may preserve the total while transferring to the wrong player. It may also reach the correct player while duplicating the quantity. Separate assertions identify the kind of discrepancy. Retain the state needed for analysis before resetting a failed test.

A useful review shows the first failing assertion, its input state and the event evidence. If the fixture passes against both versions, it has not demonstrated the regression. Refine the setup until it exercises the relevant path, or record that the proposed cause remains unconfirmed.

## Read a two-player scenario

The small scenario in the documentation creates two players, lists them, reads the first player's position and the second player's inventory, then resets. Those operations check the basic control path before adding a plugin. If a name already exists, setup should fail rather than reuse an existing player. If the list does not contain both, do not proceed to a transaction test.

For each step retain the operation and returned status. Position helps establish that the player is in the intended world. Inventory supplies a baseline for a later comparison. Reset belongs in a dedicated test session because it affects every companion-owned player. If the scenario stops before reset, inspect the journal and clean up deliberately.

For a later transaction, add assertions for the source and destination separately. The baseline scenario does not establish a transfer merely because both players exist. Record the expected change and any scheduled delay before running the extended scenario.
