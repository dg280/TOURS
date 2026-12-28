import { useRef } from "react";
import { Star } from "lucide-react";
import type { Language, Translations } from "@/lib/translations";
import { GOOGLE_REVIEWS, googleRatingLabel } from "@/lib/google-reviews";
import { useGoogleReviews } from "@/hooks/useGoogleReviews";

interface GoogleRatingBadgeProps {
  lang: Language;
  t: Translations;
  className?: string;
}

/** Small link proving the reviews are real: opens the Google Maps profile. */
export const GoogleRatingBadge = ({
  lang,
  t,
  className = "",
}: GoogleRatingBadgeProps) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const live = useGoogleReviews(ref, lang);

  return (
    <a
      ref={ref}
      href={GOOGLE_REVIEWS.url}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="google-rating-badge"
      className={`inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm hover:border-amber-300 hover:text-gray-900 transition-colors ${className}`}
    >
      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      {googleRatingLabel(lang, t, live ?? GOOGLE_REVIEWS)}
    </a>
  );
};
