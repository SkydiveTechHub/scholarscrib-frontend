import { test } from "node:test";
import assert from "node:assert/strict";
import { pageFor } from "../src/lib/astra-chat/page";
import { parseSource, rowsText } from "../src/lib/astra-chat/sources";
import { centerAstraLauncherVisible } from "../src/lib/center-astra/launcher";
import { streamCenterAstraReply } from "../src/lib/center-astra/client";
import { streamTutorReply } from "../src/lib/tutor/client";
import { tutorPage } from "../src/lib/tutor/context";
import { mapMessage } from "../src/lib/admin-astra/map";
import { canEditProposal, parseProposal } from "../src/lib/admin-astra/proposals";
import {
  actionConfirmLabel,
  canEditProposal as canStudentEdit,
  toActionProposal,
} from "../src/lib/tutor/actions";
import { proposalView } from "../src/lib/a2ui/proposal-state";

test("a page is named by its first part, and unknown pages are not sent", () => {
  assert.deepEqual(pageFor("admin", "/admin"), { context: { page: "home" }, label: "Dashboard" });
  assert.equal(pageFor("admin", "/admin/students/s1")?.label, "Students");
  assert.equal(pageFor("admin", "/admin/astra"), null);
  assert.equal(pageFor("center", "/center/onboarding"), null);
  assert.equal(pageFor("student", "/constructor"), null);
  assert.equal(pageFor("student", "/settings"), null);
});

test("an open record is sent as a type and id, never its name", () => {
  const page = pageFor("center", "/center/students/u1", {
    type: "student",
    id: "u1",
    label: "Ada Obi",
  });
  assert.equal(page?.label, "Ada Obi");
  assert.deepEqual(page?.context, { page: "students", entity: { type: "student", id: "u1" } });
});

test("the student chat sends its lesson, the page, or nothing once detached", () => {
  const lesson = { context: { type: "lesson", lessonId: "l1" } as const, label: "Osmosis" };
  assert.deepEqual(tutorPage(lesson, "/classroom/bio/osmosis", false), {
    context: { page: "classroom", entity: { type: "lesson", id: "l1" } },
    label: "Osmosis",
  });
  const general = { context: { type: "general" } as const };
  assert.equal(tutorPage(general, "/study-plan", false)?.label, "Study plan");
  assert.equal(tutorPage(general, "/study-plan", true), null);
});

test("the page goes out with the message in each chat", async () => {
  const bodies: unknown[] = [];
  const opts = {
    token: "t",
    baseUrl: "http://api.test",
    fetchImpl: (async (_url: unknown, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)));
      return new Response('event: done\ndata: {"ok":true}\n\n', { status: 200 });
    }) as typeof fetch,
  };
  const context = { page: "students" };
  const runs = [
    streamCenterAstraReply({ centerId: "c", threadId: "t", content: "hi", context }, opts),
    streamTutorReply({ threadId: "t", content: "hi", context }, opts),
    streamTutorReply({ create: { lessonId: "l" }, content: "hi", context }, opts),
  ];
  for (const run of runs) for await (const event of run) void event;
  assert.deepEqual(bodies, [
    { content: "hi", context },
    { content: "hi", context },
    { lessonId: "l", firstMessage: "hi", context },
  ]);
});

test("the center launcher stays off its own page and before there is a center", () => {
  assert.equal(centerAstraLauncherVisible("/center/students/u1"), true);
  for (const path of ["/center/astra", "/center/onboarding", "/center/join-team/x"]) {
    assert.equal(centerAstraLauncherVisible(path), false, path);
  }
});

test("a lookup says how many rows it read, and bad sources are dropped", () => {
  const source = parseSource({
    label: "Students",
    filters: [{ label: "Tier", value: "Premium" }, { label: 1 }],
    readAt: "2026-01-02T10:00:00Z",
    rows: 30,
    total: 1214,
  });
  assert.equal(source?.filters.length, 1);
  assert.equal(rowsText(source!), "30 of 1,214 rows read");
  assert.equal(rowsText({ label: "x", filters: [], readAt: null, rows: 0 }), "Nothing found");
  assert.equal(parseSource({ filters: [] }), undefined);
  assert.equal(parseSource({ label: "x", readAt: "soon" })?.readAt, null);
  const message = mapMessage({
    id: "m",
    role: "assistant",
    content: "30",
    tools: [{ id: "t", name: "search_students", phase: "done", summary: "", source }],
  });
  assert.deepEqual(message?.tools?.[0]?.source, source);
});

const several = {
  actionId: "a",
  checkpointId: "c",
  tool: "several_changes",
  args: {},
  summary: "2 changes",
  destructive: true,
  note: "One was left out.",
  fields: [{ key: "x", label: "X", type: "string" }],
  steps: [
    { summary: "Suspend Ada", details: [{ label: "Reason", value: "Malpractice" }, { label: 2 }] },
    { summary: "Delete Bola", destructive: true },
  ],
};

test("several changes keep their order and cannot be edited on the card", () => {
  const admin = parseProposal(several);
  assert.deepEqual(admin?.steps?.map((step) => step.summary), ["Suspend Ada", "Delete Bola"]);
  assert.deepEqual(admin?.steps?.[0]?.details, [{ label: "Reason", value: "Malpractice" }]);
  assert.equal(admin?.note, "One was left out.");
  assert.equal(canEditProposal({ ...admin!, destructive: false }), false);
  const student = toActionProposal({ ...several, destructive: false });
  assert.equal(canStudentEdit(student!), false);
  assert.equal(actionConfirmLabel(student!), "Approve all 2");
});

test("a failure part-way shows what was done and what was not run", () => {
  const view = proposalView({
    status: "failed",
    outcome: "1 of 3 changes made.",
    linkLabel: "View study plan",
    linkPath: "/study-plan",
    steps: [
      { summary: "One", status: "done" },
      { summary: "Two", status: "failed", outcome: "No such student" },
      { summary: "Three", status: "not_run" },
    ],
  });
  assert.equal(view.partly, true);
  assert.deepEqual(view.steps.map((step) => step.status), ["done", "failed", "not_run"]);
  assert.equal(view.link?.href, "/study-plan");
});
