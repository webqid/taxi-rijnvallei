import { describe, expect, it } from 'vitest'
import { buildContactEmail, contactMessageSchema } from '@/lib/contact-email'

const valid = {
  name: 'Jan de Tester',
  phone: '06 12345678',
  email: 'jan@test.nl',
  message: 'Dit is een testbericht',
  page: '/taxi-ede',
}

describe('contactMessageSchema', () => {
  it('accepts a normal message', () => {
    expect(contactMessageSchema.safeParse(valid).success).toBe(true)
  })

  it.each([
    ['an empty name', { name: ' ' }],
    ['an invalid e-mail address', { email: 'invalid-email' }],
    ['letters in the phone number', { phone: 'bel me maar' }],
    ['a page that is not a path', { page: 'https://evil.example' }],
    ['a very long message', { message: 'x'.repeat(5001) }],
    ['too many booking fields', { booking: Object.fromEntries(Array.from({ length: 13 }, (_, i) => [`f${i}`, 'x'])) }],
  ])('rejects %s', (_, change) => {
    expect(contactMessageSchema.safeParse({ ...valid, ...change }).success).toBe(false)
  })

  it('lets a filled-in honeypot through, so the action can drop it silently', () => {
    const parsed = contactMessageSchema.safeParse({ ...valid, botcheck: 'spam' })
    expect(parsed.success).toBe(true)
    expect(parsed.data?.botcheck).toBe('spam')
  })
})

describe('buildContactEmail', () => {
  it('builds a contact e-mail with every field and the landing page', () => {
    const email = buildContactEmail(contactMessageSchema.parse(valid))
    expect(email.subject).toBe('Nieuw bericht via taxirijnvallei.nl van Jan de Tester')
    expect(email.text).toContain('Telefoon: 06 12345678')
    expect(email.text).toContain('Bericht: Dit is een testbericht')
    expect(email.text).toContain('Pagina: https://taxirijnvallei.nl/taxi-ede')
  })

  it('builds a reservation e-mail with the ride details', () => {
    const email = buildContactEmail(
      contactMessageSchema.parse({ ...valid, booking: { Van: 'Wageningen', Naar: 'Schiphol', Prijs: '€ 150,00' } }),
    )
    expect(email.subject).toBe('Nieuwe reservering van Jan de Tester')
    expect(email.text).toContain('Van: Wageningen')
    expect(email.text).toContain('Opmerkingen: Dit is een testbericht')
  })

  it('escapes HTML from the visitor', () => {
    const email = buildContactEmail(contactMessageSchema.parse({ ...valid, message: '<script>alert(1)</script>' }))
    expect(email.html).not.toContain('<script>')
    expect(email.html).toContain('&#60;script&#62;')
  })
})
