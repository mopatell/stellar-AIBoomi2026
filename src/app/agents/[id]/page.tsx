import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import { Bot, ArrowLeft, GitCommit, ListTodo, Circle, GitBranch } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDistanceToNow } from "date-fns";

async function getAgentDetails(id: string) {
  const supabase = await createClient();

  const [agentRes, tasksRes, commitsRes] = await Promise.all([
    supabase.from("agents").select("*").eq("id", id).single(),
    supabase
      .from("tasks")
      .select("*")
      .eq("agent_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("commits")
      .select("*")
      .eq("agent_id", id)
      .order("committed_at", { ascending: false })
      .limit(10),
  ]);

  return {
    agent: agentRes.data,
    tasks: tasksRes.data ?? [],
    commits: commitsRes.data ?? [],
  };
}

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { agent, tasks, commits } = await getAgentDetails(id);

  if (!agent) {
    notFound();
  }

  const statusColors = {
    idle: "text-zinc-400 bg-zinc-400",
    working: "text-green-400 bg-green-400",
    paused: "text-yellow-400 bg-yellow-400",
  };

  const statusColor = statusColors[agent.status as keyof typeof statusColors] ?? statusColors.idle;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Link
            href="/agents"
            className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Agents
          </Link>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-500/10 rounded-lg">
              <Bot className="w-8 h-8 text-blue-500" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white">{agent.name}</h1>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-zinc-400 text-sm">{agent.type}</span>
                <div className="flex items-center gap-1.5">
                  <Circle className={`w-2 h-2 fill-current ${statusColor.split(" ")[0]}`} />
                  <span className={`text-xs capitalize ${statusColor.split(" ")[0]}`}>
                    {agent.status}
                  </span>
                </div>
              </div>
              {agent.github_username && (
                <p className="text-zinc-500 text-sm mt-1">
                  GitHub: @{agent.github_username}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tasks */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-4">
              <ListTodo className="w-5 h-5 text-purple-400" />
              <h2 className="text-lg font-semibold text-white">Assigned Tasks</h2>
              <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
                {tasks.length}
              </span>
            </div>

            {tasks.length === 0 ? (
              <p className="text-zinc-500 text-sm">No tasks assigned</p>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <TaskItem key={task.id} task={task} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Commits */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-4">
              <GitCommit className="w-5 h-5 text-orange-400" />
              <h2 className="text-lg font-semibold text-white">Recent Commits</h2>
              <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
                {commits.length}
              </span>
            </div>

            {commits.length === 0 ? (
              <p className="text-zinc-500 text-sm">No commits yet</p>
            ) : (
              <div className="space-y-3">
                {commits.map((commit) => (
                  <CommitItem key={commit.id} commit={commit} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function TaskItem({
  task,
}: {
  task: { id: string; title: string; status: string; branch: string | null };
}) {
  const statusStyles = {
    pending: "bg-zinc-700 text-zinc-300",
    in_progress: "bg-blue-500/20 text-blue-400",
    completed: "bg-green-500/20 text-green-400",
    failed: "bg-red-500/20 text-red-400",
  };

  const statusStyle = statusStyles[task.status as keyof typeof statusStyles] ?? statusStyles.pending;

  return (
    <div className="flex items-start justify-between gap-3 p-2 rounded hover:bg-zinc-800/50">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-zinc-300 truncate">{task.title}</p>
        {task.branch && (
          <div className="flex items-center gap-1 text-xs text-zinc-500 mt-0.5">
            <GitBranch className="w-3 h-3" />
            {task.branch}
          </div>
        )}
      </div>
      <span className={`px-2 py-0.5 rounded text-xs font-medium shrink-0 ${statusStyle}`}>
        {task.status.replace("_", " ")}
      </span>
    </div>
  );
}

function CommitItem({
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
  };
}) {
  return (
    <div className="p-2 rounded hover:bg-zinc-800/50">
      <div className="flex items-start gap-2">
        <code className="text-xs bg-zinc-800 text-orange-400 px-1.5 py-0.5 rounded font-mono">
          {commit.sha.slice(0, 7)}
        </code>
        <p className="text-sm text-zinc-300 flex-1 truncate">
          {commit.message || "No message"}
        </p>
      </div>
      <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
        <span>{commit.files_changed} files</span>
        <span className="text-green-400">+{commit.additions}</span>
        <span className="text-red-400">-{commit.deletions}</span>
        {commit.committed_at && (
          <span>{formatDistanceToNow(new Date(commit.committed_at), { addSuffix: true })}</span>
        )}
      </div>
    </div>
  );
}
