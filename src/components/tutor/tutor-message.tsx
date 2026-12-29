"use client";

import {
  LuCheck,
  LuCircleX,
  LuLoader,
  LuPencil,
  LuThumbsDown,
  LuThumbsUp,
} from "react-icons/lu";
import { cn } from "@/lib/utils";
import { toolCardTitle } from "@/lib/tutor/actions";
import type {
  TutorAction,
  TutorMessage,
  TutorToolCall,
} from "@/lib/tutor/types";
import { A2uiLazy } from "@/components/a2ui/a2ui-lazy";
import type { A2uiQuizApi } from "@/components/a2ui/chat-context";
import { hasComponent } from "@/lib/a2ui/messages";
import { ActionCard } from "./action-card";
import { AstraAvatar } from "./astra-avatar";
import { AnswerSources } from "@/components/astra/answer-sources";
import { FigureNotice } from "./figure-notice";
import { TutorMarkdown } from "./tutor-markdown";

const SUGGESTION_LABELS: Record<TutorAction, string> = {
  explain_simply: "Explain simply",
  example: "Give an example",
  test_me: "Test me",
  hint_next: "Another hint",
  reveal: "Walk me through it",
  explain_differently: "Explain differently",
};

/** Three bouncing dots, like a chat app's "typing…". */
function TypingDots() {
  return (
    <span
      className="flex h-5 items-center gap-1"
      role="status"
      aria-label="Astra is typing"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 rounded-full bg-muted motion-safe:animate-bounce motion-reduce:opacity-60"
          style={{ animationDelay: `${i * 160}ms`, animationDuration: "1s" }}
        />
      ))}
    </span>
  );
}

/** Standalone typing bubble, shown before Astra's first word arrives. */
export function TypingBubble() {
  return (
    <div className="flex items-start gap-2.5">
      <AstraAvatar />
      <div className="rounded-2xl rounded-tl-md bg-secondary px-4 py-3">
        <TypingDots />
      </div>
    </div>
  );
}

export function TutorMessageView({
  message,
  streaming,
  isLast,
  resolving = false,
  onRate,
  onEdit,
  onAction,
  onResolve,
  onChoose,
  quiz,
}: {
  message: TutorMessage;
  streaming: boolean;
  isLast: boolean;
  /** True while approve or dismiss is in flight. */
  resolving?: boolean;
  onRate: (id: string, rating: "up" | "down") => void;
  /** Present only on a stopped prompt that can be pulled back into the composer. */
  onEdit?: () => void;
  onAction: (action: TutorAction, label: string) => void;
  onResolve?: (approved: boolean, args?: Record<string, unknown>) => void;
  /** Sends a practice-question choice as the next student message. */
  onChoose?: (text: string) => void;
  /** Grades quiz answers on the server. */
  quiz?: A2uiQuizApi;
}) {
  if (message.role === "student") {
    return (
      <div className="flex flex-col items-end gap-1">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm leading-relaxed text-primary-foreground">
          {message.text}
        </p>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label="Edit message"
            className="flex min-h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-muted transition-colors hover:text-foreground"
          >
            <LuPencil className="h-3.5 w-3.5" />
            Edit
          </button>
        )}
      </div>
    );
  }

  if (message.role === "system") return null;

  const tools = message.tools ?? [];
  const surface = message.a2ui ?? [];
  // The approval card then lives inside the surface; do not draw it twice.
  const proposalInSurface = hasComponent(surface, "ActionProposal");
  // An empty draft is covered by the conversation's typing bubble.
  if (
    message.text === "" &&
    !message.actionProposal &&
    tools.length === 0 &&
    surface.length === 0
  ) {
    return null;
  }
  const plan = message.actionProposal?.summary.trim() ?? "";
  // The stored reply is the plan itself. Keep it out of the bubble; the card opens it.
  // Inside a surface the approval card carries the plan, before and after it is
  // settled, so the stored reply (which is the same text) is not drawn twice.
  const showText =
    message.text.trim() !== "" && message.text.trim() !== plan && !proposalInSurface;
  const awaiting = Boolean(message.actionProposal);
  const finished =
    !streaming && message.text !== "" && !message.stopped && !awaiting;

  return (
    <div className="flex items-start gap-2.5">
      <AstraAvatar />
      <div
        className={cn(
          "min-w-0",
          message.actionProposal ? "max-w-full" : "max-w-[85%]",
        )}
      >
        {showText && (
          <div className="rounded-2xl rounded-tl-md bg-secondary px-3.5 py-2.5 text-sm leading-relaxed text-foreground">
            <TutorMarkdown content={message.text} streaming={streaming} />
          </div>
        )}

        <FigureNotice figures={message.unchecked} />

        {tools.length > 0 && (
          <ul className={cn("space-y-1.5", showText && "mt-2")} aria-label="Steps Astra took">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </ul>
        )}

        {surface.length > 0 && (
          <div className={cn((showText || tools.length > 0) && "mt-2")}>
            <A2uiLazy
              messages={surface}
              onChoose={streaming ? undefined : onChoose}
              quiz={streaming ? undefined : quiz}
              proposal={message.actionProposal}
              proposalBusy={resolving}
              onResolve={onResolve}
            />
          </div>
        )}

        {!streaming && <AnswerSources tools={tools} />}

        {message.actionProposal && onResolve && !proposalInSurface && (
          <ActionCard
            key={message.actionProposal.actionId}
            proposal={message.actionProposal}
            busy={resolving || streaming}
            className={showText ? "mt-2" : undefined}
            onResolve={onResolve}
          />
        )}

        {message.stopped && (
          <p className="mt-1 px-1 text-xs text-muted">Stopped</p>
        )}

        {finished && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {(["up", "down"] as const).map((rating) => {
              const Icon = rating === "up" ? LuThumbsUp : LuThumbsDown;
              const active = message.rating === rating;
              return (
                <button
                  key={rating}
                  type="button"
                  onClick={() => onRate(message.id, rating)}
                  aria-label={rating === "up" ? "Helpful" : "Not helpful"}
                  aria-pressed={active}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-secondary hover:text-foreground",
                    active && "bg-primary-soft text-primary",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
            {isLast && (
              <button
                type="button"
                onClick={() =>
                  onAction("explain_differently", "Explain differently")
                }
                className="min-h-8 rounded-full border border-border px-3 text-xs font-semibold text-muted transition-colors hover:text-foreground"
              >
                Explain differently
              </button>
            )}
            {isLast &&
              message.suggested?.map((action) => (
                <button
                  key={action}
                  type="button"
                  onClick={() => onAction(action, SUGGESTION_LABELS[action])}
                  className="min-h-8 rounded-full border border-border px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft"
                >
                  {SUGGESTION_LABELS[action]}
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ToolCard({ tool }: { tool: TutorToolCall }) {
  const title = toolCardTitle(tool.name, tool.summary);
  const detail =
    title === tool.summary.trim() || tool.summary.trim() === ""
      ? null
      : tool.summary;
  const Icon =
    tool.phase === "done" ? LuCheck : tool.phase === "failed" ? LuCircleX : LuLoader;
  return (
    <li className="flex items-start gap-2 rounded-xl border border-border bg-card px-3 py-2">
      <Icon
        aria-hidden
        className={cn(
          "mt-0.5 h-3.5 w-3.5 flex-shrink-0",
          tool.phase === "failed" ? "text-danger" : "text-primary",
          tool.phase === "running" && "motion-safe:animate-spin",
        )}
      />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground">{title}</p>
        {detail && <p className="text-xs text-muted">{detail}</p>}
        {tool.phase === "failed" && (
          <p className="text-xs text-danger">Did not finish</p>
        )}
      </div>
    </li>
  );
}
