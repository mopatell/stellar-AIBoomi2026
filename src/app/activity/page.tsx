import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import { Activity, Bot, GitCommit, ListTodo, CheckCircle, XCircle, Plus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

async function getActivity() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("activity")
    .select("*, agent:agents(name)")
    .order("created_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

export default async function ActivityPage() {
  const activities = await getActivity();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Activity</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Timeline of all agent events
          </p>
        </div>

        {activities.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8 text-center">
            <Activity className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400">No activity yet</p>
          </div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <div className="space-y-4">
              {activities.map((activity, index) => (
                <ActivityItem
                  key={activity.id}
                  activity={activity}
                  isLast={index === activities.length - 1}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function ActivityItem({
  activity,
  isLast,
}: {
  activity: {
    id: string;
    event_type: string;
    title: string;
    created_at: string;
    agent: { name: string } | null;
  };
  isLast: boolean;
}) {
  const eventIcons: Record<string, { icon: typeof Activity; color: string }> = {
    agent_created: { icon: Plus, color: "text-blue-400 bg-blue-400/10" },
    agent_updated: { icon: Bot, color: "text-blue-400 bg-blue-400/10" },
    task_created: { icon: ListTodo, color: "text-purple-400 bg-purple-400/10" },
    task_assigned: { icon: ListTodo, color: "text-purple-400 bg-purple-400/10" },
    task_completed: { icon: CheckCircle, color: "text-green-400 bg-green-400/10" },
    task_failed: { icon: XCircle, color: "text-red-400 bg-red-400/10" },
    commit: { icon: GitCommit, color: "text-orange-400 bg-orange-400/10" },
  };

  const { icon: Icon, color } = eventIcons[activity.event_type] ?? {
    icon: Activity,
    color: "text-zinc-400 bg-zinc-400/10",
  };

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className={`p-1.5 rounded-full ${color}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        {!isLast && <div className="w-px flex-1 bg-zinc-800 my-1" />}
      </div>
      <div className="flex-1 pb-4">
        <p className="text-sm text-zinc-300">{activity.title}</p>
        <div className="flex items-center gap-2 mt-1 text-xs text-zinc-500">
          {activity.agent && <span>{activity.agent.name}</span>}
          <span>•</span>
          <span>{formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}</span>
        </div>
      </div>
    </div>
  );
}
