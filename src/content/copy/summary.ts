/**
 * Vaiheen 4 tekstit (UX_FLOW.md §7, BOOKING_REQUEST.md §4.4–§4.5, EMAIL_BACKEND.md §4.2, §6).
 */
import { site } from '../../../site.config'
import type { FieldErrorCode } from '../../domain/submission/submission'

export const summaryCopy = {
  title: 'Yhteenveto ja palaveripyyntö',
  lead: 'Tarkista valintasi, valitse palaverille sopiva aika ja kerro yhteystietosi. Palaveri on maksuton.',
  selectionsTitle: 'Palveluvalintasi',
  edit: 'Muokkaa valintoja',
  contactTitle: 'Yhteystietosi',
  contactLegend: 'Kaikki kentät ovat pakollisia, ellei toisin mainita.',
  fields: {
    company: 'Yrityksen nimi',
    name: 'Yhteyshenkilön nimi',
    email: 'Sähköposti',
    phone: 'Puhelinnumero',
    website: 'Nykyisten verkkosivujen osoite',
    websiteHint: 'Esimerkiksi yrityksesi.fi',
    message: 'Viesti',
    messageHint: 'Kerro halutessasi lisää tarpeistasi.',
  },
  assurancesTitle: 'Hyvä tietää',
  assurances: [
    'Palaveri on maksuton eikä sido ostamaan mitään.',
    'Pyytämäsi aika vahvistetaan erikseen Microsoft Teams -kutsulla.',
    'Saat vahvistuksen pyynnön vastaanottamisesta sähköpostiisi.',
  ],
  privacy: 'Käsittelemme tietoja palaveripyynnön hoitamiseksi –',
  privacyLink: 'lue tietosuojaseloste',
  submit: 'Varaa maksuton palaveri',
  sending: 'Lähetetään…',
  slow: 'Tämä voi kestää hetken.',
  recapTitle: 'Yhteenveto',
  slotMissing: 'Valitse palaverin ajankohta.',
  slotMissingTarget: 'kalenteri-otsikko',
  alreadySentTitle: 'Palaveripyyntösi on jo lähetetty',
  alreadySentText: (id: string) => `Pyyntötunniste ${id}. Uutta pyyntöä ei lähetetty.`,
  showReceipt: 'Näytä kuittaus',
  startOver: 'Aloita uusi valinta',
  uncertainTitle: 'Emme saaneet vahvistusta lähetyksestä',
  uncertainText: 'Se on voinut onnistua. Yritä uudelleen – samaa pyyntöä ei lähetetä kahdesti.',
  retry: 'Yritä uudelleen',
  quotaTitle: 'Pyyntöjä ei juuri nyt voida vastaanottaa',
  quotaText: `Lähetä sähköpostia osoitteeseen ${site.contactEmail} – valintasi on listattu alle kopioitavaksi.`,
  quotaListLabel: 'Valintasi kopioitavaksi',
  priceChanged: 'Hinta päivittyi. Tarkista yhteenveto ja lähetä uudelleen.',
  catalogChanged: 'Hinnasto on päivittynyt. Lataa sivu uudelleen – valintasi palautetaan.',
  reload: 'Lataa sivu uudelleen',
  slotInvalid: 'Valitsemasi aika ei ole enää valittavissa. Valitse uusi aika.',
  spam: 'Emme voineet varmistaa lähetystä. Päivitä sivu ja yritä uudelleen – valintasi säilyvät.',
  captchaUnavailable: 'Roskapostisuojaus ei latautunut. Tarkista yhteys ja yritä uudelleen.',
  rateLimited: (min: number) => `Olet lähettänyt useita pyyntöjä lyhyessä ajassa. Yritä uudelleen ${min} minuutin kuluttua.`,
  generic: `Lähetys epäonnistui. Yritä uudelleen hetken kuluttua tai lähetä sähköpostia osoitteeseen ${site.contactEmail}.`,
  validationServer: 'Tarkista yhteystiedot – osa tiedoista ei kelvannut.',
}

const FIELD_NAMES: Record<string, string> = {
  company: 'yrityksen nimi',
  name: 'nimi',
  email: 'sähköpostiosoite',
  phone: 'puhelinnumero',
  website: 'verkkosivujen osoite',
  message: 'viesti',
  topic: 'aihe',
}

/** Kenttävirheiden tekstit (§6.11: korjausohje kentän alla). */
export function fieldError(field: string, code: FieldErrorCode | string): string {
  const name = FIELD_NAMES[field] ?? field
  switch (code) {
    case 'REQUIRED':
      return field === 'topic' ? 'Valitse aihe.' : `Anna ${name}.`
    case 'TOO_SHORT':
      return field === 'message' ? 'Kirjoita viesti (vähintään 10 merkkiä).' : `Anna ${name} kokonaan (vähintään 2 merkkiä).`
    case 'TOO_LONG':
      return `Lyhennä kenttää: ${name} on liian pitkä.`
    case 'INVALID_EMAIL':
      return 'Anna sähköpostiosoite muodossa nimi@yritys.fi.'
    case 'INVALID_PHONE':
      return 'Anna puhelinnumero numeroina, esimerkiksi 040 123 4567.'
    case 'INVALID_URL':
      return 'Anna verkkosivujen osoite muodossa yrityksesi.fi tai https://yrityksesi.fi.'
    default:
      return `Tarkista ${name}.`
  }
}
