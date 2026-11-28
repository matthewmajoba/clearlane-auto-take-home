import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleCta } from "@/components/article/ArticleCta";
import { TableOfContents, type TocItem } from "@/components/article/TableOfContents";
import { ChevronDownIcon, InfoIcon } from "@/components/ui/Icons";
import { ResourceCard } from "@/components/ui/ResourceCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ARTICLE_RELATED } from "@/content/articles";
import roadImage from "@/assets/article-open-road.jpg";
import styles from "./article.module.css";

export const metadata: Metadata = {
  title: "What affects your car insurance rate?",
  description:
    "A plain-language guide to what insurers weigh when pricing car insurance: driving record, age, location, vehicle, coverage choices and more, plus which factors you can influence.",
  openGraph: {
    type: "article",
    title: "What affects your car insurance rate?",
    description: "What insurers weigh when pricing car insurance, and which factors you can influence.",
  },
};

const SECTIONS: TocItem[] = [
  { id: "driving-record", label: "Your driving record" },
  { id: "age-and-experience", label: "Age and driving experience" },
  { id: "location", label: "Where you live and park" },
  { id: "vehicle", label: "The car you drive" },
  { id: "coverage-choices", label: "The coverage you choose" },
  { id: "other-factors", label: "Other factors that can count" },
  { id: "what-you-can-influence", label: "What you can influence" },
];

const INFLUENCE_ROWS = [
  { factor: "Driving record", control: "Builds over time", action: "Drive safely; ask about approved defensive driving courses" },
  { factor: "Age and experience", control: "Little", action: "Compare again when you move into a new age range" },
  { factor: "Location", control: "Limited", action: "Tell your insurer if you move or change where you park" },
  { factor: "Vehicle", control: "When you buy", action: "Check insurance costs before choosing your next car" },
  { factor: "Coverage and deductible", control: "Direct", action: "Review limits and deductibles at each renewal" },
  { factor: "Mileage and use", control: "Some", action: "Update your insurer if you start driving less" },
];

export default function ArticlePage() {
  return (
    <main id="main">
      <article className={styles.article}>
        <header className={`container ${styles.header}`}>
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <ol>
              <li>
                <Link href="/home">Home</Link>
              </li>
              <li>
                <span>Guides</span>
              </li>
              <li aria-current="page">What affects your rate?</li>
            </ol>
          </nav>
          <span className="eyebrow">Guide · Rates</span>
          <h1 className={styles.title}>What affects your car insurance rate?</h1>
          <p className={`lede ${styles.intro}`}>
            Two drivers with the same car can pay very different prices. Here are the factors insurers commonly look
            at, and which ones you can actually change.
          </p>
          <div className={styles.byline}>
            <span className={styles.avatar} aria-hidden="true">
              CL
            </span>
            <p>
              <span className={styles.author}>By the ClearLane editorial team</span>
              <span className={styles.meta}>
                <time dateTime="2026-11-25">Updated November 25, 2026</time> <span aria-hidden="true">·</span> 4 min
                read
              </span>
            </p>
          </div>
        </header>

        <div className={`container ${styles.layout}`}>
          <div className={styles.body}>
            {/* Mobile: collapsible contents at the top of the article */}
            <details className={styles.mobileToc}>
              <summary>
                On this page
                <ChevronDownIcon size={20} />
              </summary>
              <TableOfContents items={SECTIONS} title="Jump to a section" />
            </details>

            {/* Lead image floated beside the opening section, as a feature
                article would run it; full width (but short) on phones. */}
            <section aria-labelledby="driving-record" className={styles.lead}>
              <figure className={styles.figure}>
                <Image
                  src={roadImage}
                  alt="A two-lane road running through open grassland toward snow-capped mountains"
                  placeholder="blur"
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 40rem) 20rem, 100vw"
                  className={styles.photo}
                />
                <figcaption>
                  How you drive, what you drive and where you drive all shape your price.{" "}
                  <span className={styles.credit}>Photo: Unsplash</span>
                </figcaption>
              </figure>
              <h2 id="driving-record">Your driving record</h2>
              <p>
                Your history behind the wheel is one of the clearest signals an insurer has. At-fault accidents,
                speeding tickets and more serious violations, such as driving under the influence, can raise your
                price, often for several years. A clean record works the other way. Older incidents generally count
                for less as time passes, and some insurers offer a discount for completing an approved defensive
                driving course.
              </p>
            </section>

            <section aria-labelledby="age-and-experience">
              <h2 id="age-and-experience">Age and driving experience</h2>
              <p>
                Insurers look at how long you&apos;ve been driving and at claim patterns for drivers in similar
                situations. Newer drivers often pay more because they have less experience on the road. Prices
                commonly ease as drivers build a longer record, and they can shift again later in life. Each insurer
                weighs age differently, which is one reason it&apos;s worth comparing when you move into a new age
                range.
              </p>
            </section>

            <section aria-labelledby="location">
              <h2 id="location">Where you live and park</h2>
              <p>
                Your ZIP code matters because local conditions vary: traffic, how often accidents and thefts happen
                nearby, weather risks like hail or flooding, and the cost of repairs and medical care in the area.
                Each state also sets its own rules and minimum coverage requirements. Where you park overnight,
                whether that&apos;s a garage, a driveway or the street, can play a part too.
              </p>
            </section>

            <ArticleCta
              title="See what's available for your age and ZIP"
              body="Start with two of the biggest factors above. Two quick questions, then see your options."
            />

            <section aria-labelledby="vehicle">
              <h2 id="vehicle">The car you drive</h2>
              <p>
                The make, model and age of your vehicle affect how much it would cost to repair or replace, how often
                that model is involved in claims, and how well it protects the people inside. A newer car with
                expensive parts can cost more to cover for damage, while some safety and anti-theft features may
                help.
              </p>
            </section>

            <section aria-labelledby="coverage-choices">
              <h2 id="coverage-choices">The coverage you choose</h2>
              <p>
                This is the factor you control most directly. Liability-only coverage generally costs less than
                adding collision and comprehensive. Higher liability limits give you more protection and usually
                raise the price. Your deductible, the amount you pay toward a claim before coverage kicks in, works
                the other way: a higher deductible usually lowers your premium but means paying more out of pocket
                if you file a claim.
              </p>
              <div className={styles.callout} role="note" aria-labelledby="deductible-callout">
                <InfoIcon size={22} />
                <div>
                  <p id="deductible-callout" className={styles.calloutTitle}>
                    Before you raise your deductible
                  </p>
                  <p>
                    Make sure you could comfortably pay that amount if you had to file a claim tomorrow. A lower
                    premium won&apos;t help much if the deductible is out of reach.
                  </p>
                </div>
              </div>
              <p>
                Not sure what each coverage type pays for?{" "}
                <Link href="/home#coverage">Try the coverage explorer</Link> to compare three examples side by side.
              </p>
            </section>

            <section aria-labelledby="other-factors">
              <h2 id="other-factors">Other factors that can count</h2>
              <p>Depending on the insurer and your state, other details can matter as well:</p>
              <ul className={styles.list}>
                <li>How many miles you drive each year, and whether you commute</li>
                <li>Your insurance history, including any gaps in coverage</li>
                <li>Who else in your household drives the car</li>
                <li>A credit-based insurance score, where state law allows it</li>
              </ul>
              <p>Some states limit or ban certain factors, so what counts can depend on where you live.</p>
            </section>

            <section aria-labelledby="what-you-can-influence">
              <h2 id="what-you-can-influence">What you can influence</h2>
              <p>
                Some factors are fixed, at least for now. Others are worth revisiting whenever your situation
                changes.
              </p>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <caption id="influence-caption">Which rate factors you can influence</caption>
                  <thead>
                    <tr>
                      <th scope="col">Factor</th>
                      <th scope="col" className={styles.controlCol}>
                        Your control
                      </th>
                      <th scope="col">What you can do</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INFLUENCE_ROWS.map((row) => (
                      <tr key={row.factor}>
                        <th scope="row">
                          {row.factor}
                          <span className={`${styles.control} ${styles.controlInline}`}>
                            <span className="sr-only">Your control: </span>
                            {row.control}
                          </span>
                        </th>
                        <td className={styles.controlCol}>
                          <span className={styles.control}>{row.control}</span>
                        </td>
                        <td>{row.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3 className={styles.subhead}>Why comparing helps</h3>
              <p>
                Because every insurer uses its own formula, the same driver can see different prices for similar
                coverage. Reviewing your options at renewal, after a move, or when something in your life changes is
                a simple way to make sure your coverage still fits, and that you&apos;re not paying for something you
                no longer need.
              </p>
            </section>

            <ArticleCta
              title="Ready to see your options?"
              body="Start with your age range and ZIP code. You decide what happens next."
            />

            <p className={styles.disclaimer}>
              This article is general information, not insurance advice. Which factors are used, and how, varies by
              insurer and state. ClearLane Auto is a comparison and referral service, not an insurer.
            </p>
          </div>

          <aside className={styles.sidebar} aria-label="Article tools">
            <div className={styles.sidebarInner}>
              <TableOfContents items={SECTIONS} />
              <ArticleCta
                variant="sidebar"
                title="Compare options for your age"
                body="Two quick questions, then see your options."
              />
            </div>
          </aside>
        </div>
      </article>

      <section className={`section section-sand ${styles.related}`} aria-labelledby="related-title">
        <div className="container">
          <SectionHeading id="related-title" eyebrow="Keep reading" title="More plain-English guides" />
          <ul className={styles.cards}>
            {ARTICLE_RELATED.map((entry) => (
              <li key={entry.title}>
                <ResourceCard entry={entry} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
