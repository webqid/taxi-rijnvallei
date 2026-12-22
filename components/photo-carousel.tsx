'use client'

import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Carousel of server-rendered slides. Scrolling is native CSS scroll snap, so
 * swiping on a phone needs no JavaScript and the slides are in the HTML; this
 * component only adds the arrows and the dots, and keeps them in step with the
 * scroll position. No autoplay: moving content needs a pause button (WCAG 2.2.2)
 * and visitors miss what moves away.
 *
 * Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
 */
export function PhotoCarousel({ label, slides }: { label: string; slides: React.ReactNode[] }) {
  const trackRef = React.useRef<HTMLUListElement>(null)
  const [current, setCurrent] = React.useState(0)
  const count = slides.length

  // The slide that is mostly in view is the current one: swiping, the arrows
  // and keyboard scrolling all update it the same way.
  React.useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(Number((entry.target as HTMLElement).dataset.index))
        }
      },
      { root: track, threshold: 0.6 }
    )
    for (const slide of track.children) observer.observe(slide)
    return () => observer.disconnect()
  }, [])

  const goTo = (index: number) => {
    const track = trackRef.current
    const target = (index + count) % count
    const slide = track?.children[target] as HTMLElement | undefined
    if (!track || !slide) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: smooth ? 'smooth' : 'auto' })
  }

  // Centred on the 3:2 photo rather than on photo + caption: a third of the width down.
  const arrow =
    'absolute top-[33.333cqw] flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/90 text-foreground shadow-md transition hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'

  return (
    <section aria-roledescription="carrousel" aria-label={label} className="relative">
      <div className="@container relative">
        <ul
          ref={trackRef}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, index) => (
            <li
              key={index}
              data-index={index}
              aria-roledescription="dia"
              aria-label={`${index + 1} van ${count}`}
              className="w-full shrink-0 snap-center"
            >
              {slide}
            </li>
          ))}
        </ul>

        <button type="button" onClick={() => goTo(current - 1)} className={cn(arrow, 'left-3')} aria-label="Vorige foto">
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => goTo(current + 1)} className={cn(arrow, 'right-3')} aria-label="Volgende foto">
          <ChevronRight className="size-6" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex justify-center gap-1">
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Foto ${index + 1}`}
            aria-current={index === current ? 'true' : undefined}
            className="group flex size-6 cursor-pointer items-center justify-center"
          >
            <span
              className={cn(
                'block h-2 rounded-full transition-all',
                index === current ? 'w-6 bg-primary' : 'w-2 bg-foreground/25 group-hover:bg-foreground/40'
              )}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
