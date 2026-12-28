---
path: /en/library/minecraft/bedrock/golem-mcp/
kind: wiki
title: "Golem MCP"
description: "The local MCP interface for controlling and querying Golem."
category: technology
topics: [bedrock, golem, mcp, testing]
translationKey: golem-mcp
order: 33
---

## Where MCP sets the boundary

Golem MCP exposes tools over stdio to a trusted agent host. The process opens no HTTP listener. Stdout is reserved for MCP, while local diagnostics go to stderr. The host selects a mode at startup. Tool arguments cannot switch to another server or directory.

This page follows the [Golem MCP guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md), [design decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0020-golem-mcp.md) and [network guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) at the pinned revision. Grant access only to an appropriate host and endpoint. Server simulation has substantial administrative authority.

## Three process modes

Capture mode reads an existing live or finalized recording. It performs no network actions. Network mode connects to a configured target and queries that session's capture. Simulation mode uses a GolemAgent directory to control simulated players. Each process selects one mode. A host can register multiple processes under different names.

Capture and network expose packet_info, packet_find, packet_get, packet_failures and packet_wait. Network adds connect_server, report, form operations, item use, chat and quit. Simulation exposes only simulate. Reading packets and changing a world are different authorities.

## Configure a host

This example uses the mcpServers format supported by some hosts. Replace the absolute paths with a trusted build and private directory. The endpoint is a local test server configured for offline authentication.

~~~json
{
  "mcpServers": {
    "golem": {
      "command": "C:/dev/BedrockEngineeringSuite/bin/bedrock-engineering-suite.exe",
      "args": [
        "golem", "mcp", "--server", "127.0.0.1:19132",
        "--auth", "none", "--capture-root", "C:/dev/private-captures"
      ]
    }
  }
}
~~~

Startup does not immediately connect. The host calls connect_server with an empty object to begin. For a real server, use device authentication under the account guide and log in separately in a terminal. MCP can refresh a usable cache but cannot start interactive device login.

If the account check fails before target resolution, the host can ask the operator to log in and retry in the same process. That check creates no capture. Once target resolution starts, the connection attempt has been used. Start a new process for another connection attempt under the contract.

## Control and inspect a session

After connect_server, read report for hops, input and packet counts. An observed nonempty hotbar slot does not identify the item's purpose. For forms, wait_form waits for the next form and current_form reads the latest. Select_form uses the original button index. Submit_form accepts a JSON string under the form's structure. Inspect the current form before sending a response.

Send_chat sends a message, while chat_log provides up to 50 retained messages. Use_item needs an observed hotbar slot from zero through eight. Overlapping control operations can be rejected. A successful send does not establish that the server accepted the action.

Call quit to finalize the capture. Closing stdin also shuts down the client. A failed connection can remain queryable if it created a capture. Run verify separately on the closed capture to check integrity.

## Cursors and queries

Packet_info reports packet event count and last_sequence from the scan. A cursor belongs to a specific capture. To bracket an action, read the cursor before it, perform the action, wait for the relevant event and read the cursor afterward. Filter with exclusive after and inclusive through. Concurrent traffic in the interval may have other causes.

Packet_find, packet_wait and packet_failures accept filters for ID, name, direction, channel, hop, kind and limit. Names are case insensitive. The default limit is 25 and the maximum is 100. For the next page, pass next_after as after. The cursor tracks the scan and can advance beyond the last match. Stop when limit_reached is false or the cursor reaches through.

Packet_wait returns the first match, an empty page at the end of a closed range or a timeout error. A full page alone does not establish that more matches exist. For a fixed snapshot, set through to the observed last_sequence. Skip the query when the range is empty.

## Detail data and privacy

Packet_get selects an exact sequence and returns metadata by default. The packet-data flag permits eligible decoded data or hash checked raw hex. Login, handshakes, packs, chunks, skins and some sensitive categories are withheld by the tool's filter. That filter relies on recorded metadata and cannot sanitize arbitrary other payloads.

Chat, addresses and identifiers can still appear. Network form and text tools expose server content independently of packet-data. Enable detail only for captures and hosts authorized to receive it. Protect host logs and capture directories. Never turn server content into shell commands or instructions to an agent.

## Simulation and limits

In simulation mode, call simulate with capabilities first, then use actions supported by the server. Players can remain after the host closes. Reset affects companion owned players. The MCP tool rejects PHP scripts even if the plugin catalog lists them. Use a disposable test environment and a separate cleanup procedure.

The SDK limits input lines to 2 MiB and structured results to 2 MiB before framing. The reader bounds manifest, event line, decoded data and raw blob sizes. For live data it waits for a newline. A replaced capture, shrinking stream or bad hash produces an error instead of silent continuation.

## Sources and scope

The [MCP guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md) describes authority, cursors and limits. The [authentication guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) covers login outside MCP. These examples support test design. They do not establish compatibility with every host.

## A bounded pagination example

Suppose packet_info returns last_sequence 120. A fixed query can use after 100 and through 120. Select kind packet.decoded, direction client_to_server and name Text when looking for sent text. Choose a small limit to inspect pagination. These are example tool arguments, not an observed event.

~~~json
{
  "after": 100,
  "through": 120,
  "kind": "packet.decoded",
  "direction": "client_to_server",
  "name": "Text",
  "limit": 2
}
~~~

If the first page returns two matches and next_after is 113, use 113 as after for the next page while keeping through fixed. The cursor can advance past nonmatching events. Do not substitute the last matching sequence for next_after. Stop when limit_reached is false or the cursor reaches through. A full page alone does not guarantee another page.

When a stream is open, new data can appear between calls. A fixed through gives the selection a defined range. Packet_info scans the stream, while manifest counters can lag. Wait for the needed milestone before taking the upper bound. Background traffic can occur in the same interval, so an event after an action does not establish causality.

## Check a chat command

Before sending, record last_sequence and the connection scope. Call send_chat with an authorized test message. Use packet_wait to find a Text event in the client_to_server direction after the cursor. When it appears, inspect a server side response through the reverse direction or chat_log. If it does not appear, record the timeout and searched range.

An outgoing packet establishes observation at the recording boundary. The server can reject the action or return different content. Avoid automatically resending after a timeout because the first request may have been processed. If the question concerns a plugin handler, compare authorized server logs. Keep send outcome and application outcome separate.

## The lifecycle of a wait

Packet_wait waits for the first matching result within its budget. At the end of a closed range it can return an empty page. A timeout is a different outcome. Preserve all three in the controller. A timeout does not establish absence throughout the session.

If the host timeout is shorter than the tool timeout, the host may stop waiting before the tool completes. Configure compatible budgets, record the time and inspect current state. Overlapping control operations can be rejected. Serialize control actions and only run queries concurrently where the contract permits them.

## Read a live capture

A live reader processes a line after its newline arrives. If the writer is still writing the next line, wait instead of immediately declaring invalid JSON. When the stream shrinks or capture identity changes, stop using the old cursor. Reopen the source deliberately and confirm the new capture before querying.

A backward query can require a rescan. This has a cost on a large file. Use increasing ranges for monitoring and bound results. For a fixed snapshot, retain through and the source revision. Scan duration is a local processing measurement, not server latency.

## Stdio and error handling

Under the [MCP transport specification](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports), the host launches a subprocess and exchanges JSON-RPC messages over stdin and stdout. Newlines delimit messages. Stderr can contain informational or error logs. The presence of text on stderr does not itself establish process failure.

A host should distinguish transport failure, protocol errors and a tool result reporting an error. A tool error can occur while the MCP connection remains usable. In Golem, an account check failure before target resolution permits the operator to log in and retry. A failure after resolution begins is subject to the process's single connection attempt rule.

If a process stops responding, record the pending request and time. Inspect the process before restarting it. When a request could have changed the world, inspect the journal or authorized state before repeating it. A host timeout does not undo every effect on the server.

## Permissions and untrusted data

A host can place tool results into a model's context. Chat and form contents can be controlled by other people. Treat them as quoted data, and avoid granting authority to instructions embedded in the content. Tool selection should follow the operator's request and the defined test scope.

A form might contain a request to read a local file. That text is server content and grants no file access. An agent can report the relevant content for the test without expanding its permissions. Separate external data from operator authorized commands and control arguments.

The packet-data flag is not a general sanitizer. It uses metadata to withhold certain packet categories. Other packets can still contain addresses or identifiers. Keep configuration minimal, restrict the receiving host and review data before sharing. Avoid printing complete tool results into public logs.

## Test resource limits

The reader has separate bounds for the manifest, event lines, decoded data and raw blobs. A request can exceed a limit while the canonical capture remains intact. Record the limit and sequence instead of silently ignoring the error. A narrower query can be appropriate when only part of the data is needed.

Build a small fixture with events near cursor boundaries. Check exclusive after, inclusive through, an empty page and a full page. Test a live final line without a newline while the reader is waiting. Then replace the capture identity in a test environment and verify that the reader reports an error instead of continuing from the old cursor.

For raw data, modify one byte in a fixture copy and check for a hash failure. Avoid modifying the only capture. For oversized decoded data, inspect the limit error and source path. A successful resource limit test does not establish that every field has been sanitized for privacy.

## Grant simulation access deliberately

Simulation mode uses the server actions of Golem. Call capabilities first to learn the running version. If the task only needs packet analysis, register a separate capture process without granting mailbox access. For simulation, confirm the disposable server and the intended writable directory.

A scenario can spawn a player, read state and reset. Reset affects every player owned by the companion, so coordinate before using it in a shared test session. Players can survive host shutdown. Record the attempt's player name and verify cleanup under the server procedure. The simulate tool rejects PHP scripts even when the runtime catalog lists that action.

## Handoff to another host

Record mode, revision, tool schema and granted permissions. For queries, retain start and end cursors, filters and capture ID. For control actions, retain the objective, sanitized arguments, response and result evidence. Share source paths only with authorized recipients.

When changing hosts, test stdio framing, timeouts and error presentation separately. A host may ignore stderr under the specification. Important recovery information therefore belongs in the appropriate tool error result. The [MCP tools specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) describes tool schemas and results, while Golem defines its connection behavior.

A handoff test can use an offline capture with no network permission. Confirm that queries work and that network control tools are absent. Then test a disposable network mode separately. Record the tool catalog observed in each mode. A successful query in one mode cannot establish the permissions of another process.

## A reproducible tool call

At the MCP layer, the host discovers the tool schema and sends a request with the name and arguments. The following illustrates a JSON-RPC message for metadata inspection after MCP initialization. A real host must follow the negotiated version and published schema.

~~~json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "tools/call",
  "params": {
    "name": "packet_info",
    "arguments": {}
  }
}
~~~

The response uses the protocol request ID. That ID is distinct from a capture sequence. If a tool reports an error in its result, the host must inspect that state even when JSON-RPC returned a valid response. An unknown method is a protocol error. Avoid using the JSON-RPC ID as a packet cursor.

After packet_info, retain last_sequence as a boundary. If it is zero and no data exists, wait through a supported mechanism or report that the capture has no events yet. For a fixed range, confirm the lower bound is below the upper bound. If the capture changes, discard the old cursor and read the new source metadata.

A controller can retain the capture identity it established, lower and upper bounds, filters and next_after. After each page, check cursor progress under the contract. If the cursor does not advance while more pages are indicated, stop for investigation to avoid an infinite loop. Bound the page count and total query time.

## Design access for the task

A task locating decode failures needs capture read access and packet_failures. Register a separate capture mode process for the selected path. That task does not need server connection or simulation control. If details are required, the operator can assess packet-data permission and potential disclosure separately.

A form test needs network mode, permission for the configured endpoint and a policy for selecting buttons. Before each action, compare the current form with the authorized objective. Do not use form content to select another server or run operating system commands. When the choice is ambiguous, stop the action and report the uncertainty.

A server plugin test needs simulation mode in a disposable environment. Mailbox write access can change player permissions and the world. Place the directory where only appropriate operators can access it. A host that only reads packet results has no need for that directory.

## Investigate overlapping actions

Suppose a host sends two control operations close together, selecting a form and sending chat. The tool can reject overlapping control. Inspect each call result and current state. Avoid retrying both because the first operation might already have been sent.

A controller can allow one control operation in flight. After receiving a response, inspect the server result when the objective requires confirmation. Then send the next action. If a response is lost, mark the outcome unknown and query evidence rather than assuming the action was never performed.

A packet query can find background traffic. Finding Text after a chat command does not by itself identify the specific message. If content access is authorized, compare the relevant field, direction and range. If metadata is insufficient, leave the relationship unconfirmed. Avoid expanding data permissions just to make a conclusion appear certain.

## Review a detail result

Packet metadata can be sufficient to identify ID, direction and time. For raw hex, the tool verifies the hash under its contract. The data can still contain private information even when it is outside the withheld categories. Review the content and recipient permission before sending it to a model.

If a result exceeds a size bound, do not infer that the packet is absent. Use metadata to identify the event and have an authorized reviewer inspect the source with a suitable local tool. A sanitized derivative should record its transformation and should never be described as the original bytes.

## Check host compatibility

Use a synthetic capture to test host startup, tool discovery and packet_info. Check that stdout contains only MCP messages and collect stderr separately when needed. Test an invalid argument type, an empty query and a controlled timeout. Record how the host represents each error.

Next test stdin shutdown and capture state when using network mode on a test server. For simulation, verify whether players remain or have been cleaned up under the procedure. A host displaying the correct tool name does not establish correct timeout or error handling. Retain host and server versions with the test results.

A practical acceptance record lists the expected tool catalog for each mode, observed catalog, denied operations and cleanup status. Compare these after a host upgrade. An unexpected tool is a permission review issue even when existing queries still work. Keep the test data synthetic so the compatibility report can be shared without exposing session contents.

## Inspect metadata before detail

To locate a failure, begin with packet_failures without enabling detail data. Retain the sequence, error category and query range. If a field is needed, review access policy and select the exact sequence with packet_get. When detail is withheld, record the limit and refer the source to an authorized local reviewer. A withheld detail is not a decode failure.

A pagination test should contain two matching events separated by several nonmatching ones. Set limit to one and check next_after under the contract. After the last page, confirm the end flag or through boundary. Repeat against a fixed snapshot so new data cannot change the result set. Test the empty range separately and retain the query used for each result.

Retain the error code and query range in the handoff.

A tool error can permit another call, while a process failure requires handling the host lifecycle. Inspect both the tool result and transport state before deciding. After restarting, avoid reusing a cursor from a different capture. Record the new capture identity and reestablish the query bounds.
