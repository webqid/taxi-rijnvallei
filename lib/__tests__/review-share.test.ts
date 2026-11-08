import { describe, it, expect } from 'vitest'
import { mailtoUrl, normalizePhone, reviewEmail, reviewMessage, whatsappShareUrl } from '@/lib/review-share'

describe('normalizePhone', () => {
  it('turns Dutch numbers into the WhatsApp format', () => {
    expect(normalizePhone('06 12345678')).toBe('31612345678')
    expect(normalizePhone('06-12345678')).toBe('31612345678')
    expect(normalizePhone('0612345678')).toBe('31612345678')
  })

  it('accepts international notations', () => {
    expect(normalizePhone('+31 6 12345678')).toBe('31612345678')
    expect(normalizePhone('0031612345678')).toBe('31612345678')
    expect(normalizePhone('+32 475 12 34 56')).toBe('32475123456')
  })

  it('drops the (0) of "+31 (0)6", common in e-mail signatures', () => {
    expect(normalizePhone('+31 (0)6 12345678')).toBe('31612345678')
    expect(normalizePhone('0031 (0)6-12345678')).toBe('31612345678')
  })

  it('rejects numbers without a clear country or with too few digits', () => {
    expect(normalizePhone('612345678')).toBeNull()
    expect(normalizePhone('06 123')).toBeNull()
    expect(normalizePhone('')).toBeNull()
    expect(normalizePhone('abc')).toBeNull()
  })
})

describe('reviewMessage', () => {
  const base = { reviewUrl: 'https://taxirijnvallei.nl/review', businessName: 'Taxi Rijnvallei' }

  it('contains the link and the business name', () => {
    const message = reviewMessage(base)
    expect(message).toContain('https://taxirijnvallei.nl/review')
    expect(message.startsWith('Hallo,')).toBe(true)
    expect(message.endsWith('Taxi Rijnvallei')).toBe(true)
  })

  it('greets the customer by name when given', () => {
    expect(reviewMessage({ ...base, name: '  Marieke ' }).startsWith('Hallo Marieke,')).toBe(true)
  })
})

describe('reviewEmail', () => {
  const base = { reviewUrl: 'https://taxirijnvallei.nl/review', businessName: 'Taxi Rijnvallei' }

  it('has the same words as the WhatsApp message, plus how to opt out', () => {
    const email = reviewEmail({ ...base, name: 'Marieke' })
    expect(email.subject).toBe('Hoe was uw rit met Taxi Rijnvallei?')
    expect(email.text.startsWith(reviewMessage({ ...base, name: 'Marieke' }))).toBe(true)
    expect(email.text).toContain('Liever geen e-mail meer van ons? Beantwoord dan dit bericht.')
  })

  it('links the review form in the HTML', () => {
    const { html } = reviewEmail(base)
    expect(html).toContain('<a href="https://taxirijnvallei.nl/review"')
    expect(html).toContain('Schrijf een review op Google')
  })

  it('escapes HTML in the name', () => {
    const { html } = reviewEmail({ ...base, name: '<b>Jan</b>' })
    expect(html).not.toContain('<b>Jan</b>')
    expect(html).toContain('Hallo &#60;b&#62;Jan&#60;/b&#62;,')
  })
})

describe('share links', () => {
  it('opens WhatsApp with the number and the encoded message', () => {
    const url = whatsappShareUrl('Hallo & dank', '06 12345678')
    expect(url).toBe('https://wa.me/31612345678?text=Hallo%20%26%20dank')
  })

  it('opens the WhatsApp contact picker without a usable number', () => {
    expect(whatsappShareUrl('Hoi')).toBe('https://wa.me/?text=Hoi')
    expect(whatsappShareUrl('Hoi', 'onzin')).toBe('https://wa.me/?text=Hoi')
  })

  it('builds a mailto link with subject and body', () => {
    const url = mailtoUrl({ email: ' klant@example.nl ', subject: 'Hoe was uw rit?', message: 'Regel 1\nRegel 2' })
    expect(url).toBe('mailto:klant@example.nl?subject=Hoe%20was%20uw%20rit%3F&body=Regel%201%0ARegel%202')
  })

  it('opens a blank e-mail when no address is given', () => {
    expect(mailtoUrl({ subject: 's', message: 'm' })).toBe('mailto:?subject=s&body=m')
  })
})
