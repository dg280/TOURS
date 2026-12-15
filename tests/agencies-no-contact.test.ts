import { test, expect } from "@playwright/test";

/**
 * Demande #45 : sur la page /agencies, Antoine ne veut plus du bandeau
 * contact (la bande sombre « Let's create your clients' Catalonia together »
 * avec e-mail, WhatsApp, site et logo). Le reste reste présenté comme
 * l'image de la planche : étapes, encadrés, rangée de photos.
 *
 * On vérifie l'image réellement servie et décodée par la page : sous la
 * rangée de photos, plus aucune ligne de pixels sombre.
 */

// Photo row of the brochure page, in brochure pixels
const ROW_BOTTOM = 697;

test.describe("Agencies page — no contact band", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cookie-consent", "accepted");
      localStorage.setItem(
        "cookie-preferences",
        JSON.stringify({ essential: true, analytics: false, marketing: false }),
      );
    });
  });

  test("the brochure ends just under the photo row, without the dark contact band", async ({
    page,
  }) => {
    await page.goto("/agencies");
    const section = page.locator("section#agencies");
    await expect(section).toBeAttached({ timeout: 20000 });
    const img = section.locator('img[src="/agencies-brochure.jpg"]');
    await expect(img).toHaveCount(1);
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBe(1280);

    const rows = await img.evaluate((el: HTMLImageElement) => {
      const c = document.createElement("canvas");
      c.width = el.naturalWidth;
      c.height = el.naturalHeight;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(el, 0, 0);
      const lum: number[] = [];
      for (let y = 0; y < c.height; y++) {
        const d = ctx.getImageData(0, y, c.width, 1).data;
        let s = 0;
        for (let i = 0; i < d.length; i += 4) {
          s += (d[i] + d[i + 1] + d[i + 2]) / 3;
        }
        lum.push(s / c.width);
      }
      return { height: c.height, lum };
    });

    // Photo row still whole, then only a white margin
    expect(rows.height).toBeGreaterThan(ROW_BOTTOM + 10);
    expect(rows.height).toBeLessThan(760);
    const below = rows.lum.slice(ROW_BOTTOM + 3);
    expect(Math.min(...below)).toBeGreaterThan(240);

    // The described image no longer mentions contact details
    await expect(img).not.toHaveAttribute("alt", /contact/i);
  });
});
