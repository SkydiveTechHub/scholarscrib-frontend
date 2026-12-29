import { parseSource } from "@/lib/astra-chat/sources";
import type { TutorToolCall } from "./types";

export function parseTool(raw: unknown): TutorToolCall | null {
  if (!raw || typeof raw !== "object") return null;
  const tool = raw as Record<string, unknown>;
  if (typeof tool.id !== "string" || tool.id === "") return null;
  if (typeof tool.name !== "string" || tool.name === "") return null;
  if (
    tool.phase !== "running" &&
    tool.phase !== "done" &&
    tool.phase !== "failed"
  ) {
    return null;
  }
  if (typeof tool.summary !== "string") return null;
  const source = parseSource(tool.source);
  return {
    id: tool.id,
    name: tool.name,
    phase: tool.phase,
    summary: tool.summary,
    ...(source ? { source } : {}),
  };
}

export function parseToolList(raw: unknown): TutorToolCall[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const tools = raw
    .map(parseTool)
    .filter((tool): tool is TutorToolCall => tool != null);
  return tools.length > 0 ? tools : undefined;
}
