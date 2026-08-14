"use server";

import { createClient } from "@/lib/supabase/server";
import { openai, CHAT_MODEL } from "@/lib/openai";
import { CATEGORY_HOME_PATHS, getOrCreateCategoryProject, type Category } from "@/lib/categories";
import { revalidatePath } from "next/cache";

export type JotResult = {
  type: "note" | "task";
  title: string;
  date: string;
};

export async function categoryCapture(
  category: Category,
  formData: FormData
): Promise<JotResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const text = (formData.get("text") as string)?.trim();
  if (!text) throw new Error("Nothing to save");

  const projectId = await getOrCreateCategoryProject(supabase, user.id, category);
  const isSchool = category === "school";

  const now = new Date();
  const todayISO = now.toISOString().slice(0, 10);
  const todayWeekday = now.toLocaleDateString("en-US", { weekday: "long" });

  const instructions =
    "You are a fast note/task classifier for BingusOS. Given a short piece of text the user just jotted down, decide whether it is better saved as a NOTE (information to remember) or a TASK (something to do, especially if it mentions a deadline or action verb). Always call exactly one tool." +
    (isSchool
      ? " If it's a task, also identify which school subject it belongs to (e.g. Math, English, Science, History), or null if unclear."
      : "") +
    ` Today is ${todayWeekday}, ${todayISO}. Rules for due_date on a task: if the text names a specific date, use it. If it names a weekday (e.g. "Monday") without a specific date, always use the SOONEST occurrence of that weekday on or after today (if today itself is that weekday, use today - never a past date). If the text mentions no day or date at all, always use today's date, ${todayISO}. due_date should almost never be null - only leave it null if you truly cannot infer a reasonable date.`;

  const taskProperties: Record<string, unknown> = {
    title: { type: "string", description: "The task title" },
    due_date: {
      type: ["string", "null"],
      description: "Due date in YYYY-MM-DD format, or null if not mentioned",
    },
  };
  const taskRequired = ["title", "due_date"];
  if (isSchool) {
    taskProperties.subject = {
      type: ["string", "null"],
      description: "The school subject (e.g. Math, English, Science), or null if unclear",
    };
    taskRequired.push("subject");
  }

  const tools = [
    {
      type: "function" as const,
      name: "save_as_note",
      description: "Save the text as a note.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "A short title for the note" },
          content: { type: "string", description: "The note content" },
        },
        required: ["title", "content"],
        additionalProperties: false,
      },
      strict: true,
    },
    {
      type: "function" as const,
      name: "save_as_task",
      description: "Save the text as a task/to-do.",
      parameters: {
        type: "object",
        properties: taskProperties,
        required: taskRequired,
        additionalProperties: false,
      },
      strict: true,
    },
  ];

  const response = await openai.responses.create({
    model: CHAT_MODEL,
    instructions,
    input: [{ role: "user", content: text }],
    tools,
    tool_choice: "required",
  });

  const call = response.output.find((item) => item.type === "function_call");
  if (!call || call.type !== "function_call") {
    throw new Error("Couldn't figure out how to save that - try rephrasing.");
  }

  const args = JSON.parse(call.arguments) as Record<string, string | null>;

  if (call.name === "save_as_task") {
    const { error } = await supabase.from("tasks").insert({
      user_id: user.id,
      project_id: projectId,
      title: args.title,
      due_date: args.due_date || todayISO,
      subject: isSchool ? args.subject || null : null,
    });
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("notes").insert({
      user_id: user.id,
      project_id: projectId,
      title: args.title || null,
      content: args.content,
    });
    if (error) throw new Error(error.message);
  }

  if (isSchool) {
    revalidatePath("/school/bingus-jot");
    revalidatePath("/school/college-bingus");
  } else {
    revalidatePath(`/${category}`);
    CATEGORY_HOME_PATHS[category].forEach((p) => revalidatePath(p));
  }
  revalidatePath("/search");

  return {
    type: call.name === "save_as_task" ? "task" : "note",
    title: args.title ?? text,
    date: call.name === "save_as_task" ? args.due_date || todayISO : todayISO,
  };
}
