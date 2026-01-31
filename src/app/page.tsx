import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import { Bot, ListTodo, GitCommit, Activity } from "lucide-react";

async function getStats() {
  const supabase = await createClient();

  const [agents, tasks, commits, activities] = await Promise.all([
    supabase.from("agents").select("*", { count: "exact", head: true }),
    supabase.from("tasks").select("*", { count: "exact", head: true }).eq("status", "in_progress"),
    supabase.from("commits").select("*", { count: "exact", head: true }),
    supabase.from("activity").select("*").order("created_at", { ascending: false }).limit(5),
  ]);

  return {
    totalAgents: agents.count ?? 0,
    activeTasks: tasks.count ?? 0,
    totalCommits: commits.count ?? 0,
    recentActivity: activities.data ?? [],
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Overview of your AI coding agents
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Agents"
            value={stats.totalAgents}
            icon={Bot}
            color="blue"
          />
          <StatCard
            title="Active Tasks"
            value={stats.activeTasks}
            icon={ListTodo}
            color="green"
          />
          <StatCard
            title="Total Commits"
            value={stats.totalCommits}
            icon={GitCommit}
            color="purple"
          />
          <StatCard
            title="Recent Events"
            value={stats.recentActivity.length}
            icon={Activity}
            color="orange"
          />
        </div>

        {/* Recent Activity */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
          {stats.recentActivity.length === 0 ? (
            <p className="text-zinc-500 text-sm">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {stats.recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 text-sm"
                >
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-zinc-300 truncate">{activity.title}</p>
                    <p className="text-zinc-500 text-xs">
                      {new Date(activity.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: "blue" | "green" | "purple" | "orange";
}) {
  const colorClasses = {
    blue: "bg-blue-500/10 text-blue-500",
    green: "bg-green-500/10 text-green-500",
    purple: "bg-purple-500/10 text-purple-500",
    orange: "bg-orange-500/10 text-orange-500",
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-zinc-400 text-sm">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
        </div>
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
