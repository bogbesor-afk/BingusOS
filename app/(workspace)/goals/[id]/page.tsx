import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import GoalDetailClient from "@/components/goals/GoalDetailClient";

export default async function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: goal }, { data: tasks }] = await Promise.all([
    supabase
      .from("goals")
      .select("id, title, description, target_date, status")
      .eq("id", id)
      .single(),
    supabase
      .from("tasks")
      .select("id, title, status, project_id")
      .eq("goal_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (!goal) notFound();

  return <GoalDetailClient goal={goal} tasks={tasks ?? []} />;
}
