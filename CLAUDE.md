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

## MVP Scope (Current — pivoted away from manual project/goal management)

**Major product pivot:** Benjamin explicitly rejected the "manually create projects/goals/tasks via Add buttons" model. The app is now AI-capture-first: you tell BingusOS something in plain language, and it decides what it is and where it goes — you don't fill out forms to create structure. Concretely: `+ New Project`, `+ New Goal`, and `+ New Task` UI have all been removed. Notes/tasks are only ever created by the AI (via a jot/capture bar or chat tool-calling), never a manual "add" form. The one deliberate exception is **link shortcuts** in CollegeBingus — Benjamin explicitly asked to manually customize those.

**Fixed structure:** instead of user-created, arbitrarily-named projects, the workspace is organized into three fixed, permanent categories: **School**, **Life**, and **Work**. These are auto-provisioned per user (see `lib/categories.ts`) — not created, edited, or deleted by the user. Everything (notes, tasks) belongs to exactly one of these three, never "unfiled" in normal use.

Current MVP:
1. **School** has three tools:
   - **BingusJot** — just a big centered text bar; AI decides note vs. task and files it, scoped to School only (never bleeds into Life/Work). No history/feed shown here on purpose.
   - **CollegeBingus** — a richer dashboard: a visual weekly calendar with prev/next navigation (tasks placed by due date, done ones excluded entirely — not crossed out, just gone; click a day for a bigger read-only view), an AI-populated to-do list grouped by subject (glowing "orb" cards — tap to complete, it animates away), a grid of manually-added link shortcuts (label + URL + optional picture)
   - **BingusAI** — a full ChatGPT-style experience: sidebar with chat history (each conversation auto-titled by AI) + "+ New chat" + a BingusPrompts entry, all sitting on one shared dark panel background
2. **Life** and **Work** currently have just a jot bar each (no recent feed, matching BingusJot), scoped to their own category. Their CollegeBingus/BingusAI-equivalents haven't been specified yet — Benjamin will describe those next, one at a time.
3. **Chat** with an AI assistant: the floating button (reachable everywhere except School, where BingusAI replaces it) and BingusAI's sidebar-based chats. Has a personality toggle (calm "classic" vs. crude comedic "unhinged") plus user-customizable instructions via **Settings**.
4. The AI can **create tasks/notes** directly via tool-calling, whether from chat or a jot bar
5. **Search** across notes and tasks, linking back into the right category's tool
6. **Settings** (gear icon in the TopBar, reachable from anywhere): accent color picker (pink/green/blue/orange, applied via `data-accent` on the workspace root, dark mode only) and custom AI instructions — one global "what you want Bingus to know" field plus optional per-category (School/Life/Work) additions, all appended to the system prompt in `lib/chat-actions.ts`

The MVP does **not** try to automate organization beyond what's listed above or proactively suggest anything unprompted — that's V2/V3 (see `FUTURE_IDEAS.md` for the full "AI Chief of Staff" vision this is deliberately not building yet). Goals (manual long-term-goal tracking with linked tasks) and a cross-category Today view were built, then explicitly retracted in this pivot — the `goals` table still exists in the database (migration `0002_goals.sql`) but nothing in the app surfaces it anymore.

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

**Layout update — sidebar → Dashboard hub → fixed School/Life/Work categories (current):** the fixed left sidebar was replaced with a Dashboard hub of glowing project tiles, which then got crowded once Goals and Today were stacked onto it, which were split into their own pages — and then the whole "user-created projects + goals" model was retracted in favor of three fixed categories (see MVP Scope above). The Home page (`/dashboard`) is now purely navigational: the "BingusOS" title, a rotating corny motivational quote, and three big glowing bars (School/Life/Work). `components/TopNav.tsx` provides the same category navigation as icon links in the top bar, so you can jump between categories without returning Home first. Tasks render as glowing "orb" cards (`components/tasks/TaskOrbCard.tsx`) rather than plain rows — tap to complete, it animates out (`.orb-warp-out`) and is excluded from future fetches, i.e. it visually "disappears" once done.

**Chat UI fixes (from real usage feedback):** the message box was a single-line `<input>` that only scrolled sideways on long messages, and the send flow had a bug where the box didn't clear after sending. Fixed by switching to a capped, internally-scrolling `<textarea>` (2 rows visible, scrolls past that) and replacing the React 19 `<form action={fn}>` pattern with a plain `onSubmit` handler that manually reads `FormData`, which is more predictable and avoids fighting the framework's own form-action lifecycle. Enter sends (Shift+Enter for a newline), matching normal chat-app convention.

**BingusAI became a real ChatGPT-style app (current):** originally a single School-wide conversation with subject pills (General/Math/Science). Benjamin wanted a proper chat-history sidebar instead — "New chat" creates its own row in `chats` with an AI-generated title (`sendMessageToChat` in `lib/chat-actions.ts` titles it after the first exchange), the sidebar lists past chats by title, and BingusPrompts moved from being its own School-level tab to a sidebar item within BingusAI (`?view=prompts` instead of a route). The `chats.subject` column is no longer used for chat identity (kept, unused) — `tasks.subject` still drives the grouped To Do list, that's unrelated and unaffected.

**Full-page scroll → internal-panel scroll (current):** the message list wasn't scrolling internally — the whole page grew instead. Root cause: `body` was `min-h-full` (allowed to grow past the viewport) and intermediate flex containers lacked `min-h-0`, so a flex child's natural `min-height: auto` let it grow instead of respecting its parent's bounded height. Fixed the whole chain: `body` is now `h-full overflow-hidden`, the workspace `<main>` is `overflow-y-auto` (so normal pages still scroll the page as before), and every flex-col wrapper between `<main>` and BingusAI's message list has `min-h-0` so BingusAI's chat area gets a real bounded height and scrolls internally instead.

**Accent color is now user-selectable (Settings):** `--accent`/`--accent-2`/`--accent-glow` are set per `data-accent` value on the workspace root (`app/globals.css`), picked from Settings. The `.space-bg` nebula background (the pink/purple/red blobs) is intentionally left as a fixed ambient backdrop regardless of accent choice — only the functional glow/highlight color changes. Revisit if a fully-matching background ever matters more than it does now.

**Light mode note:** the whole design system (glows, nebula, accent colors) is dark-mode-only by deliberate choice — light mode intentionally stays plain/undesigned. A manual light/dark/system override (which Benjamin asked about as a "basic ChatGPT setting") was left out of Settings for now, since building it properly would mean either designing a real light theme or living with a toggle that exposes an unfinished one — flagged in `FUTURE_IDEAS.md` rather than half-built.

**Real bug found and fixed: the whole app was rendering in plain Arial, not the intended font.** `app/layout.tsx` correctly loads Geist Sans via `next/font/google` and `globals.css`'s `@theme inline` block correctly wires `--font-sans` to it — but `body`'s own CSS rule had a literal hardcoded `font-family: Arial, Helvetica, sans-serif`, silently overriding the custom font everywhere, the whole time. This is very likely most of what read as "plain and unfitting" fonts across the entire app, not just BingusAI. Fixed by changing that line to `font-family: var(--font-sans), Arial, Helvetica, sans-serif`. **Gotcha for next time:** after this exact kind of CSS-only fix, the dev server can serve a stale Turbopack-cached stylesheet even after a restart — if a CSS change doesn't visibly take effect, delete `.next/` before restarting rather than assuming the fix is wrong. Verified via `getComputedStyle(document.body).fontFamily` in the browser, not just visual judgment, since the visual difference between fonts can be subtle enough to miss.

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

**users** — one per person (from Supabase Auth)

**projects** — one row per category, auto-provisioned (not user-created — see `lib/categories.ts`)
- `id`, `user_id`, `name`, `description`, `category` (nullable, one of 'school'/'life'/'work' — added in `0003_categories_and_shortcuts.sql`), `created_at`
- Every user ends up with exactly 3 rows here (School/Life/Work), created lazily the first time each category is visited

**notes** — one row per note
- `id`, `user_id`, `project_id` (references a category's project row), `title`, `content`, `created_at`, `updated_at`

**tasks** — one row per task
- `id`, `user_id`, `project_id`, `goal_id` (nullable, unused since the Goals retraction), `title`, `status` ('todo' / 'in_progress' / 'done'), `due_date` (nullable), `subject` (nullable text, added in `0005_task_and_chat_subjects.sql` — AI-inferred, e.g. "Math", drives the grouped To Do list and BingusAI's per-subject chats), `created_at`

**link_shortcuts** — one row per manually-added link tile in CollegeBingus (added in `0003_categories_and_shortcuts.sql`)
- `id`, `user_id`, `category`, `label`, `url`, `image_url` (nullable — falls back to a colored initial), `created_at`

**goals** — unused, kept in the database from a retracted feature (added in `0002_goals.sql`); nothing in the app writes to or reads from it anymore

**school_subjects** — unused, kept from a retracted feature (added in `0004_school_subjects.sql`, manually-edited subject boxes). Benjamin said he didn't see a use for it — replaced by AI-inferred `subject` on tasks instead, which needs no manual upkeep.

**chats** — one row per chat conversation
- `id`, `user_id`, `project_id` (nullable — the floating drawer's general chat has no category), `subject` (nullable, added in `0005_task_and_chat_subjects.sql`; superseded almost immediately, unused now), `title` (nullable, added in `0006_chat_titles.sql` — AI-generated after the first exchange, powers BingusAI's chat-history sidebar), `created_at`

**chat_messages** — one row per message in a chat
- `id`, `chat_id`, `role` ('user' / 'assistant'), `content`, `created_at`

**user_settings** — one row per user (added in `0007_user_settings.sql`)
- `user_id` (primary key), `accent_color` ('pink' default / 'green' / 'blue' / 'orange'), `global_instructions` (nullable — applies to every AI conversation), `school_instructions`, `life_instructions`, `work_instructions` (nullable, each layered on top of the global one when chatting in that category), `updated_at`

Migrations live in `supabase/migrations/` and are applied manually by Benjamin via the Supabase SQL Editor (Claude Code doesn't have DDL permissions, only the app's anon key). All of `0003` through `0007` need to be run for the app to work correctly as of this point.

---

## App Page Structure (Current — redesigned away from the original sidebar plan)

Superseded history: sidebar → Dashboard hub of user-created project tiles → Dashboard + Goals + Today all stacked together → **current: three fixed categories (School/Life/Work), AI-capture-only, no manual add forms except link shortcuts.**

```
app/
  page.tsx                          → Redirects to /dashboard (proxy sends logged-out users to /login)
  login/page.tsx                    → Sign up / log in (Supabase Auth)
  (workspace)/
    layout.tsx                      → TopBar + floating ChatDrawer (general assistant), shared by everything below
    dashboard/page.tsx              → Home: title, rotating corny quote, 3 glowing bars (School/Life/Work) — purely navigational
    school/
      layout.tsx                    → "School" header + BingusJot/CollegeBingus/BingusAI tabs
      page.tsx                      → Redirects to bingus-jot
      bingus-jot/page.tsx           → Just the jot bar, scoped to School only (no history/recent feed — Benjamin didn't want that)
      college-bingus/page.tsx       → Weekly calendar (prev/next week arrows via ?week=N) + AI to-do grouped by subject + link shortcuts
      bingus-ai/
        page.tsx                    → ChatGPT-style: sidebar (chat history + New chat + BingusPrompts) + chat panel. ?chat=<id> selects a conversation, ?view=prompts shows BingusPrompts instead
    life/page.tsx                   → Just the jot bar, scoped to Life (CollegeBingus-equivalent not yet specified)
    work/page.tsx                   → Just the jot bar, scoped to Work (CollegeBingus-equivalent not yet specified)
    search/page.tsx                 → Search across notes/tasks, links back into the right category's tool
    settings/page.tsx                → Accent color + custom AI instructions (global and per-category)
lib/
  categories.ts                     → Category type + getOrCreateCategoryProject (auto-provisions the 3 fixed projects)
  supabase/client.ts, server.ts, proxy.ts   → Supabase connections (browser, server, session-refresh)
  openai.ts                          → Shared OpenAI client + model name
  chat-actions.ts                    → sendChatMessage (floating drawer, one per user) / sendMessageToChat (BingusAI, explicit chat id + auto-titling) / createChat. Shared runTurn() pulls in user_settings' global + per-category instructions
  jot-actions.ts                     → categoryCapture Server Action: AI classifies free text into a note or task, scoped to a fixed category; for School it also infers a `subject` for tasks
  shortcuts-actions.ts                → createShortcut / deleteShortcut for CollegeBingus's link tiles
  settings-actions.ts                  → getUserSettings / updateAccentColor / updateInstructions
  tasks-actions.ts                    → toggleTaskStatus / deleteTask only — no manual create/update, tasks only come from AI capture
components/
  TopBar.tsx, TopNav.tsx              → Transparent/blurred top bar (+ gear icon → /settings); TopNav is the icon-based Home/School/Life/Work switcher
  ui/Button.tsx, Card.tsx, Modal.tsx, Tabs.tsx, ProgressTube.tsx   → Reusable building blocks
  home/HomeHub.tsx                     → The Home screen (title/quote/3 bars)
  jot/JotBar.tsx                       → Reusable capture bar, parameterized by category — used by BingusJot, Life, Work
  chat/ChatPanel.tsx, ChatDrawer.tsx    → Chat UI (textarea, Enter to send/Shift+Enter for newline, classic/unhinged toggle, optional `bare` prop to drop its own card chrome). ChatDrawer renders nothing on any /school/* route — BingusAI replaces it there
  tasks/TaskOrbCard.tsx                 → Reusable glowing task card (tap to complete, animates away)
  settings/SettingsForm.tsx             → Accent swatches + instructions form
  school/                                → WeeklyCalendar (click a day for a bigger read-only view), CollegeTodo, ShortcutsGrid, ShortcutFormModal, PromptLibrary (BingusPrompts), BingusAISidebar (chat history, sits on one shared dark panel with the chat itself)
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
