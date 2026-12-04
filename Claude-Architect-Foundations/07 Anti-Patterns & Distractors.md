---
tags: [ccar-f, traps]
---
# 07 Anti-Patterns & Distractors
Back: [[00 Home]] · Scenarios: [[06 Exam Scenarios]] · Cheat sheet: [[08 Cheat Sheet]]

> Every item is a production scenario asking for the **most effective** fix, the **most likely root cause** or the **best first step**. Wrong options are usually *plausible*: they just fail on reliability, proportionality or root cause. This note shows you how they're built.

## 1. The 10 distractor archetypes

| # | Archetype | How to spot it in a stem | Example (wrong option) | Why it loses |
|---|---|---|---|---|
| 1 | **Prompt-only fix when determinism is needed** | Stem says "must always", "never", "compliance", "financial", or gives a failure rate ("12% of cases skip verification") | "Add a bold instruction to the system prompt: ALWAYS verify identity before refunds" | Prompts have a non-zero failure rate → use a **hook / programmatic prerequisite** |
| 2 | **Over-engineering** | Option adds an ML classifier, a routing layer, a new service or infrastructure, while the stem hints at a description or prompt gap | "Train a classifier to decide which tool to call" | Not a **proportionate first response**; fix descriptions or criteria first |
| 3 | **Proxy signals** | Sentiment, "confidence score", "overall accuracy", conversation length | "Escalate when sentiment score < −0.5" · "Automate since accuracy is 97%" | Sentiment ≠ complexity; self-confidence is poorly calibrated; aggregates hide segments |
| 4 | **Bigger model / bigger context window** | Stem describes missed details, a diluted review or forgotten facts | "Switch to a model with a larger context window" | Attention ≠ window size → multi-pass, case facts, trimming |
| 5 | **Fake flags and files** | Plausible-looking CLI flag, env var or config path | "Set `CLAUDE_HEADLESS=true`" · "Use `--batch`" · "Put it in `.claude/config.json`" | Doesn't exist (see §3) |
| 6 | **Blaming downstream components** | Logs show each subagent did its assigned task correctly, yet the output is incomplete | "Improve the synthesis agent's prompt to cover more subtopics" | Root cause is upstream: **coordinator decomposition too narrow** |
| 7 | **Over-provisioning tools** | "Give the agent access to all tools so it's flexible" | "Give the synthesis agent the full web search toolset" | 18 tools vs 4–5 degrades selection; least privilege → scoped `verify_fact` |
| 8 | **Consensus / majority voting** | "Run it 3 times and keep findings 2 of 3 agree on" | "Use 2-of-3 consensus to cut false positives" | Suppresses real bugs only one run catches → explicit criteria, multi-pass |
| 9 | **Shifting the burden to humans / developers** | Option changes the people, not the system | "Require developers to submit smaller PRs" · "Have humans review everything" | Doesn't fix the architecture; per-file + cross-file passes do |
| 10 | **Cursor / Codex conventions mistaken for Claude Code** | Unfamiliar rule file names or config locations | `.cursorrules`, `AGENTS.md`-only setups, `.codex/` config | Claude Code uses CLAUDE.md, `.claude/rules/`, `.claude/commands/`, `.claude/skills/`, `.mcp.json` |

**Spotting tip:** if two options both "work", choose the one that (a) addresses the stated root cause, (b) is deterministic when the stem demands guarantees, and (c) is the smallest change that does the job.

### Archetypes in action (mini stems)
- **#1 Prompt-only:** *"The agent processes refunds without verifying identity in 12% of conversations."* ❌ "Add few-shot examples of verification" → ✅ block `process_refund` until `get_customer` returns a verified ID.
- **#2 Over-engineering:** *"The agent picks `analyze_document` when it should use `analyze_content`; both have one-line descriptions. Best first step?"* ❌ "Build a keyword-based routing layer" → ✅ expand and differentiate the descriptions.
- **#3 Proxy:** *"Escalation is miscalibrated: FCR is 55% against an 80% target."* ❌ "Escalate when the model's confidence < 0.7" → ✅ explicit criteria + few-shot.
- **#4 Bigger window:** *"Review of a 14-file PR misses cross-file bugs and contradicts itself."* ❌ "Use a model with a 1M-token window" → ✅ per-file passes + an integration pass.
- **#5 Fake:** *"The CI job hangs waiting for input."* ❌ "`export CLAUDE_HEADLESS=true`" → ✅ `claude -p`.
- **#6 Downstream blame:** *"Report on renewable energy covers only solar; each subagent's logs show correct execution."* ❌ "Improve the web search queries" → ✅ fix the coordinator's decomposition.
- **#7 Over-provisioning:** *"Synthesis needs to fact-check claims; 85% are simple lookups."* ❌ "Give synthesis all web search tools" → ✅ scoped `verify_fact`; complex cases go via the coordinator.
- **#8 Consensus:** *"Too many false positives in CI review."* ❌ "Run 3 reviewers, keep 2-of-3 agreement" → ✅ explicit report/skip criteria; disable the noisy category for now.
- **#9 Burden shift:** *"Large PRs get poor reviews."* ❌ "Mandate PRs under 5 files" → ✅ multi-pass review architecture.
- **#10 Wrong tool's conventions:** *"Where do path-specific conventions go?"* ❌ "`.cursorrules` in the repo root" → ✅ `.claude/rules/*.md` with `paths:` frontmatter.

### What the right answer usually looks like (official sample-question logic)
| Situation | Correct pattern | Losing options |
|---|---|---|
| Critical ordering / compliance | Programmatic prerequisite or hook | Stronger prompt, few-shot, routing classifier |
| Wrong tool chosen, minimal descriptions | Expand tool descriptions | Few-shot, keyword routing layer, merging tools (too much for a first step) |
| Escalation miscalibrated | Explicit criteria + few-shot | Self-confidence, trained classifier, sentiment |
| Team-shared slash command | `.claude/commands/` in the repo | `~/.claude/commands/`, CLAUDE.md, `.claude/config.json` |
| Large architectural change | Plan mode first | Direct execution, detailed upfront instructions, plan mode only on trouble |
| Scattered test-file conventions | `.claude/rules/` + `paths:` glob | Root CLAUDE.md, skills, per-directory CLAUDE.md |
| Report misses subtopics | Coordinator decomposition too narrow | Blaming search / analysis / synthesis |
| Subagent timeout | Structured error context to the coordinator | Generic "unavailable", empty-as-success, kill workflow |
| Frequent simple fact-checks | Scoped `verify_fact` | Batching verifications, all search tools, speculative caching |
| CI hang | `claude -p` | `CLAUDE_HEADLESS`, `--batch`, `< /dev/null` |
| Cost: pre-merge + overnight | Batch only the overnight job | Batch both, "ordering issues", batch with real-time fallback |
| Inconsistent large-PR review | Per-file + cross-file passes | Smaller PRs, bigger model/window, 2-of-3 consensus |

## 2. All 28 anti-patterns (guide-derived)
Items 1–5 are explicitly labeled "anti-patterns" in the guide. Items 6–28 are called out as wrong or unreliable.

| # | Anti-pattern | Why it's wrong | Do instead | Ref |
|---|---|---|---|---|
| 1 | Parsing natural-language signals ("I'm done") to decide loop termination | Fragile, ambiguous | Loop on `stop_reason`: continue on `"tool_use"`, stop on `"end_turn"` | D1 · 1.1 |
| 2 | Arbitrary iteration cap as the *primary* stop mechanism | Cuts off valid work or runs too long | `stop_reason` drives the loop; a cap is only a safety net | D1 · 1.1 |
| 3 | Treating presence of assistant text as "complete" | Text can accompany `tool_use` blocks | Check `stop_reason` | D1 · 1.1 |
| 4 | Silently suppressing errors (empty result returned as success) | Coordinator thinks "no data exists" | Structured error with `isError`, category, partial results | D5 · 5.3 |
| 5 | Terminating the whole workflow on one failure | Loses all other good work | Local recovery; propagate with context; annotate coverage gaps | D5 · 5.3 |
| 6 | Prompt-only enforcement of mandatory rules | Non-zero failure rate | Hooks / programmatic prerequisites (deterministic) | D1 · 1.4, 1.5 |
| 7 | Assuming subagents inherit context or share memory | They have isolated context | Pass complete findings explicitly in the Task prompt | D1 · 1.2, 1.3 |
| 8 | Overly narrow coordinator decomposition | Whole subtopics go missing | Broader partitioning; evaluate gaps, re-delegate | D1 · 1.2 |
| 9 | Spawning "parallel" subagents across separate turns | They run serially | Multiple Task calls in **one** coordinator response | D1 · 1.3 |
| 10 | Step-by-step procedural coordinator prompts | Subagents can't adapt | State goals + quality criteria | D1 · 1.3 |
| 11 | Resuming a session on stale tool results | Reasons on an outdated state | Fresh session + structured summary; or resume and name the changed files | D1 · 1.7 |
| 12 | Minimal / overlapping tool descriptions; keyword-sensitive system prompts | Misrouting (`analyze_content` vs `analyze_document`) | Rich descriptions (formats, examples, edge cases, boundaries); rename/split; audit prompts | D2 · 2.1 |
| 13 | Generic errors ("Operation failed", "search unavailable") | No basis for a recovery decision | `errorCategory`, `isRetryable`, description, attempted query | D2 · 2.2, D5 · 5.3 |
| 14 | Retrying non-retryable errors; treating access failure as an empty result | Wasted retries; false "no data" | Classify transient / validation / business / permission; distinguish empty vs failed | D2 · 2.2, D5 · 5.3 |
| 15 | Too many tools per agent (18 vs 4–5); out-of-role tools | Selection degrades; role drift | Scope tools to the role; limited cross-role tools (`verify_fact`) | D2 · 2.3 |
| 16 | Personal config for team needs; secrets committed | Teammates miss it; leaked secrets | Project `.mcp.json`, `.claude/commands/`, project CLAUDE.md; `${ENV}` expansion | D2 · 2.4, D3 · 3.1 |
| 17 | Reading all files upfront | Context exhaustion | Grep for entry points → Read to follow imports | D2 · 2.5 |
| 18 | Monolithic CLAUDE.md; directory CLAUDE.md for cross-cutting conventions | Bloat; conventions bound to one directory | `@import`, `.claude/rules/` with `paths:` globs | D3 · 3.1, 3.3 |
| 19 | Direct execution for architectural / multi-file work | Rework, wrong approach locked in | Plan mode first, then execute | D3 · 3.4 |
| 20 | Vague criteria ("be conservative", "only high-confidence") | Doesn't improve precision | Explicit report/skip criteria + per-severity examples | D4 · 4.1 |
| 21 | Required fields that force fabrication; "schema-valid = correct" | Invented values; semantic errors pass | Nullable fields, `"unclear"`/`"other"`; semantic validation | D4 · 4.3 |
| 22 | Retrying when the information is absent from the source | Futile | Supply the source or accept null; route to a human | D4 · 4.4 |
| 23 | Batch API for blocking workflows | Up to 24 h, no SLA | Synchronous for pre-merge; batch for overnight | D4 · 4.5 |
| 24 | Same-session self-review; extended thinking instead of an independent reviewer; single-pass review of large PRs | Shared blind spots; diluted attention | Independent instance; per-file + cross-file passes | D4 · 4.6, D3 · 3.6 |
| 25 | Progressive summarization losing numbers/dates/expectations; untrimmed tool output; key facts buried mid-context | Lost specifics; lost in the middle | Case-facts block, trim fields, summary at the top with headers | D5 · 5.1 |
| 26 | Sentiment-based escalation; self-confidence triggers; heuristic pick among customer matches; investigating before honoring a human request | Unreliable proxies; wrong customer; ignores an explicit request | Explicit criteria + few-shot; ask for identifiers; escalate immediately on request | D5 · 5.2 |
| 27 | Trusting aggregate accuracy without segmentation | Hides weak doc types and fields | Stratified sampling; per-type × per-field; labeled calibration | D5 · 5.5 |
| 28 | Picking one conflicting statistic; dropping claim-source mappings or dates; one uniform output format | Lost provenance; false contradictions | Annotate both with attribution + dates; preserve mappings; render by content type | D5 · 5.6 |

## 3. Fake things that sound real
| Sounds real | Reality | Real answer |
|---|---|---|
| `CLAUDE_HEADLESS=true` | ❌ No such env var | `claude -p "..."` / `--print` |
| `claude --batch` | ❌ No such flag | `-p` for non-interactive; Message Batches API for async bulk |
| `.claude/config.json` | ❌ Doesn't exist (in the guide's framing) | `.claude/commands/` (commands), CLAUDE.md (instructions), `.mcp.json` (MCP) |
| `< /dev/null` to stop a CI hang | ⚠️ A shell workaround, not the intended answer | `-p` |
| "Subagents automatically share the coordinator's memory" | ❌ | Explicit context in the Task prompt |
| "`tool_choice: required`" | ❌ Not a Claude option (OpenAI-style naming) | `"auto"`, `"any"`, or forced `{"type":"tool","name":...}` |
| "Strict mode schema guarantees correct values" | ❌ Only syntax | Semantic validation |
| "Batch API with real-time fallback / multi-turn tools in a batch" | ❌ No multi-turn tool use in a batch request | Sync for interactive; batch for single-shot jobs |
| `.cursorrules`, `.codex/` config | ❌ Other tools' conventions | CLAUDE.md, `.claude/rules/` |
| "Personal `~/.claude/commands/` shared via git" | ❌ User scope isn't in the repo | `.claude/commands/` in the repo |

## 4. Out of scope: discard options that pivot here
**An option that pivots to an out-of-scope topic is usually a distractor.** If the stem is about reliability, tool routing or context, and an option says "add a vector DB" or "fine-tune the model", eliminate it.

| Out of scope (official) | Typical distractor phrasing |
|---|---|
| Fine-tuning | "Fine-tune the model on escalation examples" |
| Embeddings and vector databases | "Store findings in a vector DB for retrieval" |
| Prompt caching details (know it exists, nothing more) | "Enable prompt caching to fix inconsistent output" |
| Streaming / SSE | "Stream responses so the CI job doesn't hang" |
| Computer use · Vision | "Use computer use to click through the UI" |
| Rate limits, quotas, pricing math | "Raise the rate limit to speed up the batch" |
| API auth, billing, accounts · OAuth, key rotation | "Rotate the API key to fix the 403s" |
| Hosting/deploying MCP servers · Cloud configs (AWS/GCP/Azure) | "Deploy the MCP server on Kubernetes" |
| Model internals, training, Constitutional AI, RLHF, tokenization, benchmarks | "Choose the model with the best benchmark score" |
| Language/framework detail beyond tool and schema config | Deep framework-specific code options |

## 5. Elimination checklist (use on every question)
1. **Map the stem to a task statement.** Which domain is it *really* in? (A "prompt" stem may be a tool-description or enforcement problem.)
2. **Root cause before fix.** Does the stem point to a cause (logs, a percentage, "subagents did their job")? Eliminate options that fix a different layer.
3. **Deterministic vs probabilistic.** "Must always / never / compliance / money" → hooks, prerequisites, code. Prompts and few-shot are probabilistic.
4. **Proportionate first response.** "First step", "most effective with least effort" → descriptions, explicit criteria, few-shot *before* classifiers, routing layers or new infrastructure.
5. **Kill the proxies.** Sentiment, self-reported confidence, aggregate accuracy, bigger window, consensus voting → almost always wrong.
6. **Kill the fakes and out-of-scope pivots** (§3, §4).
7. **Check scope and ownership.** Team need → project-level files in the repo; personal → user-level. Secrets → `${ENV}`.
8. **Least privilege.** Fewer, role-scoped tools beat "give it everything".
9. **Don't shift the burden.** Options that change human behavior ("smaller PRs", "review everything manually") lose to architectural fixes.
10. **Multi-response items:** the stem says how many to select. Judge each option independently against steps 2–9.

```mermaid
flowchart TD
    S["Read stem + scenario setup"] --> M["Map to task statement"]
    M --> R{"Root cause stated or implied?"}
    R -->|Yes| F["Drop options fixing another layer"]
    R -->|No| D{"Guarantee required?"}
    F --> D
    D -->|Yes| H["Prefer hooks / prerequisites / code"]
    D -->|No| P["Prefer smallest proportionate fix"]
    H --> X["Drop proxies, fakes, out-of-scope, over-provisioning"]
    P --> X
    X --> A["Answer"]
```

→ Test yourself in [[10 Practice Exam]] · rapid review in [[08 Cheat Sheet]] and [[09 Flashcards]].
