import { createClient } from "@/lib/supabase/server";
import { mergeAndDeleteBranch } from "@/lib/github";
import { NextResponse } from "next/server";
import {
  verifyTwilioSignature,
  isAllowedSender,
  twimlResponse,
  getStatusEmoji,
} from "@/lib/twilio";

// Parse URL-encoded form data
function parseFormData(body: string): Record<string, string> {
  const params: Record<string, string> = {};
  const pairs = body.split("&");
  for (const pair of pairs) {
    const [key, value] = pair.split("=");
    if (key && value !== undefined) {
      params[decodeURIComponent(key)] = decodeURIComponent(value.replace(/\+/g, " "));
    }
  }
  return params;
}

// Command handlers
async function handleHelp(): Promise<string> {
  return `🤖 CrewAI Commands:

• create task <repo> | <title> | <description>
  Example: create task owner/repo | Fix bug | Fix the login issue

• list tasks
  Shows recent tasks with status

• list agents
  Shows all agents with status

• merge <branch>
  Merge branch into main and delete it

• help
  Shows this message`;
}

async function handleListAgents(): Promise<string> {
  const supabase = await createClient();

  const { data: agents, error } = await supabase
    .from("agents")
    .select("name, status")
    .order("created_at", { ascending: false });

  if (error) {
    return `❌ Error fetching agents: ${error.message}`;
  }

  if (!agents || agents.length === 0) {
    return "🤖 No agents found.";
  }

  const agentList = agents
    .map((a, i) => `${i + 1}. ${a.name} - ${getStatusEmoji(a.status)} ${a.status}`)
    .join("\n");

  return `🤖 Agents:\n${agentList}`;
}

async function handleListTasks(): Promise<string> {
  const supabase = await createClient();

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("title, status, agent:agents(name)")
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    return `❌ Error fetching tasks: ${error.message}`;
  }

  if (!tasks || tasks.length === 0) {
    return "📋 No tasks found.";
  }

  const taskList = tasks
    .map((t, i) => {
      const agent = t.agent as unknown as { name: string } | null;
      const agentName = agent?.name ? ` (${agent.name})` : "";
      return `${i + 1}. ${t.title} - ${getStatusEmoji(t.status)} ${t.status}${agentName}`;
    })
    .join("\n");

  return `📋 Recent Tasks:\n${taskList}`;
}

async function handleCreateTask(args: string): Promise<string> {
  // Parse: repo | title | description
  const parts = args.split("|").map((p) => p.trim());

  if (parts.length < 2) {
    return `❌ Invalid format. Use:
create task <repo> | <title> | <description>

Example:
create task owner/repo | Fix login | Fix the OAuth login issue`;
  }

  const [repo, title, description = ""] = parts;

  // Validate repo format
  if (!repo.includes("/")) {
    return `❌ Invalid repo format. Use: owner/repo`;
  }

  const supabase = await createClient();

  // Find first idle agent
  const { data: idleAgent } = await supabase
    .from("agents")
    .select("id, name")
    .eq("status", "idle")
    .limit(1)
    .single();

  // Generate branch name
  const branch = `task/${Date.now()}`;

  // Create task
  const { data: task, error } = await supabase
    .from("tasks")
    .insert({
      title,
      description: description || null,
      repo,
      branch,
      agent_id: idleAgent?.id || null,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    return `❌ Error creating task: ${error.message}`;
  }

  // Log activity
  await supabase.from("activity").insert({
    agent_id: idleAgent?.id || null,
    event_type: "task_created",
    title: `Task "${title}" created via WhatsApp`,
    metadata: { task_id: task.id, source: "whatsapp" },
  });

  if (idleAgent) {
    await supabase.from("activity").insert({
      agent_id: idleAgent.id,
      event_type: "task_assigned",
      title: `Task "${title}" assigned to ${idleAgent.name}`,
      metadata: { task_id: task.id },
    });
  }

  const agentInfo = idleAgent
    ? `Agent: ${idleAgent.name}`
    : "⚠️ No idle agent available";

  return `✅ Task created: ${title}
${agentInfo}
Branch: ${branch}
Repo: ${repo}`;
}

async function handleMerge(branchName: string): Promise<string> {
  const supabase = await createClient();

  // Find task by branch
  const { data: task, error } = await supabase
    .from("tasks")
    .select("id, title, repo, branch, status, agent:agents(id, name)")
    .eq("branch", branchName)
    .single();

  if (error || !task) {
    return `❌ No task found with branch: ${branchName}`;
  }

  if (task.status !== "completed") {
    return `❌ Task "${task.title}" is not completed (status: ${task.status})`;
  }

  if (!task.repo) {
    return `❌ Task "${task.title}" has no repo configured`;
  }

  // Perform merge
  const result = await mergeAndDeleteBranch(task.repo, task.branch!, task.title);

  if (!result.success) {
    return `❌ Merge failed: ${result.error}`;
  }

  // Update task metadata
  await supabase
    .from("tasks")
    .update({
      metadata: {
        merged: true,
        merged_at: new Date().toISOString(),
        merge_sha: result.sha,
      },
    })
    .eq("id", task.id);

  // Log activity
  const agent = task.agent as unknown as { id: string; name: string } | null;
  await supabase.from("activity").insert({
    agent_id: agent?.id || null,
    event_type: "branch_merged",
    title: `Branch "${task.branch}" merged via WhatsApp`,
    metadata: {
      task_id: task.id,
      task_title: task.title,
      repo: task.repo,
      branch: task.branch,
      merge_sha: result.sha,
    },
  });

  return `✅ Merged "${task.branch}" into main
Task: ${task.title}
${result.message}`;
}

// Parse and route commands
async function processCommand(message: string): Promise<string> {
  const trimmed = message.trim().toLowerCase();

  if (trimmed === "help") {
    return handleHelp();
  }

  if (trimmed === "list agents") {
    return handleListAgents();
  }

  if (trimmed === "list tasks") {
    return handleListTasks();
  }

  if (trimmed.startsWith("create task ")) {
    const args = message.trim().slice("create task ".length);
    return handleCreateTask(args);
  }

  if (trimmed.startsWith("merge ")) {
    const branch = message.trim().slice("merge ".length).trim();
    return handleMerge(branch);
  }

  // Unknown command
  return `❓ Unknown command. Send "help" for available commands.`;
}

export async function POST(request: Request) {
  const body = await request.text();
  const params = parseFormData(body);

  // Get the public URL for signature verification
  // ngrok/proxies set x-forwarded-* headers
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  const pathname = new URL(request.url).pathname;

  // Use forwarded URL if behind proxy, otherwise use request.url
  const url = forwardedHost
    ? `${forwardedProto}://${forwardedHost}${pathname}`
    : request.url;

  const signature = request.headers.get("X-Twilio-Signature");

  // Verify signature
  if (!verifyTwilioSignature(url, params, signature)) {
    console.warn("Invalid Twilio signature. URL used:", url);
    return new Response("Forbidden", { status: 403 });
  }

  const from = params.From || "";
  const messageBody = params.Body || "";

  // Check allowlist
  if (!isAllowedSender(from)) {
    console.warn(`Unauthorized sender: ${from}`);
    // Silent ignore - don't reveal the endpoint exists
    return new Response("", { status: 200 });
  }

  // Log incoming message
  console.log(`WhatsApp message from ${from}: ${messageBody}`);

  // Process command
  const response = await processCommand(messageBody);

  // Log activity for the command
  const supabase = await createClient();
  await supabase.from("activity").insert({
    agent_id: null,
    event_type: "whatsapp_command",
    title: `WhatsApp: ${messageBody.slice(0, 50)}${messageBody.length > 50 ? "..." : ""}`,
    metadata: { from, command: messageBody },
  });

  // Return TwiML response
  return new Response(twimlResponse(response), {
    headers: { "Content-Type": "application/xml" },
  });
}

// Handle GET for testing
export async function GET() {
  return NextResponse.json({
    status: "ok",
    message: "Twilio WhatsApp webhook endpoint ready",
  });
}
