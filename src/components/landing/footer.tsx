import { Logo } from "@/components/ui/logo";
import { isPricingVisible } from "@/lib/features";

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "How it works", href: "/#how" },
      { label: "Your class", href: "/#classes" },
      { label: "Subjects", href: "/#subjects" },
      ...(isPricingVisible() ? [{ label: "Pricing", href: "/pricing" }] : []),
    ],
  },
  {
    heading: "Classes",
    links: [
      { label: "SS1", href: "/#classes" },
      { label: "SS2", href: "/#classes" },
      { label: "SS3", href: "/#classes" },
      { label: "Exam resitters", href: "/#classes" },
      { label: "Parents and schools", href: "/#families" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Help Center", href: "/#faq" },
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t hairline surface">
      <div className="landing-container py-14 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-8">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm leading-relaxed ink-muted">
              A digital school for Nigerian senior secondary students, from
              SS1 to WAEC, JAMB and NECO.
            </p>
            {/* <div className="mt-8 max-w-xs">
              <p className="text-xs font-extrabold uppercase tracking-widest ink">
                Study tips, weekly
              </p>
              <NewsletterForm />
            </div> */}
          </div>

          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <p className="text-xs font-extrabold uppercase tracking-widest ink">
                {col.heading}
              </p>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm font-semibold ink-muted transition-colors hover:text-primary"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t hairline pt-7 sm:flex-row">
          <p className="text-xs font-semibold ink-faint">
            © {new Date().getFullYear()} ScholarsCrib. All rights reserved.
          </p>
          <p className="text-xs font-semibold ink-faint">
            Built for Nigeria’s next generation of achievers.
          </p>
        </div>
      </div>
    </footer>
  );
}
