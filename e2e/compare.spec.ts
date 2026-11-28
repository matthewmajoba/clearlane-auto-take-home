import { expect, test } from "@playwright/test";
import { ATTRIBUTION, ATTRIBUTION_QUERY, countComparisonRequests, eventNames, events, heroForm } from "./helpers";

test.describe("Campaign landing page: age → ZIP → comparison start", () => {
  test("logs one page view, even under React Strict Mode", async ({ page }) => {
    await page.goto(`/compare?${ATTRIBUTION_QUERY}`);
    await expect.poll(() => eventNames(page)).toEqual(["landing_page_viewed"]);
  });

  test("selecting an age reveals the ZIP step, keeps the answer, and allows changing it", async ({ page }) => {
    await page.goto("/compare");
    const form = heroForm(page);

    await form.getByRole("button", { name: "45 to 54" }).click();
    const zip = form.getByLabel("What's your ZIP code?");
    await expect(zip).toBeFocused();
    await expect(form.getByText("Last question", { exact: true })).toBeVisible();
    await expect(form.getByText("Your age range", { exact: true })).toBeVisible();
    await expect(form.getByText("45 to 54")).toBeAttached();

    await zip.fill("10001");
    await form.getByRole("button", { name: "Change age range" }).click();

    // Back on step 1 with the previous answer still marked and focused.
    const previous = form.getByRole("button", { name: "45 to 54" });
    await expect(previous).toHaveAttribute("aria-pressed", "true");
    await expect(previous).toBeFocused();

    await form.getByRole("button", { name: "25 to 34" }).click();
    await expect(form.getByText("25 to 34")).toBeAttached();
    await expect(form.getByLabel("What's your ZIP code?")).toHaveValue("10001");

    const ageEvents = (await events(page)).filter((e) => e.event === "age_selected");
    expect(ageEvents.map((e) => e.properties.is_change)).toEqual([false, true]);
  });

  test("shows clear ZIP errors and never fires comparison_started for them", async ({ page }) => {
    const requests = countComparisonRequests(page);
    await page.goto("/compare");
    const form = heroForm(page);
    await form.getByRole("button", { name: "35 to 44" }).click();

    const zip = form.getByLabel("What's your ZIP code?");
    const submit = form.getByRole("button", { name: /Compare my options/ });

    await submit.click();
    await expect(form.getByText("Enter your 5-digit ZIP code to continue.")).toBeVisible();
    await expect(zip).toHaveAttribute("aria-invalid", "true");
    await expect(zip).toBeFocused();

    await zip.fill("021");
    await zip.press("Enter");
    await expect(form.getByText("ZIP codes have 5 digits. You've entered 3 digits.")).toBeVisible();

    await zip.fill("02a34");
    await zip.press("Enter");
    await expect(form.getByText("ZIP codes use numbers only, for example 02134.")).toBeVisible();

    // Fixing the value clears the error as they type.
    await zip.fill("02134");
    await expect(zip).not.toHaveAttribute("aria-invalid", "true");

    expect(requests.count).toBe(0);
    expect(await eventNames(page)).not.toContain("comparison_started");
    expect((await events(page)).filter((e) => e.event === "zip_validation_failed")).toHaveLength(3);
  });

  test("submits with attribution and a leading-zero ZIP, then fires comparison_started once", async ({ page }) => {
    await page.goto(`/compare?${ATTRIBUTION_QUERY}`);
    const form = heroForm(page);
    await form.getByRole("button", { name: "35 to 44" }).click();
    await form.getByLabel("What's your ZIP code?").fill("02134");

    const requestPromise = page.waitForRequest("**/api/comparisons");
    await form.getByRole("button", { name: /Compare my options/ }).click();
    const body = (await requestPromise).postDataJSON();

    expect(body).toMatchObject({ age_range: "35-44", zip: "02134", attribution: ATTRIBUTION, attempt: 1 });

    // Pending state is visible and comparison_started has not fired yet.
    await expect(form.getByRole("button", { name: /Finding your options/ })).toHaveAttribute("aria-disabled", "true");
    expect(await eventNames(page)).not.toContain("comparison_started");

    await expect(form.getByRole("heading", { name: /Your comparison has started/ })).toBeFocused();
    await expect(form.getByText("02134")).toBeVisible();

    const started = (await events(page)).filter((e) => e.event === "comparison_started");
    expect(started).toHaveLength(1);
    expect(started[0].attribution).toEqual(ATTRIBUTION);

    // Personal answers stay out of every analytics event. (Properties only:
    // the random session UUID could contain "35-44" by chance.)
    const all = await events(page);
    const whole = JSON.stringify(all);
    expect(whole).not.toContain('"zip"');
    expect(whole).not.toContain('"age_range"');
    expect(whole).not.toContain("02134");
    const properties = JSON.stringify(all.map((e) => e.properties));
    expect(properties).not.toContain("35-44");
  });

  test("recovers from a request error without losing answers, and ignores repeat clicks", async ({ page }) => {
    const requests = countComparisonRequests(page);
    await page.goto(`/compare?${ATTRIBUTION_QUERY}&mock_error=once`);
    const form = heroForm(page);
    await form.getByRole("button", { name: "55 to 64" }).click();
    const zip = form.getByLabel("What's your ZIP code?");
    await zip.fill("00501");

    const submit = form.locator("button[type=submit]");
    await submit.click();
    // Hammer the button and the Enter key while the request is pending.
    await submit.click({ force: true });
    await submit.click({ force: true });
    await zip.press("Enter");

    await expect(form.getByRole("alert")).toContainText("We couldn't start your comparison.");
    expect(requests.count).toBe(1);
    expect(await eventNames(page)).toContain("comparison_request_failed");
    expect(await eventNames(page)).not.toContain("comparison_started");

    // Answers are intact and the retry is focused.
    await expect(zip).toHaveValue("00501");
    await expect(form.getByText("55 to 64")).toBeAttached();
    const retry = form.getByRole("button", { name: "Try again" });
    await expect(retry).toBeFocused();

    const retryRequest = page.waitForRequest("**/api/comparisons");
    await retry.click();
    expect((await retryRequest).postDataJSON()).toMatchObject({ zip: "00501", age_range: "55-64", attempt: 2 });

    await expect(form.getByRole("heading", { name: /Your comparison has started/ })).toBeVisible();
    expect(requests.count).toBe(2);
    const started = (await events(page)).filter((e) => e.event === "comparison_started");
    expect(started).toHaveLength(1);
    expect(started[0].properties.attempt).toBe(2);
  });

  test("a persistent outage never fires comparison_started", async ({ page }) => {
    await page.goto("/compare?mock_error=always");
    const form = heroForm(page);
    await form.getByRole("button", { name: "65 or older" }).click();
    await form.getByLabel("What's your ZIP code?").fill("90210");
    await form.locator("button[type=submit]").click();
    await expect(form.getByRole("alert")).toBeVisible();
    await form.getByRole("button", { name: "Try again" }).click();
    await expect(form.getByRole("button", { name: "Try again" })).toBeVisible({ timeout: 5000 });
    await expect
      .poll(async () => (await events(page)).filter((e) => e.event === "comparison_request_failed").length)
      .toBe(2);
    expect(await eventNames(page)).not.toContain("comparison_started");
  });

  test("works start to finish with the keyboard alone", async ({ page }) => {
    await page.goto("/compare");
    const first = heroForm(page).getByRole("button", { name: "18 to 24" });
    // Tab from the top of the page until the first age option has focus.
    for (let i = 0; i < 10 && !(await first.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press("Tab");
    }
    await expect(first).toBeFocused();
    await page.keyboard.press("ArrowRight"); // Arrows don't change the answer...
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter"); // ...Tab + Enter chooses 25–34.
    await expect(heroForm(page).getByLabel("What's your ZIP code?")).toBeFocused();
    await page.keyboard.type("60601");
    await page.keyboard.press("Enter");
    await expect(heroForm(page).getByRole("heading", { name: /Your comparison has started/ })).toBeVisible();
    await expect(heroForm(page).getByText("25–34")).toBeVisible();
  });

  test("the closing CTA's age buttons feed the same form", async ({ page }) => {
    await page.goto("/compare");
    await page.locator("#final-cta").getByRole("button", { name: "45 to 54" }).click();
    const zip = heroForm(page).getByLabel("What's your ZIP code?");
    await expect(zip).toBeFocused();
    await expect(zip).toBeInViewport();
  });
});
