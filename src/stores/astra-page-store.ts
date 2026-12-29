"use client";

import { create } from "zustand";
import type { AstraRecord } from "@/lib/astra-chat/page";

// The record open in the admin or center console (see ./README.md: only
// effects and event handlers write here, never the server).
type AstraPageStore = {
  record: AstraRecord | null;
  /** The path whose page the reader chose not to share with Astra. */
  hiddenPath: string | null;
  setRecord: (record: AstraRecord | null) => void;
  hide: (path: string) => void;
};

export const useAstraPageStore = create<AstraPageStore>()((set) => ({
  record: null,
  hiddenPath: null,
  setRecord: (record) => set({ record }),
  hide: (path) => set({ hiddenPath: path }),
}));
