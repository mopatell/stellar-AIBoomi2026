import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import { ListTodo, ArrowLeft, GitCommit, GitBranch, Bot, Circle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDistanceToNow } from "date-fns";

async function getTaskDetails(id: string) {
  const supabase = await createClient();

  const [taskRes, commitsRes] = await Promise.all([
    supabase
      .from("tasks")
      .select("*, agent:agents(id, name, status)")
      .eq("id", id)
      .single(),
    supabase
      .from("commits")
      .select("*, files(*)")
      .eq("task_id", id)
      .order("committed_at", { ascending: false }),
  ]);

  return {
    task: taskRes.data,
    commits: commitsRes.data ?? [],
  };
}

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { task, commits } = await getTaskDetails(id);

  if (!task) {
    notFound();
  }

  const statusStyles = {
    pending: "bg-zinc-700 text-zinc-300",
    in_progress: "bg-blue-500/20 text-blue-400",
    completed: "bg-green-500/20 text-green-400",
    failed: "bg-red-500/20 text-red-400",
  };

  const statusStyle = statusStyles[task.status as keyof typeof statusStyles] ?? statusStyles.pending;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Link
            href="/tasks"
            className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tasks
          </Link>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-purple-500/10 rounded-lg">
              <ListTodo className="w-8 h-8 text-purple-500" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-2xl font-bold text-white">{task.title}</h1>
                <span className={`px-3 py-1 rounded text-sm font-medium ${statusStyle}`}>
                  {task.status.replace("_", " ")}
                </span>
              </div>
              {task.description && (
                <p className="text-zinc-400 mt-2">{task.description}</p>
              )}
              <div className="flex items-center gap-4 mt-3 text-sm text-zinc-500">
                {task.branch && (
                  <span className="flex items-center gap-1">
                    <GitBranch className="w-4 h-4" />
                    {task.branch}
                  </span>
                )}
                {task.repo && <span>{task.repo}</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Assigned Agent */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <h2 className="text-sm font-medium text-zinc-400 mb-3">Assigned Agent</h2>
            {task.agent ? (
              <Link
                href={`/agents/${task.agent.id}`}
                className="flex items-center gap-3 p-2 rounded hover:bg-zinc-800 transition-colors"
              >
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Bot className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="font-medium text-white">{task.agent.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Circle
                      className={`w-2 h-2 fill-current ${
                        task.agent.status === "working"
                          ? "text-green-400"
                          : task.agent.status === "paused"
                          ? "text-yellow-400"
                          : "text-zinc-400"
                      }`}
                    />
                    <span className="text-xs text-zinc-500 capitalize">{task.agent.status}</span>
                  </div>
                </div>
              </Link>
            ) : (
              <p className="text-zinc-500 text-sm">No agent assigned</p>
            )}
          </div>

          {/* Stats */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 lg:col-span-2">
            <h2 className="text-sm font-medium text-zinc-400 mb-3">Statistics</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl font-bold text-white">{commits.length}</p>
                <p className="text-xs text-zinc-500">Commits</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-400">
                  +{commits.reduce((sum, c) => sum + (c.additions || 0), 0)}
                </p>
                <p className="text-xs text-zinc-500">Additions</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-400">
                  -{commits.reduce((sum, c) => sum + (c.deletions || 0), 0)}
                </p>
                <p className="text-xs text-zinc-500">Deletions</p>
              </div>
            </div>
          </div>
        </div>

        {/* Commits */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-4">
            <GitCommit className="w-5 h-5 text-orange-400" />
            <h2 className="text-lg font-semibold text-white">Commits</h2>
          </div>

          {commits.length === 0 ? (
            <p className="text-zinc-500 text-sm">No commits linked to this task yet</p>
          ) : (
            <div className="space-y-4">
              {commits.map((commit) => (
                <CommitCard key={commit.id} commit={commit} />
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function CommitCard({
  commit,
}: {
  commit: {
    id: string;
    sha: string;
    message: string | null;
    files_changed: number;
    additions: number;
    deletions: number;
    committed_at: string | null;
    files: Array<{
      id: string;
      filename: string;
      status: string | null;
      additions: number;
      deletions: number;
    }>;
  };
}) {
  return (
    <div className="border border-zinc-800 rounded-lg p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <code className="text-sm bg-zinc-800 text-orange-400 px-2 py-0.5 rounded font-mono">
              {commit.sha.slice(0, 7)}
            </code>
            {commit.committed_at && (
              <span className="text-xs text-zinc-500">
                {formatDistanceToNow(new Date(commit.committed_at), { addSuffix: true })}
              </span>
            )}
          </div>
          <p className="text-white mt-2">{commit.message || "No message"}</p>
        </div>
        <div className="flex items-center gap-3 text-sm shrink-0">
          <span className="text-zinc-400">{commit.files_changed} files</span>
          <span className="text-green-400">+{commit.additions}</span>
          <span className="text-red-400">-{commit.deletions}</span>
        </div>
      </div>

      {commit.files && commit.files.length > 0 && (
        <div className="mt-3 pt-3 border-t border-zinc-800">
          <div className="space-y-1">
            {commit.files.slice(0, 5).map((file) => (
              <div key={file.id} className="flex items-center justify-between text-sm">
                <span className="text-zinc-400 truncate font-mono text-xs">
                  {file.filename}
                </span>
                <div className="flex items-center gap-2 text-xs shrink-0">
                  <span className="text-green-400">+{file.additions}</span>
                  <span className="text-red-400">-{file.deletions}</span>
                </div>
              </div>
            ))}
            {commit.files.length > 5 && (
              <p className="text-xs text-zinc-500">
                +{commit.files.length - 5} more files
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
