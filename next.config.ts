import type { NextConfig } from 'next'
import { SITE } from './lib/config/site'

const nextConfig: NextConfig = {
  // Cache Components: pages are prerendered into a static shell, data is
  // uncached unless it is wrapped in `use cache`. This also enables Partial
  // Prerendering (PPR). See node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md
  cacheComponents: true,
  // Partial Prefetching: a <Link> prefetches one shared App Shell per route.
  // See node_modules/next/dist/docs/01-app/02-guides/adopting-partial-prefetching.md
  partialPrefetching: true,
  // Not `experimental.inlineCss`: it removes PageSpeed's "render-blocking"
  // warning, but Next puts the CSS in the HTML twice (style tag and page data),
  // so the home page grew from 30 to 67 KB gzip and first paint got slower
  // in Lighthouse (1.54 s → 1.68 s, November 2026).
  images: {
    formats: ['image/avif', 'image/webp'],
    // 75 is the default; the wide banner photos use 60 (see PhotoFrame).
    qualities: [60, 75],
  },
  async redirects() {
    return [
      // Pages of the old WordPress site, so their links and rankings move to the
      // new page instead of the noindex fallback (app/[slug]). Add more from
      // Search Console (Pages report) when you find them.
      { source: '/goedkope-schiphol-taxi', destination: '/taxi-schiphol', permanent: true },
      // The price calculator is hidden (SITE.features.priceCalculator): send
      // anyone with an old link or bookmark to the home page.
      ...(SITE.features.priceCalculator ? [] : [{ source: '/bereken', destination: '/', permanent: false }]),
    ]
  },
}

export default nextConfig
