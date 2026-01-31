import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import crypto from "crypto";

// Patterns that indicate task completion in commit messages
const COMPLETION_PATTERNS = [
  /\btask\s*complete[d]?\b/i,
  /\bcloses?\s*task\b/i,
  /\bcompletes?\s*task\b/i,
  /\bfinish(es|ed)?\s*task\b/i,
  /\bdone\s*with\s*task\b/i,
  /\btask\s*done\b/i,
];

function isCompletionCommit(message: string | null): boolean {
  if (!message) return false;
  return COMPLETION_PATTERNS.some((pattern) => pattern.test(message));
}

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

  // Check if any commit message indicates task completion
  const hasCompletionCommit = commits.some((commit: { message: string | null }) =>
    isCompletionCommit(commit.message)
  );

  // Update task status
  if (task) {
    if (hasCompletionCommit && task.status !== "completed") {
      // Mark task as completed
      await supabase
        .from("tasks")
        .update({ status: "completed", completed_at: new Date().toISOString() })
        .eq("id", task.id);

      await supabase.from("activity").insert({
        agent_id: agent?.id || null,
        event_type: "task_completed",
        title: `Task "${task.title}" completed`,
        metadata: { task_id: task.id },
      });
    } else if (task.status === "pending") {
      // Mark task as in_progress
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
  }

  // Update agent status based on actual task states
  if (agent) {
    // Always check the current state of all tasks for this agent
    const { data: pendingTasks } = await supabase
      .from("tasks")
      .select("id")
      .eq("agent_id", agent.id)
      .in("status", ["pending", "in_progress"]);

    const hasPendingTasks = pendingTasks && pendingTasks.length > 0;

    if (!hasPendingTasks && agent.status === "working") {
      // No pending tasks, set agent to idle
      await supabase
        .from("agents")
        .update({ status: "idle" })
        .eq("id", agent.id);

      await supabase.from("activity").insert({
        agent_id: agent.id,
        event_type: "agent_updated",
        title: `${agent.name} is now idle (all tasks completed)`,
        metadata: { previous_status: "working", new_status: "idle" },
      });
    } else if (hasPendingTasks && agent.status !== "working") {
      // Has pending tasks, set agent to working
      await supabase
        .from("agents")
        .update({ status: "working" })
        .eq("id", agent.id);

      await supabase.from("activity").insert({
        agent_id: agent.id,
        event_type: "agent_updated",
        title: `${agent.name} is now working`,
        metadata: { previous_status: agent.status, new_status: "working" },
      });
    }
  }

  return NextResponse.json({
    success: true,
    processed: results.length,
    commits: results,
    task_completed: hasCompletionCommit,
  });
}

// Handle GitHub webhook ping
export async function GET() {
  return NextResponse.json({
    status: "ok",
    message: "GitHub webhook endpoint ready"
  });
}
