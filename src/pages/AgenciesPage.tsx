import { useEffect } from "react";
import { useAppContext } from "@/contexts/useAppContext";

// Antoine's agency brochure page "How we work together", shown as is.
export function AgenciesPage() {
  const { t } = useAppContext();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <section id="agencies" className="bg-white pt-28 md:pt-32 pb-12 md:pb-16">
      <div className="container-custom">
        <img
          src="/agencies-brochure.jpg"
          alt={t.agencies.alt}
          width={1280}
          height={904}
          className="block w-full h-auto"
        />
      </div>
    </section>
  );
}
