---
tags: [ccar-f, exam]
---
# 11 Exam Answers
Back: [[00 Home]] · Exam: [[10 Practice Exam]]

## Quick key
| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C | A | D | B | A,D | C | B | D | A | C | B | D | B,E | A | C |

| 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D | B | A | C,D | B | D | A | C | B | D | A,C | C | A | B | D |

| 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | B,D | C | D | B | A | C | A,E | D | B | C | A | D | C,E | B |

| 46 | 47 | 48 | 49 | 50 | 51 | 52 | 53 | 54 | 55 | 56 | 57 | 58 | 59 | 60 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | D | C | B | B,C | D | A | C | B | A | D | D,E | C | B | A |

A "Choose 2" item counts as correct only if you picked exactly both right letters.

## Your score by domain
The real score report gives percent correct per domain (it does not affect pass/fail). Score yourself the same way:

| Domain | Weight | Questions | Count | Correct | % |
|---|---|---|---|---|---|
| D1 Agentic Architecture & Orchestration | 27% | 1, 2, 3, 7, 9, 21, 22, 24, 25, 27, 29, 33, 35, 37, 38, 40 | 16 | | |
| D2 Tool Design & MCP Integration | 18% | 4, 8, 10, 23, 26, 28, 31, 32, 34, 36, 39 | 11 | | |
| D3 Claude Code Configuration & Workflows | 20% | 11, 12, 13, 14, 17, 19, 41, 42, 44, 45, 47, 49 | 12 | | |
| D4 Prompt Engineering & Structured Output | 20% | 43, 46, 48, 50, 51, 52, 53, 54, 56, 57, 58, 60 | 12 | | |
| D5 Context Management & Reliability | 15% | 5, 6, 15, 16, 18, 20, 30, 55, 59 | 9 | | |

**Total: ___ / 60** (goal ≥ 44). Review first any domain below 70%.

By scenario (the real exam gives you 4 of the 6): S1 = 1–10 · S2 = 11–20 · S3 = 21–30 · S4 = 31–40 · S5 = 41–50 · S6 = 51–60.

## Explanations and why the distractors fail

### Scenario 1 — Customer Support Resolution Agent
1. **C.** Identity before a refund must hold every time, so it needs a programmatic prerequisite. A: few-shot helps but is still probabilistic, so some of the 9% remains. B: emphasis and repetition are prompt-only. D: a routing classifier solves a different problem (who handles it), not the order of calls. → [[01 Agentic Architecture & Orchestration]]
2. **A.** A hook that intercepts the outgoing call blocks refunds over $500 before they execute and redirects them to escalation. B: self-reported confidence is poorly calibrated and unrelated to the dollar rule. C: `PostToolUse` runs after the refund is issued, so it detects violations instead of preventing them. D: prompt placement is still probabilistic. → [[01 Agentic Architecture & Orchestration]]
3. **D.** The loop must continue on `stop_reason == "tool_use"` and stop on `"end_turn"`; text presence is not a completion signal. A: the model did intend a tool call; the loop cut it off. B: an iteration cap as the primary stop condition is an anti-pattern. C: parsing natural language for termination is an anti-pattern. → [[01 Agentic Architecture & Orchestration]]
4. **B.** Minimal descriptions are the root cause; expanding them is the low-effort, high-leverage first step. A: a keyword router is over-engineered and brittle ("order a new card"). C: merging can be valid later but is too much for a first step. D: many few-shot examples cost tokens and don't fix the descriptions. → [[02 Tool Design & MCP Integration]]
5. **A, D.** Explicit criteria plus contrasting few-shot examples calibrate escalation. B: sentiment is not complexity; angry customers with covered returns would still be escalated. C: self-rated complexity is an unreliable proxy. E: training a classifier before trying prompt fixes is over-engineering. → [[05 Context Management & Reliability]]
6. **C.** Honor an explicit request for a human immediately, without investigating first. A: investigating first ignores the request. B: offering to resolve is right for frustration *without* an explicit demand. D: sentiment is not the trigger; the explicit request is. → [[05 Context Management & Reliability]]
7. **B.** Humans without the transcript need a structured handoff (customer ID, root cause, amounts, actions taken, recommendation). A: raw logs make the human dig through tool calls. C: longer free text is still inconsistent and hard to scan. D: shifts the burden to the customer and hurts the experience. → [[01 Agentic Architecture & Orchestration]]
8. **D.** `isError` plus `errorCategory`, `isRetryable` and a customer-friendly explanation let the agent retry transient failures and explain policy violations. A: retrying business-rule failures is wasted work. B: escalating every failure kills first-contact resolution, including for timeouts that would succeed on retry. C: bare codes still force the agent to infer the category. → [[02 Tool Design & MCP Integration]]
9. **A.** Decompose the request into distinct issues, investigate with shared context, and synthesize one resolution. B: pushes work onto the customer and lowers first-contact resolution. C: "multi-issue" or "complex" is not an escalation trigger. D: the loop didn't run out of turns; the agent never tracked the other issues. → [[01 Agentic Architecture & Orchestration]]
10. **C.** A keyword-sensitive system-prompt instruction created an unintended association with "order"; audit and rewrite it by intent. A: detailed descriptions help selection, they don't cause this. B: bigger context window is the wrong cure. D: `"any"` forces a tool call on every turn, which makes spurious calls more likely. → [[02 Tool Design & MCP Integration]]

### Scenario 2 — Code Generation with Claude Code
11. **B.** `~/.claude/commands/` is personal; `.claude/commands/` in the repo is shared through version control. A: `/memory` shows loaded memory files; it doesn't load commands. C: CLAUDE.md holds instructions, not command registration. D: `.claude/config.json` does not exist. → [[03 Claude Code Configuration & Workflows]]
12. **D.** `.claude/rules/` files with `paths:` globs load only when matching files are edited, across directories. A: root CLAUDE.md is always loaded and relies on inference. B: directory CLAUDE.md files are bound to directories and are a maintenance burden for a cross-cutting convention. C: skills require explicit invocation. → [[03 Claude Code Configuration & Workflows]]
13. **B, E.** Plan mode is for multi-file changes with several valid approaches and for architectural restructuring. A: a clear stack trace in one function means direct execution. C: one validation check in one handler is a well-scoped direct change. D: a local rename is trivial. → [[03 Claude Code Configuration & Workflows]]
14. **A.** User-level `~/.claude/CLAUDE.md` is not shared via version control; `/memory` shows which files each session loads. B: prompt length isn't the issue when one setup has the conventions loaded. C: restating by hand shifts the burden to developers. D: CLAUDE.md does not fail to load because of window size. → [[03 Claude Code Configuration & Workflows]]
15. **C.** "Typical patterns" instead of specific classes is long-session degradation; persist findings in a scratchpad and `/compact` (or start fresh from the summary). A: a bigger window doesn't fix attention spread over stale, verbose output. B: restating the task doesn't remove the clutter. D: self-reported confidence is unreliable. → [[05 Context Management & Reliability]]
16. **D.** The Explore subagent isolates verbose discovery and returns summaries. A: reading everything upfront is the anti-pattern that caused the problem. B: skipping discovery for a payment refactor invites rework. C: pasting raw grep output fills context exactly as before. → [[05 Context Management & Reliability]]
17. **B.** `context: fork` runs the skill in an isolated context; `allowed-tools` restricts it to non-destructive tools. A: `argument-hint` only prompts for arguments, and a body note is prompt-only. C: fork isolates context; it doesn't restrict tools. D: tool restriction doesn't keep the output out of the main conversation. → [[03 Claude Code Configuration & Workflows]]
18. **A.** Keep critical numbers and constraints in a persistent case-facts block outside the summarized history. B: disabling compaction just hits context limits later. C: a prompt-only instruction won't stop summarization from blurring numbers. D: a larger window delays the same loss. → [[05 Context Management & Reliability]]
19. **C, D.** Concrete I/O examples and test-first iteration are the most effective fixes when prose is interpreted inconsistently. A: emphasis doesn't make ambiguous prose clearer. B: "be careful" is vague. E: plan mode is for large or architectural changes, not an unclear spec. → [[03 Claude Code Configuration & Workflows]]
20. **B.** Scratchpad files persist findings across sessions and context boundaries. A: a week-long session degrades as context fills. C: pasting full transcripts bloats context with stale tool output. D: user-level CLAUDE.md loads into every project on that machine and isn't shared with the team. → [[05 Context Management & Reliability]]

### Scenario 3 — Multi-Agent Research System
21. **D.** The coordinator never assigned the missing subtopics; its decomposition was too narrow. A, B, C: blame downstream agents that did exactly what they were assigned; the logs show the gap was upstream. → [[01 Agentic Architecture & Orchestration]]
22. **A.** Parallel subagents means multiple Task calls in one coordinator response. B: subagents have isolated context, and there is no shared memory. C: merging loses specialization and is still one sequential worker. D: Batches have no latency SLA and no multi-turn tool use inside a request. → [[01 Agentic Architecture & Orchestration]]
23. **C.** A scoped `verify_fact` tool handles the frequent simple checks; complex ones still go through the coordinator. A: over-provisioning gives synthesis out-of-role tools it will misuse. B: synthesis needs answers mid-draft, so batching creates blocking dependencies. D: speculative caching guesses what will be needed and adds complexity. → [[02 Tool Design & MCP Integration]]
24. **B.** Subagents don't inherit history; pass complete findings with content separated from metadata so citations survive. A: the information was never passed, so a bigger window holds nothing. C: shared memory between subagents doesn't exist. D: forbidding unverifiable citations removes citations instead of restoring them. → [[01 Agentic Architecture & Orchestration]]
25. **D.** Subagents are spawned via the Task tool, so the coordinator's `allowedTools` must include `"Task"`. A: descriptions affect which subagent is chosen, not whether any can be spawned. B: procedural prompts hurt adaptability, not the ability to delegate. C: model size isn't the blocker. → [[01 Agentic Architecture & Orchestration]]
26. **A, C.** Recover transient errors locally, then propagate unresolved ones with failure type, attempted queries, partial results and alternatives. B: empty-as-success silently suppresses the error (anti-pattern). D: a generic status hides what the coordinator needs to recover. E: terminating the whole workflow on one failure is an anti-pattern. → [[02 Tool Design & MCP Integration]]
27. **C.** Coordinator prompts should state goals and quality criteria, not step-by-step procedures. A: more steps will always miss the next edge case. B: a cap stops the stall but produces worse results. D: a rigid chain is the opposite of what open-ended research needs. → [[01 Agentic Architecture & Orchestration]]
28. **A.** Rename and split overlapping generic tools into purpose-specific tools with clear I/O contracts. B: a keyword rule on top of bad definitions creates new misassociations. C: a classifier service is over-engineering. D: forcing one generic tool removes selection entirely. → [[02 Tool Design & MCP Integration]]
29. **B.** The coordinator should pick subagents dynamically by query complexity. A: still runs four unnecessary stages. C: helps only exact repeats, not new simple questions. D: one agent with every tool degrades tool selection. → [[01 Agentic Architecture & Orchestration]]
30. **D.** Preserve both figures with attribution and dates, mark them contested, and let the coordinator reconcile. A: picks one arbitrarily and hides the conflict. B: an average is a number no source reported. C: consensus voting doesn't settle a factual conflict and still drops one figure. → [[05 Context Management & Reliability]]

### Scenario 4 — Developer Productivity with Claude
31. **A.** Grep searches file contents; Glob matches file paths. B: swaps the two tools. C: reading everything upfront is the anti-pattern. D: false; Grep searches contents, and the built-ins are the preferred tools. → [[02 Tool Design & MCP Integration]]
32. **B, D.** Shared servers go in project `.mcp.json` with `${ENV_VAR}` expansion; personal or experimental servers go in user-scope `~/.claude.json`. A: commits a secret to version control. C: works around the shared config with per-machine setup that drifts. E: forces the experiment's tools onto everyone, since all configured servers' tools load together. → [[02 Tool Design & MCP Integration]]
33. **C.** With most files changed, start fresh with a structured summary instead of resuming on stale tool results. A: resumes into an analysis of code that no longer exists. B: "double-checking from memory" still reasons from stale results. D: forking keeps the stale baseline in both branches. → [[01 Agentic Architecture & Orchestration]]
34. **D.** Edit needs a unique match; widen the anchor or fall back to Read + Write. A: a non-unique match fails the same way every time. B: changing then reverting is error-prone and unnecessary. C: hands back work the tools can do. → [[02 Tool Design & MCP Integration]]
35. **B.** Open-ended work needs adaptive decomposition: map, prioritize high-impact areas, adapt as dependencies appear. A: a fixed chain fits predictable tasks, not discovery. C: one subagent per file spreads effort evenly and ignores priority. D: shifts the burden to the developer. → [[01 Agentic Architecture & Orchestration]]
36. **A.** Use community MCP servers for standard integrations and custom servers only for team-specific workflows. B: rebuilding Jira is wasted effort. C: raw `curl` loses the structured tool interface. D: one generic `call_api` tool makes selection and validation harder. → [[02 Tool Design & MCP Integration]]
37. **C.** A `PostToolUse` hook normalizes heterogeneous formats deterministically before the model sees them. A, D: prompt and few-shot conversions are probabilistic. B: depends on other teams and fixes nothing now. → [[01 Agentic Architecture & Orchestration]]
38. **A, E.** `fork_session` creates independent branches from a shared baseline; named sessions plus `--resume` continue work later (tell them which files changed). B: same-session exploration pollutes the comparison. C: throws away the shared analysis. D: subagents don't share the main session's memory. → [[01 Agentic Architecture & Orchestration]]
39. **D.** Enrich the MCP tool description so the agent knows when it beats Grep. A: removing Grep loses a useful tool for plain text search. B: a rewrite hook is over-engineered and breaks legitimate Grep uses. C: tools from all configured servers are discovered at connection and available together; scope doesn't change preference. → [[02 Tool Design & MCP Integration]]
40. **B.** Let the model drive tool selection in the agentic loop based on results, terminating on `end_turn`. A: a bigger decision tree still breaks on unanticipated questions. C: running every tool floods context. D: an arbitrary cap as the main control is an anti-pattern. → [[01 Agentic Architecture & Orchestration]]

### Scenario 5 — Claude Code for Continuous Integration
41. **C.** `-p` / `--print` runs Claude Code non-interactively. A: `CLAUDE_HEADLESS` is invented. B: redirecting stdin is a workaround, not the supported mode. D: `--batch` doesn't exist. → [[03 Claude Code Configuration & Workflows]]
42. **A.** `--output-format json` plus `--json-schema` gives structured findings to post as inline comments. B, C: still parse prose with regexes, just more consistently. D: a second conversion call adds cost and another failure point. → [[03 Claude Code Configuration & Workflows]]
43. **D.** Explicit report-versus-skip criteria with examples improve precision. A: confidence thresholds don't improve precision. B: 2-of-3 consensus suppresses real findings that only one run caught. C: a bigger model doesn't fix vague criteria. → [[04 Prompt Engineering & Structured Output]]
44. **C, E.** Give the re-review the prior findings and ask only for new or still-unaddressed issues. A: the generating session is a weaker reviewer than an independent one. B: deleting history loses context and doesn't stop re-flagging. D: suppresses real new findings along with duplicates. → [[03 Claude Code Configuration & Workflows]]
45. **B.** An independent instance without the generator's context reviews better than self-review. A: extended thinking keeps the same reasoning context. C: an instruction doesn't remove that context. D: three self-reviews repeat the same blind spots. → [[03 Claude Code Configuration & Workflows]]
46. **A.** Batch only the latency-tolerant nightly job; keep the blocking check synchronous. B: batches have no latency SLA (up to 24 h), so polling can't make them fast. C: `custom_id` solves ordering. D: the fallback adds complexity and still blocks developers. → [[04 Prompt Engineering & Structured Output]]
47. **D.** Provide existing tests and document standards and fixtures in CLAUDE.md. A: shifts the burden to reviewers. B: consensus between runs keeps duplicates that both runs produce. C: reduces volume without fixing the cause. → [[03 Claude Code Configuration & Workflows]]
48. **C.** Per-file passes plus a cross-file integration pass avoid attention dilution and catch cross-file bugs. A: shifts the burden to developers. B: window size is not attention. D: consensus voting suppresses real bugs that only one pass found. → [[04 Prompt Engineering & Structured Output]]
49. **B.** Split standards into modular files and `@import` selectively per package. A: still loads every rule everywhere. C: user-level files aren't version-controlled or shared. D: relying on inference is what produced inconsistent reviews. → [[03 Claude Code Configuration & Workflows]]
50. **B, C.** Temporarily disable the high-false-positive category, and fix it with explicit criteria and severity examples. A: "only if confident" does not improve precision. D: the bot doesn't learn from labels between runs. E: merging dilutes the accurate category with noise. → [[04 Prompt Engineering & Structured Output]]

### Scenario 6 — Structured Data Extraction
51. **D.** A tool whose input schema is the output schema is the most reliable way to get schema-compliant JSON. A: emphatic prompts still fail sometimes. B: temperature 0 doesn't guarantee valid syntax. C: a regex can't fix trailing commas or bad escaping. → [[04 Prompt Engineering & Structured Output]]
52. **A.** Optional or nullable fields let the model return null instead of fabricating. B: required fields keep pushing toward invention despite the prompt. C: the fabricated values already match the pattern, and retries can't find absent data. D: self-reported confidence is uncalibrated. → [[04 Prompt Engineering & Structured Output]]
53. **C.** Retries can't recover information that isn't in the source; return null with a reason and route it (or supply the referenced document). A: more retries are futile. B: no model can read a document it wasn't given. D: teaches fabrication. → [[04 Prompt Engineering & Structured Output]]
54. **B.** `tool_choice: "any"` guarantees a tool call and lets the model choose the schema for an unknown type. A: forcing one tool mis-extracts the other types. C: prompt-only, still lets text through. D: one all-optional schema loses type-specific structure and validation. → [[04 Prompt Engineering & Structured Output]]
55. **A.** Segment accuracy by document type and field before automating; aggregate numbers hide weak segments. B: 96% overall can coexist with poor handwritten-note accuracy. C: self-reported confidence is uncalibrated. D: still judges by the aggregate. → [[05 Context Management & Reliability]]
56. **D.** Schemas remove syntax errors, not semantic ones; compare `calculated_total` with `stated_total` in code and retry with the specific discrepancy. A: no JSON schema rule checks that line items sum to the total. B: `tool_choice` controls which tool is called, not correctness. C: a prompt-only request. → [[04 Prompt Engineering & Structured Output]]
57. **D, E.** Correlate by `custom_id` and resubmit only failures, chunking oversized documents. A: pays again for 9,770 successes and repeats the same failures. B: batch results are not guaranteed to be in order. C: partial failures are normal and handled by resubmission. → [[04 Prompt Engineering & Structured Output]]
58. **C.** 2–4 few-shot examples of varied structures fix empty extractions where prose instructions failed. A: more prose has already failed. B: forcing a non-empty list drives fabrication. D: the model already sees the text; it doesn't recognize the pattern. → [[04 Prompt Engineering & Structured Output]]
59. **B.** Stratified random sampling of high-confidence output measures real error rates and catches novel patterns. A: confident systematic errors still bypass review. C: self-reported novelty is unreliable. D: reviewers never see the failing items. → [[05 Context Management & Reliability]]
60. **A.** Cadence plus the 24 h processing window must fit within the SLA: 4 h + 24 h = 28 h ≤ 30 h. B: worst case approaches 48 h. C: polling only checks status; it doesn't speed processing. D: a volume trigger has no time bound when uploads are slow. → [[04 Prompt Engineering & Structured Output]]

## Score interpretation
| Score | Meaning | Next step |
|---|---|---|
| ≥ 50 | Ready | Skim [[13 Premium Cheat Sheet]] the day before and book the exam. |
| 44–49 | Close | Re-read the domain notes for every miss, then drill [[07 Anti-Patterns & Distractors]]. |
| < 44 | Not yet | Review your weakest domains (score table above), then [[07 Anti-Patterns & Distractors]] and [[13 Premium Cheat Sheet]], and retake in a few days. |
