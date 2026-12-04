---
tags: [ccdv-f, domain1]
---
# 03 Agents & Workflows (14.7%)
Back: [[00 Home]] · See [[04 Tools & MCP]]

## Definitions
- **Workflow**: LLMs + tools orchestrated by **predefined code paths** (predictable)
- **Agent**: LLM **dynamically directs** its own process/tool use in a loop (flexible, costlier, riskier)
- Rule: **start simple**; add agentic complexity only when measurably needed.

## Workflow patterns
| Pattern | When |
|---|---|
| Prompt chaining | fixed sequential subtasks; gate between steps |
| Routing | classify input → specialized handler/model |
| Parallelization – sectioning | independent subtasks run concurrently |
| Parallelization – voting | same task N times for confidence |
| Orchestrator-workers | subtasks not known upfront; lead delegates |
| Evaluator-optimizer | generate → critique → refine loop with clear criteria |

## Agent loop
```
while not done:
    response = claude(messages, tools)
    if stop_reason == "end_turn": break
    if stop_reason == "tool_use":
        results = [run(t) for t in tool_use_blocks]
        messages += [assistant(response), user(tool_results)]
```
**Must have:** max iterations/turns · token/cost budget · timeouts · error handling returning `tool_result` w/ `is_error` · logging.
**Environment feedback each step** (tool output, test results) = ground truth, lets agent self-correct.

## Design principles
- Simplicity · transparency (show plan) · well-designed tool interface (ACI)
- **Human-in-the-loop** gates for destructive/irreversible/costly actions
- **Subagents**: isolate context (return summaries, not raw dumps), parallelize, specialize with own tools/prompt
- Manage long-running context: compaction/summarization, external memory (files/notes), checkpoints
- Sandbox execution; least-privilege tool access
- Agent SDK (Claude Agent SDK, Python/TS) gives the loop, tools, permissions, subagents, MCP, hooks out of the box.

## Failure modes
Runaway loops · context bloat · tool misuse from vague descriptions · compounding errors · prompt injection via tool results · unbounded cost.

---
# 📘 Explained simply, with examples

## The core idea
- **Workflow** = a cooking recipe: fixed steps, you decide the order in code.
- **Agent** = a chef with freedom: decides what to do, which tool to use and when to stop.
The recipe is cheaper, predictable and easy to debug. The chef is flexible but expensive and risky. **Start with a recipe; move to a chef only if you need it and measure it.**

## Diagram: workflow vs agent
```mermaid
flowchart LR
    subgraph Workflow - you control
    W1[Step 1] --> W2[Step 2] --> W3[Step 3]
    end
    subgraph Agent - Claude controls
    A1[Think] --> A2[Use tool] --> A3[Observe result] --> A1
    end
```

## Diagram: the 5 workflow patterns
```mermaid
flowchart TD
    subgraph Chaining
    C1[Extract] --> C2{Gate: valid?} --> C3[Summarize]
    end
    subgraph Routing
    R0[Classify] --> R1[Billing handler]
    R0 --> R2[Technical handler]
    end
    subgraph Parallelization
    P0[Input] --> P1[Subtask A]
    P0 --> P2[Subtask B]
    P1 --> P3[Combine]
    P2 --> P3
    end
    subgraph Orchestrator-workers
    O0[Orchestrator] --> O1[Worker 1]
    O0 --> O2[Worker 2]
    O0 --> O3[Worker N]
    end
    subgraph Evaluator-optimizer
    E1[Generate] --> E2[Evaluate] -->|Improve| E1
    end
```

## Diagram: the agent loop with safeguards
```mermaid
flowchart TD
    S[Start] --> L{Iterations < max\nand budget OK?}
    L -- No --> STOP[Stop and report]
    L -- Yes --> CALL[Call Claude with tools]
    CALL --> SR{stop_reason}
    SR -- end_turn --> DONE[Done]
    SR -- tool_use --> H{Risky action?}
    H -- Yes --> HUM[Human approval]
    H -- No --> RUN[Run tool]
    HUM --> RUN
    RUN --> RES[tool_result, with is_error if it failed]
    RES --> L
```

## Code example: minimal agent with limits
```python
MAX_TURNS = 10
messages = [{"role": "user", "content": task}]
for turn in range(MAX_TURNS):                          # ← iteration cap
    resp = client.messages.create(model=MODEL, max_tokens=1024,
                                  tools=TOOLS, messages=messages)
    if resp.stop_reason == "end_turn":
        break
    messages.append({"role": "assistant", "content": resp.content})
    results = []
    for b in resp.content:
        if b.type == "tool_use":
            try:
                if b.name in RISKY_TOOLS and not request_approval(b):   # ← human in the loop
                    out, err = "Action rejected by the user", True
                else:
                    out, err = execute(b.name, b.input), False
            except Exception as e:
                out, err = f"Failed: {e}. Try different parameters.", True
            results.append({"type": "tool_result", "tool_use_id": b.id,
                            "content": out, "is_error": err})
    messages.append({"role": "user", "content": results})
```

## 🌍 Real-world situations
| Situation | Design | Reason |
|---|---|---|
| Process invoices: extract → validate → record | Prompt chaining | Fixed, known steps |
| Support: split billing / technical / sales | Routing | Each type gets its expert prompt |
| "Fix this bug in the repo" | Agent (or orchestrator-workers) | You don't know which files you'll touch |
| Review a contract for legal, financial and privacy risks at once | Parallelization (sectioning) | Independent subtasks |
| Critical classification where a mistake is costly | Voting (N times + majority) | More confidence |
| Draft a text until it meets style criteria | Evaluator-optimizer | There are clear criteria |
| Agent that deletes data in production | Human approval + least privilege | Irreversible action |

## ⚠️ Traps
- "Always use a multi-agent agent" → ❌ simplicity first.
- Loop with no iteration/cost cap → ❌ runaway.
- Letting the agent decide on its own to delete/pay/send → ❌ human in the loop.
- Dumping all of the subagent's raw output into the main context → ❌ context bloat; return summaries.
- Vague tool descriptions → tool misused.
- Treating tool results (web, files) as instructions → ❌ prompt injection.

## ✅ Self-check
1. When do I use a workflow and when an agent?
2. Name the 5 patterns and a situation for each.
3. Which 4 safeguards are mandatory in an agent?
4. What is a subagent and what problem does it solve?
→ [[11 Practice Exam]] (questions 28–35).
