import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "./db";
import type { Category, ContentItem } from "@/data/products";

// Server-only data access — the public frontend now reads products from
// Postgres (via Prisma) instead of the hardcoded data/products.ts array.
// description/contents/includes come straight from the DB already "frozen"
// by the migration script, so no defaults system needs to run here.
export type ColorVariant = { colorName: string; imageUrl: string };

export type ProductWithDetails = {
  id: number;
  name: string;
  category: Category;
  price: number;
  image: string;
  description: string;
  contents: ContentItem[];
  includes: string[];
  hasColorVariants: boolean;
  colorVariants: ColorVariant[];
  // Descriptive name from the admin («Tytuł SEO»), null when not filled in.
  // Only for search-facing text (alts, title, JSON-LD); never stored in the
  // cart — the visible name, the cart, the order and analytics use `name`.
  seoTitle: string | null;
};

// What a catalog card reads (ProductCard), and with it the cart line, the order
// and the add_to_cart / AddToCart events (seoTitle only for the photo alt). The
// home page sends only this to the browser — not
// description/contents/includes/colorVariants of every product.
export type CardProduct = Pick<ProductWithDetails, "id" | "name" | "category" | "price" | "image" | "seoTitle">;

export function toCardProduct(p: ProductWithDetails): CardProduct {
  return { id: p.id, name: p.name, category: p.category, price: p.price, image: p.image, seoTitle: p.seoTitle };
}

function toProduct(row: {
  id: number;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description: string;
  hasColorVariants: boolean;
  contents: { name: string; detail: string; qty: number }[];
  includes: { text: string }[];
  colorVariants: { colorName: string; imageUrl: string }[];
  seoTitle?: string | null;
}): ProductWithDetails {
  return {
    id: row.id,
    name: row.name,
    category: row.category as Category,
    price: row.price,
    image: row.imageUrl,
    description: row.description,
    contents: row.contents.map((c) => ({ name: c.name, detail: c.detail, qty: c.qty })),
    includes: row.includes.map((i) => i.text),
    hasColorVariants: row.hasColorVariants,
    colorVariants: row.colorVariants.map((v) => ({ colorName: v.colorName, imageUrl: v.imageUrl })),
    // `?.`: cache entries from before the seo_title column lack it.
    seoTitle: row.seoTitle?.trim() || null,
  };
}

// Same order as the original data/products.ts array (grouped by category in
// file order), preserved via the `sortOrder` column set during migration.
//
// Wrapped in unstable_cache (tagged 'products-list'), same reasoning as
// getActiveProductById below: the admin API needs to invalidate this via
// revalidateTag, not revalidatePath('/') — mixing revalidatePath and
// revalidateTag in one request turned out to make Netlify's adapter drop the
// revalidatePath signal (confirmed by diagnosis: worked locally, not on
// Netlify), so revalidateProduct() now uses tags exclusively for both.
//
// Query and tag shared by the catalog and the sitemap. Next puts the callback's
// minified code into the cache key, so each can keep its own entry; the tag
// clears both. On a cache hit the rows come back from JSON, so their dates are
// strings despite the Date type.
function getActiveProductRows() {
  return unstable_cache(
    async () =>
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          contents: { orderBy: { sortOrder: "asc" } },
          includes: { orderBy: { sortOrder: "asc" } },
          colorVariants: { orderBy: { sortOrder: "asc" } },
        },
      }),
    ["products-list"],
    { tags: ["products-list"], revalidate: 3600 }
  )();
}

export const getActiveProducts = cache(async (): Promise<ProductWithDetails[]> => {
  const rows = await getActiveProductRows();
  return rows.map(toProduct);
});

// Categories with at least one active product, for the category switcher
// (and later the footer and sitemap). Same tag as the catalog, so saving a
// product in the admin updates it too. Its own small cache entry (DISTINCT,
// a few strings) rather than the full catalog, for pages that don't load the
// products anyway. null when neither the cache nor the database answers: the
// caller then shows every category, as before.
export const getActiveCategories = cache(async (): Promise<Category[] | null> => {
  try {
    const rows = await unstable_cache(
      async () =>
        prisma.product.findMany({
          where: { isActive: true },
          distinct: ["category"],
          select: { category: true },
        }),
      ["active-categories"],
      { tags: ["products-list"], revalidate: 3600 }
    )();
    return rows.map((r) => r.category as Category);
  } catch (err) {
    console.error("getActiveCategories: unavailable, showing all categories", err);
    return null;
  }
});

// Route param -> product id, or null when it isn't a positive integer that
// fits Postgres' 32-bit Int (e.g. "abc", "0", "-1", "99999999999"). Without
// this, such values reached Prisma and the render threw.
// Number() parsing is kept, so "090" and "9e1" still resolve to 90.
const MAX_INT4 = 2147483647;
export function parseProductId(param: string): number | null {
  const id = Number(param);
  return Number.isInteger(id) && id > 0 && id <= MAX_INT4 ? id : null;
}

// Wrapped in unstable_cache (tagged `product-${id}`) because the data comes
// from Prisma, not fetch() — fetch's own cache tags don't apply here. This is
// what lets the admin API invalidate a single product's page on Netlify via
// revalidateTag instead of revalidatePath, which — per diagnosis — doesn't
// reliably purge Netlify's Durable cache for statically-generated dynamic
// routes. `revalidate: 3600` mirrors the page's own time-based fallback, so
// that fallback still refreshes actual data instead of re-rendering the same
// stale cache entry every hour.
// The product page's data (seoTitle is part of ProductWithDetails now; the
// page strips it before the cart, see ProductPageClient).
export type ProductPageData = ProductWithDetails & { seoTitle: string | null };

export const getActiveProductById = cache(
  async (id: number): Promise<ProductPageData | null> => {
    const row = await unstable_cache(
      async () =>
        prisma.product.findFirst({
          where: { id, isActive: true },
          include: {
            contents: { orderBy: { sortOrder: "asc" } },
            includes: { orderBy: { sortOrder: "asc" } },
            colorVariants: { orderBy: { sortOrder: "asc" } },
          },
        }),
      [`product-${id}`],
      { tags: [`product-${id}`], revalidate: 3600 }
    )();
    // `?? null`: entries cached before the seo_title column existed lack it.
    return row ? { ...toProduct(row), seoTitle: row.seoTitle?.trim() || null } : null;
  }
);

// For generateStaticParams only — a plain, uncached query. Calling the
// unstable_cache-wrapped getActiveProducts() from generateStaticParams (a
// separate build-time phase from normal page rendering) is what caused
// `next build` to fail with ECONNRESET on the home page and sitemap: both
// call the SAME cache entry from the regular render phase, and that seems to
// race with generateStaticParams's own use of it. generateStaticParams runs
// once at build time anyway, so it never needed caching in the first place.
export async function getActiveProductIds(): Promise<number[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

// For app/sitemap.ts: id + real last-change time, in catalogue order.
// ProductWithDetails has no updatedAt (it is passed to client components),
// so this uses the same cached query directly instead of getActiveProducts.
export async function getActiveProductSitemapEntries(): Promise<{ id: number; updatedAt: Date }[]> {
  const rows = await getActiveProductRows();
  return rows.map((row) => ({ id: row.id, updatedAt: new Date(row.updatedAt) }));
}
