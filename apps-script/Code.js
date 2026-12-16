/**
 * okkuva.fi – palaveripyyntöjen ja yhteydenottojen backend (Google Apps Script -web-sovellus).
 * ==========================================================================================
 *
 * EMAIL_BACKEND.md §3 (putki), TP-18. Pohja: Starterin apps-script/Code.js (S12) – Turnstile,
 * escape ja testiharness – laajennettuna hinnan uudelleenlaskennalla, palaveriajan validoinnilla,
 * idempotenssilla, kiintiöllä ja asiakasvahvistuksella. Jaettu domain-ydin: generated/Core.js
 * (globaali OkkuvaCore, sama koodi kuin selaimessa – TP-05).
 *
 * Pyyntö:  POST text/plain JSON (ei CORS-esitarkistusta). Vastaus: aina HTTP 200 + JSON
 *          { ok: true, requestId, confirmation } tai { ok: false, code, ... } (§4.2).
 * Ei pysyvää tallennusta: CacheService vain nopeusrajoihin ja idempotenssiin (≤ 6 h, hashatut avaimet).
 */

var SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** Terveystarkistus: GET …/exec?health=1 (EMAIL_BACKEND.md §11). Ei salaisuuksia, ei henkilötietoja. */
function doGet(e) {
  var s = settings()
  return jsonResponse({
    ok: true,
    service: 'okkuva.fi palaveripyynnöt',
    mode: s.mode,
    catalogVersions: Object.keys(OkkuvaCore.CATALOGS),
    coreHash: typeof OKKUVA_CORE_HASH === 'string' ? OKKUVA_CORE_HASH : '',
    health: Boolean(e && e.parameter && e.parameter.health),
  })
}

function doPost(e) {
  var started = Date.now()
  var envelope = null
  var claimed = false
  try {
    // 1. Runko: koko, JSON, kind, schema, submissionId.
    var raw = e && e.postData ? e.postData.contents : ''
    var parsed = OkkuvaCore.parseEnvelope(raw)
    if (!parsed.ok) return fail('BAD_REQUEST')
    envelope = parsed.envelope
    var body = envelope.body

    // 2. Honeypot ja täyttöaika.
    if (envelope.hp || envelope.meta.elapsedMs < CONFIG.MIN_ELAPSED_MS) return fail('SPAM_SUSPECTED')

    // 3. Turnstile (action = kind, hostname sallittujen listalla). Token kerran.
    var s = settings()
    var captcha = verifyTurnstile(envelope.turnstileToken, envelope.kind, s)
    if (!captcha.ok) return fail(captcha.code)

    // 4. Idempotenssi.
    var claim = claimSubmission(envelope.submissionId)
    if (claim.state === 'done') return jsonResponse(claim.result)
    if (claim.state === 'processing') return fail('IN_PROGRESS')
    claimed = true

    var contactInput = body.contact
    var email = contactInput && typeof contactInput === 'object' ? String(contactInput.email || '') : ''

    // 5. Nopeusrajat.
    var rate = checkRateLimit(email, started)
    if (!rate.ok) return failRelease(envelope, { ok: false, code: 'RATE_LIMITED', retryAfterSec: rate.retryAfterSec })

    var result = envelope.kind === 'booking' ? handleBooking(envelope, s, rate, started) : handleContact(envelope, s, rate, started)
    if (!result.ok) return failRelease(envelope, result)
    finishSubmission(envelope.submissionId, result)
    console.info(JSON.stringify({ evt: envelope.kind + '_ok', requestId: result.requestId, ms: Date.now() - started }))
    return jsonResponse(result)
  } catch (err) {
    console.error(JSON.stringify({ evt: 'server_error', message: String(err && err.message ? err.message : err).slice(0, 200) }))
    if (claimed && envelope) releaseSubmission(envelope.submissionId)
    return fail('SERVER_ERROR')
  }
}

function handleBooking(envelope, s, rate, now) {
  var core = OkkuvaCore
  var body = envelope.body

  // 6. Yhteystiedot (TP-32).
  var contact = core.validateContact(body.contact)
  if (!contact.ok) return { ok: false, code: 'VALIDATION', fields: contact.errors }

  // 7. Palveluvalinnat: muoto, projektio, säännöt V-01…V-13. Ei normalisointia.
  if (!core.isPathId(body.path)) return { ok: false, code: 'SELECTION_INVALID', errors: ['INVALID_PATH'] }
  var shape = core.checkShape(body.selection)
  if (!shape.ok) return { ok: false, code: 'SELECTION_INVALID', errors: shape.errors.map(codeOf) }
  var checked = core.validate(shape.selection, body.path)
  if (!checked.valid) return { ok: false, code: 'SELECTION_INVALID', errors: checked.errors.map(codeOf) }

  // 8. Palaveriaika palvelimen kellolla (Helsinki).
  var today = helsinkiToday(now)
  var slot = core.validateSlot(body.slot, today, body.path)
  if (!slot.ok) return { ok: false, code: 'SLOT_INVALID', reason: slot.code }

  // 9. Hinnan uudelleenlaskenta asiakkaan näkemällä tuetulla hinnastoversiolla (TP-20).
  var catalog = core.CATALOGS[body.catalogVersion]
  if (!catalog) return { ok: false, code: 'CATALOG_VERSION' }
  var breakdown = core.price(shape.selection, body.path, catalog)
  var client = body.client || {}
  if (client.oneTimeCents !== breakdown.oneTime.totalCents || client.monthlyCents !== breakdown.monthly.totalCents) {
    return { ok: false, code: 'PRICE_CHANGED', breakdown: breakdown }
  }

  // 10. Kiintiö ennen kumpaakaan viestiä.
  var quota = MailApp.getRemainingDailyQuota()
  if (quota < CONFIG.QUOTA_MIN) return { ok: false, code: 'QUOTA_EXCEEDED' }

  // 11. Pyyntötunniste.
  var requestId = core.formatRequestId(today, randomInts(5))

  var data = {
    requestId: requestId,
    receivedAt: Utilities.formatDate(new Date(now), CONFIG.TIME_ZONE, 'd.M.yyyy') + ' klo ' + Utilities.formatDate(new Date(now), CONFIG.TIME_ZONE, 'H.mm'),
    slot: body.slot,
    minutes: breakdown.meetingMinutes,
    contact: contact.value,
    path: body.path,
    breakdown: breakdown,
    meta: envelope.meta,
    catalogVersion: body.catalogVersion,
    previousCatalog: body.catalogVersion !== core.CATALOG_VERSION,
    quotaLeft: quota - 2,
    confirmation: 'sent',
  }

  // 12. Okkuvan ilmoitus ensin (liiketoimintakriittinen). 13. Asiakasvahvistus.
  // Nopeusraja kirjataan vasta, kun Okkuva on saanut pyynnön: MAIL_FAILED-uusinta onnistuu heti.
  var result = deliverBooking(s, data)
  if (result.ok) rate.record()
  return result
}

/**
 * Ilmoitus Okkuvalle ennen asiakasvahvistusta (TP-18): jos ilmoitus epäonnistuu, vahvistusta ei
 * lähetetä (MAIL_FAILED, uusinta mahdollinen). Vahvistuksen epäonnistuminen → confirmation "failed".
 */
function deliverBooking(s, data) {
  var notify = notifyBookingEmail(data)
  try {
    sendMail(s, { to: s.to, replyTo: data.contact.email, name: CONFIG.SENDER_NOTIFY, mail: notify })
  } catch (err) {
    console.error(JSON.stringify({ evt: 'mail_failed', requestId: data.requestId }))
    return { ok: false, code: 'MAIL_FAILED' }
  }
  var confirmation = 'sent'
  try {
    sendMail(s, { to: data.contact.email, replyTo: CONFIG.CUSTOMER_REPLY_TO, name: CONFIG.SENDER_CUSTOMER, mail: confirmBookingEmail(data) })
  } catch (err) {
    confirmation = 'failed'
    console.warn(JSON.stringify({ evt: 'confirmation_failed', requestId: data.requestId }))
    if (MailApp.getRemainingDailyQuota() >= 1) {
      try {
        sendMail(s, {
          to: s.to,
          name: CONFIG.SENDER_NOTIFY,
          mail: { subject: 'Asiakasvahvistus epäonnistui [' + data.requestId + ']', text: 'Asiakasvahvistus epäonnistui pyynnölle ' + data.requestId + '. Ota asiakkaaseen yhteyttä puhelimitse.', html: '' },
        })
      } catch (err2) {
        /* ohitetaan */
      }
    }
  }
  if (data.quotaLeft <= CONFIG.QUOTA_WARN) console.warn(JSON.stringify({ evt: 'quota_low', remaining: data.quotaLeft }))
  return { ok: true, requestId: data.requestId, confirmation: confirmation }
}

function handleContact(envelope, s, rate, now) {
  var core = OkkuvaCore
  var contact = core.validateContactMessage(envelope.body.contact)
  if (!contact.ok) return { ok: false, code: 'VALIDATION', fields: contact.errors }
  var quota = MailApp.getRemainingDailyQuota()
  if (quota < CONFIG.QUOTA_MIN) return { ok: false, code: 'QUOTA_EXCEEDED' }
  var today = helsinkiToday(now)
  var requestId = core.formatRequestId(today, randomInts(5))
  var data = {
    requestId: requestId,
    receivedAt: Utilities.formatDate(new Date(now), CONFIG.TIME_ZONE, 'd.M.yyyy') + ' klo ' + Utilities.formatDate(new Date(now), CONFIG.TIME_ZONE, 'H.mm'),
    contact: contact.value,
    meta: envelope.meta,
  }
  try {
    sendMail(s, { to: s.to, replyTo: contact.value.email, name: CONFIG.SENDER_NOTIFY, mail: notifyContactEmail(data) })
  } catch (err) {
    console.error(JSON.stringify({ evt: 'mail_failed', requestId: requestId }))
    return { ok: false, code: 'MAIL_FAILED' }
  }
  rate.record()
  var confirmation = 'sent'
  try {
    sendMail(s, { to: contact.value.email, replyTo: CONFIG.CUSTOMER_REPLY_TO, name: CONFIG.SENDER_CUSTOMER, mail: confirmContactEmail(data) })
  } catch (err) {
    confirmation = 'failed'
  }
  return { ok: true, requestId: requestId, confirmation: confirmation }
}

/**
 * Koeviesti editorista (Run → sendTestEmail): valtuuttaa scopet ensimmäisellä ajolla ja lähettää
 * molemmat palaveripyyntöpohjat esimerkkiaineistolla (P-B01) VAIN osoitteeseen TO_EMAIL –
 * ei koskaan asiakkaalle. Ei kuluta nopeusrajoja eikä idempotenssimerkintöjä.
 */
function sendTestEmail() {
  var core = OkkuvaCore
  var s = settings()
  if (!s.to) throw new Error('Script Property TO_EMAIL puuttuu')
  var now = Date.now()
  var today = helsinkiToday(now)
  var selection = core.normalize({
    website: { type: 'multi-page', booking: false, shop: true, extraLanguages: 0, analytics: false },
    payments: { card: true, bank: true },
    care: true,
    ugc: { videos: 3, danielCount: 0, adRightsCount: 0 },
    collab: { interview: { selected: false, rights: false }, destination: { selected: false, rights: false } },
  }).selection
  var breakdown = core.price(core.project(selection, 'boost'), 'boost')
  var data = {
    requestId: core.formatRequestId(today, randomInts(5)),
    receivedAt: Utilities.formatDate(new Date(now), CONFIG.TIME_ZONE, 'd.M.yyyy') + ' klo ' + Utilities.formatDate(new Date(now), CONFIG.TIME_ZONE, 'H.mm'),
    slot: { date: core.bookingWindow(today).first, time: '10:00' },
    minutes: breakdown.meetingMinutes,
    contact: { company: 'Esimerkki Oy (koeviesti)', name: 'Maija Meikäläinen', email: s.to, phone: '040 123 4567', website: 'https://example.fi', message: 'Tämä on koeviesti – ei oikea pyyntö.' },
    path: 'boost',
    breakdown: breakdown,
    meta: { elapsedMs: 0, landingPath: '/kunnon-boosti', referrerHost: '', utm: {}, pathSwitches: 0 },
    catalogVersion: core.CATALOG_VERSION,
    previousCatalog: false,
    quotaLeft: MailApp.getRemainingDailyQuota() - 2,
    confirmation: 'sent',
  }
  var mark = function (mail) {
    return { subject: '[KOEVIESTI] ' + mail.subject, text: mail.text, html: mail.html }
  }
  sendMail(s, { to: s.to, name: CONFIG.SENDER_NOTIFY, mail: mark(notifyBookingEmail(data)) })
  sendMail(s, { to: s.to, name: CONFIG.SENDER_CUSTOMER, mail: mark(confirmBookingEmail(data)) })
  console.info(JSON.stringify({ evt: 'test_email_sent', requestId: data.requestId }))
  return data.requestId
}

/* ------------------------------------------------------------------ */
/* Apufunktiot                                                          */
/* ------------------------------------------------------------------ */

function verifyTurnstile(token, action, s) {
  if (!s.secret) {
    console.error(JSON.stringify({ evt: 'config_error', missing: 'TURNSTILE_SECRET' }))
    return { ok: false, code: 'SERVER_ERROR' }
  }
  if (!token) return { ok: false, code: 'TURNSTILE_FAILED' }
  var response = UrlFetchApp.fetch(SITEVERIFY_URL, { method: 'post', payload: { secret: s.secret, response: token }, muteHttpExceptions: true })
  var result
  try {
    result = JSON.parse(response.getContentText())
  } catch (err) {
    return { ok: false, code: 'SERVER_ERROR' }
  }
  if (!result.success) {
    var codes = result['error-codes'] || []
    if (codes.indexOf('invalid-input-secret') !== -1 || codes.indexOf('missing-input-secret') !== -1) return { ok: false, code: 'SERVER_ERROR' }
    return { ok: false, code: 'TURNSTILE_FAILED' }
  }
  if (result.action !== action) return { ok: false, code: 'TURNSTILE_FAILED' }
  var host = String(result.hostname || '').toLowerCase()
  if (s.hostnames.indexOf(host) === -1) return { ok: false, code: 'TURNSTILE_FAILED' }
  return { ok: true }
}

/**
 * MailApp-lähetys. Testiprojektissa (MODE=test + TEST_REDIRECT_TO) KAIKKI viestit ohjataan
 * kehittäjän osoitteeseen, jotta testeissä ei lähetetä viestejä satunnaisiin osoitteisiin (§10).
 */
function sendMail(s, o) {
  var to = s.mode === 'test' && s.redirect ? s.redirect : o.to
  var subject = (s.mode === 'test' ? '[TESTI] ' : '') + headerSafe(o.mail.subject, 200)
  var message = { to: to, subject: subject, body: o.mail.text, name: o.name }
  if (o.mail.html) message.htmlBody = o.mail.html
  if (o.replyTo) message.replyTo = o.replyTo
  MailApp.sendEmail(message)
}

function helsinkiToday(nowMs) {
  return Utilities.formatDate(new Date(nowMs), CONFIG.TIME_ZONE, 'yyyy-MM-dd')
}

function randomInts(n) {
  var out = []
  var uuid = Utilities.getUuid().replace(/-/g, '')
  for (var i = 0; i < n; i++) out.push(parseInt(uuid.substr(i * 2, 2), 16))
  return out
}

function codeOf(e) {
  return e.code
}

function fail(code) {
  console.info(JSON.stringify({ evt: 'rejected', code: code }))
  return jsonResponse({ ok: false, code: code })
}

function failRelease(envelope, result) {
  releaseSubmission(envelope.submissionId)
  console.info(JSON.stringify({ evt: 'rejected', code: result.code }))
  return jsonResponse(result)
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
