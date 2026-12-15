import { test, expect } from "@playwright/test";

// Demande #30, précisions d'Antoine : sous la photo, le tour de gauche
// (Costa Brava & Girona) affiche « Full Day », mais pas « Costa Brava
// villages » ni « Slate & Vine ». Ces deux tours ont été créés dans l'admin,
// qui n'enregistre que la « Durée estimée » (estimated_duration) : leur champ
// duration est vide en base, donc la ligne sous la photo restait vide.
// On reproduit leurs données réelles (duration "", estimatedDuration saisie).
const TOURS = [
  {
    id: "xijvaotkp",
    title: "Costa Brava villages: medieval and fishermen heritages.",
    estimatedDuration: "9",
    image: "/tour-girona.jpg",
  },
  {
    id: "5wfvzk9kc",
    title: "Slate & Vine: A Private Priorat Wine Tour",
    estimatedDuration: "Journée entière ",
    image: "/tour-montserrat.jpg",
  },
].map((t) => ({
  ...t,
  title_en: t.title,
  title_es: t.title,
  subtitle: "",
  description: "",
  highlights: ["Priorat"],
  duration: "",
  groupSize: "1-8",
  price: 150,
  images: [t.image],
  category: ["nature", "gastro", "outside"],
  isActive: true,
}));

const LANGS = [
  { code: "en", fullDay: "Full Day" },
  { code: "fr", fullDay: "Journée entière" },
  { code: "es", fullDay: "Día completo" },
] as const;

test.describe("Durée sous la photo des tours créés dans l'admin (#30)", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((tours) => {
      localStorage.setItem("td-tours", JSON.stringify(tours));
    }, TOURS);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/");
  });

  for (const { code, fullDay } of LANGS) {
    test(`${code}: Costa Brava villages et Slate & Vine ont leur durée`, async ({
      page,
    }) => {
      await page
        .locator("nav button")
        .filter({ hasText: new RegExp(`^${code}$`, "i") })
        .first()
        .click();
      await expect(page.locator("html")).toHaveAttribute("lang", code);

      const card = (title: string) =>
        page
          .locator("#category-tours div.group")
          .filter({ has: page.locator("h3", { hasText: title }) });

      await expect(card("Slate & Vine").locator("p").first()).toHaveText(
        fullDay,
      );
      await expect(
        card("Costa Brava villages").locator("p").first(),
      ).toHaveText("9h");
    });
  }
});
