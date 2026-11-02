import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test.describe("pricing page", () => {
  test("shows three plans, toggles billing, highlights Pro and lists FAQs", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("clearance");
    await expect(page.getByTestId("plan-pro")).toContainText("Most popular");
    // Stage 1 Pass is the default view
    await expect(page.getByTestId("price-pro")).toHaveText("₹149");
    await expect(page.getByTestId("price-elite")).toHaveText("₹249");
    await page.getByTestId("billing-monthly").click();
    await expect(page.getByTestId("price-pro")).toHaveText("₹99");
    await expect(page.getByTestId("price-elite")).toHaveText("₹199");
    await expect(page.getByTestId("price-free")).toHaveText("₹0");
    await expect(page.getByRole("row", { name: /Targeted Practice/ })).toBeVisible();
    for (const q of ["Can I cancel anytime?", "Do you offer refunds?", "Can I pay with UPI?", "What happens after the exam?"]) await expect(page.getByText(q)).toBeVisible();
    await page.getByText("Can I pay with UPI?").click();
    await expect(page.getByText(/UPI AutoPay/)).toBeVisible();
  });

  test("checkout API refuses guests", async ({ request }) => {
    const r = await request.post("/api/billing/checkout", { data: { tier: "pro", billing: "pass" } });
    expect(r.status()).toBe(401);
  });

  test("webhook rejects unsigned requests", async ({ request }) => {
    const r = await request.post("/api/billing/webhook", { data: { event: "subscription.activated", payload: {} } });
    expect(r.status()).toBe(400);
  });

  test("premium content APIs refuse guests", async ({ request }) => {
    expect((await request.get("/api/bank")).status()).toBe(401);
    expect((await request.post("/api/mock", { data: { kind: "full" } })).status()).toBe(401);
    expect((await request.get("/api/leaderboard")).status()).toBe(401);
    expect((await request.post("/api/debrief", { data: {} })).status()).toBe(401);
  });
});

test.describe("SEO and auth surfaces", () => {
  test("robots, sitemap, manifest and OG image are served", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
    expect(await (await request.get("/sitemap.xml")).text()).toContain("/field/bayes");
    expect((await (await request.get("/manifest.webmanifest")).json()).short_name).toBe("Meridian");
    const og = await request.get("/opengraph-image");
    expect(og.headers()["content-type"]).toContain("image/png");
    expect((await request.get("/apple-icon")).status()).toBe(200);
  });
  test("auth callback without a code redirects back to sign-in with an error", async ({ page }) => {
    await page.goto("/auth/callback");
    await expect(page).toHaveURL(/\/auth\?error=/);
  });
});

test.describe("free-tier upgrade cards", () => {
  test("locked drill modes show a clean upgrade card with price and CTA", async ({ page }) => {
    await onboard(page);
    await page.goto("/drill");
    await page.getByTestId("mode-mixed").click();
    const card = page.getByTestId("upgrade-card");
    await expect(card).toBeVisible();
    await expect(card).toContainText("Navigator");
    await expect(card).toContainText("₹149");
    await card.getByTestId("upgrade-cta").click();
    await expect(page).toHaveURL(/\/pricing\?plan=pro/);
  });

  test("full mocks, trials and notes are gated; the free short mock works once", async ({ page }) => {
    await onboard(page);
    await page.goto("/chamber");
    await expect(page.getByTestId("upgrade-card").first()).toContainText("Full papers are part of Navigator");
    await page.getByTestId("start-short").click();
    await expect(page.getByTestId("exam-room")).toBeVisible();
    await page.getByTestId("open-submit").click();
    await page.getByTestId("confirm-submit").click();
    await expect(page.getByTestId("mock-report")).toBeVisible();
    await expect(page.getByText("Turn this paper into a repair plan")).toBeVisible();
    await page.goto("/chamber");
    await expect(page.getByText("Your free short paper is used")).toBeVisible();
    await page.goto("/trials");
    await expect(page.getByText("Trials are part of Navigator")).toBeVisible();
    await page.goto("/archive");
    await expect(page.getByText("Notes and formula cards are part of Navigator")).toBeVisible();
  });

  test("free drill by station still works", async ({ page }) => {
    await onboard(page);
    await page.goto("/drill?topic=bayes");
    await expect(page.getByText(/free left today/)).toBeVisible();
    await page.getByTestId("start-drill").click();
    await expect(page.getByTestId("practice-card")).toBeVisible();
  });
});
