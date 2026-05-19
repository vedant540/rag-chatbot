"use client";

import { useCallback, useRef } from "react";

import { streamChatMessage } from "@/lib/api/services/chat";
import { useAppStore } from "@/stores/app-store";
import { useChatStore } from "@/stores/chat-store";

export function useChat() {
  const activeCollection = useAppStore((s) => s.activeCollection);
  const topK = useAppStore((s) => s.topK);
  const {
    messages,
    isLoading,
    addMessage,
    updateMessage,
    setLoading,
    setRetrievalPreview,
    clearChat,
  } = useChatStore();
  const abortRef = useRef<AbortController | null>(null);
  const streamingMessageRef = useRef<string | null>(null);

  const send = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed || isLoading) return;

      if (!activeCollection) {
        addMessage({
          role: "assistant",
          content: "Select a collection before asking a question.",
          error: "no_collection",
        });
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      addMessage({ role: "user", content: trimmed });
      const assistantId = addMessage({
        role: "assistant",
        content: "",
        isStreaming: true,
      });
      streamingMessageRef.current = assistantId;

      setLoading(true);

      try {
        const response = await streamChatMessage(
          {
            collection_id: activeCollection,
            query: trimmed,
            top_k: topK,
            stream: true,
          },
          {
            signal: controller.signal,
            onToken: (partial) => {
              updateMessage(assistantId, {
                content: partial,
                isStreaming: true,
              });
            },
            onComplete: (final) => {
              updateMessage(assistantId, {
                content: final.answer,
                citations: final.citations,
                model: final.model,
                isStreaming: false,
              });
              setRetrievalPreview(final.citations);
            },
          },
        );

        if (!controller.signal.aborted) {
          updateMessage(assistantId, {
            content: response.answer,
            citations: response.citations,
            model: response.model,
            isStreaming: false,
          });
          setRetrievalPreview(response.citations);
        }
      } catch (e) {
        if (controller.signal.aborted) {
          updateMessage(assistantId, {
            isStreaming: false,
            error: "request_cancelled",
          });
          return;
        }
        const msg = e instanceof Error ? e.message : "Chat request failed";
        updateMessage(assistantId, {
          content: msg,
          isStreaming: false,
          error: "request_failed",
        });
      } finally {
        setLoading(false);
        if (streamingMessageRef.current === assistantId) {
          streamingMessageRef.current = null;
        }
      }
    },
    [
      activeCollection,
      topK,
      isLoading,
      addMessage,
      updateMessage,
      setLoading,
      setRetrievalPreview,
    ],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    if (streamingMessageRef.current) {
      updateMessage(streamingMessageRef.current, {
        isStreaming: false,
        error: "request_cancelled",
      });
      streamingMessageRef.current = null;
    }
    setLoading(false);
  }, [setLoading, updateMessage]);

  return {
    messages,
    isLoading,
    send,
    stop,
    clearChat,
    activeCollection,
  };
}
