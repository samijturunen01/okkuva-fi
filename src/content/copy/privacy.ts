/**
 * Tietosuojaselosteen rakenne (SECURITY_PRIVACY.md §6.3, Starter S25-periaate): teksti generoidaan
 * asetuksista ja buildin todellisista integraatioista, jotta se ei jää jälkeen. Rekisterinpitäjä,
 * oikeusperuste ja säilytysaika: site.config.ts → privacy (OP-38). Jos jokin on null, seloste näyttää
 * merkinnän OPEN_MARK ja verify-deploy estää tuotantojulkaisun.
 */
import type { SiteConfig } from '../../../site.config'

export interface PrivacySection {
  title: string
  paragraphs?: string[]
  items?: string[]
}

export interface PrivacyInput {
  site: SiteConfig
  turnstile: boolean
  analytics: boolean
}

export const OPEN_MARK = '[Avoin ennen julkaisua]'

export function privacySections({ site, turnstile, analytics }: PrivacyInput): PrivacySection[] {
  const c = site.privacy.controller
  const okk = site.companies.okkuva
  const hades = site.companies.hades
  return [
    {
      title: '1. Rekisterinpitäjä ja yhteystiedot',
      paragraphs: c
        ? c.joint
          ? [
              `Rekisterinpitäjinä toimivat yhdessä ${c.joint.map((j) => `${j.name} (Y-tunnus ${j.businessId})`).join(' ja ')}. Ne vastaavat yhdessä sivuston kautta lähetettyjen pyyntöjen käsittelystä.`,
              `Yhteydenotot tietosuoja-asioissa: ${c.email}. Voit käyttää oikeuksiasi kumpaa tahansa rekisterinpitäjää kohtaan.`,
            ]
          : [`${c.name} (Y-tunnus ${c.businessId}), ${c.email}.`]
        : [
            `${OPEN_MARK} Rekisterinpitäjä vahvistetaan ennen sivuston julkaisua (G-L1).`,
            `Sivustoa ylläpitävät ${okk.name} (Y-tunnus ${okk.businessId}) ja ${hades.name} (Y-tunnus ${hades.businessId}). Tietosuoja-asioissa voit ottaa yhteyttä osoitteeseen ${site.contactEmail}.`,
          ],
    },
    {
      title: '2. Mitä tietoja käsittelemme',
      items: [
        'Palaveripyynnössä: yrityksen nimi, yhteyshenkilön nimi, sähköposti, puhelinnumero sekä valinnaisesti nykyisten verkkosivujen osoite ja vapaa viesti.',
        'Muussa yhteydenotossa: aihe, nimi, sähköposti, viesti sekä valinnaisesti yritys ja puhelinnumero.',
        'Palveluvalinnat, niistä laskettu hinta ja pyytämäsi palaveriaika.',
        'Henkilötiedoton alkuperätieto: aloitussivu, viittaavan sivuston verkkotunnus, kampanjatunnisteet (UTM) ja polunvaihtojen määrä.',
      ],
    },
    {
      title: '3. Käsittelyn tarkoitus ja peruste',
      paragraphs: [
        'Käsittelemme tietoja palaveripyynnön tai yhteydenoton hoitamiseksi, sinuun yhteyden ottamiseksi ja tarjouksen valmistelemiseksi. Henkilötiedottomalla alkuperätiedolla seuraamme, mistä yhteydenotot tulevat.',
        site.privacy.legalBasis ?? `${OPEN_MARK} Käsittelyn oikeusperuste vahvistetaan rekisterinpitäjän päätöksellä (tyypillisesti sopimusta edeltävät toimet pyynnöstäsi ja oikeutettu etu yritysten välisessä yhteydenpidossa).`,
      ],
    },
    {
      title: '4. Vastaanottajat ja käsittelijät',
      items: [
        `${okk.name} vastaanottaa kaikki pyynnöt sähköpostiin ${site.contactEmail}.`,
        `${hades.name}: verkkosivuja ja kunnon boostia koskevista pyynnöistä Okkuva välittää tarvittavat tiedot.`,
        `Google (Gmail ja Google Apps Script): lomakkeen käsittely ja sähköpostit. Ilmoitus- ja vahvistusviestit lähetetään ${hades.name}in Google-tilin kautta, jonka lähetettyihin viesteihin niistä jää kopio.`,
        ...(turnstile ? ['Cloudflare (Turnstile): lomakkeen roskapostisuojaus lomaketta käytettäessä (Cloudflare Turnstile Privacy Addendum).'] : []),
        'GitHub (GitHub Pages): sivuston hosting; GitHub kirjaa kävijöiden IP-osoitteita tietoturvasyistä.',
      ],
    },
    {
      title: '5. Siirrot EU:n ja ETA:n ulkopuolelle',
      paragraphs: ['Palveluntarjoajat (Google, Cloudflare, GitHub) voivat käsitellä tietoja myös EU:n ja ETA:n ulkopuolella. Siirrot perustuvat palveluntarjoajien sopimusehtoihin ja tietosuojakehyksiin.'],
    },
    {
      title: '6. Säilytysaika',
      paragraphs: [
        site.privacy.retention ?? `${OPEN_MARK} Pyyntöjen säilytysaika sähköpostissa päätetään ennen julkaisua (G-N4).`,
        'Väärinkäytösten estämiseksi lähetyksen käsittelijä (Google Apps Script) säilyttää sähköpostiosoitteestasi lasketun tiivisteen (SHA-256) ja lähetysajan enintään 6 tuntia. Itse osoitetta tai muita yhteystietoja ei tallenneta käsittelijään.',
      ],
    },
    {
      title: '7. Selaimeen tallennettavat tiedot',
      paragraphs: [
        'Sivusto ei käytä evästeitä. Palveluvalintasi, pyytämäsi palaveriaika ja henkilötiedoton alkuperätieto tallennetaan selaimen istuntokohtaiseen tallennustilaan (sessionStorage), jotta valinnat säilyvät sivun päivityksen yli. Tiedot poistuvat, kun suljet välilehden.',
        'Yhteystietojasi ei tallenneta selaimeen missään muodossa.',
      ],
      items: ['okh:config:v1 – palveluvalinnat ja palaveriaika', 'okh:receipt:v1 – onnistuneen pyynnön tunniste ja pyydetty aika (ei henkilötietoja)', 'okh:origin:v1 – aloitussivu, viittaava verkkotunnus, kampanjatunnisteet'],
    },
    {
      title: '8. Analytiikka',
      paragraphs: [
        analytics
          ? 'Sivustolla on käytössä evästeetön kävijäanalytiikka vain suostumuksellasi.'
          : 'Sivustolla ei ole kävijäseurantaa eikä kolmannen osapuolen analytiikkaa. Yhteydenottojen määrä ja lähde nähdään vain lähetettyjen pyyntöjen henkilötiedottomasta alkuperätiedosta.',
      ],
    },
    {
      title: '9. Oikeutesi',
      paragraphs: [
        `Sinulla on oikeus saada pääsy tietoihisi, oikaista ja poistaa ne sekä vastustaa käsittelyä tai rajoittaa sitä. Pyynnöt: ${site.contactEmail}. Voit tehdä valituksen tietosuojavaltuutetulle (tietosuoja.fi).`,
      ],
    },
    {
      title: '10. Päivitys',
      paragraphs: [`Versio ${site.privacy.version}, päivitetty ${site.privacy.updated.split('-').reverse().map(Number).join('.')}.`],
    },
  ]
}
