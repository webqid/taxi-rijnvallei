import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { cacheLife } from 'next/cache'
import { ImageResponse } from 'next/og'
import { SteeringWheelIcon } from '@/components/steering-wheel'
import { AIRPORT_WAITING, getFareRegion } from '@/lib/config/airport-fares'
import { getLocation, type LocationPage } from '@/lib/config/locations'
import { formatRoutePrice, getRoute } from '@/lib/config/route-examples'
import { SITE } from '@/lib/config/site'

/**
 * Share images (Open Graph) for the local pages: the place name, its price and
 * a photo when we have a JPEG of it. They are generated once at build time and
 * shown when a page is shared on WhatsApp, Facebook or LinkedIn and as the
 * preview in some search results. Satori cannot read AVIF or WebP, so the
 * photos here are the JPEGs from /public.
 */

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

/** JPEG photo per page (file in /public), where one exists. */
const OG_PHOTOS: Record<string, string> = {
  'taxi-ede': 'ede.jpg',
  'taxi-wageningen': 'wageningen-wur-campus.jpg',
  'taxi-schiphol': 'amsterdam-schiphol.jpg',
}

// Cached, so reading the file happens at build time and the image is prerendered
// instead of generated on every request.
async function photoDataUrl(slug: string): Promise<string | undefined> {
  'use cache'
  cacheLife('max')
  const file = OG_PHOTOS[slug]
  if (!file) return undefined
  const bytes = await readFile(path.join(process.cwd(), 'public', file))
  return `data:image/jpeg;base64,${bytes.toString('base64')}`
}

async function renderOgImage({ slug, title, subtitle }: { slug: string; title: string; subtitle: string }) {
  const photo = await photoDataUrl(slug)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          position: 'relative',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        }}
      >
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- Satori image, not a page image
          <img
            src={photo}
            alt=""
            width={1200}
            height={630}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
        {photo && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'linear-gradient(180deg, rgba(10,12,28,0.55) 0%, rgba(10,12,28,0.86) 100%)',
            }}
          />
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', position: 'relative' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '72px',
              height: '72px',
              borderRadius: '36px',
              background: '#fbbf24',
            }}
          >
            <SteeringWheelIcon width="46" height="46" stroke="#171717" strokeWidth={2.25} />
          </div>
          <span style={{ fontSize: '36px', fontWeight: 700, color: '#ffffff' }}>{SITE.name}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <span style={{ fontSize: '96px', fontWeight: 800, color: '#ffffff', lineHeight: 1.05 }}>{title}</span>
          <span style={{ fontSize: '38px', color: '#e2e8f0', marginTop: '18px' }}>{subtitle}</span>
        </div>

        <div style={{ display: 'flex', position: 'relative' }}>
          <div
            style={{
              display: 'flex',
              background: '#f59e0b',
              padding: '14px 36px',
              borderRadius: '12px',
              fontSize: '30px',
              fontWeight: 700,
              color: '#1a1a2e',
            }}
          >
            Bel {SITE.phone.display} · 24/7
          </div>
        </div>
      </div>
    ),
    ogSize,
  )
}

function subtitleFor(location: LocationPage) {
  const schiphol = location.fareRegionId ? getFareRegion(location.fareRegionId).fares.schiphol : undefined
  if (schiphol) return `Vaste prijs naar Schiphol: €${schiphol.dropOff}`
  const route = location.routes[0] ? getRoute(location.routes[0]) : undefined
  return route ? `${route.from} naar ${route.to}: ${formatRoutePrice(route)}` : 'Dag en nacht bereikbaar'
}

export function locationOgImage(slug: LocationPage['slug']) {
  const location = getLocation(slug)
  return renderOgImage({ slug, title: `Taxi ${location.name}`, subtitle: subtitleFor(location) })
}

export function schipholOgImage() {
  const schiphol = getFareRegion('rijnvallei').fares.schiphol!
  return renderOgImage({
    slug: 'taxi-schiphol',
    title: 'Taxi naar Schiphol',
    subtitle: `Vaste prijs €${schiphol.dropOff} · ${AIRPORT_WAITING.freeMinutes} min gratis wachttijd`,
  })
}
