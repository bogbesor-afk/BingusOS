"use server";

import { createClient } from "@/lib/supabase/server";
import { openai, CHAT_MODEL } from "@/lib/openai";
import { revalidatePath } from "next/cache";

export type CaptureResult = {
  type: "note" | "task";
  projectName: string | null;
};

export async function quickCapture(formData: FormData): Promise<CaptureResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const text = (formData.get("text") as string)?.trim();
  if (!text) throw new Error("Nothing to save");

  const { data: projects } = await supabase
    .from("projects")
    .select("id, name, description")
    .order("name");

  const projectList = projects ?? [];
  const projectIds = projectList.map((p) => p.id);

  const projectSummary =
    projectList.length > 0
      ? projectList
          .map(
            (p) =>
              `- ${p.id}: "${p.name}"${p.description ? ` - ${p.description}` : ""}`
          )
          .join("\n")
      : "(no projects yet - leave project_id null)";

  const instructions =
    "You are a fast note/task classifier for BingusOS, a personal workspace app. Given a short piece of text the user just jotted down, decide whether it is better saved as a NOTE (information to remember) or a TASK (something to do, especially if it mentions a deadline or action verb), and which existing project it belongs to, if any.\n\n" +
    `Existing projects:\n${projectSummary}\n\n` +
    "Always call exactly one tool. If it doesn't clearly belong to a listed project, use null for project_id.";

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
          project_id: {
            type: ["string", "null"],
            enum: [...projectIds, null],
            description: "The id of the matching project, or null if unfiled",
          },
        },
        required: ["title", "content", "project_id"],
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
        properties: {
          title: { type: "string", description: "The task title" },
          due_date: {
            type: ["string", "null"],
            description: "Due date in YYYY-MM-DD format, or null if not mentioned",
          },
          project_id: {
            type: ["string", "null"],
            enum: [...projectIds, null],
            description: "The id of the matching project, or null if unfiled",
          },
        },
        required: ["title", "due_date", "project_id"],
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
  const projectId = args.project_id ?? null;
  const projectName = projectId
    ? (projectList.find((p) => p.id === projectId)?.name ?? null)
    : null;

  if (call.name === "save_as_task") {
    const { error } = await supabase.from("tasks").insert({
      user_id: user.id,
      project_id: projectId,
      title: args.title,
      due_date: args.due_date || null,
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

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/search");
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
    revalidatePath(`/projects/${projectId}/notes`);
    revalidatePath(`/projects/${projectId}/tasks`);
  } else {
    revalidatePath("/inbox");
    revalidatePath("/inbox/notes");
    revalidatePath("/inbox/tasks");
  }

  return { type: call.name === "save_as_task" ? "task" : "note", projectName };
}
