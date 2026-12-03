import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getActiveCategories, getActiveProductById, parseProductId } from '@/lib/products'
import { listActiveAddons } from '@/lib/addons'
import ProductPageClient from '@/components/ProductPageClient'

// No ISR/Full Route Cache for this route — that layer is what kept serving
// stale/empty (304, no body) responses from Netlify's Durable cache. The
// underlying data (getActiveProductById/listActiveAddons) is still cached
// via unstable_cache (Data Cache, a separate layer) — see lib/products.ts /
// lib/addons.ts, both untouched by this change.
export const dynamic = 'force-dynamic'

export default async function ProductPage({ params }: { params: { id: string } }) {
  const id = parseProductId(params.id)
  if (id === null) notFound()

  const [product, addons, activeCategories] = await Promise.all([
    getActiveProductById(id),
    listActiveAddons(),
    getActiveCategories(),
  ])

  if (!product) {
    notFound()
    // No longer reached: missing products now render app/not-found.tsx with a 404.
    return (
      <div style={{ padding: '140px 24px', textAlign: 'center' }}>
        <h2 style={{ marginBottom: 16 }}>Produkt nie znaleziony</h2>
        <Link href="/" style={{ color: 'var(--accent)', fontWeight: 600 }}>
          ← Wróć do strony głównej
        </Link>
      </div>
    )
  }

  return <ProductPageClient product={product} addons={addons} activeCategories={activeCategories} />
}
