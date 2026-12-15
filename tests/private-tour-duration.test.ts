import { test, expect } from "@playwright/test";

// Demande #30, précision d'Antoine : pour « Costa Brava villages » et
// « Slate and Vine », l'info « full tour » sous la photo doit dire
// « private ». Cette ligne est la durée du tour, saisie en texte libre dans
// l'admin : on injecte les deux tours comme le ferait la base (td-tours).
const TOURS = [
  { id: "9001", title: "Costa Brava villages", image: "/tour-girona.jpg" },
  { id: "9002", title: "Slate and Vine", image: "/tour-montserrat.jpg" },
].map((t) => ({
  ...t,
  title_en: t.title,
  title_es: t.title,
  subtitle: "",
  description: "",
  highlights: ["Costa Brava"],
  duration: "Full tour",
  groupSize: "1-8",
  price: 150,
  images: [t.image],
  category: "outside",
}));

const LANGS = [
  { code: "en", label: "Full private tour" },
  { code: "fr", label: "Tour privé complet" },
  { code: "es", label: "Tour privado completo" },
] as const;

test.describe("« Full tour » sous la photo devient privé (#30)", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((tours) => {
      localStorage.setItem("td-tours", JSON.stringify(tours));
    }, TOURS);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/");
  });

  for (const { code, label } of LANGS) {
    test(`${code}: la carte affiche « ${label} »`, async ({ page }) => {
      await page
        .locator("nav button")
        .filter({ hasText: new RegExp(`^${code}$`, "i") })
        .first()
        .click();
      await expect(page.locator("html")).toHaveAttribute("lang", code);

      for (const { title } of TOURS) {
        const card = page
          .locator("#top-tours .embla__slide")
          .filter({ has: page.locator("h3", { hasText: title }) });
        await expect(card).toContainText(label);
        // Le nom propre du tour n'est pas touché
        await expect(card.locator("h3")).toHaveText(title);
      }
    });
  }

  test("les durées des autres tours restent inchangées", async ({ page }) => {
    await page
      .locator("nav button")
      .filter({ hasText: /^en$/i })
      .first()
      .click();
    const kayak = page
      .locator("#top-tours .embla__slide")
      .filter({ has: page.locator("h3", { hasText: "Kayak the Costa Brava" }) });
    await expect(kayak).toContainText("Half/Full Day");
  });
});
