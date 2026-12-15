import type { Language, Translations } from "@/lib/translations";

// The word inserted next to "tour" when the admin typed a free-text duration
// (e.g. "Full tour") that has no entry in duration_labels (#30: every tour is
// private and the site must say so).
const PRIVATE: Record<Language, { test: RegExp; add: (word: string) => string }> = {
  en: { test: /private/i, add: (w) => `private ${w}` },
  fr: { test: /priv[ée]/i, add: (w) => `${w} ${w.endsWith("s") ? "privés" : "privé"}` },
  es: { test: /privad/i, add: (w) => `${w} ${w.endsWith("s") ? "privados" : "privado"}` },
};

/** Label shown for a tour's duration (cards, tour dialog, booking). */
export function durationLabel(
  duration: string | undefined,
  t: Translations,
  lang: Language,
): string {
  if (!duration) return "";
  const labels = t.tours.duration_labels as Record<string, string>;
  if (labels[duration]) return labels[duration];

  const key = Object.keys(labels).find(
    (k) => k.toLowerCase() === duration.trim().toLowerCase(),
  );
  if (key) return labels[key];

  // A bare number of hours (admin "Durée estimée": "9") reads as "9h".
  if (/^\d+([.,]\d+)?$/.test(duration.trim())) return `${duration.trim()}h`;

  const rule = PRIVATE[lang];
  if (rule.test.test(duration)) return duration;
  return duration.replace(/\btours?\b/i, (w) => rule.add(w));
}
