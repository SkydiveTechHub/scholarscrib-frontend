"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ActionProposal } from "@/lib/tutor/types";
import type { QuizAnswer, QuizState } from "@/lib/tutor/quiz";

/** Server-graded quizzes. Answers go to the API; the key is never held here. */
export type A2uiQuizApi = {
  answer: (
    quizId: string,
    questionIndex: number,
    choiceIndex: number,
  ) => Promise<QuizAnswer>;
  load: (quizId: string) => Promise<QuizState>;
};

/** What a surface may ask the chat to do. Never a way to read an answer. */
export type A2uiChatActions = {
  /** Send a practice choice as the student's next message. Undefined while Astra is replying. */
  onChoose?: (text: string) => void;
  quiz?: A2uiQuizApi;
  /** The change waiting for approval on this message, if any. */
  proposal?: ActionProposal;
  proposalBusy?: boolean;
  onResolve?: (approved: boolean, args?: Record<string, unknown>) => void;
  /**
   * An app with its own approval card (admin, center) supplies it here. It is
   * asked for the card with this action id while the change is pending, and
   * returns null when it has none.
   */
  renderProposal?: (actionId: string) => ReactNode | null;
};

const A2uiChatContext = createContext<A2uiChatActions>({});

export const A2uiChatProvider = A2uiChatContext.Provider;

export function useA2uiChat(): A2uiChatActions {
  return useContext(A2uiChatContext);
}
