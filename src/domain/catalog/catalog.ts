/**
 * KESKITETTY HINNASTO – kaikkien hintojen ainoa lähde (R-PR5, R-X7, TP-05).
 *
 * Lähde: REQUIREMENTS.md v2.1 §4–§7 (omistajan päätökset OP-12–OP-15, OP-25, OP-26).
 * Jokainen hinnan, tunnisteen, rajan tai säännön muutos nostaa versiota (PRICING_ENGINE.md §10)
 * ja kirjataan CHANGELOG.md:hen. Muutoksen lähde on aina REQUIREMENTS.md:n uusi versio.
 *
 * Summat kokonaislukusentteinä ilman arvonlisäveroa; alennus peruspisteinä (TP-06).
 */
import type { Catalog, PathId } from './types'

export const CATALOG_VERSION = '2026-12-v1'

export const CATALOG: Catalog = {
  version: CATALOG_VERSION,
  currency: 'EUR',
  pricesExcludeVat: true,
  items: {
    'site-one-page': { label: 'Yksisivuiset verkkosivut', group: 'website', kind: 'one-time', unitCents: 80_000, unit: 'kpl', discountable: true },
    'site-multi-page': { label: 'Monisivuiset verkkosivut', group: 'website', kind: 'one-time', unitCents: 100_000, unit: 'kpl', discountable: true },
    'addon-booking': { label: 'Ajanvarauskalenteri ja hallintapaneeli', group: 'website', kind: 'one-time', unitCents: 40_000, unit: 'kpl', discountable: true },
    'addon-shop': { label: 'Verkkokauppa ja hallintapaneeli', group: 'website', kind: 'one-time', unitCents: 50_000, unit: 'kpl', discountable: true },
    'addon-language': { label: 'Monikielisyys (sis. käännökset)', group: 'website', kind: 'one-time', unitCents: 10_000, unit: 'lisäkieli', discountable: true },
    'addon-analytics': { label: 'Analytiikka', group: 'website', kind: 'one-time', unitCents: 10_000, unit: 'kpl', discountable: true },
    'pay-card': { label: 'Korttimaksujen integraatio', group: 'payments', kind: 'monthly', unitCents: 0, unit: 'kk', discountable: false },
    'pay-bank': { label: 'Suomalaiset verkkopankkimaksut', group: 'payments', kind: 'monthly', unitCents: 2_500, unit: 'kk', discountable: false },
    'care-site': { label: 'Ylläpito: verkkosivut', group: 'care', kind: 'monthly', unitCents: 3_000, unit: 'kk', discountable: false },
    'care-shop': { label: 'Ylläpito: verkkosivut ja verkkokauppa', group: 'care', kind: 'monthly', unitCents: 7_000, unit: 'kk', discountable: false },
    'ugc-pack-1': { label: 'UGC-videot, 1 video', group: 'ugc', kind: 'one-time', unitCents: 20_000, unit: 'paketti', discountable: true },
    'ugc-pack-3': { label: 'UGC-videot, 3 videota', group: 'ugc', kind: 'one-time', unitCents: 55_000, unit: 'paketti', discountable: true },
    'ugc-pack-5': { label: 'UGC-videot, 5 videota', group: 'ugc', kind: 'one-time', unitCents: 80_000, unit: 'paketti', discountable: true },
    'ugc-daniel': { label: 'Daniel esiintyy videolla', group: 'ugc', kind: 'one-time', unitCents: 5_000, unit: 'video', discountable: true },
    'ugc-ad-rights': { label: 'Mainosoikeudet 6 kk', group: 'ugc', kind: 'one-time', unitCents: 10_000, unit: 'video', discountable: true },
    'collab-interview': { label: 'Kaupallinen yhteistyö: Yrityshaastattelu – aloitusmaksu', group: 'collab', kind: 'one-time', unitCents: 25_000, unit: 'video', discountable: true },
    'collab-destination': { label: 'Kaupallinen yhteistyö: Kohde-esittely – aloitusmaksu', group: 'collab', kind: 'one-time', unitCents: 25_000, unit: 'video', discountable: true },
    'collab-rights': { label: 'Rinnakkaisjulkaisu- ja mainosoikeudet 6 kk', group: 'collab', kind: 'one-time', unitCents: 10_000, unit: 'video', discountable: true },
  },
  ugcPackages: { 1: 'ugc-pack-1', 3: 'ugc-pack-3', 5: 'ugc-pack-5' },
  ugcSingleVideoCents: 20_000,
  limits: { extraLanguagesMax: 10 },
  collabPerformanceTiers: [
    { minViews: 0, feeCents: 0 },
    { minViews: 20_000, feeCents: 10_000 },
    { minViews: 50_000, feeCents: 20_000 },
    { minViews: 70_000, feeCents: 30_000 },
  ],
  bundle: { id: 'boost', label: 'Kunnon boosti', discountBp: 2_000 },
  meetingMinutes: { okkuva: 30, hades: 60, boost: 90 },
}

/**
 * Backendin hyväksymät hinnastoversiot (TP-20). Hintamuutoksessa edellinen versio lisätään tähän
 * siirtymäajaksi (DEPLOYMENT.md §4.3) ja poistetaan seuraavana päivänä.
 */
export const CATALOGS: Readonly<Record<string, Catalog>> = { [CATALOG_VERSION]: CATALOG }

export const PATH_IDS: readonly PathId[] = ['okkuva', 'hades', 'boost']

export function isPathId(value: unknown): value is PathId {
  return value === 'okkuva' || value === 'hades' || value === 'boost'
}

/** Polun nimi käyttöliittymässä ja viesteissä. */
export const PATH_LABELS: Readonly<Record<PathId, string>> = {
  okkuva: 'Okkuva – Digimarkkinointi',
  hades: 'Hades Design – Verkkosivut',
  boost: 'Kunnon boosti – Okkuva × Hades Design',
}
