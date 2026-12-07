import { Languages, Mail, MessageCircle, Phone } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { ContactForm } from '@/components/contact-form'
import { PhoneLink, WhatsAppButton } from '@/components/contact-links'
import { LanguageList } from '@/components/languages'
import { SectionHeading } from '@/components/section-heading'
import { SITE, type WhatsAppMessage } from '@/lib/config/site'

interface ContactSectionProps {
  whatsappMessage?: WhatsAppMessage
}

/** One card with every way to reach us, next to the contact form. */
export default function ContactSection({ whatsappMessage = 'default' }: ContactSectionProps) {
  return (
    <section id="contact" className="scroll-mt-20 py-20">
      <div className="container mx-auto px-4">
        <SectionHeading
          title="Contact & Reservering"
          description="Bel, app of mail ons voor uw reservering of vragen. Telefoon en WhatsApp zijn 24/7 bereikbaar."
        />

        <div className="grid gap-12 lg:grid-cols-2">
          <Card className="self-start border-0 shadow-sm">
            <CardContent className="divide-y p-0">
              <div className="flex items-start gap-4 p-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Phone className="size-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="mb-2 font-semibold">Bellen</h3>
                  <PhoneLink
                    cta="contact"
                    className="block text-xl font-bold text-primary transition-colors hover:text-primary/80"
                  />
                  <PhoneLink
                    cta="contact-mobile"
                    number="mobile"
                    className="block text-lg font-semibold text-primary transition-colors hover:text-primary/80"
                  />
                </div>
              </div>

              <div className="flex items-start gap-4 p-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                  <MessageCircle className="size-6 text-emerald-700" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="mb-3 font-semibold">WhatsApp</h3>
                  <WhatsAppButton
                    cta="contact"
                    message={whatsappMessage}
                    size="lg"
                    label="Start WhatsApp-chat"
                    floatingAnchor={false}
                  />
                </div>
              </div>

              <div className="flex items-start gap-4 p-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Mail className="size-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="mb-2 font-semibold">E-mail</h3>
                  <a href={`mailto:${SITE.email}`} className="text-primary transition-colors hover:text-primary/80">
                    {SITE.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Languages className="size-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold">Wij spreken uw taal</h3>
                  <p className="mb-3 text-sm text-muted-foreground">Neem gerust contact op in uw eigen taal.</p>
                  <LanguageList />
                </div>
              </div>
            </CardContent>
          </Card>

          <ContactForm />
        </div>
      </div>
    </section>
  )
}
