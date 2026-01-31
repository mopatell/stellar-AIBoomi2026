import { Bot, MessageSquare, GitBranch, Activity } from "lucide-react";

const features = [
  {
    icon: Bot,
    title: "AI Coding Agents",
    description: "Autonomous workers powered by Claude that understand your codebase and execute tasks independently.",
    color: "green",
  },
  {
    icon: MessageSquare,
    title: "WhatsApp Control",
    description: "Create tasks, check status, and merge branches - all from your phone via WhatsApp messages.",
    color: "cyan",
  },
  {
    icon: GitBranch,
    title: "GitHub Integration",
    description: "Agents create branches, commit changes, and push code. Merge to main with a single command.",
    color: "purple",
  },
  {
    icon: Activity,
    title: "Real-time Dashboard",
    description: "Monitor all agents, tasks, and activity in real-time. Full visibility into your AI workforce.",
    color: "orange",
  },
];

const colorClasses = {
  green: {
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    text: "text-green-400",
    glow: "group-hover:shadow-green-500/20",
  },
  cyan: {
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
    text: "text-cyan-400",
    glow: "group-hover:shadow-cyan-500/20",
  },
  purple: {
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    text: "text-purple-400",
    glow: "group-hover:shadow-purple-500/20",
  },
  orange: {
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
    text: "text-orange-400",
    glow: "group-hover:shadow-orange-500/20",
  },
};

export function Features() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="text-xs font-mono text-green-400 tracking-wider uppercase">
            // Features
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mt-2">
            Everything you need to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
              automate coding
            </span>
          </h2>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature) => {
            const colors = colorClasses[feature.color as keyof typeof colorClasses];
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className={`group relative p-6 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all hover:shadow-lg ${colors.glow}`}
              >
                {/* Icon */}
                <div className={`inline-flex p-3 rounded-lg ${colors.bg} ${colors.border} border mb-4`}>
                  <Icon className={`w-6 h-6 ${colors.text}`} />
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-white mb-2 font-mono">
                  {feature.title}
                </h3>
                <p className="text-zinc-400 leading-relaxed">
                  {feature.description}
                </p>

                {/* Corner decoration */}
                <div className={`absolute top-0 right-0 w-20 h-20 ${colors.bg} rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity`} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
