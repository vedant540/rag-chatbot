"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { NAV_ITEMS } from "@/lib/constants";
import { useAppStore } from "@/stores/app-store";

export function useKeyboardShortcuts() {
  const router = useRouter();
  const setCommandOpen = useAppStore((s) => s.setCommandOpen);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;

      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      if (meta && e.key === "\\") {
        e.preventDefault();
        toggleSidebar();
        return;
      }

      if (meta && e.shiftKey) {
        const key = e.key.toUpperCase();
        const item = NAV_ITEMS.find((n) => n.shortcut === key);
        if (item) {
          e.preventDefault();
          router.push(item.href);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, setCommandOpen, toggleSidebar]);
}
