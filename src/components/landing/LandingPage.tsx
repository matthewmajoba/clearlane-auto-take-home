import type { Metadata } from "next";
import Image from "next/image";
import { ClosingPicker } from "@/components/compare/ClosingPicker";
import { ComparisonForm } from "@/components/compare/ComparisonForm";
import { ComparisonProvider } from "@/components/compare/ComparisonProvider";
import { StickyCta } from "@/components/compare/StickyCta";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import { CtaBand } from "@/components/ui/CtaBand";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StepCards, type Step } from "@/components/ui/StepCards";
import { OptionsPreview } from "./OptionsPreview";
import { AgeArt, OptionsArt, ZipArt } from "@/components/illustrations/StepArt";
import { WhyClearLane } from "./WhyClearLane";
import { Wordmark } from "@/components/ui/Wordmark";
import heroImage from "@/assets/hero-golden-road.jpg";
import styles from "./LandingPage.module.css";

/** Metadata for the campaign page route. */
export const landingMetadata: Metadata = {
  title: "Compare auto insurance options for your age",
  description:
    "Choose your age range, add your ZIP code, and see auto insurance options available where you live. Free, in about 30 seconds.",
  // Paid-traffic landing page: keep it out of search results.
  robots: { index: false, follow: true },
};

/** Kept to one line each, and ending on the payoff: this is a glance, not a read. */
const NEXT_STEPS: Step[] = [
  { title: "Pick your age range", body: "One tap. No birth date, just a range.", Art: AgeArt },
  { title: "Add your ZIP code", body: "Prices and options vary by area.", Art: ZipArt },
  { title: "See your options", body: "Side by side, in plain words. Choose what fits.", Art: OptionsArt },
];

/**
 * Questions phrased the way a hopeful visitor would ask them, not the way a
 * worried one would: "Is it free?" rather than "Does it cost anything?".
 * Every answer stays fully honest, including how ClearLane is paid and that
 * it isn't an insurer.
 */
const FAQS: AccordionItem[] = [
  {
    question: "How long does it take?",
    answer: (
      <p>
        About 30 seconds. Two questions, your age range and ZIP code, and then you see the options available where
        you live.
      </p>
    ),
  },
  {
    question: "Will anyone call me?",
    answer: (
      <p>
        Not unless you ask. You see your options on screen first, and you decide whether to request a quote from an
        insurer.
      </p>
    ),
  },
  {
    question: "Why my age range and ZIP code?",
    answer: (
      <p>
        Both affect which options and prices are available to you. We ask for a range, not your birth date, and a
        ZIP code, not your address.
      </p>
    ),
  },
  {
    question: "Is it free?",
    answer: (
      <p>
        Yes. Comparing is free, and you decide whether to go further. ClearLane may be paid when you connect with
        a provider.
      </p>
    ),
  },
  {
    question: "Who is ClearLane?",
    answer: (
      <p>
        A comparison and referral service that shows you options in plain language. We&apos;re not an insurer: if
        you choose a policy, you buy it directly from the insurance company.
      </p>
    ),
  },
];

/**
 * The campaign landing page for the ad "Compare auto insurance options for
 * your age". The headline echoes the ad and names the audience; the line
 * under it says how little it takes and what you get.
 */
export function LandingPage() {
  return (
    <ComparisonProvider>
      {/* One root element on purpose: on client-side navigation Next.js
          scrolls the page's top-level elements into view. With several
          siblings (header, main, footer, fixed bars) those scrolls fought
          each other and landed visitors mid-page instead of at the form. */}
      <div>
      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          {/* Nothing but the brand up here: a "not an insurer" note above the
              headline raised a question before the visitor had read the
              offer. The disclosure lives in the FAQ and the footer. */}
          <Wordmark />
        </div>
      </header>

      <main id="main">
        {/* Hero, after the reference page's proven shape: a full-bleed photo
            of the open road, and one card that holds the ad's promise and
            the first question. Nothing else competes with it. */}
        <section className={styles.hero} aria-labelledby="hero-title">
          <Image
            src={heroImage}
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className={styles.heroImage}
          />
          <div className={`container ${styles.heroInner}`}>
            <div className={styles.heroCard}>
              <ComparisonForm
                header={
                  <>
                    <h1 id="hero-title" className={styles.heroTitle}>
                      Car insurance options for drivers your age
                    </h1>
                    <p className={styles.heroSub}>
                      Two quick questions, then see your options.
                    </p>
                  </>
                }
              />
            </div>
          </div>
        </section>

        {/* What happens next */}
        <section className="section" aria-labelledby="next-title">
          <div className="container">
            <SectionHeading id="next-title" eyebrow="How it works" title="What happens next" />
            <StepCards steps={NEXT_STEPS} />
          </div>
        </section>

        <OptionsPreview />
        <WhyClearLane />

        {/* FAQ */}
        <section className="section section-sand" aria-labelledby="faq-title">
          <div className={`container ${styles.faq}`}>
            <SectionHeading id="faq-title" eyebrow="Questions" title="Common questions" />
            <Accordion items={FAQS} />
          </div>
        </section>

        <CtaBand
          id="final-cta"
          title="Start with your age range"
          body="Pick one and we'll take you to the last question."
        >
          <ClosingPicker />
        </CtaBand>
      </main>

      <SiteFooter compact />
      <StickyCta />
      </div>
    </ComparisonProvider>
  );
}
