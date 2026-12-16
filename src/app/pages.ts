/**
 * Reittien sivukomponentit (avain = reitin id). Jokainen sivu on oma chunkinsa (ARCHITECTURE.md §11).
 */
import type { AppRouteDef } from '../core/routing/registry'
import { lazyPage, type PreloadableComponent } from './lazy'

export interface PageProps {
  route: AppRouteDef
}

const home = lazyPage<PageProps>(() => import('../features/home/HomePage'))
const okkuvaIntro = lazyPage<PageProps>(() => import('../features/intro/OkkuvaIntro'))
const hadesIntro = lazyPage<PageProps>(() => import('../features/intro/HadesIntro'))
const boostIntro = lazyPage<PageProps>(() => import('../features/intro/BoostIntro'))
const configure = lazyPage<PageProps>(() => import('../features/configurator/ConfiguratorPage'))
const summary = lazyPage<PageProps>(() => import('../features/summary/SummaryPage'))
const success = lazyPage<PageProps>(() => import('../features/success/SuccessPage'))
const contact = lazyPage<PageProps>(() => import('../features/contact/OtherContactPage'))
const privacy = lazyPage<PageProps>(() => import('../features/legal/PrivacyPage'))
const design = lazyPage<PageProps>(() => import('../features/design/DesignSystemPage'))
const notFound = lazyPage<PageProps>(() => import('../features/notfound/NotFoundPage'))

/**
 * Sivujen lähdetiedostot (sama kuin yllä olevat import-polut). Prerender lisää näiden CSS:n ja
 * JS-chunkin suoraan sivun HTML:ään (Viten manifest), jottei sivu piirry ensin ilman omaa tyyliään
 * (Lighthouse CLS 0,58 ennen korjausta). Testi: routes.test.ts.
 */
export const PAGE_FILES: Readonly<Record<string, string>> = {
  home: 'src/features/home/HomePage.tsx',
  'okkuva-intro': 'src/features/intro/OkkuvaIntro.tsx',
  'hades-intro': 'src/features/intro/HadesIntro.tsx',
  'boost-intro': 'src/features/intro/BoostIntro.tsx',
  'okkuva-configure': 'src/features/configurator/ConfiguratorPage.tsx',
  'hades-configure': 'src/features/configurator/ConfiguratorPage.tsx',
  'boost-configure': 'src/features/configurator/ConfiguratorPage.tsx',
  'okkuva-summary': 'src/features/summary/SummaryPage.tsx',
  'hades-summary': 'src/features/summary/SummaryPage.tsx',
  'boost-summary': 'src/features/summary/SummaryPage.tsx',
  success: 'src/features/success/SuccessPage.tsx',
  contact: 'src/features/contact/OtherContactPage.tsx',
  privacy: 'src/features/legal/PrivacyPage.tsx',
  design: 'src/features/design/DesignSystemPage.tsx',
  'not-found': 'src/features/notfound/NotFoundPage.tsx',
}

export const PAGES: Readonly<Record<string, PreloadableComponent<PageProps>>> = {
  home,
  'okkuva-intro': okkuvaIntro,
  'hades-intro': hadesIntro,
  'boost-intro': boostIntro,
  'okkuva-configure': configure,
  'hades-configure': configure,
  'boost-configure': configure,
  'okkuva-summary': summary,
  'hades-summary': summary,
  'boost-summary': summary,
  success,
  contact,
  privacy,
  design,
  'not-found': notFound,
}
