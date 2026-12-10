// The shop's local data (NAP, hours, profiles). One source for the visible
// footer block (components/Footer.tsx) and the Store JSON-LD on the home page
// (app/(site)/page.tsx), so the two can't drift apart.

const SITE_URL = 'https://onbalon.pl/'

export const BUSINESS = {
  name: 'On.balon',
  url: SITE_URL,
  phoneDisplay: '+48 732 977 561',
  phoneE164: '+48732977561',
  address: {
    street: 'Księdza Hugona Kołłątaja 14/u2',
    postalCode: '71-525',
    city: 'Szczecin',
    countryCode: 'PL',
    countryName: 'Polska',
  },
  // Place pin of the Google Maps profile (maps.app.goo.gl link below, the
  // !3d/!4d coordinates of the place it resolves to).
  geo: { latitude: 53.4481383, longitude: 14.5502372 },
  // Days not listed are closed (Sunday).
  hours: [
    { label: 'Pon–pt', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '11:00', closes: '18:00' },
    { label: 'Sob', days: ['Saturday'], opens: '09:00', closes: '17:00' },
  ],
  closedLabel: 'Niedz: nieczynne',
  googleMaps: 'https://maps.app.goo.gl/cbjatffpocY9LYQPA',
  instagram: 'https://instagram.com/on.balon',
  facebook: 'https://facebook.com/onbalon',
  deliveryRadiusKm: 15,
  deliveryPlaces: ['Szczecin', 'Police', 'Mierzyn', 'Dobra', 'Gryfino'],
  image: `${SITE_URL}logo.png`,
} as const

// '09:00' → '9:00' for the visible text.
const shortTime = (t: string) => t.replace(/^0/, '')

export const HOURS_TEXT: string[] = [
  ...BUSINESS.hours.map(h => `${h.label} ${shortTime(h.opens)}–${shortTime(h.closes)}`),
  BUSINESS.closedLabel,
]

// schema.org Store for the home page. No AggregateRating.
export function storeJsonLd() {
  const b = BUSINESS
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': `${b.url}#store`,
    name: b.name,
    url: b.url,
    image: b.image,
    logo: b.image,
    telephone: b.phoneE164,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.address.street,
      postalCode: b.address.postalCode,
      addressLocality: b.address.city,
      addressCountry: b.address.countryCode,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: b.geo.latitude,
      longitude: b.geo.longitude,
    },
    openingHoursSpecification: b.hours.map(h => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    areaServed: [
      {
        '@type': 'GeoCircle',
        geoMidpoint: { '@type': 'GeoCoordinates', latitude: b.geo.latitude, longitude: b.geo.longitude },
        geoRadius: b.deliveryRadiusKm * 1000,
      },
      ...b.deliveryPlaces.map(name => ({ '@type': 'Place', name })),
    ],
    sameAs: [b.instagram, b.facebook, b.googleMaps],
  }
}
