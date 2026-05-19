"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Upload,
  Library,
} from "lucide-react";

import { CollectionSelector } from "@/components/shared/collection-selector";
import { APP_NAME, NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

const ICONS = {
  Dashboard: LayoutDashboard,
  Chat: MessageSquare,
  Library,
  Upload,
  Settings,
} as const;

export function AppSidebar() {
  const pathname = usePathname();
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="relative z-20 flex h-full shrink-0 flex-col border-r border-white/10 bg-[#070b13]/82 shadow-[18px_0_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl"
    >
      <div className="flex items-center justify-between gap-2 p-4">
        {!collapsed ? (
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300/80">
              sys://rag
            </p>
            <p className="text-sm font-semibold tracking-tight text-slate-50">{APP_NAME}</p>
          </div>
        ) : (
          <span className="mx-auto rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 font-mono text-xs text-cyan-300">
            NX
          </span>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-slate-400 transition-all hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/8 hover:text-slate-100"
          aria-label="Toggle sidebar"
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
        </button>
      </div>

      {!collapsed ? (
        <div className="px-4 pb-4">
          <CollectionSelector />
        </div>
      ) : null}

      <nav className="flex-1 space-y-1 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.label as keyof typeof ICONS] ?? LayoutDashboard;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200",
                active
                  ? "bg-cyan-500/15 text-cyan-100 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.25),0_10px_28px_rgba(34,211,238,0.08)]"
                  : "text-slate-400 hover:translate-x-0.5 hover:bg-white/6 hover:text-slate-100",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed ? <span>{item.label}</span> : null}
              {!collapsed ? (
                <span className="ml-auto font-mono text-[10px] text-slate-600">
                  Cmd+{item.shortcut}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {!collapsed ? (
        <div className="m-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 font-mono text-[10px] leading-relaxed text-amber-100/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <p>&gt; kernel: grounded</p>
          <p>&gt; stream: standby</p>
        </div>
      ) : null}
    </motion.aside>
  );
}
