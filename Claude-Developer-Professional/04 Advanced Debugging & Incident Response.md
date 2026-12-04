---
tags: [ccdv-p, domain4]
---
# 04 Advanced Debugging & Incident Response (10%)
Back: [[00 Home]] · Telemetry: [[03 Observability & Production Monitoring]] · Evals: [[05 Evaluation Engineering & QA]] · Traps: [[09 Anti-Patterns & Distractors]]

**What this domain tests:** given evidence from a messy production failure (traces, logs, cohort stats), can you say **where** the problem lives: the model's output, the agent harness, a tool, or the data? Then, during an outage or quality regression, can you choose the right **order** of actions, and close the loop so it can't silently happen again? ~7 items (10% of 70).
**Builds on:** the Foundations debug checklist (`request-id`, `stop_reason`, `usage`, tool_use/tool_result pairing, resend history, bisect prompt changes). Professional adds multi-agent, non-deterministic and retrieval failures, plus running the incident.

> [!info] The mental model
> **Isolate before you fix, mitigate before you root-cause.** Most "the model is broken" reports turn out to be the harness, a tool or the data. And during an incident, users care about the bleeding stopping, not your hypothesis.

---

## 4.1 Complex Failure Diagnosis
> Guide: *"Analyzing evidence from complex production failures, including multi-turn, multi-agent, and non-deterministic failures, to isolate the problem origin among model output, agent harness, tools, and data, including model refusals as a failure class and retrieval-grounding failures."*

### The fault-isolation ladder
**Explained simply:** walk from the outside in. At each rung, ask what the evidence proves, and only blame the model once you've shown that everything it received was correct.

```mermaid
flowchart TD
    S["Symptom: wrong / missing / slow / refused output"] --> D{"1. DATA: was the right input in context?<br/>retrieval hits, tool payloads, history"}
    D -->|"No"| DF["Data or retrieval fault: index, chunking, stale source, truncation"]
    D -->|"Yes"| T{"2. TOOLS: did each tool return correct,<br/>well-formed, timely results?"}
    T -->|"No"| TF["Tool fault: errors, timeouts, bad schema, wrong data, ambiguous error text"]
    T -->|"Yes"| H{"3. HARNESS: was the request built right?<br/>history resent, tool_result paired, stop_reason handled, retries"}
    H -->|"No"| HF["Harness fault: dropped results, mis-ordered blocks, retry loop, wrong max_tokens, cache-busting edits"]
    H -->|"Yes"| M["4. MODEL OUTPUT: correct inputs, wrong reasoning or format<br/>→ prompt, model choice, effort, examples"]
```

| Origin | Typical evidence | Typical fix |
|---|---|---|
| **Data** | Correct doc not in the retrieved set; tool payload stale; history truncated or summarized away | Fix index, chunking, freshness, context policy |
| **Tools** | `is_error` results, timeouts, schema mismatch, a successful call returning wrong values, error text the model can't act on | Fix the tool, its schema or its error messages; idempotency |
| **Harness** | `tool_result` missing or not paired; history not resent; `max_tokens` treated as done; same retry for every failure; subagent not given context | Fix loop code, stop-reason branching, context passing |
| **Model output** | Inputs verified correct, output still wrong across samples | Prompt or examples, clearer tool descriptions, model or effort choice |

**Replay is the key technique:** take the exact recorded request (same model ID, prompt version, tools, history) and replay it. Then swap one variable at a time: the model, the prompt, the tool output (stubbed), the retrieved docs. Whichever swap fixes it marks the origin. Under ZDR, replay with synthetic or consented reconstructions from metadata.

### Multi-turn, multi-agent and non-deterministic failures
- **Multi-turn:** state drifts across turns. Look for facts lost to summarization or compaction, instructions edited mid-conversation, context growth pushing key content into the middle, or history mutated between requests.
- **Multi-agent:** check every **handoff**. Did the subagent get the context it needed (they don't inherit the coordinator's history)? Did it return a structured error or an empty "success"? Did the coordinator decompose too narrowly? Find the **first** span where the output diverges from what's expected. Downstream agents usually just amplify an upstream error.
- **Non-deterministic:** "can't reproduce" isn't a diagnosis. **Run N samples** of the same input and measure the **failure rate**. Compare rates between versions or cohorts. A 3% intermittent failure needs enough samples to tell it apart from 1%.

```python
def failure_rate(request, n=50, check=is_correct):
    fails = sum(not check(call_recorded(request)) for _ in range(n))
    return fails / n          # compare old vs new model/prompt at the same n
```

### Refusals as a failure class
**Explained simply:** a refusal isn't a crash and isn't a rate limit. The API answered successfully (HTTP 200), and the model or a safety classifier declined. Treat it as its own category, with its own metric and its own handling path.

| Question | Why |
|---|---|
| Is it `stop_reason: "refusal"` (classifier) or a text-level decline inside a normal `end_turn`? | Different detection: one is structured, the other needs a classifier or a judge |
| Is the request actually in policy? | True positive → correct behavior, route to the safety-handling path. False positive → investigate |
| Did the refusal rate jump after a model, prompt or data change? | Model updates can shift refusal behavior. Cohort by version |
| Is untrusted content (a retrieved doc, ticket text) triggering it? | Data-origin refusals: fix what goes into context |
| What is the harness doing with it? | Blind retry on another model = cost spike, policy evasion risk |

- Handle refusals on a **dedicated path** (user-facing message, human review, or a documented fallback), never inside the generic retry loop.
- Track **refusal rate per cohort** as an SLI (see [[03 Observability & Production Monitoring]]).

> ⚠️ **Product note:** newer models return `stop_reason: "refusal"` with a `stop_details` object (a category and an explanation), and the API offers configurable server-side fallbacks for refusals. Field names and which models support it change. Verify in the docs, but the design rule holds: branch on the stop condition.

### Retrieval-grounding failures, diagnosed by stage
**Explained simply:** "the bot made it up" has at least five possible causes, and only the last is the model's fault.

| Stage | Question | Evidence | Fix |
|---|---|---|---|
| 1. Ingestion/index | Is the source document indexed, current, parsed correctly? | Doc missing or stale in the index | Re-ingest, fix the parser, freshness SLA |
| 2. Retrieval | Is it in the top-k? (recall@k) | Gold doc absent from candidates | Hybrid search (BM25 + vectors), query rewriting, better embeddings |
| 3. Ranking | Is it ranked high enough to be kept? | Present at rank 40, cut at 10 | Reranker, tune k |
| 4. Context assembly | Did it survive truncation, chunk boundaries, packing order? | Retrieved but not in the final prompt; split across chunks | Chunking with structure and overlap, context budget |
| 5. Generation | Did the model use it faithfully and cite it? | Doc in context, answer contradicts it or cites wrong span | Grounding instructions, citations, "say you don't know", groundedness eval |

> [!tip] Exam signal
> "Agent gives a wrong answer, team wants to change the prompt" → first check **data → tools → harness** on the trace. "Fails only sometimes" → **N samples, measure rates, compare cohorts**. "Model declined" in a retry path → **refusal is its own class: safety-handling path, not retry**. "Hallucinated answer in RAG" → **diagnose by stage, starting with: was the gold doc retrieved?**

> [!warning] Trap
> Blaming the model before checking inputs. Debugging the last agent in a chain when the first handoff was already wrong. "Couldn't reproduce once, so closed". Counting refusals as generic errors and retrying them. Fixing the generation prompt when recall@k is the problem.

---

## 4.2 Incident Response and Learning Loops
> Guide: *"Evaluating incident-response options during an LLM-system outage or quality regression, including triage, mitigation, rollback, and communication, and converting the incident into regression evaluations, monitoring coverage, and postmortem findings."*

### The incident flow
**Explained simply:** stop the bleeding, tell people, then find out why, and finally make sure the same wound gets caught automatically next time.

```mermaid
flowchart LR
    TR["Triage<br/>scope, severity, start time,<br/>what changed?"] --> MI["Mitigate<br/>flag off, fallback, throttle,<br/>shed load"]
    MI --> RB["Rollback<br/>last known-good prompt /<br/>model / tool / index"]
    RB --> CO["Communicate<br/>status page, stakeholders,<br/>regular updates"]
    CO --> RC["Root cause<br/>traces + cohorts + replay"]
    RC --> LL["Learning loop<br/>regression eval + monitor +<br/>blameless postmortem"]
```

Communication starts at declaration and continues throughout. It's shown after rollback here only because the exam's typical ordering question is about **mitigate before root cause**.

| Step | LLM-specific content |
|---|---|
| **Triage** | Which cohorts (model, prompt version, tenant, route)? Outage (errors, 429/529, latency) or **quality regression** (200s with bad answers)? What changed: model version, prompt, tool or MCP schema, retrieval index, provider status, traffic mix? |
| **Mitigate** | Feature flag off; route to fallback model, region or platform (check feature parity); throttle or queue; disable a broken tool; serve cached or degraded responses; human-in-the-loop for high-risk actions |
| **Rollback** | Revert the **one** most likely change to the last known-good version. This is why prompts, tool schemas and model IDs must be versioned and pinned. Prefer rollback over a hot-fix prompt written under pressure |
| **Communicate** | Severity-appropriate cadence, honest scope ("answers in billing flow may be inaccurate since 14:05"), owner named, next update time |
| **Root cause** | After stabilizing: cohort analysis, replay with one variable swapped, contributing factors (why didn't evals or monitors catch it?) |

### Converting the incident into learning
1. **Regression eval:** add the failing inputs (anonymized or synthesized if ZDR) and their variants to the regression suite with the expected behavior. The CI gate now blocks a repeat.
2. **Monitoring coverage:** add the SLI or alert that would have detected it sooner (refusal rate per locale, groundedness on the affected route, tool error rate).
3. **Blameless postmortem:** timeline, impact, root cause **and contributing factors** (process, test gaps), what went well, action items with owners and dates. Focus on systems, not individuals.
4. **Verify the fix** with the new eval, then roll forward progressively (canary → %), not straight to 100%.

```yaml
# regression case created from INC-2214
id: inc-2214-pt-refund-refusal
source: incident INC-2214 (synthetic reconstruction, no customer content)
input: {lang: pt-BR, route: billing, message: "Quero o reembolso do pedido duplicado"}
expect:
  stop_reason_not: refusal
  tool_called: lookup_order
  judge_rubric: refund_policy_v3 >= 4
tags: [regression, refusal, locale:pt-BR]
```

> [!tip] Exam signal
> "Quality regression right after a prompt or model deploy, what first?" → **mitigate/rollback to the last known-good version**, then root-cause. "How do we prevent recurrence?" → **regression eval in the CI gate + new monitor + blameless postmortem with owned actions**. "Outage on primary provider" → **fallback (with feature-parity check) + status communication**.

> [!warning] Trap
> Root-causing live while users keep getting bad answers. Shipping a hot-fix prompt with no eval run. Changing several things at once (you can't tell what fixed it). Closing the incident without a regression test or a monitor. A postmortem that names a person instead of the missing control. Permanently rerouting all traffic to the fallback as "the fix".

---

## Key takeaways
- Walk the **fault-isolation ladder**: data → tools → harness → model output. Only blame the model once its inputs are proven correct.
- **Replay the recorded request and swap one variable at a time** to pin the origin.
- Multi-agent: find the **first divergent handoff**. Downstream agents amplify upstream errors.
- Non-deterministic: **N samples and failure rates**, compared by cohort. A single run proves nothing.
- **Refusals are a distinct failure class** (HTTP 200): detect them structurally, measure the rate per cohort, handle them on a safety path, never in the generic retry loop.
- RAG failures are diagnosed **by stage**: indexed → retrieved → ranked → assembled → used faithfully.
- Incident order: **triage → mitigate → rollback → communicate → root cause → learning loop**. Mitigate before you investigate.
- Rollback only works if **prompts, models, tools and indexes are versioned and pinned**.
- Every incident ends with a **regression eval, a new monitor and a blameless postmortem** with owned actions.

## Related
[[00 Home]] · [[01 Advanced Agent Architecture & Orchestration]] · [[02 Production Integration, Reliability & Knowledge Grounding]] · [[03 Observability & Production Monitoring]] · [[05 Evaluation Engineering & QA]] · [[07 Runtime Guardrails & Production Security]] · [[09 Anti-Patterns & Distractors]] · [[15 Premium Cheat Sheet]]
