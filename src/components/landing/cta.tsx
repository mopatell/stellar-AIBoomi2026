import Link from "next/link";
import { ArrowRight, Github, Zap } from "lucide-react";

export function CTA() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-zinc-900 to-zinc-900/50 border border-zinc-800 rounded-2xl p-8 md:p-12 overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />

          {/* Content */}
          <div className="relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-xs font-mono text-green-400 bg-green-500/10 border border-green-500/20 rounded-full">
              <Zap className="w-3 h-3" />
              Start automating today
            </div>

            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to let AI handle the{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
                boring code
              </span>
              ?
            </h2>

            <p className="text-zinc-400 text-lg mb-8 max-w-2xl mx-auto">
              Set up your first agent in minutes. Create tasks from anywhere.
              Ship code while you sleep.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/login"
                className="group flex items-center gap-2 px-8 py-4 bg-green-500 hover:bg-green-400 text-zinc-900 font-semibold rounded-lg transition-all text-lg"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="https://github.com/mopatell/ai-boomi"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-8 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg border border-zinc-700 transition-all text-lg"
              >
                <Github className="w-5 h-5" />
                Star on GitHub
              </a>
            </div>

            {/* Trust badges */}
            <div className="mt-8 pt-8 border-t border-zinc-800">
              <p className="text-zinc-500 text-sm mb-4">Built with</p>
              <div className="flex flex-wrap items-center justify-center gap-6 text-zinc-400">
                <TechBadge name="Next.js" />
                <TechBadge name="Supabase" />
                <TechBadge name="Claude" />
                <TechBadge name="Twilio" />
                <TechBadge name="GitHub API" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TechBadge({ name }: { name: string }) {
  return (
    <span className="px-3 py-1 bg-zinc-800 rounded-md text-sm font-mono border border-zinc-700 hover:border-zinc-600 transition-colors">
      {name}
    </span>
  );
}
