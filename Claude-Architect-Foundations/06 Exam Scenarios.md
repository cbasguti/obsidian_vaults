---
tags: [ccar-f, scenarios]
---
# 06 Exam Scenarios — Playbook
Back: [[00 Home]] · Traps: [[07 Anti-Patterns & Distractors]] · Cheat sheet: [[08 Cheat Sheet]]

## How scenarios work
- The exam has **60 items in 120 minutes**. **4 scenarios are drawn at random from a bank of 6.** Each scenario frames a set of questions.
- You can't predict which 4 you'll get, so **know all 6**. The 12 official sample questions cover scenarios 1, 2, 3 and 5 only. Scenarios 4 and 6 have no official samples, so practice them yourself.
- **Read the scenario setup carefully.** Its details come back in the questions:
  - tool names (`get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`)
  - targets (**80%+ first-contact resolution**, "minimize false positives")
  - constraints ($500 refund limit, overnight vs pre-merge)
- Questions ask for the **"most effective"** fix, the **"most likely root cause"** or the **"best first step."** Several options will be plausible. Pick the **most reliable, proportionate fix for the stated root cause**.
- Items cross domains: a "prompt" question may really be a tool-design or enforcement question. Map each stem to a task statement before answering.

---

## 1. Customer Support Resolution Agent
> [!info] Setup
> An Agent SDK agent handles **high-ambiguity returns, billing disputes and account issues**. MCP tools: **`get_customer`**, **`lookup_order`**, **`process_refund`**, **`escalate_to_human`**. Target: **80%+ first-contact resolution (FCR)** while knowing when to escalate.

**Primary domains:** [[01 Agentic Architecture & Orchestration]] · [[02 Tool Design & MCP Integration]] · [[05 Context Management & Reliability]]

**What they ask**
- How to guarantee identity verification before a refund (programmatic prerequisite / hook)
- How to block refunds above **$500** and redirect to a human (interception hook)
- Why the agent calls the wrong tool (minimal or overlapping descriptions)
- How to calibrate escalation (explicit criteria + few-shot)
- What a handoff to a human must contain (structured summary)
- How to keep amounts and dates alive in long chats (case-facts block)
- What to do with multiple customer matches (ask for more identifiers)

| Stem signal | → Answer |
|---|---|
| "In 12% of cases the agent skips verification before `process_refund`" | **Programmatic prerequisite**: block `process_refund` until `get_customer` returns a verified ID |
| "Refunds over $500 must never be auto-processed" | **Hook that intercepts the outgoing tool call** → redirect to `escalate_to_human` |
| "Agent calls `lookup_order` when it should call `get_customer`" | **Expand tool descriptions** (inputs, examples, boundaries) as the first step |
| "FCR is 55% vs the 80% target; easy cases escalated, hard ones attempted" | **Explicit escalation criteria + few-shot** in the system prompt |
| "Customer says 'let me talk to a real person'" | **Escalate immediately**, without investigating first |
| "Agent forgets the refund amount the customer stated 30 turns ago" | **Case-facts block** outside the summarized history |
| "Human agents complain they have to re-ask everything" | **Structured handoff**: customer ID, root cause, refund amount, recommended action |
| "Search returns 3 customers named Maria Lopez" | **Ask for an additional identifier**; never pick heuristically |

**Traps specific to this scenario**
- ❌ "Strengthen the system prompt" / "add few-shot" for verification ordering → still probabilistic.
- ❌ Sentiment analysis or self-reported confidence as escalation triggers.
- ❌ Training an ML classifier for escalation before trying explicit criteria.
- ❌ Merging tools or adding a keyword routing layer as the *first* step for misrouting.
- ❌ Escalating everything "complex" (kills FCR) or never escalating policy gaps (competitor price-match).

```mermaid
flowchart LR
    U[Customer] --> A["Support agent - Agent SDK"]
    A --> GC[get_customer]
    A --> LO[lookup_order]
    A --> HK{"Hook: verified ID? amount under 500?"}
    HK -->|Pass| PR[process_refund]
    HK -->|Block| EH[escalate_to_human]
    A -->|"Explicit request / policy gap"| EH
    EH --> HS["Structured handoff summary"]
```

---

## 2. Code Generation with Claude Code
> [!info] Setup
> A team uses **Claude Code** for code generation, refactoring, debugging and documentation. They rely on **custom slash commands**, **CLAUDE.md** configuration, and choosing between **plan mode and direct execution**.

**Primary domains:** [[03 Claude Code Configuration & Workflows]] · [[05 Context Management & Reliability]]

**What they ask**
- Where a team-shared slash command lives
- Plan mode vs direct execution for a given change
- How to apply conventions to test files scattered across the repo
- Why a new teammate doesn't get the same behavior (CLAUDE.md hierarchy)
- How to manage context in long sessions (Explore subagent, `/compact`, `/memory`)

| Stem signal | → Answer |
|---|---|
| "Command every teammate should have" | **`.claude/commands/`** committed to the repo |
| "Monolith → microservices" / "migrate a library across 45+ files" | **Plan mode first**, then direct execution |
| "Add one date-validation check in one function" / "bug with a clear stack trace" | **Direct execution** |
| "Conventions for `*.test.tsx` files across many directories" | **`.claude/rules/` file with `paths:` glob** |
| "New teammate doesn't get the team's instructions" | Instructions live in **user-level `~/.claude/CLAUDE.md`** → move them to the project CLAUDE.md |
| "Which memory files are loaded? Behavior inconsistent" | **`/memory`** |
| "Context fills up during verbose discovery" | **Explore subagent** and/or **`/compact`** |
| "Prose instructions interpreted inconsistently" | **2–3 concrete I/O examples** |

**Traps specific to this scenario**
- ❌ `~/.claude/commands/` for team commands (personal only).
- ❌ `.claude/config.json` (doesn't exist).
- ❌ Direct execution "and let the architecture emerge", or switching to plan mode only when trouble appears.
- ❌ Per-directory CLAUDE.md files for conventions that cut across directories; skills for always-on conventions (skills need invoking).
- ❌ One giant monolithic CLAUDE.md instead of `@import` / `.claude/rules/`.

```mermaid
flowchart TD
    R[Repo] --> CM["CLAUDE.md - project, always loaded"]
    R --> RU[".claude/rules/*.md - paths: globs"]
    R --> CO[".claude/commands/ - team commands"]
    R --> SK[".claude/skills/NAME/SKILL.md"]
    U["~/.claude/ - personal only"] -.-> CM
    T{"Change size?"} -->|"Multi-file / architectural"| PM["Plan mode"]
    T -->|"Single, well-scoped"| DE["Direct execution"]
```

---

## 3. Multi-Agent Research System
> [!info] Setup
> A **coordinator** agent delegates to subagents for **web search, document analysis, synthesis and report generation**. The system produces **cited reports**.

**Primary domains:** [[01 Agentic Architecture & Orchestration]] · [[02 Tool Design & MCP Integration]] · [[05 Context Management & Reliability]]

**What they ask**
- Root cause of incomplete reports (coordinator decomposition)
- How subagents get context (explicitly in the prompt; Task tool)
- How to run subagents in parallel
- What a failing subagent returns
- Tool scoping for the synthesis agent
- Preserving citations; handling conflicting statistics

| Stem signal | → Answer |
|---|---|
| "Report on 'AI in healthcare' covers only diagnostics; logs show subagents did their tasks well" | **Coordinator decomposition too narrow** |
| "Synthesis agent doesn't know what search found" | **Pass complete prior findings in the subagent prompt**: no inherited context |
| "Speed up independent searches" | **Multiple Task tool calls in a single coordinator response** |
| "Web search subagent times out" | **Structured error** (failure type, attempted query, partial results, alternatives) to the coordinator |
| "Synthesis needs quick fact-checks; 85% are simple" | **Scoped `verify_fact` tool** for synthesis; complex cases still go via the coordinator |
| "Citations lost in the final report" | **Structured claim-source mappings** (URL, doc name, excerpt, date) preserved through synthesis |
| "Two credible sources give different numbers" | **Report both with attribution + dates**; mark as contested |
| "Coordinator prompt lists 12 procedural steps; subagents can't adapt" | **State goals + quality criteria** instead |

**Traps specific to this scenario**
- ❌ Blaming the search or synthesis agent when they did exactly what they were assigned.
- ❌ Giving the synthesis agent every search tool (over-provisioning).
- ❌ Returning "search unavailable", or an empty result marked as success.
- ❌ Killing the whole workflow on one subagent failure.
- ❌ Spawning parallel subagents across separate turns.
- ❌ Assuming subagents share memory with the coordinator.

```mermaid
flowchart TD
    C["Coordinator - allowedTools includes Task"] -->|"Task x N in ONE response"| W[Web search]
    C --> D[Document analysis]
    W -->|"Findings + metadata or structured error"| C
    D -->|"Claim-source mappings"| C
    C -->|"Complete findings in prompt"| S["Synthesis - scoped verify_fact"]
    S -->|"Report + coverage annotations"| C
    C --> R[Report generation]
```

---

## 4. Developer Productivity with Claude
> [!info] Setup
> An **Agent SDK** tool helps developers **explore unfamiliar or legacy codebases**, generate boilerplate and automate tasks, using the **built-in tools (Read, Write, Edit, Bash, Grep, Glob)** plus **MCP servers**.

**Primary domains:** [[02 Tool Design & MCP Integration]] · [[03 Claude Code Configuration & Workflows]] · [[01 Agentic Architecture & Orchestration]]

**What they ask**
- Grep vs Glob; what to do when Edit fails
- How to explore incrementally instead of reading everything
- Why the agent prefers Grep over a better MCP tool
- Community vs custom MCP servers; project vs user scope; secrets
- Persisting findings across long explorations

| Stem signal | → Answer |
|---|---|
| "Find every caller of `processPayment`" / "find an error string" | **Grep** (searches file contents) |
| "Find all `**/*.test.tsx` files" | **Glob** (matches paths) |
| "Edit fails: anchor text not unique" | Fall back to **Read + Write** |
| "Agent reads 200 files upfront and runs out of context" | **Incremental**: Grep for entry points → Read to follow imports |
| "Agent uses Grep instead of the richer MCP code-search tool" | **Enrich the MCP tool's description** |
| "Need Jira integration" | **Existing community MCP server**; custom only for team-specific workflows |
| "Share the MCP server with the team without committing the token" | **`.mcp.json`** with **`${GITHUB_TOKEN}`** env expansion |
| "Agent makes many exploratory calls to learn the DB schema" | Expose the schema as an **MCP resource** |

**Traps specific to this scenario**
- ❌ Glob to search file contents / Grep to match filenames.
- ❌ Building a custom MCP server for a standard integration.
- ❌ Hard-coding secrets in `.mcp.json`; putting team servers in `~/.claude.json`.
- ❌ Reading the whole codebase upfront "for full context".
- ❌ Giving the agent 18 tools "just in case" (4–5 is the healthy range per agent).

```mermaid
flowchart LR
    Dv[Developer] --> AG["Agent SDK tool"]
    AG --> BI["Built-ins: Grep, Glob, Read, Edit, Write, Bash"]
    AG --> MC[".mcp.json servers - env-expanded secrets"]
    MC --> TL["Tools = actions"]
    MC --> RS["Resources = catalogs, schemas"]
    AG --> SP["Scratchpad file - persisted findings"]
```

---

## 5. Claude Code for Continuous Integration
> [!info] Setup
> Claude Code runs in **CI/CD** for **automated code reviews, test generation and PR feedback**. Prompts must produce **actionable** feedback and **minimize false positives**.

**Primary domains:** [[03 Claude Code Configuration & Workflows]] · [[04 Prompt Engineering & Structured Output]]

**What they ask**
- How to run Claude Code non-interactively
- How to get structured output for inline PR comments
- Batch vs synchronous for different jobs
- Large-PR review architecture
- Independent reviewer vs self-review
- Explicit criteria to cut false positives
- Re-review without re-flagging old issues

| Stem signal | → Answer |
|---|---|
| "CI job hangs waiting for input" | **`claude -p "..."`** (`--print`) |
| "Post findings as inline PR comments" | **`--output-format json` + `--json-schema`** |
| "Reduce cost of pre-merge check + nightly test generation" | **Batch API only for the nightly job** |
| "14-file PR reviewed inconsistently, contradictory comments" | **Per-file passes + cross-file integration pass** |
| "Same session that wrote the code reviews it and misses bugs" | **Independent reviewer instance** |
| "Devs ignore the bot: too many false positives" | **Explicit report/skip criteria + severity examples**; temporarily disable the noisy category |
| "Re-review after fixes repeats old comments" | Include prior findings; report **only new or still-unaddressed** issues |
| "Generated tests duplicate existing ones" | **Provide existing test files**; document standards and fixtures in **CLAUDE.md** |

**Traps specific to this scenario**
- ❌ `CLAUDE_HEADLESS=true`, `--batch` (fake); `< /dev/null` (workaround, not the answer).
- ❌ "Be conservative / only high-confidence" instructions.
- ❌ 3 runs with 2-of-3 consensus (suppresses real bugs).
- ❌ Bigger model or context window for a diluted review.
- ❌ "Require developers to submit smaller PRs" (shifts the burden).
- ❌ Batch API for the blocking pre-merge check.

```mermaid
flowchart LR
    PR["Pull request"] --> CI["CI runner: claude -p --output-format json --json-schema"]
    CI --> PF["Per-file review passes"]
    PF --> XF["Cross-file integration pass"]
    XF --> IC["Inline PR comments"]
    N["Nightly job"] --> BA["Message Batches - test generation"]
```

---

## 6. Structured Data Extraction
> [!info] Setup
> A system **extracts information from unstructured documents**, **validates it with JSON schemas**, keeps accuracy high, **handles edge cases gracefully** and feeds **downstream systems**.

**Primary domains:** [[04 Prompt Engineering & Structured Output]] · [[05 Context Management & Reliability]]

**What they ask**
- Guaranteeing schema-compliant output (`tool_use` + schema)
- `tool_choice` `"any"` vs forced
- Nullable fields vs fabrication
- When validation retries help and when they're futile
- Batch `custom_id` handling and resubmitting failures
- Stratified sampling; field-level confidence calibration

| Stem signal | → Answer |
|---|---|
| "Output is sometimes malformed JSON" | **Extraction tool whose `input_schema` is the output schema** |
| "Several document types, type unknown in advance" | One tool per schema + **`tool_choice: "any"`** |
| "Metadata must be extracted before enrichment" | **Forced** `{"type":"tool","name":"extract_metadata"}` |
| "Model invents a PO number when none exists" | Make the field **optional/nullable**; add `"unclear"` |
| "Valid JSON but line items don't add up" | **`calculated_total` vs `stated_total` + `conflict_detected`** |
| "Retrying 3× still returns null; value is in an unprovided attachment" | **Retry is futile**: supply the source or accept null |
| "1,000-document batch: 37 failed (oversized)" | **Resubmit only those `custom_id`s**, chunked |
| "97% overall accuracy; remove human review?" | **Segment by type × field, stratified sampling**, calibrate on labeled data |

**Traps specific to this scenario**
- ❌ All fields `required` → fabrication.
- ❌ "Schema-valid = correct".
- ❌ Retrying without sending the document + failed output + specific errors.
- ❌ Resubmitting the whole batch; avoiding batch over "ordering" (`custom_id` solves it).
- ❌ Trusting self-reported confidence without calibration on labeled sets.
- ❌ Fine-tuning or embeddings/vector DB options (out of scope).

```mermaid
flowchart LR
    Doc[Documents] --> EX["Extract: tool_use + schema, any or forced"]
    EX --> VA{"Pydantic + semantic checks"}
    VA -->|"Fail: format"| RT["Retry with errors"]
    RT --> EX
    VA -->|"Pass, high confidence"| DS["Downstream system"]
    VA -->|"Low confidence / conflict"| HR["Human review queue"]
    DS -.->|"Stratified sample"| HR
```

---

## Scenarios ↔ official hands-on prep exercises
| Official exercise | Domains | Scenarios it prepares |
|---|---|---|
| 1. Multi-tool agent with escalation logic | D1, D2, D5 | **1** Customer Support (also 3) |
| 2. Claude Code team workflow configuration (hierarchy, rules, skills, an MCP server) | D3, D2 | **2** Code Generation, **4** Developer Productivity, **5** CI |
| 3. Structured extraction pipeline incl. a batch of 100 documents | D4, D5 | **6** Structured Data Extraction, **5** CI (batch vs sync) |
| 4. Multi-agent research pipeline with provenance and simulated timeouts | D1, D2, D5 | **3** Multi-Agent Research |

## If you get scenario X, re-read…
- **1 Support** → [[01 Agentic Architecture & Orchestration]] §1.4–1.5 (prerequisites, hooks, handoff) · [[02 Tool Design & MCP Integration]] §2.1 · [[05 Context Management & Reliability]] §5.1–5.2
- **2 Code Generation** → [[03 Claude Code Configuration & Workflows]] §3.1–3.5 · [[05 Context Management & Reliability]] §5.4
- **3 Research** → [[01 Agentic Architecture & Orchestration]] §1.2–1.3 · [[02 Tool Design & MCP Integration]] §2.2–2.3 · [[05 Context Management & Reliability]] §5.3, 5.6
- **4 Dev Productivity** → [[02 Tool Design & MCP Integration]] §2.4–2.5 · [[03 Claude Code Configuration & Workflows]] · [[01 Agentic Architecture & Orchestration]] §1.6
- **5 CI** → [[03 Claude Code Configuration & Workflows]] §3.6 · [[04 Prompt Engineering & Structured Output]] §4.1, 4.5, 4.6
- **6 Extraction** → [[04 Prompt Engineering & Structured Output]] §4.2–4.5 · [[05 Context Management & Reliability]] §5.5

→ Drill all six in [[10 Practice Exam]], check with [[11 Exam Answers]], and review traps in [[07 Anti-Patterns & Distractors]].
