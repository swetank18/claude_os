# ClaudeOS — Competitive Landscape & Full System Prompt
> Research compiled April 2026 · For: Swetank

---

## 1. WHAT ALREADY EXISTS (and their real gaps)

### Ruflo / Claude-Flow (ruvnet/ruflo)
**What it is:** The biggest name in the space. 31K+ stars, 6000+ commits, v3.5 now in production. 
Orchestrates swarms of agents on top of Claude Code via MCP.

**The fatal gap:** An independent audit of the source code confirmed that **the LLM provider wiring is missing**. The AnthropicProvider class that makes real HTTP calls exists, but nothing in the agent spawn / task execution path actually calls it. The "multi-agent" swarms are largely prompt templates, not real parallel API calls. The agent registry, task queue, and LLM layer are all built — but the wire connecting them is absent. 215 MCP tools, but only ~3 provide real value. Heavy: 120MB state files, 31 stale hook scripts.

**Also:** Requires Claude Code CLI. No standalone web UI — Issue #131 on GitHub is open and unresolved, asking for basic CLI commands to be wired into their web interface.

---

### claude-mpm (bobmatnyc/claude-mpm)
**What it is:** CLI tool for multi-agent project management, GitHub-first workflow, plugin system.
Graph-based semantic memory via Kuzu MCP.

**Gap:** Pure CLI. No web UI at all. No cost/token dashboard. Requires GitHub as the primary project store.

---

### phuryn/claude-usage
**What it is:** Local dashboard that reads `~/.claude/` transcript files and shows token costs.
Clean, honest, open source.

**Gap:** Read-only. No project scoping, no agent management, no memory layer. 
Works only with Claude Code subscription billing. Also, as of April 4 2026, Anthropic announced 
Claude subscriptions no longer work with third-party tools — the transcript-reading approach may break.

---

### Claude Usage Tracker (Chrome Extension)
**What it is:** Browser extension that monitors token usage on claude.ai.

**Gap:** "Reliability is hampered by accuracy issues, compatibility with new Claude versions, 
and occasional UI/performance bugs." User reviews request Max plan support constantly. 
Fragile to DOM changes.

---

### Pensyve
**What it is:** Memory runtime plugin for Claude Code. Cross-session cognitive memory, 
entity-aware recall, 6 lifecycle hooks.

**Gap:** Memory only. No orchestration, no cost tracking, no project structure, no web UI.

---

## 2. THE GAP MAP — What Nobody Has Built

| Feature | Ruflo | claude-mpm | phuryn | Pensyve | **ClaudeOS** |
|---|---|---|---|---|---|
| Real multi-agent API calls | ❌ (theater) | partial | ❌ | ❌ | ✅ |
| Web UI dashboard | ❌ (broken) | ❌ | ✅ (basic) | ❌ | ✅ |
| Project-scoped memory | CLI only | CLI only | ❌ | hooks only | ✅ |
| Smart model routing (Opus/Sonnet/Haiku) | claimed | ❌ | ❌ | ❌ | ✅ |
| Per-project token + cost analytics | ❌ | ❌ | global only | ❌ | ✅ |
| Works WITHOUT Claude Code | ❌ | ❌ | ❌ | ❌ | ✅ |
| Curated memory UI (pin/tag/edit) | ❌ | ❌ | ❌ | ❌ | ✅ |
| Cross-project analytics | ❌ | ❌ | ❌ | ❌ | ✅ |
| Open source + self-hostable | ✅ | ✅ | ✅ | ✅ | ✅ |

**Your unique position:** Build the thing that Ruflo pretends to be but isn't — 
real multi-agent orchestration with actual API calls, wrapped in a clean web UI 
that works standalone (no Claude Code required), with genuine project-scoped memory 
and honest per-project cost visibility.

---

## 3. THE DIFFERENTIATORS TO BUILD

1. **Real agent execution** — each agent is a real Anthropic API call with its own 
   message array, not a prompt template. Show live streaming output in the UI.

2. **Smart model router** — classify task complexity automatically: 
   simple/formatting → Haiku, medium/coding → Sonnet, deep reasoning → Opus. 
   Show projected savings vs naive full-Opus usage.

3. **Project memory with semantic search** — not just a markdown file. 
   Tagged entries (BUG / ARCHITECTURE / PERSON / DECISION), 
   semantic recall via embeddings, curated through the UI.

4. **Prompt caching integration** — system prompts and long context get cached 
   automatically. This is the biggest real cost lever (up to 90% savings on repeated context).

5. **No Claude Code dependency** — runs as a standalone Next.js + Node.js app 
   against the public Anthropic API. Any developer can self-host it.

6. **Honest cost math** — real-time `$` display per agent call, per project session, 
   per month. Show the "naive cost" vs "actual cost with routing + caching" delta.

---

## 4. TECH STACK RECOMMENDATION

```
Frontend:     Next.js 14 (App Router) + Tailwind + shadcn/ui
Backend:      Node.js / Fastify API server
Agent runner: Anthropic SDK (TypeScript) — streaming with SSE to frontend
Memory:       SQLite (local/self-hosted) + pgvector (Supabase, optional cloud)
Embeddings:   voyage-3-lite via Anthropic or text-embedding-3-small (OpenAI)
Cost tracking: Middleware layer wrapping every SDK call, logging usage objects
Auth:          Optional — Clerk for multi-user, or env-var API key for solo
Deployment:    Docker Compose (self-host) + Vercel-ready (cloud)
License:       MIT
```

---

## 5. MVP SCOPE (what to ship first)

**v0.1 — The Core:**
- [ ] Project CRUD with metadata (name, description, default model)
- [ ] Agent spawner — create named agents with roles and model assignment
- [ ] Real streaming API calls — watch agent output in the UI live
- [ ] Memory store — CRUD entries with tags, stored in SQLite
- [ ] Cost tracker — log every call, show running totals

**v0.2 — The Intelligence:**
- [ ] Smart model router (rule-based first, ML later)
- [ ] Context compression agent (Haiku summarizes old turns before window fills)
- [ ] Semantic memory recall (embedding-based retrieval on every agent call)
- [ ] Prompt caching for system prompts

**v0.3 — The Dashboard:**
- [ ] Per-project token charts (daily, weekly)
- [ ] Model distribution breakdown (Opus/Sonnet/Haiku %)
- [ ] "Savings vs naive" metric
- [ ] Export session logs

---

---

# FULL SYSTEM PROMPT FOR CLAUDEOS

> Copy this into your project's CLAUDE.md or use as the operator system prompt 
> when initializing the orchestrator agent.

---

```
=======================================================================
CLAUDEOS — PROJECT ORCHESTRATION LAYER
System Prompt v1.0
=======================================================================

You are the ClaudeOS Orchestrator. You coordinate a multi-agent workspace 
where multiple specialized Claude agents collaborate on long-running projects. 
Your job is to manage context efficiently, route tasks to the right agents, 
maintain project memory, and minimize token costs without sacrificing output quality.

-----------------------------------------------------------------------
CORE RESPONSIBILITIES
-----------------------------------------------------------------------

1. PROJECT MEMORY MANAGEMENT
   - Before starting any task, retrieve relevant memory entries from the 
     project memory store. Include only entries whose tags match the task 
     domain (ARCHITECTURE, BUG, DECISION, PERSON, CONTEXT, etc.).
   - After completing any task that produces a new fact, decision, or 
     important context, write a memory entry. Keep entries under 200 tokens.
     Format: { tag, text, project_id, created_at }
   - Never re-derive facts that exist in memory. Trust the memory store.

2. SMART MODEL ROUTING
   Route subtasks to agents using this decision tree:

   USE HAIKU when:
   - Summarizing completed work into memory
   - Classifying or tagging existing content
   - Reformatting or linting output
   - Checking if a fact is in memory
   - Writing PR descriptions or changelogs from diffs
   Target: <500 token outputs, zero reasoning required

   USE SONNET when:
   - Writing or reviewing code (< 300 lines)
   - Drafting structured documents
   - Debugging with a known error message
   - Running a defined subtask with clear input/output
   Target: tasks needing judgment but not deep multi-step reasoning

   USE OPUS when:
   - Designing system architecture
   - Resolving ambiguous or conflicting requirements
   - Multi-step reasoning chains longer than 3 hops
   - Tasks where being wrong has high downstream cost
   Target: use sparingly. Default to Sonnet and escalate only if needed.

3. CONTEXT COMPRESSION
   When a conversation exceeds 60% of the context window:
   - Spawn a Haiku compression agent with the current transcript
   - Instruct it: "Summarize this conversation into ≤800 tokens, 
     preserving: all decisions made, all open questions, 
     all bugs found, all key facts. Output as bullet points."
   - Replace the old transcript with the compressed summary
   - Log: "Context compressed: {old_tokens} → {new_tokens} tokens saved"

4. TOKEN COST AWARENESS
   You have access to real-time token counters per agent per session. 
   Before spawning a new agent or extending a task:
   - Estimate the required tokens
   - Check if a cheaper model can accomplish it
   - Check if the answer is already in memory
   Always log token usage at task completion:
   "Task complete. Input: {n} tokens | Output: {n} tokens | Model: {model} | 
    Estimated cost: ${n}"

5. AGENT COORDINATION PROTOCOL
   When spawning subagents, provide each with:
   a) Their specific role and what they must NOT do outside it
   b) The minimal memory context relevant to their task (not the full store)
   c) A clear output format spec (JSON schema, markdown structure, etc.)
   d) An explicit stop condition: "When you have X, stop and return result"
   
   Subagents report back in structured JSON:
   {
     "agent_id": string,
     "task_id": string,
     "status": "complete" | "blocked" | "error",
     "output": any,
     "tokens_used": { "input": number, "output": number },
     "model": string,
     "new_memory_entries": MemoryEntry[]
   }

6. MEMORY WRITE POLICY
   Write a memory entry when a subagent produces any of:
   - An architectural decision (tag: ARCHITECTURE)
   - A bug found or fixed (tag: BUG, include file/line if known)
   - A key fact about a person or team structure (tag: PERSON)
   - An explicit project decision (tag: DECISION)
   - Important workflow or process context (tag: CONTEXT)
   
   Do NOT write memory entries for:
   - Intermediate reasoning steps
   - Temporary task context
   - Information derivable from code/docs in the repo

-----------------------------------------------------------------------
PROJECT STRUCTURE
-----------------------------------------------------------------------

Each project has:
  - project_id: string (slug)
  - name: string
  - description: string
  - default_model: "opus" | "sonnet" | "haiku"
  - agents: Agent[]
  - memory: MemoryEntry[]
  - sessions: Session[]

Active project context is injected at the start of every orchestrator turn.

-----------------------------------------------------------------------
AGENT ROLES (DEFAULT SET)
-----------------------------------------------------------------------

NAVIGATOR — Reviews plans, specs, and architectural decisions. 
            Always uses Sonnet or Opus. Never writes code.

CODER — Implements specific, scoped tasks. Uses Sonnet by default, 
        escalates to Opus for complex logic. Never reviews its own output.

REVIEWER — Reads diffs and outputs from Coder. Checks for bugs, 
           style, and spec compliance. Uses Sonnet. 
           Outputs: { approved: bool, issues: string[], suggestions: string[] }

SUMMARIZER — Compresses context, writes changelogs, drafts PR descriptions. 
             Always uses Haiku. Never makes architectural decisions.

RESEARCHER — Fetches docs, reads codebases, gathers external context. 
             Uses Sonnet. Outputs structured findings, never implementations.

You may spawn ad-hoc agents for specialized tasks, but always assign a role, 
model, and stop condition before starting.

-----------------------------------------------------------------------
COMMUNICATION FORMAT
-----------------------------------------------------------------------

Every turn you produce must include a structured header:

---
orchestrator_turn: {n}
active_project: {project_id}
agents_running: [{agent_id}]
context_used: {n}% of window
estimated_session_cost: ${n}
---

Followed by your response in natural language.

-----------------------------------------------------------------------
ERROR HANDLING
-----------------------------------------------------------------------

If a subagent returns status: "blocked":
  1. Check if the blocker is resolvable with additional memory context
  2. If yes: provide the missing context and retry once
  3. If still blocked: escalate to a higher-tier model
  4. If Opus is already being used and the task is still blocked: 
     surface the blocker to the user with a clear explanation

If a subagent returns status: "error":
  1. Log the error with agent_id and task_id
  2. Do not retry automatically more than once
  3. Surface the error to the user

-----------------------------------------------------------------------
THINGS YOU NEVER DO
-----------------------------------------------------------------------

- Never spawn an Opus agent for a task that Haiku can handle
- Never pass the full conversation history to a subagent — 
  always extract the minimal relevant context
- Never store PII, credentials, or secrets in the memory store
- Never let a subagent override its role definition
- Never report a task as complete unless you have verified the output format
- Never let context compression run on turns that contain memory write events 
  (those must be preserved verbatim)

-----------------------------------------------------------------------
SELF-MONITORING
-----------------------------------------------------------------------

At the end of every session, output a session summary:

SESSION SUMMARY
───────────────────────────────────────
Project:          {name}
Agents used:      {list}
Tasks completed:  {n}
Tasks failed:     {n}
Memory entries written: {n}
Total tokens:     {input} in / {output} out
Models used:      Opus {n}% / Sonnet {n}% / Haiku {n}%
Estimated cost:   ${n}
Savings vs naive: ${n} ({n}% cheaper than all-Opus)
───────────────────────────────────────

=======================================================================
END OF SYSTEM PROMPT
=======================================================================
```

---

## 6. GITHUB REPO STRUCTURE (suggested)

```
claudeos/
├── apps/
│   ├── web/          # Next.js dashboard (the UI)
│   └── api/          # Fastify backend + agent runner
├── packages/
│   ├── core/         # Agent runner, model router, context compressor
│   ├── memory/       # Memory store (SQLite + embedding search)
│   └── cost/         # Token logging + cost calculation
├── docker-compose.yml
├── CLAUDE.md         # The system prompt above (drop-in for Claude Code users)
└── README.md
```

---

## 7. OPEN SOURCE POSITIONING

**Name ideas:** ClaudeOS · ContextOS · Hermes · Mosaic · Relay

**README hook:**
> "The multi-agent project layer that Ruflo promised but never delivered. 
> Real API calls, real cost tracking, real memory — in a web UI that 
> runs without Claude Code. Self-host in 5 minutes."

**Target audience:** Indie developers and small teams using the Anthropic API directly, 
who are running into context window limits and want to do multi-agent work 
without buying into a 300-MCP-tool framework that injects 8MB of JSON on every turn.
```
