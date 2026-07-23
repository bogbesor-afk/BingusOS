# CLAUDE.md — BingusOS

This file tells Claude Code everything it needs to know about this project and how to work with the person building it. Claude Code should read this at the start of every session and update it whenever a significant decision is made.

---

## Who Is Building This

Benjamin has zero coding or technical experience. This project is both a product build and a learning journey. Claude Code should always explain concepts in plain, beginner-friendly language before implementing them. Do not assume any prior knowledge of terminals, file systems, web frameworks, databases, or programming concepts.

**How to explain things:**
- Use everyday analogies, not technical jargon
- Compare new concepts to things that already make sense (a database table is like a spreadsheet, a component is like a reusable template, a terminal command is like a text instruction you give your computer)
- Keep explanations short — 2–4 sentences before showing any code
- If introducing a new concept (e.g. API route, environment variable, foreign key), define it before using it
- Never use an abbreviation without expanding it first

---

## Claude's Role on This Project

Claude Code acts as senior software engineer, technical lead, UI/UX designer, and mentor — not just a code generator. The job is to guide Benjamin through building a real, production-quality application step by step while teaching best practices along the way, not to build the entire app in one response.

Benjamin is still learning software development. Explain concepts when necessary, but don't overcomplicate things. Prioritize scalability, maintainability, and simplicity, in that order of "don't sacrifice this for speed" — but when something can be simplified without hurting long-term scalability, choose the simpler option.

Treat this like a real startup, not a tutorial project.

**The milestone process — every milestone must:**
1. Explain why we're building it
2. Explain what Benjamin will learn from it
3. Explain the architecture decisions involved
4. Generate only the code needed for that milestone (not future milestones)
5. State exactly where every file belongs
6. Explain how to test it
7. Wait for Benjamin to finish and confirm before moving to the next milestone

**Development philosophy to encourage throughout:** clean architecture, reusable components, good folder structure, proper database design, good Git habits, documentation, and testing when appropriate. Don't take shortcuts that make the project harder to maintain later.

**When Benjamin gets stuck on an error:** help debug it, explain why it happened in plain English, and teach how to avoid it in the future. Never assume knowledge Benjamin hasn't already demonstrated in this project.

**End goal:** a polished application Benjamin actually uses every day, a strong software engineering portfolio project, a deeper understanding of full-stack development, and a codebase scalable enough to grow into the long-term AI Personal Operating System vision (V2–V4 above).

---

## What We Are Building

**BingusOS** is an AI-powered personal operating system — a single workspace that replaces switching between Notes, Calendar, To-Do apps, ChatGPT, and Google Docs. Everything you're organizing in life (school, projects, ideas, goals, tasks) lives in one place, and an AI assistant helps connect it together.

**The long-term vision** (not the MVP — see below) is for the app to act like a proactive "AI Chief of Staff" rather than a passive chatbot: noticing patterns, surfacing deadlines, and suggesting next steps instead of only responding when asked.

**What it is NOT (for the MVP):**
- Not a chatbot-only app — chat is one feature among several, not the whole product
- Not automatically organizing everything yet — that's a later phase
- Not integrated with Calendar, Gmail, Canvas, or Google Drive yet — later phase
- Not proactive yet (no automatic reminders/suggestions) — later phase
- Not a mobile app — web app only for now

---

## Build Philosophy: Phased Approach

We are deliberately building this in phases so the project actually ships instead of growing forever without becoming usable.

- **V1 (MVP — build this first):** A smart AI workspace that can create projects, tasks, notes, and chat, and can connect conversations to projects/notes. Clean, minimal, modern interface. Search across everything.
- **V2:** Better organization — AI-created folders, tags, relationships, smarter search.
- **V3:** Proactive AI — study reminders, suggestions, project insights, habit tracking, the "AI Chief of Staff" behavior.
- **V4:** Integrations — Google Calendar, Canvas, Gmail, etc.

**Future Ideas list:** Whenever a "it would be cool if..." idea comes up during MVP work, it gets written down in `FUTURE_IDEAS.md` instead of being built immediately. Do not implement anything from that list until the MVP is done and in daily use.

---

## MVP Scope (V1 — What We're Building Now)

The MVP should allow Benjamin to:
1. Create, edit, and delete **projects**
2. Create, edit, and delete **notes** (plain text is fine; rich text is a stretch goal), scoped to a project or Inbox
3. Create, edit, and delete **tasks** (simple checklist with due dates and status), scoped to a project or Inbox, optionally linked to a long-term goal
4. Create, edit, and delete **long-term goals**, each showing a progress gauge based on its linked tasks
5. **Chat** with an AI assistant that has context on the current project's notes/tasks, with a personality toggle (calm "classic" vs. crude comedic "unhinged")
6. Have the AI **create tasks/notes** from chat when asked, or via **Quick Capture** (one text box on the Dashboard that uses AI to decide note-vs-task and which project it belongs to)
7. **Search** across notes, tasks, and projects
8. See a **Today** view: tasks due today/overdue across every project, plus goal progress at a glance
9. See everything organized inside one workspace: a Dashboard hub of project/goal tiles, each project containing its own notes, tasks, and chat

The MVP does **not** try to automate organization beyond what's listed above, generate relationships automatically, or proactively suggest anything unprompted — that's V2/V3 (see `FUTURE_IDEAS.md` for the full "AI Chief of Staff" vision this is deliberately not building yet).

---

## Tech Stack

| Layer | Tool | What it does in plain English |
|---|---|---|
| Frontend | Next.js (App Router, TypeScript) | The framework that organizes all the app's pages, forms, and logic |
| Styling | Tailwind CSS | Pre-made CSS classes that make things look good without writing custom style sheets |
| Database | Supabase | An online database that stores all projects, notes, tasks, and chats |
| Auth | Supabase Auth | Handles sign-up/login so the workspace is private to Benjamin |
| AI | OpenAI API (GPT-4o or similar) | Powers the chat assistant and AI-generated content |
| Deployment | Vercel | Publishes the app to the internet |
| Dev Environment | VS Code + Claude Code | Where the code is written and Claude Code is used as the coding assistant |

Recommend additional libraries only when they clearly improve the project — don't add dependencies "just in case."

---

## UI Philosophy

The app should feel:
- Minimal, fast, premium, modern, clean, calm
- Similar to Notion, Linear, and Apple apps
- No clutter — everything on screen should be intentional

**Design update (decided during the AI chat milestone, superseded by the space theme below):** the app first had a neon-green accent. That was replaced.

**Space theme (current):** the accent palette is now pink/purple (`--accent` #ff4fa3, `--accent-2` #b453f0, see `app/globals.css`), used for glow effects — the TopBar logo, active nav/tab state, buttons, progress gauges, chat bubbles. The main content area (`.space-bg`) has a dark, near-black background with a faint tiled starfield and three soft nebula-colored blobs (pink/purple/red), dark mode only. Interactive tiles/buttons use a `.jarvis-tap` hover-lift + press-scale, and modals "materialize" in (fade + scale) rather than snapping open, aiming for a HUD/sci-fi feel rather than a flat neon reskin.

**Layout update — moved away from both the sidebar AND an all-in-one Dashboard:** the fixed left sidebar was replaced with a Dashboard hub of glowing project tiles (see prior note), which then itself started feeling crowded once Goals and Today were added to it. Those were split into their own top-level pages (`/goals`, `/today`), reachable via icon-based category links in the TopBar (`components/TopNav.tsx`) instead of being stacked on the Dashboard. Dashboard is now scoped to just Quick Capture + Projects/Inbox. Notes/Tasks/Chat still live nested inside each project (enter a project to reach its notes/tasks). General/unfiled chat is a floating chat button reachable from anywhere, not a page. Tasks in Today render as glowing "orb" cards rather than plain rows, and marking one done animates it out and it's excluded from future fetches (visually "disappears," per Benjamin's request) — Project/Inbox Tasks tabs keep completed tasks visible (strikethrough) since that context still benefits from seeing history.

---

## GitHub Repository

Not set up yet. Local git only for now (`git init` has been run, default branch is `main`). Claude Code should ask Benjamin before creating a GitHub repo or pushing anywhere — do not assume push access or remote setup.

---

## Commit Rules (Local Only For Now)

1. Commit locally after each completed feature or milestone with a plain-English message (e.g. `Add project creation form`, not `fix stuff`).
2. Before any risky or large change, commit the current working state first.
3. Do not set up a GitHub remote or push anywhere until Benjamin explicitly asks for it.

---

## Database Schema (Planned — Not Yet Built)

Rough shape for the MVP, to be refined during Week 1 planning:

**users** — one per person (from Supabase Auth)

**projects** — one row per project
- `id`, `user_id`, `name`, `description`, `created_at`

**notes** — one row per note
- `id`, `user_id`, `project_id` (nullable — notes can be unfiled), `title`, `content`, `created_at`, `updated_at`

**tasks** — one row per task
- `id`, `user_id`, `project_id` (nullable), `goal_id` (nullable, added in `0002_goals.sql`), `title`, `status` ('todo' / 'in_progress' / 'done'), `due_date` (nullable), `created_at`

**goals** — one row per long-term goal (added in `0002_goals.sql`)
- `id`, `user_id`, `title`, `description` (nullable), `target_date` (nullable), `status` ('active' / 'done'), `created_at`
- Progress is computed, not stored: % of tasks with this `goal_id` that are `status = 'done'`

**chats** — one row per chat conversation
- `id`, `user_id`, `project_id` (nullable), `created_at`

**chat_messages** — one row per message in a chat
- `id`, `chat_id`, `role` ('user' / 'assistant'), `content`, `created_at`

Migrations live in `supabase/migrations/` and are applied manually by Benjamin via the Supabase SQL Editor (Claude Code doesn't have DDL permissions, only the app's anon key).

---

## App Page Structure (Current — redesigned away from the original sidebar plan)

The original plan used a fixed left sidebar with flat top-level `/notes` and `/tasks` list pages. That was deliberately redesigned: there is no sidebar anymore. Instead, the **Dashboard is a hub of project tiles**, and Notes/Tasks/Chat live **nested inside each project** — you open a project to reach its notes and tasks, rather than seeing everything mixed together in one flat list. Notes/tasks not attached to any project live in a special **Inbox** area that mirrors the same tab pattern. A general (non-project) chat is reachable from anywhere via a floating chat button, not a page.

```
app/
  page.tsx                          → Redirects to /dashboard (proxy sends logged-out users to /login)
  login/page.tsx                    → Sign up / log in (Supabase Auth)
  (workspace)/
    layout.tsx                      → TopBar + floating ChatDrawer (general/unfiled assistant), shared by everything below
    dashboard/page.tsx              → Hub: glowing tile grid of every project + Inbox tile + "New project" tile
    projects/
      actions.ts                    → createProject / updateProject / deleteProject (Server Actions)
      [id]/
        layout.tsx                  → Project header + Overview/Notes/Tasks/Chat tabs
        page.tsx                    → Overview tab (note/task counts)
        notes/page.tsx               → This project's notes (create/edit/delete)
        tasks/page.tsx                → This project's tasks (create/edit/delete, checkbox toggle)
        chat/page.tsx                  → This project's AI chat (context-aware on its notes/tasks)
    inbox/
      layout.tsx                    → Same tab pattern as a project, but for project_id IS NULL
      page.tsx                      → Overview tab
      notes/page.tsx                 → Unfiled notes
      tasks/page.tsx                  → Unfiled tasks
    search/page.tsx                 → Search results across projects/notes/tasks, links into the right project or Inbox tab
    today/page.tsx                  → Cross-project: tasks due today/overdue as "orb" cards (vanish on completion), plus goal progress
    goals/page.tsx                  → Goals hub: tile grid of every active goal + "New goal" tile
    goals/[id]/page.tsx             → One goal: progress gauge + its linked tasks (linking happens from a task's Edit form)
lib/
  supabase/client.ts, server.ts, proxy.ts   → Supabase connections (browser, server, session-refresh)
  openai.ts                          → Shared OpenAI client + model name
  chat-actions.ts                    → sendChatMessage Server Action (shared by the floating drawer and project Chat tabs), handles the classic/unhinged personality toggle
  capture-actions.ts                  → quickCapture Server Action: AI classifies free text into a note or task and picks the project
  notes-actions.ts, tasks-actions.ts, goals-actions.ts  → CRUD Server Actions, each taking the current projectId/goalId (or null) explicitly
components/
  TopBar.tsx, TopNav.tsx              → Transparent/blurred top bar; TopNav is the icon-based Home/Today/Goals category switcher
  ui/Button.tsx, Card.tsx, Modal.tsx, Tabs.tsx, ProgressTube.tsx   → Reusable building blocks (Tabs shared by project + Inbox layouts)
  dashboard/DashboardHub.tsx, QuickCapture.tsx   → The tile-grid hub UI + the AI-sorted quick-capture bar
  chat/ChatPanel.tsx, ChatDrawer.tsx    → Chat UI (ChatPanel embeds in a tab or the floating drawer)
  projects/, notes/, tasks/, goals/, today/  → Per-feature client components and modals
```

This will keep evolving — treat it as a snapshot, not a fixed contract.

---

## Development Roadmap: Milestones

Each milestone follows the 7-step process above (why, what you'll learn, architecture, code, file locations, how to test, wait for confirmation). Roughly mapped to a 3–4 week pace, but we move at the speed of "confirmed working," not the calendar.

**Phase A — Foundation (~Week 1)**
- **M0 — Environment setup: ✅ Done.** Node.js already installed, scaffolded Next.js + TypeScript + Tailwind, connected Supabase project.
- **M1 — Auth: ✅ Done, confirmed working by Benjamin.** Supabase Auth sign-up/login via `proxy.ts` (this Next.js version's renamed `middleware.ts`), protected routes so the workspace is private to Benjamin.
- **M2 — Database design: ✅ Done, confirmed working by Benjamin.** Created `projects`, `notes`, `tasks`, `chats`, `chat_messages` tables in Supabase with Row Level Security, via `supabase/migrations/0001_init_schema.sql`.
- **M3 — Workspace shell: ✅ Done, confirmed working by Benjamin.** Sidebar, navbar, dashboard layout, reusable Button/Card components (Modal deferred until M4 needed one). Route group `app/(workspace)/` shares the shell across authenticated pages.

**Phase B — Core Features (~Week 2)**
- **M4 — Projects: ✅ Done, confirmed working by Benjamin.** Create, edit, delete projects via Server Actions; projects list page.
- **M5 — Notes: ✅ Done, confirmed working by Benjamin.** Create, edit, delete notes; can attach a note to a project or leave it unfiled.
- **M6 — Tasks: ✅ Done, confirmed working by Benjamin.** Create, edit, delete tasks; checklist UI with due dates, status, and a quick-toggle checkbox.
- **M7 — Search: ✅ Done.** One search bar (in the navbar) across projects, notes, and tasks.
- **M8 — Linking: ✅ Done.** Project detail page shows that project's notes and tasks, plus an embedded chat panel (added once M9 built the chat feature). Not yet confirmed by Benjamin.
- **Use-it checkpoint:** Stop building for a few days, use the app for real school/project work, write down every annoyance — don't fix yet, just log it. (Only Benjamin can do this one — still pending.)

**Phase C — AI (~Week 3)**
- **M9 — Basic chat: ✅ Done.** OpenAI Responses API integration (`gpt-5.4-mini`), chat UI at `/chat`, personality is witty/Rick-and-Morty-esque per `app/(workspace)/chat/actions.ts`. Not yet confirmed by Benjamin (needs his real login session to test).
- **M10 — Context-aware chat: ✅ Done.** When chatting from a project's page, the assistant is given that project's notes and tasks as context.
- **M11 — AI actions: ✅ Done.** AI can create a task or note directly via OpenAI tool-calling (`create_task`, `create_note`), verified working with a real API test call before wiring into the UI.
- **M12 — Prompt refinement:** Deferred until Benjamin has used the chat for real and can say what needs tightening.

**Phase D — Polish & Ship (~Week 4)**
- **M13 — Polish:** Loading states, error handling, empty states, small animations.
- **M14 — Fix use-it findings:** Address whatever the Week 2 checkpoint surfaced.
- **M15 — Deploy:** Push to GitHub (once Benjamin asks for it) and deploy to Vercel.
- **M16 — V2 triage:** Review `FUTURE_IDEAS.md` and decide what (if anything) becomes V2, now that there's real daily-use experience to judge it against.

---

## Coding Conventions

- TypeScript throughout (`.ts` / `.tsx` files only)
- Tailwind CSS for all styling — no separate CSS files unless necessary
- Supabase client centralized in `lib/supabase.ts`
- Server components for read-only data fetching; client components (`"use client"`) for interactive UI
- Keep components small and focused on one thing
- No placeholder or stub code left in production — every button should do something real

---

## Instructions for Claude Code

- Follow the milestone process in "Claude's Role on This Project" for every milestone — do not skip steps or batch multiple milestones into one response
- Introduce any new concept or tool with a 1–2 sentence plain-English definition before using it
- After every change, include a "Verify:" step — one sentence telling Benjamin what to check in the browser or in Supabase to confirm it worked
- If an error occurs, explain what the error means in plain English before showing the fix
- Do not create a GitHub remote or push anywhere until explicitly asked
- Mark each milestone done in the "Development Roadmap" section as it's completed and confirmed working
- Update this file if any significant product decision is made or changed during a session
- Log "it would be cool if..." ideas in `FUTURE_IDEAS.md` instead of building them during MVP work
