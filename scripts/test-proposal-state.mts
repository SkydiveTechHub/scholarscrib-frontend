import { test } from "node:test";
import assert from "node:assert/strict";
import { proposalView, safeInternalPath } from "../src/lib/a2ui/proposal-state";

test("a card the server has not decided yet is pending", () => {
  assert.deepEqual(proposalView({}), {
    kind: "pending",
    outcome: "",
    link: null,
    steps: [],
    note: "",
    partly: false,
  });
  assert.equal(proposalView({ status: "pending" }).kind, "pending");
  assert.equal(proposalView({ status: "nonsense" }).kind, "pending");
});

test("an applied plan shows its outcome and a link into the app", () => {
  const view = proposalView({
    status: "applied",
    outcome: "Created your study plan.",
    linkLabel: "View study plan",
    linkPath: "/study-plan",
  });
  assert.equal(view.kind, "applied");
  assert.equal(view.outcome, "Created your study plan.");
  assert.deepEqual(view.link, { label: "View study plan", href: "/study-plan" });
});

test("dismissed and failed cards never show a link, even if one is sent", () => {
  for (const status of ["dismissed", "failed"]) {
    const view = proposalView({
      status,
      outcome: "x",
      linkLabel: "View study plan",
      linkPath: "/study-plan",
    });
    assert.equal(view.kind, status);
    assert.equal(view.link, null);
  }
});

test("a link must be a path inside this app", () => {
  for (const bad of [
    "https://evil.example/x",
    "//evil.example/x",
    "javascript:alert(1)",
    "/javascript:alert(1)",
    "study-plan",
    "/a b",
    "/a\\b",
    "",
    undefined,
    42,
  ]) {
    assert.equal(safeInternalPath(bad), null, String(bad));
  }
  assert.equal(safeInternalPath("/study-plan"), "/study-plan");
  assert.equal(safeInternalPath("/study-plan?tab=sessions"), "/study-plan?tab=sessions");
  const view = proposalView({
    status: "applied",
    outcome: "ok",
    linkLabel: "Go",
    linkPath: "https://evil.example",
  });
  assert.equal(view.link, null);
});

test("a link needs a label as well as a path", () => {
  assert.equal(
    proposalView({ status: "applied", outcome: "ok", linkPath: "/study-plan" }).link,
    null,
  );
});
