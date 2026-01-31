import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import { ListTodo } from "lucide-react";
import { TaskRow } from "@/components/task-row";
import { TasksHeader } from "@/components/tasks-header";

async function getTasks() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("tasks")
    .select("*, agent:agents(id, name)")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export default async function TasksPage() {
  const tasks = await getTasks();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <TasksHeader />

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
