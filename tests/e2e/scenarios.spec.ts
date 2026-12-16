/**
 * Epäonnistumis- ja palautumisskenaariot (TESTING.md §5.2): E2E-F01…F05, F14…F18.
 * Lähetyksen vastauskoodit (F06–F13): submission.spec.ts.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { CONTACT, fakeTurnstile, fillBooking, FIXED_NOW, mockBackend, ok, openSummary, P_B01_SUMMARY, selectionsCard, submitButton } from './fixtures'

const eur = (s: string) => new RegExp(s.replace(/ /g, '\\s'))
const priceArea = (page: Page) => page.getByRole('complementary', { name: 'Hintayhteenveto' }).or(page.getByRole('region', { name: 'Hinta' })).filter({ visible: true }).first()

async function choose(input: Locator) {
  await input.locator('xpath=ancestor::label[1]').click()
  await expect(input).toBeChecked()
}

async function continueToSummary(page: Page) {
  const desktop = page.getByRole('complementary', { name: 'Hintayhteenveto' }).getByRole('button', { name: /Jatka yhteenvetoon/ })
  if (await desktop.isVisible()) await desktop.click()
  else await page.getByRole('region', { name: 'Hinta' }).getByRole('button', { name: 'Jatka' }).click()
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW)
})

test('E2E-F01 bundlesta poistetaan UGC: alennus pois heti, varoitus, virheyhteenveto, jatko pelkillä verkkosivuilla', async ({ page }) => {
  await page.goto('/kunnon-boosti/valitse?v=1&sivut=moni&kauppa=1&ugc=3')
  await expect(priceArea(page)).toContainText(eur('1 640 €'))
  await choose(page.getByRole('radio', { name: /^Ei videoita/ }))
  await expect(priceArea(page)).toContainText(eur('1 500 €'))
  await expect(page).toHaveURL(/\/kunnon-boosti\/valitse/)
  const warning = page.getByRole('status').filter({ hasText: 'Kunnon boosti -alennus ei ole voimassa' })
  await expect(warning).toBeVisible()
  await continueToSummary(page)
  await expect(page.getByRole('alert').filter({ hasText: 'Tarkista seuraavat kohdat' })).toBeFocused()
  await expect(page).toHaveURL(/\/kunnon-boosti\/valitse/)
  await warning.getByRole('button', { name: 'Jatka pelkillä verkkosivuilla' }).click()
  await expect(page).toHaveURL(/\/verkkosivut\/valitse/)
  await expect(page.getByRole('radio', { name: /^Monisivuiset verkkosivut/ })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: /^Verkkokauppa ja hallintapaneeli/ })).toBeChecked()
  await expect(priceArea(page)).toContainText(eur('1 500 €'))
})

test('E2E-F02 "Poista verkkosivupalvelut" + "Kumoa"; kumoa katoaa 10 s jälkeen', async ({ page }) => {
  await page.clock.install({ time: FIXED_NOW })
  await page.goto('/kunnon-boosti/valitse?v=1&sivut=moni&kauppa=1&ugc=3')
  await expect(priceArea(page)).toContainText(eur('1 640 €'))
  await page.getByRole('button', { name: 'Poista verkkosivupalvelut' }).click()
  await expect(page.getByRole('radio', { name: /^Monisivuiset verkkosivut/ })).not.toBeChecked()
  await expect(priceArea(page)).toContainText(eur('550 €'))
  const undo = page.getByRole('button', { name: /Kumoa/ }).first()
  await undo.click()
  await expect(page.getByRole('radio', { name: /^Monisivuiset verkkosivut/ })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: /^Verkkokauppa ja hallintapaneeli/ })).toBeChecked()
  await expect(priceArea(page)).toContainText(eur('1 640 €'))
  await page.getByRole('button', { name: 'Poista verkkosivupalvelut' }).click()
  await expect(page.getByRole('button', { name: /Kumoa/ })).toHaveCount(1)
  await page.clock.runFor(10_200)
  await expect(page.getByRole('button', { name: /Kumoa/ })).toHaveCount(0)
})

test('E2E-F03 suora linkki yhteenvetoon tyhjällä tilalla → konfiguraattori ja virheyhteenveto fokuksessa', async ({ page }) => {
  await page.goto('/verkkosivut/yhteenveto')
  await expect(page).toHaveURL(/\/verkkosivut\/valitse/)
  const summary = page.getByRole('alert').filter({ hasText: 'Tarkista valinnat ennen yhteenvetoa' })
  await expect(summary).toBeFocused()
  await expect(summary.getByRole('link')).not.toHaveCount(0)
})

test('E2E-F04 jaettu linkki virheellisillä arvoilla: pudotus, rajaus 10 kieleen, ilmoitus, ei kaatumista', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/kunnon-boosti/valitse?v=1&sivut=moni&ugc=2&kielet=99&tuntematon=1')
  await expect(page.getByText('Osa linkin valinnoista ei ollut voimassa, ja ne ohitettiin.')).toBeVisible()
  await expect(page.getByRole('radio', { name: /^Ei videoita/ })).toBeChecked()
  await expect(page.getByRole('spinbutton', { name: /Monikielisyys/ })).toHaveValue('10')
  await expect(page).toHaveURL(/kielet=10/)
  await expect(page).not.toHaveURL(/tuntematon|ugc=/)
  expect(errors).toEqual([])
})

test('E2E-F05 tyhjä lomake: virheyhteenveto (alert, fokus, linkit kenttiin), aria-invalid; korjauksen jälkeen lähetys onnistuu', async ({ page }) => {
  await fakeTurnstile(page)
  const backend = await mockBackend(page, [ok()])
  await openSummary(page)
  await submitButton(page).click()
  const summary = page.getByRole('alert').filter({ hasText: 'Tarkista seuraavat kohdat' })
  await expect(summary).toBeFocused()
  await expect(summary.getByRole('link')).toHaveCount(5)
  await expect(page.getByLabel('Yrityksen nimi', { exact: true })).toHaveAttribute('aria-invalid', 'true')
  await summary.getByRole('link', { name: /sähköposti/i }).click()
  await expect(page.getByLabel('Sähköposti', { exact: true })).toBeFocused()
  expect(backend.bodies).toHaveLength(0)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
})

test('E2E-F14 päivitys vaiheessa 4: valinnat ja aika palautuvat, yhteystiedot tyhjät', async ({ page }) => {
  await openSummary(page)
  await fillBooking(page)
  await page.reload()
  await expect(selectionsCard(page)).toContainText(eur('1 640 €'))
  await expect(page.getByRole('radio', { name: '10.00–11.30' })).toBeChecked()
  await expect(page.getByLabel('Yrityksen nimi', { exact: true })).toHaveValue('')
  await expect(page.getByLabel('Sähköposti', { exact: true })).toHaveValue('')
  const stored = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(sessionStorage))))
  for (const v of Object.values(CONTACT)) expect(stored).not.toContain(v)
})

test('E2E-F15 tallennettu eri hinnastoversio → "Hinnasto on päivittynyt"', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('e2e-seeded')) return
    sessionStorage.setItem('e2e-seeded', '1')
    sessionStorage.setItem(
      'okh:config:v1',
      JSON.stringify({ schema: 1, catalogVersion: '2025-01-v0', selection: { website: { type: 'one-page', booking: false, shop: false, extraLanguages: 0, analytics: false }, payments: { card: true, bank: false }, care: false, ugc: { videos: 0, danielCount: 0, adRightsCount: 0 }, collab: { interview: { selected: false, rights: false }, destination: { selected: false, rights: false } } }, slot: null, savedAt: 0 }),
    )
  })
  await page.goto('/verkkosivut/valitse')
  await expect(page.getByText('Hinnasto on päivittynyt – tarkista valintasi.')).toBeVisible()
  await expect(page.getByRole('radio', { name: /^Yksisivuiset verkkosivut/ })).toBeChecked()
})

test.describe('E2E-F16 JavaScript pois', () => {
  test.use({ javaScriptEnabled: false })
  test('palvelusivut luettavissa, konfiguraattorissa noscript-ohje', async ({ page, request }) => {
    for (const path of ['/', '/digimarkkinointi', '/verkkosivut', '/kunnon-boosti']) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    }
    await page.goto('/verkkosivut')
    await expect(page.locator('main')).toContainText(eur('1 000 €'))
    // Chromiumin skriptien emulointi ei renderöi <noscript>-sisältöä → tarkistetaan prerenderöity HTML.
    for (const path of ['/digimarkkinointi/valitse', '/verkkosivut/valitse', '/kunnon-boosti/valitse']) {
      const html = await (await request.get(path)).text()
      const box = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)?.[1] ?? ''
      expect(box, path).toContain('<strong>Palvelukonfiguraattori tarvitsee JavaScriptin.</strong>')
      expect(box, path).toContain('okkuvalle@gmail.com')
    }
  })
})

test('E2E-F17 sessionStorage estetty: ostopolku toimii, päivitys menettää valinnat', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new DOMException('estetty', 'SecurityError')
      },
    })
  })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/digimarkkinointi/valitse')
  await choose(page.getByRole('radio', { name: /^3 videota/ }))
  await expect(priceArea(page)).toContainText(eur('550 €'))
  await continueToSummary(page)
  await expect(page).toHaveURL(/\/digimarkkinointi\/yhteenveto\?v=1&ugc=3/)
  await expect(selectionsCard(page)).toContainText(eur('550 €'))
  expect(errors).toEqual([])
  // URL-peili säilyttää valinnat myös ilman tallennusta; ilman kyselyä ne katoavat (hyväksytty).
  await page.goto('/digimarkkinointi/valitse')
  await expect(page.getByRole('radio', { name: /^Ei videoita/ })).toBeChecked()
})

test('E2E-F18 etusivu: ei .mp4-pyyntöjä latauksessa; "Toista video" lataa täyden videon', async ({ page }) => {
  const mp4: string[] = []
  page.on('request', (r) => {
    if (/\.mp4(\?|$)/.test(r.url())) mp4.push(r.url())
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  // window.scrollBy: mouse.wheel ei toimi mobiili-WebKitissä.
  await page.evaluate(() => window.scrollBy(0, 4000))
  await page.waitForTimeout(500)
  expect(mp4).toEqual([])
  const play = page.getByRole('button', { name: /Toista video/ }).first()
  await play.scrollIntoViewIfNeeded()
  await play.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect.poll(() => mp4.some((u) => /full-(540|720)\.mp4/.test(u))).toBe(true)
  expect(mp4.some((u) => /preview\.mp4/.test(u))).toBe(false)
})

test('P_B01-linkki toimii suoraan yhteenvedossa (URL-peili)', async ({ page }) => {
  await page.goto(P_B01_SUMMARY)
  await expect(selectionsCard(page)).toContainText(eur('1 640 €'))
})
