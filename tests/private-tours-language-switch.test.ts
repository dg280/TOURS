import { test, expect, type Page } from "@playwright/test";
import { translations } from "../src/lib/translations";

/**
 * Demande #40, retour d'Antoine : « le texte doit être traduit lorsqu'on
 * change de langue ». Le titre de l'onglet et les balises SEO (title, meta
 * description, og:title) restaient ceux d'index.html, en anglais, après un
 * passage en FR ou ES. On change de langue dans le menu et on vérifie que
 * l'en-tête de la page suit, avec la mention « privé / private / privado ».
 */

const CASES = [
  { lang: "fr", re: /privé/i },
  { lang: "es", re: /privad/i },
  { lang: "en", re: /private/i },
] as const;

async function switchTo(page: Page, lang: string) {
  await page.locator("nav button").filter({ hasText: new RegExp(`^${lang}$`, "i") }).click();
}

test.describe("Demande #40 : en-tête SEO traduit au changement de langue", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/");
  });

  test("title, meta description et og:title suivent la langue choisie", async ({ page }) => {
    for (const { lang, re } of CASES) {
      await switchTo(page, lang);
      const seo = translations[lang].seo;

      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page).toHaveTitle(seo.title);
      expect(seo.title).toMatch(re);

      const descriptions = page.locator('meta[name="description"]');
      await expect(descriptions.first()).toHaveAttribute("content", seo.description);
      await expect(descriptions.last()).toHaveAttribute("content", seo.description);
      expect(seo.description).toMatch(re);

      await expect(page.locator('meta[property="og:title"]').first()).toHaveAttribute("content", seo.title);
    }
  });

  test("en français, plus aucun « Private Tours » anglais dans l'onglet", async ({ page }) => {
    await switchTo(page, "fr");
    await expect(page).not.toHaveTitle(/Private/);
    await expect(page.locator('meta[name="description"]').first()).not.toHaveAttribute(
      "content",
      /private tours/i,
    );
  });
});
