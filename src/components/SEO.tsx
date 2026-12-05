import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    keywords?: string;
    image?: string;
    url?: string;
    type?: string;
    lang?: string;
}

export const SEO = ({
    title = "Tours & Detours | Discover Authentic Catalonia",
    description = "Unique experiences and private tours in Barcelona and Catalonia. Passionate local guide for small groups.",
    keywords = "barcelona, tours, spain, catalonia, private guide, hiking, responsible travel",
    image = "/og-image.jpg",
    url = "https://toursandetours.eu",
    type = "website",
    lang = "en"
}: SEOProps) => {
    // react-helmet-async 2.x never touches <head> under React 19, so the
    // static English tags from index.html stayed put after a language switch.
    // Write the translated values onto the existing tags directly.
    useEffect(() => {
        document.title = title;
        const setContent = (selector: string, value: string) =>
            document.querySelectorAll(selector).forEach((m) => m.setAttribute('content', value));
        setContent('meta[name="description"]', description);
        setContent('meta[property="og:title"], meta[name="twitter:title"], meta[property="twitter:title"]', title);
        setContent(
            'meta[property="og:description"], meta[name="twitter:description"], meta[property="twitter:description"]',
            description
        );
    }, [title, description]);

    return (
        <Helmet>
            {/* Basic Meta Tags */}
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={keywords} />
            <html lang={lang} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={type} />
            <meta property="og:url" content={url} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={image} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={url} />
            <meta property="twitter:title" content={title} />
            <meta property="twitter:description" content={description} />
            <meta property="twitter:image" content={image} />

            {/* TravelAgency JSON-LD is in index.html (more complete, static).
                Per-tour TouristTrip JSON-LD is injected by TourStructuredData.tsx. */}
        </Helmet>
    );
};
