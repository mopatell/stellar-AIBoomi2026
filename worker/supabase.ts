import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
  );
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey);

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  branch: string | null;
  repo: string | null;
  agent_id: string | null;
  created_at: string;
}

export interface Agent {
  id: string;
  name: string;
  status: string;
}

export async function getPendingTask(): Promise<Task | null> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("status", "pending")
    .not("agent_id", "is", null)
    .not("repo", "is", null)
    .not("branch", "is", null)
    .order("created_at", { ascending: true })
    .limit(1)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      // No rows returned
      return null;
    }
    console.error("Error fetching pending task:", error);
    return null;
  }

  return data;
}

export async function updateTaskStatus(
  taskId: string,
  status: "in_progress" | "completed" | "failed"
): Promise<void> {
  const updates: Record<string, unknown> = { status };
  if (status === "completed") {
    updates.completed_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", taskId);

  if (error) {
    console.error("Error updating task status:", error);
  }
}

export async function updateAgentStatus(
  agentId: string,
  status: "idle" | "working" | "paused"
): Promise<void> {
  const { error } = await supabase
    .from("agents")
    .update({ status })
    .eq("id", agentId);

  if (error) {
    console.error("Error updating agent status:", error);
  }
}

export async function logActivity(
  agentId: string | null,
  eventType: string,
  title: string,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  const { error } = await supabase.from("activity").insert({
    agent_id: agentId,
    event_type: eventType,
    title,
    metadata,
  });

  if (error) {
    console.error("Error logging activity:", error);
  }
}
