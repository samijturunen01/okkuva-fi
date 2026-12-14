/**
 * SIVUSTON ASETUKSET – okkuva.fi (Okkuva × Hades Design).
 *
 * Kaikki tässä tiedostossa on JULKISTA: se on versionhallinnassa ja päätyy sivustolle. Ei
 * salaisuuksia (Turnstilen salainen avain, clasp-tunnukset ym. ovat vain Apps Scriptin Script
 * Propertiesissa tai kehittäjän koneella – SECURITY_PRIVACY.md §3).
 *
 * Ympäristökohtaiset julkiset arvot (FORM_ENDPOINT, TURNSTILE_SITE_KEY, SITE_URL, BASE_PATH,
 * MEDIA_BASE_URL) annetaan build-muuttujina (ARCHITECTURE.md §8, .env.example).
 *
 * Vite, Playwright, Node-skriptit ja sovellus tuovat tämän tiedoston suoraan: ei ajonaikaisia
 * importteja eikä ei-poistettavaa TypeScriptiä (ei enumeita).
 *
 * Arvojen on oltava TODENNETTUJA faktoja (CONTENT_AUDIT.md §1). Tyhjä merkkijono = ei näytetä.
 * Avoimet kohdat on merkitty GAP_ANALYSIS.md:n tunnisteilla (G-xx).
 */

export type SiteMode = 'development' | 'preview' | 'production'
export type AnalyticsProvider = 'none'

export interface CompanyFacts {
  /** Näyttönimi. */
  name: string
  /** Virallinen nimi ja yritysmuoto, jos vahvistettu (Okkuva: G-L2 avoin → tyhjä). */
  legalName: string
  /** Y-tunnus. */
  businessId: string
  email: string
  /** Näyttömuoto, esim. "044 578 8262". */
  phone: string
  url: string
  /** Viralliset someprofiilit (JSON-LD sameAs). */
  sameAs: readonly string[]
}

export interface SiteConfig {
  name: string
  /** Oletustila, jos SITE_MODE ei ole annettu. Turvallinen oletus: preview (noindex). */
  defaultMode: Exclude<SiteMode, 'development'>
  deployment: {
    repository: string
    githubOwner: string
    productionUrl: string
  }
  /** Kaikki yhteydenotot ja palaveripyynnöt tähän osoitteeseen (R-E2). */
  contactEmail: string
  companies: {
    okkuva: CompanyFacts
    hades: CompanyFacts
  }
  /** Danielin somekanavat, joilla kaupallinen yhteistyö julkaistaan (R-O2). Tyhjä = puuttuu (G-C1). */
  danielChannels: { instagram: string; facebook: string; tiktok: string }
  privacy: {
    /**
     * Rekisterinpitäjä (G-L1) – AVOIN. null = selosteessa näkyy esikatselussa merkintä
     * "Rekisterinpitäjä vahvistetaan ennen julkaisua"; verify-deploy estää tuotantojulkaisun.
     */
    controller: { name: string; businessId: string; email: string } | null
    /** Pyyntöjen säilytysaika Gmailissa (G-N4) – AVOIN. */
    retention: string | null
    /** Selosteen versio ja päivityspäivä. */
    version: string
    updated: string
  }
  seo: {
    titleTemplate: string
    ogImageAlt: string
  }
  analytics: {
    /** Taso 0 julkaisussa (TP-21): ei selaimen analytiikkaa. */
    provider: AnalyticsProvider
    requireConsent: boolean
  }
  performance: {
    /** Esiladattavat fonttitiedostot (regex woff2-tiedostonimeen). Vain UI-fontti (TP-35). */
    preloadFonts: readonly string[]
  }
}

export const site: SiteConfig = {
  name: 'Okkuva × Hades Design',
  defaultMode: 'preview',
  deployment: {
    repository: 'okkuva-fi',
    githubOwner: 'samijturunen01',
    productionUrl: 'https://okkuva.fi/',
  },
  contactEmail: 'okkuvalle@gmail.com',
  companies: {
    okkuva: {
      name: 'Okkuva',
      legalName: '',
      businessId: '3457728-9',
      email: 'okkuvalle@gmail.com',
      phone: '044 578 8262',
      url: 'https://okkuva.fi/',
      sameAs: ['https://www.instagram.com/danielsilkin/'],
    },
    hades: {
      name: 'Hades Design',
      legalName: '',
      businessId: '3578899-3',
      email: 'contact.hadesdesign@gmail.com',
      phone: '',
      url: 'https://hadesdesign.fi/',
      sameAs: [],
    },
  },
  danielChannels: {
    instagram: 'https://www.instagram.com/danielsilkin/',
    facebook: '',
    tiktok: '',
  },
  privacy: {
    controller: null,
    retention: null,
    version: '0.1-luonnos',
    updated: '2026-12-14',
  },
  seo: {
    titleTemplate: '%s',
    ogImageAlt: 'Okkuva × Hades Design – digimarkkinointi ja verkkosivut',
  },
  analytics: {
    provider: 'none',
    requireConsent: true,
  },
  performance: {
    preloadFonts: ['hanken-grotesk-latin-wght-normal'],
  },
}
