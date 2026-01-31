const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_API_BASE = "https://api.github.com";

interface MergeResult {
  success: boolean;
  sha?: string;
  message?: string;
  error?: string;
}

// Merge a branch into main
export async function mergeBranch(
  repo: string,
  branch: string,
  commitMessage: string
): Promise<MergeResult> {
  if (!GITHUB_TOKEN) {
    return { success: false, error: "GITHUB_TOKEN not configured" };
  }

  try {
    const response = await fetch(`${GITHUB_API_BASE}/repos/${repo}/merges`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        base: "main",
        head: branch,
        commit_message: commitMessage,
      }),
    });

    if (response.status === 201) {
      const data = await response.json();
      return { success: true, sha: data.sha, message: "Merge successful" };
    }

    if (response.status === 204) {
      return { success: true, message: "Already up to date" };
    }

    if (response.status === 409) {
      return { success: false, error: "Merge conflict - manual resolution required" };
    }

    if (response.status === 404) {
      return { success: false, error: "Repository or branch not found" };
    }

    const error = await response.json();
    return { success: false, error: error.message || `HTTP ${response.status}` };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    return { success: false, error };
  }
}

// Delete a branch
export async function deleteBranch(
  repo: string,
  branch: string
): Promise<{ success: boolean; error?: string }> {
  if (!GITHUB_TOKEN) {
    return { success: false, error: "GITHUB_TOKEN not configured" };
  }

  // URL-encode the branch name for refs path
  const refPath = `heads/${branch}`;

  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${repo}/git/refs/${encodeURIComponent(refPath).replace(/%2F/g, "/")}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      }
    );

    if (response.status === 204) {
      return { success: true };
    }

    if (response.status === 404) {
      // Branch already deleted or doesn't exist
      return { success: true };
    }

    if (response.status === 422) {
      return { success: false, error: "Cannot delete protected branch" };
    }

    const error = await response.json();
    return { success: false, error: error.message || `HTTP ${response.status}` };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    return { success: false, error };
  }
}

// Merge branch and delete it
export async function mergeAndDeleteBranch(
  repo: string,
  branch: string,
  taskTitle: string
): Promise<MergeResult> {
  const commitMessage = `Merge ${branch} - Task: ${taskTitle}`;

  // First merge
  const mergeResult = await mergeBranch(repo, branch, commitMessage);

  if (!mergeResult.success) {
    return mergeResult;
  }

  // Then delete branch
  const deleteResult = await deleteBranch(repo, branch);

  if (!deleteResult.success) {
    return {
      success: true,
      sha: mergeResult.sha,
      message: `Merged but failed to delete branch: ${deleteResult.error}`,
    };
  }

  return {
    success: true,
    sha: mergeResult.sha,
    message: "Branch merged and deleted",
  };
}
