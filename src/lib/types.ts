// Agent types
export type AgentStatus = "idle" | "working" | "paused";
export type AgentType = "claude" | "cursor" | "copilot" | "other";

export interface Agent {
  id: string;
  name: string;
  type: AgentType;
  status: AgentStatus;
  github_username: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// Task types
export type TaskStatus = "pending" | "in_progress" | "completed" | "failed";

export interface Task {
  id: string;
  agent_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  branch: string | null;
  repo: string | null;
  created_at: string;
  completed_at: string | null;
  // Joined data
  agent?: Agent;
}

// Commit types
export interface Commit {
  id: string;
  agent_id: string | null;
  task_id: string | null;
  sha: string;
  message: string | null;
  repo: string;
  branch: string | null;
  files_changed: number;
  additions: number;
  deletions: number;
  committed_at: string | null;
  created_at: string;
  // Joined data
  agent?: Agent;
  task?: Task;
  files?: FileChange[];
}

// File change types
export interface FileChange {
  id: string;
  commit_id: string;
  filename: string;
  status: "added" | "modified" | "removed" | null;
  additions: number;
  deletions: number;
}

// Activity types
export type ActivityEventType =
  | "agent_created"
  | "agent_updated"
  | "task_created"
  | "task_assigned"
  | "task_completed"
  | "task_failed"
  | "commit";

export interface Activity {
  id: string;
  agent_id: string | null;
  event_type: ActivityEventType;
  title: string;
  metadata: Record<string, unknown>;
  created_at: string;
  // Joined data
  agent?: Agent;
}

// API response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

// GitHub webhook payload types (simplified)
export interface GitHubPushPayload {
  ref: string;
  repository: {
    full_name: string;
    name: string;
  };
  commits: Array<{
    id: string;
    message: string;
    timestamp: string;
    author: {
      name: string;
      username?: string;
    };
    added: string[];
    removed: string[];
    modified: string[];
  }>;
  sender: {
    login: string;
  };
}
