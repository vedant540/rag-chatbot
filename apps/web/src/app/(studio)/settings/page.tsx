"use client";

import { TopBar } from "@/components/layout/top-bar";
import { GlassPanel } from "@/components/shared/glass-panel";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useHealth } from "@/hooks/use-health";
import { useAppStore } from "@/stores/app-store";
import { apiBaseUrl } from "@/lib/api/client";
import { DEFAULT_TOP_K } from "@/lib/constants";

export default function SettingsPage() {
  const { health, refresh } = useHealth();
  const topK = useAppStore((s) => s.topK);
  const setTopK = useAppStore((s) => s.setTopK);

  return (
    <>
      <TopBar title="Settings" subtitle="Runtime configuration and API connectivity" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-2xl space-y-6">
          <GlassPanel className="space-y-6 p-6">
            <div>
              <p className="text-sm font-medium text-slate-200">API endpoint</p>
              <p className="mt-1 text-xs text-slate-500">
                Configure via NEXT_PUBLIC_API_URL in .env.local
              </p>
              <Input className="mt-3 font-mono text-xs" readOnly value={apiBaseUrl()} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-200">Retrieval top K</p>
              <Input
                className="mt-3 w-32"
                type="number"
                min={1}
                max={50}
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value) || DEFAULT_TOP_K)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-200">Cinematic motion</p>
                <p className="text-xs text-slate-500">UI animations (local preference)</p>
              </div>
              <Switch defaultChecked />
            </div>
            <button
              type="button"
              onClick={() => void refresh()}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              Re-check backend health
            </button>
          </GlassPanel>
          {health ? (
            <GlassPanel className="p-6 font-mono text-xs text-slate-400">
              <p>llm: {health.llm_provider} / {health.llm_model}</p>
              <p className="mt-2">embed: {health.embedding_model}</p>
              <p className="mt-2">root: {health.rag_root}</p>
            </GlassPanel>
          ) : null}
        </div>
      </div>
    </>
  );
}
