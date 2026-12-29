/**
 * Hintaerittelyn, ilmoitusten ja virheiden tekstit (DESIGN_SYSTEM.md §6.5–§6.7, PRICING_ENGINE.md §4,
 * STATE_MANAGEMENT.md §3, UX_FLOW.md §10). Kaikki automaattiset muutokset kerrotaan (R-G13).
 */
import type { PriceNote } from '../../domain/pricing/price'
import type { SelectionErrorCode } from '../../domain/selection/validate'

export const breakdownCopy = {
  title: 'Pakettisi',
  groups: { website: 'Verkkosivut · Hades Design', okkuva: 'Digimarkkinointi · Okkuva', monthly: 'Kuukausittain' },
  empty: 'Et ole vielä valinnut palveluita. Valitse palvelut – hinta päivittyy tähän heti.',
  normal: 'Normaalihinta',
  discount: 'Kunnon boosti −20 %',
  discountInactive: 'Kunnon boosti −20 % – ei voimassa',
  oneTimeTotal: 'Kertaluonteinen yhteensä',
  savings: (amount: string) => `Säästät ${amount}`,
  monthlyTotal: 'Kuukausittain yhteensä',
  noDiscount: 'ei alennusta',
  contingentTitle: 'Mahdollinen myöhempi lisälaskutus',
  contingentText: (videos: string) =>
    `0–300 € + alv / video (${videos}) – määräytyy Instagramin ja Facebookin orgaanisten näyttökertojen mukaan 7 päivän jälkeen. TikTok ei vaikuta hintaan.`,
  contingentMax: (amount: string) => `yhteensä enintään ${amount} + alv`,
  contingentHow: 'Miten lisälaskutus muodostuu?',
  meeting: (min: number) => `Palaveri ${min} min · maksuton · Microsoft Teams`,
  vat: 'Kaikki hinnat + alv',
}

export const NOTE_TEXT: Readonly<Record<PriceNote, string>> = {
  HOSTING_SEPARATE: 'Hosting sovitaan erikseen ilman ylläpitoa – ei sisälly laskettuun hintaan.',
  DOMAIN_CUSTOMER: 'Verkkotunnus: asiakkaan oma kulu.',
  PAYMENT_FEES_SEPARATE: 'Maksupalveluntarjoajan tapahtumakohtaiset kulut ilmoitetaan erikseen.',
  NO_PAYMENT_METHOD: 'Maksutavat voi tarkentaa palaverissa.',
}

/** Virheyhteenvedon tekstit (V-10…V-13) ja kohdeosiot. */
export const VALIDATION_TEXT: Partial<Readonly<Record<SelectionErrorCode, { message: string; target: string }>>> = {
  WEBSITE_TYPE_REQUIRED: { message: 'Valitse verkkosivujen tyyppi: yksi- tai monisivuiset.', target: 'osio-sivut' },
  OKKUVA_SERVICE_REQUIRED: { message: 'Valitse vähintään yksi palvelu: UGC-videot tai kaupallinen yhteistyö.', target: 'osio-ugc' },
  BUNDLE_WEBSITE_REQUIRED: { message: 'Kunnon boosti vaatii verkkosivut – valitse yksi- tai monisivuiset.', target: 'osio-sivut' },
  BUNDLE_OKKUVA_REQUIRED: { message: 'Kunnon boosti vaatii vähintään yhden Okkuvan palvelun – UGC-videot tai kaupallisen yhteistyön.', target: 'osio-ugc' },
}

export const bundleCopy = {
  websiteOk: 'Verkkosivut valittu',
  websiteMissing: 'Valitse verkkosivut',
  okkuvaOk: 'Okkuvan palvelu valittu',
  okkuvaMissing: 'Lisää vähintään yksi Okkuvan palvelu',
  active: '−20 % voimassa',
  inactive: 'Alennus ei vielä voimassa',
  brokenOkkuva: 'Valinnoissasi ei ole enää Okkuvan palvelua, joten kunnon boosti -alennus ei ole voimassa.',
  brokenWebsite: 'Valinnoissasi ei ole enää verkkosivuja, joten kunnon boosti -alennus ei ole voimassa.',
  addOkkuva: 'Lisää Okkuvan palvelu',
  addWebsite: 'Valitse verkkosivut',
  continueHades: 'Jatka pelkillä verkkosivuilla',
  continueOkkuva: 'Jatka pelkällä digimarkkinoinnilla',
  restored: 'Kunnon boosti -alennus on taas voimassa.',
}

export const crossSellCopy = {
  okkuva: { title: 'Tarvitsetko myös verkkosivut?', text: 'Kunnon boostina saat −20 % kaikista kertaluonteisista hinnoista. Valintasi säilyvät.' },
  hades: { title: 'Lisää näkyvyyttä videoilla', text: 'Kunnon boostina saat −20 % kaikista kertaluonteisista hinnoista. Valintasi säilyvät.' },
  resting: (items: string) => `Sinulla on valittuna myös: ${items}.`,
  saving: (amount: string) => `Kunnon boostina säästäisit ${amount}.`,
  action: 'Siirry kunnon boostiin',
}

export const calculatorCopy = {
  title: 'Esimerkkilaskuri – ei ennuste',
  inputLabel: 'Esimerkkinäyttökerrat (IG + FB, 7 pv)',
  sliderLabel: 'Näyttökerrat liukusäätimellä',
  presetsLabel: 'Pikavalinnat',
  invalid: 'Anna näyttökerrat kokonaislukuna (esim. 30000).',
  result: (fee: string, range: string) => `Tällä näyttömäärällä lisälaskutus olisi ${fee} + alv tältä videolta (taso ${range}).`,
  disclaimer: 'Laskuri ei muuta valintojasi eikä hintaa. Todellinen lisälaskutus määräytyy toteutuneiden näyttökertojen mukaan.',
}
