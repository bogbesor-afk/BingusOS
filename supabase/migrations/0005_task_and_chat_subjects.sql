-- BingusOS: AI-inferred subject tagging on tasks (drives the grouped To Do
-- list and per-subject BingusAI chats). Replaces the manually-edited
-- school_subjects boxes, which are retracted (table left in place, unused).
-- Run this once in the Supabase SQL Editor.

alter table tasks add column if not exists subject text;
alter table chats add column if not exists subject text;
