import { test } from "node:test";
import assert from "node:assert/strict";
import { endsSoon, keptUntil, memoryKindLabel } from "../src/lib/tutor/memories";
import {
  actionConfirmLabel,
  actionTitle,
  toolCardTitle,
} from "../src/lib/tutor/actions";
import { endpoints } from "../src/lib/api/endpoints";

const NOW = Date.UTC(2026, 11, 29);
const inDays = (days: number) => new Date(NOW + days * 86_400_000).toISOString();

test("a memory says how long it is kept, in Lagos time", () => {
  assert.equal(keptUntil("2027-06-26T23:30:00Z"), "Kept until 27 June 2027");
  assert.equal(keptUntil("nonsense"), "");
});

test("keeping it longer is offered in the last 30 days", () => {
  assert.equal(endsSoon(inDays(29), NOW), true);
  assert.equal(endsSoon(inDays(31), NOW), false);
  assert.equal(endsSoon("nonsense", NOW), false);
});

test("an unknown kind still has a label", () => {
  assert.equal(memoryKindLabel("goal"), "Goal");
  assert.equal(memoryKindLabel("something new"), "About you");
});

test("the approval card is about remembering, not the study plan", () => {
  assert.equal(actionTitle("remember"), "Remember this");
  assert.equal(toolCardTitle("remember", "Checking…"), "Checking…");
  const proposal = { tool: "remember", destructive: false } as Parameters<
    typeof actionConfirmLabel
  >[0];
  assert.equal(actionConfirmLabel(proposal), "Remember it");
});

test("a memory id cannot change the path", () => {
  assert.equal(endpoints.tutor.memory("a/b"), "/api/tutor/memories/a%2Fb");
});
