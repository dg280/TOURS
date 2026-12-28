import { useEffect, useState, type RefObject } from "react";
import type { Language } from "@/lib/translations";
import { fetchGoogleReviews, type LiveGoogleReviews } from "@/lib/google-reviews";

/** Live Google reviews, requested once `ref` is on screen; null until then. */
export function useGoogleReviews(
  ref: RefObject<HTMLElement | null>,
  lang: Language,
): LiveGoogleReviews | null {
  const [live, setLive] = useState<LiveGoogleReviews | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetchGoogleReviews(lang).then((result) => {
        if (!cancelled) setLive(result);
      });
    });
    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [ref, lang]);

  return live;
}
