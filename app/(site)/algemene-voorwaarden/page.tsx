import Link from 'next/link'
import { LegalPage, LegalSection } from '@/components/legal-page'
import { AIRPORT_FARE_CONDITIONS, AIRPORT_WAITING } from '@/lib/config/airport-fares'
import { meterRatesSentence, nightSurchargeSentence } from '@/lib/config/faq-data'
import { SITE } from '@/lib/config/site'
import { formatPrice } from '@/lib/services/pricing'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Algemene voorwaarden',
  description: `De voorwaarden voor vervoer met ${SITE.name}: reserveren, vaste prijzen, taximeter, wachttijd en betalen.`,
  path: '/algemene-voorwaarden',
})

const [ede, wageningen] = SITE.addresses

export default function TermsPage() {
  return (
    <LegalPage
      title="Algemene voorwaarden"
      path="/algemene-voorwaarden"
      updated="8 november 2026"
      intro={`Deze voorwaarden gelden voor het vervoer met ${SITE.name} (KvK ${SITE.kvk}) en voor reserveringen via telefoon, WhatsApp, e-mail en deze website.`}
    >
      <LegalSection title="Reserveren">
        <p>
          U kunt reserveren via telefoon ({SITE.phone.display}), WhatsApp ({SITE.mobile.display}), e-mail (
          {SITE.email}) of het contactformulier. Wij zijn dag en nacht bereikbaar. Een reservering is bevestigd als wij
          de ophaaltijd en -plaats met u hebben afgesproken. Voor ritten naar de luchthaven reserveert u minimaal 24 uur
          van tevoren. Moet u wijzigen of annuleren, laat het ons dan zo snel mogelijk weten.
        </p>
      </LegalSection>

      <LegalSection title="Prijzen">
        <p>
          Voor veelgereden ritten en voor de luchthavens hanteren wij vaste prijzen. Die staan op onze website, gelden
          per taxi en, tenzij anders vermeld, voor een enkele rit. Alle prijzen zijn in euro&apos;s.
          Voor andere ritten rijden wij op de taximeter: {meterRatesSentence}. {nightSurchargeSentence} Wilt u vooraf de
          prijs van uw eigen rit weten, vraag die dan bij ons op.
        </p>
      </LegalSection>

      <LegalSection title="Luchthavenritten">
        <ul>
          {AIRPORT_FARE_CONDITIONS.map((condition) => (
            <li key={condition}>{condition}</li>
          ))}
          <li>
            Bij ophalen op de luchthaven wachten wij {AIRPORT_WAITING.freeMinutes} minuten gratis. Wij volgen uw vlucht,
            dus bij vertraging past de chauffeur de ophaaltijd aan zonder extra kosten. Daarna rekenen wij{' '}
            {formatPrice(AIRPORT_WAITING.per15MinutesCents)} per 15 minuten wachttijd.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Betalen">
        <p>
          U kunt betalen met pin, contant of creditcard, of, na afspraak, op factuur. Zakelijke klanten kunnen op
          rekening rijden met een maandelijkse factuur met ritoverzicht.
        </p>
      </LegalSection>

      <LegalSection title="Klachten">
        <p>
          Bent u niet tevreden? Laat het ons weten via {SITE.email} of {SITE.phone.display}, bij voorkeur zo snel
          mogelijk na de rit. Wij reageren zo snel mogelijk op uw klacht.
        </p>
      </LegalSection>

      <LegalSection title="Privacy">
        <p>
          Hoe wij met uw gegevens omgaan, leest u in ons <Link href="/privacybeleid" className="underline hover:text-foreground">
            privacybeleid
          </Link>.
        </p>
      </LegalSection>

      <LegalSection title="Wie zijn wij?">
        <p>
          {SITE.name}, {wageningen.streetAddress}, {wageningen.postalCode} {wageningen.addressLocality} en{' '}
          {ede.streetAddress}, {ede.postalCode} {ede.addressLocality}. KvK {SITE.kvk}.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
