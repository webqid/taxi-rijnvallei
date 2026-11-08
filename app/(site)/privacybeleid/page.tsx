import { LegalPage, LegalSection } from '@/components/legal-page'
import { SITE } from '@/lib/config/site'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Privacybeleid',
  description: `Zo gaat ${SITE.name} om met uw persoonsgegevens: welke gegevens wij gebruiken, waarvoor en hoe u uw rechten uitoefent.`,
  path: '/privacybeleid',
})

const [ede, wageningen] = SITE.addresses

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacybeleid"
      path="/privacybeleid"
      updated="8 november 2026"
      intro={`${SITE.name} vindt uw privacy belangrijk. Hier leest u welke persoonsgegevens wij verwerken als u onze website gebruikt of een taxi bij ons reserveert, waarvoor wij ze gebruiken en welke rechten u heeft.`}
    >
      <LegalSection title="Wie is verantwoordelijk?">
        <p>
          {SITE.name} (KvK {SITE.kvk}) is verantwoordelijk voor de verwerking van uw persoonsgegevens. U bereikt ons
          via {SITE.email}, telefoon {SITE.phone.display} of op {wageningen.streetAddress}, {wageningen.postalCode}{' '}
          {wageningen.addressLocality} en {ede.streetAddress}, {ede.postalCode} {ede.addressLocality}.
        </p>
      </LegalSection>

      <LegalSection title="Welke gegevens verwerken wij, en waarvoor?">
        <ul>
          <li>
            <strong>Reserveren en contact.</strong> Als u belt, appt, mailt of het contactformulier invult, gebruiken wij
            uw naam, telefoonnummer, e-mailadres, de gegevens van uw rit (zoals ophaaladres, bestemming en tijd) en uw
            bericht. Wij gebruiken ze om uw rit uit te voeren en uw vraag te beantwoorden.
          </li>
          <li>
            <strong>Facturatie.</strong> Voor een factuur, bijvoorbeeld bij zakelijk vervoer op rekening, gebruiken wij
            uw bedrijfs- en adresgegevens. Facturen bewaren wij zo lang de belastingwet dat vraagt (7 jaar).
          </li>
          <li>
            <strong>Websitegebruik.</strong> Met uw toestemming meten wij hoe de website wordt gebruikt en of onze
            advertenties werken (zie &ldquo;Cookies&rdquo;).
          </li>
          <li>
            <strong>Reviews.</strong> Na een rit vragen wij u soms per WhatsApp of e-mail om een review op Google.
            Daarvoor gebruiken wij uw naam en telefoonnummer of e-mailadres. Liever niet? Laat het ons weten.
          </li>
        </ul>
        <p>
          Wij gebruiken uw gegevens niet voor andere doelen en verkopen ze niet. De grondslag is de uitvoering van de
          overeenkomst (uw rit), ons gerechtvaardigd belang om vragen te beantwoorden, de wettelijke bewaarplicht en,
          voor cookies, uw toestemming.
        </p>
      </LegalSection>

      <LegalSection title="Met wie delen wij gegevens?">
        <ul>
          <li>
            <strong>Resend</strong> (Verenigde Staten) verstuurt onze e-mails: de berichten van het contactformulier
            en ons verzoek om een review.
          </li>
          <li>
            <strong>WhatsApp (Meta)</strong> als u ons via WhatsApp een bericht stuurt. De knoppen op onze website
            openen alleen de app met een voorbereid bericht; pas als u verstuurt, ontvangen wij het.
          </li>
          <li>
            <strong>Google</strong> (Verenigde Staten): Tag Manager wordt bij elk bezoek geladen. Meet- en
            advertentiecookies van Google plaatsen wij alleen als u daarvoor toestemming geeft.
          </li>
          <li>
            <strong>Cookiebot</strong> (Usercentrics, EU) vraagt om uw cookiekeuze en bewaart die als bewijs van uw
            toestemming.
          </li>
          <li>
            <strong>OpenStreetMap</strong>: de kaart op onze website wordt door OpenStreetMap geladen, waardoor uw
            IP-adres naar hen wordt gestuurd.
          </li>
        </ul>
        <p>
          Met partijen die in onze opdracht gegevens verwerken, maken wij afspraken over de bescherming daarvan. Aan
          overheden verstrekken wij alleen gegevens als de wet dat verplicht.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          Bij uw eerste bezoek vragen wij via Cookiebot om uw keuze. Kiest u &ldquo;Weigeren&rdquo;, dan worden er
          alleen noodzakelijke cookies geplaatst. Met &ldquo;Statistieken&rdquo; mag Google meten hoe de website wordt
          gebruikt, met &ldquo;Marketing&rdquo; ook het resultaat van advertenties. Uw keuze wordt in uw browser
          bewaard, zodat wij u niet steeds opnieuw hoeven te vragen. U kunt uw keuze altijd wijzigen of uw toestemming
          intrekken via &ldquo;Cookie-instellingen&rdquo; onderaan elke pagina.
        </p>
      </LegalSection>

      <LegalSection title="Hoe lang bewaren wij gegevens?">
        <p>
          Niet langer dan nodig voor het doel waarvoor wij ze verzamelden, of zo lang de wet ons verplicht ze te
          bewaren. Dat laatste geldt voor onze administratie (7 jaar).
        </p>
      </LegalSection>

      <LegalSection title="Uw rechten">
        <p>
          U kunt ons vragen om inzage in uw gegevens, om ze te laten corrigeren of verwijderen, de verwerking te
          beperken of tegen de verwerking bezwaar te maken. Ook kunt u vragen om uw gegevens over te dragen en uw
          toestemming voor cookies intrekken. Mail ons op {SITE.email}; wij reageren binnen vier weken.
        </p>
        <p>
          Bent u het niet eens met hoe wij met uw gegevens omgaan? Neem dan eerst contact met ons op. U kunt ook een
          klacht indienen bij de Autoriteit Persoonsgegevens (autoriteitpersoonsgegevens.nl).
        </p>
      </LegalSection>

      <LegalSection title="Beveiliging">
        <p>
          Onze website werkt via een beveiligde (https) verbinding. Berichten die u ons stuurt, gebruiken wij alleen
          voor de afhandeling van uw vraag of rit.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
