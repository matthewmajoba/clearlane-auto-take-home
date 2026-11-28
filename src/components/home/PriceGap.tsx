"use client";

import { useEffect, useRef, useState } from "react";
import { CarIcon } from "@/components/ui/Icons";
import styles from "./PriceGap.module.css";

/**
 * "Same driver, same car, three insurers": three price bars of different
 * lengths, the lowest highlighted, and a bracket over the gap between the
 * highest and the lowest. An illustration (no real prices), labelled as one.
 *
 * The bars grow in, one after another, when the card scrolls into view.
 * Server-rendered at full length, so without JavaScript (or with reduced
 * motion) the picture is simply complete.
 */
const QUOTES = [
  { insurer: "A", width: 92 },
  { insurer: "B", width: 58 },
  { insurer: "C", width: 76 },
];
const HIGH = Math.max(...QUOTES.map((q) => q.width));
const LOW = Math.min(...QUOTES.map((q) => q.width));

type Phase = "static" | "ready" | "play";

export function PriceGap() {
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("static");

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && started) {
          setPhase("play");
          observer.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    // Collapse the bars on the next frame (after first paint at full size),
    // then let the observer grow them when the card is in view.
    const frame = requestAnimationFrame(() => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) return; // Already on screen: leave as is.
      started = true;
      setPhase("ready");
      observer.observe(node);
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <figure ref={ref} className={styles.card} data-phase={phase}>
      <div className={styles.head}>
        <span className={styles.car} aria-hidden="true">
          <CarIcon size={24} />
        </span>
        <span>
          <strong className={styles.headTitle}>Same driver, same car</strong>
          <span className={styles.headSub}>Three insurers, same coverage</span>
        </span>
      </div>

      <ul className={styles.rows} aria-label="Illustration: three insurers, three different prices">
        {QUOTES.map(({ insurer, width }, index) => {
          const lowest = width === LOW;
          return (
            <li key={insurer} className={styles.row} data-lowest={lowest || undefined}>
              <span className={styles.badge} aria-hidden="true">
                {insurer}
              </span>
              <span className={styles.name}>
                Insurer {insurer}
                {lowest && <span className="sr-only"> (lowest of the three)</span>}
              </span>
              <span className={styles.track}>
                <span
                  className={styles.fill}
                  style={{ "--w": `${width}%`, "--i": index } as React.CSSProperties}
                />
                {/* Dashed guides at the lowest and highest prices, joining
                    the bars to the gap bracket below. */}
                <span className={styles.guide} style={{ "--x": `${LOW}%` } as React.CSSProperties} aria-hidden="true" />
                <span className={styles.guide} style={{ "--x": `${HIGH}%` } as React.CSSProperties} aria-hidden="true" />
                {lowest && (
                  <span className={styles.tag} style={{ "--w": `${width}%` } as React.CSSProperties} aria-hidden="true">
                    Lowest
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Bracket from the lowest bar's end to the highest's: the gap. */}
      <div className={styles.gapRow} aria-hidden="true">
        <span />
        <span className={styles.gapTrack}>
          <span
            className={styles.gap}
            style={{ "--from": `${LOW}%`, "--to": `${HIGH}%` } as React.CSSProperties}
          >
            <span className={styles.gapLabel}>The gap you&apos;d miss by not comparing</span>
          </span>
        </span>
      </div>

      <figcaption className={styles.caption}>Illustration only, not real prices.</figcaption>
    </figure>
  );
}
