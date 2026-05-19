import { apiBaseUrl, bffRequest } from "@/lib/api/client";
import type { UploadIngestResponse } from "@/lib/api/types";

export interface UploadResult {
  ok: boolean;
  filename: string;
  path: string;
  collection: string;
}

export interface DeleteResult {
  ok: boolean;
  filename: string;
  collection: string;
}

export function uploadPdfs(
  collectionId: string,
  files: File[],
  options?: {
    force?: boolean;
    onProgress?: (pct: number) => void;
  },
): Promise<UploadIngestResponse> {
  const form = new FormData();
  form.append("collection", collectionId);
  form.append("force", String(options?.force ?? false));
  for (const file of files) {
    form.append("files", file);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${apiBaseUrl()}/uploads/pdfs`);
    xhr.responseType = "json";

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        options?.onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      const body = xhr.response as UploadIngestResponse | { detail?: string } | null;
      if (xhr.status >= 200 && xhr.status < 300) {
        options?.onProgress?.(100);
        resolve(body as UploadIngestResponse);
        return;
      }
      const message =
        body && "detail" in body && typeof body.detail === "string"
          ? body.detail
          : `Upload failed (${xhr.status})`;
      reject(new Error(message));
    };

    xhr.onerror = () => reject(new Error("Upload failed"));
    xhr.onabort = () => reject(new Error("Upload cancelled"));
    xhr.send(form);
  });
}

export async function uploadPdf(
  collectionId: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<UploadResult> {
  const result = await uploadPdfs(collectionId, [file], { onProgress });
  const saved = result.files.find((item) => item.status === "saved");
  if (!saved) {
    throw new Error(result.files[0]?.message ?? "Upload failed");
  }
  return {
    ok: true,
    filename: saved.filename,
    path: "",
    collection: result.collection,
  };
}

export function deletePdf(collectionId: string, filename: string) {
  return bffRequest<DeleteResult>(
    `/api/files/${encodeURIComponent(collectionId)}/${encodeURIComponent(filename)}`,
    { method: "DELETE" },
  );
}
