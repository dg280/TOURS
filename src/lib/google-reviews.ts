import type { Language, Translations } from "@/lib/translations";

/**
 * Public Google Business rating of "Tours & Detours BCN".
 *
 * Single source for every badge on the site: update these numbers here when
 * the Google profile changes (they are not fetched, Google has no keyless API).
 */
export const GOOGLE_REVIEWS = {
  rating: 5,
  count: 16,
  url: "https://maps.app.goo.gl/m3T6dYjYfSJJKPdb8",
} as const;

/** "5.0 on Google · 16 reviews" / "5,0 sur Google · 16 avis" / "5,0 en Google · 16 reseñas" */
export function googleRatingLabel(lang: Language, t: Translations): string {
  const rating = new Intl.NumberFormat(lang, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(GOOGLE_REVIEWS.rating);
  return `${rating} ${t.google_rating.on_google} · ${GOOGLE_REVIEWS.count} ${t.google_rating.reviews}`;
}
