"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { getClientAttribution } from "@/lib/client/attributionStore";
import { useAnalyticsEvents, type AnalyticsEventName } from "@/lib/client/analytics";
import { useLastDraft, type DraftSnapshot } from "@/lib/client/draftStore";
import { setMockScenario } from "@/lib/client/mockScenario";
import type { DataLayerEntry } from "@/lib/dataLayer";
import { CloseIcon } from "@/components/ui/Icons";
import { demoLandingUrl, endDemo, setDemo, useDemo } from "./demoStore";
import styles from "./GuidedDemo.module.css";

/**
 * A hands-on tour of the campaign page for reviewers. Each step asks them to
 * do what a visitor would, waits for the analytics event that proves it
 * happened, then shows what the page recorded and why.
 *
 * Loaded on demand from ReviewerBar, so it costs visitors nothing.
 */
type Step = {
  title: string;
  /** What to do. Steps without `waitFor` just need "Next". */
  instruction: ReactNode;
  waitFor?: AnalyticsEventName;
  /** Shown once `waitFor` has fired (or straight away when there's nothing to wait for). */
  explain?: (data: StepData) => ReactNode;
  /** CSS selector to outline while the step is active. */
  target?: string;
  /** Needs the campaign page's form. */
  onCampaignPage?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
  /**
   * Offer an optional, clearly labelled simulated outage. Off by default so a
   * correct answer always converts on the first click.
   */
  outageOption?: boolean;
};

type StepData = { push: DataLayerEntry | null; draft: DraftSnapshot | null; retried: boolean };

function lastPush(event: string): DataLayerEntry | null {
  const layer = window.dataLayer ?? [];
  for (let i = layer.length - 1; i >= 0; i -= 1) if (layer[i].event === event) return layer[i];
  return null;
}

/**
 * The part of the form the reviewer needs next: the age buttons, or the ZIP
 * form once an age is chosen. Targeting this rather than the whole card keeps
 * it above the demo's bottom sheet on phones, where the card is taller than
 * the space left.
 */
const FORM_TARGET = '#start [role="group"], #start form';

/** dataLayer pushes include reset keys set to undefined; JSON drops those. */
function Json({ value, label }: { value: unknown; label: string }) {
  return (
    <figure className={styles.code}>
      <figcaption>{label}</figcaption>
      <pre>{JSON.stringify(value, null, 2)}</pre>
    </figure>
  );
}

const STEPS: Step[] = [
  {
    title: "A two-minute tour of the campaign page",
    instruction: (
      <p>
        You&apos;ll do what a visitor does. After each action, this card shows what the page recorded and why it
        matters to the people buying the traffic.
      </p>
    ),
  },
  {
    title: "Campaign params are captured",
    instruction: <p>This page was opened from a sample ad link. The page saved these for the session:</p>,
    explain: () => (
      <>
        <Json label="Attribution" value={getClientAttribution()} />
        <p>
          They ride along on every link into the flow and go into the comparison request, so a lead can be traced
          back to the ad that paid for it.
        </p>
      </>
    ),
    onCampaignPage: true,
  },
  {
    title: "Pick an age range",
    instruction: <p>Choose any range in the form. The ZIP question replaces it in the same card.</p>,
    waitFor: "age_selected",
    target: FORM_TARGET,
    onCampaignPage: true,
    explain: ({ push, draft }) => (
      <>
        <p>
          Two things happened. <code>age_selected</code> went to the dataLayer: it records that a choice was made,
          not which one, because answers never go into analytics.
        </p>
        {push && <Json label="dataLayer push" value={{ event: push.event, source: push.source, landing_variant: push.landing_variant, utm_campaign: push.utm_campaign }} />}
        <p>
          And the answer itself was saved as a draft to ClearLane&apos;s own API, in the background. If the visitor
          leaves now, the visit still counts: campaign, version and age band, without a ZIP.
        </p>
        {draft?.payload && (
          <Json
            label={draft.status === "saved" ? "Draft saved" : "Saving draft…"}
            value={{ draft_id: draft.draftId, age_range: draft.payload.age_range, attribution: draft.payload.attribution }}
          />
        )}
      </>
    ),
  },
  {
    title: "Try a wrong ZIP code",
    instruction: (
      <p>
        Type <kbd>123</kbd> and press <strong>Compare my options</strong>.
      </p>
    ),
    waitFor: "zip_validation_failed",
    target: FORM_TARGET,
    onCampaignPage: true,
    explain: ({ push }) => (
      <>
        <p>
          The message says what&apos;s wrong and how to fix it, and focus stays in the field. The event records only
          the reason, so you can see where people get stuck without seeing what they typed.
        </p>
        {push && <Json label="dataLayer push" value={{ event: push.event, reason: push.reason }} />}
      </>
    ),
  },
  {
    title: "Submit a real ZIP code",
    instruction: (
      <p>
        Enter <kbd>02134</kbd> and press <strong>Compare my options</strong>.
      </p>
    ),
    waitFor: "comparison_started",
    target: FORM_TARGET,
    onCampaignPage: true,
    outageOption: true,
    explain: ({ push, retried }) => {
      const request = window.__clearlaneLastRequest;
      return (
        <>
          <p>
            That&apos;s the conversion{retried ? ", on the retry" : ""}. <code>comparison_started</code> fires only
            after the API confirms, once per comparison, with a <code>conversion_id</code> that Google Ads and Meta use
            to avoid double counting.
          </p>
          {push && (
            <Json
              label="dataLayer push (the conversion)"
              value={{
                event: push.event,
                conversion_id: push.conversion_id,
                attempt: push.attempt,
                landing_variant: push.landing_variant,
                utm_campaign: push.utm_campaign,
              }}
            />
          )}
          {request && (
            <Json
              label="Request to the API"
              value={{
                draft_id: request.draft_id,
                attribution: request.attribution,
                landing_variant: request.landing_variant,
              }}
            />
          )}
        </>
      );
    },
  },
  {
    title: "That's the tour",
    instruction: (
      <p>
        The README has the test plan and how to size it, and <code>docs/tracking.md</code> has the GTM setup. The
        reviewer tools and this demo load only when used, so visitors get the same fast page.
      </p>
    ),
  },
];

export function GuidedDemo() {
  const { step: stepIndex } = useDemo();
  const index = Math.min(Math.max(stepIndex, 0), STEPS.length - 1);
  const step = STEPS[index];
  const events = useAnalyticsEvents();
  const draft = useLastDraft();
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const [minimised, setMinimised] = useState(false);
  // Events already logged when the step began; only newer ones count.
  const [baseline, setBaseline] = useState(() => ({ index, count: events.length }));
  // Whether the reviewer chose to simulate an outage on this step.
  const [armed, setArmed] = useState({ index, on: false });

  if (baseline.index !== index) setBaseline({ index, count: events.length });
  if (armed.index !== index) setArmed({ index, on: false });
  const stepEvents = events.slice(baseline.count);
  const done = !step.waitFor || stepEvents.some((event) => event.event === step.waitFor);
  const outageArmed = armed.index === index && armed.on;
  const failedOnce = stepEvents.some((event) => event.event === "comparison_request_failed");
  const onCampaignPage = typeof window !== "undefined" && window.location.pathname.startsWith("/compare");
  const wrongPage = step.onCampaignPage && !onCampaignPage;

  useEffect(() => {
    document.documentElement.dataset.demoActive = "";
    return () => {
      delete document.documentElement.dataset.demoActive;
    };
  }, []);

  // Enter/leave hooks for the current step. A step with the outage option
  // always leaves the mock API healthy, armed or not.
  useEffect(() => {
    step.onEnter?.();
    return () => {
      step.onLeave?.();
      if (step.outageOption) setMockScenario("success");
    };
  }, [step]);

  const armOutage = () => {
    setMockScenario("fail-once");
    setArmed({ index, on: true });
  };

  // Outline the step's target and bring it into view if it's off screen.
  useEffect(() => {
    if (!step.target) return;
    const element = document.querySelector<HTMLElement>(step.target);
    if (!element) return;
    element.setAttribute("data-demo-highlight", "");
    // On phones the card is a bottom sheet: anything below its top edge is hidden.
    const cardTop = cardRef.current?.getBoundingClientRect().top ?? window.innerHeight;
    const visibleBottom = Math.min(window.innerHeight, cardTop > window.innerHeight / 3 ? cardTop : window.innerHeight);
    const rect = element.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > visibleBottom) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    }
    return () => element.removeAttribute("data-demo-highlight");
  }, [step]);

  // Focus the card when the demo first opens, so keyboard users find it.
  useEffect(() => {
    if (index === 0) titleRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on first open
  }, []);

  const goTo = (next: number) => setDemo({ active: true, step: next });
  const isLast = index === STEPS.length - 1;
  const push = step.waitFor && done ? lastPush(step.waitFor) : null;

  if (minimised) {
    return (
      <div className={styles.root}>
        <button type="button" className={styles.pill} onClick={() => setMinimised(false)}>
          Demo · step {index + 1} of {STEPS.length}
          {step.waitFor && !done ? ": your turn" : ""}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <section ref={cardRef} className={styles.card} aria-labelledby={titleId} data-guided-demo="">
        <header className={styles.head}>
          <p className={styles.counter}>
            Guided demo · {index + 1} of {STEPS.length}
          </p>
          <div className={styles.headButtons}>
            <button type="button" className={styles.iconButton} onClick={() => setMinimised(true)}>
              <span aria-hidden="true">–</span>
              <span className="sr-only">Minimise demo</span>
            </button>
            <button type="button" className={styles.iconButton} onClick={endDemo}>
              <CloseIcon size={16} />
              <span className="sr-only">End demo</span>
            </button>
          </div>
        </header>

        <div className={styles.progress} aria-hidden="true">
          <span style={{ width: `${((index + (done ? 1 : 0.5)) / STEPS.length) * 100}%` }} />
        </div>

        <h2 id={titleId} ref={titleRef} tabIndex={-1} className={styles.title}>
          {step.title}
        </h2>

        <div className={styles.body}>
          {wrongPage ? (
            <p>
              This step happens on the campaign page.{" "}
              <a href={demoLandingUrl()} className={styles.inlineLink}>
                Go back to it
              </a>
              .
            </p>
          ) : (
            <>
              {/* Once a step's action has happened, the explanation replaces the instruction. */}
              {!(step.waitFor && done) && !(step.outageOption && failedOnce) && step.instruction}
              {step.outageOption && !done && !failedOnce && !outageArmed && (
                <p className={styles.optional}>
                  Optional: see how a failed request is handled.{" "}
                  <button type="button" className={styles.linkButton} onClick={armOutage}>
                    Simulate an outage first
                  </button>
                </p>
              )}
              {step.outageOption && !done && outageArmed && !failedOnce && (
                <p className={styles.armed}>
                  Outage on: your next submission will fail on purpose, like a dropped connection.
                </p>
              )}
              {step.outageOption && !done && failedOnce && (
                <div className={styles.explain}>
                  <p>
                    That was the simulated outage. Nothing is lost: both answers are still there, no conversion fired,
                    and the button now reads <strong>Try again</strong>.
                  </p>
                  <p>
                    Press <strong>Try again</strong> in the form.
                  </p>
                </div>
              )}
              {step.waitFor && !done && (
                <p className={styles.waiting}>
                  <span className={styles.dot} aria-hidden="true" /> Waiting for you…
                </p>
              )}
            </>
          )}
          <div aria-live="polite">{done && !wrongPage && step.explain && <div className={styles.explain}>{step.explain({ push, draft, retried: failedOnce })}</div>}</div>
        </div>

        <footer className={styles.actions}>
          {index > 0 && (
            <button type="button" className={styles.secondary} onClick={() => goTo(index - 1)}>
              Back
            </button>
          )}
          {isLast ? (
            <button type="button" className={styles.primary} onClick={endDemo}>
              Finish
            </button>
          ) : done ? (
            <button type="button" className={styles.primary} onClick={() => goTo(index + 1)}>
              {index === 0 ? "Start" : "Next"}
            </button>
          ) : (
            <button type="button" className={styles.secondary} onClick={() => goTo(index + 1)}>
              Skip step
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}
