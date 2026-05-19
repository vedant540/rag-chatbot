"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import type { UploadStageStatus } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export type QueueItem = {
  id: string;
  name: string;
  progress: number;
  status: "queued" | "uploading" | "ingesting" | "done" | "error";
  message?: string;
};

export type StageItem = {
  id: string;
  label: string;
  status: UploadStageStatus;
};

export function UploadQueue({
  items,
  stages = [],
}: {
  items: QueueItem[];
  stages?: StageItem[];
}) {
  if (!items.length && !stages.length) return null;

  return (
    <div className="space-y-4">
      {stages.length ? (
        <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300/70">
            Ingestion pipeline
          </p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {stages.map((stage) => (
              <div
                key={stage.id}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs",
                  stage.status === "completed" &&
                    "border-emerald-400/20 bg-emerald-400/8 text-emerald-100",
                  stage.status === "running" &&
                    "border-cyan-400/25 bg-cyan-400/10 text-cyan-100",
                  stage.status === "failed" &&
                    "border-rose-400/25 bg-rose-400/10 text-rose-100",
                  stage.status === "pending" &&
                    "border-white/10 bg-white/[0.03] text-slate-400",
                )}
              >
                {stage.status === "running" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : stage.status === "failed" ? (
                  <XCircle className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                {stage.label}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <AnimatePresence mode="popLayout">
        {items.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-xl border border-white/10 bg-black/30 p-4 shadow-[0_14px_44px_rgba(0,0,0,0.16)]"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-sm font-medium text-slate-200">{item.name}</p>
              {item.status === "uploading" || item.status === "ingesting" ? (
                <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
              ) : item.status === "done" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : item.status === "error" ? (
                <XCircle className="h-4 w-4 text-rose-400" />
              ) : null}
            </div>
            <Progress value={item.progress} className="mt-3" />
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              {item.message ?? item.status}
            </p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
