/**
 * REITTIREKISTERI – jokaisen URL:n ainoa lähde (ARCHITECTURE.md §6, TP-08, TP-10).
 * Rekisteri tuottaa reitittimen, prerenderöinnin, head-tiedot, sitemapin, etenemispalkin linkit,
 * vanhojen osoitteiden ohjaussivut ja testien reittilistan.
 *
 * EI build-vakioita eikä selain-API:a: Playwright ja Node tuovat tämän tiedoston suoraan.
 */
import { site } from '../site.config'
import { defineRoutes, type AppRouteDef, type LegacyRedirect } from './core/routing/registry'
import { serviceJsonLd } from './core/seo/jsonld'

const BRAND = 'Okkuva × Hades Design'

export const LEGACY_REDIRECTS: readonly LegacyRedirect[] = [
  { from: '/yhteistyot', to: '/digimarkkinointi', label: 'Digimarkkinointi' },
  { from: '/videot', to: '/digimarkkinointi', label: 'Digimarkkinointi' },
  { from: '/danielista', to: '/digimarkkinointi', label: 'Digimarkkinointi' },
  { from: '/hinnasto', to: '/digimarkkinointi', label: 'Digimarkkinointi' },
  { from: '/tulokset', to: '/digimarkkinointi', label: 'Digimarkkinointi' },
  { from: '/ota-yhteytta', to: '/yhteydenotto', label: 'Yhteydenotto' },
]

export const routes: readonly AppRouteDef[] = defineRoutes(
  [
    {
      id: 'home',
      path: '/',
      title: `${BRAND} – digimarkkinointi ja verkkosivut`,
      description:
        'Kokoa yrityksellesi UGC-videot, kaupallinen yhteistyö tai myyntiä tukevat verkkosivut ja näe hinta heti. Varaa maksuton palaveri.',
      theme: 'duo',
      step: 1,
      analyticsName: 'home',
      ogImage: 'og/duo.png',
    },
    {
      id: 'okkuva-intro',
      path: '/digimarkkinointi',
      title: 'UGC-videot ja kaupallinen yhteistyö yrityksille | Okkuva',
      description:
        'UGC-mainosvideot yrityksesi kanaviin ja kaupalliset yhteistyöt Danielin Instagramissa, Facebookissa ja TikTokissa. Alkaen 200 € + alv.',
      theme: 'okkuva',
      pathId: 'okkuva',
      step: 2,
      analyticsName: 'okkuva-intro',
      ogImage: 'og/okkuva.png',
      breadcrumbLabel: 'Digimarkkinointi',
      jsonLd: (ctx) => serviceJsonLd('okkuva', ctx, site),
    },
    {
      id: 'hades-intro',
      path: '/verkkosivut',
      title: 'Verkkosivut yritykselle – päivittyvät Facebookista | Hades Design',
      description:
        'Myyntiä tukevat yksi- tai monisivuiset verkkosivut. Julkaise Facebookissa kuten ennenkin – verkkosivusi päivittyvät automaattisesti.',
      theme: 'hades',
      pathId: 'hades',
      step: 2,
      analyticsName: 'hades-intro',
      ogImage: 'og/hades.png',
      breadcrumbLabel: 'Verkkosivut',
      jsonLd: (ctx) => serviceJsonLd('hades', ctx, site),
    },
    {
      id: 'boost-intro',
      path: '/kunnon-boosti',
      title: 'Kunnon boosti: verkkosivut ja digimarkkinointi −20 %',
      description:
        'Yhdistä Hades Designin verkkosivut ja Okkuvan videot – säästät 20 % kaikista kertaluonteisista hinnoista. Varaa maksuton palaveri.',
      theme: 'duo',
      pathId: 'boost',
      step: 2,
      analyticsName: 'boost-intro',
      ogImage: 'og/boost.png',
      breadcrumbLabel: 'Kunnon boosti',
      jsonLd: (ctx) => serviceJsonLd('boost', ctx, site),
    },
    ...(
      [
        ['okkuva', 'digimarkkinointi', 'Digimarkkinointi', 'okkuva'],
        ['hades', 'verkkosivut', 'Verkkosivut', 'hades'],
        ['boost', 'kunnon-boosti', 'Kunnon boosti', 'duo'],
      ] as const
    ).flatMap(([pathId, slug, label, theme]): AppRouteDef[] => [
      {
        id: `${pathId}-configure`,
        path: `/${slug}/valitse`,
        title: `Kokoa paketti – ${label} | ${BRAND}`,
        description: `Valitse palvelut ja näe hinta heti – ${label.toLowerCase()}. Kaikki hinnat + alv.`,
        theme,
        pathId,
        step: 3,
        analyticsName: `${pathId}-configure`,
        indexable: false,
        ogImage: `og/${pathId}.png`,
      },
      {
        id: `${pathId}-summary`,
        path: `/${slug}/yhteenveto`,
        title: `Yhteenveto ja palaveripyyntö – ${label} | ${BRAND}`,
        description: `Tarkista valintasi, valitse palaverin ajankohta ja varaa maksuton palaveri – ${label.toLowerCase()}.`,
        theme,
        pathId,
        step: 4,
        guard: 'validSelection',
        analyticsName: `${pathId}-summary`,
        indexable: false,
      },
    ]),
    {
      id: 'success',
      path: '/kiitos',
      title: `Kiitos palaveripyynnöstä | ${BRAND}`,
      description: 'Palaveripyyntösi on vastaanotettu. Daniel vahvistaa ajan erikseen Teams-kutsulla.',
      theme: 'duo',
      guard: 'receipt',
      analyticsName: 'success',
      indexable: false,
    },
    {
      id: 'contact',
      path: '/yhteydenotto',
      title: `Ota yhteyttä | ${BRAND}`,
      description: 'Kysy räätälöidystä videotuotannosta, videosarjan sponsoroinnista tai muusta asiasta. Daniel vastaa sähköpostitse.',
      theme: 'duo',
      analyticsName: 'contact',
      ogImage: 'og/duo.png',
      breadcrumbLabel: 'Yhteydenotto',
    },
    {
      id: 'privacy',
      path: '/tietosuojaseloste',
      title: `Tietosuojaseloste | ${BRAND}`,
      description: 'Miten käsittelemme palaveripyyntöjen ja yhteydenottojen tietoja okkuva.fi-sivustolla ja mitä selaimeesi tallennetaan.',
      theme: 'duo',
      analyticsName: 'privacy',
      breadcrumbLabel: 'Tietosuojaseloste',
    },
    {
      id: 'design',
      path: '/_design',
      title: 'Design System – katselmointi',
      description: 'Kehityskäyttöön: teemat, tokenit ja komponentit kaikissa teemoissa (ei tuotantobuildissa).',
      theme: 'duo',
      analyticsName: 'design',
      indexable: false,
      devOnly: true,
    },
    {
      id: 'not-found',
      path: '/404',
      title: `Sivua ei löytynyt | ${BRAND}`,
      description: 'Etsimääsi sivua ei löytynyt. Valitse palvelu: digimarkkinointi, verkkosivut tai Kunnon boosti.',
      theme: 'duo',
      analyticsName: 'not-found',
      indexable: false,
      kind: 'notFound',
    },
  ],
  LEGACY_REDIRECTS,
)
