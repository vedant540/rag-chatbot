import fs from "node:fs";
import path from "node:path";

const MARKER = ".rag-root";

export function resolveRepoRoot(): string {
  const env = process.env.RAG_ROOT;
  if (env) {
    const resolved = path.resolve(env);
    if (fs.existsSync(resolved)) return resolved;
  }

  let current = process.cwd();
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(current, MARKER))) return current;
    if (fs.existsSync(path.join(current, "packages", "rag-core"))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }

  return path.resolve(process.cwd(), "../..");
}

export function collectionDir(repoRoot: string, collectionId: string): string {
  const slug = collectionId.toLowerCase().replace(/[^a-z0-9_-]/g, "");
  return path.join(repoRoot, "data", "documents", slug);
}
