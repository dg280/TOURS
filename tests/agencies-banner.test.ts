import { test, expect, type Page } from "@playwright/test";

/**
 * Demande #45 (suite) : « tu peux remettre la bannière en bas ». Le bandeau
 * sombre du bas de la planche (« Let's create your clients' Catalonia
 * together », Antoine Pilard, e-mail, WhatsApp, site, logo) revient sous la
 * planche /agencies, collé à elle, même largeur, et sa phrase suit la langue
 * du site comme le reste de la page.
 */

const TITLES = {
  en: "Let’s create your clients’ Catalonia together",
  fr: "Créons ensemble la Catalogne de vos clients",
  es: "Creemos juntos la Cataluña de sus clientes",
};

async function switchLang(page: Page, lang: keyof typeof TITLES) {
  await page
    .locator("nav button", { hasText: new RegExp(`^${lang}$`, "i") })
    .first()
    .click();
}

test.describe("Agencies page — contact banner at the bottom", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cookie-consent", "accepted");
      localStorage.setItem(
        "cookie-preferences",
        JSON.stringify({ essential: true, analytics: false, marketing: false }),
      );
    });
  });

  test("the dark banner is back right under the brochure, in the site's language", async ({
    page,
  }) => {
    await page.goto("/agencies");
    const section = page.locator("section#agencies");
    await expect(section).toBeAttached({ timeout: 20000 });
    const img = section.locator("img");
    const banner = section.locator("[data-agency-banner]");

    for (const lang of ["fr", "es", "en"] as const) {
      await switchLang(page, lang);
      await expect(banner).toHaveCount(1);
      await banner.scrollIntoViewIfNeeded();
      await expect(banner).toBeVisible();
      await expect
        .poll(() =>
          img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth),
        )
        .toBe(1280);

      // Phrase in the chosen language, contact details as on the brochure
      await expect(banner).toContainText(TITLES[lang]);
      for (const other of Object.values(TITLES)) {
        if (other !== TITLES[lang]) await expect(banner).not.toContainText(other);
      }
      await expect(banner).toContainText("Antoine Pilard · Tours & Detours");
      await expect(banner).toContainText("info@toursandetours.com");
      await expect(banner).toContainText("+34 623 97 31 05");
      await expect(banner).toContainText("+34 641 21 80 96");
      await expect(banner).toContainText("www.toursandetours.eu");
      await expect(banner.locator("[data-agency-logo]")).toBeVisible();

      // Glued under the brochure, same width, dark like the original band
      const geom = await banner.evaluate((el) => {
        const b = el.getBoundingClientRect();
        const i = document
          .querySelector("section#agencies img")!
          .getBoundingClientRect();
        const rgb = getComputedStyle(el)
          .backgroundColor.match(/\d+/g)!
          .slice(0, 3)
          .map(Number);
        return {
          gap: b.top - i.bottom,
          dLeft: b.left - i.left,
          dWidth: b.width - i.width,
          ratio: b.width / b.height,
          lum: (rgb[0] + rgb[1] + rgb[2]) / 3,
        };
      });
      expect(Math.abs(geom.gap)).toBeLessThan(2);
      expect(Math.abs(geom.dLeft)).toBeLessThan(2);
      expect(Math.abs(geom.dWidth)).toBeLessThan(2);
      expect(geom.lum).toBeLessThan(70);
      // Proportions of the original band (1280 x 172)
      expect(geom.ratio).toBeGreaterThan(5);
      expect(geom.ratio).toBeLessThan(10);
    }
  });
});
