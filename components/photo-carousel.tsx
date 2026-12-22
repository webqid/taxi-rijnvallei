'use client'

import * as React from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function useReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  )
}

/** The pause button itself does not hold the carousel: pressing "play" must show an effect. */
const onToggle = (target: EventTarget) => (target as Element).closest('[data-autoplay-toggle]') !== null

/**
 * Carousel of server-rendered slides. Scrolling is native CSS scroll snap, so
 * swiping on a phone needs no JavaScript and the slides are in the HTML; this
 * component only adds the arrows and the dots, and keeps them in step with the
 * scroll position.
 *
 * `autoPlayMs`: moves on by itself after this many milliseconds, with a pause
 * button (WCAG 2.2.2). It waits while the mouse, a finger or the keyboard focus
 * is on it and while it is out of view, stops when the visitor picks a photo
 * with an arrow or dot, and does not start with "reduce motion" switched on.
 *
 * `variant`: "framed" is a rounded 3:2 photo with a caption and the dots below
 * it. "hero" fills its column on a dark background, with the dots on the photo;
 * from xl it takes the height its (flex column) parent has left. On phones it
 * has no arrows, so nothing covers the car (swipe or use the dots).
 *
 * Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
 */
export function PhotoCarousel({
  label,
  slides,
  variant = 'framed',
  autoPlayMs,
}: {
  label: string
  slides: React.ReactNode[]
  variant?: 'framed' | 'hero'
  autoPlayMs?: number
}) {
  const hero = variant === 'hero'
  const trackRef = React.useRef<HTMLUListElement>(null)
  const [current, setCurrent] = React.useState(0)
  const count = slides.length

  const sectionRef = React.useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  // null until the visitor presses pause or play, or picks a photo.
  const [choice, setChoice] = React.useState<boolean | null>(null)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [touched, setTouched] = React.useState(false)
  const [inView, setInView] = React.useState(false)
  const playing = autoPlayMs !== undefined && (choice ?? !reducedMotion)
  const running = playing && inView && !hovered && !focused && !touched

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
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const pick = (index: number) => {
    setChoice(false)
    goTo(index)
  }

  React.useEffect(() => {
    const section = sectionRef.current
    if (!section || autoPlayMs === undefined) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [autoPlayMs])

  const next = React.useEffectEvent(() => {
    if (!document.hidden) goTo(current + 1)
  })

  // `current` restarts the timer, so a photo reached by swiping stays the full time too.
  React.useEffect(() => {
    if (!running) return
    const timer = setInterval(() => next(), autoPlayMs)
    return () => clearInterval(timer)
  }, [running, current, autoPlayMs])

  const arrow = cn(
    // Framed: centred on the 3:2 photo rather than on photo + caption, a third of the width down.
    hero ? 'top-1/2 hidden sm:flex' : 'top-[33.333cqw] flex',
    'absolute size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/90 text-foreground shadow-md transition hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
  )

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carrousel"
      aria-label={label}
      className={cn('relative', hero && 'xl:min-h-80 xl:flex-1')}
      onPointerOver={(event) => event.pointerType === 'mouse' && setHovered(!onToggle(event.target))}
      onPointerLeave={() => setHovered(false)}
      onTouchStart={() => setTouched(true)}
      onTouchEnd={() => setTouched(false)}
      onTouchCancel={() => setTouched(false)}
      onFocus={(event) => setFocused(!onToggle(event.target))}
      onBlur={() => setFocused(false)}
    >
      {autoPlayMs !== undefined && (
        <button
          type="button"
          data-autoplay-toggle
          onClick={() => setChoice(!playing)}
          aria-label={playing ? 'Diavoorstelling pauzeren' : 'Diavoorstelling afspelen'}
          className="absolute right-3 bottom-2 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          {playing ? (
            <Pause className="size-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="size-4 fill-current" aria-hidden="true" />
          )}
        </button>
      )}
      <div className={cn('@container relative', hero && 'xl:absolute xl:inset-0')}>
        <ul
          ref={trackRef}
          className={cn(
            'flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            hero ? 'lg:rounded-2xl xl:h-full' : 'rounded-2xl'
          )}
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

        <button type="button" onClick={() => pick(current - 1)} className={cn(arrow, 'left-3')} aria-label="Vorige foto">
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => pick(current + 1)} className={cn(arrow, 'right-3')} aria-label="Volgende foto">
          <ChevronRight className="size-6" aria-hidden="true" />
        </button>
      </div>

      <div className={cn('flex justify-center gap-1', hero ? 'absolute inset-x-0 bottom-3' : 'mt-4')}>
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => pick(index)}
            aria-label={`Foto ${index + 1}`}
            aria-current={index === current ? 'true' : undefined}
            className="group flex size-6 cursor-pointer items-center justify-center"
          >
            <span
              className={cn(
                'block h-2 rounded-full transition-all',
                index === current ? 'w-6' : 'w-2',
                hero
                  ? index === current
                    ? 'bg-amber-400'
                    : 'bg-white/60 group-hover:bg-white'
                  : index === current
                    ? 'bg-primary'
                    : 'bg-foreground/25 group-hover:bg-foreground/40'
              )}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
