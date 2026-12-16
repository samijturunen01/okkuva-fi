/**
 * Lähetys ja vastausten käsittely (IMPLEMENTATION_PLAN 3.12, TESTING.md §5: E2E-F05…F13,
 * EMAIL_BACKEND.md §4.2, §5, §6). Backend = hallittu vastaaja, Turnstile = vale-skripti.
 */
import { expect, test } from '@playwright/test'
import { CONTACT, expectPreserved, fail, fakeTurnstile, fillBooking, FIXED_NOW, mockBackend, ok, openSummary, submitButton } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW)
})

test('onnistunut palaveripyyntö: rungon sisältö, kiitossivu ja kuitti', async ({ page }) => {
  await fakeTurnstile(page)
  const backend = await mockBackend(page, [ok()])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kiitos! Palaveripyyntösi on vastaanotettu.')
  await expect(page.getByText('OKH-261214-7F3KQ')).toBeVisible()
  await expect(page.getByText('keskiviikko 16. joulukuuta 2026 klo 10.00–11.30')).toBeVisible()
  await expect(page.getByText(/Esikatselu – pyyntöä ei lähetetty/)).toHaveCount(0)

  expect(backend.bodies).toHaveLength(1)
  const body = backend.bodies[0]
  expect(body).toMatchObject({
    kind: 'booking',
    schema: 1,
    catalogVersion: '2026-12-v1',
    path: 'boost',
    slot: { date: '2026-12-16', time: '10:00' },
    contact: { company: CONTACT.company, name: CONTACT.name, email: CONTACT.email, phone: CONTACT.phone },
    client: { oneTimeCents: 164000, monthlyCents: 9500 },
    hp: '',
    turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX',
  })
  expect(String(body.submissionId)).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  expect(body.selection).toMatchObject({ website: { type: 'multi-page', shop: true }, payments: { card: true, bank: true }, care: true, ugc: { videos: 3 } })
})

test('E2E-F13 takaisin kiitossivulta: "jo lähetetty", ei uutta lähetystä', async ({ page }) => {
  await fakeTurnstile(page)
  const backend = await mockBackend(page, [ok()])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Palaveripyyntösi on jo lähetetty')
  await expect(page.getByText(/OKH-261214-7F3KQ/)).toBeVisible()
  expect(backend.bodies).toHaveLength(1)
})

test('E2E-F06 Turnstile-varmistus epäonnistuu: virheviesti, valinnat/aika/yhteystiedot säilyvät', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [fail('TURNSTILE_FAILED')])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Emme voineet varmistaa lähetystä' })).toBeVisible()
  await expectPreserved(page)
})

test('E2E-F06b Turnstile ei anna tokenia: oma virheviesti, ei pyyntöä backendiin', async ({ page }) => {
  await fakeTurnstile(page, 'error')
  const backend = await mockBackend(page, [ok()])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Roskapostisuojaus ei latautunut' })).toBeVisible()
  expect(backend.bodies).toHaveLength(0)
  await expectPreserved(page)
})

test('E2E-F07 aikakatkaisu: 6 s "kestää hetken", 25 s epävarma tila, uusinta samalla submissionId:llä', async ({ page }) => {
  await page.clock.install({ time: FIXED_NOW })
  await fakeTurnstile(page)
  const backend = await mockBackend(page, ['hang', ok()])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('button', { name: /Lähetetään/ })).toHaveAttribute('aria-busy', 'true')
  await expect.poll(() => backend.bodies.length).toBe(1)
  await page.clock.runFor(6_100)
  await expect(page.getByText('Tämä voi kestää hetken.')).toBeVisible()
  await page.clock.runFor(19_000)
  const uncertain = page.getByRole('alert').filter({ hasText: 'Emme saaneet vahvistusta lähetyksestä' })
  await expect(uncertain).toBeVisible()
  await expect(uncertain).toContainText('samaa pyyntöä ei lähetetä kahdesti')
  await backend.release()
  await uncertain.getByRole('button', { name: 'Yritä uudelleen' }).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  expect(backend.bodies).toHaveLength(2)
  expect(backend.bodies[1].submissionId).toBe(backend.bodies[0].submissionId)
})

test('verkkovirhe ilman vastausta → epävarma tila', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, ['network-error'])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Emme saaneet vahvistusta lähetyksestä' })).toBeVisible()
  await expectPreserved(page)
})

test('IN_PROGRESS → automaattinen uusinta (sama submissionId) → onnistuminen', async ({ page }) => {
  await page.clock.install({ time: FIXED_NOW })
  await fakeTurnstile(page)
  const backend = await mockBackend(page, [fail('IN_PROGRESS'), ok()])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect.poll(() => backend.bodies.length).toBe(1)
  await page.clock.runFor(3_100)
  await expect(page).toHaveURL(/\/kiitos$/)
  expect(backend.bodies).toHaveLength(2)
  expect(backend.bodies[1].submissionId).toBe(backend.bodies[0].submissionId)
})

test('E2E-F08 RATE_LIMITED: viesti minuutteineen', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [fail('RATE_LIMITED', { retryAfterSec: 290 })])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Yritä uudelleen 5 minuutin kuluttua.' })).toBeVisible()
  await expectPreserved(page)
})

test('E2E-F09 SLOT_INVALID: aika tyhjennetään, fokus kalenteriin, yhteystiedot säilyvät', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [fail('SLOT_INVALID', { reason: 'SLOT_TOO_SOON' })])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Valitsemasi aika ei ole enää valittavissa' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Valitse palaverin ajankohta' })).toBeFocused()
  await expect(page.getByRole('radio', { name: '10.00–11.30' })).not.toBeChecked()
  await expectPreserved(page, { slot: false })
})

test('E2E-F10 PRICE_CHANGED: ilmoitus, uudelleenlähetys onnistuu', async ({ page }) => {
  await fakeTurnstile(page)
  const backend = await mockBackend(page, [fail('PRICE_CHANGED'), ok()])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Hinta päivittyi' })).toBeVisible()
  await expectPreserved(page)
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  expect(backend.bodies).toHaveLength(2)
})

test('E2E-F11 QUOTA_EXCEEDED: varaohje sähköpostiosoitteella ja valinnat ilman yhteystietoja', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [fail('QUOTA_EXCEEDED')])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  const notice = page.getByRole('alert').filter({ hasText: 'Pyyntöjä ei juuri nyt voida vastaanottaa' })
  await expect(notice).toContainText('okkuvalle@gmail.com')
  const list = page.getByLabel('Valintasi kopioitavaksi')
  await expect(list).toHaveValue(/Kertaluonteinen yhteensä 1\s640\s€ \+ alv/)
  await expect(list).toHaveValue(/Kuukausittain 95\s€\/kk \+ alv/)
  await expect(list).toHaveValue(/ke 16\.12\.2026 klo 10\.00–11\.30/)
  const text = await list.inputValue()
  for (const v of Object.values(CONTACT)) expect(text).not.toContain(v)
})

test('E2E-F12 ok + confirmation failed: kiitossivun variantti', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [ok({ confirmation: 'failed' })])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  await expect(page.getByText(/Vahvistusviestin lähetys epäonnistui – pyyntösi on silti vastaanotettu/)).toBeVisible()
  await expect(page.getByText('Lähetimme vahvistuksen pyynnön vastaanottamisesta sähköpostiisi.')).toHaveCount(0)
})

test('VALIDATION palvelimelta: kenttävirhe näkyy kentässä', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [fail('VALIDATION', { fields: { email: 'INVALID_EMAIL' } })])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Tarkista yhteystiedot' })).toBeVisible()
  await expect(page.getByLabel('Sähköposti', { exact: true })).toHaveAttribute('aria-invalid', 'true')
})

test('CATALOG_VERSION: ilmoitus ja "Lataa sivu uudelleen"', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [fail('CATALOG_VERSION')])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  const notice = page.getByRole('alert').filter({ hasText: 'Hinnasto on päivittynyt' })
  await expect(notice.getByRole('button', { name: 'Lataa sivu uudelleen' })).toBeVisible()
})

test('tuntematon tai virheellinen vastaus → yleinen virhe sähköpostiosoitteella', async ({ page }) => {
  await fakeTurnstile(page)
  await mockBackend(page, [{ ok: false, code: 'MAIL_FAILED' }])
  await openSummary(page)
  await fillBooking(page)
  await submitButton(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Lähetys epäonnistui' })).toContainText('okkuvalle@gmail.com')
  await expectPreserved(page)
})

test('muu yhteydenotto (kind: contact): aihe, lähetys ja kiitosviesti', async ({ page }) => {
  await fakeTurnstile(page)
  const backend = await mockBackend(page, [ok()])
  await page.goto('/yhteydenotto')
  await page.getByRole('radio', { name: 'Videosarjan sponsorointi' }).check()
  await page.getByLabel('Nimi', { exact: true }).fill(CONTACT.name)
  await page.getByLabel('Sähköposti', { exact: true }).fill(CONTACT.email)
  await page.getByLabel('Viesti', { exact: true }).fill('Haluaisimme kuulla sponsoroinnista lisää.')
  await page.getByRole('button', { name: /Lähetä viesti/ }).click()
  await expect(page.getByRole('status')).toContainText('Kiitos – vastaanotimme viestisi.')
  expect(backend.bodies[0]).toMatchObject({ kind: 'contact', schema: 1, contact: { topic: 'series-sponsorship', name: CONTACT.name, email: CONTACT.email }, turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX' })
})
