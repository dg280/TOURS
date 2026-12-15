import { test, expect } from "@playwright/test";

// Demande #30 : partout où le site parle des tours, mettre en avant le côté
// privé (« private tours » / « tours privés » / « tours privados »).
const LANGS = [
  { code: "en", word: /private tours/i },
  { code: "fr", word: /tours privés/i },
  { code: "es", word: /tours privados/i },
] as const;

test.describe("Wording « private tours » (#30)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  for (const { code, word } of LANGS) {
    test(`${code}: menu, bouton, titres et footer disent « private »`, async ({
      page,
    }) => {
      await page
        .locator("nav button")
        .filter({ hasText: new RegExp(`^${code}$`, "i") })
        .first()
        .click();
      await expect(page.locator("html")).toHaveAttribute("lang", code);

      // Menu principal
      await expect(
        page.locator("nav button").filter({ hasText: word }).first(),
      ).toBeVisible();
      // Bouton du hero
      await expect(
        page.locator("section button").filter({ hasText: word }).first(),
      ).toBeVisible();
      // Titre de la sélection de tours
      await expect(page.locator("#top-tours h2").first()).toContainText(word);
      // Lien du footer
      await expect(page.locator("footer")).toContainText(word);
      // La marque « Tours & Detours » n'est pas transformée
      await expect(page.locator("footer")).toContainText("Tours & Detours");
    });
  }

  test("la page 404 reste dans la langue choisie", async ({ page }) => {
    await page
      .locator("nav button")
      .filter({ hasText: /^es$/i })
      .first()
      .click();
    await page.evaluate(() => {
      window.history.pushState({}, "", "/page-inexistante");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await expect(page.getByText("Esta página no existe")).toBeVisible();
  });
});
