/**
 * Sends e-mail through Resend (https://resend.com), for the Server Actions in
 * lib/actions. Only import it from server code: it reads the API key.
 *
 * Environment variables (set them in the hosting dashboard as well):
 * - RESEND_API_KEY: API key with permission to send.
 * - FROM_EMAIL: sender on a domain verified in Resend, e.g. "website@taxirijnvallei.nl".
 * - CONTACT_DRY_RUN=1: log every e-mail instead of sending it (tests, local work).
 */

export interface Email {
  /** Display name for FROM_EMAIL, unless FROM_EMAIL already has one ("Naam <adres>"). */
  fromName: string
  to: string
  replyTo?: string
  subject: string
  text: string
  html: string
}

/**
 * Sends the e-mail. Returns false when it was not sent: the settings are
 * missing or Resend refused it. The reason is logged, never shown to visitors.
 */
export async function sendEmail(email: Email, label: string): Promise<boolean> {
  if (process.env.CONTACT_DRY_RUN === '1') {
    console.info(`[${label}] dry run, not sent to ${email.to}: ${email.subject}\n${email.text}`)
    return true
  }

  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.FROM_EMAIL
  if (!apiKey || !from) {
    console.error(`[${label}] RESEND_API_KEY or FROM_EMAIL is not set; e-mail not sent.`)
    return false
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: from.includes('<') ? from : `${email.fromName} <${from}>`,
        to: [email.to],
        ...(email.replyTo && { reply_to: email.replyTo }),
        subject: email.subject,
        text: email.text,
        html: email.html,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      console.error(`[${label}] Resend answered ${response.status}: ${await response.text()}`)
      return false
    }
    return true
  } catch (error) {
    console.error(`[${label}] Sending via Resend failed`, error)
    return false
  }
}
