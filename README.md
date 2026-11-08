# Taxi Rijnvallei

Website for Taxi Rijnvallei, a taxi company in Ede, Wageningen and the surrounding Rijnvallei region (Netherlands).

## Pages

| URL | Purpose |
| --- | --- |
| `/` | Home: booking box (destination tiles with prices, sends the ride via WhatsApp), popular rides, airport fares, reviews, how it works, work area, FAQ, contact |
| `/taxi-ede`, `/taxi-wageningen`, `/taxi-bennekom`, `/taxi-veenendaal`, `/taxi-lunteren`, `/taxi-barneveld`, `/taxi-renkum`, `/taxi-rhenen`, `/taxi-arnhem` | Local landing pages with local text, the owner's fixed route prices, fixed airport fares and a local FAQ |
| `/taxi-schiphol` | Airport landing page: fixed fares per region, free waiting time, how pickup works |
| `/werkgebied` | Overview of all places with their cheapest prices; the "Werkgebied" menu points here |
| `/tarieven` | All fixed route prices, taximeter rates, airport fares per region, price FAQ |
| `/zakelijk-vervoer` | Business transport: invoicing, account requests |
| `/bereken` | Price calculator with reservation request. **Hidden** (redirects to `/`) while `SITE.features.priceCalculator` is `false` |
| `/review` | Redirects to the Google review form (short link for cards and WhatsApp) |
| `/review-link` | For the owner, not linked and `noindex`: send the review link to a customer by WhatsApp or e-mail with one click, plus a QR code to print |
| `/[slug]` | Fallback for any other one-segment URL (older ad landing pages), `noindex`. The URL never becomes page text: `/taxi-doorwerth` gets "Taxi Doorwerth" because Doorwerth is in the fare regions or `SECONDARY_AREAS`; any other slug gets a general heading |

## Editing content

Business details, prices and texts live in `lib/config`, not in the components:

| File | What |
| --- | --- |
| `site.ts` | Phone numbers, WhatsApp, addresses, KvK, GTM ID, Google review and Maps links |
| `pricing.ts` | Taximeter rates, night surcharge, minimum fare |
| `airport-fares.ts` | Fixed airport fares per region, waiting time, conditions |
| `route-examples.ts` | The owner's fixed route prices (single trip), with distance and driving time. Only the owner's own prices: no estimates |
| `locations.ts` | Text, routes and FAQ of the local landing pages |
| `reviews.ts` | Real customer reviews and the Google rating (empty until filled in) |
| `faq-data.ts` | FAQ texts for the home, airport and business pages |

The FAQ answers, page titles and structured data read prices from these files, so a price change is made in one place.

### Reviews

- **Public:** the "Schrijf een review op Google" button in the reviews section and the "Schrijf een review" link in the footer point to `/review`, which redirects to the Google review form.
- **Set the form link** in `lib/config/site.ts`: paste the link from Google Business Profile (Reviews › Vraag om reviews, looks like `https://g.page/r/…/review`) in `googleReviewUrl`, or set `googlePlaceId`. Until one is set, `/review` opens Google Maps and `/review-link` shows a warning. A redeploy is needed after changing it.
- **Owner:** `/review-link?sleutel=<REVIEW_LINK_KEY>` (bookmark it, or add it to the home screen of the phone): type the customer's name and phone number or e-mail address. "Stuur via WhatsApp" opens WhatsApp with the message ready; "Stuur via e-mail" sends the e-mail straight away via Resend (`lib/actions/review-request.ts`), and replies go to `SITE.email`. It also has the QR code for a card or sticker. Customer details are not stored.
- **The key:** sending e-mail needs `REVIEW_LINK_KEY` (any long random string, `openssl rand -hex 16`) in the hosting environment, and the owner opens the link with `?sleutel=` once per device; the page remembers it. A Server Action is a public endpoint, so without the key anyone could make the site e-mail any address. Without a valid key the page sends nothing and offers the mail app instead.
- The message goes to every customer alike. Do not ask only happy customers or offer a reward: Google does not allow it.

### Navigation

- **Header:** Luchthaven · Zakelijk · Tarieven · Werkgebied ▾ (a menu with every place; the label itself opens `/werkgebied`), the phone number and "Reserveren". The current page is marked (`aria-current`).
- **"Reserveren"** goes to the booking box on the home page and to the contact form of the page you are on; from other pages (the 404 page) to the home page's contact form. See `reserveTarget` in `lib/navigation.ts`.
- **Place switcher** under the hero of every city page, and "Alle plaatsen" in the footer.
- Places are listed once, in `LOCATIONS` (`lib/config/locations.ts`); the header, switcher, footer, overview and sitemap all read it. A new place needs only a new entry and a page folder with `page.tsx` and `opengraph-image.tsx` (copy an existing one).
- The parts of the header that read the URL (`usePathname`) sit in `<Suspense>` with a static fallback: on `/[slug]` the URL is known at request time only.

### Price calculator

The calculator is hidden. `SITE.features.priceCalculator` in `site.ts` is `false`, so no page links to it, `/bereken` redirects to the home page, the sitemap leaves it out and the texts don't mention it. The route prices stay. Set the switch to `true` to bring it back; the calculator e2e tests then run again.

### Call tracking

Every phone number is rendered through `components/contact-links.tsx`, with the number in its own text node exactly as in `SITE.phone.display` (`0317-844466`). Google Ads "calls from website" conversion tracking (set up in GTM) can therefore replace it with a forwarding number. Calls to action carry a `data-cta` attribute (`call-hero`, `whatsapp-bar`, ...) for GTM click triggers, and successful form submissions push a GA4 `generate_lead` event to the data layer.

### Cookies

Cookie consent is handled by Cookiebot, loaded by the Cookiebot tag in Google Tag Manager. That tag sets the Google Consent Mode defaults ("denied", or a returning visitor's stored choice) and updates them when the visitor chooses; the site has no consent code of its own. "Cookie-instellingen" in the footer (`components/cookie-settings-button.tsx`) calls `Cookiebot.renew()` to show the banner again. Cookiebot's own floating icon is hidden in `app/globals.css`, because on phones it covered the "Bel direct" button.

## Search engines

- `app/sitemap.ts`: one `lastmod` per page. Change the date of a page when its content changes; Google ignores `lastmod` when it is not accurate. No `priority`/`changefreq` (Google ignores them).
- `app/robots.ts` allows everything except `/api/`. `/llms.txt` (`app/llms.txt/route.ts`) is a plain-text summary for AI assistants, built from the same price data as the pages.
- Structured data (`lib/config/structured-data.ts`): logo is `/logo.png` (`app/logo.png/route.tsx`, the steering wheel), `sameAs`/`hasMap` is `SITE.googleMapsUrl`.
- Share images: every local page and `/taxi-schiphol` has its own `opengraph-image` (`lib/og-image.tsx`), generated at build time. A photo is used when a JPEG exists in `OG_PHOTOS`. Every other page uses the site image (`app/opengraph-image.tsx`), which `pageMetadata` in `lib/seo.ts` adds back because a page's `openGraph` replaces the root layout's. Pages with their own image file pass `ownShareImage: true`: Next.js ignores the file when `openGraph.images` is set.
- Old WordPress URLs redirect permanently to their new page (`redirects()` in `next.config.ts`), so their links and rankings carry over. Add the ones you find in Search Console (Pages report).
- `/privacybeleid` and `/algemene-voorwaarden` are plain pages (`components/legal-page.tsx`). Have the owner read them and update the date when something changes.

## Architecture

- [Next.js 16.4](https://nextjs.org/) App Router with [Cache Components](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents) and [Partial Prefetching](https://nextjs.org/docs/app/api-reference/config/next-config-js/partialPrefetching) (`next.config.ts`)
- All marketing pages live in the `app/(site)` route group, whose layout sets `ensureStatic = 'navigation'`: the build fails if a change would make one of them render per request
- `app/[slug]` is the fallback for other one-segment URLs (old ad landing pages). A handful of slugs are prerendered (`generateStaticParams`); any other valid slug is rendered on its first visit and then stored in the ISR cache, so later visits come from the CDN (see the ISR with Cache Components guide)
- `proxy.ts` answers URLs that can never be a page (`/wp-login.php`, `/.env`, ...) with a real 404, because a streamed page cannot change its 200 status afterwards. Its matcher only covers such URLs, so cached pages never pass through it.
- The footer year is captured with `use cache`, because `new Date()` is not allowed while prerendering
- Geocoding (Nominatim) and routing (OSRM) results are cached with `use cache: remote` (`lib/services`), shared between server instances where the platform provides a remote cache handler
- React 19.3, Tailwind CSS 4, TypeScript, Radix UI primitives, TanStack Query (price calculator only), Zod, Leaflet

The Next.js documentation for the installed version is in `node_modules/next/dist/docs/`.

## Getting started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Only the contact form needs environment variables: copy `.env.example` to `.env.local` and fill it in, or set `CONTACT_DRY_RUN=1` to log messages instead of sending them.

## Scripts

```bash
pnpm dev          # Development server
pnpm build        # Production build (includes type checking)
pnpm start        # Production server
pnpm lint         # ESLint (flat config, eslint.config.mjs)
pnpm typecheck    # TypeScript
pnpm test         # Unit tests (Vitest, watch mode)
pnpm test:unit    # Unit tests once
pnpm test:e2e     # E2E tests (Playwright)
```

## Testing

- **Unit tests** (`__tests__` folders in `lib`): pricing, fixed airport fares, night and weekend surcharges, route prices, the contact e-mail and the review link. Times are tested in Dutch time, independent of the machine's time zone.
- **E2E tests** (`e2e/`): price calculator, contact and reservation forms, landing pages, mobile call bar, `/review`. The contact form runs in dry-run mode (`CONTACT_DRY_RUN=1`, set by `playwright.config.ts`; set it yourself on a server you pass as `BASE_URL`), so the tests never send real e-mails. The calculator tests use the real Nominatim and OSRM services. Set `BASE_URL` to test a server that is already running, and `E2E_PRODUCTION=1` as well when that is a production build (`next start`), which enables the caching test.

## API routes

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/geocode` | GET | Address suggestions (Nominatim), rate limited |
| `/api/quote` | POST | Route (OSRM) and price, with fixed fares for airport rides, rate limited |

The contact form calls a Server Action (`lib/actions/contact.ts`) that e-mails the company via [Resend](https://resend.com). It needs `RESEND_API_KEY`, `FROM_EMAIL` (an address on a domain verified in Resend) and optionally `CONTACT_EMAIL` (default: `SITE.email`), locally in `.env.local` and in the hosting environment. Input is validated (`lib/contact-email.ts`), a honeypot field stops simple bots and each IP address can send 5 messages per 10 minutes.

The review e-mail from `/review-link` (`lib/actions/review-request.ts`) uses the same Resend settings and also needs `REVIEW_LINK_KEY` (see Reviews). Both actions send through `lib/email.ts`; `CONTACT_DRY_RUN=1` logs every e-mail instead of sending it.

## Pricing

- **Standard taxi** (1–4 passengers): €4.15 base + €3.05/km + €0.50/min
- **Large taxi** (5–8 passengers): €8.44 base + €3.85/km + €0.57/min
- **Night surcharge**: 15% (22:00–06:00, Dutch time)
- **Luggage surcharge**: €2.50
- **Minimum fare**: €12.00
- **Airport rides** between a fare region and an airport use the fixed fares from `airport-fares.ts` (1–4 passengers, no stopovers)

## Branch

The default branch is `main`.
