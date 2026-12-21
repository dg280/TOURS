import { test, expect, type Page } from "@playwright/test";

// Demande #53 (retour d'Antoine) : « plus de contraste au niveau des titres »
// du haut de la landing page (titre, sous-titre « Small groups, passionate
// local guide », boutons). On mesure le contraste réel : couleur du texte
// contre les pixels de la photo rendus derrière lui (texte masqué), selon le
// calcul WCAG.

const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "ordinateur", width: 1280, height: 800 },
];

const luminance = ([r, g, b]: number[]) => {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const parseRgb = (css: string) =>
  (css.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);

// Luminance du fond derrière l'élément : 90e centile des pixels (les zones les
// plus claires de la photo, là où un texte blanc se lit le moins bien).
type Box = { x: number; y: number; width: number; height: number };
const backgroundLuminance = async (page: Page, box: Box) => {
  const png = await page.screenshot({ clip: box });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, img.width, img.height).data;
    const lin = (v: number) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    const lums: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      lums.push(
        0.2126 * lin(data[i]) + 0.7152 * lin(data[i + 1]) + 0.0722 * lin(data[i + 2]),
      );
    }
    lums.sort((x, y) => x - y);
    return lums[Math.floor(lums.length * 0.9)];
  }, png.toString("base64"));
};

for (const vp of VIEWPORTS) {
  test(`Titres du haut de la landing bien contrastés sur ${vp.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/");
    // Fige les animations d'apparition pour mesurer l'état final.
    await page.addStyleTag({
      content: "*{animation:none!important;transition:none!important}",
    });
    // Ferme le bandeau cookies, qui recouvre le bas du hero sur mobile.
    const closeCookies = page.getByRole("button", { name: "Close" });
    await closeCookies.click();
    await expect(closeCookies).toBeHidden();

    const hero = page.locator("section").filter({ has: page.locator("h1") }).first();
    const title = hero.locator("h1");
    const subtitle = hero.locator("h1 + p");
    const contact = hero.getByRole("button").nth(1);
    await expect(title).toBeVisible();
    await hero
      .locator("img")
      .first()
      .evaluate((img: HTMLImageElement) => img.decode());

    const targets = [
      { name: "titre", el: title, min: 7 },
      { name: "sous-titre", el: subtitle, min: 4.5 },
      { name: "bouton Contact", el: contact, min: 4.5 },
    ];

    // Couleurs, graisses et positions lues avant de masquer le texte.
    const styles = [];
    const boxes: Box[] = [];
    for (const t of targets) {
      styles.push(
        await t.el.evaluate((e) => {
          const s = getComputedStyle(e);
          return { color: s.color, weight: parseInt(s.fontWeight, 10) };
        }),
      );
      const box = await t.el.boundingBox();
      if (!box) throw new Error(`${t.name} sans boîte`);
      boxes.push(box);
    }

    // Masque le texte (et les fonds des boutons) pour ne garder que la photo
    // et son voile sombre.
    await hero.locator(".container-custom").evaluate((e) => {
      (e as HTMLElement).style.visibility = "hidden";
    });

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      const bg = await backgroundLuminance(page, boxes[i]);
      const fg = luminance(parseRgb(styles[i].color));
      const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      expect(
        ratio,
        `contraste du ${t.name} (${styles[i].color}) sur ${vp.name}`,
      ).toBeGreaterThanOrEqual(t.min);
    }

    // Titre principal en gras, pas en graisse fine.
    expect(styles[0].weight).toBeGreaterThanOrEqual(700);
  });
}
