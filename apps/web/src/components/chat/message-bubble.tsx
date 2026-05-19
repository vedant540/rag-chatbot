"use client";

import { motion } from "framer-motion";
import { Bot, Sparkles, User } from "lucide-react";

import { CitationList } from "@/components/citations/citation-list";
import { MarkdownContent } from "@/components/chat/markdown-content";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatMessage } from "@/stores/chat-store";
import { cn } from "@/lib/utils";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const isAssistantThinking = message.isStreaming && !message.content;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22 }}
      className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
    >
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
          isUser
            ? "border-violet-500/30 bg-violet-500/15 text-violet-200"
            : "border-cyan-500/30 bg-cyan-500/10 text-cyan-200 shadow-[0_0_28px_rgba(34,211,238,0.09)]",
        )}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={cn(
          "max-w-[min(760px,88%)] rounded-2xl border px-4 py-3 shadow-[0_18px_55px_rgba(0,0,0,0.18)]",
          isUser
            ? "border-violet-500/20 bg-violet-500/10 text-slate-100"
            : "border-white/10 bg-white/[0.045] text-slate-200 backdrop-blur-xl",
        )}
      >
        {isAssistantThinking ? (
          <div className="space-y-3 py-1">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300/80">
              <Sparkles className="h-3.5 w-3.5" />
              Thinking
            </div>
            <div className="retrieval-progress flex gap-1.5">
              <span className="h-1.5 w-16 rounded-full bg-cyan-300/60" />
              <span className="h-1.5 w-24 rounded-full bg-violet-300/45" />
              <span className="h-1.5 w-14 rounded-full bg-cyan-300/50" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ) : isUser ? (
          <p className="text-sm leading-relaxed text-slate-100">{message.content}</p>
        ) : (
          <MarkdownContent
            content={message.content}
            className={cn(message.isStreaming && "typing-caret")}
          />
        )}
        {message.model ? (
          <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-slate-500">
            {message.model}
            {message.isStreaming ? " · composing" : ""}
          </p>
        ) : null}
        {!isUser && message.citations?.length ? (
          <div className="mt-4 border-t border-white/5 pt-4">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-cyan-400/70">
              Sources
            </p>
            <CitationList citations={message.citations} />
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
