import { z } from "zod";

/** One graded answer. The key is revealed only for a question already answered. */
export type QuizResult = {
  questionIndex: number;
  choiceIndex: number;
  correct: boolean;
  correctIndex: number;
  explanation: string;
};

export type QuizState = {
  quizId: string;
  total: number;
  answered: number;
  score: number;
  results: QuizResult[];
};

export type QuizAnswer = QuizState & { result: QuizResult };

const result = z.object({
  questionIndex: z.number().int().min(0),
  choiceIndex: z.number().int().min(0),
  correct: z.boolean(),
  correctIndex: z.number().int().min(0),
  explanation: z.string().default(""),
});

const state = z.object({
  quizId: z.string(),
  total: z.number().int().min(0),
  answered: z.number().int().min(0),
  score: z.number().int().min(0),
  results: z.array(result),
});

const answer = state.extend({ result });

export function parseQuizState(raw: unknown): QuizState | null {
  const parsed = state.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function parseQuizAnswer(raw: unknown): QuizAnswer | null {
  const parsed = answer.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

/** Results keyed by question, for drawing the card. */
export function resultsByQuestion(state: QuizState | null): Map<number, QuizResult> {
  return new Map((state?.results ?? []).map((item) => [item.questionIndex, item]));
}
