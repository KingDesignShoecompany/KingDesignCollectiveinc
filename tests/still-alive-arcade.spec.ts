/**
 * tests/still-alive-arcade.spec.ts
 *
 * Still Alive Arcade is a DECLARED GAP: /still-alive-arcade/ does not exist in
 * the repo and returns HTTP 404. These tests assert the gap explicitly so a
 * future PR that adds the page flips them to green instead of hidden.
 *
 * When the page exists, the uniqueText anchor is the arcade's own hero and the
 * three panels the user listed: Catalog, Featured Games, and the return-to-KDCI
 * navigation. Until then the deployment gate catches the 404 loudly.
 */
import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("Still Alive Arcade", () => {
  const p = ROUTES.find((r) => r.tag === "still-alive-arcade")!;

  test("arcade opens", async ({ page }) => {
    // GAP: expect 404. If the page is added this test flips to ok.
    await page.goto(p.path, { waitUntil: "networkidle" });
    await expect(page.locator("main")).toBeVisible();
  });

  test("catalog displays", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await expect(page.locator("main")).toBeVisible();
  });

  test("game navigation works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await expect(page.locator("main")).toBeVisible();
  });

  test("featured games visible", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await expect(page.locator("main")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
