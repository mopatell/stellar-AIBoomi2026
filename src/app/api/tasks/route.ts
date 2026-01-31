import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tasks")
    .select("*, agent:agents(id, name)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();

  const body = await request.json();
  const { title, description, agent_id, branch, repo } = body;

  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      title,
      description,
      agent_id: agent_id || null,
      branch,
      repo,
      status: "pending",
    })
    .select("*, agent:agents(id, name)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Log activity
  if (agent_id) {
    const { data: agent } = await supabase
      .from("agents")
      .select("name")
      .eq("id", agent_id)
      .single();

    await supabase.from("activity").insert({
      agent_id,
      event_type: "task_assigned",
      title: `Task "${title}" assigned to ${agent?.name || "agent"}`,
      metadata: { task_id: data.id },
    });
  } else {
    await supabase.from("activity").insert({
      agent_id: null,
      event_type: "task_created",
      title: `Task "${title}" created`,
      metadata: { task_id: data.id },
    });
  }

  return NextResponse.json(data, { status: 201 });
}
