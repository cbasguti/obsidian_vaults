---
tags: [ccar-f, domain1]
---
# 01 Agentic Architecture & Orchestration (27%)
Back: [[00 Home]] · Scenarios: [[06 Exam Scenarios]] · Traps: [[07 Anti-Patterns & Distractors]]

**What this domain tests:** whether you can build agent loops that stop for the right reason, wire coordinators and subagents together with explicit context, enforce business rules deterministically, split work sensibly, and manage sessions. It is the heaviest domain (~16 items).
**Scenarios that lean on it:** 1 Customer Support Resolution Agent · 3 Multi-Agent Research System · 4 Developer Productivity with Claude.

## 1.1 Agentic loops
- Lifecycle: **send request → inspect `stop_reason` → run requested tools → append `tool_result` → repeat.**
- `stop_reason == "tool_use"` → keep looping. `stop_reason == "end_turn"` → finished.
- Tool results are **appended to conversation history**, so the model reasons over them on the next turn.
- **Model-driven** decisions (Claude picks the next tool) vs **pre-configured** decision trees or fixed tool sequences.

| Stopping signal | Verdict |
|---|---|
| `stop_reason == "end_turn"` | ✅ The correct termination signal |
| Parsing text like "I'm done" / "Task complete" | ❌ Anti-pattern: natural-language parsing |
| "The response contains text, so it's finished" | ❌ Anti-pattern: text can come alongside `tool_use` |
| Iteration cap as the **primary** stop | ❌ Anti-pattern (a cap is fine as a *safety net*) |
| `max_tokens` | ⚠️ Truncated output, not "done": handle it separately |

🎯 Exam signal: "how should the loop decide it's finished?" → **check `stop_reason`; continue on `tool_use`, stop on `end_turn`.**

## 1.2 Coordinator–subagent orchestration
- **Hub-and-spoke:** the coordinator owns *all* inter-subagent communication, error handling and information routing. Subagents never talk to each other directly.
- **Subagents have isolated context.** They do **not** inherit the coordinator's conversation history.
- The coordinator does decomposition, delegation, result aggregation, and picks subagents **by query complexity** (not always the full pipeline).
- **Overly narrow decomposition** is a classic root cause: a broad topic split into too-narrow subtasks leaves whole subtopics uncovered, even when every subagent did its job.
- Partition scope by **distinct subtopics or source types** to minimise duplication.
- **Iterative refinement:** evaluate the synthesis for gaps → re-delegate targeted queries → re-run synthesis until coverage is sufficient.
- Route everything through the coordinator for **observability, consistent error handling and controlled information flow**.

🎯 Exam signal: "report misses entire subtopics, all subagents worked correctly" → **coordinator decomposition was too narrow** (read the coordinator's logs).

## 1.3 Subagent invocation, context passing and spawning
- The **Task tool** spawns subagents. The coordinator's **`allowedTools` must include `"Task"`**.
- **No automatic inheritance, no shared memory** between invocations: everything the subagent needs goes **in its prompt**.
- **`AgentDefinition`** = per-subagent-type description, system prompt and tool restrictions.
- Pass **complete prior findings** (e.g. search results + document analysis → synthesis subagent).
- Use **structured formats that separate content from metadata** (URL, document name, page number) so attribution survives → see [[05 Context Management & Reliability]] (provenance).
- **Parallel subagents = several Task calls in ONE coordinator response**, not one per turn.
- Coordinator prompts state **goals + quality criteria**, not step-by-step procedures, so subagents can adapt.
- **Fork-based sessions** let you explore divergent approaches from a shared baseline (see 1.7).

> ⚠️ **Product note:** current Claude Code / Agent SDK releases call the subagent tool **"Agent"** (formerly "Task"). The exam follows the guide: answer **"Task"**.

🎯 Exam signal: "subagents run one after another although independent" → **emit multiple Task calls in a single response**. "Subagent ignores earlier findings" → **pass them explicitly in its prompt**.

## 1.4 Multi-step workflows: enforcement and handoff
| | Prompt-based guidance | Programmatic enforcement |
|---|---|---|
| Mechanism | System prompt, few-shot, CLAUDE.md | Hooks, prerequisite gates in code |
| Guarantee | Probabilistic: **non-zero failure rate** | Deterministic |
| Use for | Style, preferences, soft ordering | Identity verification before money moves, compliance |
| Exam example | "12% of cases skip verification" → prompt is *not* enough | Block `process_refund` until `get_customer` returns a verified ID |

- **Multi-concern requests:** decompose into distinct items → investigate in parallel with shared context → synthesise **one** resolution.
- **Structured handoff** for mid-process escalation: customer ID, root cause, refund amount, recommended action. The human agent **does not have the transcript**.

🎯 Exam signal: "must always / never", "compliance", "X% of cases skip a step" → **programmatic prerequisite or hook**, not a stronger prompt.

## 1.5 Agent SDK hooks: interception and normalisation
| Hook role | When it runs | Typical use |
|---|---|---|
| **Tool-call interception** (pre-call) | Before the tool executes | Block policy violations (refund > **$500**) and redirect to human escalation |
| **`PostToolUse`** | After the tool returns, before the model sees it | Normalise heterogeneous formats (Unix timestamps, ISO 8601, numeric status codes) from different MCP tools |

- **Hooks = deterministic guarantees; prompts = probabilistic compliance.** Choose hooks when business rules require guaranteed compliance.
- The same logic applies to Claude Code hooks → [[03 Claude Code Configuration & Workflows]].

> ⚠️ **Product note:** in the Agent SDK and Claude Code the pre-call hook is named **`PreToolUse`** (it can deny the call); in Claude Code command hooks, **exit code 2** blocks the action and feeds stderr back to Claude. The guide only names `PostToolUse` explicitly and calls the other "tool call interception".

🎯 Exam signal: "different tools return dates in different formats" → **`PostToolUse` normalisation hook**. "Refunds over $500 must never auto-process" → **interception hook + escalate**.

## 1.6 Task decomposition strategies
| Strategy | Shape | Use for |
|---|---|---|
| **Prompt chaining** (fixed pipeline) | Predefined sequential steps | Predictable, multi-aspect reviews |
| **Dynamic adaptive decomposition** | Subtasks generated from what each step discovers | Open-ended investigations |

- Code review chain: **per-file local passes** + a **separate cross-file integration pass** → avoids attention dilution (see [[04 Prompt Engineering & Structured Output]] 4.6).
- Open-ended example ("add comprehensive tests to a legacy codebase"): **map structure → find high-impact areas → prioritised plan that adapts** as dependencies surface.

🎯 Exam signal: "14-file PR reviewed inconsistently" → **per-file passes + cross-file pass** (not a bigger model, not smaller PRs).

## 1.7 Session state, resumption and forking
| Tool | What it does | Use when |
|---|---|---|
| `--resume <session-name>` | Continues a named prior conversation | Prior context is still mostly valid; multi-day investigation |
| `fork_session` | Independent branch from a shared baseline | Compare two testing strategies or refactors |
| **New session + structured summary** | Fresh context with injected findings | Tool results are **stale** (files changed a lot) |

- On resume, **tell the agent which specific files changed** → targeted re-analysis, not full re-exploration.
- **A fresh session with a structured summary beats resuming with stale tool results.**

🎯 Exam signal: "resumed agent gives answers based on outdated code" → **start fresh with a summary** (or name the changed files).

---
# 📘 Explained simply, with examples

## The core idea
An agent is **a project manager with a phone**: it keeps calling specialists (tools, subagents) until the job is done, but specialists remember nothing between calls, so every call must carry a full briefing, and the rules that must never be broken are locked in by the office (hooks), not left to the manager's memory (prompts).

## Diagram: the agentic loop
```mermaid
flowchart TD
    A["Send messages + tools"] --> B{"stop_reason?"}
    B -- "tool_use" --> C["Run each requested tool"]
    C --> D["PostToolUse: normalise result"]
    D --> E["Append tool_result to history"]
    E --> A
    B -- "end_turn" --> F["Done: return answer"]
    B -- "max_tokens" --> G["Truncated: handle, not done"]
```

## Diagram: hub-and-spoke research system
```mermaid
flowchart LR
    U["User question"] --> C["Coordinator<br/>allowedTools includes Task"]
    C -- "Task (parallel, same response)" --> S1["Web search subagent"]
    C -- "Task" --> S2["Document analysis subagent"]
    S1 -- "findings + URLs" --> C
    S2 -- "findings + page refs" --> C
    C -- "Task: full findings in prompt" --> S3["Synthesis subagent"]
    S3 -- "draft + gaps" --> C
    C -- "gaps? re-delegate" --> S1
```

## Diagram: prerequisite gate + refund hook
```mermaid
sequenceDiagram
    participant M as Claude
    participant H as Hook / gate
    participant T as MCP tools
    M->>H: process_refund(amount=120)
    H-->>M: Blocked: no verified customer ID yet
    M->>T: get_customer(email)
    T-->>M: verified_id=C-881
    M->>H: process_refund(C-881, 120)
    H->>T: allowed
    M->>H: process_refund(C-881, 900)
    H-->>M: "Over $500: call escalate_to_human"
```

## Code: manual loop with `stop_reason`, gate and normalisation (Python)
```python
import anthropic
client = anthropic.Anthropic()
MODEL = "claude-sonnet-5-5"          # ⚠️ check current IDs
SAFETY_CAP = 25                      # safety net only, NOT the primary stop

state = {"verified_customer_id": None}

def gate(name, args):
    """Programmatic prerequisite: deterministic, unlike a prompt rule."""
    if name == "process_refund" and not state["verified_customer_id"]:
        return "Blocked: call get_customer and verify identity first."
    if name == "process_refund" and args["amount"] > 500:
        return "Blocked: refunds over $500 require escalate_to_human."
    return None

def post_tool_use(name, result):
    """PostToolUse-style normalisation: e.g. Unix epoch -> ISO 8601."""
    if "created_at" in result and isinstance(result["created_at"], int):
        result["created_at"] = to_iso8601(result["created_at"])
    return result

messages = [{"role": "user", "content": user_request}]
for _ in range(SAFETY_CAP):
    resp = client.messages.create(model=MODEL, max_tokens=2048,
                                  tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason == "end_turn":          # ✅ the real termination signal
        break
    if resp.stop_reason != "tool_use":
        handle_other(resp)                       # e.g. max_tokens
        break
    results = []
    for block in resp.content:
        if block.type != "tool_use":
            continue
        blocked = gate(block.name, block.input)
        if blocked:
            results.append({"type": "tool_result", "tool_use_id": block.id,
                            "content": blocked, "is_error": True})
            continue
        out = post_tool_use(block.name, run_tool(block.name, block.input))
        if block.name == "get_customer" and out.get("verified"):
            state["verified_customer_id"] = out["id"]
        results.append({"type": "tool_result", "tool_use_id": block.id,
                        "content": str(out)})
    messages.append({"role": "user", "content": results})   # results go back into history
```

## Code: coordinator + subagents with the Agent SDK (Python, sketch)
```python
from claude_agent_sdk import query, ClaudeAgentOptions, AgentDefinition

options = ClaudeAgentOptions(
    allowed_tools=["Task", "Read"],        # coordinator MUST have "Task"
    agents={
        "web-searcher": AgentDefinition(
            description="Finds recent web sources for ONE assigned subtopic.",
            prompt="Return claims as JSON: {claim, url, published_date}.",
            tools=["WebSearch", "WebFetch"]),          # role-scoped tools
        "synthesizer": AgentDefinition(
            description="Merges findings into a cited report; flags gaps.",
            prompt="Keep every claim-source mapping. Annotate conflicts.",
            tools=["Read"]),                            # no web search here
    },
)
# Coordinator prompt = goals + quality criteria, not a step list.
async for msg in query(prompt="Research X. Cover regulation, market, tech. "
                              "Every claim needs a source and date.", options=options):
    ...
```
Role-scoped tool lists per subagent → [[02 Tool Design & MCP Integration]] (2.3).

## Code: interception hook in the Agent SDK (Python, sketch)
```python
from claude_agent_sdk import ClaudeAgentOptions, HookMatcher

async def refund_limit(input_data, tool_use_id, context):
    if input_data["tool_input"].get("amount", 0) > 500:
        return {"hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": "Over $500: escalate_to_human with a handoff summary."}}
    return {}

options = ClaudeAgentOptions(hooks={
    "PreToolUse": [HookMatcher(matcher="mcp__support__process_refund", hooks=[refund_limit])]})
```

## Example: structured handoff summary (for a human without the transcript)
```json
{"customer_id": "C-881", "issue": "Double charge on order 5521",
 "root_cause": "Payment retried after gateway timeout",
 "refund_amount": 900, "blocked_by": "refund > $500 policy",
 "recommended_action": "Approve refund of duplicate charge", "customer_expectation": "Refund within 3 days"}
```
## 🌍 Real-world situations
| Situation | Decision | Reason |
|---|---|---|
| Support agent skips identity check in 12% of refunds | Programmatic prerequisite blocking `process_refund` | Prompts have a non-zero failure rate |
| Refunds above $500 must go to a person | Interception hook → `escalate_to_human` + handoff summary | Deterministic policy enforcement |
| Three MCP tools return dates as epoch, ISO and strings | `PostToolUse` normalisation | Model sees one consistent format |
| Research report on "AI in healthcare" misses whole subtopics | Fix coordinator decomposition, re-delegate gaps | Narrow split is the root cause, not the subagents |
| Search and analysis subagents run sequentially | Multiple Task calls in one coordinator response | That is how parallel spawning works |
| Comparing two refactoring strategies from the same analysis | `fork_session` | Independent branches, shared baseline |
| Resuming a 3-day-old investigation after a big merge | New session + structured summary | Stale tool results mislead |

## ⚠️ Common exam traps
- ❌ "Strengthen the system prompt" / "add few-shot" for a must-never-fail rule → use a **hook or gate**.
- ❌ Stop the loop when the text says "done", when text appears, or after N iterations as the main rule → **`stop_reason`**.
- ❌ Blame the search/synthesis subagent when the coordinator split the topic too narrowly.
- ❌ Assume subagents "remember" the coordinator's conversation → pass context **explicitly**.
- ❌ Spawn parallel subagents across separate turns.
- ❌ Write the coordinator prompt as a rigid step-by-step procedure → **goals + quality criteria**.
- ❌ Let subagents talk to each other directly → everything via the coordinator.
- ❌ Resume a session full of stale tool results "to save time".
- ❌ "Use a bigger model / larger context window" to fix a diluted multi-file review → **per-file + cross-file passes**.

## ✅ Self-check (answer without looking)
1. Which `stop_reason` values continue and end the loop, and what three termination anti-patterns does the guide name?
2. What must be in a coordinator's `allowedTools`, and how do you spawn three subagents in parallel?
3. A refund rule fails 12% of the time with a strong prompt. What is the fix and why?
4. What is the difference between a `PostToolUse` hook and a tool-call interception hook? Give one use each.
5. When do you choose prompt chaining vs dynamic decomposition?
6. Resume, fork, or fresh session with summary: which one when files changed heavily since the last run?
→ Practice in [[10 Practice Exam]] (scenarios 1, 3, 4).
