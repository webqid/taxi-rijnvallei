/**
 * Languages we speak with customers, shown with a flag on the home page, the
 * landing pages, the contact section, the footer and /over-ons. Also in the
 * structured data (`knowsLanguage`) and /llms.txt.
 *
 * `nativeName` is how a speaker of that language recognises it, so it is shown
 * with `lang` (and `dir` for Persian) for screen readers and correct glyphs.
 */
export type FlagCode = 'nl' | 'gb' | 'ru' | 'ua' | 'pl' | 'ir'

export interface Language {
  /** BCP 47 language tag. */
  code: string
  /** Dutch name. */
  name: string
  nativeName: string
  flag: FlagCode
  dir?: 'rtl'
}

export const LANGUAGES: readonly Language[] = [
  { code: 'nl', name: 'Nederlands', nativeName: 'Nederlands', flag: 'nl' },
  { code: 'en', name: 'Engels', nativeName: 'English', flag: 'gb' },
  { code: 'ru', name: 'Russisch', nativeName: 'Русский', flag: 'ru' },
  { code: 'uk', name: 'Oekraïens', nativeName: 'Українська', flag: 'ua' },
  { code: 'pl', name: 'Pools', nativeName: 'Polski', flag: 'pl' },
  { code: 'fa', name: 'Perzisch', nativeName: 'فارسی', flag: 'ir', dir: 'rtl' },
]

/** "Nederlands, Engels, Russisch, Oekraïens, Pools en Perzisch". */
export function languageNames(): string {
  const names = LANGUAGES.map((language) => language.name)
  return `${names.slice(0, -1).join(', ')} en ${names.at(-1)}`
}
