import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import { ListTodo, GitBranch } from "lucide-react";

async function getTasks() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("tasks")
    .select("*, agent:agents(name)")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export default async function TasksPage() {
  const tasks = await getTasks();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Tasks</h1>
            <p className="text-zinc-400 text-sm mt-1">
              Track coding tasks assigned to agents
            </p>
          </div>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors">
            Create Task
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8 text-center">
            <ListTodo className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400">No tasks created yet</p>
          </div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg divide-y divide-zinc-800">
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function TaskRow({ task }: { task: { id: string; title: string; description: string | null; status: string; branch: string | null; agent: { name: string } | null } }) {
  const statusStyles = {
    pending: "bg-zinc-700 text-zinc-300",
    in_progress: "bg-blue-500/20 text-blue-400",
    completed: "bg-green-500/20 text-green-400",
    failed: "bg-red-500/20 text-red-400",
  };

  const statusStyle = statusStyles[task.status as keyof typeof statusStyles] ?? statusStyles.pending;

  return (
    <div className="p-4 hover:bg-zinc-800/50 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-white truncate">{task.title}</h3>
          {task.description && (
            <p className="text-zinc-500 text-sm mt-1 truncate">{task.description}</p>
          )}
          <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
            {task.agent && <span>Agent: {task.agent.name}</span>}
            {task.branch && (
              <span className="flex items-center gap-1">
                <GitBranch className="w-3 h-3" />
                {task.branch}
              </span>
            )}
          </div>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-medium ${statusStyle}`}>
          {task.status.replace("_", " ")}
        </span>
      </div>
    </div>
  );
}
