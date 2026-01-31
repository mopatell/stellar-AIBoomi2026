import { createClient } from "@/lib/supabase/server";
import { mergeAndDeleteBranch } from "@/lib/github";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch task
  const { data: task, error: taskError } = await supabase
    .from("tasks")
    .select("*, agent:agents(id, name)")
    .eq("id", id)
    .single();

  if (taskError || !task) {
    return NextResponse.json(
      { error: "Task not found" },
      { status: 404 }
    );
  }

  // Validate task has required fields
  if (!task.repo || !task.branch) {
    return NextResponse.json(
      { error: "Task missing repo or branch" },
      { status: 400 }
    );
  }

  // Check if task is completed
  if (task.status !== "completed") {
    return NextResponse.json(
      { error: "Only completed tasks can be merged" },
      { status: 400 }
    );
  }

  // Perform merge
  const result = await mergeAndDeleteBranch(
    task.repo,
    task.branch,
    task.title
  );

  if (!result.success) {
    return NextResponse.json(
      { error: result.error },
      { status: 500 }
    );
  }

  // Update task metadata to mark as merged
  await supabase
    .from("tasks")
    .update({
      metadata: {
        ...(task.metadata || {}),
        merged: true,
        merged_at: new Date().toISOString(),
        merge_sha: result.sha,
      },
    })
    .eq("id", id);

  // Log activity
  const agent = task.agent as { id: string; name: string } | null;
  await supabase.from("activity").insert({
    agent_id: agent?.id || null,
    event_type: "branch_merged",
    title: `Branch "${task.branch}" merged into main`,
    metadata: {
      task_id: task.id,
      task_title: task.title,
      repo: task.repo,
      branch: task.branch,
      merge_sha: result.sha,
    },
  });

  return NextResponse.json({
    success: true,
    message: result.message,
    sha: result.sha,
  });
}
