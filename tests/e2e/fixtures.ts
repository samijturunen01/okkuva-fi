/**
 * E2E-apurit (TESTING.md §5): hallittu Apps Script -vastaaja ja vale-Turnstile. Oikeaan Apps
 * Scriptiin tai Cloudflareen ei lähde yhtään pyyntöä – page.route() sieppaa molemmat.
 */
import { expect, type Page, type Route } from '@playwright/test'
import { E2E_ENDPOINT, FIXED_NOW } from '../env'

export { FIXED_NOW }

/** P-B01 (Kunnon boosti): 2 050 / −410 / 1 640 € + 95 €/kk. */
export const P_B01_SUMMARY = '/kunnon-boosti/yhteenveto?v=1&sivut=moni&kauppa=1&maksut=kortti,pankki&yllapito=1&ugc=3'

export const CONTACT = {
  company: 'Testiyritys Oy',
  name: 'Maija Meikäläinen',
  email: 'maija@example.fi',
  phone: '040 123 4567',
}

/**
 * Vale-Turnstile: render/execute/reset/remove ja välitön token mikrotehtävänä (toimii myös
 * page.clock.install()-kellolla). mode 'error' laukaisee error-callbackin.
 */
export async function fakeTurnstile(page: Page, mode: 'ok' | 'error' = 'ok') {
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `(() => {
        let opts = null
        window.turnstile = {
          render(el, o) { opts = o; return 'w1' },
          execute() { Promise.resolve().then(() => ${mode === 'ok' ? "opts.callback('XXXX.DUMMY.TOKEN.XXXX')" : "opts['error-callback']('110200')"}) },
          reset() {},
          remove() {},
        }
        if (typeof window.__okhTurnstileLoaded === 'function') window.__okhTurnstileLoaded()
      })()`,
    }),
  )
}

export type Reply = Record<string, unknown> | 'hang' | 'network-error'

/**
 * Hallittu vastaaja: vastaukset jonosta (viimeinen toistuu). Palauttaa lähetetyt rungot.
 * 'hang' = ei vastausta ennen kuin release() kutsutaan; 'network-error' = yhteys katkeaa.
 */
export async function mockBackend(page: Page, replies: Reply[]) {
  const bodies: Array<Record<string, unknown>> = []
  const hanging: Route[] = []
  let i = 0
  await page.route(E2E_ENDPOINT, async (route) => {
    const request = route.request()
    bodies.push(JSON.parse(request.postData() ?? '{}') as Record<string, unknown>)
    const reply = replies[Math.min(i, replies.length - 1)]
    i++
    if (reply === 'hang') {
      hanging.push(route)
      return
    }
    if (reply === 'network-error') return route.abort('failed')
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(reply) })
  })
  return {
    bodies,
    /** Vapauttaa roikkuvat pyynnöt (selain on jo luopunut niistä aikakatkaisussa). */
    release: async () => {
      for (const r of hanging.splice(0)) await r.abort('timedout').catch(() => undefined)
    },
  }
}

export const ok = (over: Record<string, unknown> = {}) => ({ ok: true, requestId: 'OKH-261214-7F3KQ', confirmation: 'sent', ...over })
export const fail = (code: string, over: Record<string, unknown> = {}) => ({ ok: false, code, ...over })

/** Yhteenvetosivu P-B01-valinnoilla suoralla linkillä (URL-peili, STATE_MANAGEMENT §5). */
export async function openSummary(page: Page, url = P_B01_SUMMARY) {
  await page.goto(url)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Yhteenveto ja palaveripyyntö')
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
}

/** Ke 16.12.2026 klo 10.00 (bundle 90 min) + yhteystiedot. */
export async function fillBooking(page: Page) {
  await page.getByRole('gridcell', { name: /^keskiviikko 16\. joulukuuta/ }).click()
  await page.getByRole('radio', { name: '10.00–11.30' }).check()
  await page.getByLabel('Yrityksen nimi', { exact: true }).fill(CONTACT.company)
  await page.getByLabel('Yhteyshenkilön nimi', { exact: true }).fill(CONTACT.name)
  await page.getByLabel('Sähköposti', { exact: true }).fill(CONTACT.email)
  await page.getByLabel('Puhelinnumero', { exact: true }).fill(CONTACT.phone)
}

/** Vaiheen 4 "Palveluvalintasi"-kortti (näkyy kaikilla leveyksillä; sivupaneeli vain desktopilla). */
export const selectionsCard = (page: Page) => page.getByRole('region', { name: /^Palveluvalintasi/ })

export const submitButton = (page: Page) => page.getByRole('button', { name: /Varaa maksuton palaveri/ })

/** Valinnat, aika ja yhteystiedot ovat ennallaan (virheen jälkeen mitään ei menetetä). */
export async function expectPreserved(page: Page, { slot = true } = {}) {
  await expect(page.getByLabel('Yrityksen nimi', { exact: true })).toHaveValue(CONTACT.company)
  await expect(page.getByLabel('Sähköposti', { exact: true })).toHaveValue(CONTACT.email)
  await expect(page.getByLabel('Puhelinnumero', { exact: true })).toHaveValue(CONTACT.phone)
  if (slot) await expect(page.getByRole('radio', { name: '10.00–11.30' })).toBeChecked()
  await expect(selectionsCard(page)).toContainText(/1\s640\s€/)
}
