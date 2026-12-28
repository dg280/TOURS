import { useMemo, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import type { Language, Translations } from "@/lib/translations";
import type { Testimonial } from "@/lib/types";
import type { GoogleTestimonial } from "@/lib/google-reviews";
import { GoogleRatingBadge } from "@/components/GoogleRatingBadge";
import { useGoogleReviews } from "@/hooks/useGoogleReviews";

interface TestimonialsProps {
  t: Translations;
  lang: Language;
  testimonials: Testimonial[];
}

export const Testimonials = ({ t, lang, testimonials }: TestimonialsProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const live = useGoogleReviews(sectionRef, lang);

  // Live Google reviews first, then ours (minus those copied from Google).
  const displayed = useMemo<GoogleTestimonial[]>(() => {
    const google = live?.reviews ?? [];
    const names = new Set(google.map((r) => r.name.toLowerCase()));
    return [
      ...google,
      ...testimonials.filter((r) => !names.has(r.name.toLowerCase())),
    ];
  }, [live, testimonials]);

  // AggregateRating + individual Review schema for Google rich snippets
  // (stars in search results → higher CTR)
  const reviewSchema = useMemo(() => {
    if (testimonials.length === 0) return null;
    const avgRating =
      testimonials.reduce((sum, r) => sum + (r.rating ?? 5), 0) / testimonials.length;
    return {
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      name: "Tours & Detours Barcelona",
      url: "https://toursandetours.eu",
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: avgRating.toFixed(1),
        bestRating: "5",
        ratingCount: testimonials.length,
      },
      review: testimonials.slice(0, 10).map((r) => ({
        "@type": "Review",
        author: { "@type": "Person", name: r.name },
        reviewRating: {
          "@type": "Rating",
          ratingValue: r.rating ?? 5,
          bestRating: 5,
        },
        reviewBody: r.text,
      })),
    };
  }, [testimonials]);

  return (
    <section ref={sectionRef} id="avis"className="py-10 bg-white overflow-hidden">
      {reviewSchema && (
        <Helmet>
          <script type="application/ld+json">
            {JSON.stringify(reviewSchema)}
          </script>
        </Helmet>
      )}
      <div className="container-custom flex justify-center">
        <div className="w-full max-w-4xl bg-gray-50 border border-gray-100 rounded-3xl p-8 shadow-sm">
          <div className="text-center mb-8">
            <p className="text-gold-text font-medium mb-2 uppercase tracking-widest text-xs">
              {t.testimonials.tag}
            </p>
            <h2 className="text-2xl font-bold text-gray-900">
              {t.testimonials.title}
            </h2>
            <GoogleRatingBadge lang={lang} t={t} className="mt-3" />
          </div>

          <Carousel
            // Reviews arrive from the database and Google after first render:
            // remount so Embla measures the real slides, not the static fallback.
            key={displayed.length}
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full max-w-5xl mx-auto"
          >
            <CarouselContent className="-ml-4">
              {displayed.map((testimonial) => (
                <CarouselItem
                  key={testimonial.id}
                  className="pl-4 md:basis-1/2"
                >
                  <div className="bg-white/70 backdrop-blur-sm p-8 rounded-3xl border border-gray-200 h-full flex flex-col justify-between hover:bg-white/90 transition-colors shadow-sm">
                    <div>
                      <div className="flex gap-1 mb-6">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < testimonial.rating ? "fill-amber-500 text-amber-500" : "text-gray-300"}`}
                          />
                        ))}
                      </div>
                      <p className="text-lg italic mb-8 text-gray-700">
                        "{testimonial.text}"
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gold text-ink flex items-center justify-center font-bold text-lg">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <p className="font-bold">
                          {testimonial.authorUrl ? (
                            <a
                              href={testimonial.authorUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              {testimonial.name}
                            </a>
                          ) : (
                            testimonial.name
                          )}
                        </p>
                        <p className="text-sm text-gray-500">
                          {testimonial.loc}
                        </p>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="flex justify-center gap-4 mt-8 md:hidden">
              <CarouselPrevious className="relative translate-y-0 left-0 bg-white/70 border-gray-200 hover:bg-white text-gray-700" />
              <CarouselNext className="relative translate-y-0 right-0 bg-white/70 border-gray-200 hover:bg-white text-gray-700" />
            </div>
            <div className="hidden md:block">
              <CarouselPrevious className="-left-12 bg-white/70 border-gray-200 hover:bg-white text-gray-700" />
              <CarouselNext className="-right-12 bg-white/70 border-gray-200 hover:bg-white text-gray-700" />
            </div>
          </Carousel>
        </div>
      </div>
    </section>
  );
};
