---
tags: [ccar-f, cheatsheet]
---
# 08 Cheat Sheet: Traps & Rapid-Fire
Back: [[00 Home]] · Full review: [[13 Premium Cheat Sheet]] · Traps in depth: [[07 Anti-Patterns & Distractors]]

| Trap | Truth |
|---|---|
| "Stop the loop when the reply contains text" | Continue while `stop_reason == "tool_use"`, stop on `"end_turn"` |
| Iteration cap as the main stop condition | Safety net only; `stop_reason` drives termination |
| Parse "I'm done" from the text | Anti-pattern: use `stop_reason` |
| Subagents see the coordinator's history | Isolated context: pass everything in the prompt |
| Parallel subagents across several turns | Multiple **Task** calls in **one** response |
| Coordinator can spawn without config | `allowedTools` must include `"Task"` |
| Step-by-step coordinator prompt | Goals + quality criteria; let subagents adapt |
| Stronger prompt for "verify before refund" | Programmatic prerequisite / hook (prompts fail sometimes) |
| Few-shot fixes compliance ordering | Still probabilistic → enforce in code |
| Refund cap stated in the system prompt | Interception hook blocks > threshold and escalates |
| Mixed date formats from MCP tools | `PostToolUse` hook normalises them |
| Report misses subtopics → blame the search agent | Coordinator decomposition too narrow |
| Resume an old session with stale tool results | Fresh session + structured summary (or say which files changed) |
| Minimal tool descriptions | Descriptions are *the* selection mechanism; expand them first |
| Misrouting → build a routing classifier | Over-engineered; fix descriptions / rename overlapping tools |
| 18 tools per agent | 4–5 role-scoped tools |
| Synthesis agent gets all search tools | Scoped `verify_fact`; complex cases via coordinator |
| "Operation failed" error | `isError` + `errorCategory` + `isRetryable` + description |
| Empty result = failure | Valid empty result ≠ access failure |
| Retry a business-rule violation | Non-retryable; explain to the customer |
| Secret token in `.mcp.json` | `${GITHUB_TOKEN}` env expansion |
| Team MCP server in `~/.claude.json` | Project `.mcp.json` (committed) |
| Build a custom Jira MCP server | Prefer the community server; custom for team-specific workflows |
| Agent uses Grep instead of your MCP tool | Enrich the MCP tool description |
| Glob to find a function call | Grep = contents · Glob = paths |
| Edit fails (non-unique match) → give up | Fall back to Read + Write |
| Read every file upfront | Grep entry points → Read incrementally |
| Team rule in `~/.claude/CLAUDE.md` | Not shared → project `CLAUDE.md` / `.claude/CLAUDE.md` |
| Test conventions in every directory's CLAUDE.md | `.claude/rules/*.md` with `paths:` globs |
| Team command in `~/.claude/commands/` | `.claude/commands/` in the repo |
| `.claude/config.json` | Doesn't exist |
| Skill output floods the conversation | `context: fork` in SKILL.md |
| Skills always loaded | Skills on demand; CLAUDE.md always loaded |
| Direct execution for a 45-file migration | Plan mode first, then execute |
| Plan mode for a one-line fix | Direct execution |
| CI job hangs | `claude -p` (`--print`) |
| `CLAUDE_HEADLESS=true` / `--batch` | Fake |
| Same session reviews its own code | Independent instance |
| Extended thinking replaces a second reviewer | It doesn't; the retained context still biases it |
| 3 runs + majority vote | Suppresses real bugs → multi-pass review |
| Bigger model / context window for a 14-file PR | Attention dilution ≠ window size → per-file + cross-file passes |
| "Be conservative" / "only high confidence" | Explicit report/skip criteria |
| Instructions keep failing on format | 2–4 few-shot examples |
| Strict schema = correct data | Fixes syntax only, not semantics |
| Required field when data may be missing | Nullable/optional → no fabrication |
| Retry until the field appears | Futile if absent from the source |
| Batch API for a pre-merge check | Sync; batch only latency-tolerant work |
| Multi-turn tool use in a batch request | Not supported |
| Batch results arrive in order | Match by `custom_id`; resubmit only failures |
| Escalate on negative sentiment | Sentiment ≠ complexity |
| Escalate on low self-reported confidence | Poorly calibrated |
| "I want a human" → investigate first | Escalate immediately |
| Several customer matches → pick the likeliest | Ask for more identifiers |
| Summarise everything progressively | Keep a "case facts" block outside the summary |
| Key findings in the middle of a long input | Put them at the start, with headers |
| 97% overall accuracy → automate | Segment by doc type/field; stratified sampling |
| Two credible stats conflict → pick one | Annotate both with sources; coordinator reconciles |
| Prompt caching / streaming / vision option | Out of scope → usually a distractor |

## Numbers
60 items · 120 min · 720/1000 scaled · 4 of 6 scenarios · weights 27/18/20/20/15 · 4–5 tools vs 18 · refund hook > **$500** · **80%+** first-contact resolution · 2–3 I/O examples · **2–4** few-shot examples · 40+ fields → keep ~5 · 45+ file migration → plan mode · 14-file PR → multi-pass · 97% aggregate hides weak segments · Batch **−50%**, **≤ 24 h**, no SLA · 24 h processing + 4 h cadence = **30 h** SLA · cert valid **12 months** · $125
