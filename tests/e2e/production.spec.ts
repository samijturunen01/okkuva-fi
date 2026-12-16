/**
 * Tuotantobuildin tarkistukset (dist-prod, https://okkuva.fi/): SEO (TESTING.md §8), CSP-savutesti
 * (§10), tason 0 analytiikka = ei yhtään kolmannen osapuolen pyyntöä (§4.7) ja ettei tuotannossa
 * näy esikatselumerkintöjä.
 */
import { expect, test, type Page } from '@playwright/test'
import { pageRoutes, routesForMode } from '../../src/core/routing/registry'
import { routes } from '../../src/routes'
import { PROD_PORT } from '../env'

const SITE = 'https://okkuva.fi/'
const ORIGIN = `http://127.0.0.1:${PROD_PORT}`
const prodRoutes = pageRoutes(routesForMode(routes, 'production'))
const INDEXABLE = ['/', '/digimarkkinointi', '/verkkosivut', '/kunnon-boosti', '/yhteydenotto', '/tietosuojaseloste']
const ALLOWED_LD_TYPES = new Set(['WebSite', 'Organization', 'PropertyValue', 'Service', 'Offer', 'UnitPriceSpecification', 'BreadcrumbList', 'ListItem'])

/** CSP-rikkomukset ja kaikki pyynnöt talteen ennen sivun skriptejä. */
async function watch(page: Page) {
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await page.addInitScript(() => {
    const w = window as unknown as { __csp: string[] }
    w.__csp = []
    document.addEventListener('securitypolicyviolation', (e) => w.__csp.push(`${e.violatedDirective} ${e.blockedURI}`))
  })
  return { requests, violations: () => page.evaluate(() => (window as unknown as { __csp: string[] }).__csp) }
}

const meta = (page: Page, selector: string, attr = 'content') => page.locator(selector).first().getAttribute(attr)

function ldTypes(node: unknown, out: string[] = []): string[] {
  if (Array.isArray(node)) node.forEach((n) => ldTypes(n, out))
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k === '@type') out.push(...(Array.isArray(v) ? v : [v as string]))
      else ldTypes(v, out)
    }
  }
  return out
}

function offerPrices(node: unknown, out: number[] = []): number[] {
  if (Array.isArray(node)) node.forEach((n) => offerPrices(n, out))
  else if (node && typeof node === 'object') {
    const o = node as Record<string, unknown>
    if (o['@type'] === 'UnitPriceSpecification') out.push(Number(o.price))
    Object.values(o).forEach((v) => offerPrices(v, out))
  }
  return out
}

test.describe('tuotantobuild', () => {
  for (const route of prodRoutes) {
    test(`${route.path}: head, CSP ja ei kolmansia osapuolia`, async ({ page }) => {
      const w = await watch(page)
      const response = await page.goto(route.path)
      expect(response?.status()).toBe(200)
      // Head tarkistetaan palvelimen HTML:stä (vaihesuojat voivat ohjata selaimessa eteenpäin).
      const html = (await response?.text()) ?? ''
      const attr = (re: RegExp) => re.exec(html)?.[1]
      expect(html).toMatch(/<html lang="fi" data-theme="(duo|okkuva|hades)">/)
      expect(html.slice(html.indexOf('<body')).match(/<h1[\s>]/g)).toHaveLength(1)
      expect(attr(/<link rel="canonical" href="([^"]+)"/)).toBe(route.path === '/' ? SITE : `${SITE}${route.path.slice(1)}`)
      const robots = attr(/<meta name="robots" content="([^"]+)"/) ?? ''
      if (INDEXABLE.includes(route.path)) expect(robots).toBe('index, follow')
      else expect(robots).toMatch(/^noindex/)
      // CSP: meta ja referrer paikallaan, ei rikkomuksia.
      expect(attr(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)).toContain("default-src 'self'")
      expect(html).toContain('<meta name="referrer" content="strict-origin-when-cross-origin"')
      await page.waitForLoadState('networkidle')
      await expect(page.locator('h1')).toHaveCount(1)
      expect(await w.violations()).toEqual([])
      // Taso 0: ei yhtään pyyntöä toiseen originiin (ei analytiikkaa, ei fonttipalveluita, ei Turnstilea ilman lomaketta).
      expect(w.requests.filter((u) => !u.startsWith(ORIGIN) && !u.startsWith('data:'))).toEqual([])
      // Ei esikatselumerkintöjä tuotannossa.
      await expect(page.getByText(/Oikeudet vahvistamatta|Esikatselu – ei julkaistu/)).toHaveCount(0)
    })
  }

  test('indeksoitavat sivut: uniikit title ja description, OG-kuvat 1200 × 630', async ({ page, request }) => {
    const titles = new Set<string>()
    const descriptions = new Set<string>()
    for (const path of INDEXABLE) {
      await page.goto(path)
      const title = await page.title()
      const description = (await meta(page, 'meta[name="description"]')) ?? ''
      expect(title.length, path).toBeLessThanOrEqual(65)
      expect(description.length, path).toBeGreaterThanOrEqual(70)
      expect(description.length, path).toBeLessThanOrEqual(160)
      titles.add(title)
      descriptions.add(description)
      if (path === '/tietosuojaseloste') continue
      const og = await meta(page, 'meta[property="og:image"]')
      expect(og, path).toMatch(new RegExp(`^${SITE}og/(duo|okkuva|hades|boost)\\.png$`))
      const png = await (await request.get(`/${og!.slice(SITE.length)}`)).body()
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], og!).toEqual([1200, 630])
      expect(await meta(page, 'meta[name="twitter:card"]')).toBe('summary_large_image')
    }
    expect(titles.size).toBe(INDEXABLE.length)
    expect(descriptions.size).toBe(INDEXABLE.length)
  })

  test('sitemap.xml = indeksoitavat sivut; robots.txt viittaa siihen', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text()
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort()
    expect(locs).toEqual(INDEXABLE.map((p) => (p === '/' ? SITE : `${SITE}${p.slice(1)}`)).sort())
    expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${SITE}sitemap.xml`)
    expect((await request.get('/CNAME')).ok()).toBe(true)
  })

  test('JSON-LD: vain sallitut tyypit, Offer-hinnat näkyvät sivulla', async ({ page }) => {
    for (const path of ['/', '/digimarkkinointi', '/verkkosivut', '/kunnon-boosti']) {
      await page.goto(path)
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
      expect(blocks.length, path).toBeGreaterThan(0)
      const data = blocks.map((b) => JSON.parse(b))
      for (const t of ldTypes(data)) expect(ALLOWED_LD_TYPES.has(t), `${path}: ${t}`).toBe(true)
      const text = (await page.locator('main').innerText()).replace(/[\u00a0\u202f]/g, ' ')
      for (const euros of offerPrices(data)) {
        const shown = euros.toLocaleString('fi-FI', { maximumFractionDigits: 0 }).replace(/[\u00a0\u202f]/g, ' ')
        expect(text, `${path}: ${euros} €`).toContain(`${shown} €`)
      }
    }
  })

  test('sisäiset palvelulinkit ovat <a href> -linkkejä', async ({ page }) => {
    await page.goto('/')
    for (const href of ['/digimarkkinointi', '/verkkosivut', '/kunnon-boosti', '/tietosuojaseloste', '/yhteydenotto']) {
      await expect(page.locator(`a[href="${href}"]`).first()).toBeAttached()
    }
  })
})
