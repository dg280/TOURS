import { test, expect, type Page } from "@playwright/test";

/**
 * Demande #34 — badge « ★ 5,0 sur Google · 16 avis » qui prouve que les avis
 * sont réels et ouvre la fiche Google Maps « Tours & Detours BCN » dans un
 * nouvel onglet.
 *
 * Emplacements vérifiés :
 *  - accueil, sous le titre « What our travelers say », au-dessus du carrousel ;
 *  - fiche tour, dans l'encadré prix, entre le prix et le bouton de réservation.
 * (La ligne de réassurance sous le hero n'existe pas encore.)
 */

const MAPS_URL = "https://maps.app.goo.gl/m3T6dYjYfSJJKPdb8";

const LABELS = {
  en: "5.0 on Google · 16 reviews",
  fr: "5,0 sur Google · 16 avis",
  es: "5,0 en Google · 16 reseñas",
} as const;

async function acceptCookies(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("cookie-consent", "accepted");
    localStorage.setItem(
      "cookie-preferences",
      JSON.stringify({ essential: true, analytics: false, marketing: false }),
    );
  });
}

async function switchLang(page: Page, lang: keyof typeof LABELS) {
  await page.locator("nav button", { hasText: new RegExp(`^${lang}$`, "i") })
    .first()
    .click();
}

function expectLink(badge: ReturnType<Page["locator"]>) {
  return Promise.all([
    expect(badge).toHaveAttribute("href", MAPS_URL),
    expect(badge).toHaveAttribute("target", "_blank"),
    expect(badge).toHaveAttribute("rel", /noopener/),
  ]);
}

test.describe("Badge note Google (#34)", () => {
  test("accueil : sous le titre des avis, au-dessus du carrousel, dans les 3 langues", async ({
    page,
  }) => {
    await acceptCookies(page);
    await page.goto("/");

    const section = page.locator("section#avis");
    const badge = section.getByTestId("google-rating-badge");

    for (const lang of ["en", "fr", "es"] as const) {
      await switchLang(page, lang);
      await expect(badge).toHaveText(LABELS[lang]);
      await expectLink(badge);
    }

    await badge.scrollIntoViewIfNeeded();
    const title = await section.locator("h2").boundingBox();
    const box = await badge.boundingBox();
    const carousel = await section
      .locator('[aria-roledescription="carousel"]')
      .boundingBox();
    expect(title && box && carousel).toBeTruthy();
    expect(box!.y).toBeGreaterThan(title!.y);
    expect(box!.y).toBeLessThan(carousel!.y);

    // Le clic ouvre bien un nouvel onglet sur la fiche Google.
    await page.context().route("https://maps.app.goo.gl/**", (route) =>
      route.fulfill({ status: 200, body: "fiche Google" }),
    );
    const [popup] = await Promise.all([
      page.waitForEvent("popup"),
      badge.click(),
    ]);
    expect(popup.url()).toBe(MAPS_URL);
  });

  test("page tour : badge entre le prix et le bouton de réservation, dans les 3 langues", async ({
    page,
  }) => {
    await acceptCookies(page);
    await page.goto("/");

    for (const lang of ["en", "fr", "es"] as const) {
      await switchLang(page, lang);
      await page.locator(".group.bg-white.rounded-2xl").first().click();
      await page.waitForURL(/\/tours\/.+/, { timeout: 20000 });

      const dialog = page.locator('[data-testid="tour-dialog"]').first();
      const badge = dialog.getByTestId("google-rating-badge");
      await expect(badge).toBeVisible({ timeout: 20000 });
      await expect(badge).toHaveText(LABELS[lang]);
      await expectLink(badge);

      // Same price box, before the button. Compared in DOM order rather than
      // with bounding boxes: the dialog is still animating in at this point.
      const placement = await badge.evaluate((el) => {
        const book = el
          .closest('[data-testid="tour-dialog"]')
          ?.querySelector('[data-testid="book-now-button"]');
        return {
          sameBox: !!book && el.parentElement === book.parentElement,
          beforeButton:
            !!book &&
            !!(el.compareDocumentPosition(book) & Node.DOCUMENT_POSITION_FOLLOWING),
        };
      });
      expect(placement).toEqual({ sameBox: true, beforeButton: true });

      await page.keyboard.press("Escape");
      await page.waitForURL((url) => !url.pathname.startsWith("/tours/"));
    }
  });
});
