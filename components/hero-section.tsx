import { CheckCircle, Star } from 'lucide-react'
import { BookingBox, type QuickDestination } from '@/components/booking-box'
import { FLEET } from '@/components/fleet-photos'
import { LanguageFlags } from '@/components/languages'
import { PhotoCarousel } from '@/components/photo-carousel'
import { PhotoFrame } from '@/components/photo-frame'
import { AIRPORT_WAITING, lowestDropOffFare } from '@/lib/config/airport-fares'
import { GOOGLE_RATING } from '@/lib/config/reviews'
import { formatLowestPriceTo } from '@/lib/config/route-examples'

const highlights = [
  `Vaste prijs naar Schiphol, ${AIRPORT_WAITING.freeMinutes} minuten gratis wachttijd bij ophalen`,
  'Dag en nacht bereikbaar, ook in het weekend',
  'Betalen met pin, contant of op factuur',
]

const fromPrice = formatLowestPriceTo

const destinations: QuickDestination[] = [
  { name: 'Schiphol', price: `vanaf €${lowestDropOffFare('schiphol')} · vaste prijs` },
  { name: 'Station Ede-Wageningen', price: fromPrice('Station Ede-Wageningen') },
  { name: 'Ziekenhuis Gelderse Vallei', price: fromPrice('Ziekenhuis Gelderse Vallei') },
  { name: 'Wageningen Campus (WUR)', price: fromPrice('Wageningen Campus (WUR)') },
]

/**
 * Home page hero: our own cars first, full width on phones, fading into a dark
 * panel with the heading; then the booking box. On large screens the box sits
 * next to the photos.
 *
 * The first photo is on the first screen (18 KB on a phone), so it loads eagerly
 * with a high priority. The other two are lazy: the browser still fetches them
 * early, because they sit just outside the screen, but after the first one.
 */
export default function HeroSection() {
  return (
    <section id="hero" className="bg-neutral-950 pb-8 text-white lg:py-12">
      <div className="mx-auto grid gap-6 lg:container lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-center lg:gap-12 lg:px-4">
        <div>
          <PhotoCarousel
            variant="hero"
            label="Foto's van ons wagenpark"
            slides={FLEET.map((car, index) => (
              <div key={car.id} className="relative">
                <PhotoFrame
                  photo={car.photo}
                  className="aspect-16/10 bg-neutral-900 sm:aspect-16/9"
                  sizes="(min-width: 1536px) 960px, (min-width: 1024px) 60vw, 100vw"
                  eager={index === 0}
                />
                {/* Fades the photo into the dark panel, and keeps the dots readable. */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-neutral-950 to-transparent"
                  aria-hidden="true"
                />
              </div>
            ))}
          />

          <div className="mt-3 space-y-3 px-4 lg:mt-6 lg:space-y-4 lg:px-0">
            <h1 className="text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
              Uw taxi in <span className="text-amber-400">Ede, Wageningen</span> en omgeving
            </h1>
            <p className="text-base leading-relaxed text-pretty text-white/80 sm:text-lg">
              Vaste tarieven, professionele chauffeurs, dag en nacht bereikbaar.
            </p>
            <ul className="hidden space-y-2 sm:block">
              {highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 size-5 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {GOOGLE_RATING && (
                <a href="#reviews" className="inline-flex items-center gap-1.5 text-sm">
                  <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  <span>
                    <strong>{GOOGLE_RATING.value.toLocaleString('nl-NL')}</strong> op Google ({GOOGLE_RATING.count}{' '}
                    reviews)
                  </span>
                </a>
              )}
              <LanguageFlags className="text-white/80" />
            </div>
          </div>
        </div>

        <div className="px-4 text-foreground lg:px-0">
          <BookingBox
            destinations={destinations}
            priceNote="Vaste prijzen per enkele rit. Naar Schiphol bij reservering minimaal 24 uur vooraf."
          />
        </div>
      </div>
    </section>
  )
}
