---
tags: [ccar-p, artifacts]
---
# 08 Artifact Review Playbook
Back: [[00 Home]] · Traps: [[09 Anti-Patterns & Distractors]] · Full review: [[15 Premium Cheat Sheet]]

> [!tip] Why this note exists
> CCAR-P has **no scenario bank** (CCAR-F had 6). The guide asks you instead to "practice reviewing artifacts produced by others, including architecture diagrams, configuration files, logs and traces, evaluation results, and code, since exam scenarios present such artifacts and expect you to reason from them." Many skills are phrased the same way: *identify the component that fails first*, *identify the instrumentation gap*, *identify the missing runbook element*. This note gives one reading procedure per artifact type, so you look for the decisive detail first.

---

## 1. The universal procedure (≈ 30 s before you read the options)
1. **Read the question line first.** What is asked: the root cause, the *first* thing to fail, the *missing* element, the *best* change, or the control that *evidences* an obligation?
2. **Underline the constraints in the stem.** Residency, SLA (p95/p99), cost ceiling, quality floor, call volume, "irreversible", "must", "regulated", "multi-tenant", "unattended".
3. **Scan the artifact for the one detail that contradicts a constraint.** A credential scope that's too broad, a timeout shorter than the tool's run time, a metric that isn't measured, a cache breakpoint after dynamic content, a gate in the wrong place.
4. **Predict the answer category** before reading options: *deterministic control*, *architecture change*, *measurement change* or *documentation change*.
5. **Eliminate** options that act on a component the artifact shows is healthy, or that only detect what must be prevented.

> 🎯 The decisive detail is almost always **in the exhibit**. If an option relies on something the artifact doesn't show, such as a model "trying harder", be suspicious.

---

## 2. Architecture diagrams (skills 1.2, 1.4, 1.6, 3.6, 5.2, 5.5)
Trace the diagram along four lines:

| Trace | Question to ask | Typical failure you'll find |
|---|---|---|
| **Data path** (input → processing → output → feedback) | Where does each piece of data go, and who sees it? | Model inputs leave the residency boundary; tenant data mixed in one index; PII reaches logs |
| **Trust path** | Where does untrusted content enter the context? | Retrieved docs, tool results, MCP responses or a third-party Skill feed an agent that also has write or egress tools |
| **Identity path** | Whose credential does each call use? | One shared service account for all users (confused deputy); long-lived tokens in config |
| **Control path** | Who decides the next step, and where are the gates? | Gate before every step (stalls) or none before the irreversible one; orchestrator with no error path back from subagents |

- **"Component that fails first under load"** → look for the single synchronous dependency, the shared rate limit, the stateful in-process session, or the context that grows per turn.
- **"Fails first under a trust condition"** → look for the component that both reads untrusted input **and** holds a privileged tool.
- **Orchestrator/subagent diagrams** → check three seams: **task boundaries** (overlap or gaps), **control flow** (who retries, what happens on a subagent error), **result synthesis** (does the orchestrator receive structured results with sources, or raw dumps?).

## 3. Configuration files (skills 3.1, 3.2, 3.7, 3.8, 7.1, 7.2)
| Look at | Red flag | Usual fix |
|---|---|---|
| Tool lists per agent/subagent | Write/delete/payment tools on a read-only role; overlapping tools | Remove or scope down (least privilege, minimal footprint) |
| Credentials | Secrets inline, broad scopes, one token for all tenants or users | Secrets manager / env expansion, per-user identity propagation, scoped short-lived credentials |
| MCP servers | Many servers loaded into every request; unvetted community server with write access | Progressive discovery / tool search; vet or replace; restrict the server's scope |
| Retry settings | Retry on every error, no jitter, no cap, retries on a **side-effecting** call without a key | Classify errors; backoff with jitter; **idempotency key**; fallback route |
| Timeouts | Client timeout shorter than tool execution | Idempotency first (the retry is what duplicates); then tune the timeout |
| Claude Code settings | `bypassPermissions` in unattended CI; team-editable settings for a must-hold control; hooks only in personal settings | Managed settings for central controls; scoped permission mode; hooks shipped in the plugin |
| Cache configuration | Breakpoint placed after per-request content; timestamps or user IDs at the top of the prompt | Stable content first (tools, system, documents), dynamic content last |

## 4. Logs and traces (skills 3.4, 4.5, 3.8, 4.6)
Read a trace in this order: **request → retrieval → model call → tool calls → subagents → output → post-processing**. Ask at each hop: *was the input right? was the output right?* The first hop with a correct input and a wrong output is the root cause.

| Trace signature | Root cause class | Corrective action |
|---|---|---|
| Right documents retrieved, answer contradicts them | **Hallucination / prompt** (grounding instruction, citation requirement) | Require quoting/citations, groundedness eval |
| Right answer exists in the corpus but wasn't retrieved | **Retrieval failure** | Chunking, contextual retrieval, hybrid search, reranking, query rewriting |
| Inconsistent format or scope across similar inputs | **Prompt underspecification** (2.2) | Constrain scope and format, add examples |
| Tool returned an error or empty result that the model treated as "no data" | **Tool error handling** | Structured errors; distinguish access failure from empty result |
| Subagent output fine, final answer misses it | **Synthesis** step in the orchestrator | Structured handoff, coverage check |
| Quality dropped right after a model version change, same prompts | **Model mismatch / migration** (4.7) | Pin, re-tune, re-baseline |
| Duplicated side effects after timeouts | **Non-idempotent retry** (sample 2) | Idempotency key |
| 429 bursts at the top of each hour | **Rate-limit pattern / scheduling** | Smoothing, queueing, backoff with jitter, quota planning |
| Failure only visible in user complaints | **Monitoring gap** (3.4) | Add the signal that would have caught it (e.g. groundedness sampling, per-tenant error rates, tool-error rates) |

> 🎯 "The failure went undetected" → the answer is a **new signal**, not a fix to the failure. Pick the metric that would have shown *this* failure, at the right granularity (per tenant, per tool, per segment).

## 5. Evaluation results (skills 4.1–4.4, 4.7, 5.6)
| Look at | Red flag | What it means |
|---|---|---|
| Which **dimensions** are measured | Only accuracy; no groundedness, latency, cost, safety or security | The failure that reached production lives in the missing dimension (4.1) |
| **Population** | Eval set from last year, synthetic only, or one segment | Doesn't cover the deployed distribution (4.2) |
| **Aggregate vs segments** | 95% overall, 70% on one document type, language or group | Aggregate hides a failing segment; possible bias (5.6) |
| **Judge vs human agreement** | Judge prefers longer answers or the first option; judge from the same model family scores its own outputs higher | Verbosity, position or self-preference bias; drift over time (4.3) |
| **Trials** | One run per case, a 2-point difference declared a win | Can't separate the effect from run-to-run variance (4.4) |
| **Comparison design** | Configurations tested on different case sets | Not interpretable; use paired comparison on the same cases |
| **Migration regression table** | New version passes on average but fails a critical slice | Pin or defer within the deprecation timeline, re-tune prompts, re-baseline (4.7) |

## 6. Code (skills 3.8, 5.1, 5.2, 7.3)
- **Retry wrappers**: does it retry non-retryable errors? Does it retry side effects without an idempotency key?
- **Tool handlers**: is authorization checked **at the tool boundary** with the end user's identity, or only in the prompt?
- **Content handling**: is retrieved or tool content concatenated into the instruction section, or marked as data? Can model output trigger egress (URLs, emails) without constraints?
- **Guardrails**: is a check placed before the risky action, or after it (logging only)?
- **AI-generated code process**: who approves the merge? Is there a required human reviewer who owns the change?

## 7. Business documents (skills 6.1–6.3, 1.5)
| Document | What to look for |
|---|---|
| **Discovery notes / draft SLA** | Commitments a probabilistic system can't meet: "100% accurate", "never hallucinates", a single SLA over segments with very different measured accuracy, latency targets the chosen tier/runtime can't hit. Fix: clarify the requirement (per-segment SLA, human review path, agreed measurement) or change the architecture |
| **Architecture decision record** | Missing alternatives, missing trade-off, **no residual risk**, a stakeholder constraint (legal, security, budget) not addressed, overstated certainty ("the model will always…"). Fix: state the trade-off, the residual risk and how it will be monitored |
| **Handoff package** | Missing assumptions (volumes, data sources), dependencies (model version pin, deprecation date, MCP servers, credentials owner), runbook steps (rollback, rate-limit response, escalation contacts), eval suite and alert thresholds. Fix: the specific missing document that would block the receiving team |
| **Feature proposals vs value pillars** | Which proposal moves the stated pillar (efficiency, transformation, productivity, solution cost, performance SLA) within the ceiling? |

---

## 8. Practice drill
For each domain note, take one worked example and do the procedure in §1 out loud:
1. What's asked? 2. Which constraint binds? 3. Which detail in the artifact breaks it? 4. Which answer category? 5. Which options can you eliminate without reading them twice?

Then do the artifact-heavy items in [[12 Practice Exam]] under time (≈ 1:43 each).

## ✅ Self-check
1. In a trace, how do you tell a retrieval failure from a hallucination?
2. A failure "went undetected for three weeks". What kind of answer are you looking for?
3. Name three red flags in a Claude Code settings file used by unattended CI.
4. An eval shows 94% overall accuracy. What two things do you check before trusting it?
5. What makes an ADR incomplete from a stakeholder's point of view?
