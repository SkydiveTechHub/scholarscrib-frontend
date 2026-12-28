"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { LuCheck, LuChevronDown, LuSearch } from "react-icons/lu";
import { useSubjectCurriculum } from "@/hooks/api/use-subject-curriculum";
import { cn } from "@/lib/utils";

type TopicOption = {
  /** Unique per row: the same slug can be taught in more than one class/term. */
  key: string;
  slug: string;
  title: string;
  classLevel: string;
  term: string;
};

const TERM_ORDER = ["FIRST", "SECOND", "THIRD"];
const TERM_LABELS: Record<string, string> = {
  FIRST: "1st term",
  SECOND: "2nd term",
  THIRD: "3rd term",
};

const ALL = "ALL";

function termLabel(term: string): string {
  return (
    TERM_LABELS[term] ?? term.charAt(0) + term.slice(1).toLowerCase()
  );
}

function termRank(term: string): number {
  const i = TERM_ORDER.indexOf(term);
  return i === -1 ? TERM_ORDER.length : i;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm";

/**
 * Pick a classroom topic from the subject's saved curriculum, instead of
 * typing its slug. A search box narrows by name and the tabs narrow by term;
 * topics are grouped under their class level.
 *
 * `optional` adds a "No specific topic" row, for task types that can run
 * without one (a topic quiz); lessons need a topic, so they leave it off.
 *
 * If the curriculum cannot be loaded the picker falls back to the plain slug
 * input it replaces, so a tutor is never blocked from building an assignment.
 *
 * Render it with `key={subjectSlug}`: a new subject is a whole new topic list,
 * and remounting is what resets the search box and term tab.
 */
export function TopicPicker({
  subjectSlug,
  value,
  onChange,
  optional = false,
}: {
  subjectSlug: string;
  /** The selected topic slug, or "" for none. */
  value: string;
  onChange: (slug: string) => void;
  optional?: boolean;
}) {
  const curriculum = useSubjectCurriculum(subjectSlug || null);
  const listId = useId();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState<string>(ALL);

  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const options = useMemo<TopicOption[]>(() => {
    const levels = curriculum.data?.levels ?? [];
    return levels.flatMap((level) =>
      level.topics.map((topic) => ({
        key: `${level.classLevel}|${level.term}|${topic.slug}`,
        slug: topic.slug,
        title: topic.title,
        classLevel: level.classLevel,
        term: level.term.toUpperCase(),
      })),
    );
  }, [curriculum.data]);

  const terms = useMemo(
    () =>
      Array.from(new Set(options.map((o) => o.term))).sort(
        (a, b) => termRank(a) - termRank(b) || a.localeCompare(b),
      ),
    [options],
  );

  const selected = options.find((o) => o.slug === value);

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matching = options.filter(
      (o) =>
        (term === ALL || o.term === term) &&
        (!q ||
          o.title.toLowerCase().includes(q) ||
          o.slug.toLowerCase().includes(q)),
    );
    const byLevel = new Map<string, TopicOption[]>();
    for (const o of matching) {
      const rows = byLevel.get(o.classLevel) ?? [];
      rows.push(o);
      byLevel.set(o.classLevel, rows);
    }
    return Array.from(byLevel.entries())
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
      .map(([classLevel, rows]) => ({
        classLevel,
        // Terms in order within a class; the API order is kept inside a term.
        rows: rows
          .map((row, index) => ({ row, index }))
          .sort(
            (a, b) =>
              termRank(a.row.term) - termRank(b.row.term) || a.index - b.index,
          )
          .map(({ row }) => row),
      }));
  }, [options, search, term]);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    function onPointerDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  function choose(slug: string) {
    onChange(slug);
    setOpen(false);
    setSearch("");
  }

  // No subject yet: nothing to list.
  if (!subjectSlug) {
    return (
      <button type="button" disabled className={cn(INPUT_CLASS, "text-left text-muted opacity-70")}>
        Pick a subject first
      </button>
    );
  }

  // The list could not be loaded, or the subject has no topics saved: keep the
  // tutor moving with the manual slug input.
  if (curriculum.isError || (curriculum.isSuccess && options.length === 0)) {
    return (
      <div className="space-y-1.5">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT_CLASS}
          placeholder="e.g. quadratic-equations"
        />
        <p className="text-xs text-muted">
          {curriculum.isError
            ? "Couldn't load this subject's topics, so type the topic slug instead."
            : "No topics are saved for this subject yet, so type the topic slug instead."}
        </p>
      </div>
    );
  }

  const loading = curriculum.isPending;

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        disabled={loading}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          INPUT_CLASS,
          "flex items-center justify-between gap-2 text-left",
          loading && "opacity-70",
        )}
      >
        <span className={cn("min-w-0 truncate", !selected && !value && "text-muted")}>
          {loading
            ? "Loading topics…"
            : selected
              ? selected.title
              : value
                ? value
                : optional
                  ? "Any topic"
                  : "Select a topic"}
        </span>
        <span className="flex flex-shrink-0 items-center gap-2">
          {selected ? (
            <span className="text-xs text-muted">
              {selected.classLevel} · {termLabel(selected.term)}
            </span>
          ) : null}
          <LuChevronDown
            className={cn("h-4 w-4 text-muted transition-transform", open && "rotate-180")}
          />
        </span>
      </button>

      {open ? (
        <div className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-xl border border-border bg-card shadow-lift">
          <div className="space-y-2.5 border-b border-border p-2.5">
            <div className="relative">
              <LuSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topics"
                aria-label="Search topics"
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div role="tablist" aria-label="Filter by term" className="flex flex-wrap gap-1.5">
              {[ALL, ...terms].map((t) => {
                const active = term === t;
                return (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTerm(t)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted hover:text-foreground",
                    )}
                  >
                    {t === ALL ? "All terms" : termLabel(t)}
                  </button>
                );
              })}
            </div>
          </div>

          <div id={listId} role="listbox" aria-label="Topics" className="max-h-64 overflow-y-auto py-1">
            {optional ? (
              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => choose("")}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-muted hover:bg-secondary"
              >
                Any topic
                {!value ? <LuCheck className="h-4 w-4 text-primary" /> : null}
              </button>
            ) : null}

            {groups.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted">
                No topics match{search.trim() ? ` “${search.trim()}”` : ""}
                {term !== ALL ? ` in ${termLabel(term)}` : ""}.
              </p>
            ) : (
              groups.map((group) => (
                <div key={group.classLevel}>
                  <p className="sticky top-0 bg-card px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-muted">
                    {group.classLevel}
                  </p>
                  {group.rows.map((o) => {
                    const isSelected = o.slug === value;
                    return (
                      <button
                        key={o.key}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => choose(o.slug)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-secondary",
                          isSelected && "bg-primary-soft text-primary-soft-foreground",
                        )}
                      >
                        <span className="min-w-0 truncate">{o.title}</span>
                        <span className="flex flex-shrink-0 items-center gap-2">
                          {term === ALL ? (
                            <span className="text-xs text-muted">{termLabel(o.term)}</span>
                          ) : null}
                          {isSelected ? <LuCheck className="h-4 w-4 text-primary" /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
