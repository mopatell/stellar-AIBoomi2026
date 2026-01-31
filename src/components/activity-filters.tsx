"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Bot, GitCommit, ListTodo, Filter } from "lucide-react";

interface Agent {
  id: string;
  name: string;
}

const eventTypes = [
  { value: "all", label: "All Events", icon: Filter },
  { value: "commit", label: "Commits", icon: GitCommit },
  { value: "task", label: "Tasks", icon: ListTodo },
  { value: "agent", label: "Agents", icon: Bot },
];

export function ActivityFilters({ agents }: { agents: Agent[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentType = searchParams.get("type") || "all";
  const currentAgent = searchParams.get("agent") || "all";

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/activity?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Event Type Filter */}
      <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-1">
        {eventTypes.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => updateFilter("type", value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm transition-colors ${
              currentType === value
                ? "bg-zinc-700 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Agent Filter */}
      <select
        value={currentAgent}
        onChange={(e) => updateFilter("agent", e.target.value)}
        className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
      >
        <option value="all">All Agents</option>
        {agents.map((agent) => (
          <option key={agent.id} value={agent.id}>
            {agent.name}
          </option>
        ))}
      </select>
    </div>
  );
}
