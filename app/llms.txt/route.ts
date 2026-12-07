import { AIRPORT_WAITING, getFareRegion } from '@/lib/config/airport-fares'
import { LOCATIONS } from '@/lib/config/locations'
import { languageNames } from '@/lib/config/languages'
import { formatRoutePrice, FIXED_PRICE_ROUTES, getRoute } from '@/lib/config/route-examples'
import { SITE } from '@/lib/config/site'

/**
 * /llms.txt: a short plain-text summary of the business for AI assistants and
 * other crawlers (https://llmstxt.org). Built from the same data as the pages,
 * so prices cannot get out of date.
 */
export function GET() {
  const schiphol = getFareRegion('rijnvallei').fares.schiphol!
  const [ede, wageningen] = SITE.addresses
  const address = (a: (typeof SITE.addresses)[number]) => `${a.streetAddress}, ${a.postalCode} ${a.addressLocality}`

  const lines = [
    `# ${SITE.name}`,
    '',
    `> Taxibedrijf in Ede en Wageningen, dag en nacht bereikbaar. Vaste prijzen naar Schiphol en andere luchthavens, vaste prijzen voor veelgereden ritten in de regio, en zakelijk vervoer op rekening.`,
    '',
    '## Contact',
    `- Telefoon: ${SITE.phone.display}`,
    `- WhatsApp / mobiel: ${SITE.mobile.display}`,
    `- E-mail: ${SITE.email}`,
    `- Adressen: ${address(ede)}; ${address(wageningen)}`,
    `- KvK: ${SITE.kvk}`,
    '- Bereikbaar: 24 uur per dag, 7 dagen per week',
    `- Talen: ${languageNames()}`,
    '',
    '## Belangrijkste pagina\'s',
    `- [Taxi Schiphol](${SITE.url}/taxi-schiphol): vaste prijs vanuit Ede, Wageningen, Bennekom en Veenendaal: €${schiphol.dropOff} wegbrengen, €${schiphol.pickUp} ophalen, ${AIRPORT_WAITING.freeMinutes} minuten gratis wachttijd bij ophalen`,
    `- [Tarieven](${SITE.url}/tarieven): alle vaste prijzen voor veelgereden ritten`,
    `- [Zakelijk vervoer](${SITE.url}/zakelijk-vervoer): rijden op rekening voor bedrijven en instellingen`,
    `- [Werkgebied](${SITE.url}/werkgebied): overzicht van alle plaatsen`,
    `- [Over ons](${SITE.url}/over-ons): ons wagenpark (Tesla Model Y, BMW 3 Serie Touring, Volvo V70) en de talen die wij spreken`,
    ...LOCATIONS.map((location) => `- [Taxi ${location.name}](${SITE.url}/${location.slug})`),
    '',
    '## Vaste prijzen (per taxi, enkele rit)',
    ...FIXED_PRICE_ROUTES.map((id) => {
      const route = getRoute(id)
      return `- ${route.from} → ${route.to}: ${formatRoutePrice(route)}`
    }),
    '',
    '## Betalen',
    '- Pin, contant, creditcard of op factuur',
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
