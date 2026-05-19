"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";

import { MessageBubble } from "@/components/chat/message-bubble";
import { EmptyState } from "@/components/shared/empty-state";
import { RetroTerminal } from "@/components/shared/retro-terminal";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ChatMessage } from "@/stores/chat-store";

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!messages.length) {
    return (
      <div className="mx-auto flex h-full w-full max-w-3xl flex-col justify-center gap-8 p-6">
        <EmptyState
          icon={Sparkles}
          title="Ask from your indexed notes"
          description="Grounded answers appear here with citations, confidence signals, and expandable source context."
        />
        <RetroTerminal
          lines={[
            "nexus-rag init --grounded",
            "awaiting query...",
            "collection: active",
          ]}
          className="mx-auto w-full max-w-lg"
        />
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 pb-8 lg:px-6">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        <div ref={endRef} />
      </div>
    </ScrollArea>
  );
}
