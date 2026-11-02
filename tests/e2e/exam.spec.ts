import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test("mock exam: navigate, answer, flag, autosave, submit, report, targeted unlock", async ({ page }) => {
  await onboard(page);
  await page.goto("/drill");
  await expect(page.getByTestId("mode-targeted")).toBeDisabled();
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
  await expect(page.getByText("Targeted Practice is now online.")).toBeVisible();
  await page.goto("/drill?mode=targeted");
  await expect(page.getByTestId("mode-targeted")).toBeEnabled();
  await expect(page.getByText("How your set is chosen")).toBeVisible();
  await page.getByTestId("start-drill").click();
  await expect(page.getByTestId("practice-card")).toBeVisible();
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
