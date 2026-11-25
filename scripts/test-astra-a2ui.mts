import { test } from "node:test";
import assert from "node:assert/strict";
import type { A2uiMessage } from "../src/lib/a2ui/messages";
import * as adminState from "../src/lib/admin-astra/chat-state";
import * as adminEvents from "../src/lib/admin-astra/events";
import * as adminMap from "../src/lib/admin-astra/map";
import * as centerState from "../src/lib/center-astra/chat-state";
import * as centerEvents from "../src/lib/center-astra/events";
import * as centerMap from "../src/lib/center-astra/map";

// The admin and center chats are separate copies of the same logic; every rule
// below must hold for both.
const surfaces = [
  { name: "admin", state: adminState, events: adminEvents, map: adminMap },
  { name: "center", state: centerState, events: centerEvents, map: centerMap },
] as const;

const create: A2uiMessage = {
  version: "1.0",
  createSurface: {
    surfaceId: "data_students",
    components: [{ id: "root", component: "Column", children: [] }],
  },
};
const other: A2uiMessage = {
  version: "1.0",
  createSurface: { surfaceId: "data_other", components: [] },
};

for (const { name, state, events, map } of surfaces) {
  const sent = () =>
    state.astraReducer(state.initialAstraState([]), {
      type: "send",
      text: "Show students",
      pendingUserId: "local",
    });
  const apply = (s: ReturnType<typeof sent>, event: never) =>
    state.astraReducer(s, { type: "event", event });
  const reply = (extra: Record<string, unknown> = {}) =>
    ({
      id: "a1",
      role: "assistant",
      text: "Here they are.",
      ...extra,
    }) as never;

  test(`${name}: an a2ui frame decodes; an empty or broken one is ignored`, () => {
    const ok = events.decodeFrame({
      event: "a2ui",
      data: JSON.stringify({ messages: [create] }),
    });
    assert.deepEqual(ok, { type: "a2ui", messages: [create] });
    assert.equal(events.decodeFrame({ event: "a2ui", data: "{}" }), null);
    assert.equal(
      events.decodeFrame({ event: "a2ui", data: JSON.stringify({ messages: [{}] }) }),
      null,
    );
  });

  test(`${name}: cards stick to the draft in order and a replay adds nothing`, () => {
    let s = sent();
    s = apply(s, { type: "a2ui", messages: [create] } as never);
    s = apply(s, { type: "a2ui", messages: [other] } as never);
    s = apply(s, { type: "a2ui", messages: [create] } as never);
    const draft = s.messages.find((m) => m.id === state.DRAFT_ID);
    assert.deepEqual(draft?.a2ui, [create, other]);
  });

  test(`${name}: a card-only draft is not thrown away as empty`, () => {
    let s = sent();
    s = apply(s, { type: "a2ui", messages: [create] } as never);
    assert.equal(s.messages.some((m) => m.id === state.DRAFT_ID), true);
  });

  test(`${name}: the server's final surface wins, even when empty`, () => {
    const streamed = apply(sent(), { type: "a2ui", messages: [create] } as never);
    const kept = apply(streamed, {
      type: "assistantMessage",
      message: reply({ a2ui: [create] }),
    } as never);
    assert.deepEqual(kept.messages.find((m) => m.id === "a1")?.a2ui, [create]);
    const guarded = apply(streamed, {
      type: "assistantMessage",
      message: reply({ a2ui: [] }),
    } as never);
    assert.deepEqual(guarded.messages.find((m) => m.id === "a1")?.a2ui, []);
    const legacy = apply(streamed, {
      type: "assistantMessage",
      message: reply(),
    } as never);
    assert.deepEqual(legacy.messages.find((m) => m.id === "a1")?.a2ui, [create]);
  });

  test(`${name}: a decided change updates its card in place, with no follow-up message`, () => {
    const approval = {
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
    let s = state.initialAstraState([
      {
        id: "a1",
        role: "assistant",
        text: "Suspend Chidi Eze",
        a2ui: [approval],
        proposal: {
          actionId: "act1",
          checkpointId: null,
          tool: "set_student_status",
          args: {},
          summary: "Suspend Chidi Eze",
          destructive: true,
        },
      },
    ]);
    s = state.astraReducer(s, { type: "resume" });
    assert.equal(s.resuming, true);
    s = apply(
      s,
      {
        type: "proposalSettled",
        message: {
          id: "a1",
          role: "assistant",
          text: "Suspend Chidi Eze\n\nSuspended that student.",
          a2ui: [approval, decided],
        },
      } as never,
    );
    s = apply(s, { type: "done" } as never);
    assert.equal(s.messages.length, 1); // updated where it stands, nothing appended
    assert.deepEqual(s.messages[0]?.a2ui, [approval, decided]);
    assert.equal(s.messages[0]?.proposal, null);
    assert.equal(s.phase, "idle");
    assert.equal(s.resuming, false);
  });

  test(`${name}: a saved message keeps its cards after a reload`, () => {
    const mapped = map.mapMessage({
      id: "a1",
      role: "assistant",
      content: "Here they are.",
      groundedOn: [],
      a2ui: [create],
    });
    assert.deepEqual(mapped?.a2ui, [create]);
    assert.equal(
      map.mapMessage({ id: "a2", role: "assistant", content: "x", a2ui: [{}] })?.a2ui?.length,
      0,
    );
    assert.equal(
      map.mapMessage({ id: "a3", role: "assistant", content: "x" })?.a2ui,
      undefined,
    );
  });
}
