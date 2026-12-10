/** @format */

import type { Metadata } from "next";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ProductsSection from "@/components/ProductsSection";
import AnnounceBanner from "@/components/AnnounceBanner";
import ScrollToTop from "@/components/ScrollToTop";
import CheckoutFlow from "@/components/CheckoutFlow";
import { listCartAddons } from "@/lib/addons";
// Server-rendered (not ssr: false) so the FAQ text is in the HTML crawlers see.
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import Reviews from "@/components/Reviews";
import HowItWorks from "@/components/HowItWorks";
import { getActiveCategories, getActiveProducts, toCardProduct } from "@/lib/products";
import { getCurrentFeature, resolveFeature } from "@/lib/seasonal";
import type { HeroFeature } from "@/components/SeasonalFeature";
import { storeJsonLd } from "@/lib/business";

const TITLE = "Balony z helem Szczecin — dostawa i dekoracje | On.balon";
const DESCRIPTION =
  "Balony z helem i dekoracje balonowe w Szczecinie. Zestawy na urodziny, roczek, komunię i wesele z dostawą. Zamów online — potwierdzimy w 15 minut.";

// Home-only title/description; app/layout.tsx stays the default for other
// pages. Next replaces openGraph/twitter as whole objects rather than
// merging them with the root's, so the root's remaining fields are repeated.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://onbalon.pl",
    siteName: "On.balon",
    locale: "pl_PL",
    type: "website",
    images: [{ url: "/logo.png", width: 160, height: 52, alt: "On.balon" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/logo.png"],
  },
};

// No ISR/Full Route Cache for this route — that layer made Netlify's
// Edge/Durable cache serve an empty 304 (no body) to clients without
// If-None-Match, so the home page wouldn't open. Same fix as
// product/[id]/page.tsx. Product data is still cached via unstable_cache
// (tag 'products-list', see lib/products.ts), so admin edits keep working.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const [products, addons, activeCategories] = await Promise.all([
    getActiveProducts(),
    listCartAddons(),
    getActiveCategories(),
  ]);

  // Seasonal hero block: the date is taken here, per request, on the server
  // (Warsaw clock inside getCurrentFeature) — not in the cached product query
  // and not in the client — so the block switches at midnight in Poland.
  // Only the fields the block draws go to the client component.
  const resolved = resolveFeature(getCurrentFeature(new Date()), products);
  const feature: HeroFeature | null = resolved && {
    id: resolved.feature.id,
    eyebrow: resolved.feature.eyebrow,
    title: resolved.feature.title,
    text: resolved.feature.text,
    cta: resolved.feature.cta,
    bg: resolved.feature.bg,
    animation: resolved.feature.animation,
    imageGravity: resolved.feature.imageGravity,
    href: resolved.href,
    product: {
      id: resolved.product.id,
      name: resolved.product.name,
      category: resolved.product.category,
      price: resolved.product.price,
      image: resolved.product.image,
    },
  };

  return (
    <>
      {/* Local business data for search (lib/business.ts). */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd()) }}
      />
      <AnnounceBanner />
      <Header />

      <main style={{ position: "relative", zIndex: 1 }}>
        <Hero feature={feature} />
        {/* Every active product (the tabs, «Pokaż więcej» and the counters
            work on the whole list in the browser), but only the card fields. */}
        <ProductsSection products={products.map(toCardProduct)} />
        <HowItWorks />
        <Reviews />
        <FAQ />
      </main>

      <Footer categories={activeCategories} />
      <CheckoutFlow addons={addons} />
      <ScrollToTop />
    </>
  );
}
