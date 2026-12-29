"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { LuCheck, LuCircleX, LuMinus } from "react-icons/lu";
import { createComponentImplementation } from "@a2ui/react";
import type { ComponentApi } from "@a2ui/web_core";
import { Catalog, DynamicStringSchema } from "@a2ui/web_core/v1_0";
// The A2UI packages are built on zod 3. `zod/v3` is that API inside our zod 4
// install; plain `zod` schemas are rejected by the renderer.
import { z } from "zod/v3";
import { ActionCard } from "@/components/tutor/action-card";
import { TutorMarkdown } from "@/components/tutor/tutor-markdown";
import { proposalView, type ProposalCardProps } from "@/lib/a2ui/proposal-state";
import { resultsByQuestion, type QuizState } from "@/lib/tutor/quiz";
import { ProposalSteps } from "@/components/astra/proposal-steps";
import { cn } from "@/lib/utils";
import { useA2uiChat } from "./chat-context";

/** Must match `catalogId` in scholarscrib-api `app/ai/core/genui/astra_catalog.json`. */
export const ASTRA_CATALOG_ID = "https://scholarscrib.com/a2ui/astra/v1/catalog.json";

const label = "text-xs font-semibold uppercase tracking-wide text-muted";
const card = "rounded-xl border border-border bg-card px-3.5 py-3";

const str = (value: unknown): string => (typeof value === "string" ? value : "");

/**
 * `createComponentImplementation` infers props from the zod schema. Across the
 * two zod versions that inference never finishes (tsc runs out of memory), so
 * the schema is passed untyped and each component states its own props.
 * Values arrive already resolved from data bindings (a plain string).
 */
/** `DynamicStringSchema` comes from a2ui's own zod copy; keep it untyped here. */
const dynamic: unknown = DynamicStringSchema;
const dynamicOptional: unknown = (
  DynamicStringSchema as unknown as { optional(): unknown }
).optional();
const shape = (fields: Record<string, unknown>) => z.object(fields as never);

function define<P>(name: string, schema: unknown, render: (props: P) => ReactNode) {
  return createComponentImplementation(
    { name, schema } as unknown as ComponentApi,
    (({ props }: { props: P }) => render(props)) as never,
  );
}

const Markdown = define<{ text?: unknown }>(
  "Markdown",
  shape({ text: dynamic }),
  (props) => (
    <div className="text-sm text-foreground">
      <TutorMarkdown content={str(props.text)} />
    </div>
  ),
);

const StatCard = define<{ label?: unknown; value?: unknown; hint?: unknown }>(
  "StatCard",
  shape({ label: dynamic, value: dynamic, hint: dynamicOptional }),
  (props) => (
    <div className={card}>
      <p className={label}>{str(props.label)}</p>
      <p className="mt-1 text-2xl font-semibold text-foreground">{str(props.value)}</p>
      {str(props.hint) && <p className="mt-0.5 text-xs text-muted">{str(props.hint)}</p>}
    </div>
  ),
);

function tone(percent: number): string {
  if (percent >= 70) return "bg-success";
  if (percent >= 40) return "bg-warning";
  return "bg-danger";
}

type MasteryItem = { label: string; percent: number };

const MasteryBars = define<{ title?: unknown; items?: MasteryItem[] }>(
  "MasteryBars",
  shape({
    title: dynamicOptional,
    items: z.array(z.object({ label: z.string(), percent: z.number() })).max(12),
  }),
  (props) => (
    <div className={card}>
      {str(props.title) && <p className={label}>{str(props.title)}</p>}
      <ul className={cn("space-y-2.5", str(props.title) && "mt-2.5")}>
        {(props.items ?? []).map((item, index) => {
          const percent = Math.max(0, Math.min(100, Math.round(item.percent)));
          return (
            <li key={`${item.label}-${index}`}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-foreground">{item.label}</span>
                <span className="font-semibold tabular-nums text-foreground">
                  {percent}%
                </span>
              </div>
              <div
                className="mt-1 h-2 overflow-hidden rounded-full bg-secondary"
                role="progressbar"
                aria-label={item.label}
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={cn("h-full rounded-full", tone(percent))}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  ),
);

const WorkedExample = define<{ problem?: unknown; steps?: string[] }>(
  "WorkedExample",
  shape({ problem: dynamic, steps: z.array(z.string()).min(1).max(8) }),
  (props) => (
    <div className={card}>
      <p className={label}>Worked example</p>
      <div className="mt-1.5 text-sm font-medium text-foreground">
        <TutorMarkdown content={str(props.problem)} />
      </div>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-foreground">
        {(props.steps ?? []).map((step, index) => (
          <li key={index}>
            <TutorMarkdown content={step} />
          </li>
        ))}
      </ol>
    </div>
  ),
);

function PracticeQuestionView({
  prompt,
  choices,
}: {
  prompt: string;
  choices: string[];
}) {
  const { onChoose } = useA2uiChat();
  return (
    <div className={card}>
      <p className={label}>Practice</p>
      <div className="mt-1.5 text-sm font-medium text-foreground">
        <TutorMarkdown content={prompt} />
      </div>
      {choices.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {choices.map((choice) => (
            <button
              key={choice}
              type="button"
              disabled={!onChoose}
              onClick={() => onChoose?.(choice)}
              className="min-h-8 rounded-full border border-border px-3 text-xs font-semibold text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-60"
            >
              {choice}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const PracticeQuestion = define<{ prompt?: unknown; choices?: string[] }>(
  "PracticeQuestion",
  shape({ prompt: dynamic, choices: z.array(z.string()).max(4).optional() }),
  (props) => (
    <PracticeQuestionView prompt={str(props.prompt)} choices={props.choices ?? []} />
  ),
);

type SessionItem = { date: string; title: string; detail?: string; status?: string };

const SessionList = define<{ title?: unknown; items?: SessionItem[] }>(
  "SessionList",
  shape({
    title: dynamicOptional,
    items: z
      .array(
        z.object({
          date: z.string(),
          title: z.string(),
          detail: z.string().optional(),
          status: z.string().optional(),
        }),
      )
      .max(12),
  }),
  (props) => (
    <div className={card}>
      {str(props.title) && <p className={label}>{str(props.title)}</p>}
      <ul className={cn("divide-y divide-border", str(props.title) && "mt-1.5")}>
        {(props.items ?? []).map((item, index) => (
          <li key={`${item.date}-${item.title}-${index}`} className="flex gap-3 py-2">
            <span className="w-16 shrink-0 text-xs font-semibold text-muted">
              {item.date}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-foreground">{item.title}</span>
              {item.detail && (
                <span className="block text-xs text-muted">{item.detail}</span>
              )}
            </span>
            {item.status && (
              <span className="shrink-0 self-center rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted">
                {item.status.toLowerCase()}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  ),
);

type QuizQuestion = { prompt: string; choices: string[] };

function QuizView({
  quizId,
  title,
  questions,
}: {
  quizId: string;
  title: string;
  questions: QuizQuestion[];
}) {
  const { quiz } = useA2uiChat();
  const [state, setState] = useState<QuizState | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  // A reloaded chat redraws the quiz with the answers already given.
  useEffect(() => {
    let live = true;
    quiz?.load(quizId).then(
      (loaded) => live && setState(loaded),
      () => undefined,
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per quiz
  }, [quizId, Boolean(quiz)]);

  const done = resultsByQuestion(state);

  async function pick(questionIndex: number, choiceIndex: number) {
    if (!quiz || busy !== null || done.has(questionIndex)) return;
    setBusy(questionIndex);
    setFailed(false);
    try {
      const graded = await quiz.answer(quizId, questionIndex, choiceIndex);
      setState(graded);
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  const finished = state !== null && state.answered >= questions.length;
  return (
    <div className={card}>
      <p className={label}>{title || "Quiz"}</p>
      <ol className="mt-2 space-y-4">
        {questions.map((question, qi) => {
          const result = done.get(qi);
          return (
            <li key={qi}>
              <div className="flex gap-1.5 text-sm font-medium text-foreground">
                <span className="text-muted">{qi + 1}.</span>
                <div className="min-w-0 flex-1">
                  <TutorMarkdown content={question.prompt} />
                </div>
              </div>
              <div className="mt-2 flex flex-col gap-1.5">
                {question.choices.map((choice, ci) => {
                  const right = result?.correctIndex === ci;
                  const wrong = result?.choiceIndex === ci && !result.correct;
                  return (
                    <button
                      key={ci}
                      type="button"
                      disabled={!quiz || busy !== null || Boolean(result)}
                      onClick={() => pick(qi, ci)}
                      aria-pressed={result?.choiceIndex === ci}
                      className={cn(
                        "min-h-9 rounded-xl border px-3 py-1.5 text-left text-sm disabled:cursor-not-allowed",
                        !result &&
                          "border-border text-foreground hover:bg-primary-soft disabled:opacity-60",
                        right && "border-success bg-success-soft text-foreground",
                        wrong && "border-danger bg-danger-soft text-foreground",
                        result && !right && !wrong && "border-border text-muted",
                      )}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
              {result && (
                <div className="mt-1.5 text-xs text-muted" role="status">
                  <span
                    className={cn(
                      "font-semibold",
                      result.correct ? "text-success" : "text-danger",
                    )}
                  >
                    {result.correct ? "Correct. " : "Not quite. "}
                  </span>
                  {result.explanation}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {failed && (
        <p className="mt-2 text-xs text-danger" role="alert">
          Could not check that answer. Try again.
        </p>
      )}
      {finished && state && (
        <p className="mt-3 text-sm font-semibold text-foreground" role="status">
          Score: {state.score} / {questions.length}
        </p>
      )}
    </div>
  );
}

const Quiz = define<{ quizId?: unknown; title?: unknown; questions?: QuizQuestion[] }>(
  "Quiz",
  shape({
    quizId: z.string(),
    title: dynamicOptional,
    questions: z
      .array(z.object({ prompt: z.string(), choices: z.array(z.string()).min(2).max(4) }))
      .min(1)
      .max(5),
  }),
  (props) => (
    <QuizView
      quizId={str(props.quizId)}
      title={str(props.title)}
      questions={props.questions ?? []}
    />
  ),
);

function ActionProposalView({
  actionId,
  summary,
  fields,
}: {
  actionId: string;
  summary: string;
  fields: ProposalCardProps;
}) {
  const { proposal, proposalBusy, onResolve, renderProposal } = useA2uiChat();
  const view = proposalView(fields);

  // An app with its own approval card (admin, center) draws it while pending.
  if (view.kind === "pending") {
    const own = renderProposal?.(actionId);
    if (own) return <>{own}</>;
  }

  // Waiting for the student: the live card with its buttons and fields.
  if (view.kind === "pending" && proposal && proposal.actionId === actionId && onResolve) {
    return (
      <ActionCard
        inline
        proposal={proposal}
        busy={Boolean(proposalBusy)}
        onResolve={onResolve}
      />
    );
  }

  // Decided (or no longer live): the same plan stays on screen, with the result.
  const tone =
    view.kind === "applied"
      ? "text-success"
      : view.kind === "failed"
        ? "text-danger"
        : "text-muted";
  const Icon =
    view.kind === "applied" ? LuCheck : view.kind === "failed" ? LuCircleX : LuMinus;
  const heading =
    view.kind === "applied"
      ? "Done"
      : view.kind === "failed"
        ? view.partly
          ? "Partly applied"
          : "Not applied"
        : view.kind === "dismissed"
          ? "Dismissed"
          : "Suggested change";
  return (
    <div className={card} role="region" aria-label="Suggested change">
      <div className="flex items-center justify-between gap-3">
        <p className={label}>Suggested change</p>
        {view.kind !== "pending" && (
          <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", tone)}>
            <Icon className="h-3.5 w-3.5" aria-hidden />
            {heading}
          </span>
        )}
      </div>
      {/* The result comes first, so it is seen without scrolling a long plan. */}
      {view.kind !== "pending" && view.outcome && (
        <div
          className="mt-2 flex flex-wrap items-center justify-between gap-2"
          role="status"
        >
          <p className={cn("flex items-center gap-1.5 text-sm font-medium", tone)}>
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {view.outcome}
          </p>
          {view.link && (
            <Link
              href={view.link.href}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {view.link.label} →
            </Link>
          )}
        </div>
      )}
      <div
        className={cn(
          "text-sm text-foreground",
          view.kind !== "pending" && "mt-3 border-t border-border pt-3",
          view.kind === "pending" && "mt-1.5",
          view.kind !== "applied" && view.steps.length === 0 && "opacity-80",
        )}
      >
        {view.steps.length > 0 ? (
          <ProposalSteps steps={view.steps} note={view.note} />
        ) : (
          <TutorMarkdown content={summary} />
        )}
      </div>
    </div>
  );
}

const ActionProposal = define<
  {
    actionId?: unknown;
    summary?: unknown;
    destructive?: unknown;
  } & ProposalCardProps
>(
  "ActionProposal",
  shape({
    actionId: z.string(),
    summary: dynamic,
    destructive: z.boolean().optional(),
    status: z.enum(["pending", "applied", "dismissed", "failed"]).optional(),
    outcome: dynamicOptional,
    linkLabel: z.string().optional(),
    linkPath: z.string().optional(),
    note: z.string().optional(),
    steps: z
      .array(
        z.object({
          summary: z.string(),
          destructive: z.boolean().optional(),
          details: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
          status: z.enum(["done", "failed", "not_run"]).optional(),
          outcome: z.string().optional(),
        }),
      )
      .max(10)
      .optional(),
  }),
  (props) => (
    <ActionProposalView
      actionId={str(props.actionId)}
      summary={str(props.summary)}
      fields={props}
    />
  ),
);

type TableProps = {
  title?: unknown;
  columns?: string[];
  rows?: string[][];
  total?: number;
};

function DataTableView({ title, columns, rows, total }: {
  title: string;
  columns: string[];
  rows: string[][];
  total?: number;
}) {
  const [sort, setSort] = useState<{ column: number; desc: boolean } | null>(null);
  const shown = sort
    ? [...rows].sort((a, b) => {
        const x = a[sort.column] ?? "";
        const y = b[sort.column] ?? "";
        const numeric = Number(x) - Number(y);
        const order = Number.isNaN(numeric) ? x.localeCompare(y) : numeric;
        return sort.desc ? -order : order;
      })
    : rows;
  return (
    <div className={card}>
      {title && <p className={label}>{title}</p>}
      <div className={cn("overflow-x-auto", title && "mt-2")}>
        <table className="w-full min-w-max border-collapse text-left text-sm">
          <thead>
            <tr>
              {columns.map((column, index) => {
                const active = sort?.column === index;
                return (
                  <th
                    key={`${column}-${index}`}
                    scope="col"
                    aria-sort={
                      active ? (sort.desc ? "descending" : "ascending") : "none"
                    }
                    className="border-b border-border pb-1.5 pr-4 text-xs font-semibold text-muted"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSort((current) =>
                          current?.column === index
                            ? { column: index, desc: !current.desc }
                            : { column: index, desc: false },
                        )
                      }
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      {column}
                      {active && <span aria-hidden>{sort.desc ? "▼" : "▲"}</span>}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, r) => (
              <tr key={r} className="border-b border-border last:border-0">
                {columns.map((_, c) => (
                  <td key={c} className="py-1.5 pr-4 text-foreground">
                    {row[c] ?? "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total !== undefined && total > rows.length && (
        <p className="mt-2 text-xs text-muted">
          Showing {rows.length} of {total}
        </p>
      )}
    </div>
  );
}

const DataTable = define<TableProps>(
  "DataTable",
  shape({
    title: dynamicOptional,
    columns: z.array(z.string()).min(1).max(8),
    rows: z.array(z.array(z.string()).max(8)).max(50),
    total: z.number().int().min(0).optional(),
  }),
  (props) => (
    <DataTableView
      title={str(props.title)}
      columns={props.columns ?? []}
      rows={props.rows ?? []}
      total={props.total}
    />
  ),
);

type Bar = { label: string; value: number; display?: string };

const BarChart = define<{ title?: unknown; items?: Bar[] }>(
  "BarChart",
  shape({
    title: dynamicOptional,
    items: z
      .array(
        z.object({
          label: z.string(),
          value: z.number().min(0),
          display: z.string().optional(),
        }),
      )
      .max(24),
  }),
  (props) => {
    const items = props.items ?? [];
    const max = Math.max(1, ...items.map((item) => item.value));
    return (
      <div className={card}>
        {str(props.title) && <p className={label}>{str(props.title)}</p>}
        <ul className={cn("space-y-2", str(props.title) && "mt-2.5")}>
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-foreground">{item.label}</span>
                <span className="shrink-0 font-semibold tabular-nums text-foreground">
                  {item.display ?? item.value}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden>
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${(item.value / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  },
);

export const astraCatalog = new Catalog(ASTRA_CATALOG_ID, "1.0", [
  Markdown,
  StatCard,
  MasteryBars,
  WorkedExample,
  PracticeQuestion,
  SessionList,
  Quiz,
  ActionProposal,
  DataTable,
  BarChart,
]);
