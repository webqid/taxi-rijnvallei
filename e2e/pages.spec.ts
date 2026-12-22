import { test, expect } from '@playwright/test'
import { SITE } from '../lib/config/site'

const LANDING_PAGES = [
  { path: '/taxi-ede', heading: 'Taxi in Ede' },
  { path: '/taxi-wageningen', heading: 'Taxi in Wageningen' },
  { path: '/taxi-bennekom', heading: 'Taxi in Bennekom' },
  { path: '/taxi-veenendaal', heading: 'Taxi in Veenendaal' },
  { path: '/taxi-lunteren', heading: 'Taxi in Lunteren' },
  { path: '/taxi-barneveld', heading: 'Taxi in Barneveld' },
  { path: '/taxi-arnhem', heading: 'Taxi naar Arnhem' },
  { path: '/taxi-renkum', heading: 'Taxi in Renkum' },
  { path: '/taxi-rhenen', heading: 'Taxi in Rhenen' },
  { path: '/taxi-schiphol', heading: 'Taxi naar Schiphol voor een vaste prijs' },
  { path: '/zakelijk-vervoer', heading: 'Zakelijk taxivervoer in Ede, Wageningen en omgeving' },
  { path: '/tarieven', heading: 'Taxitarieven in Ede, Wageningen en omgeving' },
  { path: '/werkgebied', heading: 'Taxi in Ede, Wageningen en de hele Rijnvallei' },
  { path: '/over-ons', heading: 'Over Taxi Rijnvallei' },
]

test.describe('Landing pages', () => {
  for (const { path, heading } of LANDING_PAGES) {
    test(`${path} has its own heading, canonical URL and call to action`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://taxirijnvallei.nl${path}`
      )
      await expect(page.locator('a[data-cta^="call-"]').first()).toHaveAttribute('href', 'tel:+31317844466')
    })
  }

  test('unknown slugs render a noindex landing page', async ({ page }) => {
    await page.goto('/taxi-doorwerth')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Taxi Doorwerth')
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached()
  })

  test('local pages link to each other through client-side navigation', async ({ page }) => {
    await page.goto('/taxi-ede')
    await page.getByRole('navigation', { name: 'Taxi in andere plaatsen' }).getByRole('link', { name: 'Bennekom' }).click()
    await expect(page).toHaveURL(/\/taxi-bennekom$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Taxi in Bennekom')
  })
})

test.describe('Photos on the local pages', () => {
  for (const [path, alts] of [
    ['/taxi-ede', ['Bloeiende heide bij zonsopkomst', 'Entree van het Kröller-Müller Museum', 'beeldentuin', 'Ziekenhuis Gelderse Vallei in Ede']],
    ['/taxi-wageningen', ['Wageningen Campus van Wageningen University', 'Ziekenhuis Gelderse Vallei in Ede', 'Ziekenhuis Rijnstate in Arnhem']],
    ['/taxi-veenendaal', ['Ziekenhuis Gelderse Vallei in Ede']],
    ['/taxi-arnhem', ['Entree van Ziekenhuis Rijnstate in Arnhem', 'Station Arnhem Centraal']],
    ['/taxi-schiphol', ['De ingang van Amsterdam Airport Schiphol']],
  ] as const) {
    test(`${path} shows its photos`, async ({ page }) => {
      await page.goto(path)
      for (const alt of alts) {
        const image = page.getByRole('img', { name: new RegExp(alt) })
        await image.scrollIntoViewIfNeeded()
        await expect(image).toBeVisible()
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
      }
    })
  }
})

test.describe('About us and languages', () => {
  test('/over-ons shows the three cars of the fleet in a carousel', async ({ page }) => {
    await page.goto('/over-ons')
    const carousel = page.getByRole('region', { name: "Foto's van ons wagenpark" })
    await expect(carousel.getByRole('listitem')).toHaveCount(3)
    for (const image of await carousel.getByRole('img').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
    }
  })

  test('the home page hero opens with the fleet photos, and only the first loads eagerly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const hero = page.locator('#hero')
    const photos = hero.getByRole('region', { name: "Foto's van ons wagenpark" }).getByRole('img')
    await expect(photos).toHaveCount(3)
    await expect(photos.nth(0)).toHaveAttribute('loading', 'eager')
    await expect(photos.nth(1)).toHaveAttribute('loading', 'lazy')
    // Edge to edge on a phone, with the heading and the start of the booking box on the first screen.
    expect((await photos.nth(0).boundingBox())!.width).toBe(390)
    await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 })
    await expect(hero.getByRole('heading', { name: 'Waar wilt u naartoe?' })).toBeInViewport({ ratio: 1 })
    await hero.getByRole('button', { name: 'Foto 2' }).click()
    await expect(hero.getByRole('button', { name: 'Foto 2' })).toHaveAttribute('aria-current', 'true')
  })

  test('the hero carousel plays by itself every 3 seconds until it is paused', async ({ page }) => {
    await page.goto('/')
    const carousel = page.getByRole('region', { name: "Foto's van ons wagenpark" })
    const current = carousel.locator('button[aria-current="true"]')
    await expect(current).toHaveAccessibleName('Foto 2', { timeout: 6000 })
    const start = Date.now()
    await expect(current).toHaveAccessibleName('Foto 3', { timeout: 6000 })
    expect(Date.now() - start).toBeGreaterThan(2500)
    await expect(current).toHaveAccessibleName('Foto 1', { timeout: 6000 })

    await carousel.getByRole('button', { name: 'Diavoorstelling pauzeren' }).click()
    await page.waitForTimeout(4500)
    await expect(current).toHaveAccessibleName('Foto 1')
    // Play works at once, although the mouse and the focus are still on the button.
    await carousel.getByRole('button', { name: 'Diavoorstelling afspelen' }).click()
    await expect(current).toHaveAccessibleName('Foto 2', { timeout: 6000 })
  })

  test('the hero carousel waits under the mouse and stops after picking a photo', async ({ page }) => {
    await page.goto('/')
    const carousel = page.getByRole('region', { name: "Foto's van ons wagenpark" })
    const current = carousel.locator('button[aria-current="true"]')
    await carousel.getByRole('img').first().hover()
    await page.waitForTimeout(4500)
    await expect(current).toHaveAccessibleName('Foto 1')
    await carousel.getByRole('button', { name: 'Foto 3' }).click()
    await expect(carousel.getByRole('button', { name: 'Diavoorstelling afspelen' })).toBeVisible()
    await page.mouse.move(5, 5)
    await page.waitForTimeout(4500)
    await expect(current).toHaveAccessibleName('Foto 3')
  })

  test('the hero carousel does not play by itself with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const carousel = page.getByRole('region', { name: "Foto's van ons wagenpark" })
    await expect(carousel.getByRole('button', { name: 'Diavoorstelling afspelen' })).toBeVisible()
    await page.waitForTimeout(4500)
    await expect(carousel.locator('button[aria-current="true"]')).toHaveAccessibleName('Foto 1')
  })

  for (const width of [1280, 1440, 1920]) {
    test(`at ${width}px the hero photo and heading line up with the booking box`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const box = (await page.locator('#boeken').boundingBox())!
      const photo = (await page.getByRole('region', { name: "Foto's van ons wagenpark" }).boundingBox())!
      const lead = (await page.locator('#hero p', { hasText: 'Vaste tarieven' }).boundingBox())!
      expect(Math.abs(photo.y - box.y)).toBeLessThanOrEqual(1)
      expect(Math.abs(lead.y + lead.height - (box.y + box.height))).toBeLessThanOrEqual(1)
    })
  }

  test('the fleet carousel moves with the arrows and the dots', async ({ page }) => {
    await page.goto('/over-ons')
    const carousel = page.getByRole('region', { name: "Foto's van ons wagenpark" })
    const dot = (n: number) => carousel.getByRole('button', { name: `Foto ${n}`, exact: true })
    await carousel.scrollIntoViewIfNeeded()
    await expect(dot(1)).toHaveAttribute('aria-current', 'true')
    await carousel.getByRole('button', { name: 'Volgende foto' }).click()
    await expect(dot(2)).toHaveAttribute('aria-current', 'true')
    await dot(3).click()
    await expect(dot(3)).toHaveAttribute('aria-current', 'true')
    // From the last photo, "Volgende" goes back to the first.
    await carousel.getByRole('button', { name: 'Volgende foto' }).click()
    await expect(dot(1)).toHaveAttribute('aria-current', 'true')
    await carousel.getByRole('button', { name: 'Vorige foto' }).click()
    await expect(dot(3)).toHaveAttribute('aria-current', 'true')
  })

  test('"Over ons" is in the main navigation and the footer', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await expect(page.getByRole('banner').getByRole('link', { name: 'Over ons' })).toBeVisible()
    await expect(page.getByRole('contentinfo').locator('a[href="/over-ons"]')).toBeVisible()
  })

  test('the home page and the landing pages name the six languages', async ({ page }) => {
    for (const path of ['/', '/taxi-ede', '/over-ons']) {
      await page.goto(path)
      await expect(page.locator('#hero').getByText('Wij spreken', { exact: true })).toBeVisible()
      await expect(page.locator('#hero').getByText('Nederlands, Engels, Russisch, Oekraïens, Pools en Perzisch')).toBeAttached()
    }
  })

  test('the contact section lists each language in its own language', async ({ page }) => {
    await page.goto('/taxi-ede')
    const list = page.locator('#contact').getByRole('list', { name: 'Talen die wij spreken' })
    await expect(list.getByRole('listitem')).toHaveCount(6)
    await expect(list.locator('[lang="ru"]')).toHaveText('Русский')
    await expect(list.locator('[lang="uk"]')).toHaveText('Українська')
    await expect(list.locator('[lang="fa"]')).toHaveAttribute('dir', 'rtl')
  })

  test('the structured data lists the languages', async ({ page }) => {
    await page.goto('/')
    const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!)
    expect(schema.knowsLanguage).toEqual(['nl', 'en', 'ru', 'uk', 'pl', 'fa'])
  })
})

test.describe('Unknown URLs', () => {
  for (const path of ['/wp-login.php', '/xmlrpc.php', '/.env', `/taxi-${'a'.repeat(80)}`]) {
    test(`${path} returns a real 404`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 })
      expect(response.status()).toBe(404)
      expect(await response.text()).toContain('Pagina niet gevonden')
    })
  }

  test('a capitalised slug redirects to the lowercase URL, keeping the query', async ({ request }) => {
    const response = await request.get('/Taxi-Ede?utm_source=google', { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe('/taxi-ede?utm_source=google')
  })

  test('a valid unknown slug is a noindex landing page', async ({ request }) => {
    const response = await request.get('/taxi-testplaats-e2e')
    expect(response.status()).toBe(200)
    expect(await response.text()).toContain('noindex')
  })

  test('the words in a made-up URL never appear on the page', async ({ page }) => {
    await page.goto('/verzonnen-tekst-e2e')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Uw taxi in Ede, Wageningen en omgeving')
    await expect(page).not.toHaveTitle(/verzonnen/i)
    await expect(page.getByText(/verzonnen/i)).toHaveCount(0)
  })

  test('an old WordPress page redirects permanently to its new page', async ({ request }) => {
    const response = await request.get('/goedkope-schiphol-taxi', { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe('/taxi-schiphol')
  })

  // `next dev` never caches pages: run with E2E_PRODUCTION=1 against `next start`.
  test('a valid unknown slug is cached after its first visit', async ({ request }) => {
    test.skip(!process.env.E2E_PRODUCTION, 'Needs a production build (E2E_PRODUCTION=1)')
    await request.get('/taxi-testplaats-cache')
    await request.get('/taxi-testplaats-cache')
    const response = await request.get('/taxi-testplaats-cache')
    expect(response.headers()['x-nextjs-cache']).toBe('HIT')
    expect(response.headers()['cache-control']).toMatch(/s-maxage=\d+/)
  })
})

test.describe('Price calculator hidden', () => {
  test.skip(SITE.features.priceCalculator, 'The price calculator is enabled')

  test('/bereken redirects to the home page', async ({ page }) => {
    await page.goto('/bereken')
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Uw taxi in Ede, Wageningen en omgeving')
  })

  test("no page links to the calculator, but the owner's route prices stay", async ({ page }) => {
    for (const path of ['/', '/taxi-ede', '/taxi-schiphol', '/zakelijk-vervoer']) {
      await page.goto(path)
      await expect(page.locator('a[href="/bereken"]')).toHaveCount(0)
    }
    await page.goto('/taxi-bennekom')
    await expect(page.getByRole('heading', { name: /Wat kost een taxi in Bennekom/ })).toBeVisible()
    await expect(page.locator('#prijzen').getByText('€30–€45')).toBeVisible()
    await expect(page.locator('#prijzen').getByText(/ca\. €/)).toHaveCount(0)
  })

  test('the sitemap does not list the calculator', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text()
    expect(sitemap).not.toContain('/bereken')
    expect(sitemap).toContain('/taxi-ede')
  })
})

test.describe('Mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('shows the call bar with phone and WhatsApp', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('a[data-cta="call-bar"]')).toBeVisible()
    await expect(page.locator('a[data-cta="call-bar"]')).toHaveAttribute('href', 'tel:+31317844466')
    await expect(page.locator('a[data-cta="whatsapp-bar"]')).toHaveAttribute('href', /^https:\/\/wa\.me\/31647145342\?text=/)
  })
})

test('/review redirects to Google', async ({ request }) => {
  const response = await request.get('/review', { maxRedirects: 0 })
  expect(response.status()).toBe(307)
  expect(response.headers().location).toMatch(/^https:\/\/(search\.google\.com|www\.google\.com|g\.page)\//)
})

test.describe('Floating WhatsApp button', () => {
  const floating = 'a[data-cta="whatsapp-floating"]'

  test('appears after scrolling past the top WhatsApp button and stays visible further down', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/taxi-schiphol')
    await expect(page.locator(floating)).toBeHidden()

    await page.locator('#faq').scrollIntoViewIfNeeded()
    await expect(page.locator(floating)).toBeVisible()
    // Keeps the page's own message (airport).
    await expect(page.locator(floating)).toHaveAttribute('href', /luchthaven/)

    await page.locator('[data-cta="whatsapp-contact"]').scrollIntoViewIfNeeded()
    await expect(page.locator(floating)).toBeVisible()

    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(page.locator(floating)).toBeHidden()
  })

  test('appears on the home page once the booking box is out of view', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await expect(page.locator(floating)).toBeHidden()
    await page.locator('#airport').scrollIntoViewIfNeeded()
    await expect(page.locator(floating)).toBeVisible()
  })

  test('stays hidden on phones, which have the call bar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.locator('#faq').scrollIntoViewIfNeeded()
    await expect(page.locator(floating)).toBeHidden()
    await expect(page.locator('a[data-cta="whatsapp-bar"]')).toBeVisible()
  })
})

test.describe('External links', () => {
  for (const path of ['/', '/taxi-ede', '/taxi-schiphol', '/tarieven']) {
    test(`${path}: external links open in a new window`, async ({ page }) => {
      await page.goto(path)
      // /review redirects to Google, so it counts as external.
      const links = await page.locator('a[href^="http"], a[href="/review"]').evaluateAll((anchors) =>
        anchors
          .map((a) => a as HTMLAnchorElement)
          .filter((a) => a.getAttribute('href') === '/review' || new URL(a.href).origin !== location.origin)
          .map((a) => ({ href: a.href, target: a.target, rel: a.rel })),
      )
      expect(links.length).toBeGreaterThan(0)
      for (const link of links) {
        expect(link.target, link.href).toBe('_blank')
        expect(link.rel, link.href).toContain('noopener')
      }
    })
  }
})

test.describe('Search engine files and legal pages', () => {
  test('the sitemap lists every landing page with an accurate lastmod and no priorities', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text()
    for (const path of ['/taxi-renkum', '/taxi-rhenen', '/privacybeleid', '/algemene-voorwaarden', '/werkgebied']) {
      expect(xml).toContain(`https://taxirijnvallei.nl${path}`)
    }
    expect(xml).toContain('<lastmod>')
    expect(xml).not.toContain('<priority>')
    expect(xml).not.toContain('<changefreq>')
  })

  test('/llms.txt describes the business and its prices as plain text', async ({ request }) => {
    const response = await request.get('/llms.txt')
    expect(response.headers()['content-type']).toContain('text/plain')
    const text = await response.text()
    expect(text).toContain('# Taxi Rijnvallei')
    expect(text).toContain('/taxi-renkum')
    expect(text).toContain('€')
  })

  test('/logo.png is a PNG and is the logo in the structured data', async ({ request, page }) => {
    const response = await request.get('/logo.png')
    expect(response.headers()['content-type']).toBe('image/png')
    await page.goto('/')
    const schema = await page.locator('script[type="application/ld+json"]').first().textContent()
    expect(JSON.parse(schema!).logo).toBe('https://taxirijnvallei.nl/logo.png')
  })

  test('the structured data links the Google Business Profile', async ({ page }) => {
    await page.goto('/')
    const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!)
    expect(schema.sameAs[0]).toMatch(/^https:\/\/www\.google\.com\/maps\?cid=\d+$/)
  })

  for (const path of ['/taxi-ede', '/taxi-schiphol', '/taxi-renkum']) {
    test(`${path} has its own share image`, async ({ page, request }) => {
      await page.goto(path)
      const url = await page.locator('meta[property="og:image"]').getAttribute('content')
      expect(url).toContain(`${path}/opengraph-image`)
      const image = await request.get(new URL(url!).pathname + new URL(url!).search)
      expect(image.headers()['content-type']).toBe('image/png')
    })
  }

  for (const [path, heading] of [
    ['/privacybeleid', 'Privacybeleid'],
    ['/algemene-voorwaarden', 'Algemene voorwaarden'],
  ]) {
    test(`${path} exists and is linked from the footer`, async ({ page }) => {
      await page.goto('/')
      await expect(page.getByRole('contentinfo').locator(`a[href="${path}"]`)).toBeVisible()
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    })
  }
})

test.describe('Home page stays short', () => {
  test('shows 6 questions and keeps the rest behind "Nog … vragen", still in the HTML', async ({ page }) => {
    await page.goto('/')
    const faq = page.locator('#faq')
    const toggle = faq.getByText(/^Nog \d+ vragen$/)
    await expect(toggle).toBeVisible()
    const hidden = faq.locator('details details, details.group\\/more details')
    expect(await hidden.count()).toBeGreaterThan(0)
    await expect(hidden.first()).toBeHidden()
    await toggle.click()
    await expect(hidden.first()).toBeVisible()
  })

  test('shows three reviews on phones and all of them on larger screens', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const visibleReviews = page.locator('#reviews figure:visible')
    await expect(visibleReviews).toHaveCount(3)
    await page.setViewportSize({ width: 1280, height: 900 })
    await expect(visibleReviews).not.toHaveCount(3)
  })
})
