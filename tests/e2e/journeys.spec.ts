/**
 * Onnistuneet ostopolut (TESTING.md §5.1): E2E-O1, H1, B1 ja X1 kiinnitetyllä kellolla
 * (ma 14.12.2026 klo 10.00). Hinnat = REQUIREMENTS-esimerkit (P-U04, P-H06, P-B01, P-S02).
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { CONTACT, fakeTurnstile, FIXED_NOW, mockBackend, ok, selectionsCard, submitButton } from './fixtures'

/** Hinta tekstinä: sitova välilyönti tai tavallinen. */
const eur = (s: string) => new RegExp(s.replace(/ /g, '\\s').replace(/€/g, '€'))

/** Näkyvä hinta-alue: desktopilla sivupaneeli, mobiilissa kiinteä hintapalkki. */
const priceArea = (page: Page) => page.getByRole('complementary', { name: 'Hintayhteenveto' }).or(page.getByRole('region', { name: 'Hinta' })).filter({ visible: true }).first()

/** Valintakortti valitaan kuten käyttäjä: napauttamalla korttia (label), ei piilotettua inputia. */
async function choose(input: Locator) {
  await input.locator('xpath=ancestor::label[1]').click()
  await expect(input).toBeChecked()
}

async function continueToSummary(page: Page) {
  const desktop = page.getByRole('complementary', { name: 'Hintayhteenveto' }).getByRole('button', { name: /Jatka yhteenvetoon/ })
  if (await desktop.isVisible()) await desktop.click()
  else await page.getByRole('region', { name: 'Hinta' }).getByRole('button', { name: 'Jatka' }).click()
}

async function fillContact(page: Page) {
  await page.getByLabel('Yrityksen nimi', { exact: true }).fill(CONTACT.company)
  await page.getByLabel('Yhteyshenkilön nimi', { exact: true }).fill(CONTACT.name)
  await page.getByLabel('Sähköposti', { exact: true }).fill(CONTACT.email)
  await page.getByLabel('Puhelinnumero', { exact: true }).fill(CONTACT.phone)
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW)
  await fakeTurnstile(page)
})

test('E2E-O1 Okkuva: etusivu → kokoamissivu (ei esittelysivua) → UGC 750 € → yhteenveto → pyyntö → kiitos', async ({ page }) => {
  const backend = await mockBackend(page, [ok()])
  await page.goto('/')
  await expect(page.locator('nav').filter({ hasNotText: /Ostopolun vaiheet/ })).toHaveCount(0)
  await page.locator('a[data-path="okkuva"]').click()
  await expect(page).toHaveURL(/\/digimarkkinointi$/)
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  // OP-32: ei esittelyvaihetta – etenemispalkki Palvelu · Kokoa · Varaa.
  const progress = page.getByRole('navigation', { name: 'Ostopolun vaiheet' })
  await expect(progress.locator('[aria-current="step"]')).toContainText('Kokoa')
  await expect(progress).not.toContainText('Tutustu')
  await expect(page.getByRole('radio', { name: /^Ei videoita/ })).toBeChecked()
  for (const r of await page.getByRole('radio').all()) {
    const name = (await r.getAttribute('name')) ?? ''
    if (name !== 'ugc') expect(await r.isChecked(), name).toBe(false)
  }

  // Palvelutieto ilmestyy vasta valinnasta; tarkemmat tiedot "Lisätietoja"-dialogista.
  await expect(page.locator('#tiedot-ugc')).toHaveCount(0)
  await choose(page.getByRole('radio', { name: /^3 videota/ }))
  await expect(priceArea(page)).toContainText(eur('550 €'))
  await expect(page.locator('#tiedot-ugc')).toContainText('Valmiit videot yrityksesi käyttöön')
  const more = page.getByRole('button', { name: /^Lisätietoja\W+UGC-markkinointi$/ })
  await more.click()
  const dialog = page.getByRole('dialog', { name: /UGC-markkinointi/ })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Kenelle')
  await expect(dialog.getByRole('table')).toContainText('Missä video julkaistaan')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(more).toBeFocused()
  await page.getByRole('button', { name: 'Lisää: Daniel esiintyy videolla' }).click()
  await page.getByRole('button', { name: 'Lisää: Daniel esiintyy videolla' }).click()
  await expect(priceArea(page)).toContainText(eur('650 €'))
  await page.getByRole('button', { name: 'Lisää: Mainosoikeudet 6 kk' }).click()
  await expect(priceArea(page)).toContainText(eur('750 €'))
  await expect(page).toHaveURL(/ugc=3&daniel=2&mainosoikeudet=1/)

  await page.reload()
  await expect(page.getByRole('radio', { name: /^3 videota/ })).toBeChecked()
  await expect(priceArea(page)).toContainText(eur('750 €'))

  await continueToSummary(page)
  await expect(page).toHaveURL(/\/digimarkkinointi\/yhteenveto/)
  const summary = selectionsCard(page)
  await expect(summary).toContainText(eur('750 €'))
  await expect(summary).not.toContainText('−20 %')
  await expect(page.getByText('Kesto 30 min · Microsoft Teams · maksuton').first()).toBeVisible()

  await page.getByRole('gridcell', { name: /^tiistai 15\. joulukuuta/ }).click()
  await page.getByRole('radio', { name: '9.00–9.30' }).check()
  await fillContact(page)
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  await expect(page.getByText('Pyytämäsi aika – ei vielä vahvistettu')).toBeVisible()
  await expect(page.getByText(/Teams-kutsun/)).toBeVisible()

  const body = backend.bodies[0]
  expect(body).toMatchObject({ kind: 'booking', path: 'okkuva', slot: { date: '2026-12-15', time: '09:00' }, catalogVersion: '2026-12-v1', client: { oneTimeCents: 75000, monthlyCents: 0 } })
  expect(body.selection).toMatchObject({ website: { type: null, shop: false }, care: false, ugc: { videos: 3, danielCount: 2, adRightsCount: 1 } })
  expect(Object.keys(body).sort()).toEqual(['catalogVersion', 'client', 'contact', 'hp', 'kind', 'meta', 'path', 'schema', 'selection', 'slot', 'submissionId', 'turnstileToken'])

  const stored = await page.evaluate(() => ({ receipt: sessionStorage.getItem('okh:receipt:v1'), config: sessionStorage.getItem('okh:config:v1') }))
  expect(stored.receipt).toContain('OKH-261214-7F3KQ')
  expect(stored.receipt).not.toContain(CONTACT.email)
  await page.getByRole('link', { name: 'Palaa etusivulle' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('E2E-H1 Hades: TALOS-viesti ylläpidon lisätiedoissa, maksutavat verkkokaupan jälkeen, 1 700 € + 95 €/kk', async ({ page }) => {
  const backend = await mockBackend(page, [ok()])
  await page.goto('/verkkosivut')
  // OP-32: TALOS-havainnollistus avautuu ylläpito-osion painikkeesta.
  const talosButton = page.getByRole('button', { name: 'Lisätietoja automaattisista Facebook-päivityksistä' })
  await talosButton.click()
  const talos = page.getByRole('dialog', { name: 'Automaattiset päivitykset Facebookista' })
  await expect(talos.getByText('Havainnollistava esimerkki', { exact: false })).toBeVisible()
  await expect(talos).toContainText('Julkaise Facebookissa kuten ennenkin.')
  for (const s of ['ma–pe', '10–17', '9–18', '10–14', '10–16']) await expect(talos).toContainText(s)
  await expect(talos).not.toContainText(/upotus/i)
  await talos.getByRole('button', { name: 'Sulje' }).click()
  await expect(talos).toBeHidden()
  await expect(talosButton).toBeFocused()

  await expect(page.getByRole('checkbox', { name: /^Suomalaiset verkkopankkimaksut/ })).toHaveCount(0)
  const multi = page.getByRole('radio', { name: /^Monisivuiset verkkosivut/ })
  await expect(multi).not.toBeChecked()
  await choose(multi)
  // Ylläpito ennen verkkokauppaa 30 €/kk.
  await choose(page.getByRole('checkbox', { name: /^Ylläpito ja automaattiset Facebook-päivitykset/ }))
  await expect(priceArea(page)).toContainText(eur('30 €/kk'))
  await choose(page.getByRole('checkbox', { name: /^Verkkokauppa ja hallintapaneeli/ }))
  await expect(page.getByRole('checkbox', { name: /^Korttimaksujen integraatio/ })).toBeChecked()
  await expect(priceArea(page)).toContainText(eur('70 €/kk'))
  await page.getByRole('button', { name: 'Lisää: Monikielisyys – lisäkielet' }).click()
  await page.getByRole('button', { name: 'Lisää: Monikielisyys – lisäkielet' }).click()
  await choose(page.getByRole('checkbox', { name: /^Suomalaiset verkkopankkimaksut/ }))
  await expect(priceArea(page)).toContainText(eur('1 700 €'))
  await expect(priceArea(page)).toContainText(eur('95 €/kk'))

  await continueToSummary(page)
  await expect(page).toHaveURL(/\/verkkosivut\/yhteenveto/)
  await expect(page.getByText('Kesto 60 min · Microsoft Teams · maksuton').first()).toBeVisible()
  await page.getByRole('gridcell', { name: /^keskiviikko 16\. joulukuuta/ }).click()
  await page.getByRole('radio', { name: '18.00–19.00' }).check()
  await fillContact(page)
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  expect(backend.bodies[0]).toMatchObject({ path: 'hades', client: { oneTimeCents: 170000, monthlyCents: 9500 }, slot: { time: '18:00' } })
})

test('E2E-B1 Kunnon boosti: esimerkkilaskelma lisätiedoissa, ehtorivi, P-B01 ja 18.00–19.30', async ({ page }) => {
  const backend = await mockBackend(page, [ok()])
  await page.goto('/')
  await page.locator('a[data-path="boost"]').click()
  // OP-33: ei esittelysivua – Kunnon boosti -kortti vie suoraan kokoamissivulle.
  await expect(page).toHaveURL(/\/kunnon-boosti$/)
  const progress = page.getByRole('navigation', { name: 'Ostopolun vaiheet' })
  await expect(progress.locator('[aria-current="step"]')).toContainText('Kokoa')
  await expect(progress).not.toContainText('Tutustu')
  const more = page.getByRole('button', { name: 'Lisätietoja Kunnon boostista' })
  await more.click()
  const info = page.getByRole('dialog', { name: /Kunnon boosti/ })
  for (const s of ['2 050 €', '410 €', '1 640 €']) await expect(info).toContainText(eur(s))
  await expect(info).toContainText('Alennus ei koske')
  await page.keyboard.press('Escape')
  await expect(more).toBeFocused()

  const conditions = page.getByRole('list', { name: 'Kunnon boosti -alennuksen ehdot' })
  await expect(conditions).toContainText('Alennus ei vielä voimassa')
  await choose(page.getByRole('radio', { name: /^Monisivuiset verkkosivut/ }))
  await choose(page.getByRole('checkbox', { name: /^Verkkokauppa ja hallintapaneeli/ }))
  await choose(page.getByRole('radio', { name: /^3 videota/ }))
  await choose(page.getByRole('checkbox', { name: /^Ylläpito ja automaattiset Facebook-päivitykset/ }))
  await choose(page.getByRole('checkbox', { name: /^Suomalaiset verkkopankkimaksut/ }))
  await expect(conditions).toContainText('−20 % voimassa')
  await expect(priceArea(page)).toContainText(eur('1 640 €'))
  await expect(priceArea(page)).toContainText(eur('95 €/kk'))
  await expect(priceArea(page)).toContainText(eur('410 €'))

  await continueToSummary(page)
  const summary = selectionsCard(page)
  await expect(summary).toContainText(eur('1 640 €'))
  await expect(summary).toContainText(eur('−410 €'))
  await expect(page.locator('main')).toContainText(/ei alennusta/i)
  await expect(page.getByText('Kesto 90 min · Microsoft Teams · maksuton').first()).toBeVisible()
  await page.getByRole('gridcell', { name: /^keskiviikko 16\. joulukuuta/ }).click()
  await page.getByRole('radio', { name: '18.00–19.30' }).check()
  await fillContact(page)
  await submitButton(page).click()
  await expect(page).toHaveURL(/\/kiitos$/)
  expect(backend.bodies[0]).toMatchObject({ path: 'boost', client: { oneTimeCents: 164000, monthlyCents: 9500 } })
})

test('E2E-X1 ristiinmyynti: Okkuva 3 UGC → Kunnon boosti, säilyneet valinnat, 1 240 €, takaisin 550 €', async ({ page }) => {
  await page.goto('/digimarkkinointi')
  await choose(page.getByRole('radio', { name: /^3 videota/ }))
  await expect(priceArea(page)).toContainText(eur('550 €'))
  await page.getByRole('button', { name: /Siirry Kunnon boostiin/ }).click()
  await expect(page).toHaveURL(/\/kunnon-boosti(\?|$)/)
  await expect(page.getByText(/Valintasi säilyivät/).first()).toBeVisible()
  await expect(page.getByRole('list', { name: 'Kunnon boosti -alennuksen ehdot' })).toContainText('Valitse verkkosivut')
  await expect(page.getByRole('radio', { name: /^3 videota/ })).toBeChecked()
  await choose(page.getByRole('radio', { name: /^Monisivuiset verkkosivut/ }))
  await expect(priceArea(page)).toContainText(eur('1 240 €'))
  await expect(priceArea(page)).toContainText(eur('310 €'))
  await page.goBack()
  await expect(page).toHaveURL(/\/digimarkkinointi(\?|$)/)
  await expect(priceArea(page)).toContainText(eur('550 €'))
})

test('E2E-X1b Hades-polulla lepäävä UGC: ristiinmyynti "säästäisit 450 €" (P-S02)', async ({ page }) => {
  await page.goto('/kunnon-boosti?v=1&sivut=moni&kauppa=1&kielet=2&ugc=3')
  await expect(page.getByRole('radio', { name: /^3 videota/ })).toBeChecked()
  // Sama istunto, toinen polku: UGC jää lepäämään (ei näy Hades-polun hinnassa).
  await page.goto('/verkkosivut')
  await expect(page.getByRole('radio', { name: /^Monisivuiset verkkosivut/ })).toBeChecked()
  await expect(priceArea(page)).toContainText(eur('1 700 €'))
  const cross = page.getByRole('complementary', { name: /Lisää näkyvyyttä videoilla/ })
  await expect(cross).toContainText('3 UGC')
  await expect(cross).toContainText(eur('säästäisit 450 €'))
})
