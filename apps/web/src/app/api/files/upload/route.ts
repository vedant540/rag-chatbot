import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

import { collectionDir, resolveRepoRoot } from "@/lib/rag-paths";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const collection = String(form.get("collection") ?? "").toLowerCase();
    const file = form.get("file");

    if (!collection || !/^[a-z0-9_-]+$/.test(collection)) {
      return NextResponse.json(
        { error: "Invalid collection id" },
        { status: 400 },
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing PDF file" }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 },
      );
    }

    const repoRoot = resolveRepoRoot();
    const dir = collectionDir(repoRoot, collection);
    fs.mkdirSync(dir, { recursive: true });

    const safeName = path.basename(file.name).replace(/[^\w.\- ]/g, "_");
    const dest = path.join(dir, safeName);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(dest, buffer);

    return NextResponse.json({
      ok: true,
      filename: safeName,
      path: dest,
      collection,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
