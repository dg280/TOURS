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
const BANNER_HEIGHT = 172;
const EMAIL = "info@toursandetours.com";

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
        {/* The brochure's dark contact band (1280x172 under the photos), put
            back under the page with its phrase translated (demande #45).
            Sizes follow the band's own pixels, as a share of its width. */}
        <div
          data-agency-banner
          className="relative text-white"
          style={{
            containerType: "inline-size",
            aspectRatio: `1280 / ${BANNER_HEIGHT}`,
            backgroundColor: "#263238",
          }}
        >
          <p
            className="absolute font-bold leading-none"
            style={{ left: "5.4%", top: "21%", right: "16%", fontSize: "2.6cqw" }}
          >
            {t.agencies.banner}
          </p>
          <p
            className="absolute leading-none whitespace-nowrap"
            style={{
              left: "5.4%",
              top: "53%",
              fontSize: "1.17cqw",
              wordSpacing: "0.05em",
            }}
          >
            <span className="font-semibold">Antoine Pilard · Tours &amp; Detours</span>
            <a href={`mailto:${EMAIL}`} style={{ marginLeft: "1.9cqw" }}>
              {EMAIL}
            </a>
            <a
              href="https://wa.me/34623973105"
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginLeft: "1.9cqw" }}
            >
              WhatsApp +34 623 97 31 05 &nbsp;·&nbsp; +34 641 21 80 96
            </a>
            <a href="https://www.toursandetours.eu" style={{ marginLeft: "1.9cqw" }}>
              www.toursandetours.eu
            </a>
          </p>
          <div
            data-agency-logo
            role="img"
            aria-label="Tours & Detours"
            className="absolute bg-no-repeat bg-center"
            style={{
              left: `${(1117 / 1280) * 100}%`,
              width: `${(95 / 1280) * 100}%`,
              top: `${(39 / BANNER_HEIGHT) * 100}%`,
              height: `${(95 / BANNER_HEIGHT) * 100}%`,
              backgroundColor: "#5b8c62",
              backgroundImage: "url(/whiteLogo.png)",
              backgroundSize: "78%",
            }}
          />
        </div>
      </div>
    </section>
  );
}
