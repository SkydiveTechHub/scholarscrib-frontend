import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeFrame as tutorDecode } from "../src/lib/tutor/events";
import { decodeFrame as adminDecode } from "../src/lib/admin-astra/events";
import { decodeFrame as centerDecode } from "../src/lib/center-astra/events";
import { mapApiMessage } from "../src/lib/tutor/map";
import { describeError } from "../src/lib/tutor/messages";

// A run that breaks part-way ends with `done {ok:false}` and no error frame.
// Each chat must turn that into an error the student can see and retry.
const chats = [
  { name: "student", decode: tutorDecode },
  { name: "admin", decode: adminDecode },
  { name: "center", decode: centerDecode },
] as const;

const done = (payload: object) => ({ event: "done", data: JSON.stringify(payload) });

for (const { name, decode } of chats) {
  test(`${name}: a run that failed becomes a visible, retryable error`, () => {
    const event = decode(done({ ok: false, cancelled: false }));
    assert.equal(event?.type, "error");
    if (event?.type !== "error") return;
    assert.equal(event.code, "UNAVAILABLE");
    assert.match(event.message, /try again/i);
    const view = describeError(event, new Date());
    assert.equal(view.retry, true);
  });

  test(`${name}: a run that ran out of time or steps says so and can be retried`, () => {
    for (const [code, words] of [
      ["TIMEOUT", /too long/],
      ["RECURSION_LIMIT", /too many steps/],
    ] as const) {
      const event = decode(done({ ok: false, cancelled: false, code }));
      assert.ok(event?.type === "error");
      assert.equal(event.code, "UNAVAILABLE");
      assert.match(event.message, words);
    }
  });

  test(`${name}: a second click on a settled change reloads the chat`, () => {
    for (const code of ["RUN_ACTIVE", "ACTION_SETTLED"]) {
      const event = decode(done({ ok: false, cancelled: false, code }));
      assert.equal(event?.type === "error" ? event.code : null, "RUN_FINISHED");
    }
  });

  test(`${name}: figures no lookup confirmed reach the message`, () => {
    const event = decode({
      event: "assistantMessage",
      data: JSON.stringify({
        id: "m1",
        role: "assistant",
        content: "387 students",
        groundedOn: [{ kind: "figureCheck", figures: ["387"] }],
      }),
    });
    assert.ok(event?.type === "assistantMessage");
    const message = "groundedOn" in event.message ? mapApiMessage(event.message) : event.message;
    assert.deepEqual(message.unchecked, ["387"]);
    assert.equal(message.groundedOn?.length ?? 0, 0);
  });

  test(`${name}: a stop, a pause, and a success are not errors`, () => {
    assert.equal(decode(done({ ok: false, cancelled: true }))?.type, "done");
    assert.equal(decode(done({ ok: true }))?.type, "done");
    assert.equal(decode(done({}))?.type, "done");
    const paused = decode(done({ ok: false, paused: true }));
    assert.equal(paused?.type, "done");
  });

  test(`${name}: a new chat's title arrives with the finished reply`, () => {
    const titled = decode(done({ ok: true, threadTitle: "Osmosis basics" }));
    assert.equal(titled?.type === "done" ? titled.threadTitle : null, "Osmosis basics");
    const untitled = decode(done({ ok: true, threadTitle: null }));
    assert.equal(untitled?.type === "done" && "threadTitle" in untitled, false);
  });
}
