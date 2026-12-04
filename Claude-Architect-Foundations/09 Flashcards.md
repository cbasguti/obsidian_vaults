---
tags: [ccar-f, flashcards]
---
# 09 Flashcards

> [!info] Format
> Spaced Repetition plugin: one card per line, `Question::Answer`.
> Organised by domain, following the vault's notes.

Back: [[00 Home]]

---

## Exam format

How many items are on CCAR-F?::60 (multiple-choice and multiple-response)
How long is the CCAR-F exam?::120 minutes
What is the CCAR-F passing score?::Scaled 720 on a 100–1,000 scale (not 72%)
How are scenarios used on CCAR-F?::4 scenarios are drawn at random from a bank of 6; each frames a set of questions
What are the 6 CCAR-F scenarios?::Customer Support Agent · Code Generation with Claude Code · Multi-Agent Research · Developer Productivity · Claude Code for CI · Structured Data Extraction
CCAR-F domain weights?::D1 Agentic 27% · D2 Tools/MCP 18% · D3 Claude Code 20% · D4 Prompt/Structured 20% · D5 Context/Reliability 15%
How long is the CCAR-F certification valid?::12 months
What does "proportionate first response" mean on the exam?::Pick the cheapest fix that addresses the stated root cause before heavier infrastructure

## D1 · Agentic Architecture & Orchestration

When does an agentic loop continue?::While `stop_reason == "tool_use"`: run the tools, append results, call again
When does an agentic loop terminate?::When `stop_reason == "end_turn"`
Name the 3 loop-termination anti-patterns in the guide.::Parsing natural-language "done" signals · arbitrary iteration caps as the primary stop · treating assistant text as completion
Where do tool results go between loop iterations?::Appended to the conversation history so the model can reason about the next step
What is the hub-and-spoke pattern?::A coordinator manages all subagent communication, error handling and information routing
Do subagents inherit the coordinator's conversation history?::No: context is isolated; pass everything explicitly in the prompt
Which tool spawns subagents (exam terminology)?::The Task tool; the coordinator's `allowedTools` must include `"Task"`
How do you run subagents in parallel?::Emit multiple Task tool calls in a single coordinator response
<!--SR:!2026-12-02,0,230-->
What does an `AgentDefinition` hold?::Description, system prompt and tool restrictions for a subagent type
What should a coordinator prompt specify?::Research goals and quality criteria, not step-by-step procedures
Report misses whole subtopics though each subagent did its job. Root cause?::Coordinator's task decomposition was too narrow
How should subagent findings be passed to synthesis?::Complete findings in the prompt, in a structured format separating content from metadata (URL, doc, page)
Why do prompts alone fail for "verify identity before refund"?::Prompt compliance is probabilistic (non-zero failure rate) → needs a programmatic prerequisite
How do you block `process_refund` until identity is verified?::Programmatic prerequisite/gate that blocks the tool until `get_customer` returns a verified ID
What goes in a structured human handoff?::Customer ID, root cause, amounts, actions taken, recommended action: the human has no transcript
What does a `PostToolUse` hook do?::Transforms tool results before the model sees them (e.g. normalise timestamps/status codes)
How do you guarantee refunds over $500 never execute?::An interception hook on the outgoing tool call that blocks and redirects to human escalation
Hooks vs prompts?::Hooks = deterministic guarantee · prompts = probabilistic guidance
When use prompt chaining vs dynamic decomposition?::Chaining for predictable multi-aspect work · dynamic for open-ended investigations
How to review many files without attention dilution?::Per-file local passes + a separate cross-file integration pass
What does `--resume <session-name>` do?::Continues a named prior conversation
What does `fork_session` do?::Creates independent branches from a shared analysis baseline (compare two approaches)
Resume or start fresh when prior tool results are stale?::Fresh session + injected structured summary
What should you tell a resumed session?::Exactly which files changed since the last analysis, for targeted re-analysis

## D2 · Tool Design & MCP Integration

What is the primary mechanism Claude uses to select a tool?::The tool description
What belongs in a good tool description?::Purpose, input formats, example queries, edge cases, boundaries and when to use it vs similar tools
Two tools with overlapping descriptions get confused. Fix?::Differentiate or rename (e.g. `analyze_content` → `extract_web_results`)
How do you fix a generic `analyze_document` tool?::Split into purpose-specific tools with clear I/O contracts (extract, summarise, verify)
What can override good tool descriptions?::Keyword-sensitive instructions in the system prompt; audit them
What flag marks an MCP tool error?::`isError`
Name the 4 error categories in the guide.::Transient · validation · business (policy) · permission
What should a structured tool error include?::`errorCategory`, `isRetryable` boolean and a human-readable description
Is a business-rule violation retryable?::No: return non-retryable plus a customer-friendly explanation
Access failure vs empty result?::Access failure needs a retry decision; a valid empty result is a successful query with no matches
Where should transient errors be handled in a multi-agent system?::Locally in the subagent; propagate only unresolvable errors with partial results and what was attempted
How many tools per agent before selection degrades?::Keep ~4–5; 18 degrades reliability
Synthesis agent needs frequent simple fact checks. Best design?::Give it a scoped `verify_fact` tool; complex cases still go through the coordinator
`tool_choice: "auto"`?::The model may call a tool or answer in text
`tool_choice: "any"`?::The model must call some tool (no plain-text answer)
Forced `tool_choice`?::`{"type":"tool","name":"X"}`: must call X (e.g. force `extract_metadata` first)
Where do shared team MCP servers go?::Project-scope `.mcp.json`, committed to the repo
Where do personal/experimental MCP servers go?::User scope `~/.claude.json`
How to keep secrets out of `.mcp.json`?::Environment-variable expansion, e.g. `${GITHUB_TOKEN}`
With several MCP servers configured, which tools are available?::All of them, discovered at connection time, simultaneously
What are MCP resources good for?::Exposing content catalogs (schemas, docs, issue summaries) to cut exploratory tool calls
Custom or community MCP server for Jira?::Community; reserve custom servers for team-specific workflows
Agent prefers built-in Grep over your richer MCP tool. Fix?::Enrich the MCP tool's description
Grep vs Glob?::Grep searches file contents · Glob matches file paths/names
Edit fails because the anchor text isn't unique. Fallback?::Read + Write the whole file
How should an agent explore an unfamiliar codebase?::Incrementally: Grep for entry points, then Read following imports, not reading everything upfront

## D3 · Claude Code Configuration & Workflows

What are the 3 CLAUDE.md levels?::User `~/.claude/CLAUDE.md` · project `CLAUDE.md` or `.claude/CLAUDE.md` · subdirectory `CLAUDE.md`
New teammate doesn't get an instruction everyone else follows. Likely cause?::It lives in someone's user-level `~/.claude/CLAUDE.md`, which isn't in version control
How do you keep CLAUDE.md modular?::`@import` per-package files, or topic files in `.claude/rules/`
Which command shows the loaded memory files?::`/memory`
Where do team-shared slash commands live?::`.claude/commands/` in the repo
Where do personal slash commands live?::`~/.claude/commands/`
Where do skills live, and what's the file?::`.claude/skills/<name>/SKILL.md`
What does `context: fork` do in SKILL.md?::Runs the skill in an isolated sub-agent context so its output doesn't pollute the main conversation
What does `allowed-tools` do in SKILL.md?::Restricts which tools the skill may use
What does `argument-hint` do in SKILL.md?::Prompts the user for the skill's required parameters
Skills vs CLAUDE.md?::Skills = on-demand, task-specific · CLAUDE.md = always loaded, universal standards
How do you apply conventions only to certain files?::`.claude/rules/*.md` with YAML `paths:` globs (e.g. `**/*.test.tsx`)
Why use path rules instead of a directory CLAUDE.md for tests?::Test files are scattered across directories; globs follow them and load only when relevant
When should you use plan mode?::Large/multi-file changes, architectural decisions, several valid approaches
When should you use direct execution?::Simple, well-scoped changes (e.g. one-file bug fix with a clear stack trace)
What does the Explore subagent do?::Isolates verbose discovery and returns a summary, saving main context
Prose instructions are interpreted inconsistently. Best fix?::2–3 concrete input/output examples
What is the interview pattern?::Claude asks clarifying questions first to surface considerations you hadn't anticipated
Interacting vs independent problems?::Interacting → one message together · independent → fix sequentially
Which flag runs Claude Code non-interactively in CI?::`-p` / `--print`
How do you get machine-readable CI output?::`--output-format json` plus `--json-schema`
Why use a separate instance to review generated code?::The generating session keeps its reasoning context and reviews its own work poorly
On re-review of a PR, what should Claude report?::Only new or still-unaddressed issues (pass prior findings in)
How do you stop generated tests duplicating existing ones?::Provide the existing test files; document standards and fixtures in CLAUDE.md

## D4 · Prompt Engineering & Structured Output

Do "be conservative" / "only high-confidence findings" improve precision?::No: define explicit report-vs-skip criteria
One review category has many false positives. Quick mitigation?::Temporarily disable that category while its prompt is improved
Why do false positives matter beyond noise?::They erode trust in the accurate findings
Most effective technique for consistent output format?::Few-shot examples (2–4 targeted ones)
What should few-shot examples demonstrate?::Ambiguous cases and the reasoning for choosing one action over plausible alternatives
Most reliable route to schema-compliant JSON?::A tool whose `input_schema` is the output schema, used via tool_use
What errors do strict schemas NOT remove?::Semantic errors (totals that don't sum, values in the wrong field)
How do you stop the model fabricating values for missing fields?::Make those fields optional/nullable
How should enums handle unknown cases?::Add `"unclear"` and `"other"` + a detail string
Document type unknown, several extraction schemas. Which `tool_choice`?::`"any"`
What goes in a validation-retry request?::Original document + failed extraction + specific validation errors
When are retries futile?::When the information is absent from the source
How do you catch arithmetic inconsistencies?::Extract `calculated_total` alongside `stated_total` and flag `conflict_detected`
Message Batches API cost and latency?::~50% cheaper, up to 24 h, no latency SLA
Can a batch request do multi-turn tool calling?::No
How do you match batch results to inputs?::`custom_id`
Batch or sync for a blocking pre-merge check?::Sync; batch only latency-tolerant work (overnight, weekly)
24 h batch window, 30 h SLA required. Submission cadence?::Every 4 hours (4 + 24 = 30)
Some batch requests failed. What do you resubmit?::Only the failed `custom_id`s, with fixes (e.g. chunk oversized docs)
What should you do before a large batch?::Refine the prompt on a sample
Why is self-review weak?::The model retains its reasoning context and repeats its blind spots
Does extended thinking replace an independent reviewer?::No: use a second independent instance

## D5 · Context Management & Reliability

What does progressive summarisation lose?::Exact numbers, percentages, dates and customer-stated expectations
How do you protect critical facts in long conversations?::A persistent "case facts" block in each prompt, outside the summarised history
What is "lost in the middle"?::Models handle the start and end of long inputs better and may drop the middle
Where should a key-findings summary go?::At the beginning, with section headers
Tool returns 40+ fields when 5 matter. Fix?::Trim tool output to the relevant fields before it enters context
Name the valid escalation triggers.::Explicit request for a human · policy exception/gap · inability to make progress
Customer explicitly asks for a human. What now?::Escalate immediately, without investigating first
Is negative sentiment a good escalation trigger?::No: sentiment ≠ complexity
Is self-reported confidence a good escalation trigger?::No: it's poorly calibrated
Lookup returns several matching customers. What do you do?::Ask for more identifiers; don't pick heuristically
Policy is silent on the request (e.g. competitor price match). What do you do?::Escalate: a policy gap is a trigger
What makes error propagation recoverable?::Structured context: failure type, attempted query, partial results, alternatives
Name the two error-handling anti-patterns in 5.3.::Silently suppressing errors (empty-as-success) · terminating the whole workflow on one failure
What are coverage annotations?::Marks in the synthesis showing well-supported findings vs gaps from unavailable sources
Signs of context degradation in a long session?::Inconsistent answers; "typical patterns" instead of the specific classes found earlier
How do you persist findings across context boundaries?::Scratchpad files
How does a coordinator recover after a crash?::Agents export state to known locations; coordinator loads a manifest on resume
Which command shrinks context after verbose discovery?::`/compact`
Why can 97% overall accuracy be misleading?::It can hide poor performance on specific document types or fields
How do you measure error rates in high-confidence extractions?::Stratified random sampling
How do you calibrate field-level confidence?::Against labelled validation sets
How do you preserve attribution in synthesis?::Keep structured claim–source mappings (URL, document, excerpt) through every step
Two credible sources give different statistics. What do you do?::Report both with attribution; let the coordinator reconcile; don't pick arbitrarily
Why require dates on sources?::So temporal differences aren't misread as contradictions
How should mixed content be rendered in a report?::By type: financial data as tables, news as prose, technical findings as lists

## Out of scope (spot the distractor)

Is prompt caching tested in depth?::No: only that it exists
Are streaming/SSE, vision, computer use or embeddings tested?::No: out of scope
Is fine-tuning ever the answer?::No: out of scope
Are rate limits, pricing math or OAuth tested?::No: out of scope
