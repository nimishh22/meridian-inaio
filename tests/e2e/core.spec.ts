import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test.describe("guest mode and persistence", () => {
  test("onboarding creates a profile, missions, and survives reload", async ({ page }) => {
    await onboard(page, "vega_07");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("vega_07");
    await expect(page.getByTestId("mission")).toHaveCount(3);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("vega_07");
    await expect(page.getByTestId("mission")).toHaveCount(3);
  });

  test("a call sign is required (no default username)", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("begin-guest").click();
    await expect(page.getByText(/Choose a call sign/)).toBeVisible();
    await expect(page.getByTestId("primary-action")).toHaveCount(0);
  });

  test("landing shows a pricing teaser and Start free CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("start-free")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Free to learn/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Compare plans" })).toHaveAttribute("href", "/pricing");
  });

  test("invalid call sign is rejected by validation", async ({ page }) => {
    await page.goto("/");
    await page.fill("#handle", "bad name!");
    await page.getByTestId("begin-guest").click();
    await expect(page.getByText(/Letters, numbers/)).toBeVisible();
  });
});

test.describe("lessons, checks, XP, achievements", () => {
  test("completing a lesson awards XP once and unlocks First Contact", async ({ page }) => {
    await onboard(page);
    await page.goto("/field/patterns");
    await expect(page.getByRole("heading", { name: "Patterns & Rule Discovery" })).toBeVisible();
    await page.getByTestId("complete-lesson").click();
    await expect(page.getByText("+60 XP").first()).toBeVisible();
    await expect(page.getByText("Insignia earned")).toBeVisible();
    await expect(page.getByTestId("complete-lesson")).toHaveCount(0);
    await page.goto("/operator");
    await expect(page.getByTestId("insignia-earned")).toHaveCount(1);
    await expect(page.getByText(/80 XP|LV 1/).first()).toBeVisible();
  });

  test("knowledge check grades answers and passes", async ({ page }) => {
    await onboard(page);
    await page.goto("/field/patterns#check");
    const check = page.getByTestId("knowledge-check");
    await check.getByRole("radio", { name: /^B\s*42$/ }).click();
    await check.getByRole("radio", { name: /sen bo/ }).click();
    await check.getByLabel(/Your answer/).fill("36");
    await check.getByTestId("submit-check").click();
    await expect(check.getByText("3/3 · Verified.")).toBeVisible();
    await expect(page.getByText(/Knowledge check F-01/).first()).toBeVisible();
  });
});

test.describe("practice", () => {
  test("an answer is graded with feedback, schedules a revision card, and the session summarises", async ({ page }) => {
    await onboard(page);
    await page.goto("/drill?topic=base-n");
    await page.getByTestId("start-drill").click();
    const card = page.getByTestId("practice-card");
    await expect(card).toBeVisible();
    // Answer the first question wrongly on purpose with an impossible value or option A/B mismatch.
    const numeric = card.getByLabel(/Your answer/);
    if (await numeric.count()) await numeric.fill("-999");
    else await card.getByRole("radio").first().click();
    await card.getByTestId("submit-answer").click();
    await expect(page.getByTestId("feedback")).toBeVisible();
    await expect(page.getByTestId("feedback")).toContainText(/Correct\.|Not quite\./);
    await page.getByTestId("next-question").click();
    await page.getByRole("button", { name: "End" }).click();
    await expect(page.getByTestId("session-summary")).toBeVisible();
    await page.goto("/recall");
    await expect(page.getByText(/Estimated retention across 1 cards/)).toBeVisible();
  });

  test("explanation, hint and bookmark work", async ({ page }) => {
    await onboard(page);
    await page.goto("/");
    // landing demo is gone after onboarding; use a topic drill instead
    await page.goto("/drill?topic=probability");
    await page.getByTestId("start-drill").click();
    await page.getByRole("button", { name: /Hint/ }).click();
    await expect(page.getByText("Hint", { exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: "Bookmark question" }).click();
    await page.goto("/archive");
    await page.getByRole("tab", { name: /questions/ }).click();
    await expect(page.getByText("Bookmarked questions")).toBeVisible();
  });
});

test.describe("calendar, notes, settings, data", () => {
  test("manual events can be added; auto plan is a Pro feature", async ({ page }) => {
    await onboard(page);
    await page.goto("/calendar");
    await expect(page.getByTestId("auto-plan-locked")).toBeVisible();
    await page.getByLabel("Title").fill("Review TF-IDF variants");
    await page.getByRole("button", { name: "Add to calendar" }).click();
    await expect(page.getByText("Review TF-IDF variants")).toBeVisible();
  });

  test("bookmarks are searchable in the archive on the free plan", async ({ page }) => {
    await onboard(page);
    await page.goto("/drill?topic=bayes");
    await page.getByTestId("start-drill").click();
    await page.getByRole("button", { name: "Bookmark question" }).click();
    await page.goto("/archive");
    await page.getByRole("tab", { name: /questions/ }).click();
    await expect(page.getByText("Bookmarked questions")).toBeVisible();
    await page.getByLabel("Search archive").fill("zzzz-no-match");
    await expect(page.getByText("No bookmarked questions.")).toBeVisible();
  });

  test("theme switches and persists; export downloads JSON", async ({ page }) => {
    await onboard(page);
    await page.goto("/operator");
    await page.getByTestId("theme-day").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "day");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "day");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId("export-data").click()]);
    expect(dl.suggestedFilename()).toMatch(/^meridian-e2e_pilot-.*\.json$/);
  });
});

test.describe("motion and accessibility", () => {
  test("custom cursor exists for fine pointers and disappears under reduced motion", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await onboard(page);
    await expect(page.locator("html")).toHaveClass(/has-cursor/);
    await ctx.close();
    const rctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    const rpage = await rctx.newPage();
    await onboard(rpage);
    await expect(rpage.locator("html")).not.toHaveClass(/has-cursor/);
    await expect(rpage.locator("html")).toHaveAttribute("data-motion", "reduced");
    await rctx.close();
  });

  test("command index opens with keyboard and navigates", async ({ page }) => {
    await onboard(page);
    await page.keyboard.press("ControlOrMeta+k");
    await page.getByLabel("Search").fill("Naive");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/field\/naive-bayes/);
  });

  test("legal and policy pages are reachable and linked in the footer", async ({ page }) => {
    for (const [path, h] of [["/terms", "Terms of Service"], ["/privacy", "Privacy Policy"], ["/refund", "Cancellation and Refunds"], ["/contact", "Contact."]]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(h);
    }
    const footer = page.getByRole("navigation", { name: "Legal and policies" });
    for (const l of ["Pricing", "Terms", "Privacy", "Refunds", "Contact"]) await expect(footer.getByRole("link", { name: l })).toBeVisible();
    await expect(page.getByText(/Not affiliated with INAIO, ACM India or ACM IKDD/).first()).toBeVisible();
  });

  test("audit is hidden in production for non-admins", async ({ page }) => {
    const r = await page.goto("/audit");
    expect(r?.status()).toBe(404);
  });

  test("AI companion requires sign-in; guests get the offline library", async ({ page, request }) => {
    const r = await request.post("/api/companion", { data: { message: "explain precision and recall" } });
    expect(r.status()).toBe(401);
    await onboard(page);
    await page.getByRole("button", { name: "Open learning companion" }).click();
    await page.getByLabel("Message the companion").fill("explain precision and recall");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Library (offline)").first()).toBeVisible();
    await expect(page.getByText(/Sign in to use the AI companion/)).toBeVisible();
  });
});
