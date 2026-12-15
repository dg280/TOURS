import { test, expect, type Page } from "@playwright/test";

/**
 * Demande #45 (suite) : Antoine veut que le contenu de la page /agencies se
 * traduise dans les différentes langues du site. La présentation reste celle
 * de la planche (même image, mêmes photos HD) ; seuls ses textes changent
 * de langue quand on change la langue du site.
 */

const BROCHURES = {
  en: "/agencies-brochure.jpg",
  fr: "/agencies-brochure-fr.jpg",
  es: "/agencies-brochure-es.jpg",
};
const ALTS = {
  en: /How we work together/,
  fr: /Comment nous travaillons ensemble/,
  es: /Cómo trabajamos juntos/,
};

async function switchLang(page: Page, lang: keyof typeof BROCHURES) {
  await page
    .locator("nav button", { hasText: new RegExp(`^${lang}$`, "i") })
    .first()
    .click();
}

// Mean luminance difference with the English brochure, per band of rows
// (title, steps, boxes, photo row), on the image actually decoded by the page
async function diffWithEnglish(page: Page) {
  return page.locator("section#agencies img").evaluate(async (el) => {
    const img = el as HTMLImageElement;
    const en = new Image();
    en.src = "/agencies-brochure.jpg";
    await en.decode();
    const pixels = (source: HTMLImageElement) => {
      const c = document.createElement("canvas");
      c.width = 1280;
      c.height = 732;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(source, 0, 0);
      return ctx.getImageData(0, 0, 1280, 732).data;
    };
    const a = pixels(img);
    const b = pixels(en);
    const band = (top: number, bottom: number) => {
      let s = 0;
      for (let i = top * 1280 * 4; i < bottom * 1280 * 4; i += 4) {
        s += Math.abs(a[i] + a[i + 1] + a[i + 2] - b[i] - b[i + 1] - b[i + 2]) / 3;
      }
      return s / ((bottom - top) * 1280);
    };
    return {
      size: [img.naturalWidth, img.naturalHeight],
      title: band(55, 135),
      steps: band(215, 310),
      boxes: band(370, 475),
      photos: band(520, 695),
    };
  });
}

test.describe("Agencies page — content in the site's language", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cookie-consent", "accepted");
      localStorage.setItem(
        "cookie-preferences",
        JSON.stringify({ essential: true, analytics: false, marketing: false }),
      );
    });
  });

  test("the brochure's texts follow the FR / ES / EN switch, same layout", async ({
    page,
  }) => {
    await page.goto("/agencies");
    const section = page.locator("section#agencies");
    await expect(section).toBeAttached({ timeout: 20000 });
    const img = section.locator("img");

    for (const lang of ["fr", "es", "en"] as const) {
      await switchLang(page, lang);
      await expect(img).toHaveCount(1);
      await expect(img).toHaveAttribute("src", BROCHURES[lang]);
      await expect(img).toHaveAttribute("alt", ALTS[lang]);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth),
        )
        .toBe(1280);

      // Same presentation: HD photos still laid on the photo row
      await expect(section.locator("[data-agency-photo]")).toHaveCount(4);

      const d = await diffWithEnglish(page);
      expect(d.size).toEqual([1280, 732]);
      // Photo row identical, nothing moved
      expect(d.photos).toBeLessThan(3);
      if (lang === "en") {
        expect(d.title + d.steps + d.boxes).toBeLessThan(1);
      } else {
        // Title, 5 steps and 3 boxes rewritten in the chosen language
        expect(d.title).toBeGreaterThan(3);
        expect(d.steps).toBeGreaterThan(3);
        expect(d.boxes).toBeGreaterThan(3);
      }
    }
  });
});
