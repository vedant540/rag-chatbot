"use client";

import { Command } from "lucide-react";

import { CollectionSelector } from "@/components/shared/collection-selector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const setCommandOpen = useAppStore((s) => s.setCommandOpen);
  const health = useAppStore((s) => s.health);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/7 bg-black/[0.08] px-5 py-4 backdrop-blur-xl lg:px-6">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight text-slate-50 lg:text-xl">{title}</h1>
        {subtitle ? <p className="mt-0.5 text-sm leading-5 text-slate-400">{subtitle}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <CollectionSelector compact />
        <Badge variant={health?.status === "ok" ? "success" : "warning"}>
          {health?.status ?? "offline"}
        </Badge>
        <Button variant="secondary" size="sm" onClick={() => setCommandOpen(true)}>
          <Command className="mr-2 h-4 w-4" />
          Command
          <kbd className="ml-2 rounded border border-white/10 px-1.5 font-mono text-[10px]">
            ⌘K
          </kbd>
        </Button>
      </div>
    </header>
  );
}
