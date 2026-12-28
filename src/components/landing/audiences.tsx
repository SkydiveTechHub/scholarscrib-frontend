import Link from "next/link";
import { LuArrowRight, LuHeart, LuSchool } from "react-icons/lu";
import { buttonClass } from "@/components/ui/button";
import { isPricingVisible } from "@/lib/features";
import { SectionHeader } from "./section";
import { Reveal } from "./reveal";

/**
 * Parents pay and teachers will assign, but the page is for students first,
 * so both get a short, honest card below the fold instead of competing with
 * the student path. Nothing here promises an account type that does not exist:
 * the school and teacher portals are roadmap.
 */
export function Audiences() {
  const pricingVisible = isPricingVisible();

  return (
    <section id="families" className="scroll-mt-20">
      <div className="landing-container py-16 lg:py-24">
        <SectionHeader
          eyebrow="Parents and schools"
          title={
            <>
              Not a student?{" "}
              <span className="gradient-text animate-gradient-pan">
                This is for you too.
              </span>
            </>
          }
        />

        <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
          <Reveal className="h-full">
            <div className="flex h-full flex-col rounded-3xl border hairline surface p-7 shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tone-red-soft text-tone-red-ink">
                <LuHeart className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-extrabold tracking-tight ink">
                For parents and guardians
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed ink-muted">
                ScholarsCrib is built to grow understanding, not cramming.
                Your child studies the school curriculum for their class,
                sees what they’ve really mastered and what’s fading, and gets
                a clear plan each day.{" "}
                {pricingVisible
                  ? "Pricing is in naira, with a free tier and no surprises."
                  : "It's completely free to use right now, no surprises."}
              </p>
              <Link
                href="/about"
                className={buttonClass("outline", "md", "mt-6 self-start")}
              >
                Why we built it
                <LuArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100} className="h-full">
            <div className="flex h-full flex-col rounded-3xl border hairline surface p-7 shadow-card">
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tone-indigo-soft text-tone-indigo-ink">
                  <LuSchool className="h-6 w-6" />
                </span>
                <span className="chip bg-accent-soft text-accent">
                  Coming soon
                </span>
              </div>
              <h3 className="mt-5 text-xl font-extrabold tracking-tight ink">
                For teachers and schools
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed ink-muted">
                Teacher and school portals are on the way: set work, run term
                CBT exams and see how a whole class is doing. They’re not
                open yet, but we’re talking to schools now.
              </p>
              <Link
                href="/contact"
                className={buttonClass("outline", "md", "mt-6 self-start")}
              >
                Tell us about your school
                <LuArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
