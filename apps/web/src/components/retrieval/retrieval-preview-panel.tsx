"use client";

import { motion } from "framer-motion";
import { Radar } from "lucide-react";

import { CitationList } from "@/components/citations/citation-list";
import { EmptyState } from "@/components/shared/empty-state";
import { GlassPanel } from "@/components/shared/glass-panel";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Citation } from "@/lib/api/types";
import { useChatStore } from "@/stores/chat-store";

export function RetrievalPreviewPanel({
  citations,
  title = "Retrieved context",
}: {
  citations?: Citation[];
  title?: string;
}) {
  const storeCitations = useChatStore((s) => s.retrievalPreview);
  const selectedId = useChatStore((s) => s.selectedCitationId);
  const setSelected = useChatStore((s) => s.setSelectedCitation);
  const items = citations ?? storeCitations;

  return (
    <GlassPanel className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-white/7 px-5 py-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300/70">
            retrieval.scan
          </p>
          <h2 className="mt-1 text-sm font-semibold tracking-tight text-slate-100">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {items.length ? `${items.length} grounded passages` : "Waiting for a grounded query"}
          </p>
        </div>
        <motion.span
          animate={{ opacity: [0.45, 1, 0.45], rotate: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300 shadow-[0_0_34px_rgba(34,211,238,0.12)]"
        >
          <Radar className="h-5 w-5" />
        </motion.span>
      </div>
      {items.length ? (
        <div className="border-b border-white/5 px-5 py-3">
          <div className="retrieval-progress flex gap-1.5">
            <span className="h-1.5 flex-1 rounded-full bg-cyan-300/55" />
            <span className="h-1.5 flex-1 rounded-full bg-violet-300/45" />
            <span className="h-1.5 flex-1 rounded-full bg-cyan-300/45" />
          </div>
        </div>
      ) : null}
      <ScrollArea className="min-h-0 flex-1 p-4">
        {items.length ? (
          <CitationList
            citations={items}
            selectedId={selectedId}
            onSelect={setSelected}
          />
        ) : (
          <EmptyState
            icon={Radar}
            title="No context selected"
            description="Ask a question to surface the most relevant passages from your indexed PDFs."
            className="py-12"
          />
        )}
      </ScrollArea>
    </GlassPanel>
  );
}
