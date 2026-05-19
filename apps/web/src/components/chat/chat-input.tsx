"use client";

import { motion } from "framer-motion";
import { ArrowUp, Square } from "lucide-react";
import { useState, KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function ChatInput({
  onSend,
  onStop,
  disabled,
  loading,
}: {
  onSend: (text: string) => void;
  onStop?: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const [value, setValue] = useState("");

  const submit = () => {
    if (!value.trim() || disabled || loading) return;
    onSend(value);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <motion.div
      layout
      className={cn(
        "rounded-2xl border border-white/10 bg-black/35 p-3 shadow-[0_18px_60px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition-all",
        "focus-within:border-cyan-400/35 focus-within:shadow-[0_18px_70px_rgba(0,0,0,0.3),0_0_35px_rgba(34,211,238,0.08)]",
      )}
    >
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Ask grounded questions about your notes..."
        disabled={disabled}
        className="min-h-[68px] resize-none border-0 bg-transparent text-[15px] leading-6 placeholder:text-slate-500 focus-visible:ring-0"
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] text-slate-500">
          Enter send · Shift+Enter newline
        </p>
        {loading ? (
          <Button size="icon" variant="secondary" onClick={onStop} aria-label="Stop">
            <Square className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            size="icon"
            onClick={submit}
            disabled={disabled || !value.trim()}
            aria-label="Send"
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
}
