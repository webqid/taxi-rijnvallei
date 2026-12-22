import { CheckCircle, Star } from 'lucide-react'
import { BookingBox, type QuickDestination } from '@/components/booking-box'
import { FLEET } from '@/components/fleet-photos'
import { LanguageFlags } from '@/components/languages'
import { PhotoCarousel } from '@/components/photo-carousel'
import { PhotoFrame } from '@/components/photo-frame'
import { AIRPORT_WAITING, lowestDropOffFare } from '@/lib/config/airport-fares'
import { GOOGLE_RATING } from '@/lib/config/reviews'
import { formatLowestPriceTo } from '@/lib/config/route-examples'
import { cn } from '@/lib/utils'

const ALWAYS_OPEN = 'Dag en nacht bereikbaar, ook in het weekend'

const highlights = [
  `Vaste prijs naar Schiphol, ${AIRPORT_WAITING.freeMinutes} minuten gratis wachttijd bij ophalen`,
  ALWAYS_OPEN,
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
      {/*
        From xl, two rows: photo + heading next to the booking box, then one line
        with the highlights. The photo takes the height that is left, so the
        first row starts and ends level with the box. At lg the column is too
        narrow for that: the highlights stay under the heading.
      */}
      <div className="mx-auto grid gap-6 lg:container lg:grid-cols-[1fr_minmax(0,30rem)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:px-4 xl:gap-y-8">
        <div className="flex flex-col">
          <PhotoCarousel
            variant="hero"
            autoPlayMs={3000}
            label="Foto's van ons wagenpark"
            slides={FLEET.map((car, index) => (
              <div key={car.id} className="relative xl:h-full">
                <PhotoFrame
                  photo={car.photo}
                  className="aspect-16/10 bg-neutral-900 sm:aspect-16/9 xl:aspect-auto xl:h-full"
                  sizes="(min-width: 1536px) 960px, (min-width: 1024px) 60vw, 100vw"
                  eager={index === 0}
                />
                {/* Phones: fades the photo into the dark panel. Everywhere: keeps the dots readable. */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-neutral-950 to-transparent lg:from-neutral-950/60"
                  aria-hidden="true"
                />
              </div>
            ))}
          />

          <div className="mt-3 space-y-3 px-4 lg:mt-6 lg:px-0">
            <h1 className="text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
              Uw taxi in <span className="text-amber-400">Ede, Wageningen</span> en omgeving
            </h1>
            <p className="text-base leading-relaxed text-pretty text-white/80 sm:text-lg xl:leading-tight">
              Vaste tarieven, professionele chauffeurs, dag en nacht bereikbaar.
            </p>
          </div>
        </div>

        <div className="-mt-3 flex flex-col gap-3 px-4 lg:px-0 xl:col-span-2 xl:row-start-2 xl:mt-0 xl:flex-row xl:flex-wrap xl:items-center xl:justify-between xl:gap-x-6 xl:border-t xl:border-white/15 xl:pt-6">
          <ul className="hidden gap-2 sm:grid xl:flex xl:flex-wrap xl:gap-x-6 xl:text-sm">
            {highlights.map((highlight) => (
              <li
                key={highlight}
                className={cn(
                  'flex items-start gap-2 xl:items-center',
                  // No room for all three on one line between xl and 2xl; the lead already says this one.
                  highlight === ALWAYS_OPEN && 'xl:max-2xl:hidden'
                )}
              >
                <CheckCircle className="mt-0.5 size-5 shrink-0 text-amber-400 xl:mt-0" aria-hidden="true" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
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

        <div className="px-4 text-foreground lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:px-0 xl:row-span-1">
          <BookingBox
            destinations={destinations}
            priceNote="Vaste prijzen per enkele rit. Naar Schiphol bij reservering minimaal 24 uur vooraf."
          />
        </div>
      </div>
    </section>
  )
}
