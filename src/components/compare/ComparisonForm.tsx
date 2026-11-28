"use client";

import { useId, type FormEvent, type ReactNode } from "react";
import { getAgeRange } from "@/lib/ageRanges";
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon, ClockIcon, Spinner } from "@/components/ui/Icons";
import { AgeOptions } from "./AgeOptions";
import { useComparison } from "./ComparisonProvider";
import styles from "./ComparisonForm.module.css";

/**
 * The two-step comparison starter that sits in the landing page hero.
 * All state lives in ComparisonProvider so the closing CTA and the sticky
 * mobile bar can drive the same flow.
 *
 * `header` puts a headline inside the card (the campaign page does this, so
 * the ad's promise and the first question read as one unit). It's hidden
 * once the comparison has started.
 */
export function ComparisonForm({ header }: { header?: ReactNode } = {}) {
  const { state, cardRef } = useComparison();
  const stepNumber = state.step === "age" ? 1 : 2;

  return (
    <section
      ref={cardRef}
      id="start"
      aria-label="Start your comparison"
      className={styles.card}
      data-status={state.status}
    >
      {state.status === "success" ? (
        <SuccessPanel />
      ) : (
        <>
          {header && <div className={styles.header}>{header}</div>}
          <div className={styles.progress}>
            {/* "Last question" on step 2: people speed up as the finish
                comes into view (goal-gradient effect). */}
            <p className={styles.stepLabel}>{stepNumber === 1 ? "Question 1 of 2" : "Last question"}</p>
            <div className={styles.bar} aria-hidden="true">
              <span className={styles.barFill} data-step={stepNumber} />
            </div>
          </div>
          {state.step === "age" ? <AgeStep /> : <ZipStep />}
        </>
      )}

      {/* Lowers the perceived cost in positive terms. Reassurances that name a
          fear ("no credit check", "no spam") plant the fear they deny. */}
      <p className={styles.assurance}>
        <ClockIcon size={16} />
        Free · Takes about 30 seconds
      </p>

      <LiveStatus />
    </section>
  );
}

function AgeStep() {
  const { state, placement, selectAge, ageGroupRef } = useComparison();
  const headingId = useId();
  return (
    <div className={`${styles.step} ${styles.enter}`}>
      <h2 id={headingId} className={styles.question}>
        What&apos;s your age range?
      </h2>
      <AgeOptions
        selected={state.age}
        onSelect={(age) => selectAge(age, { source: placement })}
        groupRef={ageGroupRef}
        labelledBy={headingId}
      />
    </div>
  );
}

function ZipStep() {
  const { state, editAge, setZip, submit, zipInputRef, submitButtonRef } = useComparison();
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const requestErrorId = `${inputId}-request-error`;
  const submitting = state.status === "submitting";
  const failed = state.status === "error";
  const age = state.age ? getAgeRange(state.age) : null;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  const describedBy =
    [state.zipError ? errorId : null, failed ? requestErrorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <form className={`${styles.step} ${styles.enter}`} onSubmit={onSubmit} noValidate aria-busy={submitting}>
      {age && (
        <div className={styles.answer}>
          <span className={styles.answerCheck} aria-hidden="true">
            <CheckIcon size={16} />
          </span>
          <p className={styles.answerText}>
            <span className={styles.answerLabel}>Your age range</span>{" "}
            <strong className={styles.answerValue}>
              <span aria-hidden="true">{age.label}</span>
              <span className="sr-only">{age.spoken}</span>
            </strong>
          </p>
          <button type="button" className={styles.change} onClick={editAge} disabled={submitting}>
            <ArrowLeftIcon size={16} />
            Change<span className="sr-only"> age range</span>
          </button>
        </div>
      )}

      <label htmlFor={inputId} className={styles.question}>
        What&apos;s your ZIP code?
      </label>

      <input
        ref={zipInputRef}
        id={inputId}
        name="zip"
        className={styles.input}
        type="text"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={5}
        placeholder="e.g. 02134"
        spellCheck={false}
        value={state.zip}
        onChange={(event) => setZip(event.target.value)}
        readOnly={submitting}
        aria-invalid={state.zipError ? true : undefined}
        aria-describedby={describedBy}
      />

      {state.zipError && (
        <p id={errorId} className={styles.fieldError}>
          <AlertIcon size={18} />
          {state.zipError}
        </p>
      )}

      {failed && (
        <div id={requestErrorId} role="alert" className={styles.requestError}>
          <AlertIcon size={20} />
          <div>
            <p className={styles.requestErrorTitle}>We couldn&apos;t start your comparison.</p>
            <p>Your answers are saved. Please try again.</p>
          </div>
        </div>
      )}

      <button
        ref={submitButtonRef}
        type="submit"
        className={`btn btn-primary btn-lg btn-block ${styles.submit}`}
        aria-disabled={submitting || undefined}
      >
        {submitting ? (
          <>
            <Spinner /> Finding your options…
          </>
        ) : failed ? (
          <>Try again</>
        ) : (
          <>
            Compare my options <ArrowRightIcon />
          </>
        )}
      </button>
    </form>
  );
}

function SuccessPanel() {
  const { state, reset, successHeadingRef } = useComparison();
  const age = state.age ? getAgeRange(state.age) : null;
  return (
    <div className={`${styles.success} ${styles.enter}`}>
      <span className={styles.successIcon} aria-hidden="true">
        <CheckIcon size={28} />
      </span>
      <h2 ref={successHeadingRef} tabIndex={-1} className={styles.question}>
        You&apos;re all set. Your comparison has started.
      </h2>
      <dl className={styles.summary}>
        <div>
          <dt>Age range</dt>
          <dd>{age?.label}</dd>
        </div>
        <div>
          <dt>ZIP code</dt>
          <dd>{state.zip.trim()}</dd>
        </div>
        <div>
          <dt>Reference</dt>
          <dd>{state.comparisonId}</dd>
        </div>
      </dl>
      <button type="button" className="btn btn-secondary btn-block" onClick={reset}>
        Start a new comparison
      </button>
    </div>
  );
}

/** Announces step changes and request progress to screen readers. */
function LiveStatus() {
  const { state } = useComparison();
  let message = "";
  if (state.status === "submitting") message = "Finding your options.";
  else if (state.status === "success") message = "Your comparison has started.";
  else if (state.step === "zip") message = "Last question. Enter your ZIP code.";
  return (
    <p className="sr-only" aria-live="polite">
      {message}
    </p>
  );
}
