"use client";

import { motion } from "framer-motion";
import { Database, FileStack, MessageSquare, Zap } from "lucide-react";
import Link from "next/link";

import { TopBar } from "@/components/layout/top-bar";
import { GlassPanel } from "@/components/shared/glass-panel";
import { RetroTerminal } from "@/components/shared/retro-terminal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollections } from "@/hooks/use-collections";
import { useDocuments } from "@/hooks/use-documents";
import { useAppStore } from "@/stores/app-store";

export default function DashboardPage() {
  const health = useAppStore((s) => s.health);
  const activeCollection = useAppStore((s) => s.activeCollection);
  const { collections } = useCollections();
  const { documents } = useDocuments(activeCollection);

  const stats = [
    {
      label: "Collections",
      value: collections.length,
      icon: Database,
    },
    {
      label: "Documents",
      value: documents.length,
      icon: FileStack,
    },
    {
      label: "Model",
      value: health?.llm_model ?? "—",
      icon: Zap,
    },
    {
      label: "Embeddings",
      value: health?.embedding_model?.split("/").pop() ?? "—",
      icon: MessageSquare,
    },
  ];

  return (
  <>
      <TopBar
        title="Dashboard"
        subtitle="System overview and quick paths into your knowledge console"
      />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    {s.label}
                  </p>
                  <s.icon className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="mt-3 truncate text-2xl font-semibold text-slate-50">
                  {s.value}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <GlassPanel className="p-6">
            <CardHeader className="p-0">
              <CardTitle>Quick launch</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 flex flex-wrap gap-3 p-0">
              <Button asChild>
                <Link href="/chat">Start grounded chat</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/upload">Upload PDFs</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/documents">Browse library</Link>
              </Button>
            </CardContent>
          </GlassPanel>
          <GlassPanel className="p-6">
            <RetroTerminal
              lines={[
                `status: ${health?.status ?? "unknown"}`,
                `provider: ${health?.llm_provider ?? "—"}`,
                `collection: ${activeCollection ?? "none"}`,
                `rag_root: ${health?.rag_root?.split(/[/\\]/).pop() ?? "—"}`,
              ]}
            />
          </GlassPanel>
        </div>
      </div>
    </>
  );
}
