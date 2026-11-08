import { test, expect } from '@playwright/test'

test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

// Must match the server's REVIEW_LINK_KEY (playwright.config.ts sets it for `pnpm dev`).
const REVIEW_LINK_KEY = process.env.REVIEW_LINK_KEY ?? 'e2e-sleutel'

test.describe('Reviews', () => {
  test('the reviews section has a clear review link to Google, opening in a new window', async ({ page }) => {
    await page.goto('/taxi-ede')
    const link = page.locator('#reviews').getByRole('link', { name: 'Schrijf een review op Google' })
    await expect(link).toHaveAttribute('href', '/review')
    await expect(link).toHaveAttribute('target', '_blank')
  })

  test('/review redirects to Google', async ({ request }) => {
    const response = await request.get('/review', { maxRedirects: 0 })
    expect(response.status()).toBe(307)
    expect(response.headers().location).toMatch(/^https:\/\/(www|search)\.google\.com\/|^https:\/\/g\.page\//)
  })
})

test.describe('Review-link page for the owner', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/review-link')
  })

  test('is kept out of search engines and the sitemap', async ({ page, request }) => {
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached()
    const sitemap = await (await request.get('/sitemap.xml')).text()
    expect(sitemap).not.toContain('review-link')
  })

  test('builds a WhatsApp link with the number and the message', async ({ page }) => {
    await page.getByLabel(/Naam klant/).fill('Marieke')
    await page.getByLabel(/Mobiel nummer/).fill('06 12345678')

    const href = (await page.getByRole('link', { name: 'Stuur via WhatsApp' }).getAttribute('href')) ?? ''
    const url = new URL(href)
    expect(url.origin + url.pathname).toBe('https://wa.me/31612345678')
    const text = url.searchParams.get('text') ?? ''
    expect(text).toContain('Hallo Marieke,')
    expect(text).toContain('https://taxirijnvallei.nl/review')
    await expect(page.getByLabel('Voorbeeld van het bericht')).toContainText('Hallo Marieke,')
  })

  test('opens the WhatsApp contact picker when no number is given, and flags a bad number', async ({ page }) => {
    const whatsapp = page.getByRole('link', { name: 'Stuur via WhatsApp' })
    await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/)
    await page.getByLabel(/Mobiel nummer/).fill('12345')
    await expect(page.getByText('Dit nummer herkennen we niet')).toBeVisible()
    await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/)
  })

  // The server runs with CONTACT_DRY_RUN=1, so these e-mails are logged, not sent.
  test('sends the e-mail from the site with the key from the link', async ({ page }) => {
    await page.goto(`/review-link?sleutel=${REVIEW_LINK_KEY}`)
    await page.getByLabel(/Naam klant/).fill('Marieke')
    await page.getByLabel(/E-mailadres/).fill('klant@example.com')
    await page.getByRole('button', { name: 'Stuur via e-mail' }).click()
    await expect(page.locator('main').getByRole('status')).toHaveText('E-mail verstuurd naar klant@example.com.')
  })

  test('remembers the key, so the page also sends when opened without it', async ({ page }) => {
    // First use with the key in the link, as the owner's bookmark does.
    await page.goto(`/review-link?sleutel=${REVIEW_LINK_KEY}`)
    await page.getByLabel(/E-mailadres/).fill('klant@example.com')
    await page.getByRole('button', { name: 'Stuur via e-mail' }).click()
    await expect(page.locator('main').getByRole('status')).toHaveText('E-mail verstuurd naar klant@example.com.')

    await page.goto('/review-link')
    await page.getByLabel(/E-mailadres/).fill('tweede@example.com')
    await page.getByRole('button', { name: 'Stuur via e-mail' }).click()
    await expect(page.locator('main').getByRole('status')).toHaveText('E-mail verstuurd naar tweede@example.com.')
  })

  test('without the key it sends nothing and offers the mail app', async ({ page }) => {
    await page.getByLabel(/E-mailadres/).fill('klant@example.com')
    await page.getByRole('button', { name: 'Stuur via e-mail' }).click()
    await expect(page.locator('main').getByRole('alert')).toContainText('nog niet ingesteld')
    const href = (await page.getByRole('link', { name: 'via uw mailprogramma' }).getAttribute('href')) ?? ''
    expect(href.startsWith('mailto:klant@example.com?subject=')).toBe(true)
    expect(decodeURIComponent(href)).toContain('https://taxirijnvallei.nl/review')
  })

  test('asks for the e-mail address before sending', async ({ page }) => {
    await page.getByRole('button', { name: 'Stuur via e-mail' }).click()
    await expect(page.locator('main').getByRole('alert')).toContainText('Vul het e-mailadres van de klant in.')
  })

  test('copies the link and the message', async ({ page }) => {
    await page.getByRole('button', { name: 'Kopieer alleen de link' }).click()
    await expect(page.getByRole('button', { name: 'Gekopieerd' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://taxirijnvallei.nl/review')

    await page.getByRole('button', { name: 'Kopieer het bericht' }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Bedankt dat u met Taxi Rijnvallei')
  })

  test('shows a QR code that can be downloaded', async ({ page }) => {
    await expect(page.getByRole('img', { name: /QR-code voor https:\/\/taxirijnvallei.nl\/review/ }).locator('svg')).toBeVisible()
    await expect(page.getByRole('link', { name: /Download de QR-code/ })).toHaveAttribute('download', 'taxi-rijnvallei-review-qr.svg')
  })
})
