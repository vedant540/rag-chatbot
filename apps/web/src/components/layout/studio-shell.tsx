"use client";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { CommandMenu } from "@/components/layout/command-menu";
import { useCollections } from "@/hooks/use-collections";
import { useHealth } from "@/hooks/use-health";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

export function StudioShell({ children }: { children: React.ReactNode }) {
  useHealth();
  useCollections();
  useKeyboardShortcuts();

  return (
    <div className="flex h-screen overflow-hidden bg-[#05060a] text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(34,211,238,0.12),transparent_42%),radial-gradient(ellipse_at_bottom_right,rgba(124,58,237,0.08),transparent_45%)]" />
      <div className="pointer-events-none fixed inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.45)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.45)_1px,transparent_1px)] [background-size:56px_56px]" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent" />
      <AppSidebar />
      <main className="relative z-10 flex min-w-0 flex-1 flex-col">{children}</main>
      <CommandMenu />
    </div>
  );
}
