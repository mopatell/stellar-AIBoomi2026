"use client";

import { useState } from "react";
import { CreateTaskModal } from "./create-task-modal";

export function TasksHeader() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tasks</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Track coding tasks assigned to agents
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
        >
          Create Task
        </button>
      </div>

      <CreateTaskModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}
