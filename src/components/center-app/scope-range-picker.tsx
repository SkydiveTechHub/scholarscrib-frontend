"use client";

import { cn } from "@/lib/utils";
import {
  CLASS_LEVELS,
  TERMS,
  TERM_LABELS,
  describeScopeRange,
  expandScopeRange,
  scopeOrdinal,
  type ScopePoint,
} from "@/lib/curriculum-scope";

/** Question counts per slot, keyed "SS1:FIRST". */
export type ScopeCounts = ReadonlyMap<string, number>;

const slotKey = (p: ScopePoint) => `${p.classLevel}:${p.term}`;

const SELECT_CLASS =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm";

/** The whole senior secondary syllabus: SS1 1st term to SS3 3rd term. */
export const WHOLE_SYLLABUS: { from: ScopePoint; to: ScopePoint } = {
  from: { classLevel: "SS1", term: "FIRST" },
  to: { classLevel: "SS3", term: "THIRD" },
};

/**
 * Choose which class level and term a mock exam draws from: one term, or a
 * run of terms. This is the same model the student mock exam picker uses
 * (`@/lib/curriculum-scope`), without its per-term question counts, which the
 * center console has no source for.
 *
 * Pass `counts` (questions per slot, for the chosen subject and board) to show
 * how much each term holds and warn when the chosen scope is empty. Leave it
 * out while the counts load or if they could not be loaded.
 *
 * Controlled. When `range` is off only `from` is read and the scope is that one
 * term; the parent sends `to` equal to `from`.
 */
export function ScopeRangePicker({
  range,
  onRangeChange,
  from,
  to,
  onFromChange,
  onToChange,
  counts,
}: {
  counts?: ScopeCounts | null;
  range: boolean;
  onRangeChange: (range: boolean) => void;
  from: ScopePoint;
  to: ScopePoint;
  onFromChange: (point: ScopePoint) => void;
  onToChange: (point: ScopePoint) => void;
}) {
  const effectiveTo = range ? to : from;
  const available = counts
    ? expandScopeRange(from, effectiveTo).reduce(
        (sum, p) => sum + (counts.get(slotKey(p)) ?? 0),
        0,
      )
    : null;

  return (
    <fieldset className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <legend className="text-sm font-semibold">Class and term</legend>
        <button
          type="button"
          onClick={() => {
            onRangeChange(true);
            onFromChange(WHOLE_SYLLABUS.from);
            onToChange(WHOLE_SYLLABUS.to);
          }}
          className="text-xs font-semibold text-primary hover:underline"
        >
          Use the whole syllabus
        </button>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={range}
          onChange={(e) => {
            onRangeChange(e.target.checked);
            // Leaving range mode: collapse to the single term already chosen.
            if (!e.target.checked) onToChange(from);
            // Entering it: a stale "to" from before may now sit before "from".
            else if (scopeOrdinal(to) < scopeOrdinal(from)) onToChange(from);
          }}
          className="h-4 w-4 accent-[var(--app-primary)]"
        />
        Cover a range of terms
      </label>

      <div className={cn("grid gap-3", range && "sm:grid-cols-2")}>
        <ScopePointFields
          label={range ? "From" : "Class and term"}
          value={from}
          onChange={onFromChange}
          counts={counts}
        />
        {range ? (
          <ScopePointFields
            label="To"
            value={to}
            onChange={onToChange}
            counts={counts}
          />
        ) : null}
      </div>

      <p className="text-xs text-muted">
        Questions are drawn from {describeScopeRange(from, effectiveTo)}
        {available != null && available > 0
          ? ` (${available.toLocaleString()} available).`
          : "."}
      </p>
      {available === 0 ? (
        <p
          role="alert"
          className="rounded-lg border border-tone-amber-line bg-tone-amber-soft px-3 py-2 text-xs text-tone-amber-ink"
        >
          There are no questions for this subject and exam board in that scope.
          Widen the range or pick another board.
        </p>
      ) : null}
    </fieldset>
  );
}

function ScopePointFields({
  label,
  value,
  onChange,
  counts,
}: {
  counts?: ScopeCounts | null;
  label: string;
  value: ScopePoint;
  onChange: (point: ScopePoint) => void;
}) {
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-semibold text-muted">{label}</span>
      <div className="grid grid-cols-2 gap-2">
        <select
          aria-label={`${label} class level`}
          value={value.classLevel}
          onChange={(e) =>
            onChange({
              ...value,
              classLevel: e.target.value as ScopePoint["classLevel"],
            })
          }
          className={SELECT_CLASS}
        >
          {CLASS_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
        <select
          aria-label={`${label} term`}
          value={value.term}
          onChange={(e) =>
            onChange({ ...value, term: e.target.value as ScopePoint["term"] })
          }
          className={SELECT_CLASS}
        >
          {TERMS.map((term) => (
            <option key={term} value={term}>
              {TERM_LABELS[term]}
              {counts
                ? ` · ${counts.get(slotKey({ classLevel: value.classLevel, term })) ?? 0}`
                : ""}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
