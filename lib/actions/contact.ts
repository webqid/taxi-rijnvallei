'use server'

import { headers } from 'next/headers'
import { buildContactEmail, contactMessageSchema } from '@/lib/contact-email'
import { SITE } from '@/lib/config/site'
import { sendEmail } from '@/lib/email'

/**
 * Sends the contact form to the company via Resend (lib/email.ts, which lists
 * the environment variables). CONTACT_EMAIL sets where the messages go;
 * it defaults to SITE.email.
 *
 * A Server Action is a public POST endpoint, so the input is validated here,
 * bots are stopped by the honeypot field, and each IP address can send a
 * limited number of messages. The e-mail only ever goes to the company, so the
 * form cannot be used to send mail to others.
 */

export type ContactResult = { ok: true } | { ok: false; error: string }

// Kept short: the form shows tappable call and WhatsApp links under every error.
const GENERIC_ERROR = 'Verzenden is niet gelukt.'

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
    return { ok: false, error: 'U heeft al enkele berichten gestuurd.' }
  }

  const sent = await sendEmail(
    {
      fromName: `${SITE.name} website`,
      to: process.env.CONTACT_EMAIL || SITE.email,
      replyTo: message.email,
      ...buildContactEmail(message),
    },
    'contact',
  )
  return sent ? { ok: true } : { ok: false, error: GENERIC_ERROR }
}
