import { Hero } from "@/components/landing/hero";
import { ClassPicker } from "@/components/landing/class-picker";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ExamReady } from "@/components/landing/exam-ready";
import { Subjects } from "@/components/landing/subjects";
import { Audiences } from "@/components/landing/audiences";
import { Pricing } from "@/components/landing/pricing";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { GoogleCallback } from "@/components/auth/google-callback";
import { buildMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/json-ld";
import { FAQS } from "@/components/landing/faq-data";
import { faqPageJsonLd, organisationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import { isPricingVisible } from "@/lib/features";

export const metadata = buildMetadata({
  title: "ScholarsCrib — Your digital school, from SS1 to exam day",
  description:
    "Lessons by class and term, practice that finds your gaps, and a daily study plan for Nigerian SS1, SS2 and SS3 students. Plus WAEC, JAMB and NECO exam practice.",
  path: "/",
});

export default function LandingPage() {
  return (
    <>
      <GoogleCallback />
      <JsonLd data={organisationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={faqPageJsonLd(FAQS)} />
      <Hero />
      <ClassPicker />
      <HowItWorks />
      <ExamReady />
      <Subjects />
      <Audiences />
      {isPricingVisible() ? <Pricing /> : null}
      <Faq />
      <FinalCta />
    </>
  );
}
