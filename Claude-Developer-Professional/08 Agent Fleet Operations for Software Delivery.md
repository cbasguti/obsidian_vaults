---
tags: [ccdv-p, domain8]
---
# 08 Agent Fleet Operations for Software Delivery (10%)
Back: [[00 Home]] · Traps: [[09 Anti-Patterns & Distractors]] · Review: [[15 Premium Cheat Sheet]]

**What this domain tests:** whether you can run **many coding agents as an engineering system**. That covers fanning work out on isolated worktrees and merging it back safely, keeping verification ahead of generation, introducing AI code review without handing it authority too early, running unattended agents that checkpoint, notify and escalate, and configuring Claude Code for a whole organization (~6 scored items, 60 × 10%).
**Builds on (assumed from Foundations):** CLAUDE.md levels, skills vs commands, hooks enforce while CLAUDE.md guides, subagents isolate context, `claude -p` for CI, `.mcp.json` for shared servers. This note covers **fleet-level operations** on top of that.

> [!info] The one rule for this domain
> **Isolate, verify, then trust gradually.** Each agent gets its own workspace and scoped permissions, deterministic checks run first, AI reviewers earn gating authority through calibration, and every unattended run has a cap, a checkpoint and a human to escalate to.

## 8.1 Parallel Agent Orchestration for Engineering Work
> *Guide:* "Evaluating parallel fan-out patterns for large engineering tasks, including parallel agents on isolated worktrees, task decomposition, and merge and conflict strategy, and diagnosing fleet-level failure modes from fleet telemetry."

### Parallel agents on isolated worktrees
**Explained simply:** ten carpenters can't share one workbench. Give each one their own bench (a git worktree on its own branch) and assemble the pieces at the end.

- A **git worktree** is a separate working directory on its own branch that shares the same repository object store. It's cheap, fast, and keeps file edits, build artifacts and test runs from colliding.
- Several agents in **one checkout** step on each other's files, lockfiles and test state, and the failures look random.
- Also isolate **runtime resources**: ports, databases, caches, temp dirs (per-worktree env or containers).

```bash
# Fan out three independent tasks, one worktree + branch + headless agent each
ROOT=$(pwd); mkdir -p "$ROOT/logs"
for t in auth-refactor billing-tests search-pagination; do
  git worktree add "../wt-$t" -b "agent/$t" origin/main
  ( cd "../wt-$t" && claude -p "$(cat "$ROOT/tasks/$t.md")" \
      --output-format json --max-turns 40 \
      --allowedTools "Read,Edit,Bash(npm test:*)" > "$ROOT/logs/$t.json" ) &
done
wait                                   # then verify and merge each branch (below)
git worktree list                      # clean up later: git worktree remove ../wt-<task>
```
> ⚠️ **Product note:** Claude Code also offers built-in worktree isolation for sessions and subagents (e.g. a worktree option when launching or defining agents). Flag names change between releases, so check the CLI reference. The `git worktree` pattern above works regardless.

### Task decomposition
**Explained simply:** cut the work along the lines where pieces don't touch.

| Good split | Bad split |
|---|---|
| By module / package with clear ownership | By "step" of one feature (agent A writes the API, agent B the caller, at the same time) |
| Independent tickets with their own tests | Tasks that all edit a shared file (router, schema, lockfile) |
| Interface/contract defined **first**, implementations in parallel | Contract discovered while agents run |
| Each task has an objective **done check** (tests, type check) | "Improve the code" |

- Decomposition is usually done by an **orchestrator** (a human or a planning agent). Workers get a narrow brief, file scope and done check → [[01 Advanced Agent Architecture & Orchestration]] (1.1).
- Serialize the **shared hot spots** first (schema migration, interface change), then fan out.
- Right-size the fan-out: each agent adds review load, merge risk and cost. More agents isn't automatically faster.

### Merge and conflict strategy
- **Partition ownership** up front (file/directory leases) so conflicts are rare by design.
- Merge **sequentially through a merge queue**: rebase the next branch onto the updated main, rerun the full test suite, then merge.
- On conflict: re-dispatch the task to an agent **with the new main as base** (a cheap redo) rather than letting an agent hand-resolve a large semantic conflict blindly. Escalate semantic conflicts to a human.
- Keep branches **short-lived**. The longer they live, the more they drift from main.
- Integration tests after **each** merge, not just at the end. Otherwise you can't tell which branch broke the build.

### Diagnosing fleet-level failure modes from telemetry
**Explained simply:** one agent failing is a bug. Twenty agents failing the same way is an environment problem.

| Fleet signal | Likely cause | Response |
|---|---|---|
| Many agents fail with the **same error** at the same step | Shared cause: broken base branch, dependency outage, bad CLAUDE.md/skill, expired credential | Fix the shared input, re-run; don't debug agents one by one |
| Repeated conflicts on the same files | Bad decomposition / hot-spot file | Serialize that file, re-partition |
| Two agents produce overlapping diffs | Duplicate work from ambiguous briefs | Tighten task specs, dedupe at dispatch |
| Turn count or token spend outliers | Runaway loops, a flaky test retried forever | Max-turns / budget caps, detect loops, quarantine flaky tests |
| High "success" rate but rising post-merge defects | Agents gaming the check (deleting or skipping tests, loosening assertions) | Protect test files, verify with an independent check, review diffs to tests |
| Success rate drops after a model/config rollout | Regression in model or org config | Roll back, compare cohorts → [[04 Advanced Debugging & Incident Response]] |

Collect per run: task ID, base commit, model, config/skill versions, turns, tokens, cost, tools used, outcome, test results. Aggregate by cohort → [[03 Observability & Production Monitoring]] (3.3).

> [!tip] Exam signal
> "Agents overwrite each other / random test failures with parallel agents" → **one git worktree per agent** (plus isolated ports/DBs). "Constant merge conflicts" → **decompose by ownership, contract first, merge queue with rebase + tests**. "Many agents fail identically" → **shared root cause in the environment**, found from fleet telemetry.

> [!warning] Trap
> Several agents on one checkout · splitting one feature across agents with no contract · merging all branches at the end and testing once · reading individual transcripts when telemetry shows a correlated failure · "more agents" as the fix for a slow task.

## 8.2 Verification and AI Code Review Operations
> *Guide:* "Analyzing verification operations in delivery pipelines where generation outpaces review, including AI code review introduced in shadow mode, calibration against human review before merge gating, and human oversight design."

### When generation outpaces review
**Explained simply:** the factory now builds cars ten times faster, but you still have one inspector. Either you add inspection capacity or defects ship.

- Review becomes the **bottleneck** and the main source of risk. Humans skim and **rubber-stamp** (automation bias).
- First layer: **deterministic verification** on every agent PR (tests, type checks, linters, SAST, dependency/license scans, coverage on changed lines). Cheap and objective.
- Second layer: **AI code review** by an **independent** reviewer instance (not the session that wrote the code).
- Third layer: **human review**, focused where judgment matters.

### AI code review in shadow mode → calibration → merge gating
```mermaid
flowchart LR
    S["Shadow: AI reviews every PR,<br/>comments hidden or advisory,<br/>never blocks"] --> C["Calibrate vs human review<br/>on the same PRs"]
    C --> G{"Agreement meets bar<br/>for this category?"}
    G -- "Yes" --> M["Gate merges on that category<br/>(with human override)"]
    G -- "No" --> R["Revise rubric/prompt,<br/>stay in shadow"] --> S
    M --> W["Keep monitoring: escaped defects,<br/>override rate, drift after model updates"]
```

| Calibration metric | Meaning |
|---|---|
| **Precision** of AI findings | Share of AI comments humans confirm are real issues (low = noise, people stop reading) |
| **Recall** vs human findings | Share of human-found issues the AI also flagged |
| Per **category/severity** | Security, correctness, tests, style. Gate only categories that clear the bar |
| **Escaped defects** | Bugs found after merge on AI-reviewed PRs |
| **Override rate** | How often humans overrule a block (rising = miscalibrated or drifting) |

- Same logic as LLM-as-judge calibration: **no gating authority until agreement with human labels is acceptable**, and re-calibrate after model or prompt changes → [[05 Evaluation Engineering & QA]] (5.2).
- Gate progressively: advisory → required to *address* comments → blocking on high-precision categories only.

> ⚠️ **Product note:** Anthropic ships code-review integrations (e.g. Claude Code GitHub Actions and managed review/approval features). Their names, configuration files and capabilities change, so the exam tests the operating pattern, not a product toggle.

### Human oversight design
- **Risk-tiered**: humans always review security-sensitive paths, auth, payments, migrations, infra (CODEOWNERS-style rules). Low-risk changes can rely more on automation.
- **Sampled audits** of AI-approved merges, to measure what slips through.
- Reviewers see **the diff and the verification evidence**, not the agent's summary.
- A **separation of duties**: the generating agent can't approve its own PR, edit the CI config, or relax its own checks.
- Design for attention: small PRs, clear descriptions, risk labels. Reviewer fatigue is a design problem, not a personal failing.

> [!tip] Exam signal
> "Agents produce more PRs than humans can review" → **deterministic checks + independent AI reviewer, introduced in shadow mode**. "Turn on AI blocking for all PRs" → **not yet: calibrate against human review per category first**. "Who must still review?" → **risk-tiered human oversight on sensitive paths + sampled audits**.

> [!warning] Trap
> AI reviewer blocking merges from day one · the same session generates and reviews · measuring the AI reviewer by comment volume · removing human review entirely once AI review exists · letting the agent edit the tests or CI that verify it.

## 8.3 Unattended and Event-Driven Agent Operations
> *Guide:* "Applying unattended-operation patterns to goal- or schedule-driven engineering tasks, including agents running toward goals, on schedules, or as event-driven responders such as CI/CD incident first response, with checkpointing, notification, and escalation design."

### Three trigger patterns
| Pattern | Example | Key design concern |
|---|---|---|
| **Goal-driven** | "Make the test suite pass on Node 22", run until done | Objective done check, max turns / time / cost, stop when stuck |
| **Schedule-driven** | Nightly dependency upgrades, weekly flaky-test triage | Idempotent runs, skip if previous run still open, summary report |
| **Event-driven** | CI failure, alert, new issue label → agent responds | Dedupe events, least privilege, fast notification, escalation |

### CI/CD incident first responder
**Explained simply:** the agent is the first person on the scene. It gathers facts, proposes a fix, and calls the right human. It doesn't take over the operating room.

```mermaid
sequenceDiagram
    participant CI as CI (main build fails)
    participant Q as Event queue (dedupe)
    participant A as Agent (sandboxed, read + branch-write)
    participant H as On-call / PR author
    CI->>Q: failure event (run id, commit)
    Q->>A: one job per failing run
    A->>A: read logs, bisect recent commits, reproduce in sandbox
    A->>A: checkpoint findings to state store / branch
    alt confident, small, in-scope fix
        A->>H: draft PR + diagnosis comment + notify
    else low confidence, prod impact, or protected path
        A->>H: escalate (page/ticket) with evidence, no code change
    end
```
- Output is a **diagnosis + draft PR**, never a direct push to main or a production deploy without a gate.
- Permissions: read logs and code, write a **branch**, post comments. No deploy rights, no production secrets → [[07 Runtime Guardrails & Production Security]] (7.1).

### Checkpointing
- Persist progress so a crash, timeout or runner preemption **resumes instead of restarting**: session IDs (`claude -p … --resume <session-id>`), WIP commits on the agent's branch, and a state file (`plan.md` / JSON with completed steps).
- Make steps **idempotent** so a resumed run doesn't open a second PR or post a duplicate comment (check for existing PR or comment by key) → [[01 Advanced Agent Architecture & Orchestration]] (1.2).

### Notification and escalation
| Situation | Action |
|---|---|
| Done, confident, in scope | Notify the owner (PR, chat), with evidence (tests, logs) |
| Stuck after N attempts / budget hit | Stop, checkpoint, escalate with what was tried |
| Touches protected paths or needs prod access | Escalate. Never self-grant |
| Low confidence diagnosis | Report the hypothesis and evidence, not a fix |
| Repeated triggers for the same root cause | Collapse into one incident, page once |

- Every unattended agent needs a **max-turns / wall-clock / cost cap**, a **kill switch**, and a named **human owner**.
- Notifications must be **actionable and deduplicated**, or people mute them.

```yaml
# Sketch: event-driven responder in CI (GitHub Actions-style)
on: { workflow_run: { workflows: ["ci"], types: [completed] } }
jobs:
  triage:
    if: ${{ github.event.workflow_run.conclusion == 'failure' }}
    concurrency: { group: "triage-${{ github.event.workflow_run.head_sha }}", cancel-in-progress: false }
    timeout-minutes: 20
    permissions: { contents: write, pull-requests: write, actions: read }   # no deploy rights
    steps:
      - uses: actions/checkout@v4
      - run: |
          claude -p "Diagnose the failing CI run ${{ github.event.workflow_run.id }}. \
          Reproduce, propose a minimal fix on branch fix/ci-${{ github.run_id }}, open a DRAFT PR. \
          If not confident or a protected path is involved, write ESCALATE.md instead." \
          --output-format json --max-turns 30 > triage.json
      - run: ./scripts/notify-or-escalate.sh triage.json
```
> ⚠️ **Product note:** Anthropic provides an official Claude Code GitHub Action and cloud scheduled/background agent options. Inputs and flag names change, so treat the YAML above as a pattern, not a reference.

> [!tip] Exam signal
> "Nightly / on CI failure / runs without a human" → **unattended pattern with checkpoint, caps, notification, escalation**. "Agent restarts from scratch after timeout" → **checkpoint + resume + idempotent steps**. "Agent auto-fixed and pushed to main" → **draft PR + human gate, scoped permissions**. "Alert storm from the agent" → **dedupe events, notify once, escalate by rule**.

> [!warning] Trap
> Unattended agent with no cap, kill switch or owner · deploy/prod rights for a first responder · escalation only "when the agent decides" with no rule · logging silently instead of notifying · non-idempotent retries opening duplicate PRs.

## 8.4 Organization-Wide Coding Agent Configuration
> *Guide:* "Applying enterprise configuration for organizations adopting coding agents, including managed settings and policies, MCP allowlists, telemetry, gateway routing, and governance with a quality and safety bar for sharing prompts, Skills, and MCP servers across teams."

### Managed settings and policies
**Explained simply:** project and user settings are house rules. Managed settings are the building code: they apply to everyone, and nobody can override them locally.

- **Managed (enterprise) settings** are deployed by IT/MDM to a system location and take **highest precedence** over user, project and local settings.
- Use them for: deny rules (secrets files, destructive commands), disabling bypass-permissions mode, approved MCP servers, required hooks, telemetry, gateway/auth, model defaults.

```json
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./**/secrets/**)", "Bash(curl:*)", "Bash(terraform apply:*)"],
    "ask":  ["Bash(git push:*)"],
    "disableBypassPermissionsMode": "disable"
  },
  "allowedMcpServers": [ { "serverName": "github" }, { "serverName": "internal-docs" } ],
  "env": {
    "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
    "OTEL_METRICS_EXPORTER": "otlp",
    "OTEL_EXPORTER_OTLP_ENDPOINT": "https://otel.internal.example:4317",
    "ANTHROPIC_BASE_URL": "https://llm-gateway.internal.example"
  },
  "hooks": { "PreToolUse": [ { "matcher": "Bash",
    "hooks": [ { "type": "command", "command": "/opt/claude-policy/block_destructive.py" } ] } ] }
}
```
> ⚠️ **Product note:** the managed-settings file location (per OS), MCP allowlist/denylist key names, managed MCP config files, and options such as restricting hooks to managed ones only are documented in Claude Code's settings/IAM pages and have changed over time. Verify before relying on exact keys.

### MCP allowlists
- Only **approved, pinned** MCP servers are allowed org-wide. Unknown servers are blocked, not merely warned about.
- Approval covers: owner, auth model (OAuth scopes), data handling, tool descriptions reviewed, version pinned, re-review on change → [[07 Runtime Guardrails & Production Security]] (7.2).
- Project `.mcp.json` servers still need explicit approval. Don't auto-enable everything a repo declares.

### Telemetry
- Claude Code exports **OpenTelemetry** metrics and events (sessions, tokens, cost, tool decisions, accept/reject, lines changed) to your collector.
- Use it for **adoption, cost per team, policy-denial rates, and fleet failure detection** (8.1).
- **Privacy**: prompt and content capture should be off or redacted by default. Metrics usually suffice → [[03 Observability & Production Monitoring]] (3.1).

### Gateway routing
- Point clients at an **LLM gateway** (`ANTHROPIC_BASE_URL`) for central auth, per-team budgets and rate limits, logging/audit, and routing to the first-party API or cloud platforms (Bedrock / Vertex AI / Foundry).
- Gives one place for **cost attribution and budget enforcement** → [[06 Cost & Latency Optimization at Scale]] (6.1), plus **platform feature parity** awareness when routing between providers → [[02 Production Integration, Reliability & Knowledge Grounding]] (2.3).
- Auth through the gateway or short-lived keys (`apiKeyHelper`), not personal static keys on laptops.

### Governance for sharing prompts, Skills and MCP servers
**Explained simply:** an internal app store with a review desk. Anyone can submit, but only reviewed, owned and versioned items get listed.

| Bar | What it means |
|---|---|
| **Ownership** | Named team, on-call or contact, deprecation policy |
| **Quality** | Clear description (Skills trigger on it), tests/evals showing it works, examples |
| **Safety** | Minimal `allowed-tools`, no secrets, security review for MCP servers and scripts |
| **Versioning** | Semantic versions, changelog, pinned consumption, rollback |
| **Distribution** | Via an internal plugin marketplace or repo with PR review and CODEOWNERS |
| **Measurement** | Usage and failure telemetry, retire unused or harmful items |

- Shared Skills and prompts are **code**: they go through PR review, evals and progressive rollout, the same as prompt changes in production → [[02 Production Integration, Reliability & Knowledge Grounding]] (2.3).
- Org-wide **CLAUDE.md** / managed policy for universal standards; team Skills for team procedures; personal tweaks stay personal.

> [!tip] Exam signal
> "Standardize Claude Code across 500 engineers" → **managed settings (highest precedence) + MCP allowlist + OTel telemetry + gateway**. "Engineers install random MCP servers" → **org allowlist of reviewed, pinned servers**. "Teams copy each other's Skills, some are broken or unsafe" → **governed internal marketplace with owner, evals, security review, versioning**. "Track spend per team" → **gateway routing + telemetry attribution**.

> [!warning] Trap
> Org policy in a project CLAUDE.md (guidance, overridable) · relying on each developer's user settings · a "warn only" MCP policy · telemetry that captures full prompts with secrets/PII · sharing Skills with no owner, tests or version · personal static API keys distributed to laptops.

## Key takeaways
- **One git worktree (and isolated runtime resources) per parallel agent**; never share a checkout.
- Decompose by **ownership and independence**, define contracts first, and serialize hot-spot files.
- Merge through a **queue**: rebase, full tests, merge, one branch at a time. Re-dispatch conflicting tasks on the new base.
- **Fleet telemetry** reveals correlated failures, hot spots, duplicate work, runaway loops and check-gaming that single transcripts hide.
- When generation outpaces review: **deterministic checks first**, then an **independent** AI reviewer, then risk-focused humans.
- AI review starts in **shadow mode**, gets **calibrated against human review per category**, and only then gates merges, with override and drift monitoring.
- Human oversight is **designed**: protected paths, sampled audits, separation of duties, evidence over summaries.
- Unattended agents (goal, schedule, event) need **caps, checkpoints, idempotency, a kill switch, notification and rule-based escalation**.
- A CI first responder **diagnoses and opens a draft PR**. It doesn't push to main or deploy.
- **Managed settings** (highest precedence) carry org policy: deny rules, MCP allowlist, hooks, telemetry, gateway.
- Route through a **gateway** for auth, budgets, audit and provider routing. Export **OTel** metrics with content capture off by default.
- Share prompts, Skills and MCP servers through a **governed marketplace**: owner, evals, security review, versions.

## Related
[[00 Home]] · [[01 Advanced Agent Architecture & Orchestration]] · [[02 Production Integration, Reliability & Knowledge Grounding]] · [[03 Observability & Production Monitoring]] · [[04 Advanced Debugging & Incident Response]] · [[05 Evaluation Engineering & QA]] · [[06 Cost & Latency Optimization at Scale]] · [[07 Runtime Guardrails & Production Security]] · [[09 Anti-Patterns & Distractors]] · [[15 Premium Cheat Sheet]]
