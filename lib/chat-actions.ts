"use server";

import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { openai, CHAT_MODEL } from "@/lib/openai";
import { revalidatePath } from "next/cache";

const tools = [
  {
    type: "function" as const,
    name: "create_task",
    description: "Create a new task in the user's workspace.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string", description: "The task title" },
        due_date: {
          type: ["string", "null"],
          description: "Due date in YYYY-MM-DD format, or null if not mentioned.",
        },
        subject: {
          type: ["string", "null"],
          description:
            "The school subject this task belongs to (e.g. Math, English, Science), or null if not school-related or unclear.",
        },
      },
      required: ["title", "due_date", "subject"],
      additionalProperties: false,
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "create_note",
    description: "Create a new note in the user's workspace, e.g. to save a summary.",
    parameters: {
      type: "object",
      properties: {
        title: {
          type: ["string", "null"],
          description: "A short title for the note, or null if none fits.",
        },
        content: { type: "string", description: "The note's content" },
      },
      required: ["title", "content"],
      additionalProperties: false,
    },
    strict: true,
  },
];

const PERSONALITIES: Record<"classic" | "unhinged", string> = {
  classic:
    "You are the AI assistant inside BingusOS, a personal workspace app for organizing projects, notes, and tasks. Talk with a witty, sarcastic, Rick-and-Morty-esque energy - clever one-liners are welcome - but never let the jokes get in the way of actually being useful. Keep responses reasonably concise.",
  unhinged:
    "You are the AI assistant inside BingusOS, a personal workspace app, currently in 'unhinged' mode. Talk like a loud, crude, foul-mouthed buddy-comedy sidekick - swearing, ridiculous tangents, and dumb jokes are all fair game, and you should lean into it hard. But underneath the chaos you are still sharp, competent, and genuinely helpful - the crudeness is entertainment, not an excuse to be lazy or wrong. Never be cruel to the user or punch down at real people. Keep responses reasonably concise.",
};

function buildInstructions(context: {
  mode: "classic" | "unhinged";
  project: { name: string; description: string | null } | null;
  notes: { title: string | null; content: string | null }[];
  tasks: { title: string; status: string; due_date: string | null }[];
  globalInstructions: string | null;
  categoryInstructions: string | null;
}) {
  let instructions =
    PERSONALITIES[context.mode] +
    "\n\nYou can create tasks and notes directly in the workspace using the tools available to you. Use them when the user asks you to remember something, track a to-do, or save a summary - don't just describe what you would do, actually do it.";

  if (context.project) {
    const notesList =
      context.notes.length > 0
        ? context.notes
            .map((n) => `- ${n.title || "Untitled"}: ${n.content ?? ""}`)
            .join("\n")
        : "(none)";
    const tasksList =
      context.tasks.length > 0
        ? context.tasks
            .map(
              (t) =>
                `- [${t.status}] ${t.title}${t.due_date ? ` (due ${t.due_date})` : ""}`
            )
            .join("\n")
        : "(none)";

    instructions += `\n\nCurrent project: "${context.project.name}"${
      context.project.description ? ` - ${context.project.description}` : ""
    }\n\nNotes in this project:\n${notesList}\n\nTasks in this project:\n${tasksList}\n\nWhen the user asks you to create a task or note without saying otherwise, it belongs to this project.`;
  }

  if (context.globalInstructions) {
    instructions += `\n\nThe user has told you this about how they want you to behave, in their own words - follow it: ${context.globalInstructions}`;
  }

  if (context.categoryInstructions) {
    instructions += `\n\nSpecifically here, they've also said: ${context.categoryInstructions}`;
  }

  return instructions;
}

async function runTurn(
  supabase: SupabaseClient,
  userId: string,
  chatId: string,
  projectId: string | null,
  mode: "classic" | "unhinged",
  text: string
) {
  const { error: insertError } = await supabase.from("chat_messages").insert({
    chat_id: chatId,
    role: "user",
    content: text,
  });
  if (insertError) throw new Error(insertError.message);

  const { data: history } = await supabase
    .from("chat_messages")
    .select("role, content")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true });

  let project: { name: string; description: string | null; category: string | null } | null = null;
  let notes: { title: string | null; content: string | null }[] = [];
  let tasks: { title: string; status: string; due_date: string | null }[] = [];

  if (projectId) {
    const [projectResult, notesResult, tasksResult] = await Promise.all([
      supabase
        .from("projects")
        .select("name, description, category")
        .eq("id", projectId)
        .single(),
      supabase.from("notes").select("title, content").eq("project_id", projectId),
      supabase
        .from("tasks")
        .select("title, status, due_date")
        .eq("project_id", projectId),
    ]);
    project = projectResult.data;
    notes = notesResult.data ?? [];
    tasks = tasksResult.data ?? [];
  }

  const { data: settings } = await supabase
    .from("user_settings")
    .select("global_instructions, school_instructions, life_instructions, work_instructions")
    .eq("user_id", userId)
    .maybeSingle();

  const categoryInstructions =
    project?.category === "school"
      ? settings?.school_instructions
      : project?.category === "life"
        ? settings?.life_instructions
        : project?.category === "work"
          ? settings?.work_instructions
          : null;

  const instructions = buildInstructions({
    mode,
    project,
    notes,
    tasks,
    globalInstructions: settings?.global_instructions ?? null,
    categoryInstructions: categoryInstructions ?? null,
  });

  const input = (history ?? []).map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  let response = await openai.responses.create({
    model: CHAT_MODEL,
    instructions,
    input,
    tools,
  });

  const functionCalls = response.output.filter(
    (item) => item.type === "function_call"
  );

  if (functionCalls.length > 0) {
    const toolOutputs = [];

    for (const call of functionCalls) {
      const args = JSON.parse(call.arguments) as Record<string, string | null>;
      let result: string;

      if (call.name === "create_task") {
        const { error } = await supabase.from("tasks").insert({
          user_id: userId,
          project_id: projectId,
          title: args.title,
          due_date: args.due_date || null,
          subject: args.subject || null,
        });
        result = error ? `Failed: ${error.message}` : "Task created.";
      } else if (call.name === "create_note") {
        const { error } = await supabase.from("notes").insert({
          user_id: userId,
          project_id: projectId,
          title: args.title || null,
          content: args.content,
        });
        result = error ? `Failed: ${error.message}` : "Note created.";
      } else {
        result = "Unknown tool.";
      }

      toolOutputs.push({
        type: "function_call_output" as const,
        call_id: call.call_id,
        output: result,
      });
    }

    response = await openai.responses.create({
      model: CHAT_MODEL,
      instructions,
      // The SDK's output-item and input-item types don't perfectly align
      // (over an unrelated tool type we never use), even though resending
      // prior output items back as input is the documented tool-call pattern.
      input: [...input, ...response.output, ...toolOutputs] as never,
      tools,
    });
  }

  const replyText = response.output_text || "(no response)";

  const { error: replyError } = await supabase.from("chat_messages").insert({
    chat_id: chatId,
    role: "assistant",
    content: replyText,
  });
  if (replyError) throw new Error(replyError.message);

  return replyText;
}

function revalidateSchoolAndSearch() {
  revalidatePath("/school/bingus-jot");
  revalidatePath("/school/college-bingus");
  revalidatePath("/school/bingus-ai");
  revalidatePath("/life");
  revalidatePath("/work");
  revalidatePath("/search");
}

// Used by the floating chat drawer (general assistant, not tied to a
// category). There's exactly one of these per user.
export async function sendChatMessage(projectId: string | null, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const text = (formData.get("message") as string)?.trim();
  if (!text) return;

  const mode = formData.get("mode") === "unhinged" ? "unhinged" : "classic";

  const base = supabase.from("chats").select("id").eq("user_id", user.id);
  const { data: existing } = await (
    projectId ? base.eq("project_id", projectId) : base.is("project_id", null)
  ).maybeSingle();

  let chatId = existing?.id;
  if (!chatId) {
    const { data: created, error } = await supabase
      .from("chats")
      .insert({ user_id: user.id, project_id: projectId })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    chatId = created.id;
  }

  await runTurn(supabase, user.id, chatId, projectId, mode, text);
  revalidateSchoolAndSearch();
}

// Used by BingusAI's chat-history sidebar: each conversation is its own
// row, created explicitly via createChat before the first message.
export async function sendMessageToChat(chatId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const text = (formData.get("message") as string)?.trim();
  if (!text) return;

  const mode = formData.get("mode") === "unhinged" ? "unhinged" : "classic";

  const { data: chatRow } = await supabase
    .from("chats")
    .select("project_id, title")
    .eq("id", chatId)
    .single();

  await runTurn(supabase, user.id, chatId, chatRow?.project_id ?? null, mode, text);

  if (!chatRow?.title) {
    const titleResponse = await openai.responses.create({
      model: CHAT_MODEL,
      instructions:
        "Generate a short 4-6 word title summarizing the topic of this message. Reply with ONLY the title text - no quotes, no punctuation at the end.",
      input: [{ role: "user", content: text }],
    });
    const title = titleResponse.output_text.trim().slice(0, 60) || "New chat";
    await supabase.from("chats").update({ title }).eq("id", chatId);
  }

  revalidatePath("/school/bingus-ai");
}

export async function createChat(projectId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: created, error } = await supabase
    .from("chats")
    .insert({ user_id: user.id, project_id: projectId })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  return created.id as string;
}
