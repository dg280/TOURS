import { test, expect, type Page } from "@playwright/test";
import { translations } from "../src/lib/translations";

/**
 * Demande #40 : le site doit mettre en avant le côté privé des tours.
 * Menu, bouton d'appel à l'action, titre de section, h1 et balises SEO
 * (title / meta description) mentionnent « private » (EN) et « privé(es) » (FR).
 */

const PRIVATE = {
  en: /private/i,
  fr: /privé/i,
} as const;

async function checkPrivateWording(page: Page, lang: "en" | "fr") {
  const re = PRIVATE[lang];

  await expect(page.locator("html")).toHaveAttribute("lang", lang);
  await expect(page.locator("h1")).toContainText(re);

  // Menu (desktop navbar) et pied de page
  const navTours = page.locator("nav button").filter({ hasText: /tours/i }).first();
  await expect(navTours).toContainText(re);
  await expect(page.locator("footer")).toContainText(re);

  // Bouton d'appel à l'action du hero
  const hero = page.locator("section", { has: page.locator("h1") });
  await expect(hero.getByRole("button").first()).toContainText(re);

  // Titre de la section des tours
  await expect(page.locator("#top-tours h2")).toContainText(re);
}

test.describe("Demande #40 : « private / privé » devant « tours »", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/");
  });

  test("EN : menu, CTA, titres et SEO parlent de private tours", async ({ page }) => {
    await page.locator("nav button").filter({ hasText: /^en$/i }).click();
    await checkPrivateWording(page, "en");
    // <title> et meta description servis par index.html
    await expect(page).toHaveTitle(PRIVATE.en);
    await expect(page.locator('meta[name="description"]').first()).toHaveAttribute(
      "content",
      PRIVATE.en,
    );
  });

  test("FR : menu, CTA, titres et SEO parlent de tours privés", async ({ page }) => {
    await page.locator("nav button").filter({ hasText: /^fr$/i }).click();
    await checkPrivateWording(page, "fr");
  });

  test("balises SEO traduites (title / description) en EN, FR et ES", () => {
    expect(translations.en.seo.title).toMatch(PRIVATE.en);
    expect(translations.en.seo.description).toMatch(PRIVATE.en);
    expect(translations.fr.seo.title).toMatch(PRIVATE.fr);
    expect(translations.fr.seo.description).toMatch(PRIVATE.fr);
    expect(translations.es.seo.title).toMatch(/privad/i);
    expect(translations.es.seo.description).toMatch(/privad/i);
  });
});
