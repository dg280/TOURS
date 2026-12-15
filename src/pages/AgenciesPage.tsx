import { useEffect } from "react";
import { useAppContext } from "@/contexts/useAppContext";

// Antoine's HD photos, laid over the 4 (blurry) photos of the brochure page.
// Positions are the brochure's photo slots, in pixels of the 1280x732 image
// (the brochure without its dark contact band, demande #45).
const PHOTOS = [
  { src: "/agencies-collioure-beach.jpg", left: 69, right: 342 },
  { src: "/agencies-calella.jpg", left: 359, right: 632 },
  { src: "/agencies-collioure-street.jpg", left: 650, right: 922 },
  { src: "/agencies-rupit.jpg", left: 940, right: 1212 },
];
const PHOTO_TOP = 517;
const PHOTO_BOTTOM = 697;
const BROCHURE_HEIGHT = 732;

// Antoine's agency brochure page "How we work together", shown as is, in the
// site's language (same page with its texts translated, demande #45).
export function AgenciesPage() {
  const { t } = useAppContext();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <section id="agencies" className="bg-white pt-28 md:pt-32 pb-12 md:pb-16">
      <div className="container-custom">
        <div className="relative">
          <img
            src={t.agencies.image}
            alt={t.agencies.alt}
            width={1280}
            height={BROCHURE_HEIGHT}
            className="block w-full h-auto"
          />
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
                top: `${(PHOTO_TOP / BROCHURE_HEIGHT) * 100}%`,
                height: `${((PHOTO_BOTTOM - PHOTO_TOP) / BROCHURE_HEIGHT) * 100}%`,
                borderRadius: "2.2% / 3.3%",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
