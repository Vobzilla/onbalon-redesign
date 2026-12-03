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

// Desktop (>900px): the photo box is 440×260 at full size (smaller on
// narrower screens, same ratio). Phones and tablets (≤900px, the block sits
// under the hero stats, full column width): 4:3. Cloudinary crops to exactly
// that ratio (c_fill, g_auto picks the subject); widths cover 1×–3× screens.
const DESKTOP = {
  w: 440,
  h: 260,
  widths: [320, 440, 660, 880],
  // Right column: (viewport − 144 px padding/gap) × 0.85/2.15 below the
  // 1280 px container, capped at 440 px.
  sizes: '(max-width: 1260px) calc((100vw - 144px) * 0.4), 440px',
}
const MOBILE = {
  w: 4,
  h: 3,
  widths: [360, 480, 640, 828, 1080],
  // Hero side padding is 24px each side at every width ≤900px (the ≤900px
  // rule in globals.css overrides the 20px of the ≤860px one).
  sizes: 'calc(100vw - 48px)',
}
const MOBILE_MEDIA = '(max-width: 900px)'

function photoUrl(src: string, width: number, ratio: { w: number; h: number }): string {
  if (!src.includes('res.cloudinary.com') || !src.includes('/upload/')) return src
  const height = Math.round((width * ratio.h) / ratio.w)
  return src.replace('/upload/', `/upload/f_webp,q_auto:good,c_fill,g_auto,w_${width},h_${height}/`)
}

function srcSetFor(src: string, box: typeof DESKTOP): string {
  return box.widths.map((w) => `${photoUrl(src, w, box)} ${w}w`).join(', ')
}

export default function SeasonalFeature({ feature }: { feature: HeroFeature }) {
  const { product } = feature
  // React 18 doesn't know the camelCase fetchPriority prop; lowercase passes
  // straight through as the HTML attribute.
  const highPriority = { fetchpriority: 'high' } as Record<string, string>

  return (
    <article className="seasonal-card" style={{ background: feature.bg }}>
      <Link href={`/product/${product.id}`} className="seasonal-photo">
        <picture>
          {/* One block, two crops: the browser takes the 4:3 source on
              ≤900px and the img's 440×260 srcset above that, and loads
              only the one it picked. */}
          <source media={MOBILE_MEDIA} srcSet={srcSetFor(product.image, MOBILE)} sizes={MOBILE.sizes} />
          <img
            className="seasonal-img"
            src={photoUrl(product.image, DESKTOP.w, DESKTOP)}
            srcSet={srcSetFor(product.image, DESKTOP)}
            sizes={DESKTOP.sizes}
            width={DESKTOP.w}
            height={DESKTOP.h}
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
