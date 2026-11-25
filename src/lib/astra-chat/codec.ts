/**
 * The admin and center Astra chats read the same wire format. This is that
 * reader, built once and parameterised by how each app parses its own approval
 * cards (their editable fields differ). `createAstraCodec` returns the decoders
 * each app re-exports.
 */
import { z } from "zod";
import { parseA2uiMessages } from "@/lib/a2ui/messages";
import type { SseFrame } from "@/lib/tutor/sse";
import type {
  ActiveRun,
  AstraMessage,
  AstraProposal,
  AstraSettled,
  AstraStreamEvent,
  AstraThread,
  AstraThreadSummary,
  AstraTool,
} from "./types";

/** How one app parses its approval cards. */
export type ProposalCodec = {
  parseProposal: (raw: unknown) => AstraProposal | null;
  parseSettled: (raw: unknown) => AstraSettled | null;
  pendingProposal: (raw: unknown) => AstraProposal | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function readTool(raw: unknown): AstraTool | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== "string" || raw.id === "") return null;
  if (typeof raw.name !== "string" || raw.name === "") return null;
  if (raw.phase !== "running" && raw.phase !== "done" && raw.phase !== "failed") return null;
  return {
    id: raw.id,
    name: raw.name,
    phase: raw.phase,
    summary: typeof raw.summary === "string" ? raw.summary : "",
  };
}

const message = z
  .object({
    id: z.string(),
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })
  .passthrough();

const RUN_FAILED: AstraStreamEvent = {
  type: "error",
  code: "UNAVAILABLE",
  message: "Astra couldn't finish that reply. Please try again.",
};

const MALFORMED: AstraStreamEvent = {
  type: "error",
  code: "UNAVAILABLE",
  message: "Astra's reply got scrambled. Please try again.",
};

const KNOWN = new Set([
  "streamStarted",
  "userMessage",
  "status",
  "token",
  "tool",
  "a2ui",
  "assistantMessage",
  "actionProposal",
  "actionExecuted",
  "actionRejected",
  "proposalSettled",
  "done",
]);

function json(data: string): unknown {
  try {
    return JSON.parse(data);
  } catch {
    return undefined;
  }
}

function tool(raw: unknown): AstraTool | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  if (typeof row.id !== "string" || typeof row.name !== "string") return null;
  if (row.phase !== "running" && row.phase !== "done" && row.phase !== "failed") return null;
  return {
    id: row.id,
    name: row.name,
    phase: row.phase,
    summary: typeof row.summary === "string" ? row.summary : "",
  };
}

export function createAstraCodec(p: ProposalCodec) {
  function readActiveRun(raw: unknown): ActiveRun {
    if (!isRecord(raw)) return null;
    if (typeof raw.runId !== "string" || raw.runId === "") return null;
    if (raw.status !== "running" && raw.status !== "paused") return null;
    return { runId: raw.runId, status: raw.status };
  }

  function mapMessage(raw: unknown): AstraMessage | null {
    if (!isRecord(raw)) return null;
    if (typeof raw.id !== "string" || raw.id === "") return null;
    if (raw.role !== "user" && raw.role !== "assistant") return null;
    if (typeof raw.content !== "string") return null;
    const grounded = Array.isArray(raw.groundedOn) ? raw.groundedOn : [];
    let proposal = null;
    let settled = null;
    for (const item of grounded) {
      proposal = p.pendingProposal(item) ?? proposal;
      settled = p.parseSettled(item) ?? settled;
    }
    if (proposal && raw.pendingAction) proposal = p.pendingProposal(raw.pendingAction) ?? proposal;
    if (!proposal && raw.paused === true) proposal = p.pendingProposal(raw.pendingAction);
    const tools = Array.isArray(raw.tools)
      ? raw.tools.map(readTool).filter((tool): tool is AstraTool => tool != null)
      : [];
    const a2ui = parseA2uiMessages(raw.a2ui);
    return {
      id: raw.id,
      role: raw.role,
      text: raw.content,
      ...(tools.length > 0 ? { tools } : {}),
      ...(a2ui ? { a2ui } : {}),
      ...(proposal ? { proposal } : {}),
      ...(settled && !proposal ? { settled } : {}),
    };
  }

  function readSummary(raw: unknown): AstraThreadSummary | null {
    if (!isRecord(raw) || typeof raw.id !== "string" || raw.id === "") return null;
    return {
      id: raw.id,
      title: typeof raw.title === "string" ? raw.title : null,
      updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : null,
      activeRun: readActiveRun(raw.activeRun),
    };
  }

  function mapThread(raw: unknown): AstraThread | null {
    const summary = readSummary(raw);
    if (!summary || !isRecord(raw)) return null;
    const messages = Array.isArray(raw.messages)
      ? raw.messages.map(mapMessage).filter((message): message is AstraMessage => message != null)
      : [];
    return { ...summary, messages };
  }

  function mapThreadList(raw: unknown): AstraThreadSummary[] {
    const rows = Array.isArray(raw)
      ? raw
      : isRecord(raw) && Array.isArray(raw.threads)
        ? raw.threads
        : [];
    return rows
      .map(readSummary)
      .filter((thread): thread is AstraThreadSummary => thread != null);
  }

  function decodeKnown(event: string, data: string): AstraStreamEvent | null {
    const payload = json(data);
    if (payload === undefined) return MALFORMED;
    switch (event) {
      case "streamStarted": {
        const parsed = z
          .object({
            threadId: z.string(),
            runId: z.string().optional(),
            streamId: z.string().optional(),
            threadTitle: z.string().nullable().optional(),
          })
          .passthrough()
          .safeParse(payload);
        if (!parsed.success) return MALFORMED;
        const runId = parsed.data.runId ?? parsed.data.streamId;
        if (!runId) return MALFORMED;
        return {
          type: "streamStarted",
          threadId: parsed.data.threadId,
          runId,
          threadTitle: parsed.data.threadTitle ?? null,
        };
      }
      case "userMessage":
      case "assistantMessage":
      case "proposalSettled": {
        if (!message.safeParse(payload).success) return MALFORMED;
        const mapped = mapMessage(payload);
        if (!mapped) return MALFORMED;
        if (event === "userMessage") return { type: "userMessage", message: mapped };
        if (event === "proposalSettled") return { type: "proposalSettled", message: mapped };
        return { type: "assistantMessage", message: mapped };
      }
      case "status": {
        const parsed = z.object({ node: z.string() }).passthrough().safeParse(payload);
        if (!parsed.success) return MALFORMED;
        return { type: "status", node: parsed.data.node };
      }
      case "token": {
        const parsed = z.object({ text: z.string().optional() }).safeParse(payload);
        if (!parsed.success) return MALFORMED;
        return { type: "token", text: parsed.data.text ?? "" };
      }
      case "tool": {
        const parsed = tool(payload);
        return parsed ? { type: "tool", tool: parsed } : null;
      }
      case "a2ui": {
        const messages = parseA2uiMessages(
          (payload as { messages?: unknown } | null)?.messages,
        );
        return messages?.length ? { type: "a2ui", messages } : null;
      }
      case "actionProposal": {
        const proposal = p.parseProposal(payload);
        return proposal ? { type: "actionProposal", proposal } : MALFORMED;
      }
      case "actionExecuted":
      case "actionRejected": {
        const row = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
        const actionId = typeof row.actionId === "string" ? row.actionId : undefined;
        if (event === "actionRejected") return { type: "actionRejected", actionId };
        const result = "result" in row ? row.result : undefined;
        return { type: "actionExecuted", actionId, ...(result !== undefined ? { result } : {}) };
      }
      case "done": {
        const row = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null;
        if (!row) return MALFORMED;
        const pending = row.pendingAction ? p.parseProposal(row.pendingAction) : null;
        // A run that broke part-way ends with `ok: false` and nothing else.
        if (row.ok === false && row.cancelled !== true && row.paused !== true) {
          return RUN_FAILED;
        }
        return {
          type: "done",
          paused: row.paused === true,
          cancelled: row.cancelled === true,
          ...(pending ? { pendingAction: pending } : {}),
        };
      }
      default:
        return null;
    }
  }

  /** Unknown names are dropped. */
  function decodeFrame(frame: SseFrame): AstraStreamEvent | null {
    if (!KNOWN.has(frame.event)) return null;
    const event = decodeKnown(frame.event, frame.data);
    if (!event) return null;
    return frame.id ? { ...event, eventId: frame.id } : event;
  }

  return { readActiveRun, mapMessage, mapThread, mapThreadList, decodeFrame };
}
