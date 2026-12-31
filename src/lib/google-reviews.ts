import type { Language, Translations } from "@/lib/translations";
import type { Testimonial } from "@/lib/types";

/**
 * Public Google Business rating of "Tours & Detours BCN".
 *
 * Shown until the live figures arrive (see fetchGoogleReviews), and kept when
 * Google does not answer or no API key is configured.
 */
export const GOOGLE_REVIEWS = {
  rating: 5,
  count: 16,
  url: "https://maps.app.goo.gl/m3T6dYjYfSJJKPdb8",
} as const;

export interface GoogleTestimonial extends Testimonial {
  authorUrl?: string;
}

export interface LiveGoogleReviews {
  rating: number;
  count: number;
  reviews: GoogleTestimonial[];
}

interface GooglePlace {
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  reviews?: {
    name: string;
    relativePublishTimeDescription?: string;
    rating?: number;
    text?: { text?: string };
    authorAttribution?: { displayName?: string; uri?: string };
  }[];
}

const SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const FIELD_MASK =
  "places.displayName,places.rating,places.userRatingCount,places.reviews";

/** The search may return other agencies: only ever show our own reviews. */
const isOurProfile = (place: GooglePlace) =>
  /^tours (&|and|et|y) d[eé]tours\b/i.test(place.displayName?.text ?? "");

async function requestGoogleReviews(
  lang: Language,
): Promise<LiveGoogleReviews | null> {
  // Public key, restricted by Google to the toursandetours.eu domain.
  const key = import.meta.env.VITE_GOOGLE_PLACES_API_KEY;
  if (!key) return null;

  try {
    const response = await fetch(SEARCH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": FIELD_MASK,
      },
      body: JSON.stringify({
        textQuery: "Tours & Detours BCN, Barcelona",
        languageCode: lang,
        includePureServiceAreaBusinesses: true,
      }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const { places = [] } = (await response.json()) as { places?: GooglePlace[] };
    const place = places.find(isOurProfile);
    if (!place?.rating || !place.userRatingCount) {
      throw new Error("business profile not found");
    }

    return {
      rating: place.rating,
      count: place.userRatingCount,
      reviews: (place.reviews ?? []).flatMap((review) => {
        const name = review.authorAttribution?.displayName;
        const text = review.text?.text;
        if (!name || !text) return [];
        return {
          id: review.name,
          name,
          loc: ["Google Maps", review.relativePublishTimeDescription]
            .filter(Boolean)
            .join(" · "),
          rating: review.rating ?? 5,
          text,
          avatar: name.charAt(0).toUpperCase(),
          authorUrl: review.authorAttribution?.uri,
        };
      }),
    };
  } catch (error) {
    console.warn("Google reviews unavailable:", error);
    return null;
  }
}

const requests = new Map<Language, Promise<LiveGoogleReviews | null>>();

/** Google bills each call: one per language and page load, shared by all badges. */
export function fetchGoogleReviews(lang: Language) {
  let request = requests.get(lang);
  if (!request) {
    request = requestGoogleReviews(lang);
    requests.set(lang, request);
  }
  return request;
}

/** "5.0 on Google · 16 reviews" / "5,0 sur Google · 16 avis" / "5,0 en Google · 16 reseñas" */
export function googleRatingLabel(
  lang: Language,
  t: Translations,
  { rating, count }: { rating: number; count: number },
): string {
  const formatted = new Intl.NumberFormat(lang, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(rating);
  return `${formatted} ${t.google_rating.on_google} · ${count} ${t.google_rating.reviews}`;
}
