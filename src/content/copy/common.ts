/**
 * Yhteiset käyttöliittymätekstit (DESIGN_SYSTEM.md §12: kaikki tekstit content/copy-tiedostoissa).
 * Lukitut tekstit omistajan päätöksillä: "Varaa maksuton palaveri", "Suosittu", "+ alv".
 */
import { site } from '../../../site.config'
import type { PathId } from '../../domain/catalog/types'

export const CTA_BOOK = 'Varaa maksuton palaveri'
export const RECOMMENDED = 'Suosittu'
export const VAT = '+ alv'

/** Ostopolun vaiheet (OP-32, OP-33: erillisiä esittelysivuja ei ole – kokoamissivu on polun pääosoite). */
export const STEP_LABELS = ['Palvelu', 'Kokoa', 'Varaa'] as const

export const PATH_NAMES: Readonly<Record<PathId, string>> = {
  okkuva: 'Digimarkkinointi',
  hades: 'Verkkosivut',
  boost: 'Kunnon boosti',
}

/** Polun pääosoite = kokoamissivu (vaihe 2); yhteenveto on `${slug}/yhteenveto`. */
export const PATH_SLUGS: Readonly<Record<PathId, string>> = {
  okkuva: '/digimarkkinointi',
  hades: '/verkkosivut',
  boost: '/kunnon-boosti',
}

export const PATH_BRANDS: Readonly<Record<PathId, string>> = {
  okkuva: 'Okkuva',
  hades: 'Hades Design',
  boost: 'Okkuva × Hades Design',
}

export const footer = {
  okkuva: { name: site.companies.okkuva.name, businessId: site.companies.okkuva.businessId, email: site.companies.okkuva.email },
  hades: { name: site.companies.hades.name, businessId: site.companies.hades.businessId, url: site.companies.hades.url, urlLabel: 'hadesdesign.fi' },
  privacy: 'Tietosuojaseloste',
  contact: 'Muu yhteydenotto',
  contactHint: 'räätälöity videotuotanto, videosarjan sponsorointi',
  vatNote: 'Kaikki hinnat + alv',
  previewBadge: 'Esikatselu – ei julkaistu sivusto',
}

export const noscript = {
  title: 'Palvelukonfiguraattori tarvitsee JavaScriptin.',
  body: `Voit silti pyytää maksuttoman palaverin sähköpostitse: ${site.contactEmail} tai puhelimitse ${site.companies.okkuva.phone}.`,
}
