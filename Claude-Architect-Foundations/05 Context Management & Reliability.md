---
tags: [ccar-f, domain5]
---
# 05 Context Management & Reliability (15%)
Back: [[00 Home]] · Scenarios: [[06 Exam Scenarios]] · Traps: [[07 Anti-Patterns & Distractors]]

**What this domain tests:** keeping critical facts alive across long interactions, deciding when to escalate (and which signals are unreliable), passing errors up through multi-agent systems, keeping large-codebase exploration in check, calibrating human review, and preserving source attribution. ~9 items.
**Scenarios that lean on it:** 1 Customer Support (case facts, escalation), 3 Multi-Agent Research (error propagation, provenance), 6 Structured Data Extraction (stratified sampling, confidence), 2 Code Generation (`/compact`, scratchpads, Explore subagent).

## 5.1 Preserve critical information in long interactions
- **Progressive summarization blurs specifics**: numbers, percentages, dates, and what the customer said they expect ("refund by Friday").
- **Lost in the middle:** the model handles the start and end of long inputs well and may drop the middle.
- **Tool results bloat context**: 40+ fields per order when 5 matter.
- The API is stateless: **send the complete conversation history on every request**.
- Fixes:
  - a persistent **"case facts" block** in every prompt, **outside** the summarized history
  - a separate **structured issue layer** for multi-issue sessions (one entry per issue with its status)
  - **trim tool output** to the relevant fields before it enters context
  - put the **key-findings summary at the beginning**, with section headers
  - have subagents include **metadata** (dates, sources, methodology)
  - when downstream budgets are tight, upstream agents return **structured facts, citations and scores**, not verbose reasoning

| Problem | Fix |
|---|---|
| "$247.83 refund promised" becomes "a refund was discussed" after summarizing | Case-facts block, never summarized |
| Customer raised 3 issues; issue #2 forgotten | Structured issue layer (id, status, facts) |
| 40-field order JSON × 10 lookups | Trim to `order_id, status, total, date, items` |
| Key finding buried on page 30 of 60 | Summary first + headers |

🎯 **Exam signal:** "agent forgot the amount / date the customer mentioned earlier" → **case-facts block outside summarized history**. Not "a bigger context window".

## 5.2 Escalation and ambiguity resolution
- **Valid escalation triggers:**
  1. the customer **explicitly asks for a human**
  2. a **policy exception or gap** (policy is silent), not just "it's complex"
  3. the agent **can't make progress**
- **Explicit request for a human → escalate immediately, without investigating first.**
- Frustrated but the issue is straightforward → **acknowledge, offer to resolve**; escalate if they repeat the request.
- **Policy silent → escalate.** E.g. a competitor price-match when policy only covers own-site price adjustments.
- **Multiple customer matches → ask for more identifiers.** Never pick one by heuristic.
- Calibration fix: **explicit escalation criteria + few-shot examples** in the system prompt.

| Escalation trigger ✅ | Unreliable proxy ❌ |
|---|---|
| "I want to speak to a person" | Negative **sentiment** / angry tone (≠ complexity) |
| Request isn't covered by policy (price-match vs competitor) | Model's **self-reported confidence** (poorly calibrated) |
| Agent stuck, no tool can make progress | "Case seems complex" with no policy gap |
| Customer repeats the request after an offer to help | Length of the conversation |

🎯 **Exam signal:** "FCR 55% vs 80% target; agent escalates easy cases and handles hard ones" → **explicit criteria + few-shot**. Not a sentiment model, not confidence thresholds, not a trained classifier (over-engineered before prompting has been tried).

## 5.3 Error propagation across multi-agent systems
- **Structured error context** (failure type, attempted query, partial results, alternatives) lets the coordinator recover intelligently.
- **An access failure is not a valid empty result.** "Search timed out" ≠ "search found nothing".
- **Generic statuses** ("search unavailable", "Operation failed") hide the context the coordinator needs.
- **Two anti-patterns:** silently suppressing errors (returning empty as success) **and** terminating the whole workflow on a single failure.
- **Recover locally from transient errors** (retry the timeout); propagate only unresolvable ones, with what was attempted + partial results.
- Synthesis output carries **coverage annotations**: well-supported findings vs gaps caused by unavailable sources.

| | Access failure | Valid empty result |
|---|---|---|
| Meaning | Couldn't check (timeout, 5xx, permission) | Checked successfully, nothing matched |
| Signal | `isError: true`, `errorCategory`, `isRetryable` | Success + `results: []` |
| Coordinator action | Retry / alternative source / annotate gap | Accept "no matches" as a finding |
| Wrong handling | Report as "no results" (silent suppression) | Retry endlessly |

🎯 **Exam signal:** "subagent times out, what should it return?" → **structured error with failure type, attempted query, partial results, alternatives**. Never an empty success, never abort everything.

## 5.4 Context in large codebase exploration
- Signs of degradation in long sessions: inconsistent answers, and "typical patterns" instead of the specific classes found earlier.
- **Scratchpad files** persist findings across context boundaries.
- **Subagent delegation** isolates verbose exploration: "find all test files", "trace refund-flow dependencies" → the subagent returns a summary.
- **Summarize one phase before spawning the next.**
- **Crash recovery:** each agent exports state to a known location; on resume the coordinator loads a **manifest**.
- **`/compact`** when verbose discovery fills the context.

| Resume (`--resume <name>`) | Fresh session + structured summary |
|---|---|
| Prior context is **mostly still valid** | Tool results are **stale** (files changed a lot) |
| Tell it **which specific files changed** → targeted re-analysis | Inject the summary of conclusions, re-read the current state |
| Saves re-exploration | More reliable than reasoning on outdated tool output |

🎯 **Exam signal:** "after 2 hours Claude refers to generic patterns, not the classes it found" → **scratchpad + subagents + `/compact`**, or a fresh session with a summary.

## 5.5 Human review workflows and confidence calibration
- **Aggregate accuracy hides weak segments.** 97% overall can mask 70% on handwritten receipts or on one field.
- **Stratified random sampling** of *high-confidence* extractions measures the real error rate and catches new failure patterns.
- **Calibrate field-level confidence on labeled validation sets**, not on the model's own say-so.
- **Validate by document type and by field before automating.**
- **Route low-confidence or contradictory items** (e.g. `conflict_detected`) to humans, and spend limited reviewer capacity on them first.

| Aggregate accuracy ❌ | Stratified accuracy ✅ |
|---|---|
| One number: "97% correct" | Per doc type × per field |
| Dominated by the high-volume easy type | Exposes rare or hard segments |
| Can't tell you where to automate | Tells you which segments are safe to automate |
| No ongoing monitoring | Continuous sampling of high-confidence output |

🎯 **Exam signal:** "97% accuracy, ready to remove human review?" → **segment by type/field + stratified sampling first**.

## 5.6 Provenance and uncertainty in multi-source synthesis
- **Attribution is lost when summaries drop claim → source mappings.**
- The synthesis agent must **preserve and merge structured claim-source mappings** (URL, document name, excerpt, date).
- **Conflicting credible statistics → annotate both with attribution.** Don't pick one arbitrarily.
- **Require publication or collection dates**, so differences over time aren't misread as contradictions.
- Reports separate **well-established** from **contested** findings.
- The analysis agent passes conflicts through, annotated, and **lets the coordinator reconcile them**.
- **Render by content type:** financial data → tables, news → prose, technical findings → lists.

🎯 **Exam signal:** "two sources give different market sizes" → **report both with source + date**, mark as contested. Not "choose the more recent/credible one silently".

---
# 📘 Explained simply, with examples
> Added to understand the *why*, not just memorize.

## The core idea in one sentence
Context is **a whiteboard that gets erased from the middle**: pin the critical facts at the top (case facts), label every claim with its source, write "couldn't check" differently from "checked, nothing there", and audit by category, not by the overall average.

## Diagram: anatomy of a long-session prompt
```mermaid
flowchart TD
    P["Each request"] --> S["System prompt + escalation criteria + few-shot"]
    P --> CF["CASE FACTS block - never summarized"]
    P --> IL["Issue layer: issue 1 open, issue 2 resolved"]
    P --> SH["Summarized older history"]
    P --> RT["Recent turns, verbatim"]
    P --> TR["Trimmed tool results: 5 of 40 fields"]
```

## Diagram: escalation decision
```mermaid
flowchart TD
    M["Customer message"] --> H{"Explicit request for a human?"}
    H -->|Yes| E["Escalate now - no investigation first"]
    H -->|No| P{"Covered by policy?"}
    P -->|"No: policy gap or exception"| E
    P -->|Yes| G{"Can the agent make progress?"}
    G -->|No| E
    G -->|Yes| R["Resolve; if frustrated, acknowledge + offer"]
    R --> X{"Customer repeats the request for a human?"}
    X -->|Yes| E
```

## Diagram: error propagation
```mermaid
sequenceDiagram
    participant C as Coordinator
    participant W as Web search subagent
    participant S as Synthesis subagent
    C->>W: "Search 2025 EV battery recycling stats"
    W->>W: Timeout, retry locally once
    W-->>C: Structured error + partial results + alternatives
    C->>C: Try alternative source or annotate gap
    C->>S: Findings + coverage gaps
    S-->>C: Report with coverage annotations
```

## Example: case-facts block in a prompt
```text
<case_facts>   (re-injected verbatim on every turn; never summarized)
customer_id: C-88213 (verified via get_customer)
order_id: O-55102 · ordered 2026-11-14 · total $247.83
issue_1: blender arrived cracked → customer wants REFUND (not replacement)
issue_2: charged twice on 2026-11-15 ($247.83 × 2) → status: investigating
customer expectation: "refund before Friday Dec 4"
</case_facts>
<conversation_summary>...older turns, compressed...</conversation_summary>
```

## Example: structured handoff summary (human agent has no transcript)
```json
{
  "customer_id": "C-88213",
  "verified": true,
  "issues": [
    {"id": 1, "type": "damaged_item", "order_id": "O-55102", "status": "refund_requested"},
    {"id": 2, "type": "duplicate_charge", "amount": 247.83, "status": "unresolved"}
  ],
  "root_cause": "Duplicate charge: payment retried after gateway timeout",
  "refund_amount": 495.66,
  "escalation_reason": "Policy gap: reversing a duplicate charge is not covered by the agent's refund policy",
  "recommended_action": "Reverse second charge; approve refund for damaged item",
  "customer_expectation": "Refund before Fri 2026-12-04"
}
```

## Example: structured subagent error with partial results + coverage
```json
{
  "status": "partial_failure",
  "isError": true,
  "errorCategory": "transient",
  "isRetryable": true,
  "failure": "timeout after 30s on source=industry_reports_api (1 local retry attempted)",
  "attempted_query": "EV battery recycling rate Europe 2025",
  "partial_results": [
    {"claim": "EU recycling rate reached 47% in 2025",
     "source": "https://example.org/eu-report", "doc": "EU Battery Report", "date": "2026-03-02",
     "excerpt": "…47% of end-of-life EV batteries…"}
  ],
  "alternatives": ["academic_search", "government_statistics_portal"],
  "coverage": {"well_supported": ["EU rates"], "gaps": ["Asia-Pacific rates: source unavailable"]}
}
```

## Code: stratified sampling sketch
```python
import random
from collections import defaultdict

def stratified_sample(extractions, per_stratum=30, conf_threshold=0.9):
    strata = defaultdict(list)
    for e in extractions:
        if e["confidence"] >= conf_threshold:          # audit the ones we'd auto-accept
            strata[(e["doc_type"], e["field"])].append(e)
    return {k: random.sample(v, min(per_stratum, len(v))) for k, v in strata.items()}

# humans label each sample → error rate per (doc_type, field)
# automate only strata whose measured error rate is below target;
# keep sampling continuously to catch novel patterns
```

## 🌍 Real-world situations
| Situation | Decision | Reason |
|---|---|---|
| 45-minute support chat; agent forgets the promised refund amount | Case-facts block outside the summary | Summarization blurs numbers |
| Customer types "AGENT. NOW." | Escalate immediately | Explicit request; don't investigate first |
| "Match competitor's price?" and policy covers only own-site | Escalate | Policy gap |
| Two customers named "J. Smith" match | Ask for email / order ID | Never pick by heuristic |
| Research subagent's API times out | Retry locally, then structured error + partial results | Coordinator can reroute; report shows the gap |
| 97% extraction accuracy, manager wants to drop review | Stratify by type × field, sample high-confidence items | Aggregate hides weak segments |
| Sources disagree: 12% vs 18% growth | Report both with source + date, flag as contested | Don't choose arbitrarily |

## ⚠️ Common exam traps
- ❌ "Use a larger context window" for forgotten facts or ignored middles → case facts, trimming, summary at the top.
- ❌ Escalating on negative sentiment, or on low self-reported confidence.
- ❌ Investigating the account before honoring "I want a human".
- ❌ Picking the "most likely" customer among several matches.
- ❌ Returning `[]` as success when the search actually failed; or aborting the whole pipeline on one timeout.
- ❌ "Search unavailable" with no attempted query, partial results or alternatives.
- ❌ Resuming a session whose tool results are stale instead of starting fresh with a summary.
- ❌ Trusting 97% aggregate accuracy; calibrating on self-reported confidence instead of labeled data.
- ❌ Picking the "better" statistic; dropping dates or sources in the summary.

## ✅ Self-check (answer without looking)
1. What goes in a case-facts block, and why must it sit outside the summarized history?
2. Name the three valid escalation triggers and two unreliable proxies.
3. What four things should a structured subagent error contain?
4. How does a coordinator tell an access failure from a valid empty result?
5. When do you resume a session vs start fresh with a summary?
6. Why isn't 97% accuracy enough to remove human review, and what do you do instead?
→ Practice in [[10 Practice Exam]] (scenarios 1 Customer Support, 3 Multi-Agent Research, 6 Structured Data Extraction).
