---
tags: [ccar-p, domain6]
---
# 06 Stakeholder Communication & Lifecycle Management (7%)
Back: [[00 Home]] · Artifacts: [[08 Artifact Review Playbook]] · Traps: [[09 Anti-Patterns & Distractors]] · Delta: [[16 Foundations vs Professional]]

**What this domain tests:** whether you can read the **documents around a Claude system** — discovery notes, draft SLAs, architecture decision records, handoff packages — and find the commitment that can't be met, the trade-off that isn't stated, or the gap that would block the receiving team (≈4 scored items, 60 × 7%; halved from v1.0's 14%). Only 3 skills: **cheap points**.
**Skills:** 6.1 Unsupportable commitments in requirements and SLAs · 6.2 Architecture decision records · 6.3 Operational handoff completeness

> [!info] The one rule for this domain
> **Commit only to what you can measure, on a population you've agreed, with a fallback for where the model is weak.** A probabilistic system gets probabilistic, per-segment commitments, explicit residual risk, and named owners — never certainty.

> [!note] Foundations refresher (assumed)
> From CCAR-F: model outputs are non-deterministic; self-reported confidence is poorly calibrated; **stratified human review** catches errors aggregate accuracy hides; escalation paths for cases the model shouldn't decide. CCAR-P turns these into **contract language** and **documentation**.

---

## 6.1 Unsupportable Commitments in Requirements and SLAs
> Guide (paraphrased): identify a commitment in **discovery notes or a draft SLA** that the proposed architecture **cannot meet**, and specify the **requirement clarification or architectural change** that resolves it.

### Commitments that can't be supported
| Commitment in the draft | Why it's unsupportable | Resolution |
|---|---|---|
| "**100% accuracy**" / "never makes mistakes" / "no hallucinations" | A probabilistic system has a non-zero error rate | Measured accuracy target on an **agreed eval set** + **human review** for the remainder or the weak segments |
| "**99.9% accuracy** on all documents" | Aggregate over every document type; weak segments (handwritten, rare languages) can't reach it | **Per-segment SLAs**: e.g. 98% on typed invoices, human review on handwritten |
| "Same answer every time" | Outputs vary run to run | Commit to **consistency on structured fields** (schema, validated values) or a measured agreement rate |
| "Responds in < 300 ms" with a top-tier model + RAG + tools | Latency budget can't fit the call pattern | Clarify **which latency** (TTFT vs complete, p95 not max); change the architecture (streaming, smaller tier, precomputation) |
| "99.99% availability" on a single provider/region | Exceeds what the dependency offers | **Fallback routing** / degraded mode, or a lower SLA aligned to dependencies |
| "Fully automated, no human review" for high-stakes decisions | Conflicts with reversibility/stakes ([[05 Governance, Safety & Risk Management]] 5.4) | HITL on the high-stakes path; automation elsewhere |
| "Always uses the latest model" + "behavior never changes" | Mutually exclusive | **Pin** versions; migration process with re-baselining ([[04 Evaluation, Testing & Optimization]] 4.7) |
| "Accuracy guaranteed by model confidence > 0.9" | Self-reported confidence isn't calibrated | Deterministic validators, calibrated judges, human review sampling |

### The four resolution tools
1. **Agreed measurement**: which eval set, which metric, which population, how often, who measures. "Accuracy" without these is not a commitment.
2. **Per-segment SLAs**: different targets per document type / language / risk tier, matched to measured performance.
3. **Human review for weak segments** (and below thresholds set by deterministic checks): the *process* meets the target, not the model alone.
4. **Architectural change** when the commitment is reasonable but the design can't meet it (latency → streaming/tier; availability → fallback).

### Worked mini-example
**Draft SLA:** "The extraction service will achieve 99.9% field accuracy on all supplier invoices."
**Eval results:** typed PDFs 99.2%, scanned 96.5%, handwritten 81%.
- Unsupportable: one aggregate 99.9% target across segments; even typed PDFs don't reach it.
- Revision: "Field accuracy measured monthly on a stratified sample of 1,000 production invoices: ≥ 99% typed, ≥ 96% scanned; handwritten invoices are routed to **human review**; **end-to-end** (model + review) accuracy target 99.5%." Owners and measurement method named.

🎯 Exam signal: "100% / 99.9% / never / always / guaranteed" in a requirement → **unsupportable**; answer = **agreed measurement + per-segment targets + human review for weak segments** (or the architectural change that meets a reasonable target). Wrong: "use the biggest model so it can meet 100%", "add a prompt instruction to always be accurate".

---

## 6.2 Architecture Decision Records
> Guide (paraphrased): evaluate a draft ADR against a **stakeholder constraint it fails to address**, and select the revision that makes the **trade-off and its residual risk explicit** without **overstating certainty about model behavior**.

### ADR structure
| Section | Must contain | Typical gap |
|---|---|---|
| **Context** | Problem, **all binding stakeholder constraints** (legal, security, finance, ops), assumptions | The legal/residency or budget constraint isn't listed, so the decision ignores it |
| **Decision** | What was chosen, scoped precisely | Vague ("use Claude") |
| **Alternatives considered** | Options and **why each was rejected** against the constraints | Only the winner described |
| **Consequences** | Positive **and negative**, including the trade-off accepted | Only benefits listed ("no trade-off") |
| **Residual risk** | What can still go wrong, likelihood/impact, **owner, monitoring, trigger to revisit** | Missing, or "risk eliminated" |
| Status / date / deciders | Accountability and versioning | — |

### Language: overstated vs calibrated
| ❌ Overstated certainty | ✅ Calibrated |
|---|---|
| "The model will always extract the correct clause." | "On a 400-case stratified eval, clause recall was 97% (95% CI 95–98%); misses concentrate on scanned contracts, which are routed to review." |
| "Prompt injection is prevented by the system prompt." | "Injection risk is reduced by tool scoping and egress allowlists; residual risk: content-only manipulation of summaries, monitored via sampled review." |
| "Hallucinations are eliminated by RAG." | "Grounding checks reduce unsupported claims to 0.8% on the eval; residual unsupported claims are flagged before display." |
| "No trade-off: we get residency and the newest features." | "Residency requires the cloud surface; we accept feature lag behind the first-party API." |

### Worked mini-example
**Draft ADR:** "Decision: deploy on the first-party API with a hosted agent runtime for fastest feature adoption. Consequences: faster delivery, less ops work." **Stakeholder constraint (from legal):** model inputs must stay in the firm's cloud boundary.
- Gap: the **context omits the residency constraint**; alternatives don't include the cloud surface; consequences hide the trade-off.
- Revision: add the constraint to Context; **change the decision** to the in-boundary cloud surface (the constraint binds — see official Sample 1 in [[01 Solution Design & Architecture]]); list the rejected first-party option and why; Consequences: **feature lag and team-owned runtime/session state**; Residual risk: a needed feature may be unavailable on the surface — owner, review date, trigger to revisit.

🎯 Exam signal: "draft ADR + stakeholder constraint" → the revision that **adds the constraint to context, states the trade-off as a consequence, and records residual risk with an owner** — in **measured, probabilistic language**. Wrong: an ADR claiming certainty or no trade-off, or one that "addresses" the constraint with a prompt.

---

## 6.3 Operational Handoff Completeness
> Guide (paraphrased): identify the **missing assumption, dependency, or runbook element** in a handoff package that would **block the receiving team** when the Claude system enters operation, and specify the documentation that closes the gap.

### The handoff package
| Element | Contents | If missing, the receiving team… |
|---|---|---|
| **Assumptions** | Expected traffic mix, languages, document types, volumes, context sizes, quality targets per segment | …can't tell when production has drifted outside what was validated |
| **Dependencies** | Deployment surface + region, model IDs, MCP servers, retrieval index + refresh job, external APIs, quotas/rate limits, secrets and their rotation, Skills/plugins and versions | …can't diagnose outages or plan renewals/quota increases |
| **Runbooks** | Step-by-step for known incidents: rate-limit storms, provider outage/fallback, retrieval index stale, cost spike, injection attempt, refusal spike | …improvises during incidents |
| **Eval suite** | Golden/regression/safety suites, how to run, baselines, pass thresholds, judge model + prompt (pinned) and calibration data | …can't safely change prompts or migrate models |
| **Monitoring and alert thresholds** | Dashboards, SLIs (quality sample, latency p95, cost per task, cache hit rate, refusal rate, tool error rate), **numeric thresholds and who gets paged** | …finds out from customers |
| **Rollback** | How to revert prompt/model/config/index versions, feature flags, tested procedure | …can't undo a bad release |
| **Model-version pinning + migration plan** | Pinned IDs, deprecation dates, migration procedure | …is surprised by a retirement or silent drift |
| **Ownership** | Named owners per component (prompts, evals, index, tools, on-call), escalation contacts, decision rights | …has nobody to ask, nothing gets fixed |

### Worked mini-example
A handoff package contains architecture diagram, prompts, a deployment script, a dashboard link and an eval suite. The receiving team asks: "The retrieval index is rebuilt nightly by a job in the delivery team's account — who owns it after handoff, and what do we do when it fails?"
- Missing: **dependency + ownership + runbook** for the index refresh job. Without it, stale retrieval will degrade answers silently.
- Close the gap: dependency entry (job, schedule, account, credentials), transfer of ownership, runbook for a failed/stale rebuild, and an **alert** on index age.

🎯 Exam signal: "what blocks the receiving team?" → look for the item without which they **can't operate, detect, recover or change** the system: an undocumented dependency, missing alert thresholds, no rollback, no eval suite/baseline, unpinned model, no owner. Wrong: more architecture prose, a slide deck, "the vendor will support it".

---

## Common distractors
| Distractor | Why it's wrong | Right move |
|---|---|---|
| Accept "100% accurate" and pick the largest model | No model makes a probabilistic system deterministic | Measured, per-segment targets + human review (6.1) |
| One aggregate SLA across all segments | Hides weak segments | Per-segment SLAs (6.1) |
| "Model confidence ≥ 0.9 guarantees accuracy" | Not a calibrated control | Validators, review sampling (6.1) |
| ADR that lists only benefits | Trade-off hidden | Consequences incl. negatives, residual risk (6.2) |
| "The model will always / never…" in an ADR | Overstated certainty | Measured results, CIs, residual risk (6.2) |
| Handoff = diagram + code | Can't operate it | Assumptions, dependencies, runbooks, evals, alerts, rollback, pinning, owners (6.3) |
More traps: [[09 Anti-Patterns & Distractors]] · reviewing documents in stems: [[08 Artifact Review Playbook]].

## ✅ Self-check
1. Rewrite "the assistant will never give a wrong answer" into a supportable commitment.
2. Name the four tools for resolving an unsupportable commitment.
3. List the five content sections of an ADR and the typical gap in each.
4. Turn "RAG eliminates hallucinations" into calibrated ADR language.
5. Name eight elements of a complete handoff package. Which one is missing if the team "finds out about failures from customers"?
→ Practice in [[12 Practice Exam]] (D6 items).
