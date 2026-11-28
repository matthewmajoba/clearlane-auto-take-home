import { expect, test } from "@playwright/test";
import { ATTRIBUTION, ATTRIBUTION_QUERY, events, heroForm } from "./helpers";

const ARTICLE = "/blog/what-affects-your-car-insurance-rate";

function expectAttribution(href: string | null) {
  expect(href).not.toBeNull();
  const url = new URL(href!, "http://x");
  expect(url.pathname).toBe("/compare");
  for (const [key, value] of Object.entries(ATTRIBUTION)) expect(url.searchParams.get(key)).toBe(value);
}

test.describe("Attribution continuity across pages", () => {
  test("every comparison link carries the campaign params, even after navigating", async ({ page, isMobile }) => {
    await page.goto(`/home?${ATTRIBUTION_QUERY}`);

    const compareLinks = page.locator("a[data-compare-link]");
    await expect(compareLinks.first()).toHaveAttribute("href", /utm_source=google/);
    for (const href of await compareLinks.evaluateAll((links) => links.map((a) => a.getAttribute("href")))) {
      expectAttribution(href);
    }

    // Go to the article through the site (the URL there has no params).
    if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("link", { name: "Rates guide" }).click();
    await expect(page).toHaveURL(new RegExp(`${ARTICLE}$`));

    const inlineCta = page.locator("article a[data-compare-link]").first();
    expectAttribution(await inlineCta.getAttribute("href"));

    await inlineCta.click();
    await expect(page).toHaveURL(/\/compare\?/);
    const form = heroForm(page);
    await form.getByRole("button", { name: "35 to 44" }).click();
    await form.getByLabel("What's your ZIP code?").fill("02134");
    const request = page.waitForRequest("**/api/comparisons");
    await form.locator("button[type=submit]").click();
    expect((await request).postDataJSON().attribution).toEqual(ATTRIBUTION);
  });

  test("links stay clean when there's no campaign", async ({ page }) => {
    await page.goto("/home");
    await expect(page.locator("main a[data-compare-link]").first()).toHaveAttribute("href", "/compare");
  });
});

test.describe("Front door", () => {
  test("the bare domain opens the campaign page, keeping ad params", async ({ page }) => {
    await page.goto(`/?${ATTRIBUTION_QUERY}`);
    await expect(page).toHaveURL(new RegExp(`/compare\\?${ATTRIBUTION_QUERY}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Car insurance options for drivers your age");
  });
});

test.describe("Homepage", () => {
  test("has a working hero CTA and how-it-works anchor", async ({ page, isMobile }) => {
    await page.goto("/home");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("A clearer road to your next policy.");
    await expect(page.locator("main a[data-compare-link]").first()).toHaveAttribute("href", "/compare");
    // The hero visual is a real, optimised photo, decoded and on screen.
    const photo = page.locator("section[aria-labelledby=home-title] img");
    await expect(photo).toBeVisible();
    expect(await photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.getByRole("link", { name: "How it works" }).first()).toBeVisible();
    if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
    await page.locator("nav[aria-label=Main]:visible").getByRole("link", { name: "How it works" }).click();
    await expect(page.locator("#how-it-works")).toBeInViewport();
  });

  test("the hero form runs age → ZIP → result in place, without leaving the homepage", async ({ page }) => {
    await page.goto(`/home?${ATTRIBUTION_QUERY}`);
    const form = heroForm(page);
    await form.getByRole("button", { name: "45 to 54" }).click();

    // Same page, and the ZIP question replaces the age question in the card.
    await expect(page).toHaveURL(new RegExp(`/home\\?${ATTRIBUTION_QUERY}$`));
    const zip = form.getByLabel("What's your ZIP code?");
    await expect(zip).toBeFocused();
    await expect(zip).toBeInViewport();
    await expect(form.getByText("45 to 54")).toBeAttached();

    await zip.fill("02134");
    const request = page.waitForRequest("**/api/comparisons");
    await form.locator("button[type=submit]").click();
    expect((await request).postDataJSON()).toMatchObject({
      age_range: "45-54",
      zip: "02134",
      attribution: ATTRIBUTION,
      landing_variant: "clearlane-home-v1",
    });

    await expect(form.getByRole("heading", { name: /comparison has started/ })).toBeFocused();
    await expect(page).toHaveURL(new RegExp(`/home\\?${ATTRIBUTION_QUERY}$`));

    const names = (await events(page)).map((e) => e.event);
    expect(names).toEqual(["age_selected", "comparison_started"]); // no landing_page_viewed on the homepage
    expect((await events(page))[0].properties.source).toBe("homepage");
  });

  test("navigating from the homepage to the campaign page lands at the top", async ({ page, isMobile }) => {
    await page.goto("/home");
    if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
    await page.locator("nav[aria-label=Main]:visible").getByRole("link", { name: "Compare by age" }).click();
    await expect(page).toHaveURL(/\/compare$/);
    await page.waitForTimeout(300);
    // Regression: client-side navigation used to leave the page scrolled down near the FAQ.
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(heroForm(page).getByRole("button", { name: "18 to 24" })).toBeInViewport();
  });

  test("coverage explorer updates the explanation and supports arrow keys", async ({ page }) => {
    await page.goto("/home#coverage");
    const tabs = page.getByRole("tab");
    const panel = page.getByRole("tabpanel");
    await expect(tabs).toHaveCount(3);
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(panel.getByRole("heading", { level: 3 })).toHaveText("Liability + collision");

    await tabs.nth(0).click();
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    await expect(panel.getByRole("heading", { level: 3 })).toHaveText("Liability only");
    await expect(panel).toContainText("Repairs to your own car");

    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(2)).toBeFocused();
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    await expect(panel.getByRole("heading", { level: 3 })).toHaveText("Liability + collision + comprehensive");
    await page.keyboard.press("Home");
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  });

  test("FAQ accordion expands and collapses", async ({ page }) => {
    await page.goto("/home");
    const question = page.getByRole("button", { name: "Is ClearLane an insurance company?" });
    await expect(question).toHaveAttribute("aria-expanded", "false");
    await question.click();
    await expect(question).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("region", { name: "Is ClearLane an insurance company?" })).toContainText(
      "comparison and referral service",
    );
    await question.press("Enter");
    await expect(question).toHaveAttribute("aria-expanded", "false");
  });

  test("resources link to the article and label the previews", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByText("Coming soon", { exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: "What affects your car insurance rate?" }).click();
    await expect(page).toHaveURL(new RegExp(`${ARTICLE}$`));
  });

  test("footer carries the not-an-insurer disclosure", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByRole("contentinfo")).toContainText("comparison and referral service, not an insurance company");
  });
});

test.describe("Mobile menu", () => {
  test.skip(({ isMobile }) => !isMobile, "Mobile only");

  test("opens and closes with the keyboard and returns focus", async ({ page }) => {
    await page.goto("/home");
    const toggle = page.getByRole("button", { name: "Menu" });
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Close" })).toHaveAttribute("aria-expanded", "true");
    const menu = page.locator("nav[aria-label=Main]:visible");
    await expect(menu.getByRole("link", { name: "Compare by age" })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Rates guide" })).toBeVisible();

    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  });
});

test.describe("Article", () => {
  test("has a unique title, meta description and one h1", async ({ page }) => {
    await page.goto(ARTICLE);
    await expect(page).toHaveTitle("What affects your car insurance rate? | ClearLane Auto");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /plain-language guide/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.locator("article h2").count()).toBeGreaterThanOrEqual(4);
  });

  test("table of contents links jump to their sections", async ({ page, isMobile }) => {
    await page.goto(ARTICLE);
    if (isMobile) await page.locator("summary", { hasText: "On this page" }).click();
    const toc = page.locator("nav[aria-label='Table of contents']:visible");
    await toc.getByRole("link", { name: "The coverage you choose" }).click();
    await expect(page).toHaveURL(/#coverage-choices$/);
    await expect(page.locator("#coverage-choices")).toBeInViewport();
  });

  test("body copy is within the 500–700 word brief", async ({ page }) => {
    await page.goto(ARTICLE);
    const words = await page
      .locator("article section")
      .evaluateAll((sections) =>
        sections
          .map((s) => s.textContent ?? "")
          .join(" ")
          .split(/\s+/)
          .filter(Boolean).length,
      );
    expect(words).toBeGreaterThanOrEqual(500);
    expect(words).toBeLessThanOrEqual(700);
  });
});

test.describe("Header at in-between widths", () => {
  test.skip(({ isMobile }) => isMobile, "Sweeps widths itself");

  // Regression: between 900px and 1,010px the nav labels used to wrap
  // ("How it / works") because the full header didn't fit.
  for (const width of [768, 900, 1000, 1023, 1024, 1100, 1199, 1280]) {
    test(`fits on one line at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/home");
      const header = page.locator("header").first();
      const bar = header.locator(".container").first();
      expect(await bar.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);

      const desktopNav = header.locator("nav[aria-label=Main]").first();
      if (width >= 1024) {
        await expect(desktopNav).toBeVisible();
        const heights = await desktopNav
          .getByRole("link")
          .evaluateAll((links) => links.map((link) => link.getClientRects().length));
        expect(heights.every((lines) => lines === 1)).toBe(true);
      } else {
        await expect(desktopNav).toBeHidden();
        await expect(header.getByRole("button", { name: "Menu" })).toBeVisible();
      }
      const wordmark = header.getByRole("link", { name: /ClearLane/ }).first();
      expect(await wordmark.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(48);
    });
  }
});

test.describe("Layout", () => {
  for (const path of ["/home", "/compare", ARTICLE]) {
    test(`${path} has no horizontal scroll`, async ({ page }) => {
      await page.goto(path);
      // Compare with the device's screen width, not window.innerWidth: on a
      // phone, overflowing content makes the browser zoom out, which widens
      // innerWidth too and would hide the overflow.
      const screenWidth = page.viewportSize()!.width;
      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(pageWidth).toBeLessThanOrEqual(screenWidth);
    });
  }
});
