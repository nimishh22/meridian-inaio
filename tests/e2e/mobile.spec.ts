import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test("mobile: bottom navigation, no horizontal overflow, native cursor", async ({ page }) => {
  await onboard(page);
  const nav = page.getByRole("navigation", { name: "Primary mobile" });
  await expect(nav).toBeVisible();
  await nav.getByRole("link", { name: /Drill/ }).click();
  await expect(page).toHaveURL(/\/drill/);
  await page.getByRole("button", { name: "More destinations" }).click();
  await page.getByRole("link", { name: "Calendar" }).click();
  await expect(page).toHaveURL(/\/calendar/);
  for (const p of ["/", "/field", "/field/pca", "/chamber", "/log", "/pricing", "/drill", "/operator"]) {
    await page.goto(p);
    const w = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(w, `overflow on ${p}`).toBeLessThanOrEqual(1);
  }
  await expect(page.locator("html")).not.toHaveClass(/has-cursor/);
});
