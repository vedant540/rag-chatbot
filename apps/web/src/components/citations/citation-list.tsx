"use client";

import { CitationCard } from "@/components/citations/citation-card";
import type { Citation } from "@/lib/api/types";

export function CitationList({
  citations,
  selectedId,
  onSelect,
}: {
  citations: Citation[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  if (!citations.length) return null;

  return (
    <div className="space-y-3">
      {citations.map((c) => (
        <CitationCard
          key={c.chroma_id}
          citation={c}
          selected={selectedId === c.id}
          onToggle={() => onSelect?.(c.id)}
        />
      ))}
    </div>
  );
}
