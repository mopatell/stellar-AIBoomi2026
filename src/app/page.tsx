import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import {
  Bot,
  ListTodo,
  GitCommit,
  Activity,
  Plus,
  CheckCircle,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

async function getStats() {
  const supabase = await createClient();

  const [agents, tasks, commits, activities] = await Promise.all([
    supabase.from("agents").select("*", { count: "exact", head: true }),
    supabase
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .eq("status", "in_progress"),
    supabase.from("commits").select("*", { count: "exact", head: true }),
    supabase
      .from("activity")
      .select("*, agent:agents(id, name)")
      .order("created_at", { ascending: false })
      .limit(5),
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
            href="/agents"
          />
          <StatCard
            title="Active Tasks"
            value={stats.activeTasks}
            icon={ListTodo}
            color="green"
            href="/tasks"
          />
          <StatCard
            title="Total Commits"
            value={stats.totalCommits}
            icon={GitCommit}
            color="purple"
            href="/activity?type=commit"
          />
          <StatCard
            title="Recent Events"
            value={stats.recentActivity.length}
            icon={Activity}
            color="orange"
            href="/activity"
          />
        </div>

        {/* Recent Activity */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
            <Link
              href="/activity"
              className="text-sm text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {stats.recentActivity.length === 0 ? (
            <p className="text-zinc-500 text-sm">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {stats.recentActivity.map((activity) => (
                <ActivityRow key={activity.id} activity={activity} />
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
  href,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: "blue" | "green" | "purple" | "orange";
  href: string;
}) {
  const colorClasses = {
    blue: "bg-blue-500/10 text-blue-500",
    green: "bg-green-500/10 text-green-500",
    purple: "bg-purple-500/10 text-purple-500",
    orange: "bg-orange-500/10 text-orange-500",
  };

  return (
    <Link
      href={href}
      className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-zinc-400 text-sm">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
        </div>
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Link>
  );
}

function ActivityRow({
  activity,
}: {
  activity: {
    id: string;
    event_type: string;
    title: string;
    created_at: string;
    agent: { id: string; name: string } | null;
  };
}) {
  const eventConfig: Record<
    string,
    { icon: typeof Activity; color: string; bgColor: string }
  > = {
    agent_created: {
      icon: Plus,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    },
    agent_updated: {
      icon: Bot,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    },
    task_created: {
      icon: ListTodo,
      color: "text-purple-400",
      bgColor: "bg-purple-400/10",
    },
    task_assigned: {
      icon: ListTodo,
      color: "text-purple-400",
      bgColor: "bg-purple-400/10",
    },
    task_completed: {
      icon: CheckCircle,
      color: "text-green-400",
      bgColor: "bg-green-400/10",
    },
    task_failed: {
      icon: XCircle,
      color: "text-red-400",
      bgColor: "bg-red-400/10",
    },
    commit: {
      icon: GitCommit,
      color: "text-orange-400",
      bgColor: "bg-orange-400/10",
    },
  };

  const config = eventConfig[activity.event_type] ?? {
    icon: Activity,
    color: "text-zinc-400",
    bgColor: "bg-zinc-400/10",
  };

  const Icon = config.icon;

  return (
    <div className="flex items-start gap-3 text-sm">
      <div className={`p-1 rounded ${config.bgColor} shrink-0 mt-0.5`}>
        <Icon className={`w-3 h-3 ${config.color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-zinc-300 truncate">{activity.title}</p>
        <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5">
          {activity.agent && (
            <>
              <span>{activity.agent.name}</span>
              <span>•</span>
            </>
          )}
          <span>
            {formatDistanceToNow(new Date(activity.created_at), {
              addSuffix: true,
            })}
          </span>
        </div>
      </div>
    </div>
  );
}
