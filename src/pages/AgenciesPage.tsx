import { useEffect } from "react";
import { useAppContext } from "@/contexts/useAppContext";

// Antoine's HD photos, laid over the 4 (blurry) photos of the brochure page.
// Positions are the brochure's photo slots, in pixels of the 1280x904 image.
const PHOTOS = [
  { src: "/agencies-collioure-beach.jpg", left: 69, right: 342 },
  { src: "/agencies-calella.jpg", left: 359, right: 632 },
  { src: "/agencies-collioure-street.jpg", left: 650, right: 922 },
  { src: "/agencies-rupit.jpg", left: 940, right: 1212 },
];
const PHOTO_TOP = 517;
const PHOTO_BOTTOM = 697;
// The translated brochure (FR/ES) covers its rows 0-732: title, 5 steps,
// 3 boxes and photo row; the dark contact band below keeps its pixels, only
// its phrase is rewritten (demande #49).
const TRANSLATED_HEIGHT = 732;
const BANNER = { left: 69, right: 800, top: 755, bottom: 805 };
const BANNER_COLOR = "#273238";

// Antoine's agency brochure page "How we work together", shown as is, in the
// site's language.
export function AgenciesPage() {
  const { t } = useAppContext();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <section id="agencies" className="bg-white pt-28 md:pt-32 pb-12 md:pb-16">
      <div className="container-custom">
        <div className="relative" style={{ containerType: "inline-size" }}>
          <img
            src="/agencies-brochure.jpg"
            alt={t.agencies.alt}
            width={1280}
            height={904}
            className="block w-full h-auto"
          />
          {t.agencies.image && (
            <div
              data-agency-translation
              aria-hidden="true"
              className="absolute left-0 top-0 w-full bg-no-repeat"
              style={{
                backgroundImage: `url(${t.agencies.image})`,
                backgroundSize: "100% 100%",
                height: `${(TRANSLATED_HEIGHT / 904) * 100}%`,
              }}
            />
          )}
          {t.agencies.banner && (
            <p
              data-agency-banner
              aria-hidden="true"
              className="absolute flex items-center text-white leading-none whitespace-nowrap"
              style={{
                left: `${(BANNER.left / 1280) * 100}%`,
                width: `${((BANNER.right - BANNER.left) / 1280) * 100}%`,
                top: `${(BANNER.top / 904) * 100}%`,
                height: `${((BANNER.bottom - BANNER.top) / 904) * 100}%`,
                backgroundColor: BANNER_COLOR,
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: "2.6cqw",
              }}
            >
              {t.agencies.banner}
            </p>
          )}
          {PHOTOS.map((photo) => (
            <div
              key={photo.src}
              data-agency-photo
              aria-hidden="true"
              className="absolute bg-cover bg-center"
              style={{
                backgroundImage: `url(${photo.src})`,
                left: `${(photo.left / 1280) * 100}%`,
                width: `${((photo.right - photo.left) / 1280) * 100}%`,
                top: `${(PHOTO_TOP / 904) * 100}%`,
                height: `${((PHOTO_BOTTOM - PHOTO_TOP) / 904) * 100}%`,
                borderRadius: "2.2% / 3.3%",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
