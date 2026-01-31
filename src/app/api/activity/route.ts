import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const agentId = searchParams.get("agent");
  const limit = parseInt(searchParams.get("limit") || "50");

  const supabase = await createClient();

  let query = supabase
    .from("activity")
    .select("*, agent:agents(id, name)")
    .order("created_at", { ascending: false })
    .limit(limit);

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

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
