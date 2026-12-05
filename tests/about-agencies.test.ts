import { test, expect, type Page } from "@playwright/test";

/**
 * Demande #33 : la planche « How we work together » de la brochure agences
 * d'Antoine doit être sur une page à part (/agencies), telle quelle (l'image
 * de la brochure, entière et non retouchée), accessible depuis le menu et
 * depuis la bannière principale de l'accueil. PAS sur la page À propos.
 */

const BROCHURE_SRC = "/agencies-brochure.jpg";

const expectBrochureAsIs = async (page: Page) => {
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
};

test.describe("Agencies page — How we work together", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cookie-consent", "accepted");
      localStorage.setItem(
        "cookie-preferences",
        JSON.stringify({ essential: true, analytics: false, marketing: false }),
      );
    });
  });

  test("/agencies shows the brochure page as is, whole and uncropped", async ({
    page,
  }) => {
    await page.goto("/agencies");
    await expectBrochureAsIs(page);
  });

  test("not on the About page", async ({ page }) => {
    await page.goto("/about");
    await expect(page.locator("section#me")).toBeAttached({ timeout: 20000 });
    await expect(page.locator("#agencies")).toHaveCount(0);
    await expect(page.locator(`img[src="${BROCHURE_SRC}"]`)).toHaveCount(0);
  });

  test("reachable from the main menu", async ({ page }) => {
    await page.goto("/");
    await page
      .locator("nav")
      .getByRole("button", { name: /^agenc/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/agencies$/);
    await expectBrochureAsIs(page);
  });

  test("reachable from the mobile drop-down menu", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page
      .locator("nav")
      .getByRole("button", { name: /^agenc/i })
      .click();
    await expect(page).toHaveURL(/\/agencies$/);
    await expectBrochureAsIs(page);
  });

  test("reachable from the home page main banner", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("section").first();
    const cta = hero.getByRole("button", { name: /agenc/i });
    await expect(cta).toBeVisible({ timeout: 20000 });
    await cta.click();
    await expect(page).toHaveURL(/\/agencies$/);
    await expectBrochureAsIs(page);
  });
});
