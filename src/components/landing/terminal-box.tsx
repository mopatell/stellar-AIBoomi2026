"use client";

import { useEffect, useState } from "react";

interface TerminalBoxProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function TerminalBox({ title = "terminal", children, className = "" }: TerminalBoxProps) {
  return (
    <div className={`bg-zinc-900/80 backdrop-blur border border-zinc-700 rounded-lg overflow-hidden ${className}`}>
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-2 bg-zinc-800/50 border-b border-zinc-700">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
        </div>
        <span className="text-zinc-500 text-xs font-mono ml-2">{title}</span>
      </div>
      {/* Terminal content */}
      <div className="p-4 font-mono text-sm">
        {children}
      </div>
    </div>
  );
}

interface TerminalLineProps {
  prompt?: string;
  command?: string;
  output?: string;
  status?: "success" | "error" | "loading" | "info";
  delay?: number;
}

export function TerminalLine({ prompt = "$", command, output, status }: TerminalLineProps) {
  const statusColors = {
    success: "text-green-400",
    error: "text-red-400",
    loading: "text-yellow-400",
    info: "text-cyan-400",
  };

  return (
    <div className="leading-relaxed">
      {command && (
        <div className="flex gap-2">
          <span className="text-green-400">{prompt}</span>
          <span className="text-zinc-300">{command}</span>
        </div>
      )}
      {output && (
        <div className={status ? statusColors[status] : "text-zinc-400"}>
          {output}
        </div>
      )}
    </div>
  );
}

interface TypewriterProps {
  lines: Array<{
    prompt?: string;
    command?: string;
    output?: string;
    status?: "success" | "error" | "loading" | "info";
  }>;
  typingSpeed?: number;
  lineDelay?: number;
}

export function Typewriter({ lines, typingSpeed = 50, lineDelay = 500 }: TypewriterProps) {
  const [displayedLines, setDisplayedLines] = useState<typeof lines>([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isTypingCommand, setIsTypingCommand] = useState(true);

  useEffect(() => {
    if (currentLineIndex >= lines.length) return;

    const currentLine = lines[currentLineIndex];
    const targetText = isTypingCommand ? (currentLine.command || "") : (currentLine.output || "");

    if (currentText.length < targetText.length) {
      const timeout = setTimeout(() => {
        setCurrentText(targetText.slice(0, currentText.length + 1));
      }, typingSpeed);
      return () => clearTimeout(timeout);
    }

    // Finished typing current part
    if (isTypingCommand && currentLine.command) {
      // Move to output
      const timeout = setTimeout(() => {
        setIsTypingCommand(false);
        setCurrentText("");
      }, lineDelay / 2);
      return () => clearTimeout(timeout);
    }

    // Move to next line
    const timeout = setTimeout(() => {
      setDisplayedLines((prev) => [...prev, currentLine]);
      setCurrentLineIndex((prev) => prev + 1);
      setIsTypingCommand(true);
      setCurrentText("");
    }, lineDelay);
    return () => clearTimeout(timeout);
  }, [currentText, currentLineIndex, isTypingCommand, lines, typingSpeed, lineDelay]);

  const currentLine = lines[currentLineIndex];

  return (
    <div className="space-y-1">
      {displayedLines.map((line, i) => (
        <TerminalLine key={i} {...line} />
      ))}
      {currentLineIndex < lines.length && (
        <div className="leading-relaxed">
          {isTypingCommand && currentLine?.command && (
            <div className="flex gap-2">
              <span className="text-green-400">{currentLine.prompt || "$"}</span>
              <span className="text-zinc-300">
                {currentText}
                <span className="animate-pulse">|</span>
              </span>
            </div>
          )}
          {!isTypingCommand && currentLine?.output && (
            <div className={currentLine.status ? {
              success: "text-green-400",
              error: "text-red-400",
              loading: "text-yellow-400",
              info: "text-cyan-400",
            }[currentLine.status] : "text-zinc-400"}>
              {currentText}
              <span className="animate-pulse">|</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
