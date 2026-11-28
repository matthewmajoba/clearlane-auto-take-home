import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CoverageExplorer } from "@/components/home/CoverageExplorer";
import { ComparisonForm } from "@/components/compare/ComparisonForm";
import { ComparisonProvider } from "@/components/compare/ComparisonProvider";
import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import { CompareLink } from "@/components/ui/CompareLink";
import { CtaBand } from "@/components/ui/CtaBand";
import { ChooseArt, OptionsArt, ZipArt } from "@/components/illustrations/StepArt";
import { FeatureGrid, type Feature } from "@/components/ui/FeatureGrid";
import { ArrowRightIcon, RefreshIcon, RouteIcon, ScaleIcon } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StepCards, type Step } from "@/components/ui/StepCards";
import heroImage from "@/assets/hero-lake-road.jpg";
import { ResourceCard } from "@/components/ui/ResourceCard";
import { HOME_RESOURCES } from "@/content/articles";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "ClearLane Auto | A clearer road to your next policy" },
  description:
    "Compare auto insurance options in plain language, then choose what fits. Free, in about 30 seconds.",
};

const STEPS: Step[] = [
  { title: "Share a few details", body: "Your age range and ZIP code. That's all.", Art: ZipArt },
  { title: "Explore your options", body: "Coverage available in your area, in plain language.", Art: OptionsArt },
  { title: "Choose what fits", body: "Finish with the insurer, or don't. Your call.", Art: ChooseArt },
];

const REASONS: Feature[] = [
  {
    Icon: ScaleIcon,
    title: "Insurers price differently",
    body: "The same driver can see different prices for similar coverage.",
  },
  {
    Icon: RouteIcon,
    title: "Your life has changed",
    body: "A move, a new car or a new age range can change what you pay.",
  },
  {
    Icon: RefreshIcon,
    title: "Renewal is a good checkpoint",
    body: "A quick look before you renew means staying is a choice.",
  },
];

/** Easiest question first; every answer honest, including how ClearLane is paid. */
const FAQS: AccordionItem[] = [
  {
    question: "What do I need to start?",
    answer: <p>Just your age range and ZIP code. It takes about 30 seconds.</p>,
  },
  {
    question: "What does “full coverage” mean?",
    answer: (
      <p>
        It usually means liability plus collision and comprehensive. It doesn&apos;t mean everything is covered.{" "}
        <Link href="#coverage">See the coverage explorer</Link>.
      </p>
    ),
  },
  {
    question: "Is ClearLane an insurance company?",
    answer: (
      <p>
        No. ClearLane Auto is a comparison and referral service. We don&apos;t issue policies, set prices or handle
        claims. If you choose a policy, you buy it from the insurer.
      </p>
    ),
  },
  {
    question: "Will anyone call me?",
    answer: <p>Not unless you ask. You see your options first, then decide whether to contact an insurer.</p>,
  },
  {
    question: "Is it free?",
    answer: <p>Yes, comparing is always free for you. ClearLane may be paid when you connect with a provider.</p>,
  },
];

export default function HomePage() {
  return (
    <main id="main">
      {/* Hero, after Lemonade and Corgi: one confident line, one short
          sentence, one primary button and a quiet secondary link, over a
          photo of the open road. The age question sits beside it, so an
          exploring visitor can start without leaving the page. */}
      <section className={`on-dark ${styles.hero}`} aria-labelledby="home-title">
        <Image
          src={heroImage}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className={styles.heroImage}
        />
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <h1 id="home-title" className={styles.heroTitle}>
              A clearer road to your next policy.
            </h1>
            <p className={styles.heroLede}>Compare auto insurance options in plain language, then choose what fits.</p>
            <div className={styles.heroActions}>
              <CompareLink className="btn btn-primary btn-lg">
                Compare my options <ArrowRightIcon />
              </CompareLink>
              <a href="#how-it-works" className={styles.heroLink}>
                How it works
              </a>
            </div>
          </div>
          <div className={styles.heroForm}>
            <ComparisonProvider placement="homepage">
              <ComparisonForm />
            </ComparisonProvider>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="section" aria-labelledby="how-title">
        <div className="container">
          <SectionHeading id="how-title" eyebrow="Three steps" title="How it works" />
          <StepCards steps={STEPS} />
        </div>
      </section>

      {/* Coverage explorer */}
      <section id="coverage" className="section section-sand" aria-labelledby="coverage-title">
        <div className="container">
          <SectionHeading
            id="coverage-title"
            eyebrow="Coverage explorer"
            title="What does each coverage type do?"
            lede="Pick an example to see what it covers."
          />
          <CoverageExplorer />
        </div>
      </section>

      {/* Why compare */}
      <section className="section" aria-labelledby="why-title">
        <div className={`container ${styles.why}`}>
          <div className={styles.whyCopy}>
            <span className="eyebrow">Shopping around</span>
            <h2 id="why-title" className={styles.whyTitle}>
              Why compare?
            </h2>
            <p className={styles.whyLede}>
              Every insurer prices risk its own way, and your life keeps changing. A quick look makes sure your
              coverage still fits.
            </p>
            <CompareLink className="btn btn-primary btn-lg">
              Compare my options <ArrowRightIcon />
            </CompareLink>
          </div>
          <FeatureGrid items={REASONS} columns={1} />
        </div>
      </section>

      {/* Resources */}
      <section className="section section-sand" aria-labelledby="resources-title">
        <div className="container">
          <SectionHeading id="resources-title" eyebrow="Guides" title="Read up before you choose" />
          <ul className={styles.cards}>
            {HOME_RESOURCES.map((entry) => (
              <li key={entry.title}>
                <ResourceCard entry={entry} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" aria-labelledby="faq-title">
        <div className={`container ${styles.faq}`}>
          <SectionHeading id="faq-title" eyebrow="Questions" title="Common questions" />
          <Accordion items={FAQS} />
        </div>
      </section>

      <CtaBand id="home-cta" title="See what's available for you" body="Two quick questions, then see your options.">
        <CompareLink className="btn btn-primary btn-lg">
          Compare my options <ArrowRightIcon />
        </CompareLink>
      </CtaBand>
    </main>
  );
}
