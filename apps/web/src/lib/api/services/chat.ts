import { apiBaseUrl, apiRequest } from "@/lib/api/client";
import type { ChatRequest, ChatResponse } from "@/lib/api/types";
import { ApiError } from "@/lib/api/types";

export function sendChatMessage(
  payload: ChatRequest,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  return apiRequest<ChatResponse>("/chat", {
    method: "POST",
    body: payload,
    signal,
  });
}

type StreamHandlers = {
  onToken?: (content: string) => void;
  onComplete?: (response: ChatResponse) => void;
  onError?: (error: Error) => void;
  signal?: AbortSignal;
};

type StreamEvent = {
  event: string;
  data: string;
};

function parseSseEvents(buffer: string): {
  events: StreamEvent[];
  remainder: string;
} {
  const normalized = buffer.replace(/\r\n/g, "\n");
  const parts = normalized.split("\n\n");
  const remainder = parts.pop() ?? "";
  const events = parts
    .map((part) => {
      let event = "message";
      const dataLines: string[] = [];
      for (const line of part.split("\n")) {
        if (line.startsWith("event:")) {
          event = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).trimStart());
        }
      }
      return { event, data: dataLines.join("\n") };
    })
    .filter((item) => item.data || item.event === "done");

  return { events, remainder };
}

export async function streamChatMessage(
  payload: ChatRequest,
  handlers: StreamHandlers,
): Promise<ChatResponse> {
  if (!payload.stream) {
    const response = await sendChatMessage(payload, handlers.signal);
    handlers.onToken?.(response.answer);
    handlers.onComplete?.(response);
    return response;
  }

  const response = await fetch(`${apiBaseUrl()}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: handlers.signal,
    cache: "no-store",
  });

  if (!response.ok || !response.body) {
    let message = `Request failed (${response.status})`;
    try {
      const parsed = (await response.json()) as { message?: string; error?: string };
      message = parsed.message ?? parsed.error ?? message;
    } catch {
      // Keep the generic message if the stream failed before JSON was available.
    }
    throw new ApiError(message, response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let answer = "";
  let finalResponse: ChatResponse | null = null;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parsed = parseSseEvents(buffer);
      buffer = parsed.remainder;

      for (const item of parsed.events) {
        if (item.event === "token") {
          const payload = JSON.parse(item.data) as { token?: string };
          if (payload.token) {
            answer += payload.token;
            handlers.onToken?.(answer);
          }
        } else if (item.event === "final") {
          finalResponse = JSON.parse(item.data) as ChatResponse;
          if (finalResponse.answer !== answer) {
            answer = finalResponse.answer;
            handlers.onToken?.(answer);
          }
          handlers.onComplete?.(finalResponse);
        } else if (item.event === "error") {
          const payload = JSON.parse(item.data) as { message?: string };
          throw new Error(payload.message ?? "Chat stream failed");
        }
      }
    }
  } catch (error) {
    if (handlers.signal?.aborted) {
      throw error;
    }
    const normalized = error instanceof Error ? error : new Error("Chat stream failed");
    handlers.onError?.(normalized);
    throw normalized;
  } finally {
    reader.releaseLock();
  }

  if (!finalResponse) {
    throw new Error("Chat stream ended before completion");
  }

  return finalResponse;
}
