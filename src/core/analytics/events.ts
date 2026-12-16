/**
 * Ostopolun tapahtumat (SEO_ANALYTICS.md §8.3) SALLINTALISTANA: jokaisella tapahtumalla on
 * sallitut avaimet ja niiden sallitut arvot. Kaikki muu pudotetaan (§8.4) – ei nimiä, sähköposteja,
 * puhelinnumeroita, vapaata tekstiä, pyyntötunnisteita, tarkkoja päivämääriä eikä URL-kyselyitä.
 */
type Rule = readonly string[] | 'int' | 'bool'

const PATHS = ['okkuva', 'hades', 'boost'] as const
const PAGES = ['home', 'okkuva-intro', 'hades-intro', 'boost-intro', 'okkuva-configure', 'hades-configure', 'boost-configure', 'okkuva-summary', 'hades-summary', 'boost-summary', 'success', 'contact', 'privacy', 'design', 'not-found'] as const
const BACKEND_CODES = ['BAD_REQUEST', 'SPAM_SUSPECTED', 'TURNSTILE_FAILED', 'RATE_LIMITED', 'VALIDATION', 'SELECTION_INVALID', 'SLOT_INVALID', 'PRICE_CHANGED', 'CATALOG_VERSION', 'QUOTA_EXCEEDED', 'IN_PROGRESS', 'MAIL_FAILED', 'SERVER_ERROR', 'CAPTCHA_UNAVAILABLE', 'UNCERTAIN'] as const

export const EVENT_SCHEMA = {
  page_view: { page: PAGES, step: 'int' },
  home_view: {},
  path_select: { path: PATHS, source: ['home', 'intro', 'crosssell', 'direct'] },
  step_enter: { path: PATHS, step: 'int' },
  service_toggle: { path: PATHS, service: ['website-type', 'ugc', 'collab-interview', 'collab-destination', 'care'], action: ['add', 'remove', 'change'], value: ['one-page', 'multi-page', '1', '3', '5', 'true', 'false'] },
  addon_change: { path: PATHS, addon: ['booking', 'shop', 'analytics', 'languages', 'pay-card', 'pay-bank', 'ugc-daniel', 'ugc-ad-rights', 'collab-rights'], quantity: 'int' },
  bundle_switch: { from: ['okkuva', 'hades'], trigger: ['crosssell', 'intro', 'invalid-bundle'] },
  bundle_discount: { active: 'bool' },
  bundle_invalid_action: { action: ['add-okkuva', 'add-website', 'switch-hades', 'switch-okkuva', 'undo'] },
  slot_select: { weekday: 'int', hour: 'int' },
  booking_submit: { path: PATHS },
  booking_success: { path: PATHS, bundle: 'bool', duration: 'int', confirmation: ['sent', 'failed'], value_band: ['<500', '500–999', '1000–1999', '2000–3999', '≥4000'] },
  booking_error: { code: BACKEND_CODES },
  reference_play: { category: ['kaupallinen-yhteistyo', 'ugc', 'videotuotanto', 'verkkosivut', 'yllapito', 'kunnon-boosti'], type: ['video', 'site'] },
  contact_success: { topic: ['custom-video', 'series-sponsorship', 'other'] },
} as const satisfies Record<string, Record<string, Rule>>

export type AnalyticsEvent = keyof typeof EVENT_SCHEMA
export type EventProps = Record<string, string | number | boolean>

/** Kertaluonteisen summan luokka (§8.3 value_band) – ei tarkkaa summaa. */
export function valueBand(cents: number): string {
  const e = cents / 100
  if (e < 500) return '<500'
  if (e < 1000) return '500–999'
  if (e < 2000) return '1000–1999'
  if (e < 4000) return '2000–3999'
  return '≥4000'
}

/** Pitää vain tapahtuman sallitut avaimet sallituilla arvoilla. Kokonaisluvut 0–99. */
export function sanitize(event: AnalyticsEvent, props: EventProps = {}): EventProps {
  const rules = EVENT_SCHEMA[event] as Record<string, Rule>
  const out: EventProps = {}
  for (const [key, value] of Object.entries(props)) {
    const rule = rules[key]
    if (!rule) continue
    if (rule === 'int') {
      if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 99) out[key] = value
    } else if (rule === 'bool') {
      if (typeof value === 'boolean') out[key] = value
    } else if (typeof value === 'string' && rule.includes(value)) out[key] = value
  }
  return out
}
