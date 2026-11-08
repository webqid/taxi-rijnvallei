/**
 * Helpers for sending a customer the review link by WhatsApp or e-mail
 * (page /review-link). Pure functions, no site config, so they stay small in
 * the client bundle and are easy to test.
 */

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

/** The message: short, friendly and the same for every customer (no filtering on how happy they were). */
export function reviewMessage({ reviewUrl, businessName, name }: { reviewUrl: string; businessName: string; name?: string }) {
  const greeting = name?.trim() ? `Hallo ${name.trim()},` : 'Hallo,'
  return [
    greeting,
    '',
    `Bedankt dat u met ${businessName} bent meegereden! Hoe was uw rit? Een korte review op Google helpt andere reizigers en ons enorm. Het kost maar een minuutje:`,
    reviewUrl,
    '',
    `Hartelijk dank!`,
    businessName,
  ].join('\n')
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
