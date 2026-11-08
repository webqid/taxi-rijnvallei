import QRCode from 'qrcode'
import { Download, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ReviewShare } from '@/components/review-share'
import { REVIEW_SHORT_URL, SITE, isReviewLinkConfigured } from '@/lib/config/site'
import { pageMetadata } from '@/lib/seo'

// For the owner: not linked from the site and kept out of search results.
export const metadata = pageMetadata({
  title: 'Review-link versturen',
  description: 'Stuur een klant met één klik de link om een review op Google te schrijven.',
  path: '/review-link',
  noIndex: true,
})

export default async function ReviewLinkPage() {
  // Made at build time from our own short link, so the SVG is trusted markup.
  const qrSvg = await QRCode.toString(REVIEW_SHORT_URL, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' })
  const qrDownload = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`

  return (
    <main id="main" className="py-12 lg:py-16">
      <div className="container mx-auto max-w-4xl space-y-10 px-4">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold text-balance lg:text-4xl">Review-link versturen</h1>
          <p className="text-lg text-pretty text-muted-foreground">
            Stuur een klant na de rit met één klik de link naar het Google-reviewformulier, via WhatsApp of
            e-mail. De klant tikt op de link en kan meteen sterren geven en een tekst schrijven.
          </p>
          <p className="text-pretty text-muted-foreground">
            De e-mail verstuurt de website meteen, namens {SITE.name}. Antwoordt de klant, dan komt dat binnen op{' '}
            {SITE.email}.
          </p>
        </header>

        {!isReviewLinkConfigured() && (
          <div role="alert" className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p>
              <strong>De reviewlink is nog niet ingesteld.</strong> Tot dat is gebeurd opent de link Google Maps in
              plaats van direct het reviewformulier. Vraag de webbouwer om de link uit Google Bedrijfsprofiel
              (Reviews › Vraag om reviews) toe te voegen.
            </p>
          </div>
        )}

        <Card className="border-0 shadow-sm">
          <CardContent className="space-y-6 p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Stuur de link naar een klant</h2>
            <ReviewShare reviewUrl={REVIEW_SHORT_URL} businessName={SITE.name} />
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="grid items-center gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
            <div
              role="img"
              aria-label={`QR-code voor ${REVIEW_SHORT_URL}`}
              className="mx-auto size-48 rounded-lg border bg-white p-2 [&>svg]:size-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">Liever op papier? Gebruik de QR-code</h2>
              <p className="text-muted-foreground">
                Print de QR-code op een kaartje of sticker voor in de taxi. De klant scant hem met de camera en
                komt bij hetzelfde reviewformulier.
              </p>
              <p className="text-sm text-muted-foreground">
                Link: <span className="font-medium text-foreground">{REVIEW_SHORT_URL}</span>
              </p>
              <Button variant="outline" size="lg" asChild>
                <a href={qrDownload} download="taxi-rijnvallei-review-qr.svg">
                  <Download aria-hidden="true" />
                  Download de QR-code (SVG)
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="text-sm text-muted-foreground">
          Tip: vraag elke klant om een review, niet alleen de tevreden klanten, en geef er geen korting of
          beloning voor. Google staat dat niet toe en kan reviews verwijderen.
        </p>
      </div>
    </main>
  )
}
