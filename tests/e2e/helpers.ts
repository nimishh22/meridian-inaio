import { expect, type Page } from "@playwright/test";

export async function onboard(page: Page, handle = "e2e_pilot") {
  await page.goto("/");
  await page.fill("#handle", handle);
  await page.getByTestId("begin-guest").click();
  await expect(page.getByTestId("primary-action")).toBeVisible();
}

export async function xp(page: Page) {
  const t = await page.locator("header").getByText(/XP$/).first().innerText();
  return Number(t.replace(/[^0-9]/g, ""));
}
