import { create } from "zustand";

import type { Citation } from "@/lib/api/types";

export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  citations?: Citation[];
  model?: string;
  isStreaming?: boolean;
  error?: string;
}

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  retrievalPreview: Citation[];
  selectedCitationId: string | null;
  addMessage: (msg: Omit<ChatMessage, "id" | "createdAt">) => string;
  updateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  setLoading: (v: boolean) => void;
  setRetrievalPreview: (citations: Citation[]) => void;
  setSelectedCitation: (id: string | null) => void;
  clearChat: () => void;
}

let seq = 0;
function nextId() {
  seq += 1;
  return `msg-${Date.now()}-${seq}`;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isLoading: false,
  retrievalPreview: [],
  selectedCitationId: null,
  addMessage: (msg) => {
    const id = nextId();
    set((s) => ({
      messages: [
        ...s.messages,
        { ...msg, id, createdAt: Date.now() },
      ],
    }));
    return id;
  },
  updateMessage: (id, patch) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, ...patch } : m,
      ),
    })),
  setLoading: (isLoading) => set({ isLoading }),
  setRetrievalPreview: (retrievalPreview) => set({ retrievalPreview }),
  setSelectedCitation: (selectedCitationId) => set({ selectedCitationId }),
  clearChat: () =>
    set({
      messages: [],
      retrievalPreview: [],
      selectedCitationId: null,
      isLoading: false,
    }),
}));
