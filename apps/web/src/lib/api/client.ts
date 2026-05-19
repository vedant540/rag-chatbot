import type { ApiErrorBody } from "@/lib/api/types";
import { ApiError } from "@/lib/api/types";

function getBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
  return url.replace(/\/$/, "");
}

export function apiBaseUrl(): string {
  return getBaseUrl();
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  params?: Record<string, string | boolean | number | undefined>;
  signal?: AbortSignal;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, params, signal } = options;
  const url = new URL(path.startsWith("http") ? path : `${getBaseUrl()}${path}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: HeadersInit = {};
  let payload: string | undefined;
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const response = await fetch(url.toString(), {
    method,
    headers,
    body: payload,
    signal,
    cache: "no-store",
  });

  const text = await response.text();
  let parsed: ApiErrorBody & T | null = null;
  if (text) {
    try {
      parsed = JSON.parse(text) as ApiErrorBody & T;
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const message =
      parsed?.error ??
      parsed?.message ??
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status, parsed ?? undefined);
  }

  return (parsed ?? ({} as T)) as T;
}

export async function bffRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, { ...init, cache: "no-store" });
  const text = await response.text();
  let parsed: (ApiErrorBody & T) | null = null;
  if (text) {
    try {
      parsed = JSON.parse(text) as ApiErrorBody & T;
    } catch {
      parsed = null;
    }
  }
  if (!response.ok) {
    throw new ApiError(
      parsed?.error ?? parsed?.message ?? `BFF error (${response.status})`,
      response.status,
      parsed ?? undefined,
    );
  }
  return (parsed ?? ({} as T)) as T;
}
