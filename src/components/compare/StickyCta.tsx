"use client";

import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { useComparison } from "./ComparisonProvider";
import styles from "./StickyCta.module.css";

/**
 * Mobile-only bar that appears once the hero form has scrolled out of view,
 * so the next action is always one tap away. Hidden after success and on
 * wide screens (CSS).
 */
export function StickyCta() {
  const { state, cardRef, focusForm } = useComparison();
  const [formVisible, setFormVisible] = useState(true);
  const [closingVisible, setClosingVisible] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    const closing = document.getElementById("final-cta");
    if (!card) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === card) setFormVisible(entry.isIntersecting);
        if (entry.target === closing) setClosingVisible(entry.isIntersecting);
      }
    });
    observer.observe(card);
    if (closing) observer.observe(closing);
    return () => observer.disconnect();
  }, [cardRef]);

  const visible = !formVisible && !closingVisible && state.status !== "success";

  return (
    <div className={styles.bar} data-sticky-cta="" data-visible={visible} aria-hidden={!visible} inert={!visible}>
      <button type="button" className="btn btn-primary btn-lg btn-block" onClick={focusForm}>
        {state.age ? "Add your ZIP code" : "Compare my options"} <ArrowRightIcon />
      </button>
    </div>
  );
}
