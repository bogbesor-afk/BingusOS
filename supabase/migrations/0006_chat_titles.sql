-- BingusOS: AI-generated titles for BingusAI's chat history sidebar.
-- Run this once in the Supabase SQL Editor.

alter table chats add column if not exists title text;
