import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { findLocationByName, LOCATIONS } from '@/lib/config/locations'

/** Places we drive to that are mentioned on the site; those with their own page are linked. */
export const SECONDARY_AREAS = ['Arnhem', 'Rhenen', 'Renkum', 'Doorwerth', 'Oosterbeek', 'Harskamp', 'Otterlo', 'Woudenberg', 'Scherpenzeel']

const otherAreas = SECONDARY_AREAS.filter((area) => !findLocationByName(area))

function formatList(names: string[]) {
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} en ${names.at(-1)}` : names.join('')
}

/** Where we drive: one row of links to the local pages. */
export default function LocalSection() {
  return (
    <section id="local" className="bg-muted/30 py-20">
      <div className="container mx-auto px-4">
        <SectionHeading
          title="Lokaal en regionaal vervoer"
          description="Taxi Rijnvallei is gevestigd in Ede en Wageningen en rijdt dag en nacht in de hele regio. Kies uw plaats voor vaste prijzen en bestemmingen."
        />

        <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-2">
          {LOCATIONS.map((location) => (
            <li key={location.slug}>
              <Link
                href={`/${location.slug}`}
                className="inline-block rounded-full bg-primary/10 px-4 py-2 font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Taxi {location.name}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-6 max-w-2xl text-center text-muted-foreground">
          Ook in {formatList(otherAreas)}, en voor ritten door heel Nederland.
        </p>
        <p className="mt-4 text-center">
          <Link href="/werkgebied" className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline">
            Bekijk alle plaatsen en prijzen
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  )
}
