import { MessageSquare, Cpu, Rocket, ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: MessageSquare,
    title: "Create Task",
    description: "Send a WhatsApp message or use the dashboard to describe what you need done.",
    code: 'create task repo | "Fix login bug"',
  },
  {
    number: "02",
    icon: Cpu,
    title: "Agent Works",
    description: "An AI agent picks up the task, analyzes the code, and implements the solution.",
    code: "Agent working on task/1738123456...",
  },
  {
    number: "03",
    icon: Rocket,
    title: "Merge & Deploy",
    description: "Review the changes and merge to main with a single command. Your site updates.",
    code: "merge task/1738123456",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 px-6 bg-zinc-900/30">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="text-xs font-mono text-cyan-400 tracking-wider uppercase">
            // How it works
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mt-2">
            From task to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400">
              production
            </span>{" "}
            in minutes
          </h2>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connection line */}
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="relative">
                  {/* Arrow between steps (mobile) */}
                  {index < steps.length - 1 && (
                    <div className="md:hidden flex justify-center my-4">
                      <ArrowRight className="w-6 h-6 text-zinc-600 rotate-90" />
                    </div>
                  )}

                  <div className="relative bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors">
                    {/* Step number */}
                    <div className="absolute -top-3 left-6 px-2 bg-zinc-950 text-xs font-mono text-zinc-500">
                      {step.number}
                    </div>

                    {/* Icon */}
                    <div className="inline-flex p-3 bg-zinc-800 rounded-lg mb-4">
                      <Icon className="w-6 h-6 text-cyan-400" />
                    </div>

                    {/* Content */}
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-zinc-400 text-sm mb-4">
                      {step.description}
                    </p>

                    {/* Code snippet */}
                    <div className="px-3 py-2 bg-zinc-950 rounded-md font-mono text-xs text-green-400 border border-zinc-800">
                      <span className="text-zinc-500">$ </span>
                      {step.code}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
