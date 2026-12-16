import {
  LuBell,
  LuBookOpen,
  LuBrainCircuit,
  LuCalendarCheck,
  LuClipboardCheck,
  LuLibrary,
  LuSearch,
  LuSmartphone,
  LuTrophy,
  LuWandSparkles,
} from "react-icons/lu";
import { SectionHeader } from "./section";
import { Reveal } from "./reveal";

/**
 * Four verbs instead of the old eight-card feature grid, eight-step journey
 * and five-tab tour, which described the same features three times. The loop
 * is the product's real idea: each stage feeds the next.
 */
const STEPS = [
  {
    icon: LuBookOpen,
    title: "Learn",
    text: "Short lessons for your class and term, with worked examples, key points and maths that displays properly.",
    tone: "bg-tone-blue-soft text-tone-blue-ink",
  },
  {
    icon: LuClipboardCheck,
    title: "Practise",
    text: "Topic quizzes, past questions, mock exams and a full JAMB CBT, timed like the real thing.",
    tone: "bg-tone-green-soft text-tone-green-ink",
  },
  {
    icon: LuSearch,
    title: "Find the gaps",
    text: "Every answer updates what you know. Topics you’re starting to forget are flagged early.",
    tone: "bg-tone-amber-soft text-tone-amber-ink",
  },
  {
    icon: LuCalendarCheck,
    title: "Plan",
    text: "A daily session of three or four tasks, each with its minutes and the reason it’s there.",
    tone: "bg-tone-purple-soft text-tone-purple-ink",
  },
];

const EXTRAS = [
  { icon: LuWandSparkles, label: "Astra AI tutor (beta)" },
  { icon: LuBrainCircuit, label: "Spaced-repetition flashcards" },
  { icon: LuLibrary, label: "Textbooks, PDFs and past papers" },
  { icon: LuTrophy, label: "Streaks and badges" },
  { icon: LuBell, label: "Study reminders" },
  { icon: LuSmartphone, label: "Installs on your phone" },
];

export function HowItWorks() {
  return (
    <section
      id="how"
      className="scroll-mt-20 bg-gradient-to-b from-secondary/40 to-transparent"
    >
      <div className="landing-container py-16 lg:py-24">
        <SectionHeader
          eyebrow="How it works"
          title={
            <>
              Teach, test, diagnose, plan.{" "}
              <span className="gradient-text animate-gradient-pan">
                Then repeat.
              </span>
            </>
          }
          description="Most apps do one of these. ScholarsCrib connects all four, so what you get wrong today decides what you’re taught tomorrow."
        />

        <ol className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 90} className="h-full">
              <li className="relative flex h-full flex-col rounded-3xl border hairline surface p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${step.tone}`}
                  >
                    <step.icon className="h-6 w-6" />
                  </span>
                  <span className="text-3xl font-extrabold tracking-tight ink-faint opacity-50">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold tracking-tight ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed ink-muted">
                  {step.text}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={120}>
          <p className="mt-6 text-center text-xs font-bold uppercase tracking-widest ink-faint">
            …and back to learning, with a better plan
          </p>

          <div className="mx-auto mt-12 max-w-4xl text-center">
            <p className="text-sm font-extrabold ink">Also in the box</p>
            <ul className="mt-4 flex flex-wrap justify-center gap-2.5">
              {EXTRAS.map((e) => (
                <li
                  key={e.label}
                  className="inline-flex items-center gap-2 rounded-full border hairline surface px-3.5 py-2 text-xs font-bold ink-muted shadow-soft sm:text-sm"
                >
                  <e.icon className="h-4 w-4 text-primary" />
                  {e.label}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
