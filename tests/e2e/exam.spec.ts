import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test("free short mock: navigate, answer, flag, autosave, submit, report", async ({ page }) => {
  await onboard(page);
  await page.goto("/chamber");
  await page.getByTestId("start-short").click();
  await expect(page.getByTestId("exam-room")).toBeVisible();
  await expect(page.getByTestId("exam-timer")).toContainText(/0:4[45]:/);
  const radio = page.getByRole("radio").first();
  if (await radio.count()) await radio.click();
  else await page.getByLabel(/Your answer/).fill("1");
  await page.getByTestId("flag").click();
  await page.getByTestId("exam-next").click();
  // autosave: reload keeps the paper and the answer
  await page.reload();
  await expect(page.getByTestId("exam-room")).toBeVisible();
  await expect(page.getByLabel(/Question 1, answered, flagged/)).toBeVisible();
  await page.getByTestId("open-submit").click();
  await page.getByTestId("confirm-submit").click();
  await expect(page.getByTestId("mock-report")).toBeVisible();
  await expect(page.getByText("Turn this paper into a repair plan")).toBeVisible();
});

test("mock exam auto-submits when the clock runs out", async ({ page }) => {
  await page.clock.install();
  await onboard(page);
  await page.goto("/chamber");
  await page.getByTestId("start-short").click();
  await expect(page.getByTestId("exam-room")).toBeVisible();
  await page.clock.fastForward("46:00");
  await expect(page.getByTestId("mock-report")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/submitted automatically/)).toBeVisible();
});
