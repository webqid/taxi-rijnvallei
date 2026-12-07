import Link from 'next/link'
import { Users } from 'lucide-react'
import ContactSection from '@/components/contact-section'
import { FLEET } from '@/components/fleet-photos'
import { JsonLd } from '@/components/json-ld'
import { LanguageList } from '@/components/languages'
import { PageHero } from '@/components/page-hero'
import { PhotoFrame } from '@/components/photo-frame'
import { ReviewsSection } from '@/components/reviews-section'
import { SectionHeading } from '@/components/section-heading'
import TrustSection from '@/components/trust-section'
import { languageNames } from '@/lib/config/languages'
import { getAboutPageSchema } from '@/lib/config/structured-data'
import { pageMetadata } from '@/lib/seo'

const description = `Taxi Rijnvallei is een taxibedrijf uit Ede en Wageningen. Maak kennis met ons wagenpark en onze chauffeurs: wij spreken ${languageNames()}.`

export const metadata = pageMetadata({
  title: 'Over ons: ons wagenpark en onze talen',
  description,
  path: '/over-ons',
})

const [heroCar] = FLEET

export default function AboutPage() {
  return (
    <main id="main">
      <JsonLd data={getAboutPageSchema({ description, path: '/over-ons' })} />

      <PageHero
        breadcrumbs={[{ name: 'Over ons', path: '/over-ons' }]}
        title="Over Taxi Rijnvallei"
        lead="Wij zijn een taxibedrijf uit Ede en Wageningen. Dag en nacht rijden wij in de regio, met vaste prijzen naar Schiphol en andere luchthavens, voor particulieren en bedrijven."
        cta="about"
        highlights={[
          '24/7 bereikbaar, ook in het weekend',
          'Vaste prijzen, vooraf bekend',
          'Verzorgde, ruime auto’s',
          'Wij spreken zes talen',
        ]}
        aside={
          <PhotoFrame
            photo={heroCar.photo}
            className="aspect-3/2 rounded-2xl shadow-sm"
            sizes="(min-width: 1280px) 480px, (min-width: 1024px) 40vw, 100vw"
          />
        }
      />

      <section id="wagenpark" className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            title="Ons wagenpark"
            description="Comfortabele auto’s met ruimte voor vier passagiers en hun bagage."
          />
          <ul className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
            {FLEET.map((car) => (
              <li key={car.name} className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                <PhotoFrame
                  photo={car.photo}
                  className="aspect-3/2"
                  sizes="(min-width: 1280px) 400px, (min-width: 768px) 33vw, 100vw"
                />
                <div className="p-6">
                  <h3 className="mb-2 text-lg font-semibold">{car.name}</h3>
                  <p className="text-sm text-muted-foreground">{car.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-8 flex max-w-2xl items-start justify-center gap-2 text-center text-muted-foreground">
            <Users className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Met een groep? Voor 5 tot 8 personen rijden wij met een grote taxi. Zie de{' '}
              <Link href="/tarieven" className="font-medium text-primary hover:underline">
                tarieven
              </Link>
              .
            </span>
          </p>
        </div>
      </section>

      <section id="talen" className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            title="Wij spreken uw taal"
            description="Bel, app of mail ons gerust in uw eigen taal. Onze chauffeurs spreken:"
          />
          <LanguageList className="mx-auto max-w-3xl justify-center" />
        </div>
      </section>

      <TrustSection />
      <ReviewsSection />
      <ContactSection />
    </main>
  )
}
