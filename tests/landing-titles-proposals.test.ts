import { test, expect, type Page } from "@playwright/test";

// Demande #53 : deux propositions de titres pour la landing page, visibles
// via ?titres=1 et ?titres=2 pour qu'Antoine puisse les comparer et choisir.

type HeadingStyle = {
  family: string;
  weight: number;
  letterSpacing: number;
  fontSize: number;
};

const readStyle = async (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el): HeadingStyle => {
    const s = getComputedStyle(el);
    const ls = s.letterSpacing === "normal" ? 0 : parseFloat(s.letterSpacing);
    return {
      family: s.fontFamily,
      weight: parseInt(s.fontWeight, 10),
      letterSpacing: ls,
      fontSize: parseFloat(s.fontSize),
    };
  });

const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812, minH1: 32, minH2: 28 },
  { name: "ordinateur", width: 1280, height: 800, minH1: 56, minH2: 40 },
];

const PROPOSALS = [
  { id: "1", family: /Montserrat/ },
  { id: "2", family: /Cormorant Garamond/ },
];

for (const vp of VIEWPORTS) {
  for (const p of PROPOSALS) {
    test(`Proposition ${p.id} : titres lisibles sur ${vp.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`/?titres=${p.id}`);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute(
        "data-titres",
        p.id,
      );

      const h1 = await readStyle(page, "h1");
      const h2 = await readStyle(page, "section h2");

      for (const h of [h1, h2]) {
        expect(h.family).toMatch(p.family);
        expect(h.weight).toBeGreaterThanOrEqual(700);
        expect(h.letterSpacing).toBeLessThanOrEqual(0.5);
      }
      expect(h1.fontSize).toBeGreaterThanOrEqual(vp.minH1);
      expect(h2.fontSize).toBeGreaterThanOrEqual(vp.minH2);

      // La police en gras doit être réellement chargée (pas un faux gras).
      const loaded = await page.evaluate(async (fam) => {
        await document.fonts.ready;
        return document.fonts.check(`700 32px "${fam}"`);
      }, p.id === "1" ? "Montserrat" : "Cormorant Garamond");
      expect(loaded).toBe(true);
    });
  }
}

test("Les deux propositions sont visuellement distinctes", async ({ page }) => {
  await page.goto("/?titres=1");
  await expect(page.locator("h1").first()).toBeVisible();
  const a = await readStyle(page, "section h2");
  await page.goto("/?titres=2");
  await expect(page.locator("h1").first()).toBeVisible();
  const b = await readStyle(page, "section h2");
  expect(a.family).not.toBe(b.family);
});
