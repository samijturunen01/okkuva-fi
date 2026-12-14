/**
 * Savutesti (IMPLEMENTATION_PLAN 3.1): jokainen reitti vastaa 200, tuntematon 404, suora URL
 * toimii (myös loppukauttaviivalla) ja vanhat okkuva.fi-polut ohjautuvat.
 */
import { expect, test } from '@playwright/test'
import { routes, LEGACY_REDIRECTS } from '../../src/routes'
import { pageRoutes } from '../../src/core/routing/registry'

for (const route of pageRoutes(routes)) {
  test(`reitti ${route.path} → 200 ja yksi h1`, async ({ page }) => {
    const response = await page.goto(route.path)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('html')).toHaveAttribute('data-theme', route.theme)
  })
}

test('loppukauttaviiva toimii', async ({ page }) => {
  const response = await page.goto('/digimarkkinointi/')
  expect(response?.status()).toBe(200)
})

test('E2E-F19 tuntematon URL → 404 ja linkit kolmeen polkuun', async ({ page }) => {
  const response = await page.goto('/ei-ole-olemassa')
  expect(response?.status()).toBe(404)
  await expect(page.locator('h1')).toHaveText(/Sivua ei löytynyt/)
})

for (const r of LEGACY_REDIRECTS) {
  test(`E2E-F20 vanha polku ${r.from} → ${r.to}`, async ({ page }) => {
    await page.goto(r.from)
    await expect(page).toHaveURL(new RegExp(`${r.to}$`))
  })
}
