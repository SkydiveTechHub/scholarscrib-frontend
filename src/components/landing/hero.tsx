import Link from "next/link";
import {
  LuArrowRight,
  LuBookOpen,
  LuCircleCheck,
  LuFlame,
  LuRepeat,
  LuTarget,
  LuWandSparkles,
} from "react-icons/lu";
import { buttonClass } from "@/components/ui/button";
import { Reveal } from "./reveal";

/**
 * The hero shows "Today's Session" rather than a past question. A question
 * says "exam prep"; a daily queue of things to do, scoped to a class and term,
 * says "school", which is the product.
 */
const SESSION = [
  {
    icon: LuRepeat,
    kind: "Revise",
    title: "Photosynthesis",
    subject: "Biology",
    why: "Fading — last seen 9 days ago",
    minutes: 5,
    tone: "bg-tone-amber-soft text-tone-amber-ink",
    done: true,
  },
  {
    icon: LuTarget,
    kind: "Practise",
    title: "Quadratic equations",
    subject: "Mathematics",
    why: "Weak spot — 2 of 6 right",
    minutes: 12,
    tone: "bg-tone-red-soft text-tone-red-ink",
    done: false,
  },
  {
    icon: LuBookOpen,
    kind: "Learn",
    title: "Newton’s second law",
    subject: "Physics",
    why: "Next in Term 2",
    minutes: 8,
    tone: "bg-tone-blue-soft text-tone-blue-ink",
    done: false,
  },
];

function SessionCard() {
  return (
    <div className="relative">
      <div
        className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-primary/20 via-brand/10 to-accent/15 blur-3xl"
        aria-hidden
      />
      <div className="glass glass-strong relative overflow-hidden rounded-3xl shadow-lift">
        <div className="flex items-center justify-between gap-3 border-b hairline px-5 py-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest ink-faint">
              Today’s session
            </p>
            <p className="mt-0.5 text-sm font-extrabold ink">25 minutes · 3 tasks</p>
          </div>
          <span className="chip bg-primary-soft text-primary-soft-foreground">
            SS2 · Term 2
          </span>
        </div>

        <ul className="space-y-2.5 p-4 sm:p-5">
          {SESSION.map((item) => (
            <li
              key={item.title}
              className={`flex items-center gap-3.5 rounded-2xl border px-3.5 py-3 ${
                item.done ? "hairline surface-2 opacity-70" : "hairline surface"
              }`}
            >
              <span
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${item.tone}`}
              >
                {item.done ? (
                  <LuCircleCheck className="h-5 w-5" />
                ) : (
                  <item.icon className="h-5 w-5" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold ink">
                  <span className="ink-faint">{item.kind} · </span>
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold ink-muted">
                  {item.subject} · {item.why}
                </p>
              </div>
              <span className="flex-shrink-0 text-xs font-bold ink-faint">
                {item.minutes} min
              </span>
            </li>
          ))}
        </ul>

        <div className="border-t hairline px-5 py-4">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="ink-muted">1 of 3 done</span>
            <span className="text-primary">Keep going</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary to-brand" />
          </div>
        </div>
      </div>

      <div className="absolute -left-4 -top-5 hidden animate-float sm:block lg:-left-10">
        <div className="glass glass-strong flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-lift">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft">
            <LuFlame className="h-4 w-4 text-accent" />
          </span>
          <div>
            <p className="text-base font-extrabold leading-none ink">7 days</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest ink-faint">
              study streak
            </p>
          </div>
        </div>
      </div>

      <div
        className="absolute -bottom-6 -right-3 hidden max-w-[15rem] animate-float sm:block lg:-right-10"
        style={{ animationDelay: "1.2s" }}
      >
        <div className="glass glass-strong rounded-2xl p-3.5 shadow-lift">
          <div className="flex items-center gap-1.5">
            <LuWandSparkles className="h-3.5 w-3.5 text-primary" />
            <p className="text-[10px] font-extrabold uppercase tracking-widest ink-faint">
              Astra · AI tutor
            </p>
          </div>
          <p className="mt-2 text-xs font-bold leading-snug ink">
            Why does a heavier object need more force to speed up?
          </p>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-24 sm:pt-32">
      <div
        className="pointer-events-none absolute inset-0 bg-grid mask-fade-b opacity-60"
        aria-hidden
      />
      <div
        className="absolute -top-40 right-[-10%] h-[32rem] w-[32rem] rounded-full animate-float-slow"
        style={{
          background:
            "radial-gradient(circle, var(--landing-hero-glow-a), transparent 65%)",
        }}
        aria-hidden
      />

      <div className="landing-container relative grid grid-cols-1 items-center gap-14 pb-20 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-28">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full glass px-3.5 py-1.5 text-xs font-bold ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
              SS1 · SS2 · SS3 · Resitters
            </span>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mt-5 text-[2.5rem] font-extrabold leading-[1.06] tracking-tight ink sm:text-5xl lg:text-[3.4rem]">
              Your digital school,{" "}
              <span className="gradient-text animate-gradient-pan">
                from SS1 to exam day.
              </span>
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-5 max-w-xl text-base leading-relaxed ink-muted sm:text-lg">
              Lessons for your class and term, practice that finds what
              you’re forgetting, and a daily plan that tells you what to do
              next.
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/register"
                className={buttonClass("primary", "lg", "btn-shine px-7")}
              >
                Start free
                <LuArrowRight className="h-4 w-4" />
              </Link>
              <a href="#how" className={buttonClass("outline", "lg", "px-7")}>
                See how it works
              </a>
            </div>
            <p className="mt-4 text-xs font-semibold ink-faint">
              Free to start · Works on any phone · Follows the Nigerian
              curriculum
            </p>
          </Reveal>
        </div>

        <Reveal delay={200} className="lg:pl-6">
          <SessionCard />
        </Reveal>
      </div>
    </section>
  );
}
