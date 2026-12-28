import { SectionHeader } from "./section";
import { Reveal } from "./reveal";

/**
 * Grouped by track rather than twelve equal cards. A student scans for their
 * own track first, so grouping answers "do you have my subjects?" in one
 * glance, and it is a fraction of the height of the old card grid.
 */
const TRACKS = [
  {
    name: "For every student",
    tone: "bg-tone-blue-soft text-tone-blue-ink border-tone-blue-line",
    subjects: ["Mathematics", "English Language", "Computer Studies"],
  },
  {
    name: "Science",
    tone: "bg-tone-green-soft text-tone-green-ink border-tone-green-line",
    subjects: [
      "Biology",
      "Chemistry",
      "Physics",
      "Further Mathematics",
      "Agricultural Science",
    ],
  },
  {
    name: "Arts",
    tone: "bg-tone-purple-soft text-tone-purple-ink border-tone-purple-line",
    subjects: ["Literature in English", "Government"],
  },
  {
    name: "Commercial",
    tone: "bg-tone-amber-soft text-tone-amber-ink border-tone-amber-line",
    subjects: ["Economics", "Commerce"],
  },
];

export function Subjects() {
  return (
    <section id="subjects" className="scroll-mt-20">
      <div className="landing-container py-16 lg:py-24">
        <SectionHeader
          eyebrow="Subjects"
          title={
            <>
              Your track, your{" "}
              <span className="gradient-text animate-gradient-pan">
                subjects.
              </span>
            </>
          }
          description="Choose Science, Arts or Commercial and your subjects follow. Each one is organised by class and term."
        />

        <Reveal delay={100}>
          <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2">
            {TRACKS.map((track) => (
              <div
                key={track.name}
                className="rounded-3xl border hairline surface p-6 shadow-card"
              >
                <p className="text-xs font-extrabold uppercase tracking-widest ink-faint">
                  {track.name}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {track.subjects.map((s) => (
                    <li
                      key={s}
                      className={`rounded-full border px-3.5 py-1.5 text-sm font-bold ${track.tone}`}
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm font-semibold ink-muted">
            More subjects are being added as lesson notes are completed.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
