'use client'

import * as React from 'react'
import { Check, Copy, Mail, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { mailtoUrl, normalizePhone, reviewMessage, whatsappShareUrl } from '@/lib/review-share'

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
 * address (all optional), then open WhatsApp or the mail app with the message
 * ready. Nothing is stored or sent from here.
 */
export function ReviewShare({ reviewUrl, businessName }: ReviewShareProps) {
  const [name, setName] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [email, setEmail] = React.useState('')

  const message = reviewMessage({ reviewUrl, businessName, name })
  const phoneProblem = phone.trim() !== '' && normalizePhone(phone) === null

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
            onChange={(event) => setEmail(event.target.value)}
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
        <Button variant="cta" size="xl" asChild>
          <a href={mailtoUrl({ email, subject: `Hoe was uw rit met ${businessName}?`, message })} data-cta="review-email">
            <Mail aria-hidden="true" />
            Stuur via e-mail
          </a>
        </Button>
      </div>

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
