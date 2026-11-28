import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ATTRIBUTION, ATTRIBUTION_QUERY, heroForm } from "./helpers";

const HEADLINE = "Car insurance options for drivers your age";

type Push = Record<string, unknown> & { event: string };
const dataLayer = (page: Page) => page.evaluate(() => (window.dataLayer ?? []) as unknown as Push[]);

async function completeFlow(page: Page) {
  const form = heroForm(page);
  await form.getByRole("button", { name: "35 to 44" }).click();
  await form.getByLabel("What's your ZIP code?").fill("02134");
  await form.locator("button[type=submit]").click();
}

test.describe("Campaign page", () => {
  test("serves one version with the ad-matching headline", async ({ page }) => {
    await page.goto(`/compare?${ATTRIBUTION_QUERY}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADLINE);
    const request = page.waitForRequest("**/api/comparisons");
    await completeFlow(page);
    expect((await request).postDataJSON()).toMatchObject({ landing_variant: "clearlane-age-v1", attribution: ATTRIBUTION });
  });
});

test.describe("dataLayer for GTM", () => {
  test("pushes the funnel with variant and UTMs, one conversion, and no personal answers", async ({ page }) => {
    await page.goto(`/compare?mock_error=once&${ATTRIBUTION_QUERY}`);
    await completeFlow(page);
    await heroForm(page).getByRole("button", { name: "Try again" }).click();
    const success = heroForm(page).getByRole("heading", { name: /comparison has started/ });
    await success.waitFor();

    const pushes = await dataLayer(page);
    expect(pushes.map((p) => p.event)).toEqual([
      "landing_page_viewed",
      "age_selected",
      "comparison_request_failed",
      "comparison_started",
    ]);
    const conversion = pushes.at(-1)!;
    expect(conversion).toMatchObject({
      landing_variant: "clearlane-age-v1",
      utm_source: "google",
      utm_campaign: "age_test_q4",
      click_id: "clk_8F2a91",
      attempt: 2,
    });
    expect(conversion.conversion_id).toMatch(/^CMP-/);
    expect(conversion.conversion_id).toBe(conversion.comparison_id);
    // Left over from the failed attempt, then reset by the next push.
    expect(conversion.error_code).toBeUndefined();

    const keys = pushes.flatMap((p) => Object.keys(p));
    expect(keys).not.toContain("zip");
    expect(keys).not.toContain("age_range");
    expect(JSON.stringify(pushes)).not.toContain("02134");
  });
});

test.describe("Reviewer tools", () => {
  test("Debug is available on every page, and the bar passes axe", async ({ page }) => {
    for (const path of ["/compare", "/home", "/blog/what-affects-your-car-insurance-rate"]) {
      await page.goto(path);
      const bar = page.getByRole("complementary", { name: "Reviewer tools" });
      await bar.getByRole("button", { name: "Debug" }).click();
      await expect(page.getByRole("region", { name: "Debug panel" })).toBeVisible();
    }
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(axe.violations).toEqual([]);
  });

  test("the page switch flips between the campaign page and the homepage", async ({ page }) => {
    await page.goto(`/compare?${ATTRIBUTION_QUERY}`);
    const pageSwitch = page.getByRole("navigation", { name: "Reviewer page switch" });
    const campaign = pageSwitch.getByRole("link", { name: /Campaign/ });
    const home = pageSwitch.getByRole("link", { name: /^Home/ });
    await expect(campaign).toHaveAttribute("aria-current", "page");
    expect(await campaign.getAttribute("href")).toContain("utm_source=google");

    await home.click();
    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("A clearer road to your next policy.");
    await expect(home).toHaveAttribute("aria-current", "page");

    await campaign.click();
    await expect(page).toHaveURL(/\/compare/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADLINE);
  });

  test("the bar can be hidden for the session", async ({ page }) => {
    await page.goto("/home");
    await page.getByRole("button", { name: "Hide reviewer tools" }).click();
    await expect(page.getByRole("complementary", { name: "Reviewer tools" })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("complementary", { name: "Reviewer tools" })).toHaveCount(0);
  });

  test("the guided demo walks through the whole flow", async ({ page }) => {
    await page.goto("/home");
    await page.getByRole("button", { name: /guided demo/i }).click();
    await expect(page).toHaveURL(/\/compare\?utm_source=google&utm_campaign=reviewer_demo/);

    const demo = page.locator("[data-guided-demo]");
    const title = demo.getByRole("heading", { level: 2 });
    const form = heroForm(page);
    await expect(title).toHaveText("A two-minute tour of the campaign page");
    await expect(title).toBeFocused();

    await demo.getByRole("button", { name: "Start" }).click();
    await expect(demo).toContainText("clk_demo_001");
    await demo.getByRole("button", { name: "Next" }).click();

    await expect(title).toHaveText("Pick an age range");
    await expect(form.getByRole("group")).toHaveAttribute("data-demo-highlight", "");
    await expect(demo).toContainText("Waiting for you");
    await form.getByRole("button", { name: "25 to 34" }).click();
    await expect(demo).toContainText('"event": "age_selected"');
    await demo.getByRole("button", { name: "Next" }).click();

    await expect(title).toHaveText("Try a wrong ZIP code");
    await form.getByLabel("What's your ZIP code?").fill("123");
    await form.locator("button[type=submit]").click();
    await expect(demo).toContainText('"reason": "wrong_length"');
    await demo.getByRole("button", { name: "Next" }).click();

    // A correct ZIP converts on the first click; the outage is opt-in.
    await expect(title).toHaveText("Submit a real ZIP code");
    await demo.getByRole("button", { name: "Simulate an outage first" }).click();
    await expect(demo).toContainText("Outage on");
    await form.getByLabel("What's your ZIP code?").fill("02134");
    await form.locator("button[type=submit]").click();
    await expect(form.getByRole("button", { name: "Try again" })).toBeVisible();
    await expect(demo).toContainText("That was the simulated outage");
    await form.getByRole("button", { name: "Try again" }).click();
    await expect(demo).toContainText("That's the conversion, on the retry");
    await expect(demo).toContainText('"conversion_id": "CMP-');
    await expect(demo).toContainText('"click_id": "clk_demo_001"');

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(axe.violations).toEqual([]);

    await demo.getByRole("button", { name: "Next" }).click();
    await expect(title).toHaveText("That's the tour");

    await demo.getByRole("button", { name: "Finish" }).click();
    await expect(demo).toHaveCount(0);
  });

  test("in the demo, a correct ZIP converts on the first click", async ({ page }) => {
    // Jump straight to the "real ZIP" step.
    await page.addInitScript(() => sessionStorage.setItem("cl_demo", JSON.stringify({ active: true, step: 4 })));
    await page.goto("/compare");
    const demo = page.locator("[data-guided-demo]");
    await expect(demo.getByRole("heading", { level: 2 })).toHaveText("Submit a real ZIP code");
    const form = heroForm(page);
    await form.getByRole("button", { name: "35 to 44" }).click();
    await form.getByLabel("What's your ZIP code?").fill("02134");
    await form.locator("button[type=submit]").click();
    await expect(demo).toContainText('"attempt": 1');
    await expect(demo).not.toContainText("on the retry");
    await expect(form.getByRole("button", { name: "Try again" })).toHaveCount(0);
  });

  test("visitors don't download the demo until it's started", async ({ page }) => {
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(request.url());
    });
    await page.goto("/compare");
    await page.waitForLoadState("networkidle");
    const before = scripts.length;
    await page.getByRole("button", { name: /guided demo/i }).click();
    await page.locator("[data-guided-demo]").waitFor();
    // The demo arrives as its own chunk, only after the click.
    expect(scripts.length).toBeGreaterThan(before);
  });
});
