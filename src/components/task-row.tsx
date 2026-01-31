"use client";

import { useState } from "react";
import { GitBranch, GitMerge, MoreVertical, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  branch: string | null;
  agent: { id: string; name: string } | null;
  metadata?: { merged?: boolean } | null;
}

const statusStyles = {
  pending: "bg-zinc-700 text-zinc-300",
  in_progress: "bg-blue-500/20 text-blue-400",
  completed: "bg-green-500/20 text-green-400",
  failed: "bg-red-500/20 text-red-400",
};

const statuses = ["pending", "in_progress", "completed", "failed"];

export function TaskRow({ task }: { task: Task }) {
  const [status, setStatus] = useState(task.status);
  const [showMenu, setShowMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [merging, setMerging] = useState(false);
  const [merged, setMerged] = useState(task.metadata?.merged ?? false);
  const router = useRouter();

  const statusStyle = statusStyles[status as keyof typeof statusStyles] ?? statusStyles.pending;

  const handleStatusChange = async (newStatus: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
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
    if (!confirm(`Delete task "${task.title}"?`)) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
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

  const handleMerge = async () => {
    if (!confirm(`Merge branch "${task.branch}" into main?`)) return;

    setMerging(true);
    setShowMenu(false);
    try {
      const res = await fetch(`/api/tasks/${task.id}/merge`, {
        method: "POST",
      });

      if (res.ok) {
        setMerged(true);
        router.refresh();
      } else {
        const data = await res.json();
        alert(`Merge failed: ${data.error}`);
      }
    } finally {
      setMerging(false);
    }
  };

  const canMerge = status === "completed" && task.branch && !merged;

  return (
    <div className="p-4 hover:bg-zinc-800/50 transition-colors relative">
      <div className="flex items-start justify-between gap-4">
        <Link href={`/tasks/${task.id}`} className="flex-1 min-w-0">
          <h3 className="font-medium text-white truncate hover:text-blue-400 transition-colors">
            {task.title}
          </h3>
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
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`px-2 py-1 rounded text-xs font-medium ${statusStyle}`}>
            {status.replace("_", " ")}
          </span>
          {merged && (
            <span className="px-2 py-1 rounded text-xs font-medium bg-purple-500/20 text-purple-400 flex items-center gap-1">
              <GitMerge className="w-3 h-3" />
              merged
            </span>
          )}
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-zinc-400 hover:text-white rounded"
            disabled={loading}
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Dropdown menu */}
      {showMenu && (
        <div className="absolute top-12 right-4 bg-zinc-800 border border-zinc-700 rounded-md shadow-lg py-1 z-10 min-w-[140px]">
          <div className="px-3 py-1.5 text-xs text-zinc-500 border-b border-zinc-700">
            Set Status
          </div>
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => handleStatusChange(s)}
              className={`w-full px-3 py-1.5 text-left text-sm hover:bg-zinc-700 ${
                status === s ? "text-blue-400" : "text-zinc-300"
              }`}
            >
              {s.replace("_", " ")}
            </button>
          ))}
          {canMerge && (
            <div className="border-t border-zinc-700 mt-1 pt-1">
              <button
                onClick={handleMerge}
                disabled={merging}
                className="w-full px-3 py-1.5 text-left text-sm text-green-400 hover:bg-zinc-700 flex items-center gap-2 disabled:opacity-50"
              >
                <GitMerge className="w-3 h-3" />
                {merging ? "Merging..." : "Merge to Main"}
              </button>
            </div>
          )}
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
