import Link from 'next/link'
import { Users } from 'lucide-react'
import { FLEET } from '@/components/fleet-photos'
import { PhotoCarousel } from '@/components/photo-carousel'
import { PhotoFrame } from '@/components/photo-frame'
import { SectionHeading } from '@/components/section-heading'

/**
 * "Ons wagenpark" on /over-ons: the fleet photos in a carousel, with a line
 * about each car. The home page shows the same photos in its hero.
 */
export function FleetSection() {
  return (
    <section id="wagenpark" className="py-20">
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
      </div>
    </section>
  )
}
