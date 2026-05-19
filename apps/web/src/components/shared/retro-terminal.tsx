"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

export function RetroTerminal({
  lines,
  className,
}: {
  lines: string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "font-mono text-xs leading-relaxed text-amber-200/90",
        "rounded-lg border border-amber-500/20 bg-black/40 p-3",
        className,
      )}
    >
      <div className="mb-2 flex gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
      </div>
      {lines.map((line, i) => (
        <motion.p
          key={`${line}-${i}`}
          initial={{ opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
        >
          <span className="text-amber-500/70">{"› "}</span>
          {line}
        </motion.p>
      ))}
    </div>
  );
}
