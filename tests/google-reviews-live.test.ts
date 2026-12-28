import { test, expect, type Page } from "@playwright/test";

/**
 * Demande #55 — les avis Google s'affichent sur le site et s'actualisent sans
 * saisie. Google est simulé : on vérifie qu'un avis publié sur la fiche arrive
 * dans la section, et que le site garde ses avis actuels si Google échoue.
 */

const SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
};

const place = (name: string) => ({
  displayName: { text: name },
  rating: 4.9,
  userRatingCount: 17,
  reviews: [
    {
      name: "places/abc/reviews/1",
      relativePublishTimeDescription: "il y a 2 jours",
      rating: 4,
      text: { text: "Avis tout juste publié sur Google" },
      authorAttribution: {
        displayName: "Camille Nouvelle",
        uri: "https://www.google.com/maps/contrib/1/reviews",
      },
    },
  ],
});

/** The key only exists in Vercel: give the dev-server module a fake one. */
async function setup(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("cookie-consent", "accepted");
  });
  await page.route(/\/src\/lib\/google-reviews\.ts/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    await route.fulfill({
      response,
      body: `${body}\nimport.meta.env = { ...import.meta.env, VITE_GOOGLE_PLACES_API_KEY: "cle-de-test" };`,
    });
  });
}

async function mockGoogle(page: Page, status: number, json: unknown) {
  const calls: { key?: string; body: { languageCode?: string } }[] = [];
  await page.route(SEARCH_URL, async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers: CORS });
    }
    calls.push({
      key: request.headers()["x-goog-api-key"],
      body: request.postDataJSON(),
    });
    await route.fulfill({ status, headers: CORS, json });
  });
  return calls;
}

test.describe("Avis Google automatiques (#55)", () => {
  test.skip(
    !!process.env.BASE_URL,
    "la clé de test ne peut être injectée que dans le serveur de dev local",
  );

  test("un nouvel avis Google apparaît, avec la note et le nombre à jour", async ({
    page,
  }) => {
    await setup(page);
    const calls = await mockGoogle(page, 200, {
      places: [place("Autre agence"), place("Tours & Detours BCN")],
    });
    await page.goto("/");

    const section = page.locator("section#avis");
    await expect(section).toBeAttached();
    // Billed per call: nothing is requested until the visitor gets there.
    expect(calls).toHaveLength(0);

    await section.scrollIntoViewIfNeeded();
    await expect(section).toContainText("Avis tout juste publié sur Google");
    await expect(
      section.getByRole("link", { name: "Camille Nouvelle" }),
    ).toHaveAttribute("href", "https://www.google.com/maps/contrib/1/reviews");
    await expect(section.getByTestId("google-rating-badge")).toHaveText(
      /4[.,]9 .* 17 /,
    );

    // One shared call for the badge and the carousel.
    expect(calls).toHaveLength(1);
    expect(calls[0].key).toBe("cle-de-test");
  });

  for (const [label, status, json] of [
    ["Google refuse la requête", 403, { error: { code: 403 } }],
    ["la fiche trouvée est une autre agence", 200, { places: [place("Autre agence")] }],
  ] as const) {
    test(`avis actuels conservés si ${label}`, async ({ page }) => {
      await setup(page);
      const calls = await mockGoogle(page, status, json);
      await page.goto("/");

      const section = page.locator("section#avis");
      await section.scrollIntoViewIfNeeded();
      await expect.poll(() => calls.length).toBe(1);

      await expect(section.getByTestId("google-rating-badge")).toHaveText(
        /5[.,]0 .* 16 /,
      );
      await expect(section).not.toContainText("Camille Nouvelle");
      await expect(
        section.locator('[aria-roledescription="slide"]').first(),
      ).toBeVisible();
    });
  }
});
