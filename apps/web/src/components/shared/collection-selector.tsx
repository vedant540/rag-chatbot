"use client";

import { FolderKanban } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/stores/app-store";

export function CollectionSelector({ compact }: { compact?: boolean }) {
  const collections = useAppStore((s) => s.collections);
  const activeCollection = useAppStore((s) => s.activeCollection);
  const setActiveCollection = useAppStore((s) => s.setActiveCollection);

  if (!collections.length) {
    return <Skeleton className={compact ? "h-9 w-36" : "h-10 w-full"} />;
  }

  return (
    <Select
      value={activeCollection ?? collections[0]?.id}
      onValueChange={setActiveCollection}
    >
      <SelectTrigger
        className={compact ? "h-9 w-44 bg-white/[0.04]" : "bg-white/[0.04]"}
      >
        <div className="flex items-center gap-2 truncate">
          <FolderKanban className="h-4 w-4 shrink-0 text-cyan-400" />
          <SelectValue placeholder="Collection" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {collections.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.display_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
