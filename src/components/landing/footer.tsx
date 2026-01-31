import Link from "next/link";
import { Github, Twitter, Terminal } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-zinc-800 py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo and tagline */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-center gap-2 text-xl font-bold text-white">
              <Terminal className="w-6 h-6 text-green-400" />
              CrewAI
            </div>
            <p className="text-zinc-500 text-sm">
              AI agents that code for you
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-8 text-sm">
            <Link href="/login" className="text-zinc-400 hover:text-white transition-colors">
              Login
            </Link>
            <Link href="/" className="text-zinc-400 hover:text-white transition-colors">
              Dashboard
            </Link>
            <a
              href="https://github.com/mopatell/ai-boomi"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              GitHub
            </a>
          </div>

          {/* Social links */}
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/mopatell/ai-boomi"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-zinc-400 hover:text-white bg-zinc-800 rounded-lg transition-colors"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-zinc-400 hover:text-white bg-zinc-800 rounded-lg transition-colors"
            >
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-zinc-500">
          <p>
            Built for{" "}
            <span className="text-green-400 font-mono">Hackathon 2025</span>
          </p>
          <p className="font-mono text-xs">
            &copy; {new Date().getFullYear()} CrewAI. Open source under MIT.
          </p>
        </div>
      </div>
    </footer>
  );
}
