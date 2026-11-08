import { z } from 'zod'
import { SITE } from '@/lib/config/site'

/**
 * Contact form message: validation and the e-mail sent to the company.
 * Pure functions, so they are unit tested without sending anything.
 */

export const contactMessageSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .min(6)
    .max(30)
    .regex(/^[0-9+()\-\s.]+$/),
  email: z.email().max(200),
  message: z.string().trim().max(5000).default(''),
  /** Page the form was sent from, such as "/taxi-ede": shows which landing page brings leads. */
  page: z
    .string()
    .max(200)
    .regex(/^\/[^\s]*$/)
    .default('/'),
  /** Ride details from the price calculator, as label → value. */
  booking: z
    .record(z.string().max(40), z.string().max(300))
    .refine((fields) => Object.keys(fields).length <= 12)
    .optional(),
  /**
   * Honeypot: hidden from visitors, so only bots fill it in. It is accepted
   * here, so the action can drop the message while telling the bot it worked.
   */
  botcheck: z.string().max(500).optional(),
})

export type ContactMessage = z.infer<typeof contactMessageSchema>

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

export function buildContactEmail(message: ContactMessage) {
  const subject = message.booking
    ? `Nieuwe reservering van ${message.name}`
    : `Nieuw bericht via ${new URL(SITE.url).hostname} van ${message.name}`

  const rows: [string, string][] = [
    ['Naam', message.name],
    ['Telefoon', message.phone],
    ['E-mail', message.email],
    ...Object.entries(message.booking ?? {}),
    [message.booking ? 'Opmerkingen' : 'Bericht', message.message || '-'],
    ['Pagina', `${SITE.url}${message.page === '/' ? '' : message.page}`],
  ]

  const text = [
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Beantwoord deze e-mail om de klant te mailen, of bel het telefoonnummer hierboven.',
  ].join('\n')

  const html = `<!doctype html><html><body style="font-family:system-ui,sans-serif;font-size:15px;color:#171717">
<h2 style="margin:0 0 16px">${escapeHtml(subject)}</h2>
<table cellpadding="6" style="border-collapse:collapse">
${rows
  .map(
    ([label, value]) =>
      `<tr><td style="vertical-align:top;color:#666;white-space:nowrap">${escapeHtml(label)}</td><td style="white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
  )
  .join('\n')}
</table>
<p style="color:#666;font-size:13px;margin-top:24px">Beantwoord deze e-mail om de klant te mailen, of bel het telefoonnummer hierboven.</p>
</body></html>`

  return { subject, text, html }
}
