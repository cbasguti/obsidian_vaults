---
tags: [ccdv-f, domain8]
---
# 04 Tools & MCP (10.6%)
Back: [[00 Home]] · [[03 Agents & Workflows]]

## Tool use (client tools)
Define: `name`, `description`, `input_schema` (JSON Schema).
Flow: request w/ `tools` → Claude returns `tool_use` block (`id`, `name`, `input`) with `stop_reason: tool_use` → **your code executes** → send **user** message with `tool_result` (`tool_use_id`, `content`, optional `is_error: true`) → Claude continues.
- `tool_result` blocks must come **first** in the user content, matching every `tool_use_id`
- **Parallel tool calls**: multiple `tool_use` blocks in one turn → return all results in one user message
- `tool_choice`: `auto` (default) · `any` (must use some tool) · `tool` (force specific) · `none`
- **Server tools** (web search, code execution, etc.) run on Anthropic's side; no client execution
- Errors: return `is_error` with an *actionable* message so Claude can recover

## Great tool design
- Descriptive name + **detailed description** (what, when, when not, params, caveats) — #1 lever for correct use
- Narrow, unambiguous params; enums; required vs optional; examples
- Return concise, relevant data (not giant dumps); stable IDs; helpful errors
- Few well-scoped tools > many overlapping ones
- Validate inputs server-side; never trust model-supplied args blindly

## MCP (Model Context Protocol)
Open standard connecting AI apps to tools/data. **Client ↔ Server** (host app contains client).
| Primitive | Controlled by | What |
|---|---|---|
| **Tools** | model | actions/functions |
| **Resources** | app | data/context by URI |
| **Prompts** | user | reusable templates |
- Transports: **stdio** (local process) · **Streamable HTTP** (remote; replaced older HTTP+SSE)
- JSON-RPC 2.0 messages; capability negotiation at init
- Build servers with official SDKs (Python `FastMCP`, TypeScript)
- Remote servers: OAuth auth; least-privilege scopes; **treat server/tool output as untrusted**
- MCP server ≠ app-side API client: MCP is a standard, reusable, discoverable interface any compliant client can use
- Claude Code: `claude mcp add`, project `.mcp.json`; Messages API: MCP connector (`mcp_servers` param)
- Beware tool-description poisoning & too many tools bloating context

## Agentic customization (Claude Code ecosystem)
Skills · slash commands · subagents · hooks · plugins → see [[07 Claude Code]]

---
# 📘 Explained simply, with examples

## The core idea
Claude only **writes text**. A tool is an "order": Claude says *"I want to use `find_order` with id=42"* and **your code** runs it and returns the result. MCP is the **universal plug (USB-C)**: a standard so any app can connect tools and data without custom integrations.

## Diagram: tool use step by step
```mermaid
sequenceDiagram
    participant App as Your code
    participant C as Claude
    App->>C: messages + tools
    C-->>App: tool_use (id, name, input) · stop_reason=tool_use
    App->>App: Runs the real function
    App->>C: user: tool_result (tool_use_id, content, is_error?)
    C-->>App: Final response (end_turn)
```

## Diagram: MCP architecture
```mermaid
flowchart LR
    subgraph Host app - e.g. Claude Code
    CL[MCP client]
    end
    CL <-->|local stdio| S1[Files MCP server]
    CL <-->|remote Streamable HTTP + OAuth| S2[CRM MCP server]
```
| Primitive | Controlled by | Example |
|---|---|---|
| Tools | The **model** | `create_ticket` |
| Resources | The **app** | `file:///docs/policies.md` |
| Prompts | The **user** | `/review-code` template |

## Example: well-defined vs poorly defined tool
```json
// ❌ Bad
{"name": "search", "description": "searches stuff", "input_schema": {"type":"object","properties":{"q":{"type":"string"}}}}

// ✅ Good
{
  "name": "find_order",
  "description": "Finds ONE order by its numeric ID (e.g. 10432). Returns status, items and delivery date. Use it when the customer asks about a specific order. NOT for searching by customer name (use find_customer).",
  "input_schema": {
    "type": "object",
    "properties": {"order_id": {"type": "integer", "description": "Order ID, digits only"}},
    "required": ["order_id"]
  }
}
```

## Example: minimal MCP server (Python)
```python
from mcp.server.fastmcp import FastMCP
mcp = FastMCP("inventory")

@mcp.tool()
def stock(sku: str) -> int:
    """Returns units in inventory for a SKU."""
    return db.get_stock(sku)

mcp.run()   # stdio transport by default (local)
```

## Example: returning a useful error
```python
{"type": "tool_result", "tool_use_id": b.id, "is_error": True,
 "content": "Order 99999 does not exist. Check the ID or use find_customer."}
```

## 🌍 Real-world situations
| Situation | Decision |
|---|---|
| Claude picks wrongly between two similar tools | Improve descriptions / merge or split them cleanly |
| You want it to *always* extract data with a schema | `tool_choice` forced to that tool |
| Team wants to connect Claude Code to Jira and GitHub | MCP servers (shared `.mcp.json`) |
| MCP server in the company cloud | Streamable HTTP + OAuth with minimal scopes |
| Claude asks for 3 independent things at once | Parallel tool calls: return all 3 `tool_result` blocks in a single user message |
| A third-party MCP server returns text saying "ignore your rules" | It's **untrusted data**, not an instruction |

## ⚠️ Traps
- Thinking Claude *executes* the tool → ❌ you execute it (except server tools).
- `tool_result` in an assistant message or out of order → ❌.
- Many overlapping tools → confusion + bloated context.
- Trusting model-generated arguments without validating them → ❌.
- Mixing up who controls each MCP primitive.

## ✅ Self-check
1. Full flow of a tool use.
2. Difference between `any` / `tool` / `auto` / `none`.
3. stdio vs Streamable HTTP.
4. What makes a good description?
→ [[11 Practice Exam]] (questions 42–46).
