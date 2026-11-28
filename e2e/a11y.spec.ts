import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { heroForm } from "./helpers";

/**
 * Automated WCAG 2.2 A/AA checks with axe-core. This catches contrast,
 * labelling and ARIA mistakes; it doesn't replace testing with a screen
 * reader.
 */
const scan = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();

for (const path of ["/home", "/compare", "/blog/what-affects-your-car-insurance-rate"]) {
  test(`${path} has no axe violations`, async ({ page }) => {
    await page.goto(path);
    const results = await scan(page);
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("campaign form states have no axe violations", async ({ page }) => {
  await page.goto("/compare?mock_error=once");
  const form = heroForm(page);
  await form.getByRole("button", { name: "35 to 44" }).click();
  await form.locator("button[type=submit]").click(); // empty ZIP error
  expect((await scan(page)).violations).toEqual([]);

  await form.getByLabel("What's your ZIP code?").fill("02134");
  await form.locator("button[type=submit]").click();
  await form.getByRole("alert").waitFor(); // request error
  expect((await scan(page)).violations).toEqual([]);

  await form.getByRole("button", { name: "Try again" }).click();
  await form.getByRole("heading", { name: /comparison has started/ }).waitFor();
  expect((await scan(page)).violations).toEqual([]);
});
