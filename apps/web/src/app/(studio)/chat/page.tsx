"use client";

import { MessageList } from "@/components/chat/message-list";
import { ChatInput } from "@/components/chat/chat-input";
import { TopBar } from "@/components/layout/top-bar";
import { RetrievalPreviewPanel } from "@/components/retrieval/retrieval-preview-panel";
import { Button } from "@/components/ui/button";
import { useChat } from "@/hooks/use-chat";

export default function ChatPage() {
  const { messages, isLoading, send, stop, clearChat } = useChat();

  return (
    <>
      <TopBar
        title="Grounded chat"
        subtitle="Answers cite retrieved passages from your active collection"
      />
      <div className="flex min-h-0 flex-1 flex-col gap-0 lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">
            <MessageList messages={messages} />
          </div>
          <div className="shrink-0 border-t border-white/7 bg-black/[0.08] p-3 backdrop-blur-xl lg:p-4">
            <div className="mx-auto mb-2 flex max-w-4xl justify-end">
              <Button variant="ghost" size="sm" onClick={clearChat}>
                Clear session
              </Button>
            </div>
            <div className="mx-auto max-w-4xl">
              <ChatInput onSend={send} onStop={stop} loading={isLoading} />
            </div>
          </div>
        </div>
        <aside className="hidden w-full max-w-[25rem] border-l border-white/7 p-3 lg:block xl:max-w-md xl:p-4">
          <RetrievalPreviewPanel />
        </aside>
      </div>
    </>
  );
}
