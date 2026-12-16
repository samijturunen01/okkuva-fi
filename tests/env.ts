/**
 * Playwright-ympäristöt. E2E ajetaan tuotantotyyppistä buildia vastaan (serve-dist), ei dev-palvelinta:
 *  - dist-e2e  (preview-tila): lomakkeen endpoint ja Turnstile on asetettu, ja testit sieppaavat ne
 *               page.route():lla (TESTING.md §5) – oikeaan Apps Scriptiin tai Cloudflareen ei lähde mitään.
 *  - dist-prod (production-tila, https://okkuva.fi/): SEO-, sitemap- ja CSP-tarkistukset.
 */
export const PORT = 4351
export const PROD_PORT = 4352

export const E2E_ENDPOINT = 'https://script.google.com/macros/s/e2e-testivastaaja/exec'
/** Cloudflaren julkinen testiavain "läpäisee aina" (TESTING.md §4.4). */
export const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA'

export const E2E_ENV = {
  SITE_MODE: 'preview',
  OUT_DIR: 'dist-e2e',
  SITE_URL: `http://127.0.0.1:${PORT}/`,
  BASE_PATH: '/',
  FORM_ENDPOINT: E2E_ENDPOINT,
  TURNSTILE_SITE_KEY: TURNSTILE_TEST_SITE_KEY,
}

export const PROD_ENV = {
  SITE_MODE: 'production',
  OUT_DIR: 'dist-prod',
  SITE_URL: 'https://okkuva.fi/',
  BASE_PATH: '/',
}

/** Kiinnitetty kello: ma 14.12.2026 klo 10.00 Suomen aikaa (TESTING.md §2). */
export const FIXED_NOW = '2026-12-14T10:00:00+02:00'
