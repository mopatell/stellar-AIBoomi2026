"use client";

import { useState } from "react";
import { Bot, Circle, MoreVertical, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Agent {
  id: string;
  name: string;
  type: string;
  status: string;
  github_username: string | null;
}

export function AgentCard({ agent }: { agent: Agent }) {
  const [status, setStatus] = useState(agent.status);
  const [showMenu, setShowMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const statusColors = {
    idle: "text-zinc-400",
    working: "text-green-400",
    paused: "text-yellow-400",
  };

  const statusColor = statusColors[status as keyof typeof statusColors] ?? "text-zinc-400";

  const handleStatusChange = async (newStatus: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/agents/${agent.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setStatus(newStatus);
        router.refresh();
      }
    } finally {
      setLoading(false);
      setShowMenu(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete agent "${agent.name}"?`)) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/agents/${agent.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
      setShowMenu(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors relative">
      <div className="flex items-start justify-between">
        <Link href={`/agents/${agent.id}`} className="flex items-center gap-3 flex-1">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Bot className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h3 className="font-medium text-white hover:text-blue-400 transition-colors">
              {agent.name}
            </h3>
            <p className="text-zinc-500 text-sm">{agent.type}</p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-zinc-400 hover:text-white rounded"
            disabled={loading}
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status indicator */}
      <div className="flex items-center gap-1.5 mt-3">
        <Circle className={`w-2 h-2 fill-current ${statusColor}`} />
        <span className={`text-xs capitalize ${statusColor}`}>{status}</span>
      </div>

      {agent.github_username && (
        <p className="text-zinc-500 text-xs mt-2">
          GitHub: @{agent.github_username}
        </p>
      )}

      {/* Dropdown menu */}
      {showMenu && (
        <div className="absolute top-12 right-4 bg-zinc-800 border border-zinc-700 rounded-md shadow-lg py-1 z-10 min-w-[140px]">
          <div className="px-3 py-1.5 text-xs text-zinc-500 border-b border-zinc-700">
            Set Status
          </div>
          {["idle", "working", "paused"].map((s) => (
            <button
              key={s}
              onClick={() => handleStatusChange(s)}
              className={`w-full px-3 py-1.5 text-left text-sm hover:bg-zinc-700 ${
                status === s ? "text-blue-400" : "text-zinc-300"
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
          <div className="border-t border-zinc-700 mt-1 pt-1">
            <button
              onClick={handleDelete}
              className="w-full px-3 py-1.5 text-left text-sm text-red-400 hover:bg-zinc-700 flex items-center gap-2"
            >
              <Trash2 className="w-3 h-3" />
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
