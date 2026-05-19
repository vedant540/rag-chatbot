"use client";

import { useCallback, useMemo, useState } from "react";
import { FileText, FolderPlus, RefreshCw } from "lucide-react";

import { TopBar } from "@/components/layout/top-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { GlassPanel } from "@/components/shared/glass-panel";
import { DropZone } from "@/components/upload/drop-zone";
import {
  UploadQueue,
  type QueueItem,
  type StageItem,
} from "@/components/upload/upload-queue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { uploadPdfs } from "@/lib/api/services/files";
import { useCollections } from "@/hooks/use-collections";
import { useAppStore } from "@/stores/app-store";
import type { IngestionStatusResponse, UploadIngestResponse } from "@/lib/api/types";

const BASE_STAGES: StageItem[] = [
  { id: "uploading", label: "Uploading", status: "pending" },
  { id: "parsing", label: "Parsing PDF", status: "pending" },
  { id: "chunking", label: "Chunking", status: "pending" },
  { id: "embedding", label: "Embedding", status: "pending" },
  { id: "indexing", label: "Indexing", status: "pending" },
  { id: "completed", label: "Completed", status: "pending" },
];

function normalizeCollection(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[_-]+|[_-]+$/g, "");
}

function setStage(
  stages: StageItem[],
  activeId: string,
  failed = false,
): StageItem[] {
  let passed = true;
  return stages.map((stage) => {
    if (stage.id === activeId) {
      passed = false;
      return { ...stage, status: failed ? "failed" : "running" };
    }
    if (passed) return { ...stage, status: "completed" };
    return { ...stage, status: "pending" };
  });
}

function completeStages(failed = false): StageItem[] {
  return BASE_STAGES.map((stage) => ({
    ...stage,
    status: failed && stage.id === "completed" ? "failed" : "completed",
  }));
}

export default function UploadPage() {
  const activeCollection = useAppStore((s) => s.activeCollection);
  const setActiveCollection = useAppStore((s) => s.setActiveCollection);
  const { collections, refresh } = useCollections();
  const [targetCollection, setTargetCollection] = useState(activeCollection ?? "");
  const [newCollection, setNewCollection] = useState("");
  const [force, setForce] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [stages, setStages] = useState<StageItem[]>([]);
  const [ingestion, setIngestion] = useState<IngestionStatusResponse | null>(null);
  const [lastUpload, setLastUpload] = useState<UploadIngestResponse | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const collectionId = useMemo(
    () => normalizeCollection(newCollection || targetCollection || activeCollection || ""),
    [activeCollection, newCollection, targetCollection],
  );

  const updateAll = (patch: Partial<QueueItem>) => {
    setQueue((items) => items.map((item) => ({ ...item, ...patch })));
  };

  const runStageAnimation = () => {
    const order = ["uploading", "parsing", "chunking", "embedding", "indexing"];
    let index = 0;
    setStages(setStage(BASE_STAGES, order[index]));
    const id = window.setInterval(() => {
      index += 1;
      if (index >= order.length) {
        window.clearInterval(id);
        return;
      }
      setStages(setStage(BASE_STAGES, order[index]));
    }, 900);
    return () => window.clearInterval(id);
  };

  const handleFiles = useCallback(
    async (files: File[], validationErrors: string[]) => {
      setErrors(validationErrors);
      setIngestion(null);
      setLastUpload(null);
      if (!files.length) return;

      if (!collectionId) {
        setErrors((items) => [...items, "Choose or create a collection before uploading."]);
        return;
      }

      setBusy(true);
      setQueue(
        files.map((file) => ({
          id: `${file.name}-${file.lastModified}-${file.size}`,
          name: file.name,
          progress: 0,
          status: "uploading",
          message: "uploading",
        })),
      );

      const stopStages = runStageAnimation();
      try {
        const result = await uploadPdfs(collectionId, files, {
          force,
          onProgress: (pct) =>
            updateAll({
              progress: Math.min(pct, 95),
              status: pct >= 100 ? "ingesting" : "uploading",
              message: pct >= 100 ? "ingesting" : "uploading",
            }),
        });

        stopStages();
        setLastUpload(result);
        setIngestion(result.ingestion);
        setStages(completeStages(result.ingestion?.status === "failed"));
        setQueue((items) =>
          items.map((item) => {
            const fileResult = result.files.find((file) => file.original_name === item.name);
            if (!fileResult || fileResult.status === "error") {
              return {
                ...item,
                progress: 100,
                status: "error",
                message: fileResult?.message ?? "Upload failed",
              };
            }
            return {
              ...item,
              progress: 100,
              status: result.ingestion?.status === "failed" ? "error" : "done",
              message:
                result.ingestion?.status === "failed"
                  ? "ingestion failed"
                  : "indexed",
            };
          }),
        );
        setActiveCollection(result.collection);
        setTargetCollection(result.collection);
        setNewCollection("");
        await refresh();
      } catch (error) {
        stopStages();
        setStages(completeStages(true));
        updateAll({
          progress: 100,
          status: "error",
          message: error instanceof Error ? error.message : "Upload failed",
        });
      } finally {
        setBusy(false);
      }
    },
    [collectionId, force, refresh, setActiveCollection],
  );

  return (
    <>
      <TopBar
        title="Upload panel"
        subtitle="Drop PDFs, create collections, and index notes without touching the CLI"
      />
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <div className="mx-auto max-w-5xl space-y-6">
          <GlassPanel className="p-5 lg:p-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
              <div>
                <p className="mb-2 text-sm font-medium text-slate-200">
                  Existing collection
                </p>
                <Select
                  value={targetCollection || activeCollection || undefined}
                  onValueChange={(value) => {
                    setTargetCollection(value);
                    setNewCollection("");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select collection" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((collection) => (
                      <SelectItem key={collection.id} value={collection.id}>
                        {collection.display_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-slate-200">
                  New collection
                </p>
                <Input
                  value={newCollection}
                  onChange={(event) => setNewCollection(event.target.value)}
                  placeholder="e.g. operating systems"
                />
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                <Switch checked={force} onCheckedChange={setForce} />
                <div>
                  <p className="text-sm text-slate-200">Force</p>
                  <p className="text-xs text-slate-500">Overwrite existing PDFs</p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge variant="muted">
                Target: {collectionId || "none"}
              </Badge>
              {newCollection ? (
                <Badge variant="default">
                  <FolderPlus className="mr-1 h-3 w-3" />
                  creates folder
                </Badge>
              ) : null}
            </div>
          </GlassPanel>

          <DropZone onFiles={(files, errs) => void handleFiles(files, errs)} disabled={busy} />

          {errors.length ? (
            <GlassPanel className="p-4">
              <ul className="space-y-1 font-mono text-xs text-rose-300/90">
                {errors.map((error) => (
                  <li key={error}>&gt; {error}</li>
                ))}
              </ul>
            </GlassPanel>
          ) : null}

          {!queue.length && !busy ? (
            <EmptyState
              icon={FileText}
              title="No uploads queued"
              description="Choose a collection, drop PDFs here, and the backend will index them into Chroma automatically."
              className="rounded-2xl border border-white/10 bg-white/[0.025]"
            />
          ) : null}

          <UploadQueue items={queue} stages={stages} />

          {ingestion || lastUpload ? (
            <GlassPanel className="p-6">
              <div className="flex flex-wrap items-center gap-3">
                <Badge
                  variant={
                    ingestion?.status === "completed" ? "success" : "warning"
                  }
                >
                  {ingestion?.status ?? "upload_only"}
                </Badge>
                {ingestion ? (
                  <p className="text-sm text-slate-300">
                    processed {ingestion.documents_processed} · skipped{" "}
                    {ingestion.documents_skipped} · chunks {ingestion.chunks_indexed}
                  </p>
                ) : null}
              </div>
              {ingestion?.errors.length ? (
                <ul className="mt-4 space-y-1 font-mono text-xs text-rose-300/90">
                  {ingestion.errors.map((err) => (
                    <li key={err}>&gt; {err}</li>
                  ))}
                </ul>
              ) : null}
              <Button
                className="mt-4"
                variant="outline"
                size="sm"
                disabled={!collectionId || busy}
                onClick={() => {
                  setQueue([]);
                  setStages([]);
                  setIngestion(null);
                  setLastUpload(null);
                  setErrors([]);
                }}
              >
                <RefreshCw className="h-4 w-4" />
                Ready for next upload
              </Button>
            </GlassPanel>
          ) : null}
        </div>
      </div>
    </>
  );
}
