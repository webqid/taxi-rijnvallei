import type { Metadata } from 'next'
import { SITE } from '@/lib/config/site'

interface PageMetadataOptions {
  /** Page title. The root layout appends " | Taxi Rijnvallei" unless `absoluteTitle` is set. */
  title: string
  description: string
  /** Path of the page, used for the canonical URL ("/taxi-ede"). */
  path: string
  absoluteTitle?: boolean
  noIndex?: boolean
  /**
   * The page has its own opengraph-image file (the local pages,
   * /taxi-schiphol). The site image is then left out: Next.js uses a page's
   * image file only when its `openGraph` sets no `images`.
   */
  ownShareImage?: boolean
}

/**
 * The site's share image (app/opengraph-image.tsx, 1200 × 630).
 *
 * Because every page sets its own `openGraph`, the image of the root layout is
 * replaced as well, so it is added back here. Twitter is left without images on
 * purpose: Next.js then copies them from `openGraph`, a page's own image file
 * included.
 */
const DEFAULT_SHARE_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: `${SITE.name} - Taxiservice Ede, Wageningen en omgeving`,
}

/**
 * Metadata for a page, with its own canonical URL.
 *
 * Next.js merges metadata shallowly, so a page that sets `openGraph` replaces
 * the whole `openGraph` object of the root layout. This helper always returns
 * the complete objects.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noIndex = false,
  ownShareImage = false,
}: PageMetadataOptions): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE.name}`

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'nl_NL',
      siteName: SITE.name,
      url: path,
      title: fullTitle,
      description,
      ...(!ownShareImage && { images: [DEFAULT_SHARE_IMAGE] }),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
    },
    ...(noIndex && { robots: { index: false, follow: true } }),
  }
}
