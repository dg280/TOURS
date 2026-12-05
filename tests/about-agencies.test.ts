import { test, expect } from "@playwright/test";

/**
 * Demande #33 : la planche « How we work together » de la brochure agences
 * d'Antoine doit figurer telle quelle sur la page À propos (/about) :
 * 5 étapes, 3 encadrés, 4 photos et le bandeau de contact.
 */

test.describe("About page — How we work together (agencies)", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cookie-consent", "accepted");
      localStorage.setItem(
        "cookie-preferences",
        JSON.stringify({ essential: true, analytics: false, marketing: false }),
      );
    });
  });

  test("the brochure section is rendered on /about", async ({ page }) => {
    await page.goto("/about");

    const section = page.locator("section#agencies");
    await expect(section).toBeVisible({ timeout: 20000 });

    await expect(section.getByText("How we work together")).toBeVisible();
    await expect(
      section.getByRole("heading", {
        name: "Simple for you, seamless for your clients",
      }),
    ).toBeVisible();

    for (const step of [
      "Intro call",
      "Your inquiry",
      "Tailored proposal",
      "I coordinate",
      "On the ground",
    ]) {
      await expect(section.getByRole("heading", { name: step })).toBeVisible();
    }

    for (const box of [
      "White-label delivery if needed",
      "Quotes built on your brief",
      "Reliable & accountable",
    ]) {
      await expect(section.getByRole("heading", { name: box })).toBeVisible();
    }

    await expect(section.locator("img[data-testid='agencies-photo']")).toHaveCount(4);

    await expect(
      section.getByText("Let’s create your clients’ Catalonia together"),
    ).toBeVisible();
    await expect(section.getByText("Antoine Pilard · Tours & Detours")).toBeVisible();
    await expect(
      section.locator("a[href='mailto:info@toursandetours.com']"),
    ).toBeVisible();
    await expect(section.getByText("+34 641 21 80 96")).toBeVisible();
    await expect(section.getByText("www.toursandetours.eu")).toBeVisible();
  });
});
