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
2. Create, edit, and delete **notes** (plain text is fine; rich text is a stretch goal)
3. Create, edit, and delete **tasks** (simple checklist with due dates and status)
4. **Chat** with an AI assistant that has context on the current project's notes/tasks
5. Have the AI **create tasks/notes/summaries** from chat when asked
6. **Search** across notes, tasks, and projects
7. See everything organized inside one workspace, with projects containing their related notes, tasks, and AI chats

The MVP does **not** try to automate organization, generate relationships automatically, or proactively suggest anything — that's V2/V3.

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
- `id`, `user_id`, `project_id` (nullable), `title`, `status` ('todo' / 'in_progress' / 'done'), `due_date` (nullable), `created_at`

**chats** — one row per chat conversation
- `id`, `user_id`, `project_id` (nullable), `created_at`

**chat_messages** — one row per message in a chat
- `id`, `chat_id`, `role` ('user' / 'assistant'), `content`, `created_at`

This will be finalized together during the Week 1 database design step, not built until then.

---

## Development Roadmap (3–4 Week MVP Game Plan)

### Week 1 — Planning & Foundation
- **Day 1:** Finalize MVP features, sketch rough UI, decide what every page does. *(This CLAUDE.md is the first pass at that blueprint.)*
- **Day 2:** Set up Next.js, Tailwind, Supabase, GitHub (when ready), Vercel. App runs with authentication.
- **Day 3:** Design the database (users, projects, notes, tasks, chats).
- **Day 4:** Build reusable UI components (sidebar, navbar, buttons, cards, modals).
- **Day 5:** Build the dashboard layout and get navigation working.
- **Weekend:** Fix bugs, refactor, ask "does this feel clean?" — not "what can I add?"

### Week 2 — Core Features
- **Mon:** Projects (create/edit/delete)
- **Tue:** Notes (rich text if feasible, else plain text)
- **Wed:** Tasks (checklist, due dates, status)
- **Thu:** Search (notes, tasks, projects)
- **Fri:** Link everything together — projects contain their notes/tasks/chats
- **Weekend:** Use the app for real. No coding — write down everything that's annoying.

### Week 3 — AI
- **Mon:** Integrate OpenAI, simple chat
- **Tue:** Give the AI context (current project's notes/tasks, not just the raw message)
- **Wed:** Let the AI create tasks/notes/summaries from chat
- **Thu:** Improve and test prompts
- **Fri:** Polish — animations, loading states, error handling

### Week 4 (buffer) — Polish & Ship
- Fix what Week 2 weekend usage revealed
- Deploy to Vercel
- Decide what (if anything) from `FUTURE_IDEAS.md` becomes V2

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

- Always explain what you're about to do in 1–2 plain-English sentences before writing code
- Introduce any new concept or tool with a 1–2 sentence plain-English definition before using it
- After every change, include a "Verify:" step — one sentence telling Benjamin what to check in the browser or in Supabase to confirm it worked
- If an error occurs, explain what the error means in plain English before showing the fix
- Do not make multiple large changes at once — one feature, one file, one task per response
- Do not create a GitHub remote or push anywhere until explicitly asked
- Update the "Development Roadmap" section as days/weeks are completed
- Update this file if any significant product decision is made or changed during a session
- Log "it would be cool if..." ideas in `FUTURE_IDEAS.md` instead of building them during MVP work
