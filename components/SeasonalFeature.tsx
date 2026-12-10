import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { FeatureAnimation, ImageGravity } from '@/lib/seasonal'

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
  imageGravity?: ImageGravity
  href: string
  product: { id: number; name: string; category: string; price: number; image: string }
}

// Desktop (>900px): the photo box is 440×300 at full size (smaller on
// narrower screens, same ratio); 1× and 2×. Phones and tablets (≤900px, the
// block sits under the hero stats, full column width): square, up to 828px.
// Cloudinary crops to exactly that ratio (c_fill, g_auto picks the subject).
const DESKTOP = {
  w: 440,
  h: 300,
  widths: [440, 880],
  // Right column: (viewport − 144 px padding/gap) × 0.85/2.15 below the
  // 1280 px container, capped at 440 px.
  sizes: '(max-width: 1260px) calc((100vw - 144px) * 0.4), 440px',
}
const MOBILE = {
  w: 1,
  h: 1,
  widths: [360, 480, 640, 828],
  // Hero side padding is 24px each side at every width ≤900px (the ≤900px
  // rule in globals.css overrides the 20px of the ≤860px one); from 601px
  // the card is capped at 460px.
  sizes: '(max-width: 600px) calc(100vw - 48px), 460px',
}
const MOBILE_MEDIA = '(max-width: 900px)'

// gravity: which part of the photo the crop keeps (see ImageGravity).
// f_auto (AVIF where the browser takes it): this crop string is not one the
// eager warm-up generates (lib/cloudinaryEager.ts), so unlike the card loader
// it gains nothing from pinning f_webp.
function photoUrl(src: string, width: number, ratio: { w: number; h: number }, gravity: ImageGravity = 'auto'): string {
  if (!src.includes('res.cloudinary.com') || !src.includes('/upload/')) return src
  const height = Math.round((width * ratio.h) / ratio.w)
  return src.replace('/upload/', `/upload/f_auto,q_auto:good,c_fill,g_${gravity},w_${width},h_${height}/`)
}

function srcSetFor(src: string, box: typeof DESKTOP, gravity?: ImageGravity): string {
  return box.widths.map((w) => `${photoUrl(src, w, box, gravity)} ${w}w`).join(', ')
}

// Snow over the whole card: one span per flake, so each falls with its own
// speed, delay and drift (globals.css, .seasonal-flake). x — % of the card
// width; the first 9 are spread evenly and are the ones left on ≤900px, the
// last 5 fill the gaps on desktop. Fixed values: same markup on server and
// client.
const FLAKES: { x: number; s: number; o: number; d: number; delay: number; dx: number }[] = [
  { x: 5, s: 5, o: 0.85, d: 10, delay: -1, dx: 18 },
  { x: 16, s: 3, o: 0.75, d: 12, delay: -7, dx: -22 },
  { x: 27, s: 6, o: 0.9, d: 9, delay: -4, dx: 20 },
  { x: 38, s: 4, o: 0.7, d: 13, delay: -10, dx: -16 },
  { x: 49, s: 7, o: 0.8, d: 11, delay: -2, dx: 24 },
  { x: 60, s: 3, o: 0.9, d: 8, delay: -5, dx: -20 },
  { x: 71, s: 5, o: 0.75, d: 12, delay: -9, dx: 16 },
  { x: 82, s: 4, o: 0.85, d: 10, delay: -6, dx: -24 },
  { x: 93, s: 6, o: 0.7, d: 9, delay: -3, dx: -18 },
  { x: 10.5, s: 4, o: 0.8, d: 11, delay: -8, dx: 22 },
  { x: 21.5, s: 5, o: 0.7, d: 13, delay: -12, dx: -18 },
  { x: 43.5, s: 3, o: 0.85, d: 9, delay: -6.5, dx: 16 },
  { x: 65.5, s: 6, o: 0.75, d: 10, delay: -0.5, dx: -22 },
  { x: 87.5, s: 3, o: 0.9, d: 12, delay: -4.5, dx: 20 },
]

// Decoration only: hidden from screen readers, never takes clicks
// (pointer-events: none), only transform is animated. CSS hides both layers
// with prefers-reduced-motion.
function SnowAndDeer() {
  return (
    <>
      <div className="seasonal-snow" aria-hidden="true">
        {FLAKES.map((f, i) => (
          <span
            key={i}
            className="seasonal-flake"
            style={
              {
                left: `${f.x}%`,
                '--s': `${f.s}px`,
                '--o': f.o,
                '--dx': `${f.dx}px`,
                animationDuration: `${f.d}s`,
                animationDelay: `${f.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="seasonal-deer" aria-hidden="true">
        <div className="seasonal-deer-x">
          <div className="seasonal-deer-y">
            <div className="seasonal-deer-tilt">
              <div className="seasonal-deer-hop">
                <svg
                  width="72"
                  height="48"
                  viewBox="0 0 120 80"
                  fill="#f0c878"
                  stroke="#f0c878"
                  strokeWidth="0"
                  focusable="false"
                >
                  <ellipse cx="50" cy="42" rx="28" ry="13" />
                  <path d="M68 34 L80 17 L92 15 L99 21 L90 26 L80 40 Z" />
                  <path
                    d="M86 17 L82 4 M84 10 L77 7 M91 16 L95 3 M93 9 L99 6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M68 50 L82 70 M63 52 L57 74 M34 50 L20 68 M40 52 L46 74"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="22" cy="37" r="3.5" />
                  <circle cx="99" cy="21" r="2.6" fill="#e11d48" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// Hearts rising over the whole card ('hearts', Walentynki). Same idea as
// the snow: one span per heart with its own speed, delay and sway
// (globals.css, .seasonal-heart). d — seconds per rise (one iteration
// holds two rises). The first 7 are spread evenly and are the ones left on
// ≤900px, the last 3 fill the gaps on desktop.
const HEARTS: { x: number; s: number; c: string; d: number; delay: number; sw: 1 | -1 }[] = [
  { x: 6, s: 12, c: '#fda4af', d: 10.5, delay: -2, sw: 1 },
  { x: 20, s: 9, c: '#ffffff', d: 12, delay: -8, sw: -1 },
  { x: 35, s: 14, c: '#fb7185', d: 9.5, delay: -5, sw: 1 },
  { x: 50, s: 10, c: '#fda4af', d: 11.5, delay: -10.5, sw: -1 },
  { x: 65, s: 15, c: '#ffffff', d: 10, delay: -1, sw: -1 },
  { x: 80, s: 8, c: '#fb7185', d: 12.5, delay: -6.5, sw: 1 },
  { x: 93, s: 11, c: '#fda4af', d: 9, delay: -3.5, sw: -1 },
  { x: 13, s: 13, c: '#fb7185', d: 11, delay: -9, sw: -1 },
  { x: 43, s: 8, c: '#ffffff', d: 12, delay: -4, sw: 1 },
  { x: 72, s: 12, c: '#fda4af', d: 9.5, delay: -7.5, sw: 1 },
]

// Decoration only: hidden from screen readers, never takes clicks; CSS
// hides it with prefers-reduced-motion.
function Hearts() {
  return (
    <div className="seasonal-hearts" aria-hidden="true">
      {HEARTS.map((h, i) => (
        <span
          key={i}
          className="seasonal-heart"
          style={
            {
              left: `${h.x}%`,
              '--s': `${h.s}px`,
              '--sw': h.sw,
              animationDuration: `${h.d * 2}s`,
              animationDelay: `${h.delay}s`,
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" fill={h.c} focusable="false">
            <path d="M12 21s-7.5-4.6-9.5-9.2C1.1 8.4 3.3 5 6.8 5c2 0 3.4 1.1 5.2 3 1.8-1.9 3.2-3 5.2-3 3.5 0 5.7 3.4 4.3 6.8C19.5 16.4 12 21 12 21z" />
          </svg>
        </span>
      ))}
    </div>
  )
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
          {/* One block, two crops: the browser takes the square source on
              ≤900px and the img's 440×300 srcset above that, and loads
              only the one it picked. */}
          <source media={MOBILE_MEDIA} srcSet={srcSetFor(product.image, MOBILE)} sizes={MOBILE.sizes} />
          <img
            className="seasonal-img"
            src={photoUrl(product.image, DESKTOP.w, DESKTOP, feature.imageGravity)}
            srcSet={srcSetFor(product.image, DESKTOP, feature.imageGravity)}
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
      {feature.animation === 'snow+deer' && <SnowAndDeer />}
      {feature.animation === 'hearts' && <Hearts />}
    </article>
  )
}
