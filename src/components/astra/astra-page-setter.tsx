"use client";

import { useEffect } from "react";
import type { AstraRecord } from "@/lib/astra-chat/page";
import { useAstraPageStore } from "@/stores/astra-page-store";

/** Rendered by a console detail page to tell Astra which record is open. */
export function AstraPageSetter({ type, id, label }: AstraRecord) {
  const setRecord = useAstraPageStore((s) => s.setRecord);
  useEffect(() => {
    setRecord({ type, id, label });
    return () => setRecord(null);
  }, [type, id, label, setRecord]);
  return null;
}
