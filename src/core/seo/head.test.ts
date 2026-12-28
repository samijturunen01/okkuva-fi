import { describe, expect, it } from 'vitest'
import { site } from '../../../site.config'
import { routes } from '../../routes'
import { matchRoute, notFoundRoute } from '../routing/registry'
import { buildHead, contentSecurityPolicy, renderHeadTags, robotsFor } from './head'

const route = (p: string) => matchRoute(routes, p)!

describe('head', () => {
  it('robots tilan mukaan', () => {
    expect(robotsFor(route('/'), 'preview')).toBe('noindex, nofollow')
    expect(robotsFor(route('/'), 'production')).toBe('index, follow')
    expect(robotsFor(route('/kunnon-boosti/yhteenveto'), 'production')).toBe('noindex, follow')
    expect(robotsFor(route('/kunnon-boosti'), 'production')).toBe('index, follow')
    expect(robotsFor(route('/verkkosivut'), 'production')).toBe('index, follow')
    expect(robotsFor(notFoundRoute(routes), 'production')).toBe('noindex, follow')
  })
  it('tuotanto: canonical ilman kyselyä, OG, JSON-LD', () => {
    const h = buildHead({ route: route('/verkkosivut'), routes, site, mode: 'production', siteUrl: 'https://okkuva.fi/' })
    expect(h.canonical).toBe('https://okkuva.fi/verkkosivut')
    expect(h.theme).toBe('hades')
    const html = renderHeadTags(h)
    expect(html).toContain('<meta property="og:image" content="https://okkuva.fi/og/hades.png"')
    const ld = h.tags.filter((t) => t.tag === 'script').map((t) => JSON.parse(t.children!))
    const types = JSON.stringify(ld)
    expect(types).toContain('"BreadcrumbList"')
    expect(types).toContain('"Service"')
    expect(types).toContain('"price":"800.00"')
    expect(types).not.toMatch(/LocalBusiness|Review|AggregateRating|FAQPage|areaServed/)
  })
  it('noindex-sivuilla ei JSON-LD:tä; esikatselussa ei canonicalia', () => {
    const h = buildHead({ route: route('/kiitos'), routes, site, mode: 'production', siteUrl: 'https://okkuva.fi/' })
    expect(h.tags.some((t) => t.tag === 'script')).toBe(false)
    expect(h.canonical).toBe('https://okkuva.fi/kiitos')
    expect(buildHead({ route: route('/'), routes, site, mode: 'preview', siteUrl: 'http://127.0.0.1:4351/' }).canonical).toBeNull()
  })
  it('CSP (SECURITY_PRIVACY §4)', () => {
    const csp = contentSecurityPolicy({ siteUrl: 'https://okkuva.fi/', formEndpoint: 'https://script.google.com/macros/s/x/exec', mediaBaseUrl: '' })
    expect(csp).toContain("script-src 'self' https://challenges.cloudflare.com")
    expect(csp).toContain('connect-src \'self\' https://script.google.com https://script.googleusercontent.com;')
    expect(csp).toContain('upgrade-insecure-requests')
    expect(csp).not.toMatch(/unsafe-eval|script-src[^;]*unsafe-inline/)
    const local = contentSecurityPolicy({ siteUrl: 'http://127.0.0.1:4351/', formEndpoint: 'http://127.0.0.1:9999/x', mediaBaseUrl: 'https://media.example.com/' })
    expect(local).toContain('http://127.0.0.1:9999')
    expect(local).toContain("media-src 'self' https://media.example.com")
    expect(local).not.toContain('upgrade-insecure-requests')
    expect(contentSecurityPolicy({ siteUrl: 'x', formEndpoint: 'ei url', mediaBaseUrl: '' })).toContain("connect-src 'self' https://script.google.com https://script.googleusercontent.com ")
  })
})
