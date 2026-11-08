/**
 * Helpers for sending a customer the review link by WhatsApp or e-mail
 * (page /review-link). Pure functions, no site config, so they stay small in
 * the client bundle and are easy to test.
 */
import { escapeHtml } from '@/lib/utils'

/**
 * Turns a phone number as typed ("06 12345678", "+31 6 12345678",
 * "+31 (0)6 12345678", "0031612345678") into the digits WhatsApp expects
 * ("31612345678"). Returns null when it is not a usable number. A number needs
 * a leading 0 (Dutch), 00 or + so the country is clear.
 */
export function normalizePhone(input: string): string | null {
  // "(0)" is the trunk prefix of "+31 (0)6 …", not part of the international number.
  const typed = input.trim().replace(/\(0\)/g, '').replace(/[\s().-]/g, '')
  let digits: string
  if (typed.startsWith('+')) digits = typed.slice(1)
  else if (typed.startsWith('00')) digits = typed.slice(2)
  else if (typed.startsWith('0')) digits = `31${typed.slice(1)}`
  else return null
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null
}

interface ReviewMessageOptions {
  reviewUrl: string
  businessName: string
  /** The customer's name, for the greeting. */
  name?: string
}

/** The sentences of the message, shared by WhatsApp and e-mail. */
function messageParts({ businessName, name }: ReviewMessageOptions) {
  return {
    greeting: name?.trim() ? `Hallo ${name.trim()},` : 'Hallo,',
    ask: `Bedankt dat u met ${businessName} bent meegereden! Hoe was uw rit? Een korte review op Google helpt andere reizigers en ons enorm. Het kost maar een minuutje:`,
    thanks: 'Hartelijk dank!',
  }
}

/** The message: short, friendly and the same for every customer (no filtering on how happy they were). */
export function reviewMessage(options: ReviewMessageOptions) {
  const { greeting, ask, thanks } = messageParts(options)
  return [greeting, '', ask, options.reviewUrl, '', thanks, options.businessName].join('\n')
}

/** Subject of the review e-mail. */
export function reviewSubject(businessName: string) {
  return `Hoe was uw rit met ${businessName}?`
}

/**
 * The message as an e-mail, which the site sends (lib/actions/review-request.ts):
 * the same words, with the link as a button and a line on how to opt out.
 */
export function reviewEmail(options: ReviewMessageOptions) {
  const { reviewUrl, businessName } = options
  const { greeting, ask, thanks } = messageParts(options)
  const optOut = `U ontvangt deze e-mail omdat u met ${businessName} bent meegereden. Liever geen e-mail meer van ons? Beantwoord dan dit bericht.`
  const link = escapeHtml(reviewUrl)

  const html = `<!doctype html><html><body style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#171717">
<p>${escapeHtml(greeting)}</p>
<p>${escapeHtml(ask)}</p>
<p><a href="${link}" style="display:inline-block;background:#0369a1;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">Schrijf een review op Google</a></p>
<p style="font-size:13px;color:#666">Werkt de knop niet? Open dan <a href="${link}" style="color:#0369a1">${link}</a></p>
<p>${escapeHtml(thanks)}<br>${escapeHtml(businessName)}</p>
<p style="font-size:13px;color:#666;margin-top:24px">${escapeHtml(optOut)}</p>
</body></html>`

  return {
    subject: reviewSubject(businessName),
    text: `${reviewMessage(options)}\n\n${optOut}`,
    html,
  }
}

/** WhatsApp link with the message typed. Without a usable number WhatsApp lets the sender pick a contact. */
export function whatsappShareUrl(message: string, phone?: string): string {
  const number = phone ? normalizePhone(phone) : null
  return `https://wa.me/${number ?? ''}?text=${encodeURIComponent(message)}`
}

/** mailto link with subject and body filled in. */
export function mailtoUrl({ email, subject, message }: { email?: string; subject: string; message: string }): string {
  const to = email?.trim() ?? ''
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
}
