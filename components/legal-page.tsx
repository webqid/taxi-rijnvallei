import type { ReactNode } from 'react'
import { Breadcrumbs } from '@/components/breadcrumbs'

interface LegalPageProps {
  title: string
  /** Path of the page, for the breadcrumbs. */
  path: string
  /** Date of the last change, shown under the title. */
  updated: string
  intro: ReactNode
  children: ReactNode
}

/** Plain text page for the privacy statement and the terms. */
export function LegalPage({ title, path, updated, intro, children }: LegalPageProps) {
  return (
    <main id="main" className="py-8 lg:py-14">
      <div className="container mx-auto max-w-3xl px-4">
        <Breadcrumbs items={[{ name: title, path }]} />
        <h1 className="mt-6 mb-2 text-3xl font-bold text-balance sm:text-4xl">{title}</h1>
        <p className="mb-6 text-sm text-muted-foreground">Laatst bijgewerkt: {updated}</p>
        <p className="mb-10 text-lg leading-relaxed text-pretty text-muted-foreground">{intro}</p>
        <div className="space-y-10">{children}</div>
      </div>
    </main>
  )
}

/** One numbered-style section with a heading and text. */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      <div className="space-y-3 leading-relaxed text-pretty text-muted-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </section>
  )
}
