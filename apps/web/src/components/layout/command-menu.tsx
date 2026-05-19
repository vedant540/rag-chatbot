"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { NAV_ITEMS } from "@/lib/constants";
import { useAppStore } from "@/stores/app-store";
import { useChatStore } from "@/stores/chat-store";

export function CommandMenu() {
  const open = useAppStore((s) => s.commandOpen);
  const setOpen = useAppStore((s) => s.setCommandOpen);
  const clearChat = useChatStore((s) => s.clearChat);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-[12vh] backdrop-blur-sm">
      <Command
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0c0e14]/95 shadow-2xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        <Command.Input
          placeholder="Jump to page or run an action…"
          className="w-full border-b border-white/10 bg-transparent px-4 py-4 text-sm text-slate-100 outline-none placeholder:text-slate-500"
        />
        <Command.List className="max-h-80 overflow-y-auto p-2">
          <Command.Empty className="px-4 py-6 text-sm text-slate-500">
            No results.
          </Command.Empty>
          <Command.Group heading="Navigate" className="px-2 py-1 text-[10px] uppercase tracking-wider text-slate-500">
            {NAV_ITEMS.map((item) => (
              <Command.Item
                key={item.href}
                value={item.label}
                onSelect={() => {
                  router.push(item.href);
                  setOpen(false);
                }}
                className="cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-200 aria-selected:bg-cyan-500/15"
              >
                {item.label}
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Actions" className="px-2 py-1 text-[10px] uppercase tracking-wider text-slate-500">
            <Command.Item
              value="clear chat"
              onSelect={() => {
                clearChat();
                setOpen(false);
              }}
              className="cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-200 aria-selected:bg-cyan-500/15"
            >
              Clear chat history
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
