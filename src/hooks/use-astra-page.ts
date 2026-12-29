"use client";

import { usePathname } from "next/navigation";
import { pageFor, type AstraPage } from "@/lib/astra-chat/page";
import { useAstraPageStore } from "@/stores/astra-page-store";

/** The console page Astra is told about, and a way to leave it out. */
export function useAstraPage(app: "admin" | "center"): {
  page: AstraPage | null;
  hide: () => void;
} {
  const pathname = usePathname();
  const record = useAstraPageStore((s) => s.record);
  const hidden = useAstraPageStore((s) => s.hiddenPath === pathname);
  const hidePath = useAstraPageStore((s) => s.hide);
  return {
    page: hidden ? null : pageFor(app, pathname, record),
    hide: () => hidePath(pathname),
  };
}
