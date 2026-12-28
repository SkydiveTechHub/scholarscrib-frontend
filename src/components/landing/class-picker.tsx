"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  LuArrowRight,
  LuBookOpen,
  LuCalendarClock,
  LuChartLine,
  LuClipboardList,
  LuLibrary,
  LuMonitorCheck,
  LuRepeat,
  LuTarget,
} from "react-icons/lu";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { SectionHeader } from "./section";
import { Reveal } from "./reveal";

type Audience = {
  id: string;
  label: string;
  headline: string;
  summary: string;
  cta: string;
  points: { icon: IconType; title: string; text: string }[];
};

/**
 * One tab per kind of student. This is the page's answer to "is this for
 * me?": an SS1 student and a JAMB resitter need different first sentences, and
 * a single generic pitch served the exam-year student only.
 */
const AUDIENCES: Audience[] = [
  {
    id: "ss1",
    label: "SS1",
    headline: "Build strong foundations from day one.",
    summary:
      "No exam in sight, which is exactly when habits are cheapest to build.",
    cta: "Start as an SS1 student",
    points: [
      {
        icon: LuBookOpen,
        title: "Notes that follow your term",
        text: "Pick your class and term and learn each topic as your school teaches it.",
      },
      {
        icon: LuClipboardList,
        title: "Quick checks after every topic",
        text: "Short quizzes show whether you understood it, not just read it.",
      },
      {
        icon: LuRepeat,
        title: "Flashcards that make it stick",
        text: "Spaced repetition brings a topic back right before you’d forget it.",
      },
    ],
  },
  {
    id: "ss2",
    label: "SS2",
    headline: "Stay on pace, term by term.",
    summary:
      "The middle year is where students quietly fall behind. Catch it early.",
    cta: "Start as an SS2 student",
    points: [
      {
        icon: LuLibrary,
        title: "The full curriculum for your class",
        text: "Every subject and topic for SS2, organised by term, in one place.",
      },
      {
        icon: LuChartLine,
        title: "See what you’re keeping",
        text: "Progress tracks what you remember over time, not only what you scored once.",
      },
      {
        icon: LuCalendarClock,
        title: "A timetable around school",
        text: "Build a study schedule that fits your week, and Astra can help draft it.",
      },
    ],
  },
  {
    id: "ss3",
    label: "SS3",
    headline: "Exam year, handled.",
    summary:
      "Everything you learned since SS1, sharpened for WAEC, JAMB and NECO.",
    cta: "Start as an SS3 student",
    points: [
      {
        icon: LuMonitorCheck,
        title: "A full JAMB CBT simulation",
        text: "180 questions, four subjects, 120 minutes, in the real exam’s layout.",
      },
      {
        icon: LuClipboardList,
        title: "Past questions, graded properly",
        text: "WAEC, JAMB and NECO papers by topic and year, scored on the real scale.",
      },
      {
        icon: LuCalendarClock,
        title: "A plan built backwards",
        text: "Set your exam date and the plan works back from it, weakest topics first.",
      },
    ],
  },
  {
    id: "resit",
    label: "Resitting",
    headline: "A structured second attempt.",
    summary:
      "Out of school, preparing alone. Get the whole syllabus and a clear routine.",
    cta: "Start as a resitter",
    points: [
      {
        icon: LuLibrary,
        title: "The whole syllabus, no timetable needed",
        text: "Learn at your own pace, topic by topic, without waiting on a class.",
      },
      {
        icon: LuTarget,
        title: "Find where marks are leaking",
        text: "Weak topics are flagged from your own answers, so revision isn’t guesswork.",
      },
      {
        icon: LuMonitorCheck,
        title: "Practise like it’s the real day",
        text: "Timed mocks and CBT sessions remove the surprises of exam day.",
      },
    ],
  },
];

/**
 * One small product illustration per tab, built from the same UI the app
 * uses so it shows the product rather than a stock image. Each answers "what
 * will I actually see?" for that class.
 */
function VisualShell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="w-full rounded-2xl border hairline surface-2 p-4 lg:max-w-xs"
      aria-hidden
    >
      <p className="text-[10px] font-extrabold uppercase tracking-widest ink-faint">
        {label}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Bar({
  name,
  pct,
  status,
  className,
}: {
  name: string;
  pct: number;
  status: string;
  className: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="ink">{name}</span>
        <span className="ink-muted">{status}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full", className)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

const VISUALS: Record<string, React.ReactNode> = {
  ss1: (
    <VisualShell label="Quick check · Photosynthesis">
      <p className="text-sm font-extrabold ink">
        Where does photosynthesis happen?
      </p>
      <div className="mt-3 space-y-2">
        {[
          { t: "Chloroplast", ok: true },
          { t: "Mitochondrion", ok: false },
        ].map((o) => (
          <div
            key={o.t}
            className={cn(
              "flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold",
              o.ok
                ? "border-success/40 bg-success-soft text-success"
                : "hairline surface ink-muted",
            )}
          >
            {o.t}
            {o.ok ? <span>✓ Correct</span> : null}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs font-semibold ink-muted">
        Next review in 3 days
      </p>
    </VisualShell>
  ),
  ss2: (
    <VisualShell label="What you're keeping · Term 2">
      <div className="space-y-3.5">
        <Bar name="Mathematics" pct={82} status="Strong" className="bg-success" />
        <Bar name="Chemistry" pct={55} status="Developing" className="bg-primary" />
        <Bar name="Biology" pct={28} status="Fading" className="bg-accent" />
      </div>
    </VisualShell>
  ),
  ss3: (
    <VisualShell label="Your plan · JAMB UTME">
      <p className="text-2xl font-extrabold tracking-tight ink">
        42 <span className="text-sm font-bold ink-muted">days to go</span>
      </p>
      <ul className="mt-3 space-y-2 text-xs font-bold">
        {[
          ["Week 1", "Chemistry: organic basics"],
          ["Week 2", "Physics: electricity"],
          ["Week 3", "Full CBT mock"],
        ].map(([w, t]) => (
          <li
            key={w}
            className="flex items-center justify-between rounded-lg border hairline surface px-3 py-2"
          >
            <span className="ink-muted">{w}</span>
            <span className="ink">{t}</span>
          </li>
        ))}
      </ul>
    </VisualShell>
  ),
  resit: (
    <VisualShell label="Where marks are leaking">
      <div className="space-y-3.5">
        <Bar name="Organic chemistry" pct={38} status="Weak" className="bg-danger" />
        <Bar name="Electricity" pct={46} status="Weak" className="bg-danger" />
        <Bar name="Comprehension" pct={61} status="Developing" className="bg-primary" />
      </div>
      <p className="mt-3 text-xs font-semibold ink-muted">
        Start with the red ones.
      </p>
    </VisualShell>
  ),
};

export function ClassPicker() {
  const [activeId, setActiveId] = useState(AUDIENCES[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = AUDIENCES.findIndex((a) => a.id === activeId);
  const active = AUDIENCES[activeIndex];

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % AUDIENCES.length;
    else if (e.key === "ArrowLeft")
      next = (index - 1 + AUDIENCES.length) % AUDIENCES.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = AUDIENCES.length - 1;
    else return;
    e.preventDefault();
    setActiveId(AUDIENCES[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <section id="classes" className="scroll-mt-20">
      <div className="landing-container py-16 lg:py-24">
        <SectionHeader
          eyebrow="Made for your class"
          title={
            <>
              Whatever class you’re in,{" "}
              <span className="gradient-text animate-gradient-pan">
                there’s a way in.
              </span>
            </>
          }
          description="Tell us where you are. We’ll show you what ScholarsCrib does for you."
        />

        <Reveal delay={100}>
          <div
            role="tablist"
            aria-label="Choose your class"
            className="mx-auto mt-10 flex w-full max-w-md gap-1 rounded-2xl border hairline surface p-1 shadow-card sm:max-w-xl"
          >
            {AUDIENCES.map((a, i) => {
              const selected = a.id === activeId;
              return (
                <button
                  key={a.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`class-tab-${a.id}`}
                  aria-selected={selected}
                  aria-controls={`class-panel-${a.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(a.id)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={cn(
                    "h-11 flex-1 rounded-xl px-2 text-sm font-extrabold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                    selected
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "ink-muted hover:bg-secondary hover:text-foreground",
                  )}
                >
                  {a.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`class-panel-${active.id}`}
            aria-labelledby={`class-tab-${active.id}`}
            className="mx-auto mt-6 max-w-5xl rounded-3xl border hairline surface p-6 shadow-card sm:p-8 lg:p-10"
          >
            {/* key remounts the block so the content re-enters on every switch */}
            <div key={active.id} className="animate-fade-in">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
                <div className="max-w-xl">
                  <h3 className="text-2xl font-extrabold tracking-tight ink sm:text-3xl">
                    {active.headline}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed ink-muted">
                    {active.summary}
                  </p>
                  <Link
                    href="/register"
                    className={buttonClass("primary", "lg", "btn-shine mt-6 px-6")}
                  >
                    {active.cta}
                    <LuArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                {VISUALS[active.id]}
              </div>

              <ul className="mt-8 grid gap-4 border-t hairline pt-8 md:grid-cols-3">
                {active.points.map((p) => (
                  <li key={p.title} className="flex gap-3.5 md:block">
                    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <p.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold ink md:mt-4">
                        {p.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed ink-muted">
                        {p.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
