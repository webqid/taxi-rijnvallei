'use server'

import { createHash, timingSafeEqual } from 'node:crypto'
import { headers } from 'next/headers'
import { z } from 'zod'
import { REVIEW_SHORT_URL, SITE } from '@/lib/config/site'
import { sendEmail } from '@/lib/email'
import { createRateLimiter } from '@/lib/rate-limit'
import { reviewEmail } from '@/lib/review-share'

/**
 * E-mails a customer the review request from /review-link, via Resend
 * (lib/email.ts). Replies go to SITE.email.
 *
 * Anyone can call a Server Action with a direct POST, and this one sends mail
 * from our domain to an address of the caller's choice. Without a check it
 * would be a free spam and phishing relay, and Resend would block the domain,
 * contact form included. So it only sends with the owner's key, the
 * REVIEW_LINK_KEY environment variable: the owner opens
 * /review-link?sleutel=<key> once and the page remembers the key.
 */

export type ReviewRequestResult = { ok: true } | { ok: false; error: string; noAccess?: boolean }

const requestSchema = z.object({
  email: z.email().max(200),
  name: z.string().trim().max(80).optional(),
  key: z.string().max(200),
})

// Per server instance: a leaked key still cannot send unlimited mail.
const isAllowed = createRateLimiter({ limit: 30, windowMs: 60 * 60 * 1000 })

function hasAccess(key: string): boolean {
  const expected = process.env.REVIEW_LINK_KEY
  if (!expected || !key) return false
  // Equal-length digests for timingSafeEqual, which compares in constant time.
  const digest = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(digest(key), digest(expected))
}

export async function sendReviewRequest(input: unknown): Promise<ReviewRequestResult> {
  const parsed = requestSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'Controleer het e-mailadres van de klant.' }
  const { email, name, key } = parsed.data

  if (!hasAccess(key)) {
    return { ok: false, noAccess: true, error: 'E-mail versturen vanaf de website is op dit apparaat nog niet ingesteld.' }
  }
  if (!isAllowed(await headers())) {
    return { ok: false, error: 'Er zijn net veel e-mails verstuurd. Probeer het over een uur opnieuw.' }
  }

  const sent = await sendEmail(
    {
      fromName: SITE.name,
      to: email,
      replyTo: SITE.email,
      ...reviewEmail({ reviewUrl: REVIEW_SHORT_URL, businessName: SITE.name, name }),
    },
    'review',
  )
  return sent ? { ok: true } : { ok: false, error: 'Versturen is niet gelukt.' }
}
