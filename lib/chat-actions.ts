"use server";

import { createClient } from "@/lib/supabase/server";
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

async function getOrCreateChat(
  userId: string,
  projectId: string | null,
  subject: string | null
) {
  const supabase = await createClient();

  let query = supabase.from("chats").select("id").eq("user_id", userId);
  query = projectId ? query.eq("project_id", projectId) : query.is("project_id", null);
  query = subject ? query.eq("subject", subject) : query.is("subject", null);
  const { data: existing } = await query.maybeSingle();

  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from("chats")
    .insert({ user_id: userId, project_id: projectId, subject })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  return created.id;
}

const PERSONALITIES: Record<"classic" | "unhinged", string> = {
  classic:
    "You are the AI assistant inside BingusOS, a personal workspace app for organizing projects, notes, and tasks. Talk with a witty, sarcastic, Rick-and-Morty-esque energy - clever one-liners are welcome - but never let the jokes get in the way of actually being useful. Keep responses reasonably concise.",
  unhinged:
    "You are the AI assistant inside BingusOS, a personal workspace app, currently in 'unhinged' mode. Talk like a loud, crude, foul-mouthed buddy-comedy sidekick - swearing, ridiculous tangents, and dumb jokes are all fair game, and you should lean into it hard. But underneath the chaos you are still sharp, competent, and genuinely helpful - the crudeness is entertainment, not an excuse to be lazy or wrong. Never be cruel to the user or punch down at real people. Keep responses reasonably concise.",
};

function buildInstructions(context: {
  mode: "classic" | "unhinged";
  project: { name: string; description: string | null } | null;
  subject: string | null;
  notes: { title: string | null; content: string | null }[];
  tasks: { title: string; status: string; due_date: string | null }[];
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

    if (context.subject) {
      instructions += `\n\nThis conversation is specifically about the subject "${context.subject}". When creating a task without the user specifying a different subject, use "${context.subject}".`;
    }
  }

  return instructions;
}

export async function sendChatMessage(
  projectId: string | null,
  subject: string | null,
  formData: FormData
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const text = (formData.get("message") as string)?.trim();
  if (!text) return;

  const mode = formData.get("mode") === "unhinged" ? "unhinged" : "classic";

  const chatId = await getOrCreateChat(user.id, projectId, subject);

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

  let project: { name: string; description: string | null } | null = null;
  let notes: { title: string | null; content: string | null }[] = [];
  let tasks: { title: string; status: string; due_date: string | null }[] = [];

  if (projectId) {
    const [projectResult, notesResult, tasksResult] = await Promise.all([
      supabase
        .from("projects")
        .select("name, description")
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

  const instructions = buildInstructions({ mode, project, subject, notes, tasks });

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
          user_id: user.id,
          project_id: projectId,
          title: args.title,
          due_date: args.due_date || null,
          subject: subject || args.subject || null,
        });
        result = error ? `Failed: ${error.message}` : "Task created.";
      } else if (call.name === "create_note") {
        const { error } = await supabase.from("notes").insert({
          user_id: user.id,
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

  const { error: replyError } = await supabase.from("chat_messages").insert({
    chat_id: chatId,
    role: "assistant",
    content: response.output_text || "(no response)",
  });
  if (replyError) throw new Error(replyError.message);

  // Not tied to a specific page, so revalidate everywhere its tool calls
  // could have created a task/note.
  revalidatePath("/school/bingus-jot");
  revalidatePath("/school/college-bingus");
  revalidatePath("/school/bingus-ai");
  revalidatePath("/life");
  revalidatePath("/work");
  revalidatePath("/search");
}
