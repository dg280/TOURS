import { test, expect } from "@playwright/test";

/**
 * Demande #37 (suite du ticket #33) : Antoine a envoyé ses photos en haute
 * définition. La planche « How we work together » ne change pas ; seules
 * les 4 photos de la planche (floues dans la capture) sont remplacées par
 * les siennes, posées exactement à leur emplacement.
 */

const PHOTOS = [
  "/agencies-collioure-beach.jpg",
  "/agencies-calella.jpg",
  "/agencies-collioure-street.jpg",
  "/agencies-rupit.jpg",
];

// Photo row of the 1280x904 brochure page, in brochure pixels
const ROW_TOP = 517;
const ROW_BOTTOM = 697;
const SLOTS_X = [
  [69, 342],
  [359, 632],
  [650, 922],
  [940, 1212],
];

test.describe("Agencies page — Antoine's HD photos", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cookie-consent", "accepted");
      localStorage.setItem(
        "cookie-preferences",
        JSON.stringify({ essential: true, analytics: false, marketing: false }),
      );
    });
  });

  for (const width of [1280, 390]) {
    test(`the 4 HD photos cover the brochure's photo row (${width}px)`, async ({
      page,
      request,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/agencies");
      const section = page.locator("section#agencies");
      await expect(section).toBeAttached({ timeout: 20000 });

      // The brochure itself is still there, unchanged
      const brochure = section.locator('img[src="/agencies-brochure.jpg"]');
      await expect(brochure).toHaveCount(1);
      await brochure.scrollIntoViewIfNeeded();

      const photos = section.locator("[data-agency-photo]");
      await expect(photos).toHaveCount(4);

      const box = (await brochure.boundingBox())!;
      const scale = box.width / 1280;

      for (let i = 0; i < 4; i++) {
        const photo = photos.nth(i);
        const bg = await photo.evaluate(
          (el) => getComputedStyle(el).backgroundImage,
        );
        expect(bg).toContain(PHOTOS[i]);

        // Placed over slot i of the brochure (1px tolerance at 1280px)
        const p = (await photo.boundingBox())!;
        const tol = Math.max(2, 2 * scale);
        expect(Math.abs(p.x - (box.x + SLOTS_X[i][0] * scale))).toBeLessThan(tol);
        expect(
          Math.abs(p.x + p.width - (box.x + SLOTS_X[i][1] * scale)),
        ).toBeLessThan(tol);
        expect(Math.abs(p.y - (box.y + ROW_TOP * scale))).toBeLessThan(tol);
        expect(
          Math.abs(p.y + p.height - (box.y + ROW_BOTTOM * scale)),
        ).toBeLessThan(tol);
      }

      // Antoine's files are served, in high definition (larger than the
      // whole brochure capture)
      for (const src of PHOTOS) {
        const res = await request.get(src);
        expect(res.status()).toBe(200);
        expect(res.headers()["content-type"]).toContain("image/jpeg");
        expect((await res.body()).length).toBeGreaterThan(250_000);
      }
    });
  }
});
