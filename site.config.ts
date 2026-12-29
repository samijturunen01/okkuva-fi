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
     * Rekisterinpitäjä (G-L1). null = selosteessa näkyy merkintä "vahvistetaan ennen julkaisua"
     * ja verify-deploy estää tuotantojulkaisun. `joint` = yhteisrekisterinpitäjät (OP-38).
     */
    controller: { name: string; businessId: string; email: string; joint?: ReadonlyArray<{ name: string; businessId: string }> } | null
    /** Käsittelyn oikeusperuste (OP-38). null = avoin. */
    legalBasis: string | null
    /** Pyyntöjen säilytysaika (G-N4, OP-38). null = avoin. */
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
      /** hadesdesign.fi ohjautuu 29.12.2026 alkaen tänne (301, Cloudflare). */
      url: 'https://okkuva.fi/verkkosivut',
      sameAs: [],
    },
  },
  danielChannels: {
    instagram: 'https://www.instagram.com/danielsilkin/',
    facebook: '',
    tiktok: '',
  },
  privacy: {
    /** OP-38 (29.12.2026): omistaja antoi selosteen kirjoittamisen Clauden tehtäväksi – tarkistettava. */
    controller: {
      name: 'Okkuva ja Hades Design (yhteisrekisterinpitäjät)',
      businessId: '3457728-9 ja 3578899-3',
      email: 'okkuvalle@gmail.com',
      joint: [
        { name: 'Okkuva', businessId: '3457728-9' },
        { name: 'Hades Design', businessId: '3578899-3' },
      ],
    },
    legalBasis:
      'Käsittely perustuu pyyntöösi perustuviin, mahdollista sopimusta edeltäviin toimiin (EU:n yleinen tietosuoja-asetus, 6 artiklan 1 kohdan b alakohta) sekä rekisterinpitäjien oikeutettuun etuun hoitaa yritysten välistä yhteydenpitoa ja tarjouspyyntöjä (6 artiklan 1 kohdan f alakohta).',
    retention:
      'Palaveripyynnöt, yhteydenotot ja niihin liittyvä sähköpostiviestintä säilytetään enintään 12 kuukautta viimeisestä yhteydenpidosta, minkä jälkeen ne poistetaan. Jos pyynnöstä syntyy asiakassuhde, tietoja säilytetään asiakassuhteen ajan ja niin kauan kuin laki (esimerkiksi kirjanpitolaki) edellyttää.',
    version: '1.0',
    updated: '2026-12-29',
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
