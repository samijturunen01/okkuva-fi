/**
 * Ei-salaiset asetukset (EMAIL_BACKEND.md §2, §7.2, §10). Salaisuudet ja ympäristökohtaiset arvot
 * ovat Script Propertiesissa: TURNSTILE_SECRET (salainen), TO_EMAIL, MODE (test/production),
 * ALLOWED_HOSTNAMES (pilkuin erotettu), TEST_REDIRECT_TO (vain testiprojekti).
 */
var CONFIG = {
  SENDER_NOTIFY: 'okkuva.fi – palaveripyynnöt',
  SENDER_CUSTOMER: 'Okkuva × Hades Design',
  CUSTOMER_REPLY_TO: 'okkuvalle@gmail.com',
  SITE_URL: 'https://okkuva.fi/',
  PRIVACY_URL: 'https://okkuva.fi/tietosuojaseloste',
  TIME_ZONE: 'Europe/Helsinki',
  MIN_ELAPSED_MS: 3000,
  MAX_BODY_BYTES: 20000,
  RATE: { COOLDOWN_SEC: 120, PER_EMAIL: 3, PER_EMAIL_WINDOW_SEC: 21600, GLOBAL_PER_HOUR: 20 },
  QUOTA_MIN: 2,
  QUOTA_WARN: 10,
  IDEMPOTENCY_TTL_SEC: 21600,
  PROCESSING_TTL_SEC: 300,
  LOCK_MS: 10000,
}

/** Script Propertiesin arvot. */
function settings() {
  var p = PropertiesService.getScriptProperties()
  var get = function (k) {
    var v = p.getProperty(k)
    return v === null || v === undefined ? '' : String(v).trim()
  }
  return {
    secret: get('TURNSTILE_SECRET'),
    to: get('TO_EMAIL'),
    mode: get('MODE') === 'production' ? 'production' : 'test',
    hostnames: get('ALLOWED_HOSTNAMES')
      .split(',')
      .map(function (h) {
        return h.trim().toLowerCase()
      })
      .filter(Boolean),
    redirect: get('TEST_REDIRECT_TO'),
  }
}
