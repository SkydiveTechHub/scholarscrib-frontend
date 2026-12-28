import { endpoints } from "@/lib/api/endpoints";
import { request } from "@/lib/api/http";
import {
  parseQuizAnswer,
  parseQuizState,
  type QuizAnswer,
  type QuizState,
} from "./quiz";

export async function answerQuiz(
  threadId: string,
  quizId: string,
  questionIndex: number,
  choiceIndex: number,
): Promise<QuizAnswer> {
  const raw = await request<unknown>({
    method: "POST",
    url: endpoints.tutor.uiEvents(threadId),
    data: { event: "quiz_answer", quizId, questionIndex, choiceIndex },
  });
  const parsed = parseQuizAnswer(raw);
  if (!parsed) throw new Error("Unexpected quiz response");
  return parsed;
}

export async function fetchQuizState(
  threadId: string,
  quizId: string,
): Promise<QuizState> {
  const raw = await request<unknown>({
    method: "GET",
    url: endpoints.tutor.quiz(threadId, quizId),
  });
  const parsed = parseQuizState(raw);
  if (!parsed) throw new Error("Unexpected quiz response");
  return parsed;
}
