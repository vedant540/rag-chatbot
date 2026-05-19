"use client";

import { motion } from "framer-motion";
import { CloudUpload, FileText } from "lucide-react";
import { useCallback, useState } from "react";

import { cn } from "@/lib/utils";

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;

export function validatePdfFiles(files: File[]): {
  accepted: File[];
  errors: string[];
} {
  const accepted: File[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      errors.push(`${file.name}: only PDF files are supported`);
      continue;
    }
    if (file.size <= 0) {
      errors.push(`${file.name}: file is empty`);
      continue;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      errors.push(`${file.name}: exceeds 100 MB limit`);
      continue;
    }
    accepted.push(file);
  }

  return { accepted, errors };
}

export function DropZone({
  onFiles,
  disabled,
}: {
  onFiles: (files: File[], errors: string[]) => void;
  disabled?: boolean;
}) {
  const [dragging, setDragging] = useState(false);

  const collectFiles = useCallback(
    (files: File[]) => {
      const result = validatePdfFiles(files);
      onFiles(result.accepted, result.errors);
    },
    [onFiles],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (disabled) return;
      collectFiles(Array.from(e.dataTransfer.files));
    },
    [collectFiles, disabled],
  );

  return (
    <motion.label
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      animate={{
        borderColor: dragging ? "rgba(34,211,238,0.65)" : "rgba(255,255,255,0.14)",
        scale: dragging ? 1.01 : 1,
      }}
      className={cn(
        "glass-surface flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-10 text-center transition-colors lg:p-12",
        "hover:border-cyan-300/35 hover:bg-white/[0.05]",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <input
        type="file"
        accept=".pdf,application/pdf"
        multiple
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          collectFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10 text-cyan-300 shadow-[0_0_42px_rgba(34,211,238,0.15)]">
        {dragging ? <FileText className="h-8 w-8" /> : <CloudUpload className="h-8 w-8" />}
      </div>
      <div>
        <p className="text-lg font-semibold tracking-tight text-slate-100">
          Drop PDFs here
        </p>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
          Upload one or many PDFs, then index them into the selected collection automatically.
        </p>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300/70">
          PDF only · 100 MB max each
        </p>
      </div>
    </motion.label>
  );
}
