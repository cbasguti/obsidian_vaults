---
tags: [ccar-f, cheatsheet, final-review]
---
# 13 Premium Cheat Sheet: CCAR-F (Architect Foundations) ⭐
Back: [[00 Home]] · Quick facts: [[08 Cheat Sheet]] · Scenarios: [[06 Exam Scenarios]] · Traps: [[07 Anti-Patterns & Distractors]]

> [!tip] How to use this note (≈ 60–75 min)
> 1. **§1–§3**: format, golden rules and question-stem signals → 15 min
> 2. **§4–§8**: the 5 domains (official numbering), in weight order: **D1 → D3/D4 → D2 → D5** → 35 min
> 3. **§9–§11**: scenarios, Claude Code file map, out of scope → 10 min
> 4. **§12–§15**: numbers to know cold, practice questions, eliminating distractors, checklist → 15 min
> Exam morning: only §2, §3 and §12.

> [!info] Source
> Built from the official **CCAR-F exam guide v1.1 (Nov 2026)**: its 30 task statements, 6 scenarios, sample-question explanations and out-of-scope list. Exam-guide terminology is used throughout (e.g. **Task** tool, two MCP scopes). Where the shipping product has moved on, the domain notes add a "⚠️ Product note"; **answer by the guide**.

---

## 1. The exam in 30 seconds
| Fact | Value |
|---|---|
| Code | **CCAR-F**: Claude Certified Architect – Foundations ("CCA-F" in the beta era) |
| Items | **60**: multiple-choice + multiple-response ("each item states how many to select") |
| Structure | **4 scenarios drawn at random from 6**; each scenario frames a set of questions |
| Time | **120 min** → ≈ **2 min per item** |
| Pass mark | **Scaled 720 / 1000**, criterion-referenced (not a fixed %) |
| Price · delivery | **$125** · Pearson VUE (OnVUE or test centre) |
| Validity | **12 months**; renewal via a free non-proctored assessment if done on time |

**Exam mindset:** Architect rewards **diagnosing the root cause and choosing the proportionate, reliable fix**: deterministic controls where compliance must hold, clear tool contracts, isolated and well-briefed subagents, structured errors and outputs, and context that keeps the facts that matter.

**Expected items per domain** (60 × weight):
| # | Domain | Weight | ≈ Items | Detail |
|---|---|---|---|---|
| D1 | Agentic Architecture & Orchestration | **27%** | **16** | [[01 Agentic Architecture & Orchestration]] |
| D2 | Tool Design & MCP Integration | 18% | **11** | [[02 Tool Design & MCP Integration]] |
| D3 | Claude Code Configuration & Workflows | **20%** | **12** | [[03 Claude Code Configuration & Workflows]] |
| D4 | Prompt Engineering & Structured Output | **20%** | **12** | [[04 Prompt Engineering & Structured Output]] |
| D5 | Context Management & Reliability | 15% | **9** | [[05 Context Management & Reliability]] |

> Every domain is ≥ 9 items, so no domain is "too small to study". And because you only see 4 of the 6 scenarios, your actual domain mix will vary a little from these numbers.

---

## 2. The 14 golden rules of Architect
1. **`stop_reason` drives the loop.** Continue on `"tool_use"` (run tools, append results), stop on `"end_turn"`. Never parse text for "done"; never use an iteration cap as the *primary* stop.
2. **Subagents start blank.** No inherited history, no shared memory: put complete findings + metadata in the prompt.
3. **Parallel = several Task calls in ONE response.** The coordinator's `allowedTools` must include `"Task"`.
4. **Hub-and-spoke.** All subagent traffic goes through the coordinator (observability, consistent errors, controlled flow).
5. **Must-hold rules live in code.** Programmatic prerequisites and hooks (`PostToolUse` to normalise, interception to block) beat prompts and few-shot, which have a non-zero failure rate.
6. **Tool descriptions are the selection mechanism.** Fix minimal or overlapping descriptions first; split generic tools; 4–5 tools per role, not 18.
7. **Errors carry structure.** `isError` + `errorCategory` (transient / validation / business / permission) + `isRetryable` + description. Empty result ≠ failure.
8. **Recover locally, propagate the rest.** Subagents retry transient errors; unresolved ones go up with what was attempted + partial results. Never swallow errors, never kill the whole workflow for one.
9. **Team config is committed; personal config isn't.** `CLAUDE.md`, `.claude/commands/`, `.claude/skills/`, `.claude/rules/`, `.mcp.json` (with `${ENV}` secrets) vs `~/.claude/...` and `~/.claude.json`.
10. **Plan before big changes.** Plan mode for multi-file or architectural work; direct execution for small, clear fixes; Explore subagent for verbose discovery.
11. **Explicit criteria + examples beat adjectives.** "Be conservative" does nothing; report/skip criteria and 2–4 few-shot examples do.
12. **Schema = syntax, not truth.** Use tool_use + JSON schema for structure; validate semantics yourself; nullable fields stop fabrication; retries can't recover absent data.
13. **Fresh eyes review.** Independent instance > self-review or extended thinking; per-file + cross-file passes > one big pass, bigger model or majority vote.
14. **Keep the facts, drop the noise.** Case-facts block outside summaries, trimmed tool output, key findings first, claim–source mappings and dates preserved, escalate on real triggers (explicit request, policy gap, no progress), not on sentiment.

---

## 3. Question-stem signal → likely answer
| If the stem says… | Think… |
|---|---|
| "must always", "guarantee", "compliance", "X% of cases skip the step" | **Programmatic prerequisite / hook**, not a stronger prompt |
| "best first step", "most proportionate" | Cheapest fix for the root cause: **descriptions, criteria, few-shot**, before classifiers or infrastructure |
| Agent picks the wrong tool; tools have one-line descriptions | **Expand / differentiate descriptions** (formats, examples, boundaries) |
| Two tools with similar names get confused | **Rename / split** into purpose-specific tools |
| Agent has 15–20 tools and selection is erratic | **Scope tools per role** (4–5) |
| Synthesis agent keeps calling back for simple fact checks | Scoped **`verify_fact`** tool; complex cases via coordinator |
| Report misses whole subtopics | **Coordinator decomposition too narrow** |
| Subagent output lacks context it needed | Coordinator must **pass it explicitly** in the prompt |
| Subagents ran one after another, slowly | **Multiple Task calls in one response** |
| Subagent timed out, coordinator got "search unavailable" | **Structured error context** (type, query, partial results, alternatives) |
| Tool results in mixed date/status formats | **`PostToolUse` hook** normalises |
| Refunds above a limit must never happen automatically | **Interception hook** blocks + escalates |
| Human agent can't act on the escalation | **Structured handoff summary** (ID, root cause, amount, recommendation) |
| Customer says "let me talk to a person" | **Escalate immediately**, no investigation first |
| Policy doesn't cover the request | **Escalate** (policy gap) |
| Several customers match | **Ask for more identifiers** |
| Long chat forgets amounts/dates | **Case-facts block** outside the summarised history |
| Tool returns huge records | **Trim** to the relevant fields |
| New teammate's Claude ignores a convention | Instruction is in **user-level** CLAUDE.md, so move it to the project |
| Convention for files scattered across dirs | **`.claude/rules/` + `paths:` glob** |
| Team command | **`.claude/commands/`** in the repo |
| Skill output clutters the chat | **`context: fork`** |
| Monolith → microservices / 45-file migration | **Plan mode** first |
| CI job hangs | **`claude -p`** |
| CI needs machine-readable findings | **`--output-format json --json-schema`** |
| Re-review re-reports old comments | Pass prior findings; report **only new/unaddressed** |
| Too many false positives in one category | **Explicit criteria**; temporarily **disable that category** |
| Output format inconsistent despite instructions | **2–4 few-shot examples** |
| Need guaranteed JSON structure | **Tool with JSON schema** + `tool_choice` |
| Document type unknown, several schemas | **`tool_choice: "any"`** |
| Must run one tool first | **Forced `tool_choice`** |
| Model invents values for missing fields | **Nullable/optional** fields, `"unclear"` enum |
| Retries never fix a missing field | Info **absent from source**, so stop retrying |
| Totals don't add up but JSON is valid | **Semantic validation** (`calculated_total` vs `stated_total`) |
| Overnight / weekly bulk job, cost matters | **Message Batches** |
| Blocking pre-merge check | **Synchronous** API |
| 97% accuracy overall, about to automate | **Segment by type/field + stratified sampling** |
| Sources disagree on a statistic | **Keep both with attribution**; coordinator reconciles |
| Answers drift / generic after a long exploration | **Scratchpad, subagents, `/compact`**, summarise per phase |
| Resume with old tool results | **Fresh session + structured summary** |

---

## 4. Domain 1: Agentic Architecture & Orchestration (27%) 🔥
Detail: [[01 Agentic Architecture & Orchestration]]

### 4.1 The agentic loop (1.1)
```text
send request → stop_reason?
  "tool_use"  → run the requested tools → append tool_result → send again
  "end_turn"  → done
```
- The model decides the next action from the tool results; this is *model-driven*, not a pre-set decision tree.
- ❌ Anti-patterns: parsing natural-language "I'm finished", iteration caps as the **primary** stop, "has text = complete".

### 4.2 Coordinator–subagent (1.2–1.3)
| Concept | Exam fact |
|---|---|
| Topology | **Hub-and-spoke**: coordinator routes everything |
| Context | **Isolated**: pass findings explicitly; no shared memory |
| Spawning | **Task** tool; coordinator `allowedTools` includes `"Task"` |
| Definitions | `AgentDefinition`: description, system prompt, tool restrictions |
| Parallelism | Multiple Task calls in **one** coordinator response |
| Coordinator prompt | Goals + quality criteria, not procedures |
| Selection | Pick subagents dynamically by query complexity, not always the full pipeline |
| Coverage | Partition scope (subtopic / source type); iterate: find gaps → re-delegate → re-synthesise |
| Root-cause trap | Missing subtopics = **narrow decomposition**, not a weak search agent |

Pass findings in a **structured format** that separates content from metadata (URL, document, page) so attribution survives.

### 4.3 Enforcement & handoff (1.4–1.5)
| Need | Use |
|---|---|
| Ordering must hold (verify → refund) | **Programmatic prerequisite** blocks downstream tool |
| Block a policy violation (refund > $500) | **Interception hook** on the outgoing call → escalate |
| Normalise heterogeneous tool output | **`PostToolUse` hook** |
| Mid-process escalation | **Structured handoff**: customer ID, root cause, amount, recommended action |
| Multi-concern request | Split into items → investigate in parallel with shared context → one resolution |

> Hooks = **deterministic**. Prompts / few-shot = **probabilistic**. "12% of cases skip verification" → code, not a better prompt.

### 4.4 Decomposition (1.6)
| Task shape | Strategy |
|---|---|
| Predictable, multi-aspect (code review checklist) | **Prompt chaining**: fixed sequence |
| Open-ended ("add tests to a legacy codebase") | **Dynamic**: map → prioritise → adapt as you discover |
| Many files | Per-file passes + a **cross-file integration** pass |

### 4.5 Sessions (1.7)
| Situation | Do |
|---|---|
| Continue a named investigation | `--resume <session-name>` |
| Compare two approaches from the same baseline | `fork_session` |
| Prior context mostly valid, some files changed | Resume and **name the changed files** |
| Tool results stale | **New session + structured summary** |

⚠️ **Traps:** stronger prompt for compliance · few-shot for compliance · step-by-step coordinator prompts · parallel calls across turns · blaming downstream agents · resuming on stale data.

---

## 5. Domain 2: Tool Design & MCP Integration (18%)
Detail: [[02 Tool Design & MCP Integration]]

### 5.1 Tool interfaces (2.1)
- The **description is the primary selection mechanism**. Include purpose, input formats, example queries, edge cases, boundaries, and *when to use this vs that*.
- Overlap → misrouting: rename (`analyze_content` → `extract_web_results`) or split (`analyze_document` → `extract_data_points` / `summarize_content` / `verify_claim_against_source`).
- Audit the system prompt for **keyword instructions** that override good descriptions.

### 5.2 Structured errors (2.2)
```json
{ "isError": true,
  "errorCategory": "transient",
  "isRetryable": true,
  "message": "Order service timed out after 10s; safe to retry." }
```
| Category | Example | Retry? |
|---|---|---|
| Transient | timeout, service down | Yes (locally) |
| Validation | bad input format | Fix the input |
| Business | policy violation | **No**: explain to the customer |
| Permission | not allowed | No: escalate / different path |
- **Valid empty result** (query worked, no matches) ≠ access failure.

### 5.3 Tool distribution & `tool_choice` (2.3)
| `tool_choice` | Behaviour | Use when |
|---|---|---|
| `"auto"` | May answer in text | Default conversation |
| `"any"` | Must call *some* tool | Guarantee structured output; unknown doc type |
| `{"type":"tool","name":"X"}` | Must call X | Force order (e.g. `extract_metadata` first) |
- 4–5 role-scoped tools > 18. Replace generic tools with constrained ones (`fetch_url` → `load_document` with URL validation).

### 5.4 MCP in Claude Code (2.4)
| | Project scope | User scope |
|---|---|---|
| File | **`.mcp.json`** (repo, committed) | **`~/.claude.json`** |
| For | Shared team tooling | Personal / experimental |
| Secrets | `${GITHUB_TOKEN}` env expansion | — |
- All configured servers' tools are discovered at connection and **available simultaneously**.
- **Resources** = content catalogs (schemas, doc trees, issue summaries) → fewer exploratory calls.
- Prefer **community servers** (Jira, GitHub); custom only for team-specific workflows.
- Agent ignores your MCP tool for built-in Grep → **enrich the MCP description**.

### 5.5 Built-in tools (2.5)
| Tool | Does | Example |
|---|---|---|
| **Grep** | Search file **contents** | callers of `processRefund`, an error string |
| **Glob** | Match file **paths** | `**/*.test.tsx` |
| **Read / Write** | Whole files | — |
| **Edit** | Targeted change by **unique** match | fails if not unique → Read + Write |
| **Bash** | Run commands | tests, builds |
- Explore **incrementally**: Grep entry points → Read along imports. Wrapper modules: list exports, then search each.

⚠️ **Traps:** routing classifier before fixing descriptions · merging tools as a "first step" · giving synthesis every search tool · "Operation failed" · retrying business errors · secrets in `.mcp.json` · team servers in `~/.claude.json` · custom server for a standard integration.

---

## 6. Domain 3: Claude Code Configuration & Workflows (20%) 🔥
Detail: [[03 Claude Code Configuration & Workflows]]

### 6.1 CLAUDE.md hierarchy (3.1)
| Level | Path | Shared via git? |
|---|---|---|
| User | `~/.claude/CLAUDE.md` | **No** |
| Project | `CLAUDE.md` or `.claude/CLAUDE.md` | Yes |
| Directory | `sub/dir/CLAUDE.md` | Yes |
- Modular: `@import path/to/standards.md` · topic files in `.claude/rules/` · `/memory` shows what's loaded.

### 6.2 Commands, skills, rules (3.2–3.3)
| Mechanism | Location | Loaded | Use for |
|---|---|---|---|
| CLAUDE.md | see above | **Always** | Universal standards |
| Slash command | `.claude/commands/` (team) · `~/.claude/commands/` (personal) | On invocation | Repeatable prompts |
| Skill | `.claude/skills/<name>/SKILL.md` · personal in `~/.claude/skills/` | **On demand** | Task-specific capability |
| Path rule | `.claude/rules/*.md` + `paths:` glob | When editing matching files | Cross-directory conventions |

SKILL.md frontmatter: **`context: fork`** (isolated sub-agent, keeps main chat clean) · **`allowed-tools`** (restrict, e.g. no destructive tools) · **`argument-hint`** (prompt for params).
```markdown
---
paths: ["**/*.test.tsx"]
---
Use React Testing Library; no snapshot tests; fixtures from tests/fixtures/.
```

### 6.3 Plan mode vs direct (3.4)
| Plan mode | Direct execution |
|---|---|
| Multi-file, architectural, several valid approaches, migrations (45+ files) | Single-file fix with clear stack trace, add one validation check |
- **Explore subagent** isolates verbose discovery → summary back. Typical flow: plan → then execute directly.

### 6.4 Iterative refinement (3.5)
- Inconsistent interpretation → **2–3 concrete I/O examples**.
- **Test-driven**: write tests (behaviour, edge cases, performance) → share failures.
- **Interview pattern**: Claude asks questions first in unfamiliar domains.
- Interacting problems → one message · independent → sequentially.

### 6.5 CI/CD (3.6)
```bash
claude -p "Review this PR against CLAUDE.md criteria" \
  --output-format json --json-schema review-schema.json
```
- `-p` / `--print` = non-interactive (no hang). JSON + schema → inline PR comments.
- **Independent instance** reviews generated code (not the generating session).
- Re-review: include prior findings → report **only new / unaddressed**.
- Give existing tests so new ones aren't duplicates; put test standards and fixtures in CLAUDE.md.

⚠️ **Traps:** `.claude/config.json`, `CLAUDE_HEADLESS`, `--batch` (all fake) · `< /dev/null` (workaround, not the answer) · team rule in user CLAUDE.md · skills for always-on conventions · directory CLAUDE.md for scattered tests · direct execution for architecture.

---

## 7. Domain 4: Prompt Engineering & Structured Output (20%) 🔥
Detail: [[04 Prompt Engineering & Structured Output]]

### 7.1 Precision (4.1)
- "Flag comments only when claimed behaviour contradicts the code" ✅ vs "check comments are accurate" ❌.
- "Be conservative" / "only high confidence" **don't** improve precision.
- Define report vs skip (bugs, security vs style, local patterns); severity levels with code examples.
- High false-positive category → **temporarily disable** it while fixing the prompt (it erodes trust in the rest).

### 7.2 Few-shot (4.2)
- **2–4 targeted examples** showing *why* this action beats plausible alternatives.
- Best for: consistent format, ambiguous cases, generalisation, reducing extraction hallucination, fixing empty required fields, varied document structures.

### 7.3 Structured output (4.3)
```python
tools = [{"name": "record_invoice",
  "description": "Record fields extracted from one invoice.",
  "input_schema": {"type": "object",
    "properties": {
      "invoice_number": {"type": "string"},
      "due_date": {"type": ["string", "null"]},          # nullable → no fabrication
      "category": {"type": "string", "enum": ["goods", "services", "unclear", "other"]},
      "category_detail": {"type": ["string", "null"]},
      "stated_total": {"type": "number"},
      "calculated_total": {"type": "number"},
      "conflict_detected": {"type": "boolean"}},
    "required": ["invoice_number", "stated_total", "calculated_total", "conflict_detected"]}}]
resp = client.messages.create(model="claude-sonnet-5-5", max_tokens=1024, tools=tools,  # ⚠️ check current IDs
    tool_choice={"type": "tool", "name": "record_invoice"}, messages=[...])
```
- Strict schema removes **syntax** errors, **not semantic** ones.

### 7.4 Validation & retry (4.4)
| Error | Retry helps? |
|---|---|
| Wrong format / structure / enum | **Yes**: resend doc + failed output + specific errors |
| Info not in the document (lives in an external doc) | **No**: futile |
| Totals inconsistent | Flag via `calculated_total` vs `stated_total`, `conflict_detected` |
- Track a `detected_pattern` field to analyse dismissed findings.

### 7.5 Batch processing (4.5)
| Message Batches API | |
|---|---|
| Cost | **~50% cheaper** |
| Latency | **Up to 24 h, no SLA** |
| Tool use | **No multi-turn tool calling** inside a request |
| Matching | `custom_id` (not order) |
| Failures | Resubmit **only failed** IDs (e.g. chunk oversized docs) |
| Fits | Overnight reports, weekly audits, nightly test generation |
| Doesn't fit | Blocking pre-merge checks |
- SLA math: 30 h guarantee with 24 h processing → submit every **4 h**. Test the prompt on a sample first.

### 7.6 Review architectures (4.6)
| Approach | Verdict |
|---|---|
| Same session reviews itself | ❌ retains its reasoning → blind spots |
| Extended thinking instead of a reviewer | ❌ still self-review |
| Independent instance | ✅ |
| Per-file + cross-file / data-flow pass | ✅ avoids attention dilution |
| 3 runs, majority vote | ❌ suppresses real but intermittent findings |
| Per-finding confidence | ✅ for routing to humans |

⚠️ **Traps:** vague confidence filters · temperature/"be careful" fixes · required fields for optional data · retrying absent info · batch for blocking work · consensus voting.

---

## 8. Domain 5: Context Management & Reliability (15%)
Detail: [[05 Context Management & Reliability]]

### 8.1 Long conversations (5.1)
- Progressive summarisation blurs **numbers, %, dates, customer expectations** → keep a **case-facts block** outside the summary.
- **Lost in the middle**: put key findings **first**, with headers.
- Trim tool output (40+ fields → the 5 that matter). Send the complete history every request.
- Upstream agents return structured facts, citations and scores, not verbose reasoning.

### 8.2 Escalation (5.2)
| ✅ Escalate on | ❌ Not reliable |
|---|---|
| Explicit request for a human (immediately) | Negative sentiment |
| Policy exception / gap (competitor price match) | Model's self-reported confidence |
| No progress possible | "It seems complex" |
- Frustrated but solvable → acknowledge, offer to resolve; escalate if they repeat the request.
- Multiple customer matches → **ask for more identifiers**.
- Calibrate with **explicit criteria + few-shot** in the system prompt.

### 8.3 Error propagation (5.3)
- Structured context: failure type, attempted query, partial results, alternatives.
- ❌ empty-as-success · ❌ terminate everything on one failure · ❌ generic "unavailable".
- Synthesis adds **coverage annotations** (supported vs gaps).

### 8.4 Large codebase exploration (5.4)
| Symptom / need | Tool |
|---|---|
| Answers become generic, inconsistent | Context degradation, so delegate and summarise |
| Keep findings across boundaries | **Scratchpad files** |
| Verbose sub-questions | **Subagents** ("find all test files") |
| Context full after discovery | **`/compact`** |
| Crash recovery | State exported → coordinator loads a **manifest** |

### 8.5 Human review & calibration (5.5)
- 97% aggregate can hide weak doc types or fields → **segment** by type and field.
- **Stratified random sampling** of high-confidence items.
- Calibrate field confidence on **labelled validation sets**; route low-confidence or contradictory items to humans first.

### 8.6 Provenance (5.6)
- Keep **claim → source** mappings (URL, document, excerpt) through every hop.
- Conflicting credible stats → **both, attributed**; coordinator reconciles.
- Require **dates** (temporal ≠ contradiction). Separate established vs contested findings.
- Render by type: financial = table · news = prose · technical = list.

⚠️ **Traps:** sentiment escalation · confidence-score escalation · investigating before honouring "human please" · picking one stat · trusting aggregate accuracy.

---

## 9. The 6 scenarios at a glance
Detail: [[06 Exam Scenarios]]

| # | Scenario | Domains | Top things they ask |
|---|---|---|---|
| 1 | Customer Support Resolution Agent (`get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`; 80%+ FCR) | D1 D2 D5 | Verify-before-refund gate · $500 hook · description fixes · escalation criteria · handoff summary · case facts · multiple matches |
| 2 | Code Generation with Claude Code | D3 D5 | Command location · plan mode · `.claude/rules/` globs · Explore subagent · `/memory` · `/compact` |
| 3 | Multi-Agent Research System | D1 D2 D5 | Narrow decomposition · parallel Task calls · structured errors · scoped `verify_fact` · provenance · conflicts |
| 4 | Developer Productivity with Claude | D2 D3 D1 | Grep vs Glob · Edit fallback · incremental exploration · MCP vs built-ins · community servers · scratchpads |
| 5 | Claude Code for Continuous Integration | D3 D4 | `-p` · JSON + schema · batch vs sync · independent reviewer · multi-pass · explicit criteria · no re-flagging |
| 6 | Structured Data Extraction | D4 D5 | tool_use + schema · `any` vs forced · nullable fields · retry limits · `custom_id` · stratified sampling |

---

## 10. Out of scope: options that pivot here are usually wrong
Fine-tuning · API auth, billing, accounts · hosting/deploying MCP servers · model internals, training, Constitutional AI, RLHF · **embeddings & vector DBs** · **computer use** · **vision** · **streaming/SSE** · rate limits, quotas, pricing math · OAuth, key rotation · cloud-provider configs · benchmarks · **prompt caching details** · tokenisation.

---

## 11. Claude Code file map
```text
~/.claude/CLAUDE.md            user memory (NOT shared)
~/.claude/commands/            personal slash commands
~/.claude/skills/<n>/SKILL.md  personal skills (use a different name)
~/.claude.json                 user-scope MCP servers

repo/
├── CLAUDE.md  (or .claude/CLAUDE.md)   project memory, always loaded, @import ok
├── .mcp.json                           project MCP servers, ${ENV} expansion
├── .claude/
│   ├── commands/review.md              team slash command  → /review
│   ├── skills/analyze/SKILL.md         team skill (context: fork, allowed-tools, argument-hint)
│   └── rules/testing.md                paths: ["**/*.test.tsx"]  → conditional
└── packages/api/CLAUDE.md              directory-level memory
```
❌ Doesn't exist: `.claude/config.json` · `CLAUDE_HEADLESS` · `--batch`.

---

## 12. Numbers & syntax to know cold
| Topic | Value |
|---|---|
| Exam | **60** items · **120** min · **720** scaled · **4 of 6** scenarios · **$125** · valid **12 months** |
| Weights | D1 **27** · D2 **18** · D3 **20** · D4 **20** · D5 **15** |
| Loop | continue `"tool_use"` · stop `"end_turn"` |
| Spawning | **Task** tool · `allowedTools: [..., "Task"]` · `AgentDefinition` |
| `tool_choice` | `"auto"` · `"any"` · `{"type":"tool","name":"X"}` |
| MCP error | `isError` · `errorCategory` (transient/validation/business/permission) · `isRetryable` |
| MCP scopes | `.mcp.json` (project) · `~/.claude.json` (user) · `${VAR}` expansion |
| Hooks | `PostToolUse` = normalise results · interception = block outgoing call |
| Sessions | `--resume <name>` · `fork_session` |
| CLI / CI | `-p` / `--print` · `--output-format json` · `--json-schema` |
| Commands | `/memory` (loaded files) · `/compact` (shrink context) |
| SKILL.md | `context: fork` · `allowed-tools` · `argument-hint` |
| Rules | `.claude/rules/*.md` + `paths:` globs |
| Batch | **−50%** · **≤ 24 h** · no SLA · no multi-turn tools · `custom_id` · 24 + 4 = **30 h** SLA |
| Tools per agent | **4–5**, not **18** |
| Examples | **2–3** I/O examples (refinement) · **2–4** few-shot (prompting) |
| Scenario numbers | refund hook **$500** · FCR target **80%+** · **45+** files → plan mode · **14**-file PR → multi-pass · **40+** fields → trim · **97%** aggregate → segment |

More rapid-fire traps: [[08 Cheat Sheet]] · flashcards: [[09 Flashcards]].

---

## 13. Original practice questions
> ⚠️ Original practice questions written for this vault, **not** real exam questions. Answers are collapsed. Full mock exam: [[10 Practice Exam]] · answer key: [[11 Exam Answers]].

**1. (D1 · Scenario 3)** The research coordinator's prompt lists 12 numbered steps for each subagent ("1. search Google Scholar, 2. open the top 3 results, 3. …"). Subagents follow them rigidly and miss strong sources that don't fit the script. What should you change?
- A) Add more steps to cover the missed source types
- B) Rewrite the coordinator's prompts to state the research goal and quality criteria (coverage, source credibility, recency), letting subagents choose how to search
- C) Give every subagent access to all search tools so they can't miss anything
- D) Raise the subagents' iteration cap so they can complete more steps

> [!success]- Answer
> **B.** The guide favours goals plus quality criteria over step-by-step procedures, so subagents can adapt. A makes the script longer and more brittle; C over-provisions tools; D doesn't fix the rigid procedure.

**2. (D2 · Scenario 4)** The developer-productivity agent has a custom MCP tool `search_codebase` that understands your monorepo's module aliases, but the agent keeps using built-in Grep and misses aliased imports. What should you do first?
- A) Remove Grep from the agent's tools
- B) Expand the `search_codebase` description: what it resolves (aliases), input formats, example queries, and when to prefer it over Grep
- C) Add a system-prompt rule "never use Grep"
- D) Rewrite the MCP server so it is exposed as a built-in tool

> [!success]- Answer
> **B.** Descriptions are the selection mechanism, so enriching them is the proportionate first step. A and C are blunt and remove a useful tool for content search. D isn't possible or needed.

**3. (D3 · Scenario 2)** A developer asks Claude Code to "add a caching layer to the pricing service". Nobody on the team has built caching here before, and the first two implementations missed invalidation on price updates and behaviour when the cache is down. What is the most effective way to start the next attempt?
- A) Write a much longer initial prompt that lists every requirement the developer can think of
- B) Use the interview pattern: ask Claude to question the developer first about invalidation, failure modes and consistency needs, then implement
- C) Switch to direct execution and fix issues as code review finds them
- D) Ask Claude to be more careful and consider edge cases

> [!success]- Answer
> **B.** In an unfamiliar domain, the interview pattern surfaces considerations the developer didn't anticipate. A only covers what the developer already knows; C invites rework; D is vague guidance.

**4. (D3 · Scenario 5)** Your nightly CI job runs `claude "review the diff and write findings to review.json"` and keeps timing out with no output. What is the fix?
- A) Set `CLAUDE_HEADLESS=true` in the CI environment
- B) Run `claude -p "..." --output-format json --json-schema schema.json`
- C) Pipe `/dev/null` into stdin
- D) Add `--batch` so the job runs asynchronously

> [!success]- Answer
> **B.** `-p` runs non-interactively, and JSON + schema gives parseable output. A and D are fake; C is a workaround that doesn't give structured output.

**5. (D2 · Scenario 1) Choose 2.** Every failure from the `lookup_order` MCP tool returns `{"isError": true, "message": "Operation failed"}`. The agent retries refund-policy rejections and tells customers "no orders found" when the order service is down. Which two changes fix this?
- A) Return `errorCategory` and `isRetryable` with a clear description, e.g. a business-rule rejection as non-retryable with a customer-friendly reason
- B) Return a successful empty list when the service is unavailable, so the agent can continue
- C) Distinguish a valid empty result (query succeeded, no orders) from an access failure (service unreachable, retryable)
- D) Add a system-prompt instruction: "never retry refund errors"
- E) Wrap the tool so it retries every error five times before returning

> [!success]- Answer
> **A, C.** Structured error metadata lets the agent decide whether to retry, and separating empty results from access failures stops false "no orders" answers. B is the empty-as-success anti-pattern; D is a prompt patch; E retries non-retryable business errors.

**6. (D1 · Scenario 3)** A research coordinator asked to report on "the impact of AI on healthcare" spawns subagents for "AI diagnostic imaging" and "AI drug discovery" only. The final report is well-cited but omits administration, patient monitoring and regulation. What is the most likely root cause?
- A) The web-search subagent's queries were too narrow
- B) The synthesis agent dropped findings because of context limits
- C) The coordinator decomposed the topic too narrowly
- D) The document-analysis agent filtered out non-clinical sources

> [!success]- Answer
> **C.** Each subagent did its assigned work well; the gap comes from the assignment itself. A, B and D blame downstream components for an upstream problem.

**7. (D5 · Scenario 1)** Midway through a long chat, the support agent tells a customer their refund will be "around $80". Early in the conversation the customer was promised exactly $127.40 by date X. History is summarised every 20 turns. Best fix?
- A) Increase the summarisation interval to every 40 turns
- B) Keep a persistent "case facts" block (amounts, dates, promises) in every prompt, outside the summarised history
- C) Switch to a model with a larger context window
- D) Ask the customer to restate key details every 20 turns

> [!success]- Answer
> **B.** Progressive summarisation blurs exact numbers and commitments. A delays the problem, C is the "bigger window" distractor, and D shifts the burden to the customer.

**8. (D4 · Scenario 5)** The CI review bot posts many "potential null dereference" findings that developers mark as false positives, and they are starting to ignore all bot comments. What is the best immediate approach?
- A) Add "only report findings you are highly confident about" to the prompt
- B) Temporarily disable the null-dereference category while you rewrite its criteria with concrete report/skip examples
- C) Run the review three times and post only findings that appear in at least two runs
- D) Ask developers to reply to each false positive so the bot learns

> [!success]- Answer
> **B.** False positives erode trust in accurate findings. Disable the noisy category and fix it with explicit criteria. A is a vague confidence filter; C is consensus voting, which suppresses real findings; D shifts the burden to humans.

> **Pattern:** the right answer **fixes the stated root cause with the most reliable, proportionate mechanism**. Distractors add hope (prompt wording, "be confident"), add size (bigger model, more infrastructure), blame the wrong component, or invent features.

---

## 14. How to eliminate distractors in Architect
> [!example] Eliminate first the option that…
> - **Relies on a prompt where compliance must be guaranteed**: "emphasise in the system prompt", "add few-shot", when a hook or gate is needed.
> - **Over-engineers the first step**: trained classifier, routing layer, new service, before fixing descriptions or criteria.
> - **Uses a proxy signal**: sentiment, self-reported confidence, aggregate accuracy.
> - **Throws capacity at an attention problem**: bigger model, bigger context window.
> - **Blames the wrong component**: downstream agents for an upstream decomposition gap.
> - **Over-provisions**: all tools to every agent, 18 tools, synthesis with web search.
> - **Uses consensus or self-review**: majority voting, same-session review, extended thinking as a reviewer.
> - **Shifts the burden to humans**: "require smaller PRs", "ask the customer to repeat".
> - **Invents features**: `CLAUDE_HEADLESS`, `--batch`, `.claude/config.json`.
> - **Pivots out of scope**: fine-tuning, embeddings, caching tweaks, streaming.
>
> **Keyword map:** *guarantee* → hook/gate · *first step* → descriptions/criteria · *team* → committed project file · *scattered files* → rules glob · *hangs in CI* → `-p` · *overnight* → Batch · *blocking* → sync · *missing subtopics* → decomposition.

**Multiple-response items:** select exactly the number asked; judge each option on its own as true or false *for this scenario*.
**Time:** ≈ 2 min per item. Read the scenario setup once, carefully: its tool names and targets come back. Flag and move on after ~3 min.

---

## 15. Final checklist
**The night before**
- [ ] Read §2 (golden rules) and §3 (signals) twice
- [ ] Redid §13 without opening the answers
- [ ] Clear on: loop + Task tool (§4), error structure + `tool_choice` + MCP scopes (§5), file map (§11), Batch facts (§7.5), escalation table (§8.2)
- [ ] Skimmed [[07 Anti-Patterns & Distractors]] and [[08 Cheat Sheet]]
- [ ] Checked the Pearson VUE appointment, ID name match, and room/desk rules (no phone, watch or smart glasses)
- [ ] Sleep 7–8 h 😴 (no new material)

**Exam morning**
- [ ] Only §2, §3 and §12
- [ ] Ready 30 min early (OnVUE check-in)
- [ ] Mantra: **root cause first · proportionate fix · guarantee in code · descriptions select tools · subagents start blank · structure errors and outputs · independent review · keep the facts**
