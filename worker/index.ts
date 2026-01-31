import "dotenv/config";
import {
  getPendingTask,
  updateTaskStatus,
  updateAgentStatus,
  logActivity,
} from "./supabase.js";
import { executeTask } from "./executor.js";

const POLL_INTERVAL = parseInt(process.env.POLL_INTERVAL || "5000", 10);

let isProcessing = false;

async function processNextTask(): Promise<void> {
  if (isProcessing) {
    return;
  }

  const task = await getPendingTask();

  if (!task) {
    return;
  }

  isProcessing = true;
  console.log(`\nFound pending task: ${task.title} (${task.id})`);

  try {
    // Mark task as in_progress
    await updateTaskStatus(task.id, "in_progress");

    // Update agent to working
    if (task.agent_id) {
      await updateAgentStatus(task.agent_id, "working");
      await logActivity(
        task.agent_id,
        "agent_updated",
        "Agent started working on task",
        { task_id: task.id, task_title: task.title }
      );
    }

    // Execute the task with Claude Code
    const result = await executeTask(task);

    if (!result.success) {
      // Mark task as failed
      await updateTaskStatus(task.id, "failed");
      await logActivity(
        task.agent_id,
        "task_failed",
        `Task "${task.title}" failed: ${result.error}`,
        { task_id: task.id, error: result.error }
      );

      // Update agent to idle on failure
      if (task.agent_id) {
        await updateAgentStatus(task.agent_id, "idle");
      }

      console.error(`Task failed: ${result.error}`);
    } else {
      // Success - the webhook will handle marking complete when push is received
      console.log(
        `Task execution completed successfully. Waiting for GitHub webhook to confirm push.`
      );
    }
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error(`Error processing task: ${error}`);

    await updateTaskStatus(task.id, "failed");
    await logActivity(
      task.agent_id,
      "task_failed",
      `Task "${task.title}" failed: ${error}`,
      { task_id: task.id, error }
    );

    if (task.agent_id) {
      await updateAgentStatus(task.agent_id, "idle");
    }
  } finally {
    isProcessing = false;
  }
}

async function main(): Promise<void> {
  console.log("=".repeat(60));
  console.log("AI Boomi Worker Started");
  console.log(`Poll interval: ${POLL_INTERVAL}ms`);
  console.log(`Repos base path: ${process.env.REPOS_BASE_PATH || "./repos"}`);
  console.log("=".repeat(60));
  console.log("\nWaiting for pending tasks...\n");

  // Initial check
  await processNextTask();

  // Poll for tasks
  setInterval(async () => {
    if (!isProcessing) {
      await processNextTask();
    }
  }, POLL_INTERVAL);
}

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down worker...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\nShutting down worker...");
  process.exit(0);
});

main().catch((err) => {
  console.error("Worker failed to start:", err);
  process.exit(1);
});
