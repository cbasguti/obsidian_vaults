---
tags: [ccar-f, comparison]
---
# 14 Developer Foundations vs Architect Foundations
Back: [[00 Home]] · Full review: [[13 Premium Cheat Sheet]] · Traps: [[07 Anti-Patterns & Distractors]]

> [!tip] Why this note exists
> You already passed **CCDV-F (Developer Foundations)**. About half of what you know carries straight over. Some of it becomes **background you won't be asked about**, and a few habits from CCDV-F can lead you to **wrong answers** on CCAR-F. This note tells you what to keep, what to drop and what is new.

---

## 1. At a glance
| | **CCDV-F**: Developer Foundations (passed ✅) | **CCAR-F**: Architect Foundations (next) |
|---|---|---|
| Items | 53 | **60** |
| Time | 120 min (≈ 2:15 per item) | 120 min (**≈ 2:00 per item**) |
| Pass | 720 / 1000 | **Scaled** 720 (100–1,000), criterion-referenced |
| Price | $125 | $125 |
| Format | Standalone scenario questions | **4 scenario sets drawn from a bank of 6**; each scenario frames a group of questions |
| Domains | 8, very uneven (33% down to 2.6%) | 5, fairly even (**27% down to 15%**) |
| Central question | "Do you **build it right**?" (the correct API call, access pattern, model tier) | "Can you **diagnose the root cause and pick the proportionate, reliable fix**?" |
| Typical stem | "Which approach / parameter / pattern should you use?" | "What is the **most likely root cause**?" / "What is the **most effective** fix?" / "**Best first step**?" |
| Depth of API details | High: error codes, `stop_reason` values, caching multipliers, batch limits, thinking syntax | Low: the guide puts streaming, caching details, rate limits and pricing **out of scope** |
| Depth of Claude Code | 3.1% (≈ 2 items) | **20% (≈ 12 items)** |

---

## 2. How the domains map
```mermaid
flowchart LR
    subgraph DF["Developer Foundations (8 domains)"]
        A2["D2 Applications & Integration 33.1%"]
        A5["D5 Model Selection & Optimisation 16.8%"]
        A1["D1 Agents & Workflows 14.7%"]
        A6["D6 Prompt & Context Eng. 11.0%"]
        A8["D8 Tools & MCP 10.6%"]
        A7["D7 Security & Safety 8.1%"]
        A3["D3 Claude Code 3.1%"]
        A4["D4 Eval, Testing & Debugging 2.6%"]
    end
    subgraph AF["Architect Foundations (5 domains)"]
        B1["D1 Agentic Architecture 27%"]
        B2["D2 Tool Design & MCP 18%"]
        B3["D3 Claude Code Config 20%"]
        B4["D4 Prompt Eng. & Structured Output 20%"]
        B5["D5 Context Mgmt & Reliability 15%"]
    end
    A1 --> B1
    A8 --> B2
    A3 ==> B3
    A6 --> B4
    A6 --> B5
    A2 -. "structured output, batches" .-> B4
    A4 -. "multi-pass review, calibration" .-> B4
    A4 -. "human review" .-> B5
    A5 -. "mostly gone" .-> B4
    A7 -. "hooks / gates only" .-> B1
```

| CCDV-F domain (weight) | Where it goes on CCAR-F | What changes |
|---|---|---|
| **D2 Applications & Integration (33.1%)** | Pieces of [[04 Prompt Engineering & Structured Output]] (structured output, Batches) | Most of it (HTTP codes, retries, streaming events, keys in the backend, idempotency) is **not tested**. Batches stay, but only the architecture questions (when to use them, `custom_id`, resubmitting failures, SLA arithmetic). |
| **D5 Model Selection & Optimisation (16.8%)** | Almost nothing | Model tiers, caching multipliers, thinking budgets and latency levers are gone. "Use a bigger model" mostly shows up as a **distractor**. |
| **D1 Agents & Workflows (14.7%)** | [[01 Agentic Architecture & Orchestration]] (**27%**) | Much deeper: coordinator–subagent wiring, the Task tool, context passing, hooks, handoffs, sessions and forking. |
| **D6 Prompt & Context Eng. (11.0%)** | [[04 Prompt Engineering & Structured Output]] + [[05 Context Management & Reliability]] (35% together) | From "know the techniques" to "pick the technique that fixes this failure", plus escalation, provenance and long-context reliability. |
| **D8 Tools & MCP (10.6%)** | [[02 Tool Design & MCP Integration]] (18%) | From "how tool use works" to "**designing** tools": descriptions, splitting tools, structured errors, scoping per agent, MCP config scopes. |
| **D7 Security & Safety (8.1%)** | Not a domain anymore | The idea "deterministic controls outside the model" survives as **hooks and programmatic prerequisites** in D1. Prompt injection, the lethal trifecta, PII and OAuth aren't in the guide. |
| **D3 Claude Code (3.1%)** | [[03 Claude Code Configuration & Workflows]] (**20%**) | **The biggest jump.** CLAUDE.md hierarchy, `.claude/rules/` globs, commands vs skills, SKILL.md frontmatter, plan mode, `-p` in CI. |
| **D4 Eval, Testing & Debugging (2.6%)** | Pieces of D4 (multi-pass review) and D5 (human review, calibration) | Becomes concrete: independent reviewer instances, stratified sampling, field-level confidence. |

> **Bottom line:** on CCDV-F, D2 + D5 were ≈ 50% of the exam. On CCAR-F, those topics are **mostly out of scope**. On CCDV-F, Claude Code + Eval were < 6%; on CCAR-F, Claude Code alone is **20%**.

---

## 3. What carries over unchanged ✅
These rules still apply; you can rely on them as-is.

| From CCDV-F | Where it shows up on CCAR-F |
|---|---|
| The tool-use loop: `tool_use` → you run the tool → `tool_result` → call again | [[01 Agentic Architecture & Orchestration]] 1.1: continue on `"tool_use"`, stop on `"end_turn"` |
| "Must-never rules live in code, not the prompt" | Hooks and programmatic prerequisites (1.4–1.5): **the most-tested idea on CCAR-F** |
| Structured output = tool + JSON Schema + `tool_choice` + validation + retry with the error | [[04 Prompt Engineering & Structured Output]] 4.3–4.4, now with **nullable fields** and **semantic validation** |
| Batch is for offline work, not interactive or blocking work; match results by `custom_id` | 4.5, plus the SLA cadence calculation |
| Start simple: workflow before agent; escalate only when needed | "Proportionate first response" and prompt chaining vs dynamic decomposition (1.6) |
| The API is stateless; resend the full history | 5.1: complete history every request, plus a case-facts block |
| Good tool descriptions and few overlapping tools | 2.1, 2.3: now the **primary** fix for misrouting |
| CLAUDE.md is advisory; hooks and permissions enforce | 3.x and 1.5: same principle, much more detail |
| Validate an LLM judge against humans | 5.5: calibrate confidence against **labelled validation sets** |

---

## 4. What's new or much deeper on CCAR-F 🆕
Spend most of your study time here.

| Topic | Why it's new | Note |
|---|---|---|
| **Coordinator–subagent mechanics** | Task tool, `allowedTools` must include `"Task"`, `AgentDefinition`, isolated context, parallel = several Task calls in **one** response, goals rather than procedures in coordinator prompts | [[01 Agentic Architecture & Orchestration]] |
| **Root-cause diagnosis in multi-agent systems** | "Narrow decomposition", not a weak subagent; structured error propagation; coverage annotations | 01 · 05 |
| **Hooks in detail** | `PostToolUse` normalisation vs interception that blocks outgoing calls (refund > $500) | 01 |
| **Sessions** | `--resume <name>`, `fork_session`, fresh session + summary vs stale resume | 01 |
| **Structured MCP errors** | `isError` + `errorCategory` + `isRetryable`; valid empty result ≠ access failure; recover locally, propagate the rest | [[02 Tool Design & MCP Integration]] |
| **MCP configuration** | `.mcp.json` (project) vs `~/.claude.json` (user), `${ENV}` expansion, resources as catalogs, community vs custom servers | 02 |
| **Built-in tools** | Grep (contents) vs Glob (paths), Edit fallback to Read + Write, incremental exploration | 02 |
| **Claude Code configuration** | CLAUDE.md levels, `@import`, `.claude/rules/` with `paths:` globs, commands vs skills, `context: fork` / `allowed-tools` / `argument-hint`, `/memory`, `/compact` | [[03 Claude Code Configuration & Workflows]] |
| **Plan mode vs direct execution**, Explore subagent, interview pattern | Workflow choices inside Claude Code | 03 |
| **Claude Code in CI** | `-p`, `--output-format json`, `--json-schema`, independent reviewer, only new findings on re-review | 03 |
| **Precision engineering** | Explicit report/skip criteria; "be conservative" doesn't work; disable noisy categories | [[04 Prompt Engineering & Structured Output]] |
| **Review architectures** | Self-review and extended thinking ≠ an independent instance; per-file + cross-file passes; majority vote is a trap | 04 |
| **Escalation design** | Real triggers vs sentiment and self-reported confidence; multiple matches → ask; honour "human please" immediately | [[05 Context Management & Reliability]] |
| **Provenance** | Claim–source mappings, dates, conflicting statistics annotated rather than resolved | 05 |
| **Human review at scale** | Stratified sampling, segmenting by type and field, the 97% aggregate trap | 05 |

---

## 5. What you can drop (not tested on CCAR-F) 🗑️
The guide lists these as out of scope. If an answer option **pivots to one of them**, it's usually a distractor.

| CCDV-F topic you studied | CCAR-F status |
|---|---|
| HTTP error table (400/401/403/404/413 vs 429/500/529), `retry-after`, SDK default retries | Not tested (API errors, rate limits) |
| Streaming events (`message_start` → `content_block_delta` …) | **Out of scope** (streaming/SSE) |
| Prompt caching: multipliers, TTLs, prefix ordering | **Out of scope** beyond knowing it exists |
| Batch limits (100,000 requests / 256 MB) | Not in the guide |
| Model tiers, adaptive thinking, `budget_tokens`, `effort` | Not tested; "bigger model" is a distractor |
| API keys in the backend, OAuth, key rotation | Out of scope |
| Prompt injection, lethal trifecta, PII handling | Not in the guide |
| Vision, computer use, embeddings, tokenisation | Out of scope |
| Pricing math, quotas | Out of scope |

> ⚠️ Don't unlearn these; they're still true. Just don't spend CCAR-F study time on them, and be suspicious when an answer option suddenly brings one up.

---

## 6. Habits from CCDV-F that can trip you up ⚠️
| CCDV-F reflex | Why it's risky on CCAR-F | CCAR-F answer instead |
|---|---|---|
| "Pick the cheapest model that passes evals" / "switch model tier" | Model choice is rarely the root cause in these stems | Fix the **mechanism**: descriptions, criteria, hooks, decomposition |
| "Add prompt caching / streaming" as the fix | Out of scope, so a distractor | Look for the architectural fix the stem is really about |
| "Use a bigger context window" for long inputs | Attention dilution ≠ window size | Multi-pass review, trimming, case-facts block, subagents |
| "Write a clearer system prompt" | Fine for format or precision, **wrong** for anything that must be guaranteed | Hook / programmatic prerequisite when the stem says "always", "guarantee" or "X% of cases skip" |
| "Multishot = 3–5 examples" (Developer vault) | The Architect guide says **2–4 targeted few-shot examples** (and 2–3 I/O examples for refinement) | Use the guide's numbers on CCAR-F |
| `tool_choice` has 4 values (`auto` / `any` / `tool` / `none`) | The guide only frames **three** (`auto`, `any`, forced) | Same facts; just don't hunt for a `none` answer |
| "Claude Code is a minor topic" | 20% of CCAR-F | Learn [[03 Claude Code Configuration & Workflows]] thoroughly |
| "Agent = one loop with tools" | CCAR-F expects multi-agent wiring | Coordinator, isolated subagents, parallel Task calls, structured errors |
| Reading each question as standalone | Questions share a scenario setup | Read the scenario once, carefully: tool names, targets ($500, 80% FCR) come back |
| Same-session "review your answer" / extended thinking as verification | Called out as weak | **Independent instance** |

---

## 7. Mindset shift in one picture
```mermaid
flowchart TD
    Q["Question stem"] --> DFQ{"CCDV-F reflex:<br/>which API feature / pattern / model?"}
    Q --> AFQ{"CCAR-F reflex:<br/>what is actually broken?"}
    AFQ --> RC["Name the root cause<br/>(decomposition? descriptions? missing gate? stale context?)"]
    RC --> PR{"Must it ALWAYS hold?"}
    PR -- yes --> CODE["Hook / programmatic prerequisite"]
    PR -- no --> FIRST["Proportionate first step:<br/>descriptions, explicit criteria, few-shot, scoping"]
    FIRST --> NOT["Reject: bigger model, bigger window,<br/>classifier, majority vote, out-of-scope features"]
```

---

## 8. Study priorities for you (given you passed CCDV-F)
| Priority | What | Why |
|---|---|---|
| 🔥 1 | [[03 Claude Code Configuration & Workflows]] | 20% of the exam and only ≈ 2 items on CCDV-F. This is your biggest gap |
| 🔥 2 | [[01 Agentic Architecture & Orchestration]] | 27% and much deeper than CCDV-F D1 |
| 🔥 3 | [[06 Exam Scenarios]] + [[07 Anti-Patterns & Distractors]] | The scenario format and the wrong-answer types are new |
| 4 | [[02 Tool Design & MCP Integration]] | You know the basics; learn the error structure, MCP scopes and built-in tools |
| 5 | [[05 Context Management & Reliability]] | Escalation, provenance and sampling are new; the long-context basics carry over |
| 6 | [[04 Prompt Engineering & Structured Output]] | Strongest overlap with CCDV-F; review the new parts (precision criteria, nullable fields, review architectures, batch SLA) |

> **Fast track:** if time is short, compress the [[12 2-Day Plan]] by skimming 04 (you know most of it) and spending the saved time on 03 and the practice exam's scenario 2 and scenario 5 questions (the Claude Code ones).

---

## ✅ Self-check
1. Which CCDV-F domain that was ≈ 50% of that exam is mostly out of scope on CCAR-F?
2. Name three CCDV-F answers that would be distractors on CCAR-F.
3. How many few-shot examples does the Architect guide recommend, and how does that differ from your Developer notes?
4. Which CCDV-F principle becomes the single most-tested idea on CCAR-F?
5. Why does reading the scenario setup carefully matter more on CCAR-F?
→ Then test yourself in [[10 Practice Exam]].
