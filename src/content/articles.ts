export const ARTICLE_PATH = "/blog/what-affects-your-car-insurance-rate";

export type ResourceEntry = {
  title: string;
  excerpt: string;
  tag: string;
  /** Present only for pages that exist. Cards without it render as labelled previews. */
  href?: string;
  meta?: string;
  /** Picks the card's thumbnail icon and tint. */
  thumb: "rates" | "coverage" | "timing" | "explorer";
};

export const RATES_ARTICLE: ResourceEntry = {
  title: "What affects your car insurance rate?",
  excerpt: "What insurers look at, and which parts you can change.",
  tag: "Rates",
  href: ARTICLE_PATH,
  meta: "4 min read",
  thumb: "rates",
};

export const LIABILITY_PREVIEW: ResourceEntry = {
  title: "Liability vs. full coverage, in plain English",
  excerpt: "What each one pays for, and what it leaves out.",
  tag: "Coverage",
  meta: "3 min read",
  thumb: "coverage",
};

export const TIMING_PREVIEW: ResourceEntry = {
  title: "When is a good time to compare car insurance?",
  excerpt: "Renewals, moves, a new car or a new driver.",
  tag: "Shopping",
  meta: "3 min read",
  thumb: "timing",
};

export const EXPLORER_LINK: ResourceEntry = {
  title: "Try the coverage explorer",
  excerpt: "See three coverage examples side by side.",
  tag: "Interactive",
  href: "/home#coverage",
  meta: "On the homepage",
  thumb: "explorer",
};

export const HOME_RESOURCES = [RATES_ARTICLE, LIABILITY_PREVIEW, TIMING_PREVIEW];
export const ARTICLE_RELATED = [EXPLORER_LINK, LIABILITY_PREVIEW, TIMING_PREVIEW];
