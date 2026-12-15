import Link from "next/link";
import { LuArrowRight, LuCircleCheck } from "react-icons/lu";
import { buttonClass } from "@/components/ui/button";
import { Reveal } from "./reveal";

const STATS = [
  { value: "180", label: "questions in the full JAMB CBT", note: "4 subjects · 120 minutes" },
  { value: "A1–F9", label: "WAEC and NECO grading", note: "Scored on the real scale" },
  { value: "20 yrs", label: "of past papers", note: "Filed by exam, year and topic" },
];

const POINTS = [
  "Timed mocks that mirror the real interface, focus-loss warnings included",
  "Instant results with a full explanation for every question",
  "Revision that goes backwards from your exam date",
];

/** A built-in-code sketch of the JAMB CBT screen: subject tabs, timer, navigator. */
function CbtMock() {
  const subjects = ["English", "Maths", "Physics", "Chemistry"];
  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/15 bg-white text-slate-900 shadow-lift"
      aria-hidden
    >
      <div className="flex items-center justify-between gap-2 bg-slate-100 px-4 py-2.5">
        <div className="flex gap-1">
          {subjects.map((s, i) => (
            <span
              key={s}
              className={`rounded-md px-2 py-1 text-[10px] font-extrabold ${
                i === 2 ? "bg-blue-600 text-white" : "text-slate-500"
              }`}
            >
              {s}
            </span>
          ))}
        </div>
        <span className="rounded-md bg-slate-900 px-2 py-1 font-mono text-[11px] font-bold text-white">
          01:42:15
        </span>
      </div>
      <div className="p-4 sm:p-5">
        <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
          Physics · Question 14 of 40
        </p>
        <p className="mt-2 text-sm font-extrabold">
          The SI unit of force is the…
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {["Joule", "Newton", "Watt", "Pascal"].map((o, i) => (
            <div
              key={o}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold ${
                i === 1
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[10px] text-slate-600">
                {"ABCD"[i]}
              </span>
              {o}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-1">
          {Array.from({ length: 20 }, (_, i) => (
            <span
              key={i}
              className={`flex h-5 w-5 items-center justify-center rounded text-[9px] font-bold ${
                i < 13
                  ? "bg-blue-600 text-white"
                  : i === 13
                    ? "border border-blue-600 text-blue-600"
                    : "bg-slate-100 text-slate-400"
              }`}
            >
              {i + 1}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Exam readiness is the way in for most families, so it gets its own
 * high-contrast band, but it follows the learning story rather than leading
 * it. Fixed dark navy in both themes: it is a feature band, not page chrome.
 */
export function ExamReady() {
  return (
    <section id="exams" className="scroll-mt-20">
      <div className="landing-container py-8 lg:py-12">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-[#16306a] via-[#0f2250] to-[#0a1530] px-6 py-12 text-white shadow-lift sm:px-12 sm:py-16">
            <div
              className="bg-grid absolute inset-0 opacity-20"
              aria-hidden
            />
            <div
              className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl"
              aria-hidden
            />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
              <div>
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-blue-100">
                  WAEC · JAMB · NECO
                </span>
                <h2 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl">
                  When exam year comes, you’re already ready.
                </h2>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-blue-100/90">
                  Students who learned steadily from SS1 don’t cram in SS3.
                  They polish. And if you’re joining late, the same tools get
                  you exam-ready fast.
                </p>

                <ul className="mt-6 space-y-3">
                  {POINTS.map((p) => (
                    <li key={p} className="flex items-start gap-3">
                      <LuCircleCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
                      <span className="text-sm font-semibold text-blue-50">
                        {p}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className={buttonClass("secondary", "lg", "btn-shine mt-8 px-7")}
                >
                  Try a practice paper free
                  <LuArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <CbtMock />
            </div>

            <dl className="relative mt-10 grid gap-3 sm:grid-cols-3">
              {STATS.map((s) => (
                <div
                  key={s.value}
                  className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 backdrop-blur"
                >
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="block text-3xl font-extrabold tracking-tight text-white">
                      {s.value}
                    </span>
                    <span className="mt-1 block text-sm font-bold text-blue-50">
                      {s.label}
                    </span>
                    <span className="block text-xs font-semibold text-blue-200/80">
                      {s.note}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
