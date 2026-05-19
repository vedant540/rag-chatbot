"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Terminal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05060a] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,238,0.18),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(167,139,250,0.12),transparent_35%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-20">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-xs uppercase tracking-[0.35em] text-cyan-400/80"
        >
          milestone · m4
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mt-4 max-w-3xl text-5xl font-semibold tracking-tight md:text-6xl"
        >
          {APP_NAME}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6 max-w-xl text-lg text-slate-400"
        >
          {APP_TAGLINE}. A cinematic console blending retro terminal craft with
          modern SaaS polish — citations, collections, and grounded answers.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-10 flex flex-wrap gap-4"
        >
          <Button asChild size="lg">
            <Link href="/dashboard">
              Enter console
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <Link href="/chat">Open chat</Link>
          </Button>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-16 grid gap-4 md:grid-cols-3"
        >
          {[
            {
              icon: Terminal,
              title: "Terminal soul",
              text: "Monospace cues, scanlines, and amber hints without sacrificing clarity.",
            },
            {
              icon: Sparkles,
              title: "Grounded answers",
              text: "Every response ships with expandable source chunks and citation cards.",
            },
            {
              icon: ArrowRight,
              title: "Production paths",
              text: "Typed API client, streaming-ready chat, and collection-scoped ingestion.",
            },
          ].map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
            >
              <card.icon className="mb-4 h-6 w-6 text-cyan-400" />
              <h3 className="font-semibold text-slate-50">{card.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{card.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
