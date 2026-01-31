"use client";

import { useState } from "react";
import { AddAgentModal } from "./add-agent-modal";

export function AgentsHeader() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Agents</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Manage your AI coding agents
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
        >
          Add Agent
        </button>
      </div>

      <AddAgentModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}
