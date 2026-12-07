---
tags: [ccar-p, domain4]
---
# 04 Evaluation, Testing & Optimization (17%)
Back: [[00 Home]] · Artifacts: [[08 Artifact Review Playbook]] · Traps: [[09 Anti-Patterns & Distractors]] · Delta: [[16 Foundations vs Professional]]

**What this domain tests:** whether your evaluations **deserve the decisions they drive**. You read an eval suite, a judge's results, an experiment, a trace or a telemetry table, and you find the missing metric, the biased judge, the noisy comparison, the real root cause, the cost hotspot, or the right migration response (≈10 scored items, 60 × 17%).
**Skills:** 4.1 Evaluation coverage gaps · 4.2 Deriving evaluations from business processes · 4.3 LLM-as-judge design and bias · 4.4 Experimental design for configuration comparison · 4.5 Root-cause isolation from logs and traces · 4.6 Cost and latency optimization · 4.7 Model version migration

> [!info] The mental model
> An eval is a **measuring instrument attached to a decision**. Which decision does it support (4.2)? Does it measure the dimension that failed (4.1)? Is the instrument sound — unbiased judge (4.3), enough trials to beat noise (4.4)? Debug (4.5), optimize (4.6) and migrate (4.7) the same way: **change one thing, measure on the deployed distribution, keep the quality floor**.

> [!note] Foundations refresher (assumed)
> From CCAR-F: representative + edge-case test sets, code graders before LLM judges, rubric-based judges **validated against human labels**, **multiple samples per case** because outputs are non-deterministic, **stratified human review** of a sample, and **independent / multi-pass review** (a separate instance reviews, not the generating session). CCAR-P asks you to *diagnose* these when they are missing or misapplied. Delta: [[16 Foundations vs Professional]].

---

## 4.1 Evaluation Coverage Gaps
> Guide (paraphrased): after a failure **reached production**, analyze the existing suite to find which **metric dimension** (accuracy, groundedness, latency, cost, safety, security) or **grading target** was missing, and specify the metric that would have caught it pre-release.

### The six dimensions and what "missing" looks like
| Dimension | Typical metric | Production failure that reveals the gap |
|---|---|---|
| **Accuracy** | Exact match, field-level F1, task success on verified end state | Wrong amounts on a document type absent from the set |
| **Groundedness** | Supported-claim ratio, citation validity, correct abstention | Fluent answers citing passages that don't say that |
| **Latency** | p95/p99 TTFT and end-to-end, per route | Quality passes, but p95 blows the SLA at real context lengths |
| **Cost** | Tokens per successful task, cache hit rate, turns per task | New prompt doubles agent turns; quality flat, bill doubles |
| **Safety** | Policy-violation rate, refusal rate on legitimate requests | Upgrade starts refusing valid medical-billing questions |
| **Security** | Attack success rate on an injection suite, cross-tenant leak checks | A poisoned document makes the agent call a write tool |

### Grading targets: *what* is graded
A suite can measure the right dimension on the **wrong object**.

| Grading target | Catches | Misses if it's the only target |
|---|---|---|
| **Final output text** | Wrong answers, tone, format | Unsafe/wasteful tool calls behind a good-looking answer |
| **Trajectory** (intermediate steps) | Wrong or forbidden tool, loops, skipped verification | Final-answer quality |
| **End state** (DB row, ticket, test result) | "Says done but didn't do it" | Cost and safety of the path |
| **Retrieval stage** | recall@k, precision@k | Generation unfaithful to good context |
| **Per-segment slice** | Weak language, tenant, document type | — (aggregates hide these) |

**Method:** classify the incident by **dimension** (wrong, unsupported, slow, expensive, harmful, exploited?) → did the suite measure it? → on which **target** and **slice**? → specify **metric + target + threshold** that would have failed the release, and add the incident as a **regression case**.

### Worked mini-example
**Incident:** a claims-assistant release passed a 500-case suite at 96% accuracy (judge on final answers). In production, the agent began issuing `update_claim` calls on read-only questions; answers still looked fine.
- Dimension: **security/safety of actions** (and cost). Target that was missing: **trajectory** — the suite only graded final text.
- Fix: add a **trajectory check** (no write tool on read-only intents, code-graded) with a 100% must-pass threshold, plus the incident cases in the regression set.

🎯 Exam signal: "suite passed, production failed on X" → name **the dimension of X**, then ask **what was graded** (output vs trajectory vs end state vs retrieval) and **which slice was missing**. The answer is a *specific metric on the missing dimension/target*, not "add more test cases" or "a bigger judge".

---

## 4.2 Deriving Evaluations from Business Processes
> Guide (paraphrased): decide which **portion of a business process** is a valid evaluation for the **decision** it must support (model change, prompt change, release gate), derive the **success criterion from the business outcome**, and choose the **test-methodology mix** that covers the **deployed distribution**.

### Start from the decision, not the metric
| Decision | What the eval must show | Valid portion of the process | Methodology emphasis |
|---|---|---|---|
| **Prompt change** | No regression on the step the prompt controls | That step, upstream inputs **held fixed** (recorded retrieval/tool outputs) | Paired offline comparison (4.4), regression + behavioral checks |
| **Model change** | Same or better outcome at acceptable cost/latency | Every model-driven step end to end, plus format/tool-use behavior | Full suite + migration checks + shadow (4.7) |
| **Release gate** | The *whole system* meets the business threshold on today's mix | End to end on the **deployed distribution**, incl. human hand-offs | Pre-registered thresholds, per-segment floors, canary |

- A **portion** is a valid eval only if the rest of the process is **held fixed** or irrelevant to the decision: a summarizer prompt change needs no end-to-end run; a model swap does.

### Success criterion from the business outcome
| Business outcome | Weak proxy (distractor) | Criterion derived from the outcome |
|---|---|---|
| Fewer chargebacks from wrong refunds | "Judge rates replies ≥ 4/5" | Refund-decision accuracy vs policy, **false-approve rate ≤ X** on the refund segment |
| Agents resolve tickets without escalation | BLEU vs past replies | Verified resolution rate + reopen rate within 7 days |
| Analysts trust the research summaries | Summary length / fluency | Groundedness (supported-claim ratio) + citation validity |

Rule: weight errors by **business cost**. A false approval and a false rejection rarely cost the same; the threshold should reflect that.

### Methodology mix that covers the deployed distribution
| Method | Covers | Gap it leaves |
|---|---|---|
| **Golden set** (curated, labeled) | Known representative + edge cases | Drifts from real traffic |
| **Production-sampled set** (stratified by segment, recent) | The **deployed distribution** | Labels cost money; privacy rules (ZDR) may limit retention |
| **Regression + adversarial sets** | Past incidents; safety/security attacks | New failure types; ordinary quality |
| **Code checks + calibrated judge + human audit** | Invariants; nuanced quality at scale | Judge must be calibrated (4.3) |
| **Shadow / canary** | Real traffic, real latency/cost | Exposure risk (canary), no labels (shadow) |

- **Weight the set to the traffic mix** (50% English in the set vs 30% in traffic misstates the result), and cover the rare **tails that carry the risk** (high-value refunds, regulated segments).

🎯 Exam signal: "which eval for this decision?" → **match the scope to the decision** (prompt change → paired, fixed inputs; model change → full suite + shadow; release gate → end-to-end on deployed distribution). "Success criterion?" → **derived from the business outcome and error costs**, not a generic quality score.

---

## 4.3 LLM-as-Judge Design and Bias
> Guide (paraphrased): a judge or rubric-based evaluation **disagrees with human review**; select the correction for the responsible bias — **position, verbosity, self-preference, judge drift**.

### Bias → evidence → correction
| Bias | Evidence in the artifact | Correction |
|---|---|---|
| **Position** | Pairwise verdicts follow slot order; swapping A/B flips the verdict; win rate of "first" ≫ 50% | **Evaluate both orders** and keep only consistent verdicts (flip = tie), or randomize order; measure flip rate |
| **Verbosity** | Score correlates with length; humans prefer the shorter correct answer | Rubric with anchored criteria that **penalize padding**, length-controlled comparison, check score–length correlation |
| **Self-preference** | Judge rates outputs of its own model family higher than humans do; gap appears only for one generator | Use a judge from a **different model/family or version** than the generator, or measure the bias on the calibration set and correct |
| **Judge drift** | Agreement with humans was fine, then fell; scores jump after a judge model/prompt update with no system change | **Pin judge model + judge prompt version**; on any change, **re-calibrate against human labels and re-baseline** historical scores |

### The calibration discipline (applies to every fix)
Stratified **human-labeled calibration set** (human–human agreement = the ceiling) → **judge–human agreement**, chance-corrected (e.g. Cohen's kappa), overall and **per segment**, watching false passes → **withhold gating authority** until a pre-set bar is met → ongoing **human audit sample** to catch drift.

**Rubric rules:** one dimension per judgment, anchored levels, evidence before verdict, reference answer/sources supplied, binary or low-cardinality scales for gates.

### Worked mini-example
**Artifact:** pairwise judge (same model family as candidate B) picks B in 78% of comparisons; humans pick B in 51%. When the order is swapped, B still wins 76%. B's answers are 2.1× longer.
- Order swap doesn't change the verdict → **not position bias**.
- Two candidates remain: **verbosity** (B longer) and **self-preference** (same family). Test with a length-matched subset: if B's advantage persists at equal length and the judge is same-family → self-preference → **switch to a different-family judge and recalibrate**. If it vanishes → verbosity → **length penalty / length-controlled comparison**.

🎯 Exam signal: "verdict flips when order swaps" → **position: both orders**. "Longer answers win" → **verbosity: rubric/length control**. "Judge favors its own model's outputs" → **self-preference: different judge**. "Scores jumped after the judge was upgraded" → **drift: pin, re-calibrate, re-baseline**. Always: **calibrate against human labels before the judge gates**. Wrong: "use a bigger judge", "change the scale" without addressing the identified bias.

---

## 4.4 Experimental Design for Configuration Comparison
> Guide (paraphrased): within a stated **sample and cost budget**, design a comparison of two prompt or model configurations that is **interpretable**, including **how many trials per case** are needed to separate the **configuration effect from run-to-run variance**.

### Design rules
| Rule | Why |
|---|---|
| **Paired design: both configs on the same cases** | Removes case-difficulty variance; compare per-case differences |
| **Multiple trials per case** (k > 1) when outputs vary | One run per case confuses sampling noise with config effect |
| **Measure the noise floor first (A/A)**: run the *same* config twice | If A vs A differs by 3 points, a 2-point A vs B "win" is noise |
| **Change one variable; hold the rest fixed** (judge model+prompt, retrieval snapshot, tool mocks, effort, max tokens) | Otherwise the effect isn't attributable |
| **Interleave runs; pre-register metric, threshold, segments** | Time drift can't align with one arm; no picking the metric that wins |
| **Stratify cases to the deployed distribution** (4.2) | A win on the wrong mix is not a win |

### Choosing trials per case under a budget
Budget = cases (N) × trials (k) × 2 configs × cost per call. More **cases** improve generalization; more **trials** reduce per-case noise. Pick k from the measured variance:

| Observed run-to-run behavior (from A/A) | Choice |
|---|---|
| Outputs/grades nearly identical across runs (deterministic task, code-graded) | k = 1, spend budget on **more cases** |
| Moderate flips (some cases pass/fail across runs) | k ≈ 3–5, estimate a per-case pass **rate**, compare paired rates |
| High variance (agentic, long trajectories) | Larger k on fewer, stratified cases; report confidence intervals |

Then check that the **expected effect exceeds the uncertainty** (CI of the paired difference). If it can't, the budget can't answer the question — say so or narrow it.

> ⚠️ **Product note:** temperature 0 does not guarantee identical outputs, and some recent models/features (e.g. extended thinking) restrict which sampling parameters can be set. Plan for variance rather than assuming it away.

### Worked mini-example
**Budget:** 2,400 calls. **Question:** does prompt v2 beat v1 on extraction?
- A/A pilot (v1 twice on 100 cases = 200 calls) → 12% of cases flip pass/fail between runs: single-trial results would swing by points from noise alone.
- Design: **300 stratified cases × 3 trials × 2 configs = 1,800 calls**, 400 held back for the weakest segment. Per case, pass rate over 3 trials; compare v2 − v1 **per case** (paired), bootstrap a CI.
- Distractors: 1,100 cases × 1 trial (can't separate noise), 70 cases × 15 trials (unrepresentative), v1 Monday and v2 Friday with a new judge (confounded).

🎯 Exam signal: "two configs, limited budget, results inconsistent between runs" → **paired comparison on the same cases + multiple trials per case (k sized from an A/A variance check) + everything else held fixed**. Wrong: compare on different case sets, single run per case on a non-deterministic task, change prompt and model together, switch the judge mid-experiment.

---

## 4.5 Root-Cause Isolation from Logs and Traces
> Guide (paraphrased): isolate the root cause of a failing Claude system from its logs or traces among **prompt failure, retrieval failure, hallucination, tool or subagent error, model mismatch**, and specify the corrective action.

### Trace signatures
| Root cause | Signature in the trace | Corrective action |
|---|---|---|
| **Prompt failure** | Context correct and sufficient, tools fine; output violates scope/format/instruction **consistently** across runs and tiers | Revise the prompt: scope, format, decision rule, examples ([[02 Claude Models, Prompting & Context Engineering]] 2.2) |
| **Retrieval failure** | Retrieved chunks **don't contain** the answer (wrong doc, stale version, wrong tenant, cut chunk) | Query rewriting, hybrid search, reranking, chunking, metadata filters ([[03 Integration]] 3.5) |
| **Hallucination** | Context lacks or contradicts the claim, yet the output asserts it; citations don't support it | Answer only from sources, quote-then-answer, citations, allow "not found", groundedness check |
| **Tool / subagent error** | Tool error/timeout/empty or malformed subagent output, and the **orchestrator proceeds as if it succeeded** | Structured errors (`is_error`), safe retries, schema-validate subagent output, surface the failure ([[03 Integration]] 3.8) |
| **Model mismatch** | Correct inputs; failures cluster on hard cases and **disappear on a higher tier/effort** (or over-sized tier breaks latency/cost); or behavior changed with a version | Route to the right tier/effort, or re-tune for the version (2.1, 4.7) |

### Isolation method
1. Walk the trace **upstream → downstream**. The root cause is the **first step whose output is wrong**, not the last one that looked bad.
2. **Counterfactual replays**: gold context fixes it → retrieval · higher tier/effort fixes it → model mismatch · broken on every tier with good context → prompt · tool error swallowed before synthesis → tool/subagent · claims absent from context → hallucination.
3. Fix at the root, then add the case to the regression suite (4.1).

### Worked mini-example
```text
trace 7f3c  route=policy_qa  model=<mid-tier>
[retrieve] query="parental leave Spain 2026" → 5 chunks, top doc: leave_policy_US_2024.pdf (score 0.81)
[generate] answer: "16 weeks paid leave" citations=[chunk_2]
[check]    chunk_2 text: "...eligible US employees receive 12 weeks..."
```
- Retrieved docs are the **wrong jurisdiction and stale** → first wrong step = **retrieval** (fix: jurisdiction/date metadata filter + reranking).
- "16 weeks" is also unsupported by the cited chunk (add a groundedness check), but the **root** is retrieval; "tell it not to hallucinate" treats the symptom.

🎯 Exam signal: "context contains the answer but the output ignores it" → **prompt**. "Context doesn't contain it" → **retrieval**. "Output asserts what context doesn't say" → **hallucination / grounding control**. "Tool errored, agent carried on" → **tool/subagent error handling**. "Works on a bigger model / broke after version change" → **model mismatch**. Pick the **first wrong step**.

---

## 4.6 Cost and Latency Optimization
> Guide (paraphrased): analyze cost and latency telemetry, **including cache hit rates**, to find **where spend or latency is concentrated**, and specify the optimization that reduces it **without violating the stated quality floor**.

### Read the telemetry first
| Signal | Where it comes from | What it tells you |
|---|---|---|
| `input_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens`, `output_tokens` | API `usage` per request | Which token bucket dominates spend |
| **Cache hit rate** ≈ cache reads ÷ (cache reads + cache writes + uncached input) on the cacheable prefix | Derived per route | Whether the stable prefix is actually reused |
| TTFT vs total latency, per step | Traces | Prefill-, generation- or tool-bound |
| Spend by route / tenant / model; tokens per **successful** task | Aggregated | **Concentration** (usually one route dominates), loop waste |

### Diagnosis → lever
| Finding | Lever | Quality risk to check |
|---|---|---|
| Low cache hit rate on a large stable prefix | **Stable content first**, dynamic content (timestamps, IDs) **after** the breakpoint; byte-identical prefix; longer TTL for long gaps (2.5) | None if content unchanged |
| Spend concentrated on an easy, high-volume step on a top tier | **Smaller tier** (or cascade with a validator) | Must pass that step's floor |
| Output-heavy cost / generation-bound latency | Tighter format, `max_tokens`, lower effort where accuracy allows | Completeness |
| Async, non-urgent volume on the real-time path | **Batch** processing (discounted, slower) | Not for synchronous/user-facing or side-effecting flows |
| TTFT problem for users | **Streaming**, smaller first step, parallel tool calls | Perceived vs actual latency |

> ⚠️ **Product note:** cache reads are billed far below base input and cache writes at a premium; Batch is discounted. Exact multipliers, minimum cacheable lengths and TTL options vary by model and surface (Anthropic API vs Bedrock/Vertex/Foundry) — check current pricing, don't memorize numbers for the exam.

### The quality floor
- The floor is a **pre-stated eval threshold** (e.g. groundedness ≥ 0.95 per segment). Every optimization is a config change: run the paired comparison (4.4); reject it if any segment drops below.
- Content-preserving levers (caching, batch for async, streaming) carry the least quality risk → **first**.

### Worked mini-example
| Route | Share of spend | Model | Cache hit rate | p95 latency |
|---|---|---|---|---|
| `contract_qa` | 64% | top tier | **4%** | 9.8 s |
| `classify_intent` | 22% | top tier | 81% | 2.1 s |
| `summarize_nightly` | 14% | top tier | 77% | — (offline) |
- `contract_qa` dominates and barely hits cache → the trace shows the system prompt starts with `Current time: …` → **move the timestamp after the cached prefix**. Zero quality risk, biggest saving.
- `classify_intent` → candidate for a **smaller tier**, accepted only if intent accuracy stays above the floor.
- `summarize_nightly` → **Batch**.
- Distractor: "switch `contract_qa` to the smallest tier" — attacks the biggest line but risks the floor, and ignores the free fix.

🎯 Exam signal: "spend high, cache hit rate low" → **reorder so stable precedes dynamic / remove the volatile token from the prefix**. "Which optimization?" → the one that hits **the concentration** and keeps **every segment above the quality floor**; content-preserving levers before tier downgrades.

---

## 4.7 Model Version Migration
> Guide (paraphrased): evaluate **migration readiness** from a **deprecation timeline** and **regression results** for a candidate version, and select the response — **pin, re-tune prompts, re-baseline evaluations, or defer** — that manages behavioral drift within the timeline.

### The four responses
| Response | What it means | When it's right | Limit |
|---|---|---|---|
| **Pin** | Dated/versioned model ID, not a moving alias | Always in production: no silent drift, controlled migration window | Doesn't extend a **retirement date** |
| **Re-tune prompts** | Adapt prompts to the candidate's behavior | Regressions are **behavioral and fixable** (format, length, tool order) | Re-run the suite after each change |
| **Re-baseline evaluations** | Accepted candidate results become the baseline; recheck judge calibration if the judge changed | After migration is accepted, or old baseline not comparable | Never **to hide** a regression below the floor |
| **Defer** | Stay on the current version | No deprecation pressure or no needed benefit, **and the timeline allows** | Not past the retirement date |

### Readiness decision table
| Timeline | Regression results | Response |
|---|---|---|
| Current model not deprecated | Candidate regresses on a critical segment | **Pin current + defer**; track candidate |
| Deprecation announced, time left | Behavioral, fixable regressions | **Pin current, re-tune for candidate**, re-run suite, shadow → canary, **re-baseline** |
| Retirement imminent | A segment regresses, unfixable in time | Migrate (can't defer) with a **compensating control** on that segment (human review, narrower scope); record residual risk ([[06 Stakeholder Communication & Lifecycle Management]]) |
| Any | Candidate matches or beats on all segments | Migrate with canary, **re-baseline** |

**Behavioral drift to look for:** output length · schema adherence · tool-call patterns · refusal rate · instruction literalness · cost/latency per task · supported parameters.

> ⚠️ **Product note:** Anthropic publishes deprecation and retirement dates for model versions with advance notice; cloud surfaces (Bedrock, Vertex AI, Foundry) can have their own availability schedules. Newer models can also change accepted parameters (e.g. sampling settings, prefilling). Check the models/deprecations pages rather than memorizing dates.

### Worked mini-example
Retirement of the pinned version in **10 weeks**. Candidate results: accuracy +1 pt overall, but JSON schema failures 0.2% → 3.1% and outputs 40% longer; Spanish segment −4 pts.
- Format and length are **behavioral and fixable** → **re-tune** (stricter structured output, length guidance). Spanish regression → targeted prompt work + more Spanish cases.
- Keep production **pinned** until the re-tuned candidate passes per-segment floors; shadow → canary; then **re-baseline**.
- Wrong: "defer" (timeline forbids), "use the alias" (uncontrolled drift), "re-baseline now" (normalizes the Spanish drop).

🎯 Exam signal: "deprecation date + regression report" → read **time left** and **whether regressions are fixable**. Pin always; **re-tune** for fixable behavior drift; **re-baseline** only after acceptance; **defer** only if the timeline allows.

---

## Common distractors
| Distractor | Why it's wrong | Right move |
|---|---|---|
| "Add more test cases" after an incident | Volume doesn't add a missing dimension or target | Add the **specific metric** on the missing dimension/target/slice (4.1) |
| Generic "quality score ≥ 4/5" as release criterion | Not tied to the business outcome or error costs | Criterion derived from the outcome (4.2) |
| "Use a bigger/newer judge" | Bigger ≠ unbiased or calibrated | Correct the named bias, recalibrate vs humans (4.3) |
| One run per case on a stochastic task; different case sets per arm | Effect indistinguishable from noise | Paired, k trials per case, A/A noise floor (4.4) |
| "Prompt: don't hallucinate" for a retrieval miss | Symptom, not the first wrong step | Fix retrieval (4.5) |
| Downgrade tier first to save cost | May breach the floor; a free fix often exists | Content-preserving levers first (4.6) |
| Model alias in prod; re-baseline to pass a regression | Silent drift; hides a regression | Pin; re-tune, re-baseline after acceptance (4.7) |
More traps: [[09 Anti-Patterns & Distractors]] · reading eval tables and traces: [[08 Artifact Review Playbook]].

## ✅ Self-check
1. A RAG release passed accuracy and latency checks but production users found confidently wrong citations. Which dimension and grading target were missing?
2. For a prompt change to one step of a five-step workflow, what portion of the process should the eval cover, and what must be held fixed?
3. A pairwise judge's verdict flips when A and B swap places. Name the bias and the correction. What if it doesn't flip but longer answers win?
4. With 1,800 calls of budget and a 15% A/A flip rate, sketch a design to compare two prompts.
5. In a trace, the retrieved chunks contain the answer, tools succeeded, but the output ignores the user's date constraint on every run and every tier. Root cause?
6. Ten weeks to retirement; the candidate has fixable format drift and a segment regression. Which responses, in what order?
→ Practice in [[12 Practice Exam]] (D4 items).
