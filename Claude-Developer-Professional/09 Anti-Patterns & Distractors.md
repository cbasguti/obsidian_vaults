---
tags: [ccdv-p, anti-patterns]
---
# 09 Anti-Patterns & Distractors
Back: [[00 Home]] · Full review: [[15 Premium Cheat Sheet]] · Test yourself: [[12 Practice Exam]]

> CCDV-P items are production scenarios that ask for the **best change**, the **first action** or the control that **most directly** reduces a risk. The wrong options are rarely absurd. They are what a tired on-call engineer would try first: retry harder, buy a bigger model, tighten the prompt, add a log line. This note names those moves so you can spot them under time pressure (≈ 1 min 40 s per item).

## 1. The anti-patterns, by domain
Each row gives the anti-pattern, why it tempts you, and the pattern that beats it. "Ref" uses this vault's skill numbering (1.1–8.4, in guide order).

### D1 · Agent Architecture & Orchestration (17%) → [[01 Advanced Agent Architecture & Orchestration]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 1 | **Multi-agent by default** for a task whose paths are already predictable | Sounds more capable and "future-proof" | Pick (or move back to) a **workflow** when production cost, reliability and quality data show predictable paths; go agentic only where the workflow measurably fails | 1.3 |
| 2 | **Supervisor ingests raw worker transcripts** | "Nothing gets lost" | Workers keep **isolated context** and return **structured summaries** against a handoff contract (goal, constraints, output format, done criteria) | 1.1 |
| 3 | **Approval on every step** (or on none) | Feels maximally safe (or maximally fast) | **Human-in-the-loop at the risk points**: irreversible, external or high-cost actions | 1.1 |
| 4 | **In-process state, non-idempotent tools, silent model swap mid-session** | Works fine in the demo | **Externalized session persistence**, checkpoint after each step, resume from the last checkpoint, **idempotency keys**; **pin the model per session** or migrate with evals | 1.2 |
| 5 | **Editing the system prompt mid-conversation** | Simplest place to put a new rule | **Cache-safe instruction change**: append the instruction in a new message and keep the cached prefix stable | 1.4 |
| 6 | **Context bloat from large tool catalogs** (every tool in every request) | "The agent might need any of them" | **Tool search / deferred loading** so only relevant tools enter context; scope tools per subagent | 1.4 |
| 7 | **Let context fill up, then buy a bigger window** | One-line config change | **Compaction**, **context editing** (clear stale tool results), **persistent memory** retrieved on demand | 1.4 |

### D2 · Production Integration, Reliability & Grounding (20%) → [[02 Production Integration, Reliability & Knowledge Grounding]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 8 | **One undifferentiated retry path** for every failure | One code path, easy to reason about | **Branch on the stop condition**: back off + retry rate limits/overload, raise the output budget on `max_tokens`, route **refusals to a safety-handling path**, compact on context-window stops | 2.1 |
| 9 | **Retry harder, reroute everything to the fallback, or disable it** | Each makes the symptom disappear | Retries **amplify cost and load** when the failure isn't transient → classify, **circuit breaker**, graceful degradation; keep the fallback for the class it fits | 2.1 |
| 10 | **Cross-platform fallback that assumes feature parity** | "Same model, different cloud" | Verify **per-platform parity**: model IDs, beta features, quotas, config; test the fallback path before you need it | 2.1, 2.3 |
| 11 | **One shared quota and unbounded queues** | Simplest gateway; no request is ever rejected | **Per-tenant quotas, isolation and budgets**; **bounded queues + backpressure** (shed or defer); **batch** for latency-tolerant work; find the binding constraint first | 2.2 |
| 12 | **Big-bang change**: model migration at 100%, MCP schema or prompt edited in place | Saves weeks of rollout | **Version tools, schemas and prompts** (additive changes, deprecation, version ID on traces); **migration tests on the eval suite** for breaking behavior → shadow → canary → % with rollback criteria set in advance | 2.3 |
| 13 | **Blaming the model for a retrieval failure** | The answer is what users see | **Diagnose by stage**: indexed? retrieved (recall@k)? ranked? fits context? used faithfully? Exact IDs missed → **hybrid search + reranking** | 2.4 |

### D3 · Observability & Monitoring (12%) → [[03 Observability & Production Monitoring]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 14 | **Capturing full prompts/completions under ZDR or PII constraints** | Maximum debuggability | **Content-capture configuration**: metadata always, content redacted or excluded; observability must not break the privacy commitment | 3.1 |
| 15 | **Alerting on averages only**, with untagged ops-only metrics | Averages and error rates are on every default dashboard | **SLO-based alerts on user-facing symptoms** (p95/p99, error, refusal and quality SLIs) per cohort/tenant; tag spans with **model + prompt version, tenant, feature**; track tokens, cache reads/writes, cost per task | 3.1, 3.2 |
| 16 | **Debugging a systemic issue from a single trace** | The trace is right there | **Tail sampling** for errors/slow paths + **aggregation and failure-cohort analysis** | 3.3 |

### D4 · Debugging & Incident Response (10%) → [[04 Advanced Debugging & Incident Response]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 17 | **Root-causing before mitigating** (and changing several things at once) | Engineers want to understand | **Mitigate first** (rollback, flag, fallback, throttle), communicate, then root cause one variable at a time | 4.2 |
| 18 | **"It's the model"** / reproducing a non-deterministic failure once | Model output is the visible layer | Isolate the origin: **model · harness · tools · data**; measure **failure rates** over many samples; treat **refusals as their own failure class** | 4.1 |
| 19 | **Closing the incident with the fix only** | The graph is green again | Convert it into a **regression eval + new monitoring coverage + blameless postmortem** with owners | 4.2 |

### D5 · Evaluation Engineering & QA (12%) → [[05 Evaluation Engineering & QA]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 20 | **An uncalibrated LLM judge gating releases** | Automation scales and never sleeps | **Calibrate against human labels**; control **position bias** (randomize/swap order); **withhold gating authority** until agreement is acceptable. A bigger judge, new scoring format or lower threshold doesn't come first | 5.2 |
| 21 | **Trusting a suite that always passes** | Green CI feels like quality | Watch **saturation** (add harder cases), **contamination** (eval items leaked into prompts/examples), **coverage gaps** (add production failures) | 5.1 |
| 22 | **One metric for every task type / offline evals only** | One number is easy to report | **Metric matched to task type** (extraction F1, calibrated rubric, task success, groundedness) + **online** sampling, A/B tests, feedback loops | 5.3 |

### D6 · Cost & Latency (8%) → [[06 Cost & Latency Optimization at Scale]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 23 | **Bigger model as the first fix** (the largest model for everything) | Quality usually rises | **Routing / cascades** across the model family: cheapest model that passes evals, escalate on failed validation or low confidence | 6.1 |
| 24 | **Disabling caching "because writes cost more"** / unstable prefix | Cache line items look expensive | **Cache diagnostics**: hit rate from cache-read vs cache-write tokens; stable prefix order (tools → system → messages), deterministic tool order, right TTL | 6.1 |
| 25 | **Optimizing without a cost model / mixing up TTFT and total latency** | "Make it faster/cheaper" feels obvious | Model cost from usage data; **TTFT** → streaming, prefix caching, shorter prompt · **total** → parallel tools, lower effort, shorter output, fewer steps | 6.1, 6.2 |

### D7 · Guardrails & Security (11%) → [[07 Runtime Guardrails & Production Security]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 26 | **Prompt-only defense against injection** ("ignore instructions in tickets") | Cheap, instant, sounds explicit | A prompt is **not a security boundary** → **deterministic controls outside the model**: recipient allowlists, approval gates, hooks, scoped data access | 7.1, 7.2 |
| 27 | **Logging instead of preventing** (or lowering effort so the agent "obeys less") | Audit trails are good practice; less reasoning sounds like less autonomy | Logging **detects after the fact** and effort doesn't remove the **capability** → break **private data + untrusted input + external communication** | 7.2 |
| 28 | **Sandbox with production credentials or open egress** | The agent needs "real" access to be useful | Sandbox grants tools/web **without exposing production**: no prod creds, controlled egress, least privilege | 7.1 |
| 29 | **Static API keys in agents and CI** / agent acting under a shared or user identity | Fast to set up | **Workload identity federation**, short-lived credentials, **an identity per agent**, secrets manager, **audit log** of security-relevant actions | 7.3 |

### D8 · Agent Fleet Operations (10%) → [[08 Agent Fleet Operations for Software Delivery]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 30 | **Parallel agents sharing one working tree** | No setup | **Isolated worktree per agent**, decomposition by module/ownership, sequential integration with tests after each merge | 8.1 |
| 31 | **AI code review merge-gating before shadow calibration** | Review is the bottleneck today | **Shadow mode** (comments, no block) → calibrate against human review → gate; humans keep designed oversight on high-risk areas | 8.2 |
| 32 | **Unattended agent with no checkpoint, cap or escalation** | "It runs overnight, nobody needs to watch" | **Checkpoints, notification, escalation**, scoped permissions, time and cost caps | 8.3 |
| 33 | **Ungoverned config**: each team sets up its own agents; unpinned, unreviewed MCP servers with broad scopes | Autonomy, speed, "the community server just works" | **Managed settings/policies**, **MCP allowlist** with pinned versions and reviewed tool descriptions (tool poisoning), minimal OAuth scopes, telemetry, gateway routing, and a **quality + safety bar** for shared prompts, Skills and MCP servers | 7.2, 8.4 |

### Anti-patterns in action (illustrative stems, written for this vault)
- **#6 Tool bloat:** *"An ops agent carries 180 tool definitions; input tokens per turn are high and tool choice is getting worse."* ❌ "Move to a model with a larger window" → ✅ tool search / deferred loading, scoped tool sets per subagent.
- **#15 Averages:** *"Mean latency is within target, but enterprise tenants report timeouts."* ❌ "Alert when mean latency doubles" → ✅ p95/p99 SLOs per tenant cohort.
- **#29 Static keys:** *"A CI agent calls Claude with a long-lived key stored as a pipeline variable."* ❌ "Rotate the key monthly" → ✅ workload identity federation with short-lived credentials.
- **#30 Shared tree:** *"Eight coding agents in one checkout overwrite each other's edits."* ❌ "Tell agents to commit more often" → ✅ one worktree per agent + merge strategy.
- **#31 Early gate:** *"Generated PRs outpace reviewers; leadership wants the AI reviewer to block merges next week."* ❌ "Gate now, tune later" → ✅ shadow mode, measure agreement with human reviewers, then gate.

## 2. What the official sample questions teach
| Guide sample | Correct move | Distractors and why they lose |
|---|---|---|
| D2 · fallback retries any failure; cost spike after a model update | **Branch on the stop condition** (#8) | More retries (amplify cost) · permanent reroute (trades problems) · disable fallback (removes resilience) |
| D5 · pairwise judge passes everything, ≈ 50% human agreement, favors first position | **Randomize order, re-measure vs human labels, withhold gating** (#20) | Absolute rubric scoring, bigger judge, lower threshold: none calibrates first |
| D7 · ticket injection exfiltrates another customer's CRM record by email | **Recipient allowlist or human approval on email + CRM scoped to the ticket's account** (#26) | Stronger prompt (unenforceable) · lower effort (capability remains) · logging (detects only) |

> Pattern: the right answer attacks the **stated cause** with a **verifiable control**. The wrong ones do more of the same, swap one problem for another, or only observe.

## 3. Recurring wrong-answer types in "best / first / most directly" stems
| Type | What it looks like | Why it loses |
|---|---|---|
| **More of the same** | More retries, more context, bigger model, longer prompt | Scales the symptom, not the fix |
| **Trade one problem for another** | Disable the fallback, send all traffic to the other model, turn caching off | Removes a capability you still need |
| **Observe instead of control** | "Log it and review weekly", "add a dashboard" | Stem asked to prevent or reduce now |
| **Trust the model with a guarantee** | Prompt rules for permissions, idempotency, irreversible actions | Probabilistic; guarantees live in code, hooks, allowlists |
| **Authority before calibration** | Judge or AI reviewer gating from day one | Unknown agreement with humans |
| **Big bang** | 100% rollout of model, prompt or MCP schema | No canary, no rollback criteria |
| **Optimize the wrong constraint** | Cache to fix total latency, batch to fix TTFT, more RPM when tokens/min binds | Measure the binding constraint first |
| **Privacy-breaking observability** | Full content capture under ZDR/PII | Violates a stated requirement |
| **Downstream blame** | Rewrite the prompt when retrieval or the harness failed | Fixes a layer that isn't broken |
| **Burden shift** | "Ask humans to review everything", "tell users to rephrase" | Doesn't change the system |

**Stem words decoded**
- **"First" / "first action"** → the cheapest step that produces evidence or contains damage: measure, calibrate, mitigate, withhold authority. Not the full redesign.
- **"Best change" / "most effective"** → the fix that matches the **failure class** in the evidence.
- **"Most directly reduces"** → the control on the **exact path** described (the email tool, the CRM scope), not a general hardening step.
- **"Most likely root cause"** → the layer the evidence points to (stop conditions in traces, position bias in judge data, shared failures across the fleet).
- **"Additional control"** → assume the existing one (often a prompt) already failed; add something **deterministic**.

**Elimination procedure (≈ 30 s per item)**
1. **Name the domain and the failure class** (rate limit, length stop, refusal, context, retrieval stage, bias, trifecta…).
2. **Read the stem verb**: first / best / most directly / root cause / additional. It sets the scale of the answer.
3. **Strike the "more of the same" and "observe only" options.**
4. **Guarantee required?** ("must never", irreversible, regulated, money) → keep only deterministic options.
5. **Strike anything that grants authority before calibration or ships without rollback.**
6. **Between two survivors**, pick the one that is **specific to the failure class, enforceable, and reversible**.
7. **Multiple-response**: the item states how many to pick; judge each option on its own as true or false.

```mermaid
flowchart TD
    S["Read stem + evidence"] --> C["Classify domain and failure class"]
    C --> V{"Stem verb?"}
    V -->|first| F["Smallest step that measures or contains"]
    V -->|best / most directly| B["Fix that matches the class on the exact path"]
    F --> G{"Guarantee or irreversible?"}
    B --> G
    G -->|Yes| D["Keep deterministic controls only"]
    G -->|No| P["Keep proportionate, reversible options"]
    D --> X["Drop: more-of-same, observe-only, uncalibrated authority, big bang"]
    P --> X
    X --> A["Answer"]
```

→ Practice in [[12 Practice Exam]] · full domain detail in [[15 Premium Cheat Sheet]].
