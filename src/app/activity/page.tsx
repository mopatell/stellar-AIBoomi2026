import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import { ActivityFilters } from "@/components/activity-filters";
import {
  Activity,
  Bot,
  GitCommit,
  ListTodo,
  CheckCircle,
  XCircle,
  Plus,
  ExternalLink,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

interface ActivityMetadata {
  sha?: string;
  files_changed?: number;
  task_id?: string;
  branch?: string;
  repo?: string;
  agent_id?: string;
  status?: string;
}

async function getActivity(type?: string, agentId?: string) {
  const supabase = await createClient();

  let query = supabase
    .from("activity")
    .select("*, agent:agents(id, name)")
    .order("created_at", { ascending: false })
    .limit(50);

  // Filter by event type category
  if (type && type !== "all") {
    if (type === "commit") {
      query = query.eq("event_type", "commit");
    } else if (type === "task") {
      query = query.in("event_type", [
        "task_created",
        "task_assigned",
        "task_completed",
        "task_failed",
      ]);
    } else if (type === "agent") {
      query = query.in("event_type", ["agent_created", "agent_updated"]);
    }
  }

  // Filter by agent
  if (agentId && agentId !== "all") {
    query = query.eq("agent_id", agentId);
  }

  const { data } = await query;
  return data ?? [];
}

async function getAgents() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("agents")
    .select("id, name")
    .order("name");
  return data ?? [];
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; agent?: string }>;
}) {
  const params = await searchParams;
  const [activities, agents] = await Promise.all([
    getActivity(params.type, params.agent),
    getAgents(),
  ]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Activity</h1>
            <p className="text-zinc-400 text-sm mt-1">
              Timeline of all agent events
            </p>
          </div>
          <ActivityFilters agents={agents} />
        </div>

        {activities.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8 text-center">
            <Activity className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400">No activity found</p>
            {(params.type || params.agent) && (
              <p className="text-zinc-500 text-sm mt-1">
                Try adjusting your filters
              </p>
            )}
          </div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <div className="space-y-1">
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
    metadata: ActivityMetadata | null;
    created_at: string;
    agent: { id: string; name: string } | null;
  };
  isLast: boolean;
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
  const metadata = activity.metadata;

  // Determine link based on event type
  const getLink = () => {
    if (activity.event_type === "commit" && metadata?.task_id) {
      return `/tasks/${metadata.task_id}`;
    }
    if (activity.event_type.startsWith("task") && metadata?.task_id) {
      return `/tasks/${metadata.task_id}`;
    }
    if (activity.event_type.startsWith("agent") && activity.agent?.id) {
      return `/agents/${activity.agent.id}`;
    }
    return null;
  };

  const link = getLink();

  return (
    <div className="flex gap-3 group">
      <div className="flex flex-col items-center">
        <div className={`p-1.5 rounded-full ${config.bgColor}`}>
          <Icon className={`w-3.5 h-3.5 ${config.color}`} />
        </div>
        {!isLast && <div className="w-px flex-1 bg-zinc-800 my-1" />}
      </div>
      <div className="flex-1 pb-4 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-zinc-300">{activity.title}</p>

            {/* Metadata details */}
            {metadata && (
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                {metadata.sha && (
                  <code className="text-xs bg-zinc-800 text-orange-400 px-1.5 py-0.5 rounded font-mono">
                    {metadata.sha.slice(0, 7)}
                  </code>
                )}
                {metadata.branch && (
                  <span className="text-xs text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">
                    {metadata.branch}
                  </span>
                )}
                {metadata.files_changed !== undefined && (
                  <span className="text-xs text-zinc-500">
                    {metadata.files_changed} files
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 mt-1.5 text-xs text-zinc-500">
              {activity.agent && (
                <Link
                  href={`/agents/${activity.agent.id}`}
                  className="hover:text-blue-400 transition-colors"
                >
                  {activity.agent.name}
                </Link>
              )}
              {activity.agent && <span>•</span>}
              <span>
                {formatDistanceToNow(new Date(activity.created_at), {
                  addSuffix: true,
                })}
              </span>
            </div>
          </div>

          {link && (
            <Link
              href={link}
              className="p-1.5 text-zinc-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
