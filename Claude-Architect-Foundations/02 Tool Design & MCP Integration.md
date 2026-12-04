---
tags: [ccar-f, domain2]
---
# 02 Tool Design & MCP Integration (18%)
Back: [[00 Home]] · Scenarios: [[06 Exam Scenarios]] · Traps: [[07 Anti-Patterns & Distractors]]

**What this domain tests:** whether you can write tool descriptions Claude routes on correctly, return errors an agent can recover from, give each agent only the tools its role needs, configure `tool_choice`, wire MCP servers into Claude Code with the right scope, and pick the right built-in tool (~11 items).
**Scenarios that lean on it:** 1 Customer Support Resolution Agent · 3 Multi-Agent Research System · 4 Developer Productivity with Claude.

## 2.1 Tool interfaces: descriptions and boundaries
- **Tool descriptions are the primary mechanism for tool selection.** Minimal descriptions make choosing between similar tools unreliable.
- A good description covers: **purpose, input formats, example queries, edge cases, boundaries**, outputs, and **when to use it vs its alternatives**.
- **Overlapping descriptions cause misrouting** (`analyze_content` vs `analyze_document`).
- **Keyword-sensitive system-prompt wording** can create unintended tool associations ("always *analyze* the content…") → audit the system prompt too.

| Fix | Example | When |
|---|---|---|
| **Expand the description** | Add formats, examples, edge cases, "use X instead when…" | ✅ The low-effort **first step** |
| **Rename** to remove overlap | `analyze_content` → `extract_web_results` | Names themselves collide |
| **Split** a generic tool | `analyze_document` → `extract_data_points`, `summarize_content`, `verify_claim_against_source` | One tool does too many things |
| Audit system prompt | Remove keyword instructions that override descriptions | Routing follows a prompt word, not the description |
| Few-shot / routing layer / merge tools | — | ❌ Usually not the "first step" (token cost, over-engineering) |

🎯 Exam signal: "agent calls the wrong tool; descriptions are one line" → **expand the tool descriptions** (proportionate first response).

## 2.2 Structured error responses for MCP tools
- MCP pattern: the tool result carries the **`isError` flag**.
- Uniform "Operation failed" responses **prevent good recovery decisions**.

| Error category | Example | Retryable? | Agent should… |
|---|---|---|---|
| **Transient** | Timeout, service unavailable | ✅ Yes | Retry / back off locally |
| **Validation** | Malformed date, missing field | ❌ Not as-is | Fix the input, then call again |
| **Business** | Refund exceeds policy | ❌ No | Explain to customer, escalate |
| **Permission** | Not authorised for this account | ❌ No | Escalate / ask for access |

- Return **`errorCategory`**, an **`isRetryable`** boolean, and a **human-readable description**. Business-rule violations: `retriable: false` + customer-friendly explanation.
- **Access failure ≠ valid empty result.** "Search failed" needs a retry decision; "0 matches" is a successful answer.
- Subagents **recover locally** from transient failures and **propagate only unresolvable errors**, with partial results and what was attempted → [[05 Context Management & Reliability]] (5.3).

> ⚠️ **Product note:** `isError` is part of the MCP tool-result spec (the Messages API equivalent is `is_error` on `tool_result`). `errorCategory`/`isRetryable` are the guide's recommended metadata *inside* the result content, not MCP spec fields.

🎯 Exam signal: "agent keeps retrying a request that can never succeed" → **structured error with `isRetryable: false` + category**.

## 2.3 Distributing tools and configuring `tool_choice`
- **Too many tools (18 instead of 4–5)** degrades selection reliability.
- Agents **misuse out-of-role tools** (synthesis agent running web searches).
- **Scope tools to each subagent's role**; allow a **limited cross-role tool** for high-frequency needs (e.g. `verify_fact` for synthesis, since ~85% of checks are simple), while complex cases still route via the coordinator.
- **Replace generic tools with constrained ones:** `fetch_url` → `load_document` (validates URLs).
- Per-subagent tool lists live in each `AgentDefinition` → [[01 Agentic Architecture & Orchestration]] (1.3).

| `tool_choice` | Behaviour | Use when |
|---|---|---|
| `"auto"` | May call a tool **or answer in text** | Default conversational agent |
| `"any"` | **Must call some tool** (its choice) | Guarantee a tool call, not chat; several extraction schemas, unknown doc type |
| `{"type":"tool","name":"X"}` | **Must call X** | Force ordering, e.g. `extract_metadata` before enrichment; later steps in follow-up turns |

> ⚠️ **Product note:** the API also has `"none"`, and with extended thinking only `"auto"`/`"none"` are supported. The exam follows the guide's three options. Structured-output angle → [[04 Prompt Engineering & Structured Output]] (4.3).

🎯 Exam signal: "synthesis agent needs frequent quick fact checks" → **scoped `verify_fact` tool** (not all search tools, not batching).

## 2.4 MCP servers in Claude Code and agent workflows
| | Project scope | User scope |
|---|---|---|
| File | **`.mcp.json`** (repo root, committed) | **`~/.claude.json`** |
| Shared with team? | ✅ Yes, via version control | ❌ No, personal |
| Use for | Shared team tooling (Jira, GitHub, DB) | Personal / experimental servers |
| Secrets | **`${GITHUB_TOKEN}`** env-var expansion | Your own environment |

- Tools from **all** configured servers are **discovered at connection time and available simultaneously**.
- **MCP resources** expose **content catalogs** (issue summaries, documentation hierarchies, database schemas) → fewer exploratory tool calls.
- **Enrich MCP tool descriptions** so the agent does not fall back to built-ins like Grep instead of a more capable MCP tool.
- **Prefer existing community MCP servers** (e.g. Jira) for standard integrations; build custom servers only for team-specific workflows.
- Same project-vs-personal logic as CLAUDE.md levels and commands → [[03 Claude Code Configuration & Workflows]] (3.1–3.2).

| MCP primitive | What it is | Example |
|---|---|---|
| **Tool** | An action the model calls | `create_issue`, `query_db` |
| **Resource** | Readable content / catalog | Schema list, docs tree, issue index |
| **Prompt** | Reusable templated prompt | "Summarise this ticket" |

> ⚠️ **Product note:** real Claude Code also has a **local** scope (the default for `claude mcp add`: private to you, for one project, stored in `~/.claude.json`). The exam uses the two-scope framing: project `.mcp.json` vs user `~/.claude.json`.

🎯 Exam signal: "whole team needs the Jira server, no secrets in git" → **`.mcp.json` + `${ENV_VAR}` expansion + community Jira server**.

## 2.5 Built-in tools: Read, Write, Edit, Bash, Grep, Glob
| Tool | Searches / does | Use for |
|---|---|---|
| **Grep** | File **contents** | Callers of a function, error messages, imports |
| **Glob** | File **paths** by name/extension | `**/*.test.tsx`, all `*.yaml` configs |
| **Read** | Whole file in | Following imports after Grep finds the entry point |
| **Write** | Whole file out | New files; fallback when Edit can't anchor |
| **Edit** | Targeted change by **unique text match** | Small, precise modifications |
| **Bash** | Shell commands | Tests, builds, git |

- **Edit fails if the match is not unique** → fall back to **Read + Write**.
- **Build understanding incrementally:** Grep for entry points → Read to follow imports. **Don't read everything upfront.**
- Tracing through **wrapper modules**: list exported names first, then Grep for each.

🎯 Exam signal: "find every file that calls `processRefund`" → **Grep**. "Find all test files" → **Glob**.

---
# 📘 Explained simply, with examples

## The core idea
Tools are **a toolbox with labels**: Claude can't open the drawers to look inside, so it picks purely by the label. Clear, non-overlapping labels (descriptions), a small toolbox per worker (scoping), and an honest note when a tool breaks (structured errors) are what make an agent reliable.

## Diagram: how Claude picks and recovers
```mermaid
flowchart TD
    A["User request"] --> B["Claude reads tool descriptions"]
    B --> C{"Descriptions clear and distinct?"}
    C -- "No" --> D["Misrouting: expand, rename or split tools"]
    C -- "Yes" --> E["Calls the right tool"]
    E --> F{"Result"}
    F -- "Success, data" --> G["Continue"]
    F -- "Success, 0 matches" --> H["Valid empty result: report it"]
    F -- "isError: true" --> I{"isRetryable?"}
    I -- "Yes (transient)" --> J["Retry locally"]
    I -- "No" --> K["Fix input, explain, or escalate with context"]
```

## Diagram: scoped tools per agent
```mermaid
flowchart LR
    C["Coordinator<br/>Task + routing"] --> W["Web search agent<br/>web_search, load_document"]
    C --> D["Doc analysis agent<br/>extract_data_points, summarize_content"]
    C --> S["Synthesis agent<br/>verify_fact only"]
    S -. "complex checks" .-> C
```

## Diagram: MCP scopes
```mermaid
flowchart TD
    Q{"Who needs this server?"} -- "Whole team" --> P[".mcp.json in repo<br/>secrets via ${VAR}"]
    Q -- "Only me / experiment" --> U["~/.claude.json (user scope)"]
    P --> T["All servers' tools available at once"]
    U --> T
```

## Example: a weak vs strong tool description
```python
# ❌ Weak: overlaps with analyze_document, no boundaries
{"name": "analyze_content", "description": "Analyzes content."}

# ✅ Strong: purpose, inputs, examples, edge cases, alternatives
{"name": "extract_web_results",
 "description": (
   "Extracts title, URL, snippet and publish date from raw web search results. "
   "Input: the JSON returned by web_search. Example: results for 'EU AI Act fines'. "
   "Returns [] when the search returned no hits (that is not an error). "
   "Do NOT use for PDFs or uploaded files: use extract_data_points instead."),
 "input_schema": {"type": "object",
                  "properties": {"raw_results": {"type": "string"}},
                  "required": ["raw_results"]}}
```

## Example: structured MCP error response
```json
{
  "isError": true,
  "content": [{
    "type": "text",
    "text": "{\"errorCategory\": \"business\", \"isRetryable\": false, \"message\": \"Refund of $900 exceeds the $500 self-service limit.\", \"customerMessage\": \"This refund needs a quick review by our team.\", \"suggestedAction\": \"escalate_to_human\"}"
  }]
}
```
Compare a transient one: `errorCategory: "transient", isRetryable: true, "message": "Order service timed out after 10s"`. And a **valid empty result** is *not* an error: `isError: false`, `{"orders": []}`.

## Example: `.mcp.json` (project scope, committed)
```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": { "Authorization": "Bearer ${GITHUB_TOKEN}" }
    },
    "jira": {
      "command": "npx",
      "args": ["-y", "<community-jira-mcp-package>"],
      "env": { "JIRA_API_TOKEN": "${JIRA_API_TOKEN}" }
    }
  }
}
```
The token never enters git; each developer exports it in their shell. MCP tools appear in Claude Code as `mcp__<server>__<tool>`.

## Example: `tool_choice` in the API
```python
# Force the metadata step first, enrichment happens in the next turn
resp = client.messages.create(
    model="claude-sonnet-5-5",             # ⚠️ check current IDs
    max_tokens=1024, tools=[extract_metadata, enrich_record],
    tool_choice={"type": "tool", "name": "extract_metadata"},
    messages=msgs)
# Unknown document type, several extraction schemas: must call one of them
tool_choice = {"type": "any"}
```

## Example: incremental exploration with built-ins
```text
Grep  "def process_refund"           → src/billing/refunds.py
Read  src/billing/refunds.py          → imports billing/gateway.py
Grep  "from billing.gateway import"   → 3 callers
Glob  "tests/**/test_refund*.py"      → existing tests (don't duplicate)
Edit  fails (match not unique)         → Read + Write the file
```

## 🌍 Real-world situations
| Situation | Decision | Reason |
|---|---|---|
| Support agent calls `lookup_order` when it should call `get_customer` | Expand both descriptions with inputs, examples and boundaries | Descriptions drive selection; cheapest root-cause fix |
| Research subagent times out | Return `isError` + `errorCategory: transient` + partial results | Coordinator can retry or annotate the gap |
| Synthesis agent has 18 tools and runs web searches | Cut to its 4–5 role tools + scoped `verify_fact` | Fewer tools → better selection; least privilege |
| Team wants a shared GitHub MCP server | `.mcp.json` with `${GITHUB_TOKEN}` | Shared via git, secret stays out |
| Dev wants to try an experimental server | User scope `~/.claude.json` | Doesn't affect teammates |
| Agent greps the repo instead of using the richer code-search MCP tool | Enrich the MCP tool's description | Built-ins win when MCP descriptions are vague |
| Need Jira integration | Community Jira MCP server | Don't build custom for a standard integration |

## ⚠️ Common exam traps
- ❌ Add few-shot examples or a keyword routing layer as the *first* fix for misrouting → **expand descriptions**.
- ❌ Return "Operation failed" for every error → **category + retryable + description**.
- ❌ Treat "no results" as an error, or a failed search as "no results".
- ❌ Retry business-rule or permission errors.
- ❌ Give one agent every tool "just in case" → over-provisioning.
- ❌ Put the shared team server in `~/.claude.json`, or hard-code the token in `.mcp.json`.
- ❌ Build a custom MCP server for Jira/GitHub when a community server exists.
- ❌ Use Glob to search file contents, or Grep to match file names.
- ❌ Read the whole codebase upfront before searching.

## ✅ Self-check (answer without looking)
1. What is the proportionate first fix when Claude confuses two similar tools?
2. Name the four error categories and which are retryable. What three fields does the guide recommend?
3. Why is a valid empty result different from an access failure?
4. `tool_choice` `"auto"`, `"any"`, forced: one use case each.
5. Project vs user MCP scope: file, sharing, and how secrets stay out of git.
6. Grep vs Glob, and what to do when Edit fails on a non-unique match?
→ Practice in [[10 Practice Exam]] (scenarios 1, 3, 4).
