import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import crypto from "crypto";

// Verify GitHub webhook signature
function verifySignature(payload: string, signature: string | null): boolean {
  if (!signature) return false;

  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) {
    console.warn("GITHUB_WEBHOOK_SECRET not set - skipping verification");
    return true; // Allow in development
  }

  const hmac = crypto.createHmac("sha256", secret);
  const digest = "sha256=" + hmac.update(payload).digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  const event = request.headers.get("x-github-event");

  // Verify webhook signature
  if (!verifySignature(payload, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // Only handle push events
  if (event !== "push") {
    return NextResponse.json({ message: `Ignored event: ${event}` });
  }

  const data = JSON.parse(payload);

  // Extract branch name from ref (refs/heads/feature/xyz -> feature/xyz)
  const branch = data.ref?.replace("refs/heads/", "") || null;
  const repo = data.repository?.full_name || null;
  const commits = data.commits || [];

  if (!repo || commits.length === 0) {
    return NextResponse.json({ message: "No commits to process" });
  }

  const supabase = await createClient();

  // Find task by branch and repo
  let task = null;
  let agent = null;

  if (branch) {
    const { data: taskData } = await supabase
      .from("tasks")
      .select("*, agent:agents(*)")
      .eq("branch", branch)
      .eq("repo", repo)
      .single();

    if (taskData) {
      task = taskData;
      agent = taskData.agent;
    }
  }

  // If no task found by branch, try to find agent by commit author
  if (!agent && commits.length > 0) {
    const authorUsername = commits[0].author?.username;
    if (authorUsername) {
      const { data: agentData } = await supabase
        .from("agents")
        .select("*")
        .eq("github_username", authorUsername)
        .single();

      if (agentData) {
        agent = agentData;
      }
    }
  }

  const results = [];

  // Process each commit
  for (const commit of commits) {
    const filesAdded = commit.added || [];
    const filesModified = commit.modified || [];
    const filesRemoved = commit.removed || [];
    const allFiles = [
      ...filesAdded.map((f: string) => ({ filename: f, status: "added" })),
      ...filesModified.map((f: string) => ({ filename: f, status: "modified" })),
      ...filesRemoved.map((f: string) => ({ filename: f, status: "removed" })),
    ];

    // Insert commit
    const { data: commitData, error: commitError } = await supabase
      .from("commits")
      .insert({
        sha: commit.id,
        message: commit.message,
        repo,
        branch,
        agent_id: agent?.id || null,
        task_id: task?.id || null,
        files_changed: allFiles.length,
        additions: 0, // GitHub push event doesn't include line counts
        deletions: 0,
        committed_at: commit.timestamp,
      })
      .select()
      .single();

    if (commitError) {
      // Skip duplicate commits (unique constraint on sha)
      if (commitError.code === "23505") {
        continue;
      }
      console.error("Error inserting commit:", commitError);
      continue;
    }

    // Insert file changes
    if (allFiles.length > 0 && commitData) {
      const fileRecords = allFiles.map((file) => ({
        commit_id: commitData.id,
        filename: file.filename,
        status: file.status,
        additions: 0,
        deletions: 0,
      }));

      await supabase.from("files").insert(fileRecords);
    }

    // Log activity
    if (commitData) {
      await supabase.from("activity").insert({
        agent_id: agent?.id || null,
        event_type: "commit",
        title: `Commit: ${commit.message?.split("\n")[0] || commit.id.slice(0, 7)}`,
        metadata: {
          sha: commit.id,
          files_changed: allFiles.length,
          task_id: task?.id || null,
          branch,
          repo,
        },
      });
    }

    results.push({
      sha: commit.id,
      linked_task: task?.id || null,
      linked_agent: agent?.id || null,
    });
  }

  // Update task status to in_progress if it was pending
  if (task && task.status === "pending") {
    await supabase
      .from("tasks")
      .update({ status: "in_progress" })
      .eq("id", task.id);

    await supabase.from("activity").insert({
      agent_id: agent?.id || null,
      event_type: "task_assigned",
      title: `Task "${task.title}" started (first commit received)`,
      metadata: { task_id: task.id },
    });
  }

  return NextResponse.json({
    success: true,
    processed: results.length,
    commits: results,
  });
}

// Handle GitHub webhook ping
export async function GET() {
  return NextResponse.json({
    status: "ok",
    message: "GitHub webhook endpoint ready"
  });
}
