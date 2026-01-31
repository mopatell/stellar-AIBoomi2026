import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tasks")
    .select("*, agent:agents(id, name)")
    .eq("id", id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const body = await request.json();
  const { title, description, status, agent_id, branch, repo } = body;

  // Get current task for comparison
  const { data: currentTask } = await supabase
    .from("tasks")
    .select("*, agent:agents(name)")
    .eq("id", id)
    .single();

  const updates: Record<string, unknown> = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;
  if (agent_id !== undefined) updates.agent_id = agent_id;
  if (branch !== undefined) updates.branch = branch;
  if (repo !== undefined) updates.repo = repo;

  // Set completed_at timestamp when marking as completed
  if (status === "completed" && currentTask?.status !== "completed") {
    updates.completed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", id)
    .select("*, agent:agents(id, name)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Log status change
  if (status !== undefined && status !== currentTask?.status) {
    const eventType = status === "completed" ? "task_completed" : status === "failed" ? "task_failed" : "task_assigned";

    await supabase.from("activity").insert({
      agent_id: data.agent_id,
      event_type: eventType,
      title: `Task "${data.title}" ${status === "completed" ? "completed" : status === "failed" ? "failed" : `status changed to ${status}`}`,
      metadata: { task_id: id, status },
    });
  }

  return NextResponse.json(data);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: task } = await supabase
    .from("tasks")
    .select("title")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, deleted: task?.title });
}
