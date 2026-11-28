import type { Page } from "@playwright/test";

export const ATTRIBUTION = { utm_source: "google", utm_campaign: "age_test_q4", click_id: "clk_8F2a91" };
export const ATTRIBUTION_QUERY = new URLSearchParams(ATTRIBUTION).toString();

export type LoggedEvent = { event: string; properties: Record<string, unknown>; attribution: Record<string, string> };

export async function events(page: Page): Promise<LoggedEvent[]> {
  return page.evaluate(() => (window.__clearlaneEvents ?? []) as unknown as LoggedEvent[]);
}

export async function eventNames(page: Page): Promise<string[]> {
  return (await events(page)).map((e) => e.event);
}

/** The hero form card (the closing CTA repeats the age buttons). */
export function heroForm(page: Page) {
  return page.locator("#start");
}

/** Counts POSTs to the "start comparison" endpoint (not early-capture drafts) for the lifetime of the page. */
export function countComparisonRequests(page: Page) {
  const counter = { count: 0 };
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/comparisons" && request.method() === "POST") counter.count += 1;
  });
  return counter;
}
