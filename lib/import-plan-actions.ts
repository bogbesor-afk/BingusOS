"use server";

import { createClient } from "@/lib/supabase/server";
import { openai, CHAT_MODEL } from "@/lib/openai";
import { getOrCreateCategoryProject } from "@/lib/categories";
import { revalidatePath } from "next/cache";
import { extractText } from "unpdf";

const MAX_CHARS = 15000;
const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15MB

async function extractFromPdf(file: File): Promise<string> {
  if (file.size > MAX_PDF_BYTES) {
    throw new Error("That PDF is too large (15MB max).");
  }
  const data = new Uint8Array(await file.arrayBuffer());
  const { text } = await extractText(data, { mergePages: true });
  return text;
}

async function extractFromUrl(url: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Couldn't reach that link.");
  }
  if (!response.ok) {
    throw new Error(`Couldn't reach that link (${response.status}).`);
  }
  const html = await response.text();
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export type ImportPlanResult = { count: number };

// School only: reads a syllabus/plan from a link or PDF and turns it into
// dated tasks on the School calendar, using the same date-inference
// approach (today as anchor) as every other AI scheduling path in the app.
export async function importPlan(formData: FormData): Promise<ImportPlanResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const url = (formData.get("url") as string)?.trim();
  const file = formData.get("file") as File | null;

  let text: string;
  if (file && file.size > 0) {
    text = await extractFromPdf(file);
  } else if (url) {
    text = await extractFromUrl(url);
  } else {
    throw new Error("Paste a link or choose a PDF first.");
  }

  text = text.trim();
  if (!text) throw new Error("Couldn't find any readable text there.");
  if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS);

  const projectId = await getOrCreateCategoryProject(supabase, user.id, "school");

  const now = new Date();
  const todayISO = now.toISOString().slice(0, 10);
  const todayWeekday = now.toLocaleDateString("en-US", { weekday: "long" });

  const instructions = `You extract a dated schedule of action items from a school document (like a syllabus or course plan) so it can be added to a calendar. Today is ${todayWeekday}, ${todayISO}. For each distinct item, give a short title, a school subject if identifiable (e.g. Math, English, Science - or null if unclear), and a due_date in YYYY-MM-DD format. Compute due_date using today as the anchor: if the text gives an explicit date, use it; if it gives a week number or relative timeframe (e.g. "Week 3", "two weeks in"), count forward from today; if you truly cannot infer any date for an item, use today's date rather than skipping it. Only extract genuine action items or deadlines (readings, assignments, exams, project due dates) - skip pure background or policy text. Call the tool once with the full list of items you find.`;

  const response = await openai.responses.create({
    model: CHAT_MODEL,
    instructions,
    input: [{ role: "user", content: text }],
    tools: [
      {
        type: "function" as const,
        name: "import_schedule",
        description: "Save the extracted schedule as tasks.",
        parameters: {
          type: "object",
          properties: {
            items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string", description: "A short title for the item" },
                  due_date: { type: "string", description: "Due date in YYYY-MM-DD format" },
                  subject: {
                    type: ["string", "null"],
                    description: "The school subject, or null if unclear",
                  },
                },
                required: ["title", "due_date", "subject"],
                additionalProperties: false,
              },
            },
          },
          required: ["items"],
          additionalProperties: false,
        },
        strict: true,
      },
    ],
    tool_choice: "required",
  });

  const call = response.output.find((item) => item.type === "function_call");
  if (!call || call.type !== "function_call") {
    throw new Error("Couldn't find a schedule in that - try a different link or file.");
  }

  const { items } = JSON.parse(call.arguments) as {
    items: { title: string; due_date: string; subject: string | null }[];
  };

  if (!items || items.length === 0) {
    throw new Error("Couldn't find any dated items in that document.");
  }

  const rows = items.map((item) => ({
    user_id: user.id,
    project_id: projectId,
    title: item.title,
    due_date: item.due_date || todayISO,
    subject: item.subject || null,
  }));

  const { error } = await supabase.from("tasks").insert(rows);
  if (error) throw new Error(error.message);

  revalidatePath("/school/bingus-jot");
  revalidatePath("/school/college-bingus");

  return { count: rows.length };
}
