---
tags: [ccar-f, exam]
---
# 10 Practice Exam (60 questions, hard level)
Back: [[00 Home]] · Answer key: [[11 Exam Answers]]

> **How to use it:** 120 real minutes, no notes. If it says "Choose N", pick exactly N. The 60 questions are grouped into the 6 official scenarios, 10 per scenario. **On the real exam you get 4 of these 6 scenarios at random**, so practice all of them.
> Split (matches the official weights): D1 ×16 · D2 ×11 · D3 ×12 · D4 ×12 · D5 ×9. Each question is tagged *(domain · task statement)*.
> Real pass mark = **scaled 720 on a 100–1,000 scale**. It is not a fixed percentage: the cut score comes from a standard-setting study and scaling equates exam forms. Goal here: **≥ 44/60**. Wrong answers sound reasonable on purpose.
> ⚠️ Original practice questions, not real exam questions.
> 👉 Each question has a **collapsed callout** ("Answer"). Click it only when you want to see the solution. Tip: in Obsidian use the command *"Toggle fold all"* / `Cmd+P` → "Fold all" if they open by default.

---
## Scenario 1 — Customer Support Resolution Agent

> [!abstract] Scenario 1 — Customer Support Resolution Agent
> You are building a customer support agent with the Claude Agent SDK. It handles high-ambiguity requests: returns, billing disputes and account issues. It reaches backend systems through MCP tools: `get_customer`, `lookup_order`, `process_refund` and `escalate_to_human`. The target is **80%+ first-contact resolution** while still knowing when to escalate. Primary domains: D1, D2, D5.

**1.** *(D1 · 1.4)* An audit finds that in 9% of refund conversations the agent calls `process_refund` before `get_customer` has returned a verified customer ID. It happens mostly when the customer pastes an order number in the first message. The system prompt already says "Always verify identity before any refund." What is the most effective fix?
- A) Add four few-shot examples in which the agent verifies identity before refunding, including one where the customer opens with an order number
- B) Move the verification instruction to the end of the system prompt, mark it CRITICAL, and repeat it in the `process_refund` description
- C) Add a programmatic prerequisite that blocks `process_refund` until `get_customer` has returned a verified ID in the current session
- D) Add a routing classifier that sends any message containing an order number to a dedicated refund subagent with a stricter prompt

> [!success]- Answer
> **C.** Identity before money is a deterministic requirement, and prompts have a non-zero failure rate. Few-shot examples (A) raise the odds but are still probabilistic; D fixes routing, not ordering.

**2.** *(D1 · 1.5)* Policy says refunds above $500 need human approval. The rule is in the system prompt and in the `process_refund` description, yet last month the agent issued 14 refunds between $520 and $1,100. Compliance wants a guarantee. What should the architect do?
- A) Add a hook that intercepts outgoing `process_refund` calls, blocks any amount over $500 and redirects the case to `escalate_to_human`
- B) Have the agent state its confidence before each refund and route refunds with confidence below 0.9 to a human
- C) Add a `PostToolUse` hook on `process_refund` that checks the amount of every completed refund and flags anything over $500 for the compliance team's weekly review
- D) Repeat the $500 rule in the user turn of every request so it sits closer to the model's decision point

> [!success]- Answer
> **A.** Intercepting the outgoing call blocks the violation before it executes, which is deterministic. C is a hook too, but `PostToolUse` runs after the refund has already been issued: it detects, it doesn't prevent.

**3.** *(D1 · 1.1)* Customers report that the agent sometimes replies "Let me pull up that order for you" and then the conversation just stops, with no `lookup_order` call. The loop code ends the iteration whenever the response contains a text block. What is the most likely root cause and fix?
- A) The model is unsure which tool to call; expand the `lookup_order` description with examples
- B) The loop exits too early; replace the text check with an iteration cap of 15 as the main stopping condition, so the agent always has enough turns to finish
- C) Add a check that keeps looping when the text contains phrases like "let me" or "one moment"
- D) The loop treats assistant text as completion; continue while `stop_reason` is `"tool_use"` (appending tool results) and stop only on `"end_turn"`

> [!success]- Answer
> **D.** Text alongside a tool call is normal; the loop must key on `stop_reason`. C parses natural language to decide termination, which is itself a named anti-pattern.

**4.** *(D2 · 2.1)* When customers ask "where is my package?", the agent calls `get_customer` instead of `lookup_order` about 30% of the time. The descriptions are "Gets customer info" and "Looks up orders." What is the best first step?
- A) Add a keyword pre-router that sends any message containing "package", "order" or "shipping" straight to `lookup_order`
- B) Expand both descriptions with input formats, example queries, edge cases, and when to use each tool instead of the other
- C) Merge the two tools into a single `get_account_data` tool that always returns the customer record and their recent orders together in one call
- D) Add ten few-shot conversations to the system prompt showing the correct tool for shipping questions

> [!success]- Answer
> **B.** Tool descriptions are the primary selection mechanism, and these are minimal: fixing them is the proportionate first step. Merging (C) can work but is more than a first step; A is over-engineered.

**5.** *(D5 · 5.2)* (Choose 2) First-contact resolution is 58% against the 80% target. Transcripts show the agent escalating routine damaged-item returns that policy fully covers, while handling some genuine policy exceptions itself. Which two changes are most effective?
- A) Add explicit escalation criteria to the system prompt: an explicit request for a human, a policy exception or gap, or inability to make progress
- B) Escalate whenever sentiment analysis scores the customer as frustrated
- C) Have the agent rate each case's complexity from 1 to 10 and escalate anything above 7
- D) Add few-shot examples that contrast cases to resolve (a covered damaged-item return) with cases to escalate (a request outside policy), with the reasoning for each
- E) Train a classifier on 50,000 historical tickets to predict escalation before changing the prompt

> [!success]- Answer
> **A, D.** Explicit criteria plus contrasting examples fix miscalibrated escalation. Sentiment (B) and self-rated complexity (C) are unreliable proxies; E is over-engineering before prompting has been tried.

**6.** *(D5 · 5.2)* A customer writes: "I don't want to talk to a bot. Get me a person." The issue, a duplicate charge, is one the agent could resolve with a single `process_refund` call. What should the agent do?
- A) Investigate the duplicate charge first, so the human receives a complete case with the order and charge details, then escalate
- B) Explain that it can fix the charge right now, and escalate only if the customer asks for a person again
- C) Escalate immediately with `escalate_to_human`, honoring the explicit request without investigating first
- D) Check the conversation's sentiment score and escalate only if it is below the frustration threshold

> [!success]- Answer
> **C.** An explicit request for a human is honored immediately, without investigating first. B is the right move for a frustrated customer who has *not* asked for a person; here they already did.

**7.** *(D1 · 1.4)* Human agents complain that escalated cases arrive as "Customer needs help with refund", so they re-ask everything. They cannot see the bot's transcript. What is the most effective change?
- A) Give human agents read access to the raw tool-call logs for each session
- B) Make `escalate_to_human` take a structured handoff: customer ID, root cause, amounts, actions taken and recommended next action
- C) Instruct the agent to write a longer, more detailed free-text escalation message that retells the conversation in its own words, so the human has the full story
- D) Ask customers to restate their issue to the human agent so nothing is lost in transit

> [!success]- Answer
> **B.** Humans who lack the transcript need a structured summary with the decision-relevant facts. Raw logs (A) push the digging onto the human; free text (C) is still unstructured and inconsistent.

**8.** *(D2 · 2.2)* `process_refund` returns `{"status": "error", "message": "Operation failed"}` for every failure. The agent retries refunds that failed because the order is past the 30-day return window, and tells customers that brief timeouts are final. What is the best fix?
- A) Have the agent retry every failed `process_refund` call up to three times with exponential backoff, and only then tell the customer the refund could not be processed
- B) Add to the system prompt: "If a refund fails, apologize and escalate to a human"
- C) Replace the message with HTTP-style status codes (400, 403, 409, 503) and let the agent infer from the code whether the failure is worth retrying
- D) Return `isError: true` with an `errorCategory`, an `isRetryable` flag, and a customer-friendly explanation for business-rule violations

> [!success]- Answer
> **D.** Structured error metadata lets the agent retry transient failures and explain non-retryable policy violations. C still makes the agent guess; A wastes retries on business-rule errors.

**9.** *(D1 · 1.4)* One message contains three issues: a wrong item in order #A, a duplicate charge on order #B, and a request to update the shipping address. The agent handles only the first issue and ends the turn. What is the most effective design?
- A) Split the message into distinct issues, investigate each with the shared customer context (in parallel where independent), and reply with one combined resolution
- B) Ask the customer to open a separate conversation for each issue, so each one gets full attention and its own clean, auditable resolution record in the ticketing system
- C) Escalate to a human, since a multi-issue request is complex by definition
- D) Raise the loop's iteration cap so the agent has enough turns to reach the later issues

> [!success]- Answer
> **A.** Decompose, investigate with shared context, synthesize a single resolution. "Complex" alone is not an escalation trigger (C), and B shifts the burden to the customer.

**10.** *(D2 · 2.1)* After a prompt update added "When a customer mentions an order, always look it up first," the agent started calling `lookup_order` for messages like "I want to order a replacement card" and "in order to change my email…", before verifying the customer. The tool descriptions are detailed and unchanged. What is the most likely root cause?
- A) The `lookup_order` description is now too long and dilutes the model's attention across tools
- B) The system prompt and tool definitions together exceed what the context window handles well; a larger window would fix it
- C) The keyword-sensitive instruction created an unintended tool association that overrides the good descriptions; audit it and rewrite it in terms of intent
- D) `tool_choice` is set to `"auto"`, which lets the model call tools speculatively; switching to `"any"` would make tool use deliberate and stop the spurious calls

> [!success]- Answer
> **C.** The new wording keys on the word "order" and overrides good descriptions. Switching to `"any"` (D) forces a tool call on every turn, which makes spurious calls more likely, not less.

---
## Scenario 2 — Code Generation with Claude Code

> [!abstract] Scenario 2 — Code Generation with Claude Code
> Your team uses Claude Code for code generation, refactoring, debugging and documentation. You integrate it into the development workflow with custom slash commands, CLAUDE.md configuration, and a clear rule for when to use plan mode versus direct execution. Primary domains: D3, D5.

**11.** *(D3 · 3.2)* A tech lead built a `/release-notes` command and has used it for weeks. Two new hires who cloned the repo say the command doesn't exist for them. What is the most likely cause and fix?
- A) The new hires need to run `/memory` once to load the project's commands into their session
- B) The command lives in the lead's `~/.claude/commands/`; move it to `.claude/commands/` in the repository and commit it
- C) The command must also be referenced from the root `CLAUDE.md` before Claude Code exposes it to anyone other than the person who created it
- D) Project commands must be registered; add `"commands": ["release-notes"]` to a committed `.claude/config.json`

> [!success]- Answer
> **B.** `~/.claude/commands/` is personal; `.claude/commands/` in the repo is shared through version control. `.claude/config.json` (D) is not a real Claude Code file.

**12.** *(D3 · 3.3)* The repo has `*.stories.tsx` Storybook files spread across 60 component folders. The team wants Claude to follow Storybook conventions whenever it edits one of those files, without loading the conventions in other sessions. What is the most effective approach?
- A) Add a Storybook section to the root `CLAUDE.md`, scoped with the heading "Only when editing stories"
- B) Put a `CLAUDE.md` with the conventions in each of the 60 component folders
- C) Create a `storybook` skill and ask developers to invoke it before editing stories
- D) Create `.claude/rules/storybook.md` with frontmatter `paths: ["**/*.stories.tsx"]`

> [!success]- Answer
> **D.** Path-scoped rules load only when a matching file is edited, wherever it lives. A root CLAUDE.md is always loaded and relies on inference; a skill (C) depends on someone remembering to invoke it.

**13.** *(D3 · 3.4)* (Choose 2) Which two of these tasks should start in plan mode rather than direct execution?
- A) Fix a null-pointer error in one function; the stack trace points to the exact line
- B) Migrate the logging library across roughly 50 files, where two adapter strategies are viable
- C) Add a date-range validation check to a single form handler
- D) Rename a local variable inside one file and update its three references
- E) Extract the billing module from the monolith into a separate service with its own API

> [!success]- Answer
> **B, E.** Multi-file changes with several valid approaches, and architectural restructuring, need safe exploration first. A, C and D are well-scoped single-location changes for direct execution.

**14.** *(D3 · 3.1)* A senior developer's Claude Code sessions always follow the team's error-handling conventions; a new teammate's sessions on the same repo do not. Both run the same Claude Code version and model. What should the architect check first?
- A) Run `/memory` in both setups; the conventions are probably in the senior developer's `~/.claude/CLAUDE.md` rather than the project `CLAUDE.md`
- B) Whether the new teammate writes prompts that are too short and vague for Claude to infer the team's error-handling conventions from nearby code
- C) Whether the conventions should be restated at the start of every prompt by new team members
- D) Whether the new teammate's context window is too small to load the project `CLAUDE.md`

> [!success]- Answer
> **A.** User-level CLAUDE.md is not shared through version control; `/memory` shows which memory files each session actually loads. C makes people do by hand what the project file should do.

**15.** *(D5 · 5.4)* Two hours into a debugging session, Claude starts referring to "a typical repository pattern" instead of the specific `OrderRepository` class it analyzed earlier, and its answers about the call graph contradict earlier ones. Most of the context is verbose grep and file output from discovery. What is the best next step?
- A) Switch to a model with a larger context window and continue in the same session, so the earlier analysis of `OrderRepository` stays available
- B) Restate the original task more forcefully at the top of each new message
- C) Save the key findings to a scratchpad file, then `/compact` (or restart from that summary) so discovery output stops crowding context
- D) Ask Claude to rate its confidence in each answer and discard answers below 70%

> [!success]- Answer
> **C.** "Typical patterns" instead of specific classes is long-session degradation; persist findings and compact. A larger window (A) does not fix attention spread across stale, verbose output.

**16.** *(D5 · 5.4)* Before refactoring the payment flow, a developer needs answers to "where is every caller of `chargeCard`?" and "which tests cover refunds?". Earlier attempts filled the main context with search output before the refactor even started. What is the most effective approach?
- A) Ask Claude to read every file in `src/payments/` up front, so it has complete, first-hand context for the refactor instead of relying on summaries
- B) Start the refactor in direct execution and search only when a compile or test error appears
- C) Run `grep -r chargeCard` yourself and paste the full output into the conversation as context
- D) Delegate each question to the Explore subagent, so the verbose discovery runs in an isolated context and only summaries return to the main session

> [!success]- Answer
> **D.** Subagent delegation isolates verbose exploration and keeps the main context for the refactor. A and C load the same noise into the main session.

**17.** *(D3 · 3.2)* The team's `/analyze-deps` skill scans the whole codebase and prints thousands of lines of intermediate output, which then clutters the developer's main conversation. The skill must also never modify files. Which `SKILL.md` frontmatter is most appropriate?
- A) `argument-hint: "read-only"`, plus a line in the skill body saying "do not write files"
- B) `context: fork` and `allowed-tools` limited to read and search tools
- C) `context: fork` alone, since forked skills cannot write files
- D) `allowed-tools: [Read, Grep, Glob]` alone, since restricting tools also keeps the output out of the main conversation

> [!success]- Answer
> **B.** `context: fork` isolates the verbose output; `allowed-tools` enforces read-only. Each of C and D solves only one of the two problems, and `argument-hint` (A) only prompts for parameters.

**18.** *(D5 · 5.1)* Early in a long performance-tuning session the developer stated hard constraints: p95 latency under 180 ms, memory under 512 MB, no new dependencies. After two compactions, Claude proposes adding a caching library and quotes the target as "around 200 ms". What is the most effective fix?
- A) Keep the constraints in a persistent "case facts" block (e.g. an always-loaded project file), outside the summarized history
- B) Disable compaction for the rest of the session so nothing is ever summarized again
- C) Tell Claude at the start of the session to pay close attention to numbers and constraints
- D) Switch to a model with a larger context window so compaction triggers less often and the original constraint messages stay in the conversation longer

> [!success]- Answer
> **A.** Progressive summarization blurs exact numbers and stated constraints, so keep them outside the summarized history. D only delays the same loss; C is prompt-only.

**19.** *(D3 · 3.5)* (Choose 2) Claude keeps implementing the team's "normalize phone number" helper inconsistently: prose instructions about formats are interpreted differently each time. Which two techniques are most effective?
- A) Rewrite the prose instructions more emphatically, with MUST and NEVER in capitals
- B) Ask Claude to be more careful and to double-check its work before finishing
- C) Provide 2–3 concrete input/output examples (e.g. `"(555) 010-2233"` → `"+15550102233"`), including an edge case
- D) Write the tests first (including edge cases such as extensions and empty input) and share the failing test output with Claude to iterate
- E) Use plan mode for every change to the helper

> [!success]- Answer
> **C, D.** Concrete I/O examples and test-driven iteration fix inconsistent interpretation of prose. Plan mode (E) is for large or ambiguous changes, not for a helper whose spec is unclear.

**20.** *(D5 · 5.4)* A codebase audit will take several days of Claude Code sessions. Each morning the developer spends 40 minutes letting Claude re-explore modules it already analyzed. What is the most effective approach?
- A) Keep a single session open all week so the earlier analysis never leaves context
- B) Have Claude write findings to a scratchpad file as it goes (modules analyzed, key classes, open questions) and start each new session by loading that file
- C) Paste the previous day's full transcript into the first message every morning
- D) Put all audit findings into the user-level `~/.claude/CLAUDE.md`, which is loaded automatically at the start of every session, so nothing needs to be reloaded

> [!success]- Answer
> **B.** Scratchpad files persist findings across context boundaries. D loads audit notes into every project on that machine; A degrades as context fills up.

---
## Scenario 3 — Multi-Agent Research System

> [!abstract] Scenario 3 — Multi-Agent Research System
> You are building a multi-agent research system with the Claude Agent SDK. A coordinator agent delegates to specialized subagents: one searches the web, one analyzes documents, one synthesizes findings and one generates reports. The system researches topics and produces comprehensive, cited reports. Primary domains: D1, D2, D5.

**21.** *(D1 · 1.2)* A report on "the economic impact of remote work" covers commercial real estate and commuting thoroughly but says nothing about labor markets, municipal tax bases or small businesses. Logs show the coordinator created three subtasks: office vacancy rates, commercial property values and transit ridership. Each subagent completed its subtask well. What is the most likely root cause?
- A) The web search subagent's queries were too narrow and missed relevant sources
- B) The synthesis agent dropped findings on labor markets and tax bases because its context window was too small for all the material
- C) The document analysis subagent filtered out sources about labor markets as off-topic
- D) The coordinator's decomposition was too narrow, so whole subtopics were never assigned

> [!success]- Answer
> **D.** The logs show the missing subtopics were never delegated, and every subagent did its assigned job. Blaming the search agent (A) is the classic distractor.

**22.** *(D1 · 1.3)* The coordinator needs results from four independent search subagents. Latency logs show they run one after another: the coordinator emits one Task call, waits for the result, and emits the next in a later turn. What change gives parallel execution?
- A) Have the coordinator emit all four Task tool calls in a single response
- B) Give the four subagents a shared memory store so they can coordinate among themselves
- C) Merge the four subagents into one subagent that covers all four search scopes
- D) Submit the four subagent prompts together through the Message Batches API

> [!success]- Answer
> **A.** Parallel subagents means multiple Task calls in one coordinator response. Batches (D) have no latency guarantee and don't support multi-turn tool use inside a request.

**23.** *(D2 · 2.3)* The synthesis agent often needs to check a single date or figure before including it. Today every check goes back through the coordinator to the search subagent, which adds 30–40% latency. About 80% of checks are simple lookups; the rest need multi-source investigation. What is the most effective design?
- A) Give the synthesis agent the same web search and document tools as the search subagent, so it can verify any fact itself without waiting on the coordinator
- B) Batch all verification requests and send them to the coordinator once, at the end of synthesis
- C) Give the synthesis agent a scoped `verify_fact` tool for simple lookups, and keep routing complex verifications through the coordinator
- D) Pre-fetch and cache the facts most likely to need checking before synthesis starts

> [!success]- Answer
> **C.** A scoped cross-role tool covers the frequent simple case while keeping least privilege. A over-provisions the synthesis agent; B creates blocking dependencies because synthesis needs the answers mid-draft.

**24.** *(D1 · 1.3)* The synthesis subagent produces reports that cite "Source 3" and "the earlier analysis" without URLs or page numbers. The coordinator invokes it with: "Synthesize the findings from the research phase into a report." What is the root cause and fix?
- A) The synthesis agent needs a larger context window to hold the whole research phase
- B) Subagents don't inherit the coordinator's history; pass the full findings in the prompt in a structured format that separates content from metadata (URL, document, page)
- C) Enable shared memory between the subagents so synthesis can read the search and analysis agents' context directly, including every URL, document name and page number they saw
- D) Instruct the synthesis agent never to cite a source it cannot verify

> [!success]- Answer
> **B.** Subagent context must be passed explicitly, and a structured format keeps attribution intact. There is no shared memory between invocations (C); D would just drop the citations.

**25.** *(D1 · 1.3)* A newly configured coordinator never spawns subagents; it answers every research question itself. Its `AgentDefinition`s are correct and its prompt tells it to delegate. What should the architect check first?
- A) Whether the subagent descriptions are detailed enough for the coordinator to choose among them
- B) Whether the coordinator's prompt uses step-by-step procedures instead of goals and quality criteria
- C) Whether the coordinator model is large enough to handle orchestration
- D) Whether the coordinator's `allowedTools` includes `"Task"`

> [!success]- Answer
> **D.** Subagents are spawned with the Task tool, so a coordinator without `"Task"` in `allowedTools` cannot delegate at all. A would affect *which* subagent it picks, not whether it can spawn one.

**26.** *(D2 · 2.2)* (Choose 2) The academic-database search subagent times out on 2 of its 6 queries. How should it handle this?
- A) Retry the timed-out queries locally a limited number of times, since timeouts are transient
- B) Return an empty result set marked as success so the pipeline keeps moving
- C) If the retries fail, return a structured error to the coordinator: failure type, the queries attempted, the partial results from the 4 that succeeded, and possible alternatives
- D) Return "search unavailable" so the coordinator knows to skip that source
- E) Abort the whole research workflow, since the report would be incomplete

> [!success]- Answer
> **A, C.** Recover transient failures locally, then propagate what can't be resolved with context and partial results. B (empty as success) and E (kill the workflow) are named anti-patterns; D hides the context the coordinator needs.

**27.** *(D1 · 1.3)* The coordinator's prompt to subagents is a 25-step procedure ("Step 1: search Google Scholar for X. Step 2: open the top 3 results…"). When a source is paywalled or a query returns nothing, subagents stall or follow the steps blindly. What is the most effective change?
- A) Extend the procedure with explicit steps for paywalls, empty results, rate limits and the other edge cases seen so far, so subagents always know what to do next
- B) Add an iteration cap so stalled subagents terminate sooner and return what they have
- C) Rewrite subagent prompts to state the research goal and quality criteria (coverage, source quality, recency), and let subagents decide how to get there
- D) Replace the subagents with a fixed prompt chain that cannot deviate from the steps

> [!success]- Answer
> **C.** Goals plus quality criteria let subagents adapt to what they find. A keeps patching the procedure and will always miss the next edge case.

**28.** *(D2 · 2.1)* The document analysis subagent has two tools with near-identical descriptions, `analyze_content` ("Analyzes content") and `analyze_document` ("Analyzes a document"). It picks the wrong one about 25% of the time, and `analyze_document` is used for extraction, summarization and claim checking alike. What is the most effective redesign?
- A) Rename and split the tools by purpose (e.g. `extract_web_results`, `extract_data_points`, `summarize_content`, `verify_claim_against_source`), each with distinct inputs, outputs and usage boundaries
- B) Keep both tools and add a system-prompt rule: "Prefer `analyze_document` for PDFs and `analyze_content` for everything else"
- C) Put a file-type classifier service in front of the agent to pick the tool before the model sees the request
- D) Force `tool_choice` to `analyze_document` on every turn, since it is the more general of the two

> [!success]- Answer
> **A.** Overlapping, generic tools cause misrouting; purpose-specific tools with clear I/O contracts fix the root cause. C is over-engineering, and B is a keyword rule layered on top of bad tool definitions.

**29.** *(D1 · 1.2)* Simple factual questions ("When was the EU AI Act adopted?") take as long and cost as much as broad research questions, because the coordinator always runs the full pipeline: search, document analysis, synthesis and report generation. What is the most effective change?
- A) Keep the full pipeline but use a smaller, faster model for every subagent on simple questions
- B) Have the coordinator assess query complexity and dynamically select only the subagents a query needs
- C) Add a cache of previous answers so that repeated or near-identical questions skip the pipeline entirely and return instantly
- D) Route every question through a single generalist agent that holds all the tools

> [!success]- Answer
> **B.** Coordinators should pick subagents by query complexity instead of always running everything. D trades the problem for tool overload; A still runs four unnecessary stages.

**30.** *(D5 · 5.6)* Two credible sources report different shares of remote workers in 2024: 28% (a government survey collected in Q1) and 35% (an industry report collected in Q4). The synthesis agent silently reports the higher number. What should the system do?
- A) Keep the figure from the more authoritative government survey and drop the industry number, so readers get one clear, defensible statistic
- B) Report the average of the two figures (31.5%) and cite both sources, so the report reflects all credible evidence without favoring either one
- C) Have three synthesis instances vote on which figure to report
- D) Report both figures with source and collection date, flag them as contested (the date gap may explain it), and let the coordinator reconcile them

> [!success]- Answer
> **D.** Conflicting credible statistics are annotated with attribution and dates, not resolved arbitrarily. A picks one arbitrarily; B invents a number neither source reported.

---
## Scenario 4 — Developer Productivity with Claude

> [!abstract] Scenario 4 — Developer Productivity with Claude
> You are building developer productivity tools with the Claude Agent SDK. The agent helps engineers explore unfamiliar or legacy codebases, generate boilerplate and automate repetitive tasks. It uses the built-in tools (Read, Write, Edit, Bash, Grep, Glob) and integrates with MCP servers. Primary domains: D2, D3, D1.

**31.** *(D2 · 2.5)* A developer asks the agent to find every place the legacy error string `"ERR_LEDGER_LOCKED"` is raised, and separately to list every test file named `*.spec.ts` under `services/`. Which tool choice is correct?
- A) Grep for the error string, since it searches file contents; Glob with `services/**/*.spec.ts` for the test files, since it matches paths
- B) Glob for the error string, since it matches patterns anywhere in the repo; Grep for the test files, since it can filter on the `.spec.ts` suffix
- C) Read every file under `services/` once, then answer both questions from that context
- D) Bash `find` for both, since the built-in tools cannot search file contents across directories

> [!success]- Answer
> **A.** Grep searches contents; Glob matches paths. B swaps them; C is the read-everything-upfront anti-pattern.

**32.** *(D2 · 2.4)* (Choose 2) The team wants every developer to get the shared GitHub MCP server automatically. One developer also wants to try an experimental personal note-taking MCP server without affecting anyone. Which two configurations are correct?
- A) Put the GitHub server in `.mcp.json` with the token written inline so it works right after cloning
- B) Put the GitHub server in the project's `.mcp.json`, reference the token as `${GITHUB_TOKEN}`, and commit the file
- C) Add the GitHub server to each developer's `~/.claude.json` with an onboarding script
- D) Put the experimental server in that developer's user-scope `~/.claude.json`
- E) Put the experimental server in `.mcp.json` and tell teammates to ignore its tools

> [!success]- Answer
> **B, D.** Shared servers go in project-scope `.mcp.json` with env-var expansion; personal or experimental ones in user scope. A commits a secret; E pushes an experiment onto everyone, and all configured servers' tools load at once.

**33.** *(D1 · 1.7)* Last week a developer ran a named session `auth-investigation` that mapped the authentication module. Since then a teammate refactored 30 of its 40 files and renamed several classes. The developer wants to continue the investigation today. What is the most reliable approach?
- A) `--resume auth-investigation` and keep asking questions; the earlier analysis is still in that session and Claude can reconcile any differences as it reads
- B) `--resume auth-investigation` and ask Claude to double-check each earlier finding as it goes
- C) Start a new session with a structured summary of the earlier findings, noting that most files changed, so the agent re-analyzes the current code
- D) Use `fork_session` from `auth-investigation` so the stale analysis stays isolated in the parent branch

> [!success]- Answer
> **C.** When most tool results are stale, a fresh session with an injected summary is more reliable than resuming. Resuming (A, B) works when prior context is mostly valid; here three quarters of it isn't.

**34.** *(D2 · 2.5)* The agent's Edit call to change `timeout: 30` to `timeout: 60` in a config file fails because that exact line appears in four service blocks. Only the `payments` block should change. What should the agent do?
- A) Retry the same Edit call, since the failure is most likely transient
- B) Use Bash `sed` to replace all four occurrences in one command, then revert the three blocks that shouldn't have changed with a second, targeted command
- C) Ask the developer to change the line by hand, since Edit cannot handle duplicate lines
- D) Widen the Edit anchor with surrounding lines from the `payments` block; if no unique anchor exists, Read the file and Write it back with only that change

> [!success]- Answer
> **D.** Edit needs a unique text match; when it can't get one, fall back to Read + Write. A repeats a deterministic failure; C hands back work the tools can do.

**35.** *(D1 · 1.6)* A developer asks the agent to "add comprehensive tests to this 200k-line legacy codebase, which has almost none." What decomposition strategy is most effective?
- A) A fixed prompt chain that generates tests file by file in alphabetical order, then runs the full suite at the end and fixes whatever fails, so every file gets coverage
- B) Map the structure, identify high-impact areas (critical paths, frequently changed code), build a prioritized plan, and adapt it as dependencies surface
- C) Spawn one subagent per file in a single response so every file is covered in parallel
- D) Ask the developer to list every function that needs tests before the agent starts

> [!success]- Answer
> **B.** Open-ended tasks need dynamic, adaptive decomposition. A fixed chain (A) suits predictable reviews, not discovery; C spends effort evenly instead of on high-impact areas.

**36.** *(D2 · 2.4)* The team wants the agent to read and update Jira tickets, and also to call the company's internal deployment-approval workflow, which has no public equivalent. What should the architect recommend?
- A) Use an existing community Jira MCP server, and build a custom MCP server only for the internal deployment-approval workflow
- B) Build custom MCP servers for both, so all integrations share one internal codebase, one review process and one set of conventions
- C) Have the agent call the Jira REST API through Bash `curl` commands and skip MCP for Jira
- D) Build one custom MCP server that wraps both Jira and the approval workflow behind a generic `call_api` tool

> [!success]- Answer
> **A.** Prefer community servers for standard integrations and reserve custom servers for team-specific workflows. D also creates a vague generic tool that makes selection harder.

**37.** *(D1 · 1.5)* The agent pulls build data from three MCP servers. One returns Unix timestamps, one returns ISO 8601 strings, and one reports status as numeric codes (`0`, `1`, `2`). The agent sometimes misorders events and misreports build status. What is the most effective fix?
- A) Add a system-prompt section that explains each server's date and status formats
- B) Ask the maintainers of the three MCP servers to agree on a shared timestamp and status format, and update the agent once they ship it
- C) Add a `PostToolUse` hook that normalizes timestamps to ISO 8601 and status codes to named values before the model sees the results
- D) Add few-shot examples that show how to convert each format correctly

> [!success]- Answer
> **C.** `PostToolUse` hooks normalize heterogeneous tool results deterministically. A and D are probabilistic; B depends on other teams and fixes nothing now.

**38.** *(D1 · 1.7)* (Choose 2) After a shared analysis of a slow data-import module, a developer wants to compare two optimizations (a streaming parser versus batched inserts) without one exploration polluting the other, and to pick both up again tomorrow. Which two techniques fit?
- A) Use `fork_session` to create two independent branches from the shared analysis baseline, one per approach
- B) Explore both approaches one after the other in the same session, then ask Claude to disregard the first
- C) Start two fresh sessions with no context and redo the module analysis in each
- D) Use one subagent per approach, with both subagents reading the main session's memory
- E) Name the sessions and continue each tomorrow with `--resume <session-name>`, telling it which files changed overnight

> [!success]- Answer
> **A, E.** `fork_session` branches from a shared baseline; named sessions plus `--resume` carry work across days. C throws away the shared analysis, and subagents don't share the main session's memory (D).

**39.** *(D2 · 2.4)* The team connected an MCP server with a `search_code_index` tool that understands symbols, call graphs and cross-repository references. The agent still uses built-in Grep for almost every search and misses callers in other repositories. The MCP tool's description is "Searches code." What is the best first step?
- A) Remove Grep from the agent's tools so it has to use the MCP tool
- B) Add a hook that intercepts every Grep call and rewrites it into an equivalent `search_code_index` call, so the better tool is always used
- C) Move the MCP server from user scope (`~/.claude.json`) to project scope (`.mcp.json`) so its tools are loaded before the built-in tools and take priority
- D) Enrich the `search_code_index` description: what it does that Grep can't (symbol, call-graph and cross-repo queries), input formats and example queries

> [!success]- Answer
> **D.** A thin MCP description loses to a well-known built-in; enriching it is the proportionate first step. C misreads MCP: tools from all configured servers are discovered at connection time and available together.

**40.** *(D1 · 1.1)* The tool runs a hard-coded sequence for every question: Grep, Read the top three matches, then answer. It works for "where is X defined?" but fails on "why does the build fail in CI?", which needs Bash and log reading. What is the most effective redesign?
- A) Keep the sequence but add branches for build questions, test questions and configuration questions, each with its own fixed list of tools to run in order
- B) Use a model-driven agentic loop: let the model choose each next tool call from the previous results, and continue until `stop_reason` is `"end_turn"`
- C) Run every built-in tool on every question and pass the combined output to the model
- D) Add an iteration cap of 3 so the sequence never runs long on hard questions

> [!success]- Answer
> **B.** Open-ended questions need model-driven decisions, not a pre-configured tool sequence. A grows the decision tree and still fails on the next question type it didn't anticipate.

---
## Scenario 5 — Claude Code for Continuous Integration

> [!abstract] Scenario 5 — Claude Code for Continuous Integration
> You are integrating Claude Code into your CI/CD pipeline. The system runs automated code reviews, generates test cases and gives feedback on pull requests. You need prompts that produce actionable feedback and **minimize false positives**. Primary domains: D3, D4.

**41.** *(D3 · 3.6)* A new pipeline step runs `claude "Review this diff for security issues"`, and the job hangs until the 60-minute CI timeout. What is the correct fix?
- A) Set the environment variable `CLAUDE_HEADLESS=true` in the CI job
- B) Redirect `/dev/null` into the command's standard input so it cannot block waiting for keyboard input
- C) Run it non-interactively with `claude -p "Review this diff for security issues"`
- D) Add the `--batch` flag so Claude Code runs without a terminal

> [!success]- Answer
> **C.** `-p` / `--print` is the documented non-interactive mode. A and D are invented; B is a workaround, not the supported answer.

**42.** *(D3 · 3.6)* The review step's free-text output is parsed with regexes to post inline PR comments, and the parser breaks whenever Claude phrases a finding differently. What is the most effective fix?
- A) Run with `--output-format json` and a `--json-schema` for each finding (file, line, severity, message), and post comments from that output
- B) Add to the prompt: "Always format each finding exactly as `file:line - message`, one per line"
- C) Add few-shot examples of the exact text format and keep the regex parser
- D) Keep the free-text review and add a second Claude call that converts it into JSON before comments are posted, so the existing review prompt doesn't change

> [!success]- Answer
> **A.** Schema-constrained JSON output removes the fragile parsing step. B and C still leave a regex parsing prose; D adds a step that can fail the same way.

**43.** *(D4 · 4.1)* Developers ignore the automated review because 60% of its comments are about naming style and patterns the team uses on purpose. The prompt says "Review the code and report issues. Be conservative and only report high-confidence findings." What change most improves precision?
- A) Tighten the threshold: "Only report findings you are at least 95% confident in, and drop anything that could be a matter of preference"
- B) Run three independent reviews of each PR and post only the findings that at least two of the three runs agree on, which filters out one-off noise
- C) Switch the review step to a larger, more capable model, which understands intentional patterns better and produces fewer false positives
- D) Replace it with explicit criteria: report bugs, security issues and contract violations; skip style, naming and established local patterns, with an example of each

> [!success]- Answer
> **D.** Explicit criteria improve precision; "be conservative" and confidence thresholds do not. B is consensus voting, which also suppresses real findings that only one run caught.

**44.** *(D3 · 3.6)* (Choose 2) After a developer pushes fixes, the review job runs again and re-posts 12 comments that were already addressed or already posted. Developers are muting the bot. Which two changes are most effective?
- A) Run the re-review in the same Claude session that generated the original code, so it remembers the context
- B) Delete all previous bot comments before each re-review run so the PR stays clean
- C) Include the prior review's findings in the re-review prompt
- D) Raise the review's confidence threshold so fewer comments are posted overall
- E) Instruct the re-review to report only new issues, or prior issues that are still unaddressed

> [!success]- Answer
> **C, E.** Give the re-review the prior findings and ask only for what is new or unresolved. A breaks session isolation (the generating session is a weak reviewer); D just suppresses findings across the board.

**45.** *(D3 · 3.6)* A pipeline uses one Claude Code session to generate a feature and then, in the same session, asks it to "now review your code critically". The review almost never finds the bugs that human reviewers later find. What is the most effective change?
- A) Enable extended thinking for the review step in the same session
- B) Run the review in a separate, independent Claude Code instance without the generation session's context
- C) Add "be extremely critical and assume there are bugs" to the review prompt
- D) Have the same session review its own code three separate times with different reviewer personas, then merge all the findings

> [!success]- Answer
> **B.** The generating session keeps its own reasoning and tends to repeat it; an independent instance reviews better. Extended thinking (A) does not remove that shared context.

**46.** *(D4 · 4.5)* The team runs two Claude workloads: a blocking pre-merge review that developers wait on, and a nightly job that generates tests for code changed that day. Finance asks to cut API cost. What should the architect recommend?
- A) Move the nightly test generation to the Message Batches API and keep the pre-merge review synchronous
- B) Move both workloads to the Message Batches API and poll the pre-merge batch every 30 seconds
- C) Keep both synchronous, because batch results can come back in a different order than submitted
- D) Move both to batches, falling back to synchronous calls if the pre-merge batch isn't done within 5 minutes

> [!success]- Answer
> **A.** Batches are 50% cheaper but have no latency SLA (up to 24 h), so they fit only latency-tolerant work. C's ordering concern is solved by `custom_id`; B and D put a blocking check on a no-SLA API.

**47.** *(D3 · 3.6)* The nightly test-generation job produces tests that duplicate existing ones and ignore the team's fixture helpers, so 40% of them are discarded. What is the most effective fix?
- A) Ask developers to delete duplicate tests during code review
- B) Run the generator twice and keep only the tests that appear in both runs, which filters out low-quality and redundant tests automatically
- C) Reduce the number of tests generated per file so fewer duplicates appear
- D) Provide the existing test files in the generation context, and document testing standards and available fixtures in the project `CLAUDE.md`

> [!success]- Answer
> **D.** The generator can't avoid duplicating tests it never sees or use fixtures nobody documented. A shifts the burden to humans; C reduces output without fixing the cause.

**48.** *(D4 · 4.6)* Reviews of large PRs (20+ files) are inconsistent: some files get detailed feedback, others almost none, and a race condition spanning `queue.ts` and `worker.ts` was missed. What review architecture is most effective?
- A) Require PRs to stay under 8 files so a single review pass stays reliable
- B) Use a model with a larger context window so the whole PR, including both `queue.ts` and `worker.ts`, fits comfortably in a single review
- C) Run a focused review pass per file, then a separate cross-file integration pass on the data flow between files
- D) Run three full-PR reviews and keep only findings flagged by at least two

> [!success]- Answer
> **C.** Per-file passes avoid attention dilution, and the integration pass catches cross-file bugs. B confuses window size with attention; A shifts the burden to developers.

**49.** *(D3 · 3.1)* The monorepo's root `CLAUDE.md` has grown to 1,800 lines of standards for six packages. CI reviews of the `web` package sometimes apply rules meant for the `billing` service, and the file is painful to maintain. What is the most effective restructuring?
- A) Keep one file, but sort the sections by package and add a table of contents at the top
- B) Move each package's standards into its own file and have each package's `CLAUDE.md` `@import` only the standards files relevant to it
- C) Move all the standards into the CI runner's user-level `~/.claude/CLAUDE.md`, so the repository stays clean and only CI reviews load them
- D) Delete the written standards and let Claude infer conventions from the existing code in each package

> [!success]- Answer
> **B.** Modular files with selective `@import` load only what each package needs. A still loads every rule everywhere; C takes the standards out of version control.

**50.** *(D4 · 4.1)* (Choose 2) The review bot's "performance" category has a 70% false-positive rate, while its "security" category is accurate. Developers now dismiss security findings too. Which two actions are most appropriate?
- A) Keep all categories enabled and add "only flag performance issues if you are confident"
- B) Temporarily disable the performance category while its prompt is improved, so it stops eroding trust in the accurate categories
- C) Define report criteria and severity levels for performance with a concrete code example for each (an N+1 query in a request path = report; a micro-optimization in a one-off script = skip)
- D) Ask developers to label every false positive so the bot learns from them over time
- E) Merge performance findings into the security category so they get more attention

> [!success]- Answer
> **B, C.** Pause the noisy category to protect trust, then fix it with explicit criteria and examples. A is a confidence instruction that does not improve precision; D assumes the bot learns from labels, which it doesn't.

---
## Scenario 6 — Structured Data Extraction

> [!abstract] Scenario 6 — Structured Data Extraction
> You are building a structured data extraction system with Claude. It extracts information from unstructured documents, validates the output against JSON schemas and must keep accuracy high. It must handle edge cases gracefully and integrate with downstream systems. Primary domains: D4, D5.

**51.** *(D4 · 4.3)* The invoice pipeline asks Claude to "respond only with JSON matching this schema" and parses the text. About 3% of responses fail to parse (trailing commas, prose before the JSON, unescaped quotes). What is the most reliable fix?
- A) Add "Your response must be valid JSON. Do not include any other text." in capitals at the end of the prompt, plus one example of valid output
- B) Set temperature to 0 so the output format is deterministic
- C) Use a regex to strip everything outside the first `{` and the last `}` before parsing
- D) Define an extraction tool whose input schema is the invoice schema, have Claude call it, and read the data from the `tool_use` block

> [!success]- Answer
> **D.** `tool_use` with a JSON schema is the most reliable route to schema-compliant output and eliminates syntax errors. C handles prose but not trailing commas or bad escaping; A and B are prompt or sampling tweaks.

**52.** *(D4 · 4.3)* Audits show the extractor invents a `purchase_order_number` (plausible values such as `PO-10023`) for invoices that don't have one. Every field in the schema is required. What is the most effective fix?
- A) Make fields that may be absent optional or nullable, so the model can return null instead of making up a value
- B) Add "never invent values" to the prompt and keep every field required
- C) Add a validator that rejects PO numbers not matching `PO-\d{5}` and retries with the validation error, up to three times
- D) Have the model report a confidence score per field and drop fields scored below 0.5

> [!success]- Answer
> **A.** Required fields push the model to fabricate a value. C makes things worse: retrying cannot find information that is not in the document, and the fabricated values already match the pattern.

**53.** *(D4 · 4.4)* For contract summaries, validation fails when `governing_law` is empty. The retry loop sends the document, the failed output and the error "governing_law is required" up to five times, and the same 8% of contracts still fail. Those contracts say "governed by the terms of the Master Agreement", which is not part of the input. What should the architect do?
- A) Raise the retry limit to 10 and put the error message in bold
- B) Switch to a larger model, which will find the governing law more reliably
- C) Stop retrying: the data isn't in the source. Return null with a reason ("defined in referenced Master Agreement") and route for follow-up or supply that document
- D) Add a few-shot example in which the model fills `governing_law` with the company's most common jurisdiction when the contract doesn't name one

> [!success]- Answer
> **C.** Retry with error feedback fixes format errors, not missing information. A wastes calls; D teaches the model to fabricate.

**54.** *(D4 · 4.3)* The pipeline receives invoices, receipts and purchase orders, each with its own extraction tool. The document type isn't known in advance. With `tool_choice: "auto"`, Claude sometimes replies with a prose summary instead of calling a tool. What configuration is best?
- A) Force `{"type": "tool", "name": "extract_invoice"}` on every request, since invoices are the most common type
- B) Set `tool_choice: "any"`, so Claude must call one of the extraction tools and can pick the one that fits the document
- C) Keep `"auto"` and add "always call one of the tools" to the system prompt
- D) Merge the three tools into one combined schema in which every field is optional, so a single tool fits every document type

> [!success]- Answer
> **B.** `"any"` guarantees a tool call while leaving the choice of schema to the model, which is right when the type is unknown. Forcing one tool (A) mis-extracts receipts and POs; C is prompt-only.

**55.** *(D5 · 5.5)* The extraction pipeline scores 96% field-level accuracy on a validation set, and the business wants to remove human review entirely. The set is 85% typed invoices; handwritten delivery notes make up 4%. What should the architect do before automating?
- A) Break accuracy down by document type and field; automate only segments that meet the bar and keep review for the rest (e.g. handwritten notes)
- B) Automate everything, since 96% already exceeds the 95% target the business set
- C) Remove human review only for documents where the model's self-reported confidence is above 0.9, and keep reviewing everything else
- D) Re-run the validation set with a larger model to get a more representative overall number, and automate if overall accuracy rises further

> [!success]- Answer
> **A.** Aggregate accuracy can hide poor performance on a small segment. C relies on uncalibrated self-reported confidence; D still measures only the aggregate.

**56.** *(D4 · 4.4)* Since moving to tool-use extraction there are no more JSON errors, but finance finds invoices whose line items don't add up to the extracted total; sometimes the model put the tax amount in `total`. What is the most effective fix?
- A) Make the schema stricter (`minimum: 0`, more required fields, numeric types for every amount), since strict schemas catch semantic errors too
- B) Switch `tool_choice` from `"any"` to forcing the extraction tool
- C) Ask the model to double-check its arithmetic before calling the tool
- D) Add a `calculated_total` next to `stated_total` and a `conflict_detected` flag, check them in code, and retry with the specific discrepancy

> [!success]- Answer
> **D.** Schemas remove syntax errors, not semantic ones; check the arithmetic in code and feed the specific error back. A misunderstands what a schema guarantees.

**57.** *(D4 · 4.5)* (Choose 2) A nightly Message Batches run of 10,000 documents comes back with 230 failed requests, mostly documents that exceeded the context limit. Which two practices are correct?
- A) Resubmit the whole batch so all outputs come from the same run
- B) Match results to inputs by their position in the results file
- C) Move the pipeline to synchronous calls, because batches can partially fail
- D) Match results to documents by `custom_id`
- E) Resubmit only the failed `custom_id`s, chunking the oversized documents first

> [!success]- Answer
> **D, E.** `custom_id` correlates requests and results; resubmit only the failures, with the fix applied. B assumes order, which batches don't guarantee; A pays again for 9,770 successes.

**58.** *(D4 · 4.2)* Citation extraction works for papers with a bibliography section but returns an empty `references` list for papers that use inline citations ("(Smith 2021, p. 4)") or footnotes. The instructions already describe all three styles in prose. What is the most effective improvement?
- A) Expand the prose description of inline and footnote citation styles, with the exact punctuation patterns each style uses in practice
- B) Require `references` to have at least one item so the model cannot return an empty list
- C) Add 2–4 few-shot examples covering a bibliography, inline citations and footnotes, each showing the expected extraction
- D) Use a model with a larger context window so it reads the whole paper, including the footnotes

> [!success]- Answer
> **C.** Few-shot examples of varied document structures fix empty extractions where prose has already failed. B pushes the model to fabricate when a paper genuinely has no references.

**59.** *(D5 · 5.5)* After automation, reviewers only check extractions with field confidence below 0.7. Six weeks later, an audit finds that a new vendor template causes high-confidence extractions to swap `ship_date` and `invoice_date` systematically. What should the architect add?
- A) Lower the review threshold from 0.7 to 0.9 so that a much larger share of extractions, including most mid-confidence ones, goes to human reviewers
- B) Stratified random sampling of high-confidence extractions (by document type and vendor) to measure error rates and catch novel patterns
- C) Ask the model to flag any document whose layout it hasn't seen before
- D) Retrain reviewers to look more carefully at the low-confidence items they already receive

> [!success]- Answer
> **B.** Sampling high-confidence output is how you catch errors that confidence routing never sends to humans. A only moves the threshold; confident systematic errors still pass through.

**60.** *(D4 · 4.5)* A partner contract requires every uploaded document to be extracted within 30 hours. The team wants the Message Batches discount, and a batch can take up to 24 hours to finish. Which submission design meets the SLA?
- A) Submit the accumulated documents as a batch every 4 hours, so the worst-case wait (4 h) plus processing (24 h) stays within 30 h
- B) Submit one batch per day at midnight with everything uploaded that day
- C) Submit one batch per day and poll it every 10 minutes so it finishes sooner
- D) Submit a batch whenever 1,000 documents have accumulated, which keeps batches large and efficient and matches typical daily upload volume

> [!success]- Answer
> **A.** The submission cadence plus the 24-hour processing window must fit inside the SLA. B can reach 48 h; D has no time bound when volume is low; polling (C) doesn't speed up processing.
