import { DashboardLayout } from "@/components/dashboard-layout";
import { createClient } from "@/lib/supabase/server";
import { Bot } from "lucide-react";
import { AgentCard } from "@/components/agent-card";
import { AgentsHeader } from "@/components/agents-header";

async function getAgents() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("agents")
    .select("*")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export default async function AgentsPage() {
  const agents = await getAgents();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <AgentsHeader />

        {agents.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8 text-center">
            <Bot className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400">No agents registered yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
