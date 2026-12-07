import type { FlagCode } from '@/lib/config/languages'
import { cn } from '@/lib/utils'

/*
 * Small inline SVG flags. Not emoji: Windows has no flag emoji and shows the
 * letters "NL", "GB" instead. Simplified for a 20 px size: the Union Jack has
 * no counterchange, and the Iranian flag has no emblem or inscriptions.
 */
const STRIPES: Partial<Record<FlagCode, string[]>> = {
  nl: ['#AE1C28', '#FFFFFF', '#21468B'],
  ru: ['#FFFFFF', '#0039A6', '#D52B1E'],
  ua: ['#0057B7', '#FFD700'],
  pl: ['#FFFFFF', '#DC143C'],
  ir: ['#239F40', '#FFFFFF', '#DA0000'],
}

function UnionJack() {
  return (
    <>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0L60 40M60 0L0 40" stroke="#FFFFFF" strokeWidth="8" />
      <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" />
      <path d="M30 0V40M0 20H60" stroke="#FFFFFF" strokeWidth="12" />
      <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7" />
    </>
  )
}

/** Decorative flag (aria-hidden): always put the language name next to it. */
export function Flag({ code, className }: { code: FlagCode; className?: string }) {
  const stripes = STRIPES[code]
  return (
    <svg
      viewBox="0 0 60 40"
      aria-hidden="true"
      focusable="false"
      className={cn('h-3.5 w-5 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.12)]', className)}
    >
      {stripes
        ? stripes.map((color, index) => (
            <rect
              key={index}
              y={(40 / stripes.length) * index}
              width="60"
              height={40 / stripes.length}
              fill={color}
            />
          ))
        : <UnionJack />}
    </svg>
  )
}
