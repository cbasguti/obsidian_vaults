---
tags: [ccdv-p, domain5]
---
# 05 Evaluation Engineering & QA (12%)
Back: [[00 Home]] · Telemetry: [[03 Observability & Production Monitoring]] · Incidents: [[04 Advanced Debugging & Incident Response]] · Traps: [[09 Anti-Patterns & Distractors]]

**What this domain tests:** whether your evals deserve the authority you give them. That means offline suites that gate releases and stay valid over time, LLM judges proven against human labels before they gate anything, and online measurement on real traffic with the right metric for each task type. ~8 items (12% of 70). Official Sample Question 2 is from this domain (worked through in 5.2).
**Builds on:** Foundations evals (representative + edge cases, code graders first, LLM judge with a rubric validated against humans, multiple samples for non-determinism). Professional asks: is the eval system itself trustworthy, and what should happen when it isn't?

> [!info] The mental model
> An eval is a **measuring instrument**. Before you trust a reading, you check the instrument: does it agree with ground truth (calibration), does it still discriminate (saturation), has it leaked (contamination), does it cover what users do (coverage)? An instrument that always says "pass" is broken, not reassuring.

---

## 5.1 Evaluation System Design
> Guide: *"Evaluating and designing offline evaluation systems for Claude applications, including golden sets, regression suites, behavioral checks, CI/CD evaluation gates, retrieval precision and groundedness metrics, and release criteria for prompt, model, and agent changes, and maintaining suite validity over time against contamination, saturation, and coverage gaps."*

### The building blocks
**Explained simply:** a golden set says "this is what good looks like". A regression suite says "this broke once, never again". Behavioral checks say "whatever the content, it must always or never do this".

| Component | Contents | Grader | Purpose |
|---|---|---|---|
| **Golden set** | Curated representative + edge cases with reference answers or labels, stratified by segment | Code where possible, calibrated judge otherwise | Measure quality level |
| **Regression suite** | Every past incident and bug, plus variants | Usually code (exact behavior) | Block known failures from returning |
| **Behavioral checks** | Invariants: valid schema, required tool before action, refuses out-of-policy, cites sources, stays in language, no PII echo | Code / deterministic | Catch contract violations cheaply |
| **Retrieval metrics** | Queries with labeled relevant docs | Precision@k, recall@k, MRR/nDCG | Measure the retriever separately from the generator |
| **Groundedness** | Answers + their sources | Claim-level support check (NLI or a calibrated judge), citation validity | Detect unsupported claims |
| **Agent trajectories** | Tasks with a verifiable end state | Outcome check (state, tests pass) + trajectory checks (no forbidden tools, step and cost bounds) | Agent changes |

- **Grader order:** deterministic code → calibrated LLM judge → human review (for calibration samples and high-stakes slices).
- **Measure distributions, not single runs:** run each case k times when outputs vary, and report pass rate with a confidence interval.
- **Separate retrieval and generation metrics.** Low groundedness with high recall@k is a generation problem; low recall@k is a retrieval problem (see [[04 Advanced Debugging & Incident Response]]).

### CI/CD evaluation gates and release criteria
**Explained simply:** a gate is a release rule written **before** you see the results. Otherwise you'll talk yourself into shipping.

```yaml
# eval-gate.yaml (runs on every prompt / model / tool-schema / agent-config PR)
suites:
  behavioral:  {must_pass: 100%}                  # hard invariants
  regression:  {must_pass: 100%}                  # every past incident
  golden:
    metric: judge_pass_rate                        # judge calibrated, kappa >= 0.7
    rule: "candidate >= baseline - 0.01 (95% CI lower bound)"
    per_segment: true                              # no segment may drop > 3 pts
  retrieval:   {recall_at_10: ">= 0.90"}
  cost:        {tokens_per_task: "<= baseline * 1.10"}
  latency:     {p95_ttft_ms: "<= 1500"}
on_pass: progressive_rollout   # shadow → canary 5% → 25% → 100%, auto-rollback on SLO burn
```

| Change type | Release criteria emphasis |
|---|---|
| **Prompt change** | Golden + regression + behavioral, per-segment no-regression, cache impact |
| **Model change / version migration** | Full suite + migration-specific checks (format adherence, tool-use habits, refusal rate, output length, cost per task), shadow traffic before canary |
| **Agent change** (tools, loop, orchestration) | Trajectory evals, task success, step and cost bounds, safety behaviors on adversarial cases |
| **Retrieval change** (chunker, embeddings, index) | Retrieval metrics + end-to-end groundedness |

- Gate on **"no significant regression versus baseline"** and per-segment floors, not only an absolute score.
- Gates feed **progressive rollout with rollback** ([[02 Production Integration, Reliability & Knowledge Grounding]]). Offline evals reduce risk but don't replace canaries.

### Keeping the suite valid over time
| Threat | Symptom | Remedy |
|---|---|---|
| **Contamination** | Eval cases leaked into few-shot examples, prompts, fine-tuning or retrieval corpora; scores inflate without real gains | Keep eval data separate and access-controlled, dedupe eval vs prompt and example sources, rotate a hidden holdout, canary strings |
| **Saturation** | Every candidate passes; the suite can't tell good from better | Add harder and adversarial cases, mine recent production failures, raise the bar, track the headroom left |
| **Coverage gaps** | Production failures in segments the suite doesn't have (new language, feature, tool, tenant type) | Compare the suite's distribution with production traffic; add cases from failure cohorts ([[03 Observability & Production Monitoring]] 3.3) and incidents |
| **Staleness** | Reference answers outdated (policy changed) | Version references, review cadence, owner per suite |
| **Overfitting to the suite** | Prompt tuned until the suite passes; production flat | Train/validation/test split for prompt iteration; untouched final holdout |

> [!tip] Exam signal
> "Suite passes 100% every release, users still complain" → **saturation and/or coverage gap**: add production-failure cases and harder cases. "Scores jumped after adding examples to the prompt" → suspect **contamination**. "Model migration" → **full suite + behavioral migration checks + shadow/canary**, with release criteria set beforehand.

> [!warning] Trap
> Only an aggregate score (hides segment regressions). Criteria chosen after seeing results. Lowering the threshold to make a release pass. Testing retrieval only end-to-end. Never adding incidents to the regression suite. Treating a passing offline suite as proof, with no canary.

---

## 5.2 LLM-as-Judge Engineering
> Guide: *"Analyzing LLM-as-judge evaluator quality against human-labeled data, including calibration, rubric design, bias and position effects, inter-rater reliability, and judge drift across model versions."*

### Calibration against human labels
**Explained simply:** the judge is a model making predictions about quality. You check it the way you'd check any classifier: against labeled ground truth.

1. Build a **calibration set**: a few hundred items labeled by trained humans with the same rubric, stratified across segments and including hard and borderline cases.
2. Measure **human–human agreement first**. That's the ceiling: if experts disagree, the rubric is the problem.
3. Measure **judge–human agreement** with chance-corrected statistics, overall **and per segment**.
4. Check the **confusion pattern**: is the judge lenient (false passes) or harsh? For a gate, false passes are the dangerous error.
5. Only grant **gating authority** once agreement reaches the bar you set ahead of time. Re-check on a schedule and on every judge change.

### Inter-rater reliability: Cohen's kappa
Raw agreement overstates quality when one label dominates. Kappa corrects for chance:

**κ = (p_o − p_e) / (1 − p_e)**, where p_o is observed agreement and p_e is the agreement expected by chance from each rater's label frequencies.

| Worked example (pass/fail, 100 items) | Human pass | Human fail |
|---|---|---|
| **Judge pass** | 70 | 15 |
| **Judge fail** | 5 | 10 |

- p_o = (70 + 10)/100 = **0.80**. Looks good.
- p_e = P(both pass) + P(both fail) = 0.85×0.75 + 0.15×0.25 = 0.6375 + 0.0375 = **0.675**
- κ = (0.80 − 0.675)/(1 − 0.675) ≈ **0.38**. Only fair agreement, and the judge passes 15 items humans failed.
- Rough reading (Landis & Koch convention): < 0.2 slight · 0.2–0.4 fair · 0.4–0.6 moderate · 0.6–0.8 substantial · > 0.8 almost perfect. Set your own bar per use case; a gating judge usually needs substantial.
- For ordinal scores (1–5), use **weighted kappa** or Spearman correlation. For more than two raters, **Fleiss' kappa** or **Krippendorff's alpha**.

### Rubric design
- **Specific, observable criteria** with **anchored levels** ("5 = every claim supported by a cited source; 3 = one unsupported minor claim; 1 = contradicts the source").
- **One dimension per judgment** (accuracy, groundedness, tone separately), not one holistic "quality" number.
- Ask for the **reasoning or evidence before the verdict**, and return **structured output** (score + cited evidence) you can audit.
- Give the judge the **reference answer or source documents** when they exist. Reference-guided judging is far more reliable than open-ended taste.
- Prefer **binary or low-cardinality** scales for gates; fine-grained scales drift more.

### Biases and how to control them
| Bias | What it looks like | Control |
|---|---|---|
| **Position bias** | In pairwise comparison, prefers whichever response is first (or second) | **Randomize order**, or **evaluate both orders and keep only consistent verdicts** (count a flip as a tie) |
| **Verbosity bias** | Prefers longer answers regardless of correctness | Rubric penalizes padding, length-controlled comparisons, check correlation of score with length |
| **Self-preference** | Rates outputs from its own model family higher | Use a judge from a different model or version than the generator where possible, and measure it on the calibration set |
| **Format/style bias** | Rewards markdown, confident tone | Anchored rubric focused on substance; test with style-perturbed pairs |
| **Leniency drift** | Pass rate creeps up without real gains | Track judge pass rate against the human audit sample over time |

```python
def pairwise_judge(a, b, judge):
    v1 = judge(first=a, second=b)            # returns "first" | "second" | "tie"
    v2 = judge(first=b, second=a)            # swapped order
    if v1 == "first" and v2 == "second": return "A"
    if v1 == "second" and v2 == "first": return "B"
    return "tie"                              # inconsistent = position-driven, don't count
# Also log the flip rate: share of pairs where the verdict follows position. High flip rate = unreliable judge.
```

### Judge drift across model versions
- **Pin the judge model ID and the judge prompt version.** A judge upgrade is a measurement change: scores before and after aren't comparable.
- On any judge change: **re-run the calibration set**, compare kappa and the confusion pattern, and re-baseline historical scores (or run old and new judges in parallel for a window).
- Watch for **drift without a change**: pass rate trending while the human audit sample stays flat.

### Worked example: Official Sample Question 2 (judge position bias)
> Paraphrased from the official guide's sample question, not a real exam item.

**Scenario:** a pairwise LLM judge gates prompt releases. For weeks **every candidate passes**, but user-facing quality stays flat. An audit shows the judge agrees with human labels only slightly above 50%, and it **favors whichever response appears first**. What should you do first?

| Step | Reasoning |
|---|---|
| Read the evidence | ~50% agreement on a pairwise task is coin-flip level. Preferring the first slot is **position bias**. If the candidate is always shown first, "always passes" follows directly |
| Name the real problem | The **instrument** is broken, so the gate gives no information. Every release since it was added is effectively unevaluated |
| Correct answer | **Randomize (or swap) response order, re-measure agreement against human labels, and withhold gating authority until agreement is acceptable** |
| Why not "switch to absolute rubric scoring"? | Changes the format without measuring anything. The new judge is just as unvalidated, and it doesn't control the bias you found |
| Why not "use a bigger judge model"? | Bigger isn't the same as calibrated. You'd still need to remove the bias and measure agreement. Spend before diagnosis |
| Why not "lower (or raise) the pass threshold"? | Tuning a threshold on a signal with near-chance validity is meaningless |

**Generalizable rule:** when a judge is suspect, **control the known bias → measure against humans → restore authority only once it's earned.** Until then, gate with code checks and human review.

> [!tip] Exam signal
> "Judge passes everything" / "prefers the first response" → **randomize or swap order, recalibrate against human labels, remove gating authority until agreement is acceptable**. "Judge model upgraded, scores jumped" → **judge drift: re-calibrate, re-baseline**. "High raw agreement but imbalanced labels" → **use kappa, not % agreement**.

> [!warning] Trap
> Assuming a bigger or newer judge is automatically better. Changing the scoring format as the first move. Reporting raw agreement on skewed data. Using the same model as generator and judge without checking self-preference. Upgrading the judge mid-experiment and comparing scores across the change.

---

## 5.3 Online Quality Measurement
> Guide: *"Analyzing quality on live production traffic using online evaluation techniques, including live-traffic sampling, A/B testing, feedback loops, and metric selection matched to task type (extraction, generation, agentic, retrieval-grounded)."*

### Live-traffic sampling and online evaluation
**Explained simply:** offline suites test what you *thought* users would do. Online evaluation scores what they *actually* do.

- **Sample live traffic** (stratified by route, tenant, language, risk tier) and score it **asynchronously** with code checks and a calibrated judge. Keep it off the request path.
- **Privacy applies:** under ZDR or PHI, evaluate in-boundary (within the retention you're allowed), score on redacted content, or rely on metadata and implicit signals.
- **Human audit sample:** a small, steady stream of human labels keeps the online judge calibrated, and doubles as new eval cases.
- **Shadow evaluation:** run the candidate prompt or model on mirrored traffic, score both, and expose no user to the candidate. Useful before an A/B test for risky changes.

### A/B testing LLM changes
| Design choice | Rule |
|---|---|
| Unit of randomization | User or conversation (not request) to avoid mixed experiences and carryover |
| Primary metric | One, decided in advance, matched to task type (table below) |
| Guardrail metrics | Cost per task, p95 latency, refusal rate, escalation rate, safety flags. A win on quality with a guardrail breach isn't a win |
| Sample size and duration | Power analysis up front. Run full weekly cycles. **Don't peek and stop early** unless the test was designed for sequential testing |
| Segments | Check heterogeneity (language, tenant), but pre-register segments to avoid fishing |
| Novelty effects | New behavior can spike engagement temporarily; watch the trend over the test |
| Rollback | Kill switch per arm; auto-stop on guardrail breach |

### Feedback loops
| Signal | Strength | Bias |
|---|---|---|
| Explicit 👍/👎, ratings | Direct | Sparse, skews to extremes and unhappy users |
| Implicit: edits to the output, copy/accept, regenerate, retry, abandonment | Dense, behavioral | Needs interpretation per product |
| Escalation to a human, reopened tickets | Strong failure signal | Lagging |
| Downstream outcomes (ticket resolved, PR merged, tests pass) | Closest to business value | Slow, confounded |

- **Close the loop:** negative feedback → triage queue → labeled cases → golden or regression suite → next release gate.
- Don't train or tune directly on raw feedback without review. It's noisy and can be gamed.

### Metric selection by task type
| Task type | Primary metrics | Graders | Watch out for |
|---|---|---|---|
| **Extraction** | Field-level exact match, precision/recall/F1 per field, schema validity rate | Code against labels | Aggregate accuracy hiding weak fields or doc types; normalize formats before matching |
| **Generation** (summaries, replies) | Rubric scores (accuracy, completeness, tone), pairwise preference, edit distance of user edits | Calibrated judge + human sample | Verbosity and position bias; BLEU/ROUGE poorly track quality |
| **Agentic** | Task success rate on a verified end state, steps/turns, cost and time per task, tool-error rate, human-intervention rate, safety violations | Outcome checks + trajectory checks | Rewarding "looks done" text instead of verified state; ignoring cost per success |
| **Retrieval-grounded (RAG)** | Retrieval precision/recall@k, groundedness (supported-claim ratio), citation accuracy, correct abstention ("I don't know" when unsupported) | Retrieval labels + claim-level support checks | Measuring only answer correctness, so retrieval and generation faults get mixed up |

> [!tip] Exam signal
> "Measure quality on real traffic" → **stratified live sampling + async calibrated judge + human audit sample**. "Is the new prompt better?" → **A/B with a pre-registered primary metric, guardrail metrics, adequate power, no early peeking**. "Which metric for an extraction / agent / RAG system?" → **field-level F1 / task success on verified state / groundedness + recall@k**.

> [!warning] Trap
> One metric for every task type. Using thumbs-up rate as the only quality signal. Randomizing per request in a multi-turn product. Stopping an A/B test the day it looks significant. Declaring a win on quality while cost per task or refusal rate got worse. Online judging that stores content in violation of ZDR.

---

## Key takeaways
- Offline system = **golden set + regression suite (every incident) + behavioral invariants + retrieval and groundedness metrics + agent trajectory evals**.
- **Release criteria are written before the run**: no significant regression versus baseline, per-segment floors, cost and latency guardrails. Then progressive rollout.
- Suites decay: guard against **contamination** (leaks inflate scores), **saturation** (everything passes), **coverage gaps** (production segments missing) and staleness.
- Measure retrieval **separately** from generation, so a RAG failure points at a stage.
- A judge earns gating authority **only after calibration against human labels**. Use **Cohen's kappa** (chance-corrected), not raw agreement, and compare it to human–human agreement.
- Control **position bias** (randomize or swap order, count inconsistent pairs as ties), **verbosity** and **self-preference** bias.
- **Pin the judge model and prompt.** A judge change is a measurement change: recalibrate and re-baseline.
- Sample Q2 pattern: **fix the bias → re-measure agreement → withhold the gate until acceptable**. Not a bigger judge, not a new format, not a new threshold.
- Online: **stratified live sampling, async scoring, human audit stream, A/B with guardrails and no early peeking**, and feedback that flows back into the suites.
- **Metrics follow the task type**: extraction → field F1; generation → calibrated rubric or preference; agentic → verified task success and cost per success; RAG → groundedness and recall@k.

## Related
[[00 Home]] · [[01 Advanced Agent Architecture & Orchestration]] · [[02 Production Integration, Reliability & Knowledge Grounding]] · [[03 Observability & Production Monitoring]] · [[04 Advanced Debugging & Incident Response]] · [[06 Cost & Latency Optimization at Scale]] · [[08 Agent Fleet Operations for Software Delivery]] · [[09 Anti-Patterns & Distractors]] · [[15 Premium Cheat Sheet]]
