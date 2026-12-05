import { test, expect } from "@playwright/test";

/**
 * Demande #33 : la planche « How we work together » de la brochure agences
 * d'Antoine doit figurer sur la page À propos (/about) telle quelle :
 * l'image de la brochure, entière et non retouchée, pas une recomposition.
 */

const BROCHURE_SRC = "/agencies-brochure.jpg";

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

  test("the brochure page is shown as is, whole and uncropped", async ({
    page,
  }) => {
    await page.goto("/about");

    const section = page.locator("section#agencies");
    await expect(section).toBeAttached({ timeout: 20000 });

    // Exactly one image in the section: the brochure page itself
    const imgs = section.locator("img");
    await expect(imgs).toHaveCount(1);
    const img = imgs.first();
    await expect(img).toHaveAttribute("src", BROCHURE_SRC);
    await expect(img).toHaveAttribute("alt", /How we work together/);

    // No HTML re-composition of the brochure around it
    await expect(section.getByRole("heading")).toHaveCount(0);

    await img.scrollIntoViewIfNeeded();
    await expect(img).toBeVisible();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBe(1280);

    // Rendered at the brochure's own proportions, nothing cropped or clipped
    const geom = await img.evaluate((el: HTMLImageElement) => {
      const r = el.getBoundingClientRect();
      const parent = el.parentElement!.getBoundingClientRect();
      return {
        w: r.width,
        h: r.height,
        ratio: el.naturalWidth / el.naturalHeight,
        fit: getComputedStyle(el).objectFit,
        insideParent:
          r.left >= parent.left - 1 &&
          r.right <= parent.right + 1 &&
          r.top >= parent.top - 1 &&
          r.bottom <= parent.bottom + 1,
        viewport: window.innerWidth,
      };
    });
    expect(geom.fit).not.toBe("cover");
    expect(Math.abs(geom.w / geom.h - geom.ratio)).toBeLessThan(0.01);
    expect(geom.insideParent).toBe(true);
    expect(geom.w).toBeLessThanOrEqual(geom.viewport);
    expect(geom.w).toBeGreaterThan(Math.min(600, geom.viewport * 0.8));
  });
});
