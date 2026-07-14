import { createClient } from "@/lib/supabase/server";
import ProjectsClient from "@/components/projects/ProjectsClient";

export default async function ProjectsPage() {
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("id, name, description, created_at")
    .order("created_at", { ascending: false });

  return <ProjectsClient projects={projects ?? []} />;
}
