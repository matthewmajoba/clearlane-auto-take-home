// Captures the submission screenshots into docs/screenshots.
//
//   npm run build && npm start            (in one terminal)
//   BASE_URL=http://localhost:3000 PW_CHANNEL=chrome npm run screenshots
//
// PW_CHANNEL lets you use an installed Chrome/Edge instead of running
// `npx playwright install chromium`.
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "docs/screenshots";
const ARTICLE = "/blog/what-affects-your-car-insurance-rate";
const CAMPAIGN = "/compare?utm_source=google&utm_campaign=age_test_q4&click_id=clk_8F2a91";

const MOBILE = { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

// Reviewer tooling and the fixed mobile bar would float over a full-page capture.
const HIDE_OVERLAYS = `
  [data-debug-panel], [data-visible], [data-reviewer-bar], [data-guided-demo], nextjs-portal { display: none !important; }
`;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
await mkdir(OUT, { recursive: true });

async function capture(name, path, device, { fullPage = true, prepare } = {}) {
  // Reduced motion: scroll-in animations show their finished state in a full-page capture.
  const context = await browser.newContext({ ...device, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(BASE_URL + path, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: HIDE_OVERLAYS });
  if (prepare) await prepare(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
  console.log(`saved ${OUT}/${name}.png`);
  await context.close();
}

// Required set: one mobile per page, desktop for homepage + campaign page.
await capture("mobile-home", "/home", MOBILE);
await capture("mobile-campaign", CAMPAIGN, MOBILE);
await capture("mobile-article", ARTICLE, MOBILE);
await capture("desktop-home", "/home", DESKTOP);
await capture("desktop-campaign", CAMPAIGN, DESKTOP);

// Extras: the campaign form's states, above the fold on mobile.
const form = (page) => page.locator("#start");
await capture("mobile-campaign-zip-error", CAMPAIGN, MOBILE, {
  fullPage: false,
  prepare: async (page) => {
    await form(page).getByRole("button", { name: "35 to 44" }).click();
    await form(page).getByLabel("What's your ZIP code?").fill("021");
    await form(page).locator("button[type=submit]").click();
    await form(page).evaluate((el) => el.scrollIntoView({ block: "start" }));
  },
});
await capture("mobile-campaign-request-error", `${CAMPAIGN}&mock_error=once`, MOBILE, {
  fullPage: false,
  prepare: async (page) => {
    await form(page).getByRole("button", { name: "35 to 44" }).click();
    await form(page).getByLabel("What's your ZIP code?").fill("02134");
    await form(page).locator("button[type=submit]").click();
    await form(page).getByRole("alert").waitFor();
    await form(page).evaluate((el) => el.scrollIntoView({ block: "start" }));
  },
});
await capture("mobile-campaign-success", CAMPAIGN, MOBILE, {
  fullPage: false,
  prepare: async (page) => {
    await form(page).getByRole("button", { name: "35 to 44" }).click();
    await form(page).getByLabel("What's your ZIP code?").fill("02134");
    await form(page).locator("button[type=submit]").click();
    await form(page).getByRole("heading", { name: /comparison has started/ }).waitFor();
    await form(page).evaluate((el) => el.scrollIntoView({ block: "start" }));
  },
});

// The debug panel after a successful run, showing events and the payload.
{
  const context = await browser.newContext(DESKTOP);
  const page = await context.newPage();
  await page.goto(BASE_URL + CAMPAIGN, { waitUntil: "networkidle" });
  await form(page).getByRole("button", { name: "35 to 44" }).click();
  await form(page).getByLabel("What's your ZIP code?").fill("02134");
  await form(page).locator("button[type=submit]").click();
  await form(page).getByRole("heading", { name: /comparison has started/ }).waitFor();
  await page.getByRole("button", { name: /Debug/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/desktop-campaign-debug-panel.png` });
  console.log(`saved ${OUT}/desktop-campaign-debug-panel.png`);
  await context.close();
}

// Reviewer tools: the guided demo at the conversion step.
{
  const context = await browser.newContext(DESKTOP);
  const page = await context.newPage();
  await page.goto(BASE_URL + "/home", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Start guided demo" }).click();
  const demo = page.locator("[data-guided-demo]");
  await demo.getByRole("button", { name: "Start" }).click();
  await demo.getByRole("button", { name: "Next" }).click();
  await form(page).getByRole("button", { name: "35 to 44" }).click();
  await demo.getByRole("button", { name: "Next" }).click();
  await demo.getByRole("button", { name: "Skip step" }).click(); // wrong ZIP
  await form(page).getByLabel("What's your ZIP code?").fill("02134");
  await form(page).locator("button[type=submit]").click();
  await demo.getByText('"conversion_id"').waitFor();
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/desktop-guided-demo.png` });
  console.log(`saved ${OUT}/desktop-guided-demo.png`);
  await context.close();
}

await browser.close();
