/**
 * Sähköpostipohjat (EMAIL_BACKEND.md §8): HTML + tekstiversio, inline-tyylit, max-leveys 600 px,
 * järjestelmäfontit, ei ulkoisia kuvia eikä seurantapikseleitä. Kaikki dynaaminen sisältö
 * escapetaan; otsikoista poistetaan rivinvaihdot ja ohjausmerkit.
 *
 * TP-19: asiakasvahvistuksessa EI ole mitään asiakkaan kirjoittamaa – ei nimeä, yritystä,
 * verkkosivua, puhelinta eikä viestiä. Vain luetteloarvoja, palvelimen laskemat hinnat,
 * validoitu aika ja pyyntötunniste.
 */
var C = function () {
  return OkkuvaCore
}

function escapeHtml(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Otsikkoriville: ei rivinvaihtoja eikä ohjausmerkkejä, pituusraja. */
function headerSafe(value, max) {
  var s = String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return max && s.length > max ? s.slice(0, max - 1) + '…' : s
}

/** "Nimi ........ 1 000 €" tekstiversioon. */
function dotLine(label, value, width) {
  var w = width || 48
  var l = String(label)
  var v = String(value)
  var dots = Math.max(2, w - l.length - v.length)
  return '  ' + l + ' ' + new Array(dots).join('.') + ' ' + v
}

var euros = function (cents) {
  return C().formatEuros(cents)
}

var BRAND_BAR = '<div style="height:4px;background:linear-gradient(90deg,#ffa53a,#f86b2c);border-radius:4px 4px 0 0"></div>'

function htmlShell(title, inner) {
  return (
    '<!doctype html><html lang="fi"><body style="margin:0;padding:24px;background:#f5f0e8;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#17151a">' +
    '<div style="max-width:600px;margin:0 auto;background:#fffcf8;border-radius:12px;border:1px solid #d9d0c3;overflow:hidden">' +
    BRAND_BAR +
    '<div style="padding:24px 28px">' +
    '<h1 style="font-size:20px;line-height:1.3;margin:0 0 16px">' +
    escapeHtml(title) +
    '</h1>' +
    inner +
    '</div></div></body></html>'
  )
}

function htmlTable(rows) {
  return (
    '<table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;margin:0 0 16px">' +
    rows
      .map(function (r) {
        var style = r.strong ? 'font-weight:700;' : ''
        var color = r.discount ? 'color:#1d6b3f;font-weight:700;' : ''
        return (
          '<tr><td style="padding:4px 0;' +
          style +
          color +
          '">' +
          escapeHtml(r.label) +
          '</td><td style="padding:4px 0;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;' +
          style +
          color +
          '">' +
          escapeHtml(r.value) +
          '</td></tr>'
        )
      })
      .join('') +
    '</table>'
  )
}

function heading(text) {
  return '<h2 style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#4a4650;margin:20px 0 6px">' + escapeHtml(text) + '</h2>'
}

/** Hintaerittelyn rivit (palvelimen laskema breakdown). */
function priceRows(b) {
  var rows = []
  b.oneTime.lines.forEach(function (l) {
    rows.push({ label: l.label, value: euros(l.totalCents) })
  })
  return rows
}

function totalsRows(b) {
  var rows = []
  if (b.path === 'boost') rows.push({ label: 'Normaalihinta', value: euros(b.oneTime.subtotalCents) + ' + alv' })
  if (b.oneTime.discount.applied) rows.push({ label: 'Kunnon boosti −20 %', value: euros(-b.oneTime.discount.amountCents), discount: true })
  rows.push({ label: b.path === 'boost' ? 'Yhteensä' : 'Kertaluonteinen yhteensä', value: euros(b.oneTime.totalCents) + ' + alv', strong: true })
  return rows
}

function monthlyRows(b) {
  var rows = b.monthly.lines.map(function (l) {
    return { label: l.label, value: euros(l.totalCents) + '/kk' }
  })
  if (rows.length) rows.push({ label: 'Yhteensä', value: euros(b.monthly.totalCents) + '/kk + alv', strong: true })
  return rows
}

var NOTE_TEXT = {
  HOSTING_SEPARATE: 'Hosting sovitaan erikseen ilman ylläpitoa – ei sisälly laskettuun hintaan.',
  DOMAIN_CUSTOMER: 'Verkkotunnus: asiakkaan oma kulu.',
  PAYMENT_FEES_SEPARATE: 'Maksupalveluntarjoajan tapahtumakohtaiset kulut ilmoitetaan erikseen.',
  NO_PAYMENT_METHOD: 'Maksutavat tarkennetaan palaverissa.',
}

function contingentText(b) {
  if (!b.contingent.videos.length) return 'Ei kaupallisen yhteistyön videoita.'
  return b.contingent.videos
    .map(function (v) {
      return v.label + ': aloitusmaksu sisältyy yllä olevaan hintaan + 0–300 € + alv IG + FB -näyttökertojen mukaan 7 päivän jälkeen.'
    })
    .concat(['Daniel toimittaa tilastot kuvakaappauksina. TikTok ei vaikuta hintaan.'])
    .join('\n')
}

/**
 * Ilmoitus Okkuvalle (§8.1). replyTo = asiakas (asetetaan Code.js:ssä).
 * d: { requestId, receivedAt, slot, minutes, contact, path, breakdown, meta, confirmation, quotaLeft, catalogVersion, previousCatalog }
 */
function notifyBookingEmail(d) {
  var core = C()
  var b = d.breakdown
  var slotShort = core.formatSlotShort(d.slot, d.minutes)
  var subject = headerSafe(
    'Palaveripyyntö · ' + core.PATH_LABELS[d.path].split(' – ')[0] + ' · ' + core.formatSlotSubject(d.slot) + ' · ' + headerSafe(d.contact.company, 60) + ' [' + d.requestId + ']',
  )
  var website = b.oneTime.lines.filter(function (l) {
    return l.group === 'website'
  })
  var okkuva = b.oneTime.lines.filter(function (l) {
    return l.group === 'okkuva'
  })
  var lines = []
  lines.push('UUSI PALAVERIPYYNTÖ · ' + d.requestId)
  lines.push('Vastaanotettu ' + d.receivedAt + ' (Suomen aikaa)')
  lines.push('')
  lines.push('PYYDETTY PALAVERI – EI VIELÄ VAHVISTETTU')
  lines.push(slotShort + ' (Suomen aikaa) · ' + d.minutes + ' min · Microsoft Teams')
  lines.push('→ Lähetä asiakkaalle Teams-kutsu tai ehdota uutta aikaa vastaamalla tähän viestiin.')
  lines.push('')
  lines.push('ASIAKAS')
  lines.push(dotLine('Yritys', d.contact.company))
  lines.push(dotLine('Yhteyshenkilö', d.contact.name))
  lines.push(dotLine('Sähköposti', d.contact.email) + '   (Vastaa-painike lähettää asiakkaalle)')
  lines.push(dotLine('Puhelin', d.contact.phone))
  lines.push(dotLine('Nykyiset sivut', d.contact.website || '–'))
  lines.push('')
  lines.push('PALVELUPOLKU: ' + core.PATH_LABELS[d.path])
  if (website.length) {
    lines.push('')
    lines.push('VERKKOSIVUT – HADES DESIGN')
    website.forEach(function (l) {
      lines.push(dotLine(l.label, euros(l.totalCents)))
    })
  }
  if (okkuva.length) {
    lines.push('')
    lines.push('DIGIMARKKINOINTI – OKKUVA')
    okkuva.forEach(function (l) {
      lines.push(dotLine(l.label, euros(l.totalCents)))
    })
  }
  lines.push('')
  lines.push('KERTALUONTEISET')
  totalsRows(b).forEach(function (r) {
    lines.push(dotLine(r.label, r.value))
  })
  var monthly = monthlyRows(b)
  if (monthly.length) {
    lines.push('')
    lines.push('KUUKAUSITTAISET (ei alennusta)')
    monthly.forEach(function (r) {
      lines.push(dotLine(r.label, r.value))
    })
  }
  b.notes.forEach(function (n) {
    lines.push('  ' + NOTE_TEXT[n])
  })
  lines.push('')
  lines.push('NÄYTTÖPOHJAINEN LISÄLASKUTUS')
  lines.push('  ' + contingentText(b).split('\n').join('\n  '))
  lines.push('')
  lines.push('ASIAKKAAN VIESTI')
  lines.push('  ' + (d.contact.message ? d.contact.message.split('\n').join('\n  ') : '(ei viestiä)'))
  if (d.path !== 'okkuva') {
    lines.push('')
    lines.push('HADES DESIGNILLE VÄLITETTÄVÄT TIEDOT')
    lines.push('  Verkkosivuosio ja kuukausipalvelut yllä.' + (d.path === 'boost' ? ' Bundlen laskuttaa Hades Design.' : ''))
  }
  lines.push('')
  lines.push('TEKNISET TIEDOT (ei henkilötietoja)')
  var utm = Object.keys(d.meta.utm || {})
    .map(function (k) {
      return 'utm_' + k + '=' + d.meta.utm[k]
    })
    .join(', ')
  lines.push(
    '  Hinnasto ' +
      d.catalogVersion +
      (d.previousCatalog ? ' (edellinen tuettu versio)' : '') +
      ' · Aloitussivu ' +
      (d.meta.landingPath || '–') +
      ' · Lähde ' +
      (d.meta.referrerHost || 'suora') +
      (utm ? ', ' + utm : '') +
      ' · Polunvaihtoja ' +
      d.meta.pathSwitches,
  )
  // Ilmoitus lähtee ennen asiakasvahvistusta (TP-18) – vahvistuksen epäonnistumisesta tulee erillinen viesti.
  lines.push('  Asiakasvahvistus lähtee tämän viestin jälkeen (epäonnistumisesta erillinen viesti) · Päivän lähetyskiintiötä jäljellä: ' + d.quotaLeft + (d.quotaLeft <= CONFIG.QUOTA_WARN ? ' (VAROITUS: kiintiö vähissä)' : ''))
  var text = lines.join('\n')

  var html = htmlShell(
    'Uusi palaveripyyntö · ' + d.requestId,
    '<p style="margin:0 0 12px;color:#4a4650;font-size:13px">Vastaanotettu ' +
      escapeHtml(d.receivedAt) +
      ' (Suomen aikaa)</p>' +
      '<div style="background:#fbeadc;border:1.5px solid #b63c0b;border-radius:10px;padding:12px 14px;margin:0 0 16px"><div style="font-size:11px;font-weight:700;letter-spacing:.08em;color:#b63c0b">PYYDETTY PALAVERI – EI VIELÄ VAHVISTETTU</div><div style="font-size:16px;font-weight:700;margin-top:4px">' +
      escapeHtml(slotShort) +
      ' (Suomen aikaa)</div><div style="font-size:13px;color:#4a4650">' +
      escapeHtml(d.minutes + ' min · Microsoft Teams') +
      '</div><div style="font-size:13px;margin-top:6px">Lähetä asiakkaalle Teams-kutsu tai ehdota uutta aikaa vastaamalla tähän viestiin.</div></div>' +
      heading('Asiakas') +
      htmlTable([
        { label: 'Yritys', value: d.contact.company },
        { label: 'Yhteyshenkilö', value: d.contact.name },
        { label: 'Sähköposti', value: d.contact.email },
        { label: 'Puhelin', value: d.contact.phone },
        { label: 'Nykyiset sivut', value: d.contact.website || '–' },
      ]) +
      heading('Palvelupolku: ' + core.PATH_LABELS[d.path]) +
      htmlTable(priceRows(b).concat(totalsRows(b))) +
      (monthly.length ? heading('Kuukausittaiset (ei alennusta)') + htmlTable(monthly) : '') +
      (b.notes.length ? '<p style="font-size:13px;color:#4a4650">' + b.notes.map(function (n) { return escapeHtml(NOTE_TEXT[n]) }).join('<br>') + '</p>' : '') +
      heading('Näyttöpohjainen lisälaskutus') +
      '<p style="font-size:13px;white-space:pre-line">' +
      escapeHtml(contingentText(b)) +
      '</p>' +
      heading('Asiakkaan viesti') +
      '<blockquote style="margin:0 0 16px;padding:10px 14px;background:#ece5da;border-radius:8px;white-space:pre-line;font-size:14px">' +
      escapeHtml(d.contact.message || '(ei viestiä)') +
      '</blockquote>' +
      heading('Tekniset tiedot (ei henkilötietoja)') +
      '<p style="font-size:12px;color:#4a4650;white-space:pre-line">' +
      escapeHtml(lines.slice(-2).join('\n').trim()) +
      '</p>',
  )
  return { subject: subject, text: text, html: html }
}

/** Asiakasvahvistus (§8.2) – kiinteä pohja ilman asiakkaan kirjoittamaa tekstiä (TP-19). */
function confirmBookingEmail(d) {
  var core = C()
  var b = d.breakdown
  var slotLong = core.formatSlotLong(d.slot, d.minutes)
  var subject = 'Palaveripyyntösi on vastaanotettu – Okkuva × Hades Design'
  var service = core.PATH_LABELS[d.path].split(' – ')[0]
  var lines = [
    'Hei,',
    '',
    'kiitos palaveripyynnöstäsi – olemme vastaanottaneet sen.',
    '',
    'PYYTÄMÄSI AIKA (ei vielä vahvistettu)',
    slotLong,
    'Kesto ' + d.minutes + ' min · Microsoft Teams · maksuton',
    '',
    'MITÄ SEURAAVAKSI?',
    '1. Daniel Okkuvalta tarkistaa ajan ja lähettää sinulle Microsoft Teams -kutsun sähköpostitse.',
    '2. Jos aika ei sovi, Daniel ehdottaa uutta aikaa.',
    'Palaveri on maksuton eikä sido ostamaan mitään.',
    '',
    'VALITSEMASI PALVELUT – ' + service.toUpperCase(),
  ]
  priceRows(b)
    .concat(totalsRows(b))
    .forEach(function (r) {
      lines.push(dotLine(r.label, r.value))
    })
  if (b.monthly.lines.length) {
    lines.push(dotLine('Kuukausittain', euros(b.monthly.totalCents) + '/kk + alv'))
    lines.push(
      '    (' +
        b.monthly.lines
          .map(function (l) {
            return l.label + ' ' + euros(l.totalCents) + '/kk'
          })
          .join(' · ') +
        ')',
    )
  }
  lines.push('Hinnat perustuvat valintoihisi. Palveluiden sisältö ja ehdot sovitaan palaverissa ja asiakassopimuksessa.')
  lines.push('', 'Pyyntötunniste: ' + d.requestId, '', 'Kysyttävää tai haluatko muuttaa aikaa? Vastaa tähän viestiin.', 'Jos et lähettänyt tätä pyyntöä, voit jättää viestin huomiotta.', '', 'Okkuva × Hades Design · okkuva.fi', 'Tietosuojaseloste: ' + CONFIG.PRIVACY_URL)
  var text = lines.join('\n')
  var html = htmlShell(
    'Palaveripyyntösi on vastaanotettu',
    '<p>Hei,</p><p>kiitos palaveripyynnöstäsi – olemme vastaanottaneet sen.</p>' +
      '<div style="background:#fbeadc;border:1.5px solid #b63c0b;border-radius:10px;padding:12px 14px;margin:0 0 16px"><div style="font-size:11px;font-weight:700;letter-spacing:.08em;color:#b63c0b">PYYTÄMÄSI AIKA – EI VIELÄ VAHVISTETTU</div><div style="font-size:16px;font-weight:700;margin-top:4px">' +
      escapeHtml(slotLong) +
      '</div><div style="font-size:13px;color:#4a4650">' +
      escapeHtml('Kesto ' + d.minutes + ' min · Microsoft Teams · maksuton') +
      '</div></div>' +
      heading('Mitä seuraavaksi?') +
      '<ol style="margin:0 0 8px;padding-left:20px;font-size:14px"><li>Daniel Okkuvalta tarkistaa ajan ja lähettää sinulle Microsoft Teams -kutsun sähköpostitse.</li><li>Jos aika ei sovi, Daniel ehdottaa uutta aikaa.</li></ol>' +
      '<p style="font-size:14px">Palaveri on maksuton eikä sido ostamaan mitään.</p>' +
      heading('Valitsemasi palvelut – ' + service) +
      htmlTable(priceRows(b).concat(totalsRows(b))) +
      (b.monthly.lines.length ? htmlTable(monthlyRows(b)) : '') +
      '<p style="font-size:13px;color:#4a4650">Hinnat perustuvat valintoihisi. Palveluiden sisältö ja ehdot sovitaan palaverissa ja asiakassopimuksessa.</p>' +
      '<p style="font-size:14px">Pyyntötunniste: <strong>' +
      escapeHtml(d.requestId) +
      '</strong></p>' +
      '<p style="font-size:13px;color:#4a4650">Kysyttävää tai haluatko muuttaa aikaa? Vastaa tähän viestiin. Jos et lähettänyt tätä pyyntöä, voit jättää viestin huomiotta.</p>' +
      '<p style="font-size:12px;color:#4a4650">Okkuva × Hades Design · <a href="' +
      CONFIG.SITE_URL +
      '" style="color:#b63c0b">okkuva.fi</a> · <a href="' +
      CONFIG.PRIVACY_URL +
      '" style="color:#b63c0b">Tietosuojaseloste</a></p>',
  )
  return { subject: subject, text: text, html: html }
}

/** Muu yhteydenotto – ilmoitus Okkuvalle (§8.3). */
function notifyContactEmail(d) {
  var core = C()
  var topic = core.TOPIC_LABELS[d.contact.topic]
  var subject = headerSafe('Yhteydenotto · ' + topic + ' · ' + headerSafe(d.contact.company || d.contact.name, 60) + ' [' + d.requestId + ']')
  var rows = [
    { label: 'Aihe', value: topic },
    { label: 'Nimi', value: d.contact.name },
    { label: 'Yritys', value: d.contact.company || '–' },
    { label: 'Sähköposti', value: d.contact.email },
    { label: 'Puhelin', value: d.contact.phone || '–' },
  ]
  var text = ['UUSI YHTEYDENOTTO · ' + d.requestId, 'Vastaanotettu ' + d.receivedAt + ' (Suomen aikaa)', '']
    .concat(
      rows.map(function (r) {
        return dotLine(r.label, r.value)
      }),
    )
    .concat(['', 'VIESTI', '  ' + d.contact.message.split('\n').join('\n  '), '', 'TEKNISET TIEDOT: aloitussivu ' + (d.meta.landingPath || '–') + ' · lähde ' + (d.meta.referrerHost || 'suora')])
    .join('\n')
  var html = htmlShell(
    'Uusi yhteydenotto · ' + d.requestId,
    htmlTable(rows) + heading('Viesti') + '<blockquote style="margin:0;padding:10px 14px;background:#ece5da;border-radius:8px;white-space:pre-line">' + escapeHtml(d.contact.message) + '</blockquote>',
  )
  return { subject: subject, text: text, html: html }
}

/** Muu yhteydenotto – kiinteä vastaanottovahvistus (aihe luetteloarvona, ei viestin sisältöä). */
function confirmContactEmail(d) {
  var topic = C().TOPIC_LABELS[d.contact.topic]
  var subject = 'Viestisi on vastaanotettu – Okkuva × Hades Design'
  var text = [
    'Hei,',
    '',
    'kiitos yhteydenotostasi – olemme vastaanottaneet viestisi aiheesta ' + topic + '.',
    'Daniel vastaa sinulle sähköpostitse.',
    '',
    'Tunniste: ' + d.requestId,
    '',
    'Jos et lähettänyt tätä viestiä, voit jättää sen huomiotta.',
    '',
    'Okkuva × Hades Design · okkuva.fi',
    'Tietosuojaseloste: ' + CONFIG.PRIVACY_URL,
  ].join('\n')
  var html = htmlShell(
    'Viestisi on vastaanotettu',
    '<p>Hei,</p><p>kiitos yhteydenotostasi – olemme vastaanottaneet viestisi aiheesta <strong>' +
      escapeHtml(topic) +
      '</strong>. Daniel vastaa sinulle sähköpostitse.</p><p>Tunniste: <strong>' +
      escapeHtml(d.requestId) +
      '</strong></p><p style="font-size:13px;color:#4a4650">Jos et lähettänyt tätä viestiä, voit jättää sen huomiotta.</p>',
  )
  return { subject: subject, text: text, html: html }
}
