import { Flag } from '@/components/flag'
import { LANGUAGES, languageNames } from '@/lib/config/languages'
import { cn } from '@/lib/utils'

/**
 * One line, "Wij spreken" and the six flags: for the heroes and the footer.
 * Screen readers get the names instead of the flags.
 */
export function LanguageFlags({ className }: { className?: string }) {
  return (
    <p className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-sm', className)}>
      <span>Wij spreken</span>
      <span className="sr-only">{languageNames()}</span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        {LANGUAGES.map((language) => (
          <span key={language.code} title={language.nativeName} className="inline-flex">
            <Flag code={language.flag} />
          </span>
        ))}
      </span>
    </p>
  )
}

/**
 * The languages as chips: the flag, the name in the language itself (so a
 * speaker recognises it) and the Dutch name.
 */
export function LanguageList({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label="Talen die wij spreken">
      {LANGUAGES.map((language) => (
        <li
          key={language.code}
          className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-sm"
        >
          <Flag code={language.flag} />
          <span lang={language.code} dir={language.dir} className="font-medium">
            {language.nativeName}
          </span>
          {language.nativeName !== language.name && (
            <span className="text-muted-foreground">({language.name})</span>
          )}
        </li>
      ))}
    </ul>
  )
}
