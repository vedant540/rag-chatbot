"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, FileText } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import type { Citation } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export function CitationCard({
  citation,
  expanded,
  onToggle,
  selected,
}: {
  citation: Citation;
  expanded?: boolean;
  onToggle?: () => void;
  selected?: boolean;
}) {
  const [open, setOpen] = useState(expanded ?? false);
  const isOpen = expanded ?? open;
  const confidence = Math.max(0, Math.min(100, Math.round(citation.score * 100)));

  const toggle = () => {
    if (onToggle) onToggle();
    else setOpen((v) => !v);
  };

  return (
    <motion.article
      layout
      whileHover={{ y: -1 }}
      className={cn(
        "rounded-xl border bg-black/28 shadow-[0_14px_40px_rgba(0,0,0,0.16)] transition-all duration-200",
        selected
          ? "border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.16)]"
          : "border-white/10 hover:border-white/20 hover:bg-white/[0.035]",
      )}
    >
      <button
        type="button"
        onClick={toggle}
        className="flex w-full items-start gap-3 p-4 text-left"
      >
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/15 bg-cyan-500/10 text-cyan-300">
          <FileText className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-cyan-300/80">[{citation.id}]</span>
            <Badge variant="muted">p.{citation.page}</Badge>
            <Badge variant="default">{confidence}%</Badge>
          </div>
          <p className="mt-1 truncate text-sm font-medium tracking-tight text-slate-100">
            {citation.title}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/8">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${confidence}%` }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-300"
            />
          </div>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200",
            isOpen && "rotate-180 text-cyan-200",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-white/5"
          >
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-slate-300">
              {citation.snippet}
            </pre>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}
