"use client";

import { TopBar } from "@/components/layout/top-bar";
import { DocumentTable } from "@/components/documents/document-table";
import { GlassPanel } from "@/components/shared/glass-panel";
import { Button } from "@/components/ui/button";
import { useCollections } from "@/hooks/use-collections";
import { useDocuments } from "@/hooks/use-documents";
import { useAppStore } from "@/stores/app-store";

export default function DocumentsPage() {
  const activeCollection = useAppStore((s) => s.activeCollection);
  const { documents, loading, refresh } = useDocuments(activeCollection);
  const { ingest } = useCollections();

  const reindex = async (force = false) => {
    if (!activeCollection) return;
    await ingest(activeCollection, force);
    await refresh();
  };

  return (
    <>
      <TopBar
        title="Document library"
        subtitle="Indexed PDFs in the SQLite registry for the active collection"
      />
      <div className="flex-1 overflow-y-auto p-6">
        <GlassPanel className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 px-6 py-4">
            <p className="font-mono text-xs text-slate-500">
              collection / {activeCollection ?? "—"}
            </p>
            <Button
              variant="outline"
              size="sm"
              disabled={!activeCollection}
              onClick={() => void reindex(false)}
            >
              Sync ingest
            </Button>
          </div>
          <DocumentTable
            documents={documents}
            loading={loading}
            collectionId={activeCollection}
            onReindex={reindex}
            onRefresh={refresh}
          />
        </GlassPanel>
      </div>
    </>
  );
}
