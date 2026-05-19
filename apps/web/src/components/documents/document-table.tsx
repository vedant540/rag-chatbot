"use client";

import { motion } from "framer-motion";
import { FileText, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { deletePdf } from "@/lib/api/services/files";
import type { DocumentSummary } from "@/lib/api/types";
import { formatRelativeTime } from "@/lib/utils";

export function DocumentTable({
  documents,
  loading,
  collectionId,
  onReindex,
  onRefresh,
}: {
  documents: DocumentSummary[];
  loading: boolean;
  collectionId: string | null;
  onReindex: (force?: boolean) => Promise<void>;
  onRefresh: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);

  const remove = async (doc: DocumentSummary) => {
    if (!collectionId) return;
    setBusyId(doc.document_id);
    try {
      await deletePdf(collectionId, doc.filename);
      await onReindex(true);
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3 p-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full skeleton-shimmer" />
        ))}
      </div>
    );
  }

  if (!documents.length) {
    return (
      <EmptyState
        icon={FileText}
        title="Library empty"
        description="Upload PDFs to this collection, then run ingestion to index them."
        actionLabel="Go to upload"
        onAction={() => {
          window.location.href = "/upload";
        }}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
            <th className="px-6 py-3">Document</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Chunks</th>
            <th className="px-4 py-3">Indexed</th>
            <th className="px-6 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc, i) => (
            <motion.tr
              key={doc.document_id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="border-b border-white/5 hover:bg-white/[0.02]"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-cyan-400" />
                  <div>
                    <p className="font-medium text-slate-100">{doc.filename}</p>
                    <p className="font-mono text-[10px] text-slate-500">
                      {doc.page_count} pages
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4">
                <Badge
                  variant={
                    doc.status === "indexed"
                      ? "success"
                      : doc.status === "failed"
                        ? "danger"
                        : "muted"
                  }
                >
                  {doc.status}
                </Badge>
              </td>
              <td className="px-4 py-4 text-slate-300">{doc.chunk_count}</td>
              <td className="px-4 py-4 text-slate-400">
                {formatRelativeTime(doc.indexed_at)}
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void onReindex(true)}
                    disabled={!!busyId}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => void remove(doc)}
                    disabled={busyId === doc.document_id}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
