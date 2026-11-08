'use server'

import { headers } from 'next/headers'
import { buildContactEmail, contactMessageSchema } from '@/lib/contact-email'
import { SITE } from '@/lib/config/site'

/**
 * Sends the contact form to the company via Resend (https://resend.com).
 *
 * Environment variables (set them in the hosting dashboard as well):
 * - RESEND_API_KEY: API key with permission to send.
 * - FROM_EMAIL: sender on a domain verified in Resend, e.g. "website@taxirijnvallei.nl".
 * - CONTACT_EMAIL: where the messages go; defaults to SITE.email.
 * - CONTACT_DRY_RUN=1: log the e-mail instead of sending it (tests, local work).
 *
 * A Server Action is a public POST endpoint, so the input is validated here,
 * bots are stopped by the honeypot field, and each IP address can send a
 * limited number of messages. The e-mail only ever goes to the company, so the
 * form cannot be used to send mail to others.
 */

export type ContactResult = { ok: true } | { ok: false; error: string }

const GENERIC_ERROR = `Verzenden is niet gelukt. Bel ons op ${SITE.phone.display} of stuur een WhatsApp.`

// Per server instance: enough to stop a single script, not a distributed attack.
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 }
const recentByIp = new Map<string, number[]>()

function isRateLimited(ip: string) {
  const now = Date.now()
  const recent = (recentByIp.get(ip) ?? []).filter((time) => now - time < RATE_LIMIT.windowMs)
  if (recent.length >= RATE_LIMIT.max) return true
  recent.push(now)
  recentByIp.set(ip, recent)
  if (recentByIp.size > 10_000) recentByIp.clear()
  return false
}

function sender() {
  const from = process.env.FROM_EMAIL ?? ''
  return from.includes('<') ? from : `${SITE.name} website <${from}>`
}

export async function sendContactMessage(input: unknown): Promise<ContactResult> {
  const parsed = contactMessageSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Controleer uw naam, telefoonnummer en e-mailadres.' }
  }
  const message = parsed.data
  // Bot filled in the hidden field: pretend it worked, so it does not retry.
  if (message.botcheck) return { ok: true }

  const requestHeaders = await headers()
  const ip = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || requestHeaders.get('x-real-ip') || 'unknown'
  if (isRateLimited(ip)) {
    return { ok: false, error: `U heeft al enkele berichten gestuurd. Bel ons op ${SITE.phone.display} als het dringend is.` }
  }

  const email = buildContactEmail(message)
  const to = process.env.CONTACT_EMAIL || SITE.email

  if (process.env.CONTACT_DRY_RUN === '1') {
    console.info(`[contact] dry run, not sent to ${to}: ${email.subject}\n${email.text}`)
    return { ok: true }
  }

  if (!process.env.RESEND_API_KEY || !process.env.FROM_EMAIL) {
    console.error('[contact] RESEND_API_KEY or FROM_EMAIL is not set; message not sent.')
    return { ok: false, error: GENERIC_ERROR }
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sender(),
        to: [to],
        reply_to: message.email,
        subject: email.subject,
        text: email.text,
        html: email.html,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      console.error(`[contact] Resend answered ${response.status}: ${await response.text()}`)
      return { ok: false, error: GENERIC_ERROR }
    }
    return { ok: true }
  } catch (error) {
    console.error('[contact] Sending via Resend failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }
}
