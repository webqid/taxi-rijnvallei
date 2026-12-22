import Link from 'next/link'
import { ArrowRight, Users } from 'lucide-react'
import { FLEET } from '@/components/fleet-photos'
import { PhotoCarousel } from '@/components/photo-carousel'
import { PhotoFrame } from '@/components/photo-frame'
import { SectionHeading } from '@/components/section-heading'
import { cn } from '@/lib/utils'

/**
 * "Ons wagenpark": the fleet photos in a carousel. On the home page, right
 * under the hero, with a link to /over-ons; on /over-ons itself without it.
 *
 * Below the fold on the home page, so the photos load lazily and the hero (with
 * the booking box) stays the first thing a visitor sees and the LCP element.
 */
export function FleetSection({ aboutLink = false, className }: { aboutLink?: boolean; className?: string }) {
  return (
    <section id="wagenpark" className={cn('py-20', className)}>
      <div className="container mx-auto px-4">
        <SectionHeading
          title="Ons wagenpark"
          description="Comfortabele auto’s met ruimte voor vier passagiers en hun bagage."
        />
        <div className="mx-auto max-w-4xl">
          <PhotoCarousel
            label="Foto's van ons wagenpark"
            slides={FLEET.map((car) => (
              <figure key={car.id}>
                <PhotoFrame
                  photo={car.photo}
                  className="aspect-3/2 rounded-2xl"
                  sizes="(min-width: 896px) 864px, 100vw"
                />
                <figcaption className="mt-4 text-center text-muted-foreground">{car.description}</figcaption>
              </figure>
            ))}
          />
        </div>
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
        {aboutLink && (
          <p className="mt-4 text-center">
            <Link href="/over-ons" className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline">
              Meer over ons en de talen die wij spreken
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}
