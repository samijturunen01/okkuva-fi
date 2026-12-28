/**
 * Mobiili ja responsiivisuus (TESTING.md §6, OP-30/TP-37). Ajetaan desktop-profiililla ja
 * vaihdetaan näkymän kokoa testin sisällä.
 */
import { expect, test, type Page } from '@playwright/test'
import { FIXED_NOW } from './fixtures'

const WIDTHS = [360, 390, 430, 768, 1024, 1440, 1920]
const PAGES = ['/', '/digimarkkinointi', '/verkkosivut', '/kunnon-boosti', '/kunnon-boosti?v=1&sivut=moni&kauppa=1&ugc=3', '/kunnon-boosti/yhteenveto?v=1&sivut=moni&kauppa=1&ugc=3', '/yhteydenotto', '/tietosuojaseloste']

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW)
})

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

for (const width of WIDTHS) {
  test(`${width} px: ei vaakavieritystä`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of PAGES) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      expect(await horizontalOverflow(page), `${path} @ ${width}`).toBeLessThanOrEqual(0)
    }
  })

  test(`${width} px: etusivun palvelukortit allekkain, referenssit vasta niiden jälkeen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const cards = page.locator('li:has(a[data-path])')
    await expect(cards).toHaveCount(3)
    const boxes = await cards.evaluateAll((els) => els.map((e) => ({ path: e.querySelector('a[data-path]')!.getAttribute('data-path'), ...e.getBoundingClientRect().toJSON() })))
    expect(boxes.map((b) => b.path)).toEqual(['okkuva', 'hades', 'boost'])
    for (const b of boxes.slice(1)) {
      expect(Math.abs(b.left - boxes[0].left), `left @ ${width}`).toBeLessThanOrEqual(1)
      expect(Math.abs(b.width - boxes[0].width), `width @ ${width}`).toBeLessThanOrEqual(1)
    }
    expect(boxes[1].top).toBeGreaterThanOrEqual(boxes[0].bottom - 1)
    expect(boxes[2].top).toBeGreaterThanOrEqual(boxes[1].bottom - 1)
    // Kortin sisällä ei sisäkkäisiä interaktiivisia elementtejä: täsmälleen yksi linkki kortissa.
    expect(await cards.evaluateAll((els) => els.map((e) => e.querySelectorAll('a, button, input, select, textarea, [tabindex]').length))).toEqual([1, 1, 1])
    const refs = page.locator('section', { has: page.getByRole('heading', { name: /referen|työnäyt/i }) }).first()
    if (await refs.count()) {
      const refTop = await refs.evaluate((e) => e.getBoundingClientRect().top)
      expect(refTop).toBeGreaterThanOrEqual(boxes[2].bottom - 1)
    }
  })
}

test('kosketuskohteet ≥ 44 × 44 px mobiilissa (ostopolku)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const small: string[] = []
  for (const path of ['/', '/kunnon-boosti?v=1&sivut=moni&kauppa=1&ugc=3', '/kunnon-boosti/yhteenveto?v=1&sivut=moni&kauppa=1&ugc=3']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const found = await page.evaluate(() => {
      const out: string[] = []
      const els = document.querySelectorAll<HTMLElement>('main a, main button, main input:not([type=hidden]), main select, main textarea, main [role=gridcell], [role=region] button')
      for (const el of els) {
        if (el.closest('[aria-hidden="true"]') || el.closest('#hp-kentta') || el.offsetParent === null) continue
        // Valintakortin ja aikapainikkeen kosketusalue on koko label.
        const target = el.matches('input[type=radio], input[type=checkbox]') ? (el.closest('label') ?? el) : el
        const r = target.getBoundingClientRect()
        // Puolikkaat pikselit pyöristetään (7 × 44 px kalenteri 390 px:n näkymässä = 43,7 px).
        // Tekstin sisäiset linkit (WCAG 2.5.8 poikkeus: inline) ohitetaan.
        const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline'
        if (!inline && (Math.round(r.width) < 44 || Math.round(r.height) < 44) && r.width > 0) out.push(`${el.tagName} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.width)}×${Math.round(r.height)}`)
      }
      return out
    })
    small.push(...found.map((f) => `${path}: ${f}`))
  }
  expect(small).toEqual([])
})

test('mobiilin hintapalkki ei peitä viimeistä sisältöä eikä fokusoitua elementtiä (WCAG 2.4.11)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/kunnon-boosti?v=1&sivut=moni&kauppa=1&ugc=3')
  const bar = page.getByRole('region', { name: 'Hinta' })
  await expect(bar).toBeVisible()
  const barTop = await bar.evaluate((e) => e.getBoundingClientRect().top)
  // Sisällön loppu näkyy palkin yläpuolella, kun sivu on vieritetty pohjaan.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  const lastBottom = await page.locator('main').evaluate((m) => {
    const all = [...m.querySelectorAll<HTMLElement>('a, button, p, h2, h3, li')].filter((e) => e.offsetParent !== null && !e.closest('[role=region]'))
    return Math.max(...all.map((e) => e.getBoundingClientRect().bottom))
  })
  expect(lastBottom).toBeLessThanOrEqual(barTop + 1)
  // Sarkaimella edetessä fokusoitu elementti ei jää palkin alle.
  await page.evaluate(() => window.scrollTo(0, 0))
  const hidden: string[] = []
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab')
    const info = await page.evaluate((top) => {
      const el = document.activeElement as HTMLElement | null
      if (!el || el.closest('[role=region]')) return null
      const r = el.getBoundingClientRect()
      return r.top >= top - 1 && r.height > 0 ? `${el.tagName} ${(el.textContent || '').trim().slice(0, 30)}` : null
    }, barTop)
    if (info) hidden.push(info)
  }
  expect(hidden).toEqual([])
})

test('desktop: hintapaneeli tarttuu vain valintojen ajan; työnäytteet (ja Kunnon boosti -kortti) koko levyisinä (OP-32, OP-33)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const path of ['/digimarkkinointi?v=1&ugc=3', '/verkkosivut?v=1&sivut=moni', '/kunnon-boosti?v=1&sivut=moni&ugc=3']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const refs = page.locator('#tyonaytteet')
    await refs.scrollIntoViewIfNeeded()
    await page.evaluate(() => window.scrollBy(0, 300))
    const m = await page.evaluate(() => {
      const box = (el: Element | null) => el?.getBoundingClientRect() ?? null
      const aside = box(document.querySelector('aside[aria-label="Hintayhteenveto"]'))
      const showcase = box(document.querySelector('#tyonaytteet'))
      const cross = box(document.querySelector('aside[aria-labelledby^="ristiinmyynti-"]'))
      const container = box(document.querySelector('main .container'))
      return { asideBottom: aside?.bottom, showcaseTop: showcase?.top, showcaseWidth: showcase?.width, crossWidth: cross?.width, containerWidth: container?.width }
    })
    expect(m.asideBottom!, path).toBeLessThanOrEqual(m.showcaseTop! + 1)
    expect(m.showcaseWidth!, path).toBeGreaterThan(m.containerWidth! * 0.9)
    if (!path.startsWith('/kunnon-boosti')) expect(m.crossWidth!, path).toBeGreaterThan(m.containerWidth! * 0.9)
  }
})

test('vaiheessa 4 ei kiinteää alapalkkia (virtuaalinäppäimistö)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/kunnon-boosti/yhteenveto?v=1&sivut=moni&kauppa=1&ugc=3')
  await expect(page.getByRole('region', { name: 'Hinta' })).toHaveCount(0)
  // Näkyvissä olevat kiinteät elementit (ohituslinkki on piilossa näkymän yläpuolella, kunnes se saa fokuksen).
  const fixed = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().bottom > 0 && (e as HTMLElement).offsetHeight > 0).map((e) => e.className))
  expect(fixed).toEqual([])
})

test('valintakorttien otsikko ei valu hinnan päälle (pitkät yhdyssanat) 360–1920 px', async ({ page }) => {
  const overlaps: string[] = []
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/kunnon-boosti', '/verkkosivut?v=1&sivut=moni&kauppa=1', '/digimarkkinointi?v=1&ugc=3']) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      const found = await page.evaluate(() =>
        [...document.querySelectorAll('label')]
          .filter((l) => {
            const t = l.querySelector('[class*="_title_"]')
            const p = l.querySelector('[class*="_price_"]')
            if (!t || !p) return false
            // Ylivuotava teksti jää laatikon ulkopuolelle: tarkistetaan sekä ylivuoto että laatikoiden päällekkäisyys.
            if ((t as HTMLElement).scrollWidth > (t as HTMLElement).clientWidth + 1) return true
            const a = t.getBoundingClientRect()
            const b = p.getBoundingClientRect()
            return a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1
          })
          .map((l) => (l.textContent ?? '').slice(0, 40)),
      )
      overlaps.push(...found.map((f) => `${path} @ ${width}: ${f}`))
    }
  }
  expect(overlaps).toEqual([])
})
