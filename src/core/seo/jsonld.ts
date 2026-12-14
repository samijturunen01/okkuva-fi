/**
 * Rakenteinen data (JSON-LD) – vain todennetuista faktoista (SEO_ANALYTICS.md §3, Starter S5).
 * Ei LocalBusiness-osoitetta (G-L4), ei arvioita, ei FAQPagea, ei areaServediä.
 * Puhdas moduuli: rekisteri ja head-builder tuovat tämän.
 */
import type { CompanyFacts, SiteConfig } from '../../../site.config'
import { CATALOG } from '../../domain/catalog/catalog'
import type { PathId } from '../../domain/catalog/types'
import type { JsonLdContext } from '../routing/registry'

const euros = (cents: number) => (cents / 100).toFixed(2)

function organization(id: string, facts: CompanyFacts, url: string): object {
  return {
    '@type': 'Organization',
    '@id': id,
    name: facts.legalName || facts.name,
    url,
    ...(facts.businessId ? { identifier: { '@type': 'PropertyValue', propertyID: 'Y-tunnus', value: facts.businessId } } : {}),
    ...(facts.email ? { email: facts.email } : {}),
    ...(facts.sameAs.length ? { sameAs: facts.sameAs } : {}),
  }
}

export const okkuvaId = (siteUrl: string) => `${siteUrl}#okkuva`
export const hadesId = (siteUrl: string) => `${siteUrl}#hades-design`

/** WebSite + molemmat organisaatiot – kaikilla indeksoitavilla sivuilla. */
export function siteJsonLd(site: SiteConfig, siteUrl: string): object {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${siteUrl}#website`, name: site.name, url: siteUrl, inLanguage: 'fi', publisher: { '@id': okkuvaId(siteUrl) } },
      organization(okkuvaId(siteUrl), site.companies.okkuva, siteUrl),
      organization(hadesId(siteUrl), site.companies.hades, site.companies.hades.url),
    ],
  }
}

export function breadcrumbJsonLd(items: Array<{ name: string; url: string }>): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  }
}

function offer(name: string, cents: number, unitText?: string): object {
  return {
    '@type': 'Offer',
    name,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: euros(cents),
      priceCurrency: 'EUR',
      valueAddedTaxIncluded: false,
      ...(unitText ? { unitText } : {}),
    },
  }
}

/** Palvelusivujen Service-solmut; hinnat suoraan hinnastosta (= sivulla näkyvät hinnat). */
export function serviceJsonLd(path: PathId, ctx: JsonLdContext, _site: SiteConfig): object[] {
  const i = CATALOG.items
  const base = { '@context': 'https://schema.org', '@type': 'Service', url: ctx.url }
  if (path === 'okkuva') {
    return [
      {
        ...base,
        name: 'UGC-markkinointi',
        provider: { '@id': okkuvaId(ctx.siteUrl) },
        offers: [offer(i['ugc-pack-1'].label, i['ugc-pack-1'].unitCents), offer(i['ugc-pack-3'].label, i['ugc-pack-3'].unitCents), offer(i['ugc-pack-5'].label, i['ugc-pack-5'].unitCents)],
      },
      {
        ...base,
        name: 'Kaupallinen yhteistyö',
        provider: { '@id': okkuvaId(ctx.siteUrl) },
        offers: [offer('Aloitusmaksu', i['collab-interview'].unitCents, 'video')],
      },
    ]
  }
  if (path === 'hades') {
    return [
      {
        ...base,
        name: 'Verkkosivut',
        provider: { '@id': hadesId(ctx.siteUrl) },
        offers: [offer(i['site-one-page'].label, i['site-one-page'].unitCents), offer(i['site-multi-page'].label, i['site-multi-page'].unitCents)],
      },
    ]
  }
  return [{ ...base, name: 'Kunnon boosti', provider: [{ '@id': okkuvaId(ctx.siteUrl) }, { '@id': hadesId(ctx.siteUrl) }] }]
}
