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

// Antoine's agency brochure page "How we work together", shown as is.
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
            src="/agencies-brochure.jpg"
            alt={t.agencies.alt}
            width={1280}
            height={904}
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
