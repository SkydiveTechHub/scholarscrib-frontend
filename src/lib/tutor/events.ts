import { runFailure, uncheckedFigures } from "@/lib/astra-chat/failures";
import { parseA2uiMessages } from "../a2ui/messages";
import { z } from "zod";
import { isSettledAction, toActionProposal } from "./actions";
import { parseTool, parseToolList } from "./tools";
import type {
  GroundedOn,
  TutorApiMessage,
  TutorGrounding,
  TutorStreamEvent,
} from "./types";

const citation = z
  .object({
    sourceType: z.enum(["lesson", "question", "material"]).optional(),
    docId: z.string().optional(),
    subjectId: z.string().optional(),
    topicId: z.string().optional(),
    lessonId: z.string().optional(),
    questionId: z.string().optional(),
    resourceId: z.string().optional(),
    title: z.string().optional(),
    excerpt: z.string().optional(),
  })
  .passthrough();

const apiMessage = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  groundedOn: z.array(z.unknown()).default([]),
  createdAt: z.string().nullable().optional(),
  tools: z.array(z.unknown()).optional(),
  a2ui: z.array(z.unknown()).optional(),
});

const statusPayload = z
  .object({
    node: z.string(),
    route: z.string().optional(),
    confidence: z.number().optional(),
    noul: z.number().optional(),
    source: z.string().optional(),
  })
  .passthrough();

const tokenPayload = z.object({ text: z.string().optional() });
const donePayload = z
  .object({
    ok: z.boolean().optional(),
    cancelled: z.boolean().optional(),
    paused: z.boolean().optional(),
    pendingAction: z.unknown().optional(),
    threadTitle: z.string().nullable().optional(),
    code: z.string().optional(),
  })
  .passthrough();

const MALFORMED: TutorStreamEvent = {
  type: "error",
  code: "UNAVAILABLE",
  message: "Astra's reply got scrambled. Please try again.",
};

const startedPayload = z
  .object({
    threadId: z.string(),
    threadTitle: z.string().nullable().optional(),
  })
  .passthrough();

const KNOWN = [
  "streamStarted",
  "userMessage",
  "status",
  "token",
  "assistantMessage",
  "tool",
  "a2ui",
  "actionProposal",
  "actionExecuted",
  "actionRejected",
  "proposalSettled",
  "done",
] as const;

function parseGrounding(raw: unknown): TutorGrounding | "skip" | null {
  if (isSettledAction(raw)) return "skip";
  const figures = uncheckedFigures([raw]);
  if (figures.length > 0) return { kind: "figureCheck", figures };
  if (
    raw &&
    typeof raw === "object" &&
    (raw as { kind?: unknown }).kind === "actionProposal"
  ) {
    // The card is only for the pending shape. Anything else is history.
    if ((raw as { status?: unknown }).status !== "pending") return "skip";
    const proposal = toActionProposal(raw);
    return proposal ? { kind: "actionProposal", ...proposal } : null;
  }
  const parsed = citation.safeParse(raw);
  if (!parsed.success) return null;
  const citationFields: GroundedOn = {
    sourceType: parsed.data.sourceType,
    docId: parsed.data.docId,
    subjectId: parsed.data.subjectId,
    topicId: parsed.data.topicId,
    lessonId: parsed.data.lessonId,
    questionId: parsed.data.questionId,
    resourceId: parsed.data.resourceId,
    title: parsed.data.title,
    excerpt: parsed.data.excerpt,
  };
  return citationFields;
}

function toApiMessage(
  parsed: z.infer<typeof apiMessage>,
): TutorApiMessage | null {
  const groundedOn: TutorGrounding[] = [];
  for (const item of parsed.groundedOn ?? []) {
    const grounding = parseGrounding(item);
    if (grounding === "skip") continue;
    if (!grounding) return null;
    groundedOn.push(grounding);
  }
  const tools = parseToolList(parsed.tools);
  const a2ui = parseA2uiMessages(parsed.a2ui);
  return {
    id: parsed.id,
    role: parsed.role,
    content: parsed.content,
    groundedOn,
    createdAt: parsed.createdAt ?? null,
    ...(tools ? { tools } : {}),
    ...(a2ui ? { a2ui } : {}),
  };
}

function actionIdOf(json: unknown): string | undefined {
  if (!json || typeof json !== "object") return undefined;
  const id = (json as { actionId?: unknown }).actionId;
  return typeof id === "string" ? id : undefined;
}

/** Null for event names this client does not know, so the server can add events without breaking old clients. */
export function decodeFrame(frame: {
  event: string;
  data: string;
  id?: string;
}): TutorStreamEvent | null {
  const event = decodeKnown(frame);
  if (!event || !frame.id) return event;
  return { ...event, eventId: frame.id };
}

function decodeKnown(frame: {
  event: string;
  data: string;
}): TutorStreamEvent | null {
  if (!(KNOWN as readonly string[]).includes(frame.event)) return null;

  let json: unknown;
  try {
    json = JSON.parse(frame.data);
  } catch {
    return MALFORMED;
  }

  switch (frame.event) {
    case "streamStarted": {
      const r = startedPayload.safeParse(json);
      return r.success
        ? {
            type: "streamStarted",
            threadId: r.data.threadId,
            threadTitle: r.data.threadTitle ?? null,
          }
        : MALFORMED;
    }
    case "userMessage": {
      const r = apiMessage.safeParse(json);
      if (!r.success) return MALFORMED;
      const message = toApiMessage(r.data);
      return message ? { type: "userMessage", message } : MALFORMED;
    }
    case "status": {
      const r = statusPayload.safeParse(json);
      return r.success
        ? {
            type: "status",
            status: {
              node: r.data.node,
              route: r.data.route,
              confidence: r.data.confidence,
              noul: r.data.noul,
              source: r.data.source,
            },
          }
        : MALFORMED;
    }
    case "token": {
      const r = tokenPayload.safeParse(json);
      return r.success
        ? { type: "token", text: r.data.text ?? "" }
        : MALFORMED;
    }
    case "tool": {
      const tool = parseTool(json);
      return tool ? { type: "tool", tool } : null;
    }
    case "a2ui": {
      const messages = parseA2uiMessages(
        (json as { messages?: unknown } | null)?.messages,
      );
      return messages?.length ? { type: "a2ui", messages } : null;
    }
    case "assistantMessage": {
      const r = apiMessage.safeParse(json);
      if (!r.success) return MALFORMED;
      const message = toApiMessage(r.data);
      return message ? { type: "assistantMessage", message } : MALFORMED;
    }
    case "actionProposal": {
      const proposal = toActionProposal(json);
      return proposal ? { type: "actionProposal", proposal } : MALFORMED;
    }
    case "proposalSettled": {
      const payload =
        json &&
        typeof json === "object" &&
        "proposalMessage" in json &&
        (json as { proposalMessage?: unknown }).proposalMessage
          ? (json as { proposalMessage: unknown }).proposalMessage
          : json;
      const r = apiMessage.safeParse(payload);
      if (!r.success) return MALFORMED;
      const message = toApiMessage(r.data);
      return message ? { type: "proposalSettled", message } : MALFORMED;
    }
    case "actionExecuted":
    case "actionRejected": {
      const type =
        frame.event === "actionRejected"
          ? "actionRejected"
          : "actionExecuted";
      const actionId = actionIdOf(json);
      return actionId ? { type, actionId } : { type };
    }
    case "done": {
      const r = donePayload.safeParse(json);
      if (!r.success) return MALFORMED;
      // The server ends a run that broke part-way with `ok: false` and nothing
      // else. Without this the student would see no reply and no message.
      if (r.data.ok === false && !r.data.cancelled && !r.data.paused) {
        return runFailure(r.data.code);
      }
      const title = r.data.threadTitle ? { threadTitle: r.data.threadTitle } : {};
      if (!r.data.paused) return { type: "done", ...title };
      return {
        type: "done",
        ...title,
        paused: true,
        pendingAction: toActionProposal(r.data.pendingAction),
      };
    }
    default:
      return null;
  }
}
