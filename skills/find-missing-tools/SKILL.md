---
name: find-missing-tools
description: Find missing or partially visible MCP tools in Codex before concluding that a capability is unavailable or using a fallback.
---

# Find Missing Tools

Resolve an expected MCP tool through targeted discovery and safe direct inspection.

## Contract Checklist

- Preserve the exact server and tool names supplied by the active task.
- Check both the lazy-loaded tool surface and the configured MCP server when possible.
- Use only discovery and harmless read probes; do not mutate data to prove a tool exists.
- Classify the result and return to the original workflow when the tool is found.
- Name the attempted searches and next action when discovery does not resolve the tool.
- Inspect local files or run the helper only through a callable file-reading or shell tool. Never open TextEdit, Finder, Terminal UI, another desktop editor, or a browser `file://` URL to inspect skills, configuration, databases, or helper scripts. Computer-use access is not a substitute for missing filesystem or command tools.

When the MCP server name is known and an actual shell tool is callable, use deterministic config-backed discovery after targeted catalog discovery:

```sh
node scripts/discover-codex-mcp-tools.mjs --name <mcp-server-name> --tool <expected-tool> --names-only
```

That helper reads Codex config files, resolves the named MCP server, and runs a
direct MCP `initialize` plus `tools/list` probe where possible. It supports both
HTTP and stdio MCP entries. When `--tool` is provided, it reports whether the
expected tool appears in the direct `tools/list` result.

## Workflow

1. Capture the expected capability:
   - record the exact tool name, server namespace, and any tool from the same server that is already visible
   - derive only mechanical aliases: fully qualified, bare, slash-style, and underscore-style forms
   - when only a capability is known, start with the smallest concrete verb and noun phrase
   - Anti-patterns: inventing tool names, broadening to unrelated servers, treating a capability phrase as an exact tool name
2. Search the available tool catalog:
   - use targeted tool discovery or search for the fully qualified name first
   - repeat with the bare name and mechanical aliases
   - search the broader capability phrase only after exact-name searches fail
   - if tools from the same server are visible, classify the initial state as partial exposure rather than a broken server
   - Anti-patterns: trusting a sparse initial list, searching every connector, falling back after one failed query
3. Inspect the configured MCP server when its registration name is known:
   - from this skill directory, run `node scripts/discover-codex-mcp-tools.mjs --name <server> --tool <tool> --names-only`
   - the helper checks Codex configuration and performs direct MCP `initialize` and `tools/list` requests for HTTP or stdio servers
   - preserve exact authentication, configuration, transport, and server errors
   - skip this step when the server name is unknown or direct local inspection is unavailable; do not launch or control a desktop app to compensate
   - Anti-patterns: assuming configuration from visible tools, exposing credentials, converting an authentication failure into a missing-tool claim
4. Classify the evidence:
   - `resolved`: the expected tool is visible now.
   - `resolved_by_config`: deterministic config probing found the expected tool
     through direct `tools/list`.
   - `resolved_after_discovery`: targeted discovery exposed the expected tool.
   - `partial`: some server tools are visible, but the expected tool is still
     absent after targeted discovery.
   - `missing`: no matching tool or server surface can be found after targeted
     discovery.
   - `server_disabled`: the server is registered but disabled, or the expected
     server registration is absent.
   - `not_logged_in`: the server exists but requires OAuth, bearer-token setup,
     or a fresh authenticated session.
   - `tool_error`: the tool is visible but the discovery or harmless read probe
     returns a server-side error.
   - Anti-patterns: calling partial exposure missing, hiding error text, claiming resolution without an exact name match
5. Continue the original task or report the blocker:
   - For `resolved`, `resolved_by_config`, and `resolved_after_discovery`,
     return to the original workflow and use the discovered tool.
   - For `partial`, report the exact missing tool names and the discovery
     searches already attempted.
   - For `server_disabled` or `not_logged_in`, report the setup action needed
     instead of claiming the tool does not exist.
   - For `missing`, state that targeted discovery was exhausted before using a fallback.
   - Anti-patterns: stopping after successful discovery, silently changing tools, editing local files as an unannounced workaround

## Search Pattern

Use this pattern, replacing placeholders with the actual server and tool names
from the current task:

```text
<fully-qualified-tool-name>
<server namespace> <tool name>
<bare tool name>
<slash-or-underscore-alias>
<capability phrase>
```

Examples of acceptable placeholder-derived searches:

```text
mcp__<server>.<tool>
<server> <tool>
<tool>
<tool_with_slashes_replaced_by_underscores>
```

Do not broaden to unrelated servers or unrelated products unless the user
explicitly changes the target workflow.

## Anti-Patterns

- Declaring a tool unavailable from the initially exposed tool list.
- Using a destructive or mutating call as a discovery probe.
- Switching products or MCP servers without authorization.
- Logging tokens, secrets, or full credential-bearing configuration.
- Using local-file fallbacks before exhausting safe targeted discovery.
- Opening local files in TextEdit, Finder, Terminal UI, or another desktop app because a file-reading or shell tool is missing.
- Reporting success without the final discovery classification.

## Output

Mention that the Find Missing Tools skill was used and include the classification, even when the original workflow continues successfully.

Return a short status report:

```text
Tool discovery: resolved_by_config
Server: <server>
Expected tool: <tool>
Discovery attempted: <queries>
Next step: use <tool> in the original workflow.
```

For blockers:

```text
Tool discovery: not_logged_in
Server: <server>
Expected tool: <tool>
Discovery attempted: <queries>
Next step: authenticate or refresh the MCP session, then rerun targeted
discovery.
```
