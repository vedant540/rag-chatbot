import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

import { collectionDir, resolveRepoRoot } from "@/lib/rag-paths";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ collection: string; filename: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { collection, filename } = await context.params;
    const slug = collection.toLowerCase();

    if (!/^[a-z0-9_-]+$/.test(slug)) {
      return NextResponse.json(
        { error: "Invalid collection id" },
        { status: 400 },
      );
    }

    const safeName = path.basename(decodeURIComponent(filename));
    const repoRoot = resolveRepoRoot();
    const filePath = path.join(collectionDir(repoRoot, slug), safeName);

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    fs.unlinkSync(filePath);

    return NextResponse.json({
      ok: true,
      filename: safeName,
      collection: slug,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
