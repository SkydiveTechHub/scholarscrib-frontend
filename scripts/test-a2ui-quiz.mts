import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseQuizAnswer,
  parseQuizState,
  resultsByQuestion,
} from "../src/lib/tutor/quiz";
import { hasComponent, type A2uiMessage } from "../src/lib/a2ui/messages";

const result = {
  questionIndex: 0,
  choiceIndex: 2,
  correct: false,
  correctIndex: 1,
  explanation: "Add them.",
};
const state = {
  quizId: "q1",
  total: 2,
  answered: 1,
  score: 0,
  results: [result],
};

test("a graded answer parses with its result and running score", () => {
  const parsed = parseQuizAnswer({ ...state, result });
  assert.equal(parsed?.result.correctIndex, 1);
  assert.equal(parsed?.score, 0);
  assert.equal(parsed?.results.length, 1);
});

test("quiz state parses and an explanation may be missing", () => {
  const parsed = parseQuizState({
    ...state,
    results: [{ ...result, explanation: undefined }],
  });
  assert.equal(parsed?.results[0]?.explanation, "");
});

test("a malformed or hostile quiz response is rejected, not trusted", () => {
  assert.equal(parseQuizState(null), null);
  assert.equal(parseQuizState({ ...state, total: "2" }), null);
  assert.equal(parseQuizState({ ...state, results: [{ ...result, correct: "yes" }] }), null);
  assert.equal(parseQuizAnswer(state), null); // no result for the answer given
  assert.equal(parseQuizState({ ...state, answered: -1 }), null);
});

test("results are keyed by question for drawing the card", () => {
  const map = resultsByQuestion(parseQuizState(state));
  assert.equal(map.get(0)?.choiceIndex, 2);
  assert.equal(map.has(1), false);
  assert.equal(resultsByQuestion(null).size, 0);
});

test("hasComponent finds a component in a created or updated surface", () => {
  const created: A2uiMessage = {
    version: "1.0",
    createSurface: {
      surfaceId: "proposal",
      components: [
        { id: "root", component: "Column" },
        { id: "proposal", component: "ActionProposal" },
      ],
    },
  };
  const updated: A2uiMessage = {
    version: "1.0",
    updateComponents: {
      surfaceId: "ui",
      components: [{ id: "x", component: "Quiz" }],
    },
  };
  assert.equal(hasComponent([created], "ActionProposal"), true);
  assert.equal(hasComponent([updated], "Quiz"), true);
  assert.equal(hasComponent([created, updated], "MasteryBars"), false);
  assert.equal(hasComponent([], "Quiz"), false);
  assert.equal(
    hasComponent([{ version: "1.0", deleteSurface: { surfaceId: "ui" } }], "Quiz"),
    false,
  );
});

import { appendNewA2ui, finalA2ui } from "../src/lib/a2ui/state";

const m = (surfaceId: string): A2uiMessage => ({
  version: "1.0",
  createSurface: { surfaceId },
});

test("appending skips what is already there and keeps order", () => {
  const a = m("a");
  const b = m("b");
  assert.deepEqual(appendNewA2ui([a], [a, b]), [a, b]);
  const same = [a];
  assert.equal(appendNewA2ui(same, [a]), same); // unchanged array, no re-render
  assert.deepEqual(appendNewA2ui([], [a]), [a]);
});

test("the server's final surface list wins, even when empty", () => {
  const a = m("a");
  assert.deepEqual(finalA2ui([], [a]), []);
  assert.deepEqual(finalA2ui([a], undefined), [a]);
  assert.deepEqual(finalA2ui(undefined, [a]), [a]);
  assert.equal(finalA2ui(undefined, undefined), undefined);
});
