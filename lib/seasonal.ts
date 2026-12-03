// Seasonal block in the home page hero (replaces the «Bestseller sezonu»
// cards): one record per season plus a default for the rest of the year.
// Which record applies is decided on the server, per request, on the Warsaw
// clock (the home page is force-dynamic, nothing caches its HTML), so the
// block switches by itself at midnight in Poland.
//
// Relative imports (like lib/orderTime.ts) so this file also runs outside
// Next, e.g. under ts-node.

import type { Category } from '../data/products'
import type { ProductWithDetails } from './products'
import { categoryPagePath } from './categories'
import { ORDER_TIME_ZONE } from './orderTime'

export type FeatureAnimation = 'snow+deer' | 'hearts' | 'none'

// Which part of the photo the desktop crop (440×300, wider than most product
// photos) keeps: Cloudinary gravity. 'auto' (g_auto, the subject) when not set.
// The phone square keeps g_auto.
export type ImageGravity = 'auto' | 'north' | 'center' | 'south'

export type SeasonalFeature = {
  id: string
  // null only for the default record, which isn't tied to a category.
  category: Category | null
  // Where the button leads; null → the chosen product's own page.
  pagePath: string | null
  // Inclusive 'MM-DD' dates on the Warsaw clock; null for the default.
  // from > to means the season runs over New Year (e.g. '12-20'…'01-06').
  from: string | null
  to: string | null
  eyebrow: string
  title: string
  text: string
  cta: string
  bg: string
  animation: FeatureAnimation
  productId: number
  imageGravity?: ImageGravity
}

export const SEASONS: SeasonalFeature[] = [
  {
    id: 'swieta',
    category: 'Święta i Sylwester',
    pagePath: categoryPagePath('Święta i Sylwester'),
    from: '12-01',
    to: '12-31',
    eyebrow: 'ŚWIĘTA I SYLWESTER',
    title: 'Trochę więcej blasku na Święta',
    text: 'Zestawy z helem do domu, na imprezę albo w prezencie. Zamów wcześniej — dowieziemy w wybranym oknie czasowym.',
    cta: 'Zestawy świąteczne →',
    bg: '#0f3d2b',
    animation: 'snow+deer',
    productId: 205,
  },
  {
    id: 'walentynki',
    category: 'Walentynki',
    pagePath: categoryPagePath('Walentynki'),
    from: '01-01',
    to: '02-14',
    eyebrow: 'WALENTYNKI · 14.02',
    title: '„Kocham Cię” w wersji z helem',
    text: '14 lutego to nasz najbardziej pracowity dzień. Zamów wcześniej — dowieziemy w wybranym oknie czasowym.',
    cta: 'Zestawy na Walentynki →',
    bg: '#7f1d1d',
    animation: 'hearts',
    productId: 203,
  },
]

// Outside every season. Product chosen by hand (orders aren't stored in the
// DB, so there is nothing to count popularity from); the button opens the
// product itself, not a category.
export const DEFAULT_FEATURE: SeasonalFeature = {
  id: 'default',
  category: null,
  pagePath: null,
  from: null,
  to: null,
  eyebrow: 'BESTSELLER',
  title: 'Zestaw, który wybieracie najczęściej',
  text: 'Gotowy zestaw z helem — zamówisz online, a my dowieziemy go pod drzwi w Szczecinie.',
  cta: 'Zobacz zestaw →',
  bg: '#430550',
  animation: 'none',
  productId: 46,
  // A tall photo: g_auto kept the middle and cut the top of the «30».
  imageGravity: 'north',
}

const warsawMonthDayFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: ORDER_TIME_ZONE,
  month: '2-digit',
  day: '2-digit',
})

// 'MM-DD' of the given instant on the Warsaw clock.
export function warsawMonthDay(now: Date): string {
  let month = ''
  let day = ''
  for (const { type, value } of warsawMonthDayFormat.formatToParts(now)) {
    if (type === 'month') month = value
    if (type === 'day') day = value
  }
  return `${month}-${day}`
}

function inSeason(monthDay: string, from: string, to: string): boolean {
  return from <= to
    ? monthDay >= from && monthDay <= to
    : monthDay >= from || monthDay <= to
}

// The record for this moment: the first season whose dates include today's
// Warsaw date, otherwise the default. An invalid date gives the default.
export function getCurrentFeature(now: Date = new Date()): SeasonalFeature {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) return DEFAULT_FEATURE
  const monthDay = warsawMonthDay(now)
  return (
    SEASONS.find((s) => s.from !== null && s.to !== null && inSeason(monthDay, s.from, s.to)) ??
    DEFAULT_FEATURE
  )
}

export type ResolvedFeature = {
  feature: SeasonalFeature
  product: ProductWithDetails
  href: string
}

function pickProduct(
  feature: SeasonalFeature,
  products: ProductWithDetails[]
): ProductWithDetails | undefined {
  return (
    products.find((p) => p.id === feature.productId) ??
    // `products` comes from getActiveProducts(), already in sortOrder.
    (feature.category ? products.find((p) => p.category === feature.category) : undefined)
  )
}

function withHref(feature: SeasonalFeature, product: ProductWithDetails): ResolvedFeature {
  return { feature, product, href: feature.pagePath ?? `/product/${product.id}` }
}

// Matches a record to an active product, never throws:
// its productId → the first active product of its category → the default
// record → the first active product at all (with the default texts) →
// null, and the block is not rendered.
export function resolveFeature(
  feature: SeasonalFeature,
  products: ProductWithDetails[]
): ResolvedFeature | null {
  const active = Array.isArray(products) ? products : []

  const own = pickProduct(feature, active)
  if (own) return withHref(feature, own)

  if (feature !== DEFAULT_FEATURE) {
    const fallback = pickProduct(DEFAULT_FEATURE, active)
    if (fallback) return withHref(DEFAULT_FEATURE, fallback)
  }

  const first = active[0]
  return first ? withHref(DEFAULT_FEATURE, first) : null
}
