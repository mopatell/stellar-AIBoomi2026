import { Phone, Check, CheckCheck } from "lucide-react";

const messages = [
  {
    type: "user",
    text: "create task mopatell/repo | Fix login bug | OAuth redirect failing",
    time: "10:32",
  },
  {
    type: "bot",
    text: `Task created: Fix login bug
Agent: Claude-1
Branch: task/1738123456
Repo: mopatell/repo`,
    time: "10:32",
  },
  {
    type: "user",
    text: "list tasks",
    time: "10:45",
  },
  {
    type: "bot",
    text: `Recent Tasks:
1. Fix login bug - completed (Claude-1)
2. Add dark mode - in progress (Claude-2)
3. Update API docs - pending`,
    time: "10:45",
  },
  {
    type: "user",
    text: "merge task/1738123456",
    time: "10:50",
  },
  {
    type: "bot",
    text: `Merged "task/1738123456" into main
Task: Fix login bug
Branch deleted.`,
    time: "10:50",
  },
];

export function WhatsAppDemo() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text content */}
          <div>
            <span className="text-xs font-mono text-green-400 tracking-wider uppercase">
              // WhatsApp Control
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-2 mb-4">
              Manage your agents{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
                from anywhere
              </span>
            </h2>
            <p className="text-zinc-400 mb-6">
              No laptop? No problem. Send commands via WhatsApp to create tasks,
              check agent status, and merge completed work - all from your phone.
            </p>

            <div className="space-y-3">
              <Command cmd="create task repo | title | description" desc="Create a new coding task" />
              <Command cmd="list tasks" desc="See all tasks with status" />
              <Command cmd="list agents" desc="Check which agents are working" />
              <Command cmd="merge branch-name" desc="Merge completed work to main" />
              <Command cmd="help" desc="Show all available commands" />
            </div>
          </div>

          {/* Phone mockup */}
          <div className="flex justify-center">
            <div className="relative w-[320px]">
              {/* Phone frame */}
              <div className="bg-zinc-800 rounded-[40px] p-3 shadow-2xl">
                {/* Screen */}
                <div className="bg-zinc-950 rounded-[32px] overflow-hidden">
                  {/* WhatsApp header */}
                  <div className="bg-[#075E54] px-4 py-3 flex items-center gap-3">
                    <div className="w-10 h-10 bg-zinc-700 rounded-full flex items-center justify-center">
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-medium text-sm">CrewAI Bot</div>
                      <div className="text-green-200 text-xs">online</div>
                    </div>
                  </div>

                  {/* Chat area */}
                  <div className="h-[400px] overflow-y-auto p-3 space-y-2 bg-[#0B141A]">
                    {messages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-lg px-3 py-2 ${
                            msg.type === "user"
                              ? "bg-[#005C4B] text-white"
                              : "bg-zinc-800 text-zinc-200"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-line font-mono">{msg.text}</p>
                          <div className={`flex items-center justify-end gap-1 mt-1 ${
                            msg.type === "user" ? "text-green-200" : "text-zinc-500"
                          }`}>
                            <span className="text-[10px]">{msg.time}</span>
                            {msg.type === "user" && (
                              <CheckCheck className="w-3 h-3" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Input area */}
                  <div className="bg-[#1F2C34] px-3 py-2 flex items-center gap-2">
                    <div className="flex-1 bg-[#2A3942] rounded-full px-4 py-2">
                      <span className="text-zinc-500 text-sm">Type a message</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Glow effect */}
              <div className="absolute -inset-4 bg-green-500/20 rounded-[50px] blur-2xl -z-10" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Command({ cmd, desc }: { cmd: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 shrink-0" />
      <div>
        <code className="text-green-400 text-sm font-mono">{cmd}</code>
        <p className="text-zinc-500 text-sm">{desc}</p>
      </div>
    </div>
  );
}
