import { FeatureGrid, type Feature } from "@/components/ui/FeatureGrid";
import { ClipboardIcon, InfoIcon, LockIcon, ScaleIcon } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Trust from honesty rather than borrowed proof. Things other sites bury in
 * the FAQ (not an insurer, how we're paid) are stated up front as reasons
 * to trust the comparison.
 */
const REASONS: Feature[] = [
  { Icon: ScaleIcon, title: "Independent", body: "We're not an insurer, so there's no single company to push." },
  { Icon: ClipboardIcon, title: "Plain language", body: "Every option says what it covers and what it doesn't." },
  { Icon: LockIcon, title: "Only what's needed", body: "An age range and a ZIP code to start. No phone number, no email." },
  { Icon: InfoIcon, title: "Open about money", body: "Insurers may pay us when you connect. You never pay to compare." },
];

export function WhyClearLane() {
  return (
    <section className="section" aria-labelledby="why-clearlane-title">
      <div className="container">
        <SectionHeading id="why-clearlane-title" eyebrow="Why ClearLane" title="Why drivers compare with ClearLane" />
        <FeatureGrid items={REASONS} columns={4} />
      </div>
    </section>
  );
}
