import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { LEGACY_REDIRECTS, routes } from './routes'
import { isIndexable, matchRoute, normalizePath, pageRoutes, routesForMode, stepRoute, stripBase, validateRoutes, ancestorsOf } from './core/routing/registry'

describe('reittirekisteri', () => {
  it('on kelvollinen', () => {
    expect(validateRoutes(routes, LEGACY_REDIRECTS)).toEqual([])
  })
  it('URL-rakenne TP-08', () => {
    expect(pageRoutes(routes).map((r) => r.path)).toEqual([
      '/',
      '/digimarkkinointi',
      '/verkkosivut',
      '/kunnon-boosti',
      '/kunnon-boosti/valitse',
      '/digimarkkinointi/yhteenveto',
      '/verkkosivut/yhteenveto',
      '/kunnon-boosti/yhteenveto',
      '/kiitos',
      '/yhteydenotto',
      '/tietosuojaseloste',
      '/_design',
    ])
  })
  it('indeksoitavat = 6 sivua (SEO_ANALYTICS §6)', () => {
    expect(pageRoutes(routes).filter(isIndexable).map((r) => r.path)).toEqual(['/', '/digimarkkinointi', '/verkkosivut', '/kunnon-boosti', '/yhteydenotto', '/tietosuojaseloste'])
  })
  it('teemat ja vaiheet', () => {
    for (const path of ['okkuva', 'hades', 'boost'] as const) {
      for (const step of [3, 4] as const) expect(stepRoute(routes, path, step)).toBeDefined()
    }
    // OP-32: esittelyvaihe (2) vain Kunnon boostilla; Okkuvan ja Hadesin kokoamissivu on polun pääosoite.
    expect(stepRoute(routes, 'boost', 2)?.path).toBe('/kunnon-boosti')
    expect(stepRoute(routes, 'okkuva', 2)).toBeUndefined()
    expect(stepRoute(routes, 'hades', 2)).toBeUndefined()
    expect(stepRoute(routes, 'okkuva', 3)?.path).toBe('/digimarkkinointi')
    expect(stepRoute(routes, 'hades', 3)?.path).toBe('/verkkosivut')
    expect(matchRoute(routes, '/verkkosivut')?.theme).toBe('hades')
    expect(matchRoute(routes, '/verkkosivut/valitse')).toBeNull()
    expect(LEGACY_REDIRECTS).toContainEqual({ from: '/verkkosivut/valitse', to: '/verkkosivut', label: 'Verkkosivut' })
    expect(LEGACY_REDIRECTS).toContainEqual({ from: '/digimarkkinointi/valitse', to: '/digimarkkinointi', label: 'Digimarkkinointi' })
    expect(matchRoute(routes, '/kunnon-boosti/yhteenveto')?.guard).toBe('validSelection')
    expect(matchRoute(routes, '/kiitos')?.guard).toBe('receipt')
  })
  it('_design vain esikatselussa', () => {
    expect(routesForMode(routes, 'production').some((r) => r.path === '/_design')).toBe(false)
    expect(routesForMode(routes, 'preview').some((r) => r.path === '/_design')).toBe(true)
  })
  it('apufunktiot', () => {
    expect(normalizePath('/digimarkkinointi/?x=1#a')).toBe('/digimarkkinointi')
    expect(normalizePath('')).toBe('/')
    expect(stripBase('/okkuva-fi/verkkosivut', '/okkuva-fi/')).toBe('/verkkosivut')
    expect(stripBase('/okkuva-fi', '/okkuva-fi/')).toBe('/')
    expect(matchRoute(routes, '/Digimarkkinointi')).toBeNull()
    expect(ancestorsOf(routes, matchRoute(routes, '/verkkosivut/yhteenveto')!).map((r) => r.path)).toEqual(['/', '/verkkosivut'])
    expect(ancestorsOf(routes, matchRoute(routes, '/kunnon-boosti/valitse')!).map((r) => r.path)).toEqual(['/', '/kunnon-boosti'])
  })
  it('validointi löytää virheet', () => {
    const bad = validateRoutes(
      [
        { id: 'a', path: '/', title: 'x', description: 'lyhyt', theme: 'duo', analyticsName: 'a' },
        { id: 'a', path: '/Iso', title: '', description: '', theme: 'duo', analyticsName: '' },
      ],
      [{ from: '/', to: '/puuttuu', label: 'x' }],
    )
    expect(bad.length).toBeGreaterThan(5)
  })
  it('ohjauskohteet eivät ole ohjauksia', () => {
    const from = new Set(LEGACY_REDIRECTS.map((r) => r.from))
    for (const r of LEGACY_REDIRECTS) expect(from.has(r.to)).toBe(false)
  })
  it('rekisteri on puhdas: ei build-vakioita eikä selain-API:a (Starter registry-purity)', () => {
    for (const file of ['src/routes.ts', 'src/core/routing/registry.ts', 'src/core/seo/jsonld.ts']) {
      const src = readFileSync(file, 'utf8')
      expect(src, file).not.toMatch(/__SITE_|import\.meta\.env|\bwindow\.|\bdocument\.|from '\.\.?\/.*runtime'/)
    }
  })
})

describe('sivujen lähdetiedostot (prerenderin reittikohtainen CSS)', () => {
  it('PAGE_FILES kattaa jokaisen sivun ja vastaa pages.ts:n import-polkuja', async () => {
    const { existsSync } = await import('node:fs')
    const { PAGE_FILES } = await import('./app/pages')
    const source = readFileSync('src/app/pages.ts', 'utf8')
    for (const route of routes) {
      const file = PAGE_FILES[route.id]
      expect(file, route.id).toBeTruthy()
      expect(existsSync(file), file).toBe(true)
      expect(source, file).toContain(`import('../${file.slice('src/'.length).replace(/\.tsx$/, '')}')`)
    }
  })
})
