"use client";

import Link from "next/link";
import { TerminalBox, Typewriter } from "./terminal-box";
import { ArrowRight, Github } from "lucide-react";

const terminalLines = [
  { prompt: "$", command: "crewai create task \"Fix authentication bug\"" },
  { output: "Assigning to Claude-1...", status: "loading" as const },
  { output: "Task created on branch task/1738123456", status: "success" as const },
  { output: "Agent working...", status: "loading" as const },
  { output: "Changes committed and pushed", status: "success" as const },
  { prompt: "$", command: "crewai merge task/1738123456" },
  { output: "Merged to main. Deployed.", status: "success" as const },
];

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 via-transparent to-zinc-950" />

      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-xs font-mono text-green-400 bg-green-500/10 border border-green-500/20 rounded-full">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            AI-Powered Development
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            Delegate code to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
              AI agents
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-8 font-mono">
            Control your coding agents from{" "}
            <span className="text-green-400">WhatsApp</span>.<br />
            They code. You review. Ship faster.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/login"
              className="group flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-400 text-zinc-900 font-semibold rounded-lg transition-all"
            >
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="https://github.com/mopatell/ai-boomi"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg border border-zinc-700 transition-all"
            >
              <Github className="w-4 h-4" />
              View on GitHub
            </a>
          </div>
        </div>

        {/* Terminal Demo */}
        <div className="max-w-2xl mx-auto">
          <TerminalBox title="crewai-demo.sh">
            <Typewriter lines={terminalLines} typingSpeed={40} lineDelay={800} />
          </TerminalBox>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-500">
          <span className="text-xs font-mono">scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-zinc-500 to-transparent animate-pulse" />
        </div>
      </div>
    </section>
  );
}
