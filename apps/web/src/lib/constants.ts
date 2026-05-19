export const APP_NAME = "Nexus RAG";
export const APP_TAGLINE = "Grounded intelligence over your notes";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", shortcut: "D" },
  { href: "/chat", label: "Chat", shortcut: "C" },
  { href: "/documents", label: "Library", shortcut: "L" },
  { href: "/upload", label: "Upload", shortcut: "U" },
  { href: "/settings", label: "Settings", shortcut: "S" },
] as const;

export const DEFAULT_TOP_K = 8;
