'use client'

import * as React from 'react'
import { Check, Copy, Mail, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { sendReviewRequest } from '@/lib/actions/review-request'
import { mailtoUrl, normalizePhone, reviewMessage, reviewSubject, whatsappShareUrl } from '@/lib/review-share'

/** The owner's key in the link, /review-link?sleutel=…, needed to send e-mail from the site. */
const KEY_PARAM = 'sleutel'
const KEY_STORAGE = 'review-link-key'

/** The key from the link, or the one remembered on this device. */
function ownerKey(): string {
  const fromLink = new URLSearchParams(window.location.search).get(KEY_PARAM)
  if (fromLink) return fromLink
  try {
    return localStorage.getItem(KEY_STORAGE) ?? ''
  } catch {
    return ''
  }
}

type EmailStatus =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'sent'; to: string }
  | { state: 'error'; message: string; noAccess?: boolean }

interface ReviewShareProps {
  reviewUrl: string
  businessName: string
}

/** Copy button that says "Gekopieerd" for a moment. */
function CopyButton({ text, children }: { text: string; children: React.ReactNode }) {
  const [copied, setCopied] = React.useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the text stays selectable in the preview below.
    }
  }

  return (
    <Button type="button" variant="outline" size="lg" onClick={copy}>
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      {copied ? 'Gekopieerd' : children}
    </Button>
  )
}

/**
 * Sends the review link to one customer: type a name and a number or e-mail
 * address. WhatsApp opens with the message ready; the e-mail is sent by the
 * site itself (lib/actions/review-request.ts), which needs the owner's key.
 * Customer details are not stored.
 */
export function ReviewShare({ reviewUrl, businessName }: ReviewShareProps) {
  const [name, setName] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [emailStatus, setEmailStatus] = React.useState<EmailStatus>({ state: 'idle' })

  const message = reviewMessage({ reviewUrl, businessName, name })
  const phoneProblem = phone.trim() !== '' && normalizePhone(phone) === null
  const mailAppUrl = mailtoUrl({ email, subject: reviewSubject(businessName), message })

  // Remember the key from the link, so the page also sends when opened without it.
  React.useEffect(() => {
    const key = new URLSearchParams(window.location.search).get(KEY_PARAM)
    if (!key) return
    try {
      localStorage.setItem(KEY_STORAGE, key)
    } catch {
      // Storage blocked: the key in the link still works.
    }
  }, [])

  const sendEmail = async () => {
    const to = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      setEmailStatus({ state: 'error', message: 'Vul het e-mailadres van de klant in.' })
      return
    }
    setEmailStatus({ state: 'sending' })
    try {
      const result = await sendReviewRequest({ email: to, name, key: ownerKey() })
      setEmailStatus(
        result.ok ? { state: 'sent', to } : { state: 'error', message: result.error, noAccess: result.noAccess },
      )
    } catch {
      // Network error, or the page is from an older deployment.
      setEmailStatus({ state: 'error', message: 'Versturen is niet gelukt. Ververs de pagina en probeer het opnieuw.' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="share-name" className="mb-2 block text-sm font-medium">
            Naam klant <span className="font-normal text-muted-foreground">(optioneel)</span>
          </label>
          <Input id="share-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" />
        </div>
        <div>
          <label htmlFor="share-phone" className="mb-2 block text-sm font-medium">
            Mobiel nummer <span className="font-normal text-muted-foreground">(voor WhatsApp)</span>
          </label>
          <Input
            id="share-phone"
            type="tel"
            inputMode="tel"
            placeholder="06 12345678"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={phoneProblem}
            aria-describedby={phoneProblem ? 'share-phone-help' : undefined}
            autoComplete="off"
          />
          {phoneProblem && (
            <p id="share-phone-help" className="mt-1 text-sm text-destructive">
              Dit nummer herkennen we niet. Begin met 06, +31 of 0031.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="share-email" className="mb-2 block text-sm font-medium">
            E-mailadres <span className="font-normal text-muted-foreground">(voor e-mail)</span>
          </label>
          <Input
            id="share-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setEmailStatus({ state: 'idle' })
            }}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button variant="whatsapp" size="xl" asChild>
          <a href={whatsappShareUrl(message, phone)} target="_blank" rel="noopener noreferrer" data-cta="review-whatsapp">
            <MessageCircle aria-hidden="true" />
            Stuur via WhatsApp
          </a>
        </Button>
        <Button
          type="button"
          variant="cta"
          size="xl"
          onClick={sendEmail}
          disabled={emailStatus.state === 'sending'}
          data-cta="review-email"
        >
          <Mail aria-hidden="true" />
          {emailStatus.state === 'sending' ? 'Versturen…' : 'Stuur via e-mail'}
        </Button>
      </div>

      {emailStatus.state === 'sent' && (
        <p role="status" className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Check className="size-4 shrink-0" aria-hidden="true" />
          E-mail verstuurd naar {emailStatus.to}.
        </p>
      )}
      {emailStatus.state === 'error' && (
        <div role="alert" className="space-y-1 text-sm">
          <p className="font-medium text-destructive">{emailStatus.message}</p>
          <p className="text-muted-foreground">
            {emailStatus.noAccess && 'Open deze pagina één keer via de link met de sleutel. '}
            Of verstuur de e-mail{' '}
            <a href={mailAppUrl} className="font-semibold text-primary underline">
              via uw mailprogramma
            </a>
            .
          </p>
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-medium">Het bericht</p>
        <pre
          aria-label="Voorbeeld van het bericht"
          className="rounded-lg border bg-muted/40 p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap"
        >
          {message}
        </pre>
        <div className="mt-3 flex flex-wrap gap-3">
          <CopyButton text={reviewUrl}>Kopieer alleen de link</CopyButton>
          <CopyButton text={message}>Kopieer het bericht</CopyButton>
        </div>
      </div>
    </div>
  )
}
