---
path: /en/library/minecraft/bedrock/authentication/
kind: wiki
title: "Bedrock session authentication"
description: "Account identity, connection authentication and display labels in tooling."
category: technology
topics: [minecraft, bedrock, security]
translationKey: bedrock-authentication
order: 28
---

## Where authentication happens

A Bedrock connection through a proxy has two independent endpoints. The client connects to the proxy on the downstream side, while the proxy opens an upstream connection to the server. Each endpoint has its own setup and authentication state. A client entering the proxy does not establish that the upstream server accepted the account used by the proxy. Conversely, a valid upstream token says nothing about the identity checked downstream.

This page explains state inspection and account management in Bedrock Engineering Suite using the [account guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) and [authentication interface study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/session-auth-interfaces.md) at the pinned revision. The commands are intended for authorized test environments. Never place tokens, device codes or real session secrets in examples and public reports.

## Three kinds of information

An account label is a local name used to select a cache. It does not prove the Minecraft name contained in the token. A label such as TestAccount can be renamed without changing the provider identity. Treat a label in a log as a way to locate configuration on the machine running the tool.

A token is secret material used for authentication or refresh under the provider contract. It has its own lifecycle. A label in the registry does not guarantee that its token remains usable. An existing cache file also does not establish that the server will accept the next session.

Session metadata describes information negotiated or reported during a connection. Protocol version and client reported information are different sources. When they disagree, retain both with the connection role. Avoid deriving player identity from a display string or a label chosen by an operator.

## First login

On a machine with the appropriate build, open an interactive terminal and run the login command. Follow the prompts from the version actually in use.

~~~powershell
.inedrock-engineering-suite.exe login
.inedrock-engineering-suite.exe accounts
~~~

The first login requires a nonempty local label. The first successful account becomes the default. Once accounts exist, pressing Enter at the prompt can reauthenticate the current default. Use an explicit label to add or reauthenticate another account.

~~~powershell
.inedrock-engineering-suite.exe login TestAccount
.inedrock-engineering-suite.exe use TestAccount
~~~

Device authorization includes a user confirmation step with the provider. Follow prompts from a trusted tool and verify the provider address. Keep device codes out of agent conversations and do not paste tokens into issue reports. The [OAuth device authorization documentation](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code) describes the general mechanism. Check the tool implementation for Minecraft session details.

## Identify the endpoint to investigate

The proxy upstream authentication option controls the connection to the server. The option permitting an unauthenticated client affects the downstream endpoint. These settings answer different questions. Keep the default checks for real servers and reserve offline settings for a controlled local test environment.

~~~powershell
.inedrock-engineering-suite.exe run --upstream "<UPSTREAM>" --auth device
~~~

Replace the address with an authorized endpoint. If the proxy cannot connect upstream, inspect the error for that step first. If the client cannot enter the proxy, inspect the listener and downstream state separately. Disabling a check on one endpoint does not repair an expired cache on the other.

A useful report includes the connection role, time, tool version and error category. Avoid recording complete headers, token contents or login codes. For metadata comparisons retain only nonsecret fields and explain how they were obtained. Local account names can appear in diagnostics, so sanitize them before sharing.

## Cache lifetime and local policy

The provider determines token lifetime and refresh eligibility. The tool can apply an additional maximum cache age per account. Read the two deadlines separately. A local limit does not change the lifetime issued by Microsoft.

~~~powershell
.inedrock-engineering-suite.exe login --max-age 7d TestAccount
.inedrock-engineering-suite.exe accounts
~~~

The BES guide describes the local deadline as the token file modification time plus the configured limit. Reusing an unchanged file does not extend the deadline. A successful refresh that writes a changed token starts a new interval. Reaching the deadline does not disconnect an active session. The policy is checked during setup of a new session.

The limit accepts positive whole second durations such as 168h or 7d. The values none and 0 remove the local limit. Logging in without a limit can clear an existing policy depending on invocation and the prompt response. When renewing an account for MCP, supply the intended limit again to avoid changing policy accidentally.

## Differences between callers

The proxy and Golem network can start device authentication when cache refresh fails. MCP requires a separate terminal login. If connect_server returns an error before creating a capture, inspect account state on the machine running MCP, log in and retry. Keep device codes outside the conversation with the agent.

Read only capture queries and server side simulation do not require the Microsoft cache under the project contract. A task that only analyzes an existing file should not require login merely because the file originated from a network session. Identify which operation actually needs a connection before opening an account.

## Managing multiple accounts

The accounts command reports the default selection and cache state. The use command changes the local selection. Rename moves an existing cache and preserves its age policy and default status according to the guide. An existing destination is a conflict even if the registry does not list it.

~~~powershell
.inedrock-engineering-suite.exe rename default ExampleAccount
.inedrock-engineering-suite.exe logout OtherAccount
~~~

Logout removes the selected account's local cache. It does not revoke every Microsoft session or sign out other applications. When the default is removed and other accounts remain, the tool selects a remaining label in its documented stable order. Run accounts afterward to establish the current selection before opening another connection.

## Storage and privacy boundaries

On Windows, the guide describes a single cache in the BedrockEngineeringSuite AppData directory, named caches under accounts, and a local registry in accounts.json. Never commit these files. User only permissions are applied on platforms that support them, but backups, synchronized folders and logs also need protection.

For diagnosis, prefer cache presence, a sanitized label, deadlines and error codes. Do not attach a token file to prove a failure. If a maintainer needs a reproduction, construct a minimal case without secrets and describe how an operator can reproduce it using their own test account.

## A reproducible failure

Suppose accounts reports a default account with a one week limit. An existing session continues after the deadline, but a new MCP connection fails. First establish the session start time and local deadline. Then check whether the error appears before a capture is created. These observations help distinguish cache policy from a transport failure.

If local age is the cause, the operator logs in through a terminal with the intended limit, checks accounts and retries the same authorized endpoint. If failure continues, record the new error category and inspect the corresponding connection step. Avoid claiming that the server rejected a token without evidence from the server side.

## Handoff to an agent

An agent can read sanitized state, identify the mode and recommend the next check. It does not need a token or device code. Record the commands run, tool version, connection side, time and result. Separate direct observations from conclusions inferred from a deadline.

To verify policy, use a test account and a controlled scenario. Compare state before and after changing the default, renaming or logging in again. Avoid logging out an account used for ongoing work without a recovery plan. Cache operations can affect subsequent connections.

## Worked example of endpoint confusion

A test operator observes a successful client connection to the proxy listener followed by an upstream failure. The local label shown in the proxy output belongs to the proxy account registry. It cannot establish the client's upstream identity. Record the downstream setup outcome and the upstream failure independently. If upstream login was never attempted, a missing upstream authentication result is an unknown state rather than a rejection.

In a second run, the client fails before downstream setup completes while the upstream account cache remains valid. Changing the upstream default would introduce an unrelated variable. Check the listener, endpoint and downstream authentication policy first. Compare the same client against a known authorized local test configuration. Preserve only the sanitized diagnostic events needed to identify the first failed stage.

For both runs, create a timeline with separate columns for the endpoint, setup stage, observed outcome and evidence. A successful stage belongs only to the endpoint that produced it. If a log omits a stage, mark it unobserved. A timeline should make it possible to reproduce the distinction without sharing secret material.

## Sources and limits

The [BES authentication guide](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) describes tool behavior at the pinned revision. The [access token](https://learn.microsoft.com/en-us/entra/identity-platform/access-tokens) and [refresh token](https://learn.microsoft.com/en-us/entra/identity-platform/refresh-tokens) references explain provider lifecycles. They do not promise an identical lifetime for every Minecraft token.

This page does not cover extracting tokens or bypassing identity checks. When command behavior changes, read the build's help and compare the revision before applying it. Test only systems you are authorized to use.

## Model the operator workflow

A connection can be described as selecting an account, checking the cache, refreshing if needed, establishing a session and ending it. This is a diagnostic model, not a claim that these are the exact implementation state names. Record evidence at each step to determine which transitions occurred. If setup fails before the game session exists, the remote authentication outcome may remain unobserved.

A transition from a usable cache to refresh means the application attempted the provider operation. A successful refresh alone does not prove that the game server accepted the connection. Changing the default label in the registry also does not change an established session. For a session comparison, retain the label recorded at setup together with time and connection role.

## Two clocks and an active session

Suppose a file was written at 10 in the morning on the first day and the local age limit is 24 hours. Without a new write, the local deadline is 10 the next day. A session opened at 9:59 can continue past 10 under the documented policy. A new session at or after the deadline must handle the limit. If a refresh actually changes the stored token before the deadline, the new modification time can start another interval.

This example uses one time zone for clarity. In a report, record time zones and the system clock. Clock skew or a file modification time changed during copying can affect diagnosis. Do not edit file timestamps to repair authentication. Inspect the tool's reported state and use the documented login workflow.

## Separate device and connection failures

OAuth device authorization lets a device initiate a request while the user completes confirmation in a browser. The application waits for the provider result under the provider's rules. Confirmation can fail or expire before the application receives a successful result. An error at this stage occurs before the game connection and deserves its own classification.

If authentication completes and the game session still fails, inspect negotiation and the endpoint response. Avoid concluding that the user entered an incorrect code from a later connection failure. For a noninteractive process, keep machine readable output separate from messages requiring an operator. Check the caller documentation because device flow behavior differs between interfaces.

## Build a controlled test matrix

Use an authorized test account and a suitable local endpoint. Begin with a usable cache and no local age limit. Record the cache check and connection outcome. Next use an account with an elapsed local policy. Record whether the tool requests operator login before creating a capture. Keep secrets out of fixtures.

A third case renames a label and checks that the age policy remains. A fourth selects another default and reads the new state. Finally, with a disposable test account, verify that logout affects the selected cache. Each case needs initial conditions, an action, an expected result and an observed result. Avoid running state changing cases concurrently against the same registry.

For each case, include a control that does not change account state. Repeating accounts should not refresh the deadline simply because the registry was read. Compare the displayed deadline before and after the operation. A change in the cache file timestamp is a different observation from a change in the provider's token expiry.

## Minimum information for a bug report

Record the tool revision, operating system, caller mode and connection role. Add sanitized cache state, a timezone aware deadline, the error category and the first failed step. If a capture exists, use only an identifier checked for sharing. Paths containing a user name can also disclose private information.

The reviewer needs to know whether the problem occurs while reading an existing file or only when opening a new connection. A readable file and a failed connection narrow the investigation to different operations. Never send the cache so that another person can log in. They should reproduce the issue with their own test account.

## Limits of recorded metadata

A viewer can show the label of an old session or a file imported from another machine. That label does not describe the current registry. Run accounts on the machine opening the connection when the current default matters. Avoid exposing the account store through a viewer API merely to explain historical labels. The [interface study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/session-auth-interfaces.md) describes the decision to keep the viewer read only.

A historical capture can be useful even when its original account no longer exists locally. Treat its label as recorded metadata with the capture's timestamp. If an operator wants to reproduce the session, identify a currently authorized account separately. Do not infer that the historical and current identities match from an identical local label.

## Review the first failed transition

Consider a report in which the network CLI produces a login message and a JSON consumer fails to parse its input. Inspect which stream contains the message. The project study calls for diagnostics on stderr and scenario responses on stdout. A parser failure can therefore indicate a stream separation problem even before a connection succeeds.

In a related MCP case, inspect the tool result rather than relying on stderr reaching the host. A tool error can tell the operator to sign in locally. After the operator completes login, retry according to the connection attempt rules. The distinction between a setup failure and a started target resolution matters for whether retry is permitted.

For both cases, record the sequence of calls and their observable results. A successful local login does not prove a successful remote connection. The smallest useful reproduction includes only the caller mode, sanitized state and ordered outcomes, with a controlled endpoint for any actual connection.

## Read deadlines from an observation table

For each attempt, record the start time, local deadline, refresh outcome and session outcome. Attempt A may start before the deadline without refreshing, while attempt B starts afterward and requires confirmation. A final success or failure flag cannot explain that difference. Keep unobserved fields unknown instead of filling them with defaults.

Two machines can both use the label TestAccount. One cache may have been written yesterday while the other was just created. Matching labels do not imply matching cache age or identity. When comparing failures, record a sanitized test machine identifier, tool version and local policy for each machine. Avoid copying caches between machines to make the conditions appear identical. Use an authorized test account and a separate login workflow.

## Scope of device authorization

The Microsoft documentation separates the device initiating a request from the browser where the user confirms it. The application must follow the provider's expiry and polling interval. When the provider reports that authorization is pending, the application waits according to the flow. If the request expires or the user declines, end that attempt and request a new action when appropriate. A pending authorization response is not a game connection error.

An implementation should keep confirmation information out of machine readable logs. If an operator needs an interactive prompt, separate that channel from reporting. An agent only needs to know that the operator must complete login. Do not pass device codes through tool chains, conversation history or test files. After login, inspect account status again using the account command.

## Criteria for closing an investigation

A report can identify a local policy cause when it contains the deadline and evidence that the check failed before connection. If the only observation is a failure after opening a socket, limit the conclusion to that stage. If the server returns an error, retain a sanitized error code and endpoint role. Avoid interpreting a generic error string as proof of a particular identity.

After changing configuration, repeat the test with the same endpoint and version. Record the change so that a login renewal can be distinguished from a network change. A successful test establishes the result for the new session under those conditions. It does not prove that every account or server will work. If the test changed the selected default, record how the original selection was restored.

## Review a cache policy regression

A regression test can substitute a clock and a temporary cache store for real credentials. Set the file modification time to a known instant and configure a one hour limit. Check just before the deadline and exactly at it. Then simulate a successful refresh that changes the file and check the new deadline. A read of the same file should leave the deadline unchanged.

Add a case where refresh fails. The old cache should remain available until a successful authentication replaces it under the documented proxy behavior. Test MCP separately because it cannot initiate the same interactive flow. Check that its tool result gives actionable recovery information without exposing the cache path or a code.

The test should also exercise a legacy cache with no local limit and an invalid configured duration. Use temporary directories and synthetic token markers. Assertions should cover selected account, deadline and error category. This verifies local policy without making claims about a provider's real token lifetime. A separate authorized integration test is needed for the provider and game endpoint.
