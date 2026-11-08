'use client'

type CookiebotWindow = Window & { Cookiebot?: { renew: () => void } }

/**
 * "Cookie-instellingen" in the footer. Shows the Cookiebot banner again (the
 * Cookiebot tag in Google Tag Manager loads it), so a visitor can change or
 * withdraw consent as easily as giving it.
 */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => (window as CookiebotWindow).Cookiebot?.renew()} className={className}>
      Cookie-instellingen
    </button>
  )
}
