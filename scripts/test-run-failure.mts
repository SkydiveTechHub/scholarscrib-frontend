import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeFrame as tutorDecode } from "../src/lib/tutor/events";
import { decodeFrame as adminDecode } from "../src/lib/admin-astra/events";
import { decodeFrame as centerDecode } from "../src/lib/center-astra/events";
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

  test(`${name}: a stop, a pause, and a success are not errors`, () => {
    assert.equal(decode(done({ ok: false, cancelled: true }))?.type, "done");
    assert.equal(decode(done({ ok: true }))?.type, "done");
    assert.equal(decode(done({}))?.type, "done");
    const paused = decode(done({ ok: false, paused: true }));
    assert.equal(paused?.type, "done");
  });
}
