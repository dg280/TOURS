import { test, expect, type Page } from "@playwright/test";

/**
 * Demande #49 : la page /agencies restait en anglais quand on changeait la
 * langue du site (retour d'Antoine). Ses textes (titre, 5 étapes, 3
 * encadrés, phrase du bandeau du bas) doivent suivre la langue choisie, la
 * planche gardant sa présentation, et la langue doit rester la même en
 * naviguant depuis/vers cette page.
 */

const TEXTS = {
  fr: {
    alt: /Comment nous travaillons ensemble/,
    layer: "/agencies-brochure-fr.jpg",
    banner: "Créons ensemble la Catalogne de vos clients",
  },
  es: {
    alt: /Cómo trabajamos juntos/,
    layer: "/agencies-brochure-es.jpg",
    banner: "Creemos juntos la Cataluña de sus clientes",
  },
};

async function switchLang(page: Page, lang: "fr" | "en" | "es") {
  await page
    .locator("nav button", { hasText: new RegExp(`^${lang}$`, "i") })
    .first()
    .click();
}

test.describe("Agencies page — follows the site's language", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cookie-consent", "accepted");
      localStorage.setItem(
        "cookie-preferences",
        JSON.stringify({ essential: true, analytics: false, marketing: false }),
      );
    });
  });

  test("the brochure's texts switch to FR / ES and back to EN", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/agencies");
    const section = page.locator("section#agencies");
    await expect(section).toBeAttached({ timeout: 20000 });
    const brochure = section.locator('img[src="/agencies-brochure.jpg"]');
    await expect(brochure).toHaveCount(1);
    const layer = section.locator("[data-agency-translation]");
    const banner = section.locator("[data-agency-banner]");

    for (const lang of ["fr", "es"] as const) {
      await switchLang(page, lang);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(brochure).toHaveAttribute("alt", TEXTS[lang].alt);

      // Title, 5 steps and 3 boxes: the brochure translated, laid exactly
      // over the English texts (rows 0-732 of the 1280x904 page)
      await expect(layer).toHaveCount(1);
      expect(
        await layer.evaluate((el) => getComputedStyle(el).backgroundImage),
      ).toContain(TEXTS[lang].layer);
      await brochure.scrollIntoViewIfNeeded();
      const b = (await brochure.boundingBox())!;
      const l = (await layer.boundingBox())!;
      const scale = b.width / 1280;
      expect(Math.abs(l.x - b.x)).toBeLessThan(2);
      expect(Math.abs(l.y - b.y)).toBeLessThan(2);
      expect(Math.abs(l.width - b.width)).toBeLessThan(2);
      expect(Math.abs(l.height - 732 * scale)).toBeLessThan(2);
      const size = await layer.evaluate(async (el) => {
        const url = getComputedStyle(el).backgroundImage.slice(5, -2);
        const img = new Image();
        img.src = url;
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      });
      expect(size).toEqual([1280, 732]);

      // Bottom band phrase, over the English one
      await expect(banner).toHaveText(TEXTS[lang].banner);
      await expect(banner).toBeVisible();
      const p = (await banner.boundingBox())!;
      expect(p.y).toBeGreaterThan(b.y + 732 * scale);
      expect(p.y + p.height).toBeLessThan(b.y + b.height);

      // The HD photos stay on top of the photo row
      await expect(section.locator("[data-agency-photo]")).toHaveCount(4);    }

    await switchLang(page, "en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(brochure).toHaveAttribute("alt", /How we work together/);
    await expect(layer).toHaveCount(0);
    await expect(banner).toHaveCount(0);
  });

  test("the language stays the same navigating to and from the page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await switchLang(page, "es");
    await page
      .locator("nav")
      .getByRole("button", { name: /^agencias$/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/agencies$/);
    const section = page.locator("section#agencies");
    await expect(section).toBeAttached({ timeout: 20000 });
    await expect(section.locator("img")).toHaveAttribute(
      "alt",
      TEXTS.es.alt,
    );
    await expect(section.locator("[data-agency-banner]")).toHaveText(
      TEXTS.es.banner,
    );

    await switchLang(page, "fr");
    await expect(section.locator("[data-agency-banner]")).toHaveText(
      TEXTS.fr.banner,
    );
    await page.getByRole("button", { name: "Tours & Detours - Home" }).click();
    await expect(page).not.toHaveURL(/\/agencies$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(
      page.locator("nav").getByRole("button", { name: /^agences$/i }).first(),
    ).toBeVisible();
  });
});
