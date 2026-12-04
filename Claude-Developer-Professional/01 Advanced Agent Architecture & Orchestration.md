---
tags: [ccdv-p, domain1]
---
# 01 Advanced Agent Architecture & Orchestration (17%)
Back: [[00 Home]] · Traps: [[09 Anti-Patterns & Distractors]] · Review: [[15 Premium Cheat Sheet]]

**What this domain tests:** whether you can keep a *running* multi-agent system correct, recoverable and affordable. Foundations asked "can you build a coordinator with subagents?" Professional asks "the coordinator is in production, a worker is failing, the session died mid-run, the model is being upgraded, and context costs are climbing: what do you change?" Four skills, about 10 scored items:
- **1.1 Multi-Agent Orchestration**: hierarchies, parallel dispatch, isolation boundaries, inter-agent messages, approvals.
- **1.2 Durable Execution and State Management**: persistence, checkpoints, resume, memory, surviving model version changes.
- **1.3 Architecture Selection at Scale**: moving between workflow and agent based on production data; picking harness and team standards.
- **1.4 Context and Memory Architecture**: compaction, context editing, persistent memory, cache-safe instruction changes, tool search.

> [!info] Assumed from Foundations
> The agentic loop (`stop_reason` → `tool_use` → `tool_result`), the five workflow patterns, coordinator–subagent basics, and "start with the simplest pattern". See the Foundations vaults. This note covers only what changes at production scale.

---

## 1.1 Multi-Agent Orchestration
> Guide: *evaluating orchestration patterns for production multi-agent designs and inter-agent failures, including supervisor/worker hierarchies, parallel subagent dispatch, delegation and context-isolation boundaries, inter-agent communication, and human-in-the-loop and approval flows.*

### Supervisor/worker hierarchies
**Explained simply:** the supervisor is a tech lead. It splits the work, hands each piece to someone with a clean desk, checks what comes back, and decides what ships. Workers never see each other's desks.
- The supervisor **owns decomposition, routing, validation, aggregation and the final decision**. Workers own one bounded task.
- Keep hierarchies **shallow** (one supervisor level is the default). Every extra level adds latency, cost and a new place for context to get lost.
- Workers return **structured summaries** (findings, evidence, confidence, open questions), never their raw transcript. A supervisor that ingests raw worker dumps pays to re-read everything and loses the isolation benefit.
- Give workers a **cheaper model or lower effort** where the task allows. The supervisor stays on the strongest model your evals justify.

### Parallel subagent dispatch
**Explained simply:** send independent jobs out at the same time; wait only for jobs that depend on each other.
| Subtasks are… | Dispatch | Watch for |
|---|---|---|
| Independent (different sources, files, tenants) | **Parallel** fan-out | Rate-limit bursts (see [[02 Production Integration, Reliability & Knowledge Grounding]] 2.2), duplicated work |
| Dependent (B needs A's output) | **Sequential** | Errors that propagate downstream |
| Many identical, latency-tolerant items | **Batch**, not agents | Agents are overkill here |

- **Failure containment:** one worker failing must not fail the whole run. Collect partial results, mark the gap, and let the supervisor decide (retry that worker, proceed with a flagged gap, or escalate).
- **Bound the fan-out:** a concurrency cap per run and per tenant, plus a per-run token or cost budget. Unbounded fan-out is how a single request becomes a rate-limit incident.

```python
import asyncio, json, anthropic
client = anthropic.AsyncAnthropic()
SEM = asyncio.Semaphore(8)                      # concurrency cap per run

async def worker(task: dict) -> dict:
    async with SEM:
        try:
            r = await client.messages.create(
                model="claude-haiku-5-5", max_tokens=4000,
                system="Return JSON: {findings[], evidence[], confidence, open_questions[]}",
                messages=[{"role": "user", "content": json.dumps(task)}])  # full brief, no shared history
            if r.stop_reason != "end_turn":
                return {"task_id": task["id"], "status": "incomplete", "reason": r.stop_reason}
            return {"task_id": task["id"], "status": "ok", **json.loads(r.content[-1].text)}
        except anthropic.APIError as e:          # contain the failure; don't crash the run
            return {"task_id": task["id"], "status": "failed", "error": type(e).__name__}

async def supervise(tasks):
    results = await asyncio.gather(*(worker(t) for t in tasks))
    gaps = [r for r in results if r["status"] != "ok"]
    return results, gaps                         # supervisor decides: retry, flag, or escalate
```

### Delegation and context-isolation boundaries
**Explained simply:** each worker gets exactly the briefing it needs, no more, and the tools for its job, no more.
- A delegation contract has four parts: **objective, constraints, output schema, definition of done**. Missing any one is the usual root cause of "the worker did the wrong thing".
- Isolation is a **feature**: it keeps the supervisor's context small and stops one worker's bad data from contaminating others. The price is that **nothing is inherited**: every fact the worker needs goes in its brief.
- Isolation is also a **security boundary**: a worker that reads untrusted web content should not hold the tools that send email or write to production (see [[07 Runtime Guardrails & Production Security]]).

### Inter-agent communication and failures
| Symptom in traces | Likely cause | Proportionate fix |
|---|---|---|
| Two workers return overlapping results | Overlapping task scopes | Partition by distinct subtopic or source in the supervisor |
| Final answer misses a whole area, every worker "succeeded" | Decomposition too narrow | Fix the supervisor's plan, not the workers |
| Worker repeats work already done | Context lost in the handoff | Pass prior findings explicitly in the brief |
| Contradictory worker results merged silently | No validation step | Supervisor checks schema and conflicts, flags disagreements |
| Error from worker A becomes "fact" in worker B | Unvalidated propagation | Validate each output before passing it on; carry `status` and `confidence` |
| Agents delegating back and forth, cost climbing | No delegation cap | Depth and hop limits, per-run budget, loop detection |

- Instrument **one span per agent and per handoff** so you can see where a failure entered (see [[03 Observability & Production Monitoring]] and [[04 Advanced Debugging & Incident Response]]).

### Human-in-the-loop and approval flows
**Explained simply:** a human signs off only where a mistake is expensive or irreversible, not at every step.
- Put approval gates on **irreversible or high-blast-radius actions** (payments, deletes, external messages, production writes). Approving everything trains reviewers to click "yes".
- The gate is **deterministic code** (a tool wrapper, hook or permission policy), not a prompt line saying "ask before deleting".
- Approvals are **asynchronous**: the agent pauses, its state is checkpointed, and it resumes when the decision arrives (this is why 1.1 depends on 1.2).
- The approver needs a **structured summary** (action, arguments, reason, risk) because they do not have the transcript.

> ⚠️ Product note: the Agent SDK and Claude Code enforce this with permission modes, a `canUseTool`-style callback and `PreToolUse` hooks; Claude Managed Agents has per-tool permission policies (always allow, always ask, or an automatic evaluation mode) with a confirmation round-trip. Names and modes evolve; check current docs.

> [!tip] Exam signal
> "Supervisor context is huge and expensive" → **workers return structured summaries**. "One worker failure fails the whole job" → **failure containment + partial results**. "Must not send / delete / pay without sign-off" → **deterministic approval gate with checkpointed pause**. "Every worker succeeded but the answer has gaps" → **supervisor decomposition**.

> [!warning] Trap
> "Add more agents" or "add a reviewer agent that checks the others" to fix a handoff that drops context. More agents add more handoffs. Fix the **contract** (brief, schema, validation). Also wrong: a prompt instruction as the approval mechanism for irreversible actions.

---

## 1.2 Durable Execution and State Management
> Guide: *applying session persistence, checkpointing, resumability, and memory architecture patterns to long-running agents that must survive interruption, restart, and model version change.*

### Session persistence and checkpointing
**Explained simply:** save the game after every level. If the console crashes, you restart from the last save, not from the title screen.
- The Messages API is stateless, so **you** own the session. Store the conversation, plan, step counter and tool outcomes **outside the process** (database, durable store).
- **Checkpoint after every tool result**, before the next model call. That is the point where the work is real and replay is expensive.
- A checkpoint stores: `session_id`, `model` (pinned ID), prompt version, the full `messages` (including the complete `response.content`, so thinking, compaction and tool blocks survive), pending approvals, and completed side effects.

### Resumability and idempotency
**Explained simply:** if you resume and re-run "charge the card", the customer must not be charged twice.
- **Idempotency keys** on every side-effecting tool, derived from `session_id + tool_use_id`. On resume the tool sees the key, finds the earlier result, and returns it instead of acting again.
- Resume from the **last checkpoint**. If the crash happened between a tool call and its checkpoint, the idempotency key makes the re-run safe.
- Keep a **per-run budget and step cap** in the checkpoint so a resumed run cannot exceed what the original allowed.

```python
import anthropic, hashlib
client = anthropic.Anthropic()

def run(session_id: str, store, tools, execute_tool):
    s = store.load(session_id)                   # {model, prompt_version, messages, steps}
    while s["steps"] < s["max_steps"]:
        r = client.messages.create(model=s["model"], max_tokens=16000,   # pinned per session
                                   tools=tools, messages=s["messages"])
        s["messages"].append({"role": "assistant", "content": r.content})  # full content, not just text
        if r.stop_reason != "tool_use":
            s["status"] = r.stop_reason; store.save(session_id, s); return s
        results = []
        for b in (b for b in r.content if b.type == "tool_use"):
            key = hashlib.sha256(f"{session_id}:{b.id}".encode()).hexdigest()
            results.append({"type": "tool_result", "tool_use_id": b.id,
                            "content": execute_tool(b.name, b.input, idempotency_key=key)})
        s["messages"].append({"role": "user", "content": results})
        s["steps"] += 1
        store.save(session_id, s)                # checkpoint after every tool round
```

### Surviving restarts and model version changes
| Event | Durable answer |
|---|---|
| Process crash / deploy restart | Resume from checkpoint; idempotent tools |
| Long human approval wait | Persist and exit; resume on the approval event (no process held open) |
| New model version released | **Pin the model per session.** New sessions move via progressive rollout; in-flight sessions finish on the old version or migrate at a checkpoint boundary after evals pass |
| Prompt version change | Record the prompt version in the checkpoint; do not silently swap instructions under a running session |
| Session state too large | Compact or summarize into the checkpoint (see 1.4) |

- Switching model mid-session has hidden costs: **prompt caches are per model** (a cold start), and thinking blocks from one model may not be readable by another (the API drops them). Behavior can also shift (format, tool use, refusals). This is why migration goes through evals and rollout, see [[02 Production Integration, Reliability & Knowledge Grounding]] 2.3.

> ⚠️ Product note: Claude Managed Agents persists sessions server-side and pins sessions to a versioned agent configuration; the Agent SDK supports resuming and forking sessions by ID. These reduce what you build, but you still own idempotency of your own side effects. Check current docs for retention and resume semantics.

### Memory architecture
**Explained simply:** working memory is your desk, episodic memory is your notebook, long-term memory is the filing cabinet. You only pull a file when you need it.
| Layer | Lives in | Lifetime | Example |
|---|---|---|---|
| Working context | The current `messages` | One request window | Current tool results |
| Session state | Checkpoint store | One run (survives restarts) | Plan, step, approvals |
| Episodic summaries | Compaction / summaries | Long session | "Steps 1–40: found X, ruled out Y" |
| Persistent memory | Files, DB, memory tool | Across sessions | User preferences, learned project facts |

- Persistent memory is **retrieved on demand**, not loaded wholesale. It is also an attack surface: **memory poisoning** writes a malicious "fact" that later sessions trust. Scope memory per tenant/user and validate what gets written (see [[07 Runtime Guardrails & Production Security]]).

> [!tip] Exam signal
> "Agent restarted and re-sent emails / re-charged" → **idempotency keys + checkpoint after each tool result**. "Long-running agent must survive deploys" → **externalized session state + resume**. "Model upgrade mid-flight changed behavior" → **pin model per session, migrate via evals and rollout**.

> [!warning] Trap
> "Increase the timeout" or "keep the process alive longer" for a run that must survive restarts. That only moves the failure. Also wrong: "rely on the model to remember which actions it already took". The model cannot guarantee idempotency; your tool layer must.

---

## 1.3 Architecture Selection at Scale
> Guide: *evaluating production cost, reliability, and quality data to decide whether to evolve a running system between workflow and agentic patterns, and selecting the agent harness, framework, and reusable-pattern standards a team should adopt.*

### Evolving a running system: workflow ↔ agent
**Explained simply:** let the traces tell you. If the agent takes the same three steps 95% of the time, those steps should be code. If the workflow keeps failing on cases nobody predicted, that part needs an agent.
| Production evidence | Move | Why |
|---|---|---|
| Agent traces show the **same tool sequence** in most runs | Agent → **workflow** (or a workflow with one agentic step) | Cheaper, faster, easier to test and debug |
| Agent cost per task high, quality no better than a fixed chain | Agent → workflow | Autonomy is not buying quality |
| Workflow fails on a growing **long tail** of unanticipated inputs | Workflow → **agent for that branch** | Model-driven steps handle variation |
| Multi-step task where steps depend on discoveries | Keep or adopt agent | Path can't be specified in advance |
| Regulated step that must always happen | Code it, regardless of pattern | Deterministic control |

- Decide on **cost per completed task, success rate, and quality metrics** from production cohorts (see [[05 Evaluation Engineering & QA]] and [[06 Cost & Latency Optimization at Scale]]), not on per-request cost or on a single trace.
- **Hybrid is normal:** a deterministic pipeline with one agentic node is often the right answer.
- Change the architecture through the same **progressive rollout** as any other release: shadow the new path, compare on evals, canary, then cut over with rollback.

### Selecting the harness
| Option | You own | Fits when |
|---|---|---|
| Messages API, manual loop | Loop, state, tools, hosting | Full control, custom flow, ZDR or platform constraints |
| SDK tool runner | Tools, state, hosting | Your own tools, standard loop |
| Claude Agent SDK | Hosting, config | Claude Code-style agent (files, shell, subagents, hooks) on your infra |
| Claude Managed Agents | Agent config, custom tools | You want Anthropic to host the loop, sandbox and session state |

- Weigh **platform constraints**: where it must run (first-party API vs Bedrock/Vertex/Foundry), data-retention requirements, and which features each surface supports. A harness that depends on a beta feature missing on your platform is the wrong choice.

> ⚠️ Product note: Managed Agents is beta and not available on every cloud platform, and some retention commitments (such as ZDR) may not apply to it. Verify eligibility and platform availability before standardizing on it.

### Reusable-pattern standards
- Standardize **a small set of patterns** per team: one harness, one delegation contract schema, one tool-error format, one checkpoint format, one tracing convention.
- Shared Skills, prompts and MCP servers need **owners, versioning and review** before reuse (see [[08 Agent Fleet Operations for Software Delivery]] 8.4).
- Standards exist to make incidents debuggable across teams, not for uniformity's sake.

> [!tip] Exam signal
> "Traces show the agent follows the same path almost every time" → **convert to a workflow**. "Workflow keeps breaking on new input types" → **agentic step for that branch**. "Which framework should the team adopt?" → the one that meets **platform, retention and control requirements** with the least owned code, plus written standards.

> [!warning] Trap
> "Rewrite everything as a multi-agent system" because it's more capable, or "keep the agent because it works" when data shows a workflow is cheaper at equal quality. The exam rewards **data-driven, incremental** change, rolled out with rollback.

---

## 1.4 Context and Memory Architecture
> Guide: *evaluating context-policy options for long-running agents approaching context limits or cost ceilings, including context compaction and editing, persistent memory, cache-safe instruction changes mid-conversation, and tool-use techniques that keep large tool catalogs out of the context window.*

### Choosing a context policy
**Explained simply:** a long-running agent's context is a suitcase. Context editing throws out used tickets, compaction folds clothes into a smaller bag, memory ships things home, and tool search packs only the tools you'll use on this trip.
| Situation | Policy | Trade-off |
|---|---|---|
| Old tool results dominate the context | **Context editing** (clear stale tool results / thinking) | Cheap; cleared detail is gone unless saved elsewhere |
| Conversation approaching the context limit | **Compaction** (summarize earlier history) | Keeps continuity; summary can drop details |
| Facts needed in a later session | **Persistent memory** (memory tool, files, DB) | Survives sessions; must be scoped and validated |
| Hundreds of tools, few used per request | **Tool search / deferred loading** | Small context; one extra search step |
| Huge reading task inside one loop | **Subagents** with isolated context | Main context stays small; more calls |
| Cost ceiling, not limit | Edit/compact earlier, cache the stable prefix, route reading to cheaper workers | Measure cost per completed task |

- Order matters: **clear what's stale first, compact what's long second, offload what must persist third.** Many long-running agents use all three.
- Save critical facts to memory or the checkpoint **before** clearing or compacting them.
- `stop_reason: model_context_window_exceeded` (or a context-length 400 at request time) means the window is full: compact or trim, **don't retry unchanged**.

### Cache-safe instruction changes mid-conversation
**Explained simply:** the cache matches the prompt from the start. Change one byte near the top and everything after it is re-billed at full price.
- Render order is `tools` → `system` → `messages`. Editing the system prompt, reordering tools, adding/removing a tool or switching model mid-session **invalidates the cache** for everything after the change.
- To change instructions mid-run, **append** the new instruction later in the conversation (a mid-conversation system message where supported, otherwise a clearly marked note in the next user turn). The cached prefix survives.
- Verify with `usage.cache_read_input_tokens`. If it drops to zero after a "small" change, the change touched the prefix.

### Keeping large tool catalogs out of context
- **Tool search:** mark most tools `defer_loading: true` and include a search tool. Claude searches, and only matching schemas are loaded. Definitions are appended, which preserves the cache.
- **MCP at scale:** expose many servers through a gateway, but don't send every schema on every request.
- **Programmatic tool calling:** Claude writes code that calls tools in a sandbox, so large intermediate results never enter the context, only the script's output.

```python
r = client.beta.messages.create(
    model="claude-opus-5-5", max_tokens=16000,
    betas=["context-management-2025-06-27"],
    context_management={"edits": [{"type": "clear_tool_uses_20250919"}]},  # drop stale tool results
    tools=[{"type": "tool_search_tool_bm25_20251119", "name": "tool_search_tool_bm25"},
           *[{**t, "defer_loading": True} for t in big_catalog],          # loaded only when found
           always_needed_tool],                                            # at least one non-deferred
    messages=session_messages,                       # instruction changes appended here, not in system
)
```

> ⚠️ Product note: context editing, compaction and tool search are beta or recently GA, with dated type names and beta headers (compaction uses a separate edit type and header from context editing). The memory tool is client-side: Claude issues file operations and **you** implement storage. Check current names, triggers and platform availability before relying on them.

> [!tip] Exam signal
> "Agent hits the context limit after many tool calls" → **context editing / compaction**. "Needs to remember across sessions" → **persistent memory**. "Changed the system prompt mid-session and cost jumped" → **append the instruction instead; keep the prefix stable**. "300 tools in every request" → **tool search / deferred loading**.

> [!warning] Trap
> "Move to a model with a bigger context window" as the fix for a growing agent context. It postpones the limit and raises cost per turn. Also wrong: "edit the system prompt to add the new rule" (breaks the cache) and "load all memory at session start" (memory belongs on demand).

---

## Key takeaways
- Supervisors **decompose, route, validate and decide**; workers get a full brief and return **structured summaries**.
- Parallel dispatch needs **concurrency caps, per-run budgets and failure containment** (partial results, flagged gaps).
- Most inter-agent failures are **contract failures** (scope, brief, schema, validation), not model failures.
- Approval gates go on **irreversible actions**, are **deterministic**, and **pause with a checkpoint**.
- Durable agents: **external session state, checkpoint after every tool round, idempotency keys** on side effects.
- **Pin the model per session**; move sessions to a new model through evals and progressive rollout.
- Memory is layered: working context, session state, summaries, persistent memory **retrieved on demand and scoped**.
- Move workflow ↔ agent on **production data** (cost per completed task, success rate, quality), incrementally.
- Pick the harness that meets **platform, retention and control** requirements with the least owned code; standardize a few patterns.
- Context policy: **clear stale, compact long, offload persistent, search tools**.
- Mid-conversation instruction changes are **appended**, not edited into the prefix.
- A bigger context window, more agents or a stronger prompt are rarely the proportionate fix.

## Related
- [[02 Production Integration, Reliability & Knowledge Grounding]] (fallbacks, rate limits, model migration)
- [[03 Observability & Production Monitoring]] (per-agent spans, cache metrics)
- [[04 Advanced Debugging & Incident Response]] (multi-agent failure diagnosis)
- [[05 Evaluation Engineering & QA]] (evals that justify architecture changes)
- [[06 Cost & Latency Optimization at Scale]] (cost per task, caching strategy)
- [[07 Runtime Guardrails & Production Security]] (approval gates, memory poisoning)
- [[08 Agent Fleet Operations for Software Delivery]] (parallel coding agents, shared standards)
- [[09 Anti-Patterns & Distractors]] · [[15 Premium Cheat Sheet]]
