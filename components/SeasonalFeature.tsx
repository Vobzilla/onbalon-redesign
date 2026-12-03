import Link from 'next/link'
import type { FeatureAnimation } from '@/lib/seasonal'

// The seasonal block in the right column of the home hero (desktop). Which
// record and product it shows is decided on the server in app/(site)/page.tsx
// (lib/seasonal.ts, Warsaw clock); this only draws the ready object.

export type HeroFeature = {
  id: string
  eyebrow: string
  title: string
  text: string
  cta: string
  bg: string
  animation: FeatureAnimation
  href: string
  product: { id: number; name: string; category: string; price: number; image: string }
}

// The photo box is 440×260 at full size (smaller on narrower screens, same
// ratio). Cloudinary crops to exactly that ratio (c_fill, g_auto picks the
// subject); widths cover 1× and 2× screens.
const PHOTO_W = 440
const PHOTO_H = 260
const PHOTO_WIDTHS = [320, 440, 660, 880]
// Right column width: (viewport − 144 px padding/gap) × 0.85/2.15 below the
// 1280 px container, capped at 440 px.
const PHOTO_SIZES = '(max-width: 1260px) calc((100vw - 144px) * 0.4), 440px'

// 1×1 transparent GIF: what <picture> shows where the block is hidden
// (≤900px, globals.css), so phones don't download the photo at all.
const BLANK_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function photoUrl(src: string, width: number): string {
  if (!src.includes('res.cloudinary.com') || !src.includes('/upload/')) return src
  const height = Math.round((width * PHOTO_H) / PHOTO_W)
  return src.replace('/upload/', `/upload/f_webp,q_auto:good,c_fill,g_auto,w_${width},h_${height}/`)
}

export default function SeasonalFeature({ feature }: { feature: HeroFeature }) {
  const { product } = feature
  const srcSet = PHOTO_WIDTHS.map((w) => `${photoUrl(product.image, w)} ${w}w`).join(', ')
  // React 18 doesn't know the camelCase fetchPriority prop; lowercase passes
  // straight through as the HTML attribute.
  const highPriority = { fetchpriority: 'high' } as Record<string, string>

  return (
    <article className="seasonal-card" style={{ background: feature.bg }}>
      <Link href={`/product/${product.id}`} className="seasonal-photo">
        <picture>
          <source media="(max-width: 900px)" srcSet={BLANK_PIXEL} />
          <img
            className="seasonal-img"
            src={photoUrl(product.image, PHOTO_W)}
            srcSet={srcSet}
            sizes={PHOTO_SIZES}
            width={PHOTO_W}
            height={PHOTO_H}
            alt={product.name}
            loading="eager"
            {...highPriority}
          />
        </picture>
        <span className="seasonal-eyebrow">{feature.eyebrow}</span>
        <span className="seasonal-product">
          <span className="seasonal-product-name">{product.name}</span>
          <span className="seasonal-product-price">
            {product.category === 'Dekoracje balonowe' && 'od '}
            {product.price} zł
          </span>
        </span>
      </Link>
      <div className="seasonal-body">
        <h2 className="seasonal-title">{feature.title}</h2>
        <p className="seasonal-text">{feature.text}</p>
        <Link href={feature.href} className="seasonal-cta">
          {feature.cta}
        </Link>
      </div>
    </article>
  )
}
