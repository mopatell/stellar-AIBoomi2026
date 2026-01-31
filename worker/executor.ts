import { spawn } from "child_process";
import { join } from "path";
import type { Task } from "./supabase.js";

const REPOS_BASE_PATH = process.env.REPOS_BASE_PATH || "./repos";

function buildPrompt(task: Task): string {
  return `You are working on: ${task.title}

Task Description:
${task.description || "No description provided."}

Repository: ${task.repo}
Branch: ${task.branch}

Instructions:
1. You are already in the repo directory on the correct branch
2. Read relevant files to understand the codebase
3. Implement the task described above
4. Test your changes if possible
5. Commit with message containing "task complete"
6. Push to origin

Begin working on this task now.`;
}

function getRepoPath(repo: string): string {
  // repo format: "owner/repo-name" -> extract repo-name
  const repoName = repo.split("/").pop() || repo;
  return join(REPOS_BASE_PATH, repoName);
}

export interface ExecutionResult {
  success: boolean;
  exitCode: number;
  error?: string;
}

export async function executeTask(task: Task): Promise<ExecutionResult> {
  if (!task.repo || !task.branch) {
    return {
      success: false,
      exitCode: 1,
      error: "Task missing repo or branch",
    };
  }

  const repoPath = getRepoPath(task.repo);
  const prompt = buildPrompt(task);

  console.log(`\n${"=".repeat(60)}`);
  console.log(`Executing task: ${task.title}`);
  console.log(`Repo: ${task.repo}`);
  console.log(`Branch: ${task.branch}`);
  console.log(`Path: ${repoPath}`);
  console.log(`${"=".repeat(60)}\n`);

  // First, ensure we're on main/master and pull latest
  try {
    // Stash any local changes to avoid conflicts
    await runCommand("git", ["stash", "--include-untracked"], repoPath);

    // Fetch all branches
    await runCommand("git", ["fetch", "origin"], repoPath);

    // Try to checkout the branch, create it if it doesn't exist
    const branchExists = await checkBranchExists(task.branch, repoPath);

    if (branchExists) {
      await runCommand("git", ["checkout", task.branch], repoPath);
      await runCommand("git", ["pull", "origin", task.branch], repoPath);
    } else {
      // Create new branch from main/master
      console.log(`Branch ${task.branch} doesn't exist, creating it...`);
      // First checkout main to branch from
      let baseBranch = "main";
      try {
        await runCommand("git", ["checkout", "main"], repoPath);
      } catch {
        baseBranch = "master";
        await runCommand("git", ["checkout", "master"], repoPath);
      }
      await runCommand("git", ["pull", "origin", baseBranch], repoPath);
      await runCommand("git", ["checkout", "-b", task.branch], repoPath);
    }
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error("Git preparation failed:", error);
    return {
      success: false,
      exitCode: 1,
      error: `Git preparation failed: ${error}`,
    };
  }

  // Run Claude Code
  return new Promise((resolve) => {
    const claude = spawn(
      "claude",
      [
        "-p",
        prompt,
        "--allowedTools",
        "Bash,Read,Write,Edit,Glob,Grep",
      ],
      {
        cwd: repoPath,
        stdio: ["inherit", "inherit", "inherit"],
        env: process.env,
      }
    );

    claude.on("error", (err) => {
      console.error("Failed to start Claude Code:", err);
      resolve({
        success: false,
        exitCode: 1,
        error: `Failed to start Claude Code: ${err.message}`,
      });
    });

    claude.on("close", (code) => {
      const exitCode = code ?? 1;
      console.log(`\nClaude Code exited with code: ${exitCode}`);

      if (exitCode === 0) {
        resolve({ success: true, exitCode: 0 });
      } else {
        resolve({
          success: false,
          exitCode,
          error: `Claude Code exited with code ${exitCode}`,
        });
      }
    });
  });
}

function runCommand(
  command: string,
  args: string[],
  cwd: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    console.log(`Running: ${command} ${args.join(" ")}`);

    const proc = spawn(command, args, {
      cwd,
      stdio: ["inherit", "inherit", "inherit"],
      env: process.env, // Pass full environment including PATH
      shell: true, // Use shell to resolve commands
    });

    proc.on("error", reject);

    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with exit code ${code}`));
      }
    });
  });
}

async function checkBranchExists(branch: string, cwd: string): Promise<boolean> {
  return new Promise((resolve) => {
    const proc = spawn("git", ["rev-parse", "--verify", branch], {
      cwd,
      stdio: ["pipe", "pipe", "pipe"],
      env: process.env,
      shell: true,
    });

    proc.on("close", (code) => {
      resolve(code === 0);
    });

    proc.on("error", () => {
      resolve(false);
    });
  });
}
