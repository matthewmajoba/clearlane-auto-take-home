import { expect, test } from "@playwright/test";
import { ATTRIBUTION, ATTRIBUTION_QUERY, events, heroForm } from "./helpers";

const DRAFTS = "**/api/comparisons/drafts";

test.describe("Early capture of the age answer", () => {
  test("saves a draft the moment an age is chosen, and links it to the comparison", async ({ page }) => {
    await page.goto(`/compare?${ATTRIBUTION_QUERY}`);
    const form = heroForm(page);

    const draftRequest = page.waitForRequest(DRAFTS);
    const draftResponse = page.waitForResponse(DRAFTS);
    await form.getByRole("button", { name: "45 to 54" }).click();
    expect((await draftRequest).postDataJSON()).toMatchObject({
      age_range: "45-54",
      attribution: ATTRIBUTION,
      landing_variant: "clearlane-age-v1",
    });
    const { draft_id: draftId } = await (await draftResponse).json();
    expect(draftId).toMatch(/^DRF-[A-Z0-9]{8}$/);

    // The visitor never waits on it: the ZIP question is already there.
    await expect(form.getByLabel("What's your ZIP code?")).toBeFocused();

    await form.getByLabel("What's your ZIP code?").fill("02134");
    const final = page.waitForRequest("**/api/comparisons");
    await form.locator("button[type=submit]").click();
    expect((await final).postDataJSON()).toMatchObject({ draft_id: draftId, age_range: "45-54" });

    // Still nothing personal in analytics.
    const logged = JSON.stringify(await events(page));
    expect(logged).not.toContain("45-54");
    expect(logged).not.toContain(draftId);
  });

  test("changing the age updates the same draft rather than starting another", async ({ page }) => {
    await page.goto("/compare");
    const form = heroForm(page);
    const first = page.waitForResponse(DRAFTS);
    await form.getByRole("button", { name: "25 to 34" }).click();
    const { draft_id: draftId } = await (await first).json();

    await form.getByRole("button", { name: /Change/ }).click();
    const second = page.waitForRequest(DRAFTS);
    await form.getByRole("button", { name: "35 to 44" }).click();
    expect((await second).postDataJSON()).toMatchObject({ age_range: "35-44", draft_id: draftId });
  });

  test("a failed draft save is invisible to the visitor", async ({ page }) => {
    await page.route(DRAFTS, (route) => route.abort());
    await page.goto("/compare");
    const form = heroForm(page);
    await form.getByRole("button", { name: "55 to 64" }).click();
    await form.getByLabel("What's your ZIP code?").fill("02134");
    const final = page.waitForRequest("**/api/comparisons");
    await form.locator("button[type=submit]").click();
    expect((await final).postDataJSON().draft_id).toBeUndefined();
    await expect(form.getByRole("heading", { name: /comparison has started/ })).toBeVisible();
    await expect(form.getByRole("alert")).toHaveCount(0);
  });

  test("a returning visitor picks up at the ZIP question, until the comparison starts", async ({ page }) => {
    await page.goto("/compare");
    const form = heroForm(page);
    const saved = page.waitForResponse(DRAFTS);
    await form.getByRole("button", { name: "65 or older" }).click();
    await saved;

    await page.reload();
    await expect(form.getByText("Last question", { exact: true })).toBeVisible();
    await expect(form.getByText("65+")).toBeVisible();
    // Restoring doesn't count as a new answer, and doesn't grab focus.
    expect((await events(page)).map((e) => e.event)).not.toContain("age_selected");
    await expect(form.getByLabel("What's your ZIP code?")).not.toBeFocused();

    await form.getByLabel("What's your ZIP code?").fill("02134");
    await form.locator("button[type=submit]").click();
    await expect(form.getByRole("heading", { name: /comparison has started/ })).toBeVisible();

    await page.reload();
    await expect(form.getByText("Question 1 of 2", { exact: true })).toBeVisible();
  });

  test("the debug panel shows the draft", async ({ page }) => {
    await page.goto(`/compare?${ATTRIBUTION_QUERY}`);
    const saved = page.waitForResponse(DRAFTS);
    await heroForm(page).getByRole("button", { name: "35 to 44" }).click();
    await saved;
    await page.getByRole("button", { name: /Debug/ }).click();
    const panel = page.getByRole("region", { name: "Debug panel" });
    await expect(panel).toContainText("Early capture");
    await expect(panel).toContainText("Saved");
    await expect(panel).toContainText('"age_range": "35-44"');
    await expect(panel).toContainText('"click_id": "clk_8F2a91"');
  });
});
