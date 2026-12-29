/**
 * Saavutettavuus (TESTING.md §7, WCAG 2.2 AA): axe jokaisella reitillä ja keskeisissä tiloissa,
 * näppäimistöpolku, reduced motion. 0 rikkomusta.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { pageRoutes, routesForMode } from '../../src/core/routing/registry'
import { routes } from '../../src/routes'
import { fakeTurnstile, fillBooking, FIXED_NOW, mockBackend, ok, openSummary, submitButton } from './fixtures'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

async function axe(page: Page, label: string) {
  const result = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  const summary = result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}× ${v.nodes[0]?.target.join(' ')} – ${v.help}`)
  expect(summary, label).toEqual([])
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW)
})

for (const route of pageRoutes(routesForMode(routes, 'preview'))) {
  test(`axe ${route.path}`, async ({ page }) => {
    await page.goto(route.path)
    await page.waitForLoadState('networkidle')
    await axe(page, route.path)
  })
}

test('axe: 404', async ({ page }) => {
  await page.goto('/ei-ole')
  await axe(page, '404')
})

test('axe: konfiguraattori valinnoilla ja bundle rikki -varoitus', async ({ page }) => {
  await page.goto('/kunnon-boosti?v=1&sivut=moni&kauppa=1&maksut=kortti,pankki&yllapito=1&ugc=3&daniel=1&haastattelu=oikeudet')
  await axe(page, 'boost valittu')
  await page.goto('/kunnon-boosti?v=1&sivut=moni&ugc=3')
  await page.locator('label', { has: page.getByRole('radio', { name: /^Ei videoita/ }) }).click()
  await expect(page.getByRole('status').filter({ hasText: 'ei ole voimassa' }).first()).toBeVisible()
  await axe(page, 'bundle rikki')
})

test('axe: vaihesuojan virheyhteenveto', async ({ page }) => {
  await page.goto('/verkkosivut/yhteenveto')
  await expect(page.getByRole('alert').first()).toBeVisible()
  await axe(page, 'vaihesuojan virheyhteenveto')
})

test('axe: yhteenveto – kalenteri valittu, lomakevirheet, kiitossivu', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [ok()])
  await openSummary(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').first()).toBeFocused()
  await axe(page, 'lomakevirheet')
  await fillBooking(page)
  await axe(page, 'kalenteri ja aika valittu')
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Kiitos/)
  await axe(page, 'kiitos')
})

test('axe: palvelutietojen dialogit (OP-32, OP-33) auki; Esc sulkee ja fokus palaa', async ({ page }) => {
  await page.goto('/digimarkkinointi?v=1&ugc=3&haastattelu=1')
  await expect(page.locator('#tiedot-ugc')).toBeVisible()
  await expect(page.locator('#tiedot-collab')).toBeVisible()
  await axe(page, 'Okkuva: valintojen tiedot näkyvissä')
  for (const name of [/^Lisätietoja\W+UGC-markkinointi$/, /^Lisätietoja\W+Kaupallinen yhteistyö$/]) {
    const button = page.getByRole('button', { name })
    await button.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await axe(page, String(name))
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(button).toBeFocused()
  }
  await page.goto('/verkkosivut')
  const talos = page.getByRole('button', { name: 'Lisätietoja automaattisista Facebook-päivityksistä' })
  await talos.click()
  await expect(page.getByRole('dialog', { name: 'Automaattiset päivitykset Facebookista' })).toBeVisible()
  await axe(page, 'TALOS-dialogi')
  await page.keyboard.press('Escape')
  await expect(talos).toBeFocused()
  await page.goto('/kunnon-boosti')
  const boost = page.getByRole('button', { name: 'Lisätietoja kunnon boostista' })
  await boost.click()
  await expect(page.getByRole('dialog', { name: /Kunnon boosti/ })).toBeVisible()
  await axe(page, 'Kunnon boosti -dialogi')
  await page.keyboard.press('Escape')
  await expect(boost).toBeFocused()
})

test('axe: mobiilin hintaerittely (bottom sheet) auki; Esc sulkee ja fokus palaa', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/kunnon-boosti?v=1&sivut=moni&kauppa=1&ugc=3')
  const details = page.getByRole('region', { name: 'Hinta' }).getByRole('button', { name: /Erittely/ })
  await details.click()
  const sheet = page.getByRole('dialog', { name: 'Hintaerittely' })
  await expect(sheet).toBeVisible()
  // Odotetaan avausanimaation loppuun: kesken liu'un läpikuultava teksti antaisi väärän kontrastituloksen.
  await sheet.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)))
  await axe(page, 'bottom sheet')
  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await expect(details).toBeFocused()
})

test('näppäimistö: palvelukortti, valinta välilyönnillä, kalenteri nuolilla ja lähetys Enterillä', async ({ page }) => {
  await fakeTurnstile(page)
  const backend = await mockBackend(page, [ok()])
  await page.goto('/')
  // Ensimmäinen sarkain: ohituslinkki.
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Siirry sisältöön' })).toBeFocused()
  const okkuva = page.locator('a[data-path="okkuva"]')
  await okkuva.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/digimarkkinointi$/)

  await page.goto('/digimarkkinointi')
  await page.getByRole('radio', { name: /^Ei videoita/ }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: /^1 video/ })).toBeChecked()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: /^3 videota/ })).toBeChecked()
  await page.getByRole('button', { name: 'Lisää: Daniel esiintyy videolla' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('spinbutton', { name: /Daniel esiintyy videolla/ })).toHaveValue('1')

  await page.goto('/digimarkkinointi/yhteenveto?v=1&ugc=3&daniel=1')
  const first = page.getByRole('gridcell', { name: /^tiistai 15\. joulukuuta/ })
  await first.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('gridcell', { name: /^keskiviikko 16\. joulukuuta/ })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('gridcell', { name: /^keskiviikko 16\. joulukuuta/ })).toHaveAttribute('aria-selected', 'true')
  await page.getByRole('radio', { name: '9.00–9.30' }).focus()
  await page.keyboard.press('Space')
  await expect(page.getByRole('radio', { name: '9.00–9.30' })).toBeChecked()
  for (const [label, value] of [['Yrityksen nimi', 'Testiyritys Oy'], ['Yhteyshenkilön nimi', 'Maija Meikäläinen'], ['Sähköposti', 'maija@example.fi'], ['Puhelinnumero', '040 123 4567']]) {
    await page.getByLabel(label, { exact: true }).focus()
    await page.keyboard.type(value)
  }
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/kiitos$/)
  expect(backend.bodies[0]).toMatchObject({ path: 'okkuva', slot: { date: '2026-12-16', time: '09:00' } })
})

test('reduced motion: ei siirtymäanimaatioita eikä videoesikatseluja', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const previews: string[] = []
  page.on('request', (r) => {
    if (/preview\.mp4/.test(r.url())) previews.push(r.url())
  })
  await page.goto('/')
  const cards = page.locator('[data-reference-id], article').first()
  await cards.hover().catch(() => undefined)
  await page.waitForTimeout(800)
  expect(previews).toEqual([])
  const duration = await page.evaluate(() => getComputedStyle(document.querySelector('main') as Element).animationDuration)
  expect(['0s', '1e-05s', '0.00001s']).toContain(duration)
})
