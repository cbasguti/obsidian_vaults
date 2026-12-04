---
tags: [ccar-f, domain4]
---
# 04 Prompt Engineering & Structured Output (20%)
Back: [[00 Home]] · Scenarios: [[06 Exam Scenarios]] · Traps: [[07 Anti-Patterns & Distractors]]

**What this domain tests:** precise criteria rather than vague ones, few-shot for consistency, schema-compliant output through `tool_use`, validation and retry loops (and when retrying is pointless), Batch API vs synchronous calls, and independent or multi-pass review. ~12 items.
**Scenarios that lean on it:** 5 CI (false positives, batch vs sync, multi-pass review) and 6 Structured Data Extraction (schemas, `tool_choice`, retries, `custom_id`). It also turns up in 1 Support (escalation criteria + few-shot).

## 4.1 Explicit criteria → precision, fewer false positives
- **Explicit criteria beat vague ones.** ✅ "Flag a comment only when the behavior it claims contradicts what the code actually does." ❌ "Check that comments are accurate."
- **"Be conservative" / "only report high-confidence findings" do NOT improve precision.** Confidence filtering is not a criterion.
- Define **report vs skip**: report bugs and security issues; skip minor style points and local patterns the team accepts.
- **Severity criteria with a concrete code example for each level** (critical / major / minor).
- Categories with many false positives **erode trust in the accurate ones**. **Temporarily disable that category** while you improve its prompt.

| Vague (❌) | Explicit (✅) |
|---|---|
| "Be thorough but conservative" | "Report X, Y, Z. Skip style issues, naming and local conventions." |
| "Only high-confidence issues" | "Report only if you can point to the line and the input that triggers the bug." |
| "Flag security problems" | "Flag unsanitized user input that reaches SQL, a shell or HTML; include the source → sink path." |

🎯 **Exam signal:** "too many false positives / devs ignore the bot" → **explicit report/skip criteria + per-severity examples**, or disable the noisy category for now. Never "tell it to be more conservative."

## 4.2 Few-shot prompting for consistency
- **Few-shot is the most effective technique** when instructions alone give inconsistent format or quality.
- Use **2–4 targeted examples** that show *why* the chosen action beats plausible alternatives (the reasoning, not just the output).
- What few-shot is good for:
  - **Format:** location, issue, severity, suggested fix
  - **Ambiguous cases:** acceptable pattern vs genuine issue
  - **Generalizing** to new patterns
  - **Less hallucination in extraction:** informal measurements, varied layouts (inline citations vs bibliography)
  - **Fixing empty or null extraction of required fields:** show where the value hides
- (D3.5 is related: 2–3 concrete I/O examples are the best fix when prose instructions get interpreted inconsistently.)

🎯 **Exam signal:** "output format varies run to run" or "ambiguous cases handled inconsistently" → **2–4 few-shot examples covering the edge cases**. Few-shot is *not* the answer when the requirement is deterministic (→ hook or code, D1.4).

## 4.3 Structured output with tool use + JSON Schema
- **`tool_use` with a JSON schema is the most reliable way to get schema-compliant output.** It eliminates **syntax** errors.
- Pattern: an extraction tool whose **`input_schema` IS your output schema** → read the data from the `tool_use` block's `input`.
- **Strict schemas fix syntax, not semantics.** Line items that don't add up to the total, or a value in the wrong field, still get through.
- Schema design:
  - mark fields required vs optional
  - make fields **optional/nullable so the model doesn't fabricate** values to satisfy `required`
  - enums with an **`"unclear"`** value, plus **`"other"` with a detail string**
  - put **format-normalization rules** in the prompt next to the schema (dates → ISO 8601, currency → code + number)

| `tool_choice` | Behavior | Use when |
|---|---|---|
| `{"type":"auto"}` | Model **may** reply in text instead of calling a tool | Normal agent turns; text is acceptable |
| `{"type":"any"}` | Model **must call some tool**; it picks which | Several extraction schemas and the **document type is unknown**; you need a guaranteed tool call, not chat |
| `{"type":"tool","name":"X"}` | Model **must call X** | Force ordering, e.g. **`extract_metadata` before enrichment**. Later steps happen in follow-up turns. |

| Error type | Example | Fixed by strict schema? | Fix |
|---|---|---|---|
| Syntax | Malformed JSON, missing brace, wrong type | ✅ Yes | `tool_use` + schema |
| Semantic | Items don't sum to the total; date in the vendor field; made-up value | ❌ No | Your own validation (`calculated_total` vs `stated_total`), nullable fields, retry with errors |

🎯 **Exam signal:** "JSON sometimes malformed" → **tool + schema**. "Valid JSON but the totals are wrong" → **semantic validation**, not a stricter schema. "Model invents values for missing fields" → **make the field nullable**.

## 4.4 Validation, retry and feedback loops
- **Retry with error feedback:** the retry request = **original document + the failed extraction + the specific validation errors**.
- **Retries work for format and structure errors. They fail when the information isn't in the source** (e.g. it lives in an external document you never provided).
- Self-checking fields: extract `stated_total`, compute `calculated_total`, set a **`conflict_detected`** boolean → route conflicts to review.
- A **`detected_pattern`** field on findings lets you analyze dismissed findings later (which patterns devs reject).
- Pydantic (or similar) is in scope for validation.

| Retry works ✅ | Retry is futile ❌ |
|---|---|
| Wrong date format, bad enum value | The field's value **isn't in the document** |
| Missing required key, wrong type | The data lives in an attachment or external doc you **didn't send** |
| Value put in the wrong field | The scan is illegible or the page is missing |
| Arithmetic slip the model can recompute | A genuine conflict in the source (stated ≠ sum): flag it, don't "fix" it |

🎯 **Exam signal:** "retried 3 times, still null" + "value is in a referenced contract that wasn't provided" → **stop retrying; supply the source or mark it null/unclear**.

## 4.5 Batch processing strategy
- **Message Batches API:** **50% cheaper**, processes **within 24 h**, **no latency SLA**.
- Good fit: latency-tolerant work (overnight reports, weekly audits, nightly test generation). **Not** blocking pre-merge checks.
- **No multi-turn tool calling inside one batch request.** Each request is a single shot.
- **`custom_id`** correlates each request with its result. Results can come back in any order, and `custom_id` takes care of that.
- **Resubmit only the failed `custom_id`s**, with a fix (e.g. split oversized documents into chunks).
- **Refine the prompt on a sample first**, then run the large batch.
- **SLA arithmetic:** 24 h max processing + submission every 4 h → a **30 h** worst-case guarantee.

| | Synchronous Messages API | Message Batches API |
|---|---|---|
| Latency | Seconds | Up to 24 h, no SLA |
| Cost | 100% | **~50%** |
| Multi-turn tool use | ✅ | ❌ (single request/response) |
| Correlation | Request ↔ response directly | `custom_id` |
| Use for | Pre-merge checks, live agents, anything blocking | Overnight / weekly / bulk backfills |

🎯 **Exam signal:** "cut cost on a pre-merge check AND a nightly job" → **batch only the nightly job**. "Worried about result ordering" → `custom_id` solves it; it's not a reason to avoid batch.

## 4.6 Multi-instance and multi-pass review
- **Self-review is weak:** the generator keeps its own reasoning context and "agrees with itself."
- **An independent instance** (no generator context) **beats self-review instructions and beats extended thinking**.
- **Multi-pass:** per-file local passes + a cross-file / data-flow integration pass. This avoids attention dilution and contradictory findings in large PRs.
- **Verification pass** where each finding gets a self-reported confidence → use it for **routing** (e.g. what a human looks at first), not as a precision fix.

| Approach | Quality | Why |
|---|---|---|
| Same session "now review your code" | ❌ Weak | Keeps its reasoning context, so it shares the same blind spots |
| Extended thinking on the generator | ❌ Still weak | More thinking, same context |
| **Independent reviewer instance** | ✅ Strong | Fresh context, no anchoring |
| **Per-file passes + cross-file pass** | ✅ Strong for big PRs | Focused attention + catches interface and data-flow bugs |
| 3 runs, 2-of-3 consensus | ❌ | Suppresses real bugs found by only one run |
| Bigger model / bigger context window | ❌ | Attention ≠ window size |

🎯 **Exam signal:** "14-file PR, inconsistent and contradictory review" → **per-file + integration pass**. "Generated code reviewed by the same session misses bugs" → **independent instance**.

---
# 📘 Explained simply, with examples
> Added to understand the *why*, not just memorize.

## The core idea in one sentence
Treat Claude like **a meticulous new clerk**: give them a form with blanks they're allowed to leave empty (schema + nullable fields), show them 2–4 filled-in examples, check their arithmetic yourself, and have a *different* clerk audit the work.

## Diagram: choosing `tool_choice`
```mermaid
flowchart TD
    Q["Do you need structured output?"] -->|"No, text is fine"| A["tool_choice auto"]
    Q -->|Yes| K{"Do you know which schema?"}
    K -->|"No, doc type unknown"| B["tool_choice any - model picks the schema"]
    K -->|"Yes, or a step must run first"| C["Forced: type tool, name X"]
    C --> N["Next step in a follow-up turn"]
```

## Diagram: validation-retry loop
```mermaid
flowchart TD
    D[Document] --> E["Extract via forced tool"]
    E --> V{"Pydantic + semantic checks pass?"}
    V -->|Yes| OK["Store / downstream"]
    V -->|"No: format or structure error"| R["Retry: doc + failed output + specific errors"]
    R --> E
    V -->|"No: info absent from source"| H["Stop: null / unclear, or route to human"]
    R -.->|"max attempts reached"| H
```

## Diagram: sync vs batch decision
```mermaid
flowchart LR
    J["Job"] --> W{"Is someone or something blocked waiting?"}
    W -->|"Yes: pre-merge check, live agent"| S["Synchronous API"]
    W -->|"No: overnight, weekly"| T{"Needs multi-turn tool use?"}
    T -->|Yes| S
    T -->|No| B["Message Batches: 50% off, up to 24 h"]
```

## Code: extraction tool, nullable fields, forced choice
```python
import anthropic
client = anthropic.Anthropic()

extract_invoice = {
    "name": "extract_invoice",
    "description": "Extract invoice fields. Use null when a field is not present in the document. Never guess.",
    "input_schema": {                       # this schema IS the output schema
        "type": "object",
        "properties": {
            "vendor_name":  {"type": ["string", "null"]},
            "invoice_date": {"type": ["string", "null"], "description": "ISO 8601 (YYYY-MM-DD)"},
            "currency":     {"type": ["string", "null"], "description": "ISO 4217 code, e.g. USD"},
            "doc_category": {"type": "string",
                             "enum": ["invoice", "credit_note", "receipt", "other", "unclear"]},
            "category_detail": {"type": ["string", "null"], "description": "Required if doc_category is 'other'"},
            "line_items": {"type": "array", "items": {
                "type": "object",
                "properties": {"description": {"type": "string"}, "amount": {"type": "number"}},
                "required": ["description", "amount"]}},
            "stated_total":     {"type": ["number", "null"]},
            "calculated_total": {"type": "number", "description": "Sum of line_items amounts"},
            "conflict_detected": {"type": "boolean", "description": "true if stated_total != calculated_total"}
        },
        "required": ["doc_category", "line_items", "calculated_total", "conflict_detected"]
    }
}

resp = client.messages.create(
    model="claude-sonnet-5-5",              # ⚠️ check current IDs
    max_tokens=2048,
    tools=[extract_invoice],
    tool_choice={"type": "tool", "name": "extract_invoice"},   # forced
    system="Normalize dates to ISO 8601 and currency to ISO 4217. Leave unknown fields null.",
    messages=[{"role": "user", "content": doc_text}],
)
data = next(b.input for b in resp.content if b.type == "tool_use")
```

## Code: validation-retry with pydantic (and knowing when to stop)
```python
from pydantic import BaseModel, ValidationError, model_validator

class Invoice(BaseModel):
    vendor_name: str | None
    stated_total: float | None
    calculated_total: float
    conflict_detected: bool
    line_items: list[dict]
    @model_validator(mode="after")
    def check_sum(self):
        s = round(sum(i["amount"] for i in self.line_items), 2)
        if abs(s - self.calculated_total) > 0.01:
            raise ValueError(f"calculated_total {self.calculated_total} != sum of items {s}")
        return self

def extract_with_retry(doc_text, max_attempts=3):
    messages = [{"role": "user", "content": doc_text}]
    for attempt in range(max_attempts):
        raw = call_extract(messages)                     # forced tool call, returns tool_use.input
        try:
            inv = Invoice(**raw)
            if inv.conflict_detected:                    # semantic conflict in the SOURCE
                route_to_review(inv)                     # don't "retry it away"
            return inv
        except ValidationError as e:
            messages = [{"role": "user", "content":
                f"<document>{doc_text}</document>\n"
                f"<previous_extraction>{raw}</previous_extraction>\n"
                f"<validation_errors>{e}</validation_errors>\n"
                "Fix only these errors. If a value is not in the document, use null."}]
    route_to_review(raw)                                 # futile beyond this point
```

## Code: batch with `custom_id` + resubmit only failures
```python
requests = [{
    "custom_id": f"doc-{d.id}",
    "params": {"model": "claude-haiku-5-5", "max_tokens": 2048,   # ⚠️ check current IDs
               "tools": [extract_invoice],
               "tool_choice": {"type": "tool", "name": "extract_invoice"},
               "messages": [{"role": "user", "content": d.text}]}
} for d in docs]

batch = client.messages.batches.create(requests=requests)
# ... poll client.messages.batches.retrieve(batch.id) until processing_status == "ended"

failed = []
for r in client.messages.batches.results(batch.id):          # order NOT guaranteed
    if r.result.type == "succeeded": save(r.custom_id, r.result.message)
    else: failed.append(r.custom_id)

# resubmit ONLY the failures, with a fix (e.g. chunk oversized docs)
client.messages.batches.create(requests=rebuild_chunked(failed))
```

## 🌍 Real-world situations
| Situation | Decision | Reason |
|---|---|---|
| CI bot flags 40 "issues" per PR, devs ignore it | Explicit report/skip criteria; disable the noisiest category for now | Vague "be conservative" doesn't raise precision |
| Mixed inbox of invoices, receipts and contracts | One tool per schema + `tool_choice: "any"` | Doc type unknown; guarantees a tool call |
| Metadata must exist before enrichment | Force `extract_metadata`, enrich in the next turn | Forced choice controls ordering |
| Invoices pass the schema but totals are wrong | `calculated_total` vs `stated_total` + `conflict_detected` | Schemas don't catch semantic errors |
| 100k historical docs to backfill by Monday | Batch API, `custom_id`, prompt tested on a sample first | 50% cheaper; nobody is waiting |
| Claude-generated PR reviewed by the same session | Separate reviewer instance | Self-review keeps the generator's blind spots |
| 14-file PR gets contradictory comments | Per-file passes + cross-file integration pass | Avoids attention dilution |

## ⚠️ Common exam traps
- ❌ "Tell the model to be conservative / only report high-confidence issues" → doesn't improve precision.
- ❌ Making every field `required` → the model fabricates values. Use nullable fields + `"unclear"`.
- ❌ "Strict schema = correct data" → it removes syntax errors only.
- ❌ Retrying when the information is absent from the source.
- ❌ Retrying without sending the document + failed output + specific errors.
- ❌ Batch API for a blocking pre-merge check, or for work that needs multi-turn tool use.
- ❌ "Avoid batch because results come back out of order" → `custom_id`.
- ❌ Resubmitting the whole batch when only a few failed.
- ❌ Self-review or extended thinking instead of an independent reviewer; majority-vote consensus.
- ❌ Bigger context window to fix a diluted large-PR review.

## ✅ Self-check (answer without looking)
1. What's the difference between `tool_choice` `"any"` and forced, and when do you use each?
2. Why doesn't a strict schema catch an invoice whose items don't sum to the total? What does?
3. What three things go into a validation retry, and when is retrying futile?
4. Give two reasons a pre-merge check must not use the Batch API.
5. Your CI reviewer has a 60% false-positive rate on "style" findings. What's the first move?
6. Why does an independent instance beat "review your own work carefully with extended thinking"?
→ Practice in [[10 Practice Exam]] (scenarios 5 CI and 6 Structured Data Extraction).
