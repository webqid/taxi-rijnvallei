import type { MetadataRoute } from 'next'
import { LOCATIONS } from '@/lib/config/locations'
import { SITE } from '@/lib/config/site'

/**
 * Date of the last content change per page. Update the date of a page when its
 * content changes: Google only trusts `lastmod` when it is accurate, and
 * ignores `priority` and `changefreq`, so those are left out.
 */
const LAST_MODIFIED = {
  home: '2026-11-08',
  airport: '2026-11-08',
  locations: '2026-11-08',
  area: '2026-11-08',
  rates: '2026-11-08',
  business: '2026-11-08',
  legal: '2026-11-08',
  about: '2026-12-07',
} as const

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, lastModified: string): MetadataRoute.Sitemap[number] => ({
    url: path === '/' ? SITE.url : `${SITE.url}${path}`,
    lastModified,
  })

  return [
    page('/', LAST_MODIFIED.home),
    page('/taxi-schiphol', LAST_MODIFIED.airport),
    ...LOCATIONS.map((location) => page(`/${location.slug}`, LAST_MODIFIED.locations)),
    page('/werkgebied', LAST_MODIFIED.area),
    page('/tarieven', LAST_MODIFIED.rates),
    page('/zakelijk-vervoer', LAST_MODIFIED.business),
    page('/over-ons', LAST_MODIFIED.about),
    page('/privacybeleid', LAST_MODIFIED.legal),
    page('/algemene-voorwaarden', LAST_MODIFIED.legal),
    ...(SITE.features.priceCalculator ? [page('/bereken', LAST_MODIFIED.rates)] : []),
  ]
}
