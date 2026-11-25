import { test } from "node:test";
import assert from "node:assert/strict";
import { parseA2uiMessages } from "../src/lib/a2ui/messages";
import { decodeFrame } from "../src/lib/tutor/events";
import { mapApiMessage } from "../src/lib/tutor/map";
import { chatReducer, initialChatState } from "../src/lib/tutor/chat-state";
import type { TutorApiMessage, TutorStreamEvent } from "../src/lib/tutor/types";

const create = {
  version: "1.0" as const,
  createSurface: {
    surfaceId: "ui",
    components: [{ id: "root", component: "Column", children: [] }],
  },
};
const update = {
  version: "1.0" as const,
  updateComponents: { surfaceId: "ui", components: [{ id: "x" }] },
};

const run = (events: TutorStreamEvent[], start = initialChatState([])) =>
  events.reduce((s, event) => chatReducer(s, { type: "event", event }), start);
const sent = () =>
  chatReducer(initialChatState([]), {
    type: "send",
    request: { text: "hi", action: null },
    pendingUserId: "p1",
  });
const serverMessage = (a2ui?: unknown[]): TutorApiMessage => ({
  id: "a1",
  role: "assistant",
  content: "Here you go.",
  groundedOn: [],
  createdAt: null,
  ...(a2ui ? { a2ui: a2ui as TutorApiMessage["a2ui"] } : {}),
});

test("valid protocol messages pass, in order", () => {
  assert.deepEqual(parseA2uiMessages([create, update]), [create, update]);
});

test("one malformed message drops the whole batch, never a fragment", () => {
  assert.deepEqual(parseA2uiMessages([create, { version: "1.0", nope: {} }]), []);
  assert.deepEqual(parseA2uiMessages([{ ...create, version: "0.9" }]), []);
  assert.deepEqual(
    parseA2uiMessages([{ version: "1.0", createSurface: {}, deleteSurface: {} }]),
    [],
  );
  assert.deepEqual(
    parseA2uiMessages([{ version: "1.0", createSurface: { surfaceId: "" } }]),
    [],
  );
});

test("a non-list field is treated as absent and an oversized batch is dropped", () => {
  assert.equal(parseA2uiMessages(undefined), undefined);
  assert.equal(parseA2uiMessages({}), undefined);
  assert.deepEqual(parseA2uiMessages(Array(500).fill(create)), []);
});

test("an a2ui frame decodes; an empty or broken one is ignored", () => {
  const ok = decodeFrame({
    event: "a2ui",
    data: JSON.stringify({ messages: [create] }),
  });
  assert.deepEqual(ok, { type: "a2ui", messages: [create] });
  assert.equal(decodeFrame({ event: "a2ui", data: "{}" }), null);
  assert.equal(
    decodeFrame({ event: "a2ui", data: JSON.stringify({ messages: [{}] }) }),
    null,
  );
});

test("surface messages stick to the draft in order and a replay adds nothing", () => {
  const s = run(
    [
      { type: "a2ui", messages: [create] },
      { type: "a2ui", messages: [update] },
      { type: "a2ui", messages: [create] },
    ],
    sent(),
  );
  assert.deepEqual(s.messages[1]?.a2ui, [create, update]);
});

test("the final server a2ui replaces the draft's, even when empty", () => {
  const streamed = run([{ type: "a2ui", messages: [create] }], sent());
  const kept = run(
    [{ type: "assistantMessage", message: serverMessage([create]) }],
    streamed,
  );
  assert.deepEqual(kept.messages[1]?.a2ui, [create]);
  const guarded = run(
    [{ type: "assistantMessage", message: serverMessage([]) }],
    streamed,
  );
  assert.deepEqual(guarded.messages[1]?.a2ui, []);
  const legacy = run(
    [{ type: "assistantMessage", message: serverMessage() }],
    streamed,
  );
  assert.deepEqual(legacy.messages[1]?.a2ui, [create]);
});

test("a saved message keeps its surface after a reload", () => {
  const frame = decodeFrame({
    event: "assistantMessage",
    data: JSON.stringify({ ...serverMessage(), a2ui: [create, update], ui: [] }),
  });
  assert.equal(frame?.type, "assistantMessage");
  if (frame?.type !== "assistantMessage") return;
  assert.deepEqual(mapApiMessage(frame.message).a2ui, [create, update]);
});

test("a decided plan updates its card in place: same message, surface extended, no new message", () => {
  const card = {
    version: "1.0" as const,
    createSurface: {
      surfaceId: "proposal",
      components: [{ id: "proposal", component: "ActionProposal" }],
    },
  };
  const decided = {
    version: "1.0" as const,
    updateComponents: {
      surfaceId: "proposal",
      components: [{ id: "proposal", component: "ActionProposal", status: "applied" }],
    },
  };
  const paused = {
    id: "a1",
    role: "astra" as const,
    text: "Plan: Create a study plan",
    a2ui: [card],
    actionProposal: {
      actionId: "act1",
      checkpointId: "c1",
      tool: "create_study_plan",
      args: {},
      summary: "Plan: Create a study plan",
      destructive: false,
      status: "pending" as const,
    },
  };
  let s = initialChatState([paused]);
  s = run(
    [
      {
        type: "proposalSettled",
        message: {
          id: "a1",
          role: "assistant",
          content: "Plan: Create a study plan\n\nCreated your study plan.",
          groundedOn: [],
          createdAt: null,
          a2ui: [card, decided],
        },
      },
      { type: "done" },
    ],
    s,
  );
  assert.equal(s.messages.length, 1); // updated where it stands, nothing appended
  assert.equal(s.messages[0]?.id, "a1");
  assert.deepEqual(s.messages[0]?.a2ui, [card, decided]);
  // The renderer applies only what it has not seen, so the first message is a
  // prefix and the card is updated rather than redrawn.
  assert.deepEqual(s.messages[0]?.a2ui?.slice(0, 1), [card]);
  assert.equal(s.messages[0]?.actionProposal, undefined);
  assert.equal(s.phase, "idle");
  assert.equal(s.resuming, false);
});
