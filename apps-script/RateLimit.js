/**
 * Nopeusrajat ja idempotenssi (EMAIL_BACKEND.md §5, §7.2, TP-18). CacheService + LockService.
 * Sähköpostiosoitetta ei tallenneta selväkielisenä – avaimet ovat SHA-256-hasheja.
 */
function sha256Hex(value) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(value), Utilities.Charset.UTF_8)
  return bytes
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16)
      return v.length === 1 ? '0' + v : v
    })
    .join('')
}

/** @returns {{ ok: true } | { ok: false, retryAfterSec: number }} */
function checkRateLimit(email, nowMs) {
  var cache = CacheService.getScriptCache()
  var h = sha256Hex(String(email || '').trim().toLowerCase()).slice(0, 40)
  var cooldownKey = 'rl:c:' + h
  if (cache.get(cooldownKey)) return { ok: false, retryAfterSec: CONFIG.RATE.COOLDOWN_SEC }

  var emailKey = 'rl:e:' + h
  var sent = JSON.parse(cache.get(emailKey) || '[]').filter(function (t) {
    return nowMs - t < CONFIG.RATE.PER_EMAIL_WINDOW_SEC * 1000
  })
  if (sent.length >= CONFIG.RATE.PER_EMAIL) {
    return { ok: false, retryAfterSec: Math.max(60, Math.ceil((sent[0] + CONFIG.RATE.PER_EMAIL_WINDOW_SEC * 1000 - nowMs) / 1000)) }
  }
  var hourKey = 'rl:g:' + Utilities.formatDate(new Date(nowMs), CONFIG.TIME_ZONE, 'yyyyMMddHH')
  var global = Number(cache.get(hourKey) || '0')
  if (global >= CONFIG.RATE.GLOBAL_PER_HOUR) return { ok: false, retryAfterSec: 3600 - Math.floor((nowMs / 1000) % 3600) }
  return { ok: true, record: function () {
    cache.put(cooldownKey, '1', CONFIG.RATE.COOLDOWN_SEC)
    cache.put(emailKey, JSON.stringify(sent.concat([nowMs])), CONFIG.RATE.PER_EMAIL_WINDOW_SEC)
    cache.put(hourKey, String(global + 1), 3600)
  } }
}

/**
 * Idempotenssi (§5): lukon sisällä luetaan sub:<id>. Lopullinen tulos → palautetaan sellaisenaan;
 * 'processing' → IN_PROGRESS; puuttuu → merkitään käsittelyyn.
 * @returns {{ state: 'new' } | { state: 'done', result: object } | { state: 'processing' }}
 */
function claimSubmission(id) {
  var cache = CacheService.getScriptCache()
  var key = 'sub:' + id
  var lock = LockService.getScriptLock()
  if (!lock.tryLock(CONFIG.LOCK_MS)) return { state: 'processing' }
  try {
    var existing = cache.get(key)
    if (existing === 'processing') return { state: 'processing' }
    if (existing) return { state: 'done', result: JSON.parse(existing) }
    cache.put(key, 'processing', CONFIG.PROCESSING_TTL_SEC)
    return { state: 'new' }
  } finally {
    lock.releaseLock()
  }
}

function finishSubmission(id, result) {
  CacheService.getScriptCache().put('sub:' + id, JSON.stringify(result), CONFIG.IDEMPOTENCY_TTL_SEC)
}

function releaseSubmission(id) {
  CacheService.getScriptCache().remove('sub:' + id)
}
