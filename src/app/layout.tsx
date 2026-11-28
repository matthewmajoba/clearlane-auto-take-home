// Global styles first, so every component's own CSS (loaded after) wins ties.
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { ReviewerBar } from "@/components/reviewer/ReviewerBar";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ClearLane Auto | A clearer road to your next policy",
    template: "%s | ClearLane Auto",
  },
  description:
    "ClearLane Auto helps drivers compare auto insurance options in plain language. We're a comparison and referral service, not an insurer.",
  applicationName: "ClearLane Auto",
};

export const viewport: Viewport = {
  themeColor: "#fbf8f3",
  width: "device-width",
  initialScale: 1,
};

/** Reviewer tools (A/B switch, guided demo) are on unless turned off for real traffic. */
const SHOW_REVIEWER_TOOLS = process.env.NEXT_PUBLIC_REVIEWER_TOOLS !== "off";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={figtree.variable}>
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        {SHOW_REVIEWER_TOOLS && <ReviewerBar />}
        {children}
      </body>
    </html>
  );
}
