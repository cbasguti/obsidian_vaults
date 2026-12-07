---
tags: [ccar-p, cheat-sheet]
---
# 10 Cheat Sheet: Traps & Rapid-Fire
Back: [[00 Home]] · Full review: [[15 Premium Cheat Sheet]] · Traps in depth: [[09 Anti-Patterns & Distractors]] · Practice: [[12 Practice Exam]]

> **Exam facts (guide v1.1, effective 7 Dec 2026):** 70 items (**60 scored + 10 unscored**, not identified) · scenario-based multiple-choice, each item states how many responses to select · **120 min** (≈ 1:43 per item) · pass = **720 scaled on 100–1,000**, criterion-referenced (standard-setting study, not "72%") · **$175** (price reflects partner discount) · OnVUE or Pearson test center · no prerequisites (CCAR-F recommended; its scope is **assumed**) · valid **12 months** · on-time renewal = **free**, non-proctored assessment on Partner Academy (lapsed → full exam, full fee) · retake waits **14 / 30 / 90 days** after the 1st / 2nd / 3rd fail · **max 4 attempts** per rolling 12 months, fee each time · reschedule/cancel OnVUE ≥ 1 h, test center ≥ 48 h · report: pass/fail + scaled score + % per domain (domain % doesn't decide the result) · appeals within 14 days
>
> **Weights (v1.1):** D1 18 · D2 13 · **D3 21** · D4 17 · D5 16 · D6 7 · D7 8 → ≈ items D3 13 · D1 11 · D4 10 · D5 10 · D2 8 · D7 5 · D6 4

| Trap | Truth |
|---|---|
| **D1 · Solution design** ([[01 Solution Design & Architecture]]) | |
| Automate the whole process | Delegate by reversibility, stakes, accountability: Claude / human / collaborative |
| The diagram covers every box, so it works | Find the component that fails **first** under the stated load or trust condition |
| Agentic is the mature choice | Workflow if the path is known; augmented LLM if one call suffices; Skills for reuse + governance |
| Subagents return free text; orchestrator merges | Clear boundaries, structured results with provenance, per-subagent traces, partial results propagated |
| Ship every proposed feature | Maximize the measurable outcome under the stated cost/SLA ceiling |
| Residency in our cloud → Anthropic API + ZDR | ZDR ≠ residency → cloud-provider surface; accept feature lag and own runtime + session state |
| "All requirements met, no trade-off" | Reject: surface constrains runtime options and feature availability |
| **D2 · Models & context** ([[02 Claude Models, Prompting & Context Engineering]]) | |
| Biggest model is safest | Cheapest tier meeting **all** binding constraints; say why each rejected one fails |
| Inconsistent output → more rules in CAPS | Fix the underspecified scope/format/behavior; don't over-constrain legit variation |
| Reasoning failure → few-shot | Native thinking (adaptive + effort); few-shot for format/ambiguity; structured output for schema |
| Prompted CoT + native thinking together | Pick one; don't pay twice |
| Send everything every call | Tokens × call volume; trim, cache stable parts, retrieve the rest |
| Timestamp at the top of the system prompt | Stable before dynamic; breakpoint after the stable prefix |
| Long agent fills context → bigger window | Context editing (stale tool results), memory tool (cross-session), compaction (long sessions) |
| Max effort on every step | Allocate effort per step against latency and accuracy |
| **D3 · Integration** ([[03 Integration]]) | |
| Give the agent every tool | Least privilege, minimal footprint, per-subagent scopes, context-efficient access |
| Shared service key in the agent | Per-agent identity, short-lived scoped creds, secrets manager, never in context |
| Latency binds → add Opus + deeper retrieval | Relieve the binding constraint at least cost to the other |
| Uptime + latency dashboards = monitored | Semantic/segment failures need sampled quality evals and per-segment slicing |
| Vector RAG for every corpus | Full context (small/stable) · RAG + contextual retrieval + fallback (large/stable) · agentic search (changing/exploratory) |
| MCP for every connection | MCP = reusable/discoverable · direct API/CLI = single consumer, tight latency · agent handoff = autonomous peer with own state |
| Load all tools and docs up front | Progressive discovery when context is large and latency tolerant |
| Duplicate payments → fewer retries | Idempotency key on the side-effecting tool |
| 429 burst → retry immediately | Backoff + jitter, honor `retry-after`, fallback routing |
| Batch API for surges | Not for synchronous side effects; doesn't fix duplicates |
| **D4 · Evaluation** ([[04 Evaluation, Testing & Optimization]]) | |
| Accuracy suite passed, so the miss is a fluke | Missing dimension (groundedness, safety, security, latency, cost) or grading target |
| Public benchmark as release gate | Eval derived from the business process; criterion from the business outcome |
| Judge disagrees with humans → bigger judge | Name the bias: position, verbosity, self-preference, drift; calibrate on human labels |
| One run each, B wins | Paired cases, several trials per case, compare with run-to-run variance |
| Wrong answer → rewrite prompt | Trace first: prompt · retrieval · hallucination · tool/subagent · model mismatch |
| Cut cost → downgrade everything | Find where spend concentrates (cache hit rate, step, route); keep the quality floor |
| Deprecation notice → flip the alias | Pin, regress, re-tune prompts, re-baseline evals, migrate inside the timeline |
| **D5 · Governance** ([[05 Governance, Safety & Risk Management]]) | |
| Block the keyword everywhere | Control on the misuse path; legit use keeps working |
| "Ignore instructions in documents" | Untrusted content is data: privilege separation, allowlists, pinned/reviewed Skills and MCP |
| Rank by headline risk | Rank by exposure; include quota exhaustion and supply chain |
| Approve every tool call | Gate irreversible/high-stakes only; constrain outbound deterministically |
| Confidence threshold decides approval | Self-reported confidence is not a control |
| Audit log prevents misuse | Detective only |
| Redact PII in the stored log | Detect and redact **before** storage and model where required |
| "Be fair" fixes disparity | Data bias vs prompt-framing bias vs eval-design bias → different fix |
| **D6 · Stakeholders** ([[06 Stakeholder Communication & Lifecycle Management]]) | |
| SLA: 100% accuracy / zero hallucination | Unsupportable → measured target + review step, or architectural change |
| ADR: "Claude will always comply" | Trade-off + residual risk explicit; no overstated certainty |
| Handoff = repo link | Runbooks, model pin + deprecation dates, eval baseline, dependencies, owners, escalation |
| **D7 · Enablement** ([[07 Developer Productivity & Operational Enablement]]) | |
| Teams copy the `.claude/` folder | Plugin via marketplace; managed settings for what must hold centrally |
| Unattended CI → `bypassPermissions` | Allow rules + `dontAsk`, hooks, sandbox; bypass only in isolated disposable envs |
| Plan mode for a CI job that must edit | `plan` is read-only; `acceptEdits` auto-accepts edits; `default` prompts |
| AI reviewer approves AI PRs | A human owner is accountable: required human review, CODEOWNERS, tests as gates |

## Mantras & numbers
Name the binding constraint · simplest proportionate design · deterministic > prompt for must-hold rules · prevent > detect · gate by reversibility and stakes · ZDR ≠ residency · untrusted content is data · calibrate judges on human labels · trials per case · pin and re-baseline on migration · never overstate certainty · 39 skills (6 · 6 · 8 · 7 · 6 · 3 · 3) · permission modes: `default` · `acceptEdits` · `plan` · `auto` · `dontAsk` · `bypassPermissions` · 4 surfaces: Anthropic API · Amazon Bedrock · Google Vertex AI · Microsoft Foundry · 3 runtimes: Messages API loop · self-hosted Agent SDK / headless Claude Code · Claude Managed Agents · Batches ≈ −50%, ≤ 24 h
