/**
 * tests/vagary-index.spec.ts
 *
 * The live route for the Vagary Index is /travel-index/ (NOT /vagary-index/).
 * This spec covers the three flagship panels the user listed and the
 * navigation loop that returns to the KDCI shell.
 */
import { expect, test } from "@playwright/test";
import { ROUTES, SubsidiaryRoute } from "./routes";

test.describe("Vagary Index Loads", () => {
  const p = ROUTES.find((r) => r.tag === "travel-index")!;

  test("homepage loads", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText(/Vagary/i)).toBeVisible();
  });

  test("opportunity scanner visible", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.getByText("Opportunity")).toBeVisible();
  });

  test("global explorer visible", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.getByText("Global Explorer")).toBeVisible();
  });

  test("earth visualization visible", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.getByText("Earth")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
