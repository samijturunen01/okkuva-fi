#!/usr/bin/env node
/**
 * Phase 2 -wireframejen generaattori (dokumentaatiotyökalu, EI sivuston koodia).
 * Tuottaa docs/wireframes/*.svg. Ei riippuvuuksia – aja: node docs/wireframes/tools/build-wireframes.mjs
 * Wireframet kuvaavat rakenteen, hierarkian ja tilat; lopullinen ilme: docs/DESIGN_SYSTEM.md.
 * Tekstit ovat luonnoksia; [hakasulkeissa] olevat kuvat ovat paikkamerkkejä.
 */
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..')
const FONT = `'Segoe UI', Inter, Arial, sans-serif`
const F_OKK = `'Bricolage Grotesque', 'Arial Black', 'Segoe UI', sans-serif`
const F_HAD = `Fraunces, Georgia, 'Times New Roman', serif`
const NOTE = '#1f6feb'
const ACTION = '#f58a3a'
const ACTION_INK = '#141212'

const THEMES = {
  duo: { bg: '#f3efe8', surf: '#ffffff', alt: '#e8e2d8', line: '#bdb5aa', ink: '#24212a', ink2: '#5b5661', ink3: '#8b8691', acc: '#b63c0b', sel: '#fbeadc', ok: '#1d6b3f', okBg: '#e3f2e8', warn: '#8a5300', warnBg: '#fcf0da', err: '#b42318', errBg: '#fdecea' },
  okkuva: { bg: '#fffaf3', surf: '#ffffff', alt: '#fcefe2', line: '#cbbfb1', ink: '#1d1b1a', ink2: '#58544f', ink3: '#8c877f', acc: '#c2410c', sel: '#fff0e3', ok: '#1d6b3f', okBg: '#e3f2e8', warn: '#8a5300', warnBg: '#fcf0da', err: '#b42318', errBg: '#fdecea' },
  hades: { bg: '#141318', surf: '#211f27', alt: '#2b2832', line: '#5a5464', ink: '#efecf4', ink2: '#c3bdcd', ink3: '#9a93a6', acc: '#ff8a50', sel: '#33241d', ok: '#7fe0b0', okBg: '#16291f', warn: '#ffcf70', warnBg: '#2c2414', err: '#ff8f8f', errBg: '#2d1616' },
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const textW = (s, size) => [...String(s)].length * size * 0.54
function wrap(s, size, maxW) {
  const words = String(s).split(' ')
  const lines = []
  let cur = ''
  for (const word of words) {
    const t = cur ? `${cur} ${word}` : word
    if (textW(t, size) > maxW && cur) { lines.push(cur); cur = word } else cur = t
  }
  if (cur) lines.push(cur)
  return lines
}

class W {
  constructor({ file, title, device, width, height, theme = 'duo', notes = [], mobile = false }) {
    Object.assign(this, { file, title, device, width, height, theme, notes, mobile })
    this.o = []
    this.cid = 0
  }
  get c() { return THEMES[this.theme] }
  as(theme, fn) { const p = this.theme; this.theme = theme; fn(); this.theme = p; return this }
  push(s) { this.o.push(s); return this }
  clip(x, y, w, h, r, fn) {
    const id = `clip${++this.cid}`
    this.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#${id})">`)
    fn()
    return this.push('</g>')
  }
  rect(x, y, w, h, { fill, stroke, r = 0, sw = 1, dash, op } = {}) {
    return this.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill ?? this.c.surf}" stroke="${stroke ?? this.c.line}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}${op != null ? ` opacity="${op}"` : ''}/>`)
  }
  circle(cx, cy, r, { fill, stroke, sw = 1 } = {}) {
    return this.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill ?? this.c.surf}" stroke="${stroke ?? this.c.line}" stroke-width="${sw}"/>`)
  }
  line(x1, y1, x2, y2, { stroke, sw = 1, dash } = {}) {
    return this.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke ?? this.c.line}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`)
  }
  text(x, y, s, { size = 14, weight = 400, fill, anchor = 'start', font = FONT, italic = false, deco } = {}) {
    return this.push(`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}"${italic ? ' font-style="italic"' : ''}${deco ? ` text-decoration="${deco}"` : ''} fill="${fill ?? this.c.ink}" text-anchor="${anchor}">${esc(s)}</text>`)
  }
  para(x, y, w, s, o = {}) {
    const size = o.size ?? 14
    const lh = o.lh ?? Math.round(size * 1.45)
    const lines = wrap(s, size, w)
    lines.forEach((ln, i) => this.text(o.anchor === 'middle' ? x + w / 2 : x, y + i * lh, ln, o))
    return y + (lines.length - 1) * lh
  }
  img(x, y, w, h, label, { r = 10, fill, size = 12 } = {}) {
    this.rect(x, y, w, h, { fill: fill ?? this.c.alt, stroke: this.c.line, r, dash: '5 4' })
    this.line(x + 6, y + 6, x + w - 6, y + h - 6, { stroke: this.c.line })
    this.line(x + w - 6, y + 6, x + 6, y + h - 6, { stroke: this.c.line })
    const lines = wrap(`[${label}]`, size, w - 24)
    const top = y + h / 2 - ((lines.length - 1) * size * 1.35) / 2 + size / 3
    lines.forEach((ln, i) => {
      const tw = textW(ln, size) + 10
      this.rect(x + w / 2 - tw / 2, top + i * size * 1.35 - size + 1, tw, size + 5, { fill: this.c.surf, stroke: 'none', r: 3 })
      this.text(x + w / 2, top + i * size * 1.35, ln, { size, fill: this.c.ink2, anchor: 'middle' })
    })
    return this
  }
  btn(x, y, w, h, label, { kind = 'primary', size = 15 } = {}) {
    if (kind === 'primary') {
      this.rect(x, y, w, h, { fill: ACTION, stroke: 'none', r: h / 2 })
      this.text(x + w / 2, y + h / 2 + size / 3, label, { size, weight: 650, fill: ACTION_INK, anchor: 'middle' })
    } else if (kind === 'secondary') {
      this.rect(x, y, w, h, { fill: 'none', stroke: this.c.ink2, r: h / 2, sw: 1.5 })
      this.text(x + w / 2, y + h / 2 + size / 3, label, { size, weight: 600, anchor: 'middle' })
    } else {
      this.text(x, y + h / 2 + size / 3, label, { size, weight: 600, fill: this.c.acc, deco: 'underline' })
    }
    return this
  }
  badge(x, y, label, { kind = 'outline', size = 12 } = {}) {
    const w = textW(label, size) + 22
    const h = size + 12
    const map = {
      outline: [this.c.surf, this.c.acc, this.c.acc],
      solid: [this.c.acc, 'none', this.theme === 'hades' ? '#141212' : '#ffffff'],
      ok: [this.c.okBg, 'none', this.c.ok],
      warn: [this.c.warnBg, 'none', this.c.warn],
      soft: [this.c.alt, 'none', this.c.ink2],
      dashed: ['none', this.c.line, this.c.ink3],
    }
    const [fill, stroke, color] = map[kind]
    this.rect(x, y, w, h, { fill, stroke, r: h / 2, dash: kind === 'dashed' ? '4 3' : undefined })
    this.text(x + w / 2, y + h / 2 + size / 3, label, { size, weight: 600, fill: color, anchor: 'middle' })
    return w
  }
  check(x, y, on, { radio = false, s = 20 } = {}) {
    if (radio) {
      this.circle(x + s / 2, y + s / 2, s / 2, { fill: this.c.surf, stroke: on ? this.c.acc : this.c.ink3, sw: 2 })
      if (on) this.circle(x + s / 2, y + s / 2, s / 4, { fill: this.c.acc, stroke: 'none' })
    } else {
      this.rect(x, y, s, s, { fill: on ? this.c.acc : this.c.surf, stroke: on ? this.c.acc : this.c.ink3, sw: 2, r: 5 })
      if (on) this.push(`<path d="M${x + 4.5} ${y + s / 2} l${s * 0.25} ${s * 0.25} l${s * 0.38} -${s * 0.48}" fill="none" stroke="${this.theme === 'hades' ? '#141212' : '#fff'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`)
    }
    return this
  }
  note(x, y, n) {
    this.push(`<circle cx="${x}" cy="${y}" r="12" fill="${NOTE}" stroke="#ffffff" stroke-width="2"/>`)
    return this.text(x, y + 4.5, String(n), { size: 12, weight: 700, fill: '#ffffff', anchor: 'middle' })
  }
  svg() {
    const pad = this.mobile ? 24 : 0
    const narrow = this.mobile
    const headH = narrow ? 72 : 56
    const legendW = this.mobile ? 420 : this.width - 80
    const legendLines = this.notes.map(([n, t]) => [n, wrap(t, 13, legendW - 60)])
    const legendH = 54 + legendLines.reduce((a, [, l]) => a + l.length * 19 + 8, 0)
    const pageW = this.width + pad * 2
    const totalW = this.mobile ? pageW + legendW + 40 : pageW
    const bodyH = this.height + pad * 2
    const totalH = headH + (this.mobile ? Math.max(bodyH, legendH + 40) : bodyH + legendH + 40)
    const lx = this.mobile ? pageW + 20 : 40
    const ly = this.mobile ? headH + 24 : headH + bodyH + 20
    const legend = [`<rect x="${lx}" y="${ly}" width="${legendW}" height="${legendH}" rx="12" fill="#ffffff" stroke="#c9d5e8"/>`,
      `<text x="${lx + 20}" y="${ly + 32}" font-family="${FONT}" font-size="15" font-weight="700" fill="#1b2a44">Merkinnät</text>`]
    let yy = ly + 58
    for (const [n, lines] of legendLines) {
      legend.push(`<circle cx="${lx + 30}" cy="${yy - 5}" r="11" fill="${NOTE}"/><text x="${lx + 30}" y="${yy - 0.5}" font-family="${FONT}" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">${n}</text>`)
      lines.forEach((ln, i) => legend.push(`<text x="${lx + 50}" y="${yy + i * 19}" font-family="${FONT}" font-size="13" fill="#24324a">${esc(ln)}</text>`))
      yy += lines.length * 19 + 8
    }
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" role="img" aria-label="${esc(`Wireframe ${this.title}, ${this.device}`)}">
<title>${esc(`Okkuva × Hades Design – wireframe ${this.title} (${this.device})`)}</title>
<rect width="${totalW}" height="${totalH}" fill="#eef2f7"/>
<rect width="${totalW}" height="${headH}" fill="#1b2a44"/>
<text x="24" y="${narrow ? 30 : 35}" font-family="${FONT}" font-size="17" font-weight="700" fill="#ffffff">Okkuva × Hades Design · Phase 2 wireframe · ${esc(this.title)}</text>
<text x="${narrow ? 24 : totalW - 24}" y="${narrow ? 56 : 35}" font-family="${FONT}" font-size="14" fill="#c9d5e8" text-anchor="${narrow ? 'start' : 'end'}">${esc(this.device)} · teema: ${this.theme} · luonnos 14.12.2026</text>
<g transform="translate(${pad}, ${headH + pad})">
${this.mobile ? `<rect x="-8" y="-8" width="${this.width + 16}" height="${this.height + 16}" rx="28" fill="#1b2a44"/>` : ''}<clipPath id="page"><rect x="0" y="0" width="${this.width}" height="${this.height}" rx="${this.mobile ? 20 : 0}"/></clipPath>
<g clip-path="url(#page)">
<rect x="0" y="0" width="${this.width}" height="${this.height}" fill="${THEMES[this.theme].bg}"/>
${this.o.join('\n')}
</g>
</g>
${legend.join('\n')}
</svg>
`
  }
  save() { writeFileSync(join(OUT, `${this.file}.svg`), this.svg()); return this }
}

/* ------------------------------------------------------------------ yhteiset osat */

function lockup(w, x, y, { small = false } = {}) {
  const s = small ? 0.8 : 1
  w.as('okkuva', () => w.img(x, y, 104 * s, 36 * s, 'OKKUVA', { size: 10 * s, fill: '#fff3e8', r: 6 }))
  w.text(x + 116 * s, y + 25 * s, '×', { size: 20 * s, fill: w.c.ink3 })
  w.rect(x + 138 * s, y + 3 * s, 30 * s, 30 * s, { fill: '#141318', stroke: 'none', r: 7 })
  w.text(x + 153 * s, y + 24 * s, 'H', { size: 16 * s, weight: 700, fill: '#ece8f2', anchor: 'middle' })
  w.text(x + 176 * s, y + 24 * s, 'HADES DESIGN', { size: 14 * s, weight: 700, fill: w.c.ink })
}

function progress(w, x, y, width, step, pathLabel) {
  const labels = ['Palvelu', 'Tutustu', 'Kokoa paketti', 'Varaa palaveri']
  const gap = width / 4
  w.line(x + 18, y + 18, x + gap * 3 + 18, y + 18, { stroke: w.c.line, sw: 2 })
  w.line(x + 18, y + 18, x + gap * (Math.min(step, 4) - 1) + 18, y + 18, { stroke: w.c.acc, sw: 3 })
  labels.forEach((lab, i) => {
    const cx = x + gap * i + 18
    const done = i + 1 < step
    const cur = i + 1 === step
    w.circle(cx, y + 18, 16, { fill: done ? w.c.acc : w.c.surf, stroke: done || cur ? w.c.acc : w.c.line, sw: cur ? 3 : 2 })
    w.text(cx, y + 23, done ? '✓' : String(i + 1), { size: 13, weight: 700, fill: done ? (w.theme === 'hades' ? '#141212' : '#fff') : cur ? w.c.acc : w.c.ink3, anchor: 'middle' })
    w.text(cx + 26, y + 15, i === 0 && pathLabel ? `1 Palvelu: ${pathLabel}` : `${i + 1} ${lab}`, { size: 13, weight: cur ? 700 : 500, fill: cur ? w.c.ink : w.c.ink2 })
    if (i === 0 && pathLabel) w.text(cx + 26, y + 33, 'vaihda', { size: 12, fill: w.c.acc, deco: 'underline' })
    if (cur) w.text(cx + 26, y + 33, 'nykyinen vaihe', { size: 11, fill: w.c.ink3 })
  })
}

function progressCompact(w, x, y, step, label) {
  w.text(x, y + 14, `Vaihe ${step}/4 · ${label}`, { size: 13, weight: 700 })
  for (let i = 0; i < 4; i++) w.rect(x + 230 + i * 30, y + 5, 24, 6, { fill: i < step ? w.c.acc : w.c.alt, stroke: 'none', r: 3 })
}

function footer(w, y, width = 1440, { x0 = 100, mobile = false } = {}) {
  w.line(0, y, width, y, { stroke: w.c.line })
  if (mobile) {
    w.text(16, y + 30, 'Okkuva · Y-tunnus 3457728-9', { size: 12, fill: w.c.ink2 })
    w.text(16, y + 50, 'okkuvalle@gmail.com', { size: 12, fill: w.c.ink2 })
    w.text(16, y + 74, 'Hades Design · Y-tunnus 3578899-3 · hadesdesign.fi', { size: 12, fill: w.c.ink2 })
    w.text(16, y + 104, 'Tietosuojaseloste', { size: 13, fill: w.c.acc, deco: 'underline' })
    w.text(16, y + 128, 'Muu yhteydenotto (videotuotanto, sponsorointi)', { size: 13, fill: w.c.acc, deco: 'underline' })
    w.text(16, y + 152, 'Kaikki hinnat + alv', { size: 12, fill: w.c.ink3 })
    return
  }
  w.text(x0, y + 36, 'Okkuva · Y-tunnus 3457728-9 · okkuvalle@gmail.com', { size: 13, fill: w.c.ink2 })
  w.text(x0, y + 60, 'Hades Design · Y-tunnus 3578899-3 · hadesdesign.fi', { size: 13, fill: w.c.ink2 })
  w.text(width - x0, y + 36, 'Tietosuojaseloste   ·   Muu yhteydenotto (räätälöity videotuotanto, videosarjan sponsorointi)', { size: 13, fill: w.c.acc, anchor: 'end' })
  w.text(width - x0, y + 60, 'Kaikki hinnat + alv', { size: 13, fill: w.c.ink3, anchor: 'end' })
}

function videoCard(w, x, y, cw, title, tag, { small = false } = {}) {
  const h = Math.round((cw * 16) / 9)
  w.rect(x, y, cw, h, { fill: '#2a2730', stroke: w.c.line, r: 16 })
  w.text(x + cw / 2, y + h / 2 - 20, '[poster 9:16]', { size: 11, fill: '#c3bdcd', anchor: 'middle' })
  w.circle(x + cw / 2, y + h / 2 + 12, small ? 18 : 24, { fill: 'rgba(255,255,255,.92)', stroke: 'none' })
  w.push(`<path d="M${x + cw / 2 - 6} ${y + h / 2 + (small ? 2 : 0)} l${small ? 14 : 18} ${small ? 10 : 12} l-${small ? 14 : 18} ${small ? 10 : 12} z" fill="#141212"/>`)
  w.text(x + 10, y + h - 14, small ? '1.16 · 8 Mt' : 'Toista · 1.16 · n. 8 Mt', { size: 11, weight: 600, fill: '#ffffff' })
  w.text(x, y + h + 20, title, { size: small ? 12 : 14, weight: 650 })
  w.badge(x, y + h + 28, tag, { kind: 'soft', size: small ? 10 : 11 })
  return h + 56
}

function siteCard(w, x, y, cw, ch, title, client) {
  w.rect(x, y, cw, ch, { r: 20 })
  w.rect(x + 16, y + 16, cw - 32, 22, { fill: w.c.alt, stroke: 'none', r: 6 })
  ;[0, 1, 2].forEach((i) => w.circle(x + 30 + i * 14, y + 27, 4, { fill: w.c.line, stroke: 'none' }))
  w.img(x + 16, y + 38, cw - 32, ch - 140, `Kuvakaappaus: ${title} (desktop + mobiili)`, { r: 0 })
  w.text(x + 20, y + ch - 72, title, { size: 18, weight: 700 })
  w.text(x + 20, y + ch - 50, client, { size: 13, fill: w.c.ink2 })
  w.badge(x + 20, y + ch - 40, 'Asiakastyö', { kind: 'soft', size: 11 })
  w.text(x + cw - 20, y + ch - 22, 'Katso sivusto ↗', { size: 13, weight: 600, fill: w.c.acc, anchor: 'end' })
}

function choice(w, x, y, cw, ch, { title, price, desc, sel = false, radio = false, badge, sub, extra, small = false }) {
  w.rect(x, y, cw, ch, { fill: sel ? w.c.sel : w.c.surf, stroke: sel ? w.c.acc : w.c.line, sw: sel ? 2.5 : 1, r: 18 })
  if (badge) w.badge(x + 16, y - 11, badge, { kind: 'outline', size: 11 })
  w.check(x + 16, y + 18, sel, { radio })
  const ts = small ? 14 : 16
  w.text(x + 46, y + 34, title, { size: ts, weight: 700 })
  if (price) w.text(x + cw - 16, y + 34, price, { size: ts, weight: 700, anchor: 'end' })
  let yy = y + 58
  if (sub) { w.text(x + 46, yy, sub, { size: 12, weight: 600, fill: w.c.acc }); yy += 20 }
  if (desc) yy = w.para(x + 46, yy, cw - 62, desc, { size: 12.5, fill: w.c.ink2 }) + 20
  if (sel) w.text(x + cw - 16, y + ch - 12, '✓ Valittu', { size: 11, weight: 700, fill: w.c.acc, anchor: 'end' })
  if (extra) extra(yy)
}

function stepper(w, x, y, width, { label, sub, value, max, total }) {
  w.rect(x, y, width, 64, { r: 14 })
  w.text(x + 18, y + 27, label, { size: 15, weight: 650 })
  w.text(x + 18, y + 47, sub, { size: 12, fill: w.c.ink2 })
  const compact = width < 600
  const sx = x + width - (compact ? 270 : 370)
  w.rect(sx, y + 12, 40, 40, { fill: w.c.surf, stroke: w.c.ink3, r: 20 })
  w.text(sx + 20, y + 38, '−', { size: 20, weight: 700, anchor: 'middle' })
  w.rect(sx + 50, y + 12, 56, 40, { fill: w.c.surf, stroke: w.c.ink3, r: 10 })
  w.text(sx + 78, y + 38, String(value), { size: 17, weight: 700, anchor: 'middle' })
  const atMax = value >= max
  w.rect(sx + 116, y + 12, 40, 40, { fill: w.c.surf, stroke: atMax ? w.c.line : w.c.ink3, r: 20 })
  w.text(sx + 136, y + 38, '+', { size: 20, weight: 700, fill: atMax ? w.c.line : w.c.ink, anchor: 'middle' })
  w.text(sx + 168, y + 30, `/ ${max}`, { size: 12, fill: w.c.ink2 })
  if (!compact) w.text(sx + 168, y + 46, 'enintään videomäärä', { size: 10.5, fill: w.c.ink3 })
  w.text(x + width - 16, y + 38, total, { size: 15, weight: 700, anchor: 'end' })
}

function notice(w, x, y, width, kind, text, actions = []) {
  const colors = { info: [w.c.alt, w.c.ink2, 'i'], ok: [w.c.okBg, w.c.ok, '✓'], warn: [w.c.warnBg, w.c.warn, '!'], err: [w.c.errBg, w.c.err, '×'] }
  const [bg, fg, icon] = colors[kind]
  const lines = wrap(text, 13.5, width - 70)
  const h = 26 + lines.length * 19 + (actions.length ? 46 : 0)
  w.rect(x, y, width, h, { fill: bg, stroke: fg, r: 12 })
  w.circle(x + 24, y + 24, 11, { fill: fg, stroke: 'none' })
  w.text(x + 24, y + 29, icon, { size: 13, weight: 800, fill: w.theme === 'hades' ? '#141212' : '#ffffff', anchor: 'middle' })
  lines.forEach((ln, i) => w.text(x + 46, y + 29 + i * 19, ln, { size: 13.5, fill: w.c.ink, weight: i === 0 ? 600 : 400 }))
  let ax = x + 46
  for (const [label, kindB] of actions) {
    const bw = textW(label, 13) + 32
    w.btn(ax, y + h - 42, bw, 32, label, { kind: kindB ?? 'secondary', size: 13 })
    ax += bw + 10
  }
  return h
}

function summaryPanel(w, x, y, width, d) {
  const lines = []
  for (const g of d.groups) { lines.push(['h', g.label]); for (const l of g.lines) lines.push(['l', ...l]) }
  let h = 70 + lines.length * 26 + 130 + (d.subtotal ? 56 : 0) + (d.monthly ? 64 + d.monthly.lines.length * 24 : 0) + (d.contingent ? 84 : 0) + (d.notes ? d.notes.length * 20 + 10 : 0) + 80
  if (d.empty) h = 260
  w.rect(x, y, width, h, { r: 24, fill: w.c.surf })
  w.text(x + 24, y + 38, d.title, { size: 19, weight: 750 })
  w.text(x + width - 24, y + 38, d.path, { size: 12, weight: 600, fill: w.c.ink2, anchor: 'end' })
  let yy = y + 72
  if (d.empty) {
    w.para(x + 24, yy + 10, width - 48, 'Et ole vielä valinnut palveluita. Valitse vasemmalta – hinta päivittyy tähän heti.', { size: 14, fill: w.c.ink2 })
    w.btn(x + 24, y + h - 70, width - 48, 48, 'Jatka yhteenvetoon →')
    return h
  }
  for (const [k, a, b] of lines) {
    if (k === 'h') { w.text(x + 24, yy, a.toUpperCase(), { size: 11, weight: 700, fill: w.c.ink3 }); yy += 22; continue }
    w.text(x + 24, yy, a, { size: 13.5, fill: w.c.ink2 })
    w.text(x + width - 24, yy, b, { size: 13.5, weight: 600, anchor: 'end' })
    yy += 26
  }
  w.line(x + 24, yy - 8, x + width - 24, yy - 8)
  yy += 14
  if (d.subtotal) {
    w.text(x + 24, yy, 'Normaalihinta', { size: 13.5, fill: w.c.ink2 })
    w.text(x + width - 24, yy, d.subtotal, { size: 13.5, weight: 600, anchor: 'end' })
    yy += 26
    w.text(x + 24, yy, d.discountLabel ?? 'Kunnon boosti −20 %', { size: 13.5, weight: 650, fill: d.discountOff ? w.c.ink3 : w.c.ok })
    w.text(x + width - 24, yy, d.discount, { size: 13.5, weight: 700, fill: d.discountOff ? w.c.ink3 : w.c.ok, anchor: 'end' })
    yy += 30
  }
  w.text(x + 24, yy, 'Kertaluonteinen yhteensä', { size: 14, weight: 650 })
  w.text(x + width - 24, yy + 30, d.total, { size: 28, weight: 800, anchor: 'end' })
  w.text(x + width - 24, yy + 50, '+ alv', { size: 12, fill: w.c.ink2, anchor: 'end' })
  if (d.saving) w.badge(x + 24, yy + 18, d.saving, { kind: 'ok', size: 12 })
  yy += 76
  if (d.monthly) {
    const mh = 40 + d.monthly.lines.length * 24
    w.rect(x + 14, yy - 6, width - 28, mh + 6, { fill: w.c.alt, stroke: 'none', r: 14 })
    yy += 16
    for (const [a, b] of d.monthly.lines) { w.text(x + 28, yy, a, { size: 13, fill: w.c.ink2 }); w.text(x + width - 28, yy, b, { size: 13, weight: 600, anchor: 'end' }); yy += 24 }
    w.text(x + 28, yy + 2, 'Kuukausittain', { size: 13.5, weight: 700 })
    w.text(x + width - 28, yy + 2, d.monthly.total, { size: 15, weight: 800, anchor: 'end' })
    yy += 44
  }
  if (d.contingent) {
    w.rect(x + 14, yy, width - 28, 74, { fill: 'none', stroke: w.c.line, r: 14, dash: '5 4' })
    w.text(x + 28, yy + 22, 'Mahdollinen myöhempi lisälaskutus', { size: 13, weight: 650 })
    w.para(x + 28, yy + 42, width - 56, d.contingent, { size: 12, fill: w.c.ink2, lh: 17 })
    yy += 86
  }
  if (d.notes) for (const n of d.notes) { w.text(x + 24, yy, `· ${n}`, { size: 12, fill: w.c.ink2 }); yy += 20 }
  w.text(x + 24, y + h - 84, d.meeting, { size: 13, weight: 600, fill: w.c.ink2 })
  w.btn(x + 24, y + h - 68, width - 48, 48, d.cta ?? 'Jatka yhteenvetoon →')
  return h
}

function mobileBar(w, y, total, monthly, { cta = 'Jatka', label } = {}) {
  w.rect(0, y, 390, 72, { fill: w.c.surf, stroke: w.c.line })
  w.text(16, y + 30, total, { size: 19, weight: 800 })
  w.text(16, y + 52, monthly, { size: 12, fill: w.c.ink2 })
  w.text(196, y + 42, 'Erittely ▴', { size: 13, weight: 600, fill: w.c.acc, anchor: 'middle', deco: 'underline' })
  w.btn(262, y + 14, 112, 44, cta, { size: 15 })
  if (label) { const lw = textW(label, 11) + 16; w.rect(195 - lw / 2, y - 22, lw, 18, { fill: '#ffffff', stroke: NOTE, r: 9 }); w.text(195, y - 9, label, { size: 11, fill: NOTE, anchor: 'middle', weight: 600 }) }
}

function calendar(w, x, y, width, { selected = 16 } = {}) {
  const cell = Math.floor(width / 7)
  w.text(x, y + 20, 'Joulukuu 2026', { size: 17, weight: 700 })
  w.rect(x + width - 92, y, 40, 32, { fill: w.c.surf, stroke: w.c.line, r: 10 })
  w.text(x + width - 72, y + 22, '‹', { size: 18, fill: w.c.line, anchor: 'middle' })
  w.rect(x + width - 44, y, 40, 32, { fill: w.c.surf, stroke: w.c.ink3, r: 10 })
  w.text(x + width - 24, y + 22, '›', { size: 18, anchor: 'middle' })
  ;['ma', 'ti', 'ke', 'to', 'pe', 'la', 'su'].forEach((d, i) => w.text(x + i * cell + cell / 2, y + 62, d, { size: 12, weight: 700, fill: w.c.ink3, anchor: 'middle' }))
  const days = [null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31]
  days.forEach((d, i) => {
    if (d == null) return
    const col = i % 7
    const row = Math.floor(i / 7)
    const cx = x + col * cell
    const cy = y + 76 + row * (cell - 2)
    const sunday = col === 6
    const past = d <= 14
    const disabled = sunday || past
    const sel = d === selected
    if (sel) w.rect(cx + 3, cy + 2, cell - 6, cell - 8, { fill: ACTION, stroke: 'none', r: 10 })
    else if (!disabled) w.rect(cx + 3, cy + 2, cell - 6, cell - 8, { fill: w.c.surf, stroke: w.c.line, r: 10 })
    else w.rect(cx + 3, cy + 2, cell - 6, cell - 8, { fill: w.c.alt, stroke: 'none', r: 10, op: 0.6 })
    if (d === 14) w.circle(cx + cell / 2, cy + cell / 2 - 3, cell / 2 - 8, { fill: 'none', stroke: w.c.ink2, sw: 1.5 })
    w.text(cx + cell / 2, cy + cell / 2 + 2, String(d), { size: 14, weight: sel ? 800 : 500, fill: sel ? ACTION_INK : disabled ? w.c.ink3 : w.c.ink, anchor: 'middle', deco: sunday && !past ? 'line-through' : undefined })
  })
  const bottom = y + 76 + 5 * (cell - 2) + 10
  w.text(x, bottom + 8, '○ tänään   ▢ valittavissa   ▨ ei valittavissa (su / menneet)', { size: 11, fill: w.c.ink3 })
  return bottom + 16 - y
}

function slots(w, x, y, width, cols, durationEnds, selIndex) {
  const starts = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]
  const bw = (width - (cols - 1) * 10) / cols
  w.text(x, y + 14, 'Aloitusaika', { size: 15, weight: 700 })
  starts.forEach((h, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    const bx = x + col * (bw + 10)
    const by = y + 30 + row * 50
    const sel = i === selIndex
    w.rect(bx, by, bw, 40, { fill: sel ? ACTION : w.c.surf, stroke: sel ? 'none' : w.c.ink3, r: 20 })
    w.text(bx + bw / 2, by + 25, `${h}.00–${durationEnds(h)}`, { size: 13, weight: sel ? 750 : 500, fill: sel ? ACTION_INK : w.c.ink, anchor: 'middle' })
  })
  return 30 + Math.ceil(starts.length / cols) * 50
}
const end90 = (h) => (h + 1) + '.30'
const end60 = (h) => (h + 1) + '.00'
const end30 = (h) => h + '.30'

function field(w, x, y, width, label, { value = '', optional = false, error, area = false } = {}) {
  w.text(x, y + 14, label + (optional ? ' (valinnainen)' : ''), { size: 13.5, weight: 650 })
  const h = area ? 96 : 46
  w.rect(x, y + 24, width, h, { fill: w.c.surf, stroke: error ? w.c.err : w.c.ink3, sw: error ? 2 : 1, r: 10 })
  if (value) w.text(x + 14, y + 52, value, { size: 14, fill: w.c.ink2 })
  if (error) w.text(x, y + 24 + h + 20, `⚠ ${error}`, { size: 12.5, weight: 600, fill: w.c.err })
  return 24 + h + (error ? 34 : 18)
}

/* ------------------------------------------------------------------ palvelukortit (etusivu) */
// Kolme palvelukokonaisuutta ALLEKKAIN kaikilla leveyksillä (OP-30) – ei sarakeruudukkoa millään breakpointilla.
// Koko kortti = yksi linkki. Desktop (≥ 1024 px): teksti 5/12 vasemmalla | visuaali 7/12 oikealla (TP-37).
// Mobiili (< 1024 px): sama sisältö pystysuunnassa. Kunnon boostissa Okkuva ja Hades rinnakkain kaikilla leveyksillä.

function chipsRow(w, x, y, maxW, labels, { size = 13, kind = 'soft' } = {}) {
  let cx = x
  let cy = y
  const h = size + 12
  for (const t of labels) {
    const bw = textW(t, size) + 22
    if (cx > x && cx + bw > x + maxW) { cx = x; cy += h + 8 }
    w.badge(cx, cy, t, { kind, size })
    cx += bw + 8
  }
  return cy + h
}

function phoneFrame(w, x, y, pw, ph) {
  w.rect(x, y, pw, ph, { fill: '#2a2730', stroke: '#cbbfb1', r: Math.round(pw / 7) })
  if (pw >= 80) w.text(x + pw / 2, y + ph / 2 - 8, '[poster 9:16]', { size: 11, fill: '#c3bdcd', anchor: 'middle' })
  const r = Math.max(9, Math.round(pw / 9))
  w.circle(x + pw / 2, y + ph / 2 + 10 + r, r, { fill: 'rgba(255,255,255,.92)', stroke: 'none' })
  w.push(`<path d="M${x + pw / 2 - r / 3} ${y + ph / 2 + 10 + r / 2} l${r * 0.85} ${r / 2} l-${r * 0.85} ${r / 2} z" fill="#141212"/>`)
}

function browserFrame(w, x, y, bw, bh, label, { bar = 24 } = {}) {
  w.rect(x, y, bw, bar, { fill: '#2b2832', stroke: '#5a5464', r: 8 })
  ;[0, 1, 2].forEach((i) => w.circle(x + 14 + i * 13, y + bar / 2, 3.5, { fill: '#5a5464', stroke: 'none' }))
  w.img(x, y + bar, bw, bh - bar, label, { r: 0, size: bw < 260 ? 10.5 : 12 })
}

function hadesMark(w, x, y, { s = 38, label = 'HADES DESIGN', size = 14 } = {}) {
  w.rect(x, y, s, s, { fill: '#2b2832', stroke: '#a58bff', r: Math.round(s / 4) })
  w.text(x + s / 2, y + s * 0.68, 'H', { size: Math.round(s * 0.47), weight: 700, fill: '#ece8f2', anchor: 'middle' })
  if (label) w.text(x + s + 12, y + s * 0.66, label, { size, weight: 700, fill: '#c3bdcd' })
}

function seam(w, cx, cy, r = 22) {
  w.circle(cx, cy, r, { fill: '#ffffff', stroke: '#bdb5aa' })
  w.text(cx, cy + r * 0.34, '×', { size: Math.round(r * 0.95), weight: 700, fill: '#24212a', anchor: 'middle' })
}

/* Desktop: täysleveä kortti, teksti 5/12 | visuaali 7/12 */

function okkuvaPortalRow(w, x, y, cw, ch) {
  w.as('okkuva', () => {
    w.rect(x, y, cw, ch, { fill: '#fffaf3', stroke: '#cbbfb1', r: 32 })
    w.clip(x, y, cw, ch, 32, () => {
      w.push(`<ellipse cx="${x + cw - 170}" cy="${y + 70}" rx="270" ry="150" fill="#ffa53a" opacity="0.16"/>`)
      w.push(`<ellipse cx="${x + cw - 420}" cy="${y + ch - 30}" rx="220" ry="80" fill="#f86b2c" opacity="0.08"/>`)
    })
    const tx = x + 48
    w.img(tx, y + 48, 120, 42, 'OKKUVA-logo', { size: 10, fill: '#fff3e8', r: 8 })
    w.text(tx, y + 152, 'Digimarkkinointi', { size: 54, weight: 800, font: F_OKK })
    const dy = w.para(tx, y + 196, 440, 'UGC-videot yrityksesi kanaviin ja kaupalliset yhteistyöt Danielin somekanavilla.', { size: 18, fill: '#58544f', lh: 26 })
    chipsRow(w, tx, dy + 26, 440, ['UGC-markkinointi', 'Kaupallinen yhteistyö'])
    w.text(tx, y + ch - 112, 'alkaen 200 € + alv', { size: 20, weight: 750 })
    w.btn(tx, y + ch - 92, 340, 52, 'Tutustu digimarkkinointiin →', { size: 16 })
    const mid = x + 900
    phoneFrame(w, mid - 270, y + 112, 160, 284)
    phoneFrame(w, mid - 95, y + 64, 190, 338)
    phoneFrame(w, mid + 110, y + 112, 160, 284)
    w.text(mid, y + ch - 32, '[Pystyvideoiden posterit puhelinkehyksissä – todelliset työnäytteet, oikeudet vahvistettava]', { size: 11.5, fill: '#8c877f', anchor: 'middle' })
  })
}

function hadesPortalRow(w, x, y, cw, ch) {
  w.as('hades', () => {
    w.rect(x, y, cw, ch, { fill: '#141318', stroke: '#5a5464', r: 24 })
    w.clip(x, y, cw, ch, 24, () => {
      w.push(`<ellipse cx="${x + cw - 340}" cy="${y + ch - 6}" rx="460" ry="96" fill="#ff6a2b" opacity="0.20"/>`)
      w.push(`<ellipse cx="${x + cw / 2}" cy="${y - 6}" rx="540" ry="42" fill="#a58bff" opacity="0.10"/>`)
    })
    const tx = x + 48
    hadesMark(w, tx, y + 50)
    w.text(tx, y + 152, 'Verkkosivut', { size: 54, weight: 600, font: F_HAD, italic: true })
    const dy = w.para(tx, y + 196, 440, 'Myyntiä tukevat verkkosivut, jotka päivittyvät Facebookista.', { size: 18, fill: '#c3bdcd', lh: 26 })
    chipsRow(w, tx, dy + 26, 440, ['Yksi- tai monisivuiset', 'Päivittyy Facebook-julkaisuista'])
    w.text(tx, y + ch - 112, 'alkaen 800 € + alv', { size: 20, weight: 750 })
    w.btn(tx, y + ch - 92, 340, 52, 'Tutustu verkkosivuihin →', { size: 16 })
    const vx = x + 610
    browserFrame(w, vx, y + 56, 500, 326, 'Kuvakaappaus asiakastyöstä, desktop (oikeudet G-R3)')
    w.rect(vx + 440, y + 150, 132, 252, { fill: '#0e0d12', stroke: '#5a5464', r: 20 })
    w.img(vx + 448, y + 168, 116, 216, 'Mobiili', { r: 10, size: 10 })
    w.text(x + 900, y + ch - 32, '[Kuvakaappaukset todellisesta asiakastyöstä – oikeudet vahvistettava]', { size: 11.5, fill: '#9a93a6', anchor: 'middle' })
  })
}

function boostBrandPanels(w, x, y, pw, ph, gap, { compact = false } = {}) {
  w.as('okkuva', () => {
    w.rect(x, y, pw, ph, { fill: '#fffaf3', stroke: '#cbbfb1', r: compact ? 18 : 24 })
    w.clip(x, y, pw, ph, compact ? 18 : 24, () => w.push(`<ellipse cx="${x + pw - 30}" cy="${y + 30}" rx="${compact ? 70 : 130}" ry="${compact ? 50 : 90}" fill="#ffa53a" opacity="0.16"/>`))
    if (compact) {
      w.img(x + 12, y + 14, 96, 34, 'OKKUVA-logo', { size: 9, fill: '#fff3e8', r: 6 })
      w.text(x + 12, y + 78, 'Digimarkkinointi', { size: 14, weight: 800, font: F_OKK })
      w.para(x + 12, y + 100, pw - 24, 'UGC-videot ja yhteistyöt', { size: 12, fill: '#58544f', lh: 17 })
      phoneFrame(w, x + 12, y + ph - 74, 36, 64)
      phoneFrame(w, x + 54, y + ph - 74, 36, 64)
    } else {
      w.img(x + 24, y + 28, 112, 40, 'OKKUVA-logo', { size: 10, fill: '#fff3e8', r: 8 })
      w.text(x + 24, y + 118, 'Digimarkkinointi', { size: 28, weight: 800, font: F_OKK })
      w.para(x + 24, y + 148, pw - 48, 'UGC-markkinointi · Kaupallinen yhteistyö', { size: 14, fill: '#58544f' })
      phoneFrame(w, x + 40, y + 214, 100, 178)
      phoneFrame(w, x + 152, y + 214, 100, 178)
    }
  })
  const hx = x + pw + gap
  w.as('hades', () => {
    w.rect(hx, y, pw, ph, { fill: '#141318', stroke: '#5a5464', r: compact ? 18 : 24 })
    w.clip(hx, y, pw, ph, compact ? 18 : 24, () => w.push(`<ellipse cx="${hx + pw / 2}" cy="${y + ph}" rx="${pw / 2}" ry="${compact ? 40 : 70}" fill="#ff6a2b" opacity="0.20"/>`))
    if (compact) {
      hadesMark(w, hx + 12, y + 14, { s: 30, label: 'HADES', size: 11 })
      w.text(hx + 12, y + 78, 'Verkkosivut', { size: 18, weight: 600, font: F_HAD, italic: true })
      w.para(hx + 12, y + 100, pw - 24, 'Päivittyvät Facebookista', { size: 12, fill: '#c3bdcd', lh: 17 })
      browserFrame(w, hx + 12, y + ph - 74, pw - 24, 64, 'Kuva', { bar: 12 })
    } else {
      hadesMark(w, hx + 24, y + 28, { s: 36, size: 13 })
      w.text(hx + 24, y + 118, 'Verkkosivut', { size: 30, weight: 600, font: F_HAD, italic: true })
      w.para(hx + 24, y + 148, pw - 48, 'Yksi- tai monisivuiset · päivittyvät Facebookista', { size: 14, fill: '#c3bdcd' })
      browserFrame(w, hx + 24, y + 214, pw - 48, 178, 'Kuvakaappaus')
    }
  })
  seam(w, x + pw + gap / 2, y + ph / 2, compact ? 17 : 24)
}

function boostPortalRow(w, x, y, cw, ch) {
  const c = w.c
  w.rect(x, y, cw, ch, { fill: '#fffdf9', stroke: c.line, r: 28 })
  w.clip(x, y, cw, ch, 28, () => w.push(`<ellipse cx="${x + 300}" cy="${y + 20}" rx="320" ry="90" fill="#ffa53a" opacity="0.07"/>`))
  const tx = x + 48
  w.text(tx, y + 76, 'OKKUVA × HADES DESIGN', { size: 13, weight: 700, fill: c.ink2 })
  w.text(tx, y + 150, 'Kunnon boosti', { size: 54, weight: 800, font: F_OKK })
  const dy = w.para(tx, y + 194, 440, 'Verkkosivut ja digimarkkinointi yhdessä – yksi kokonaisuus ja yksi maksuton palaveri.', { size: 18, fill: c.ink2, lh: 26 })
  w.badge(tx, dy + 24, '−20 % kaikista kertaluonteisista hinnoista', { kind: 'ok', size: 13 })
  ;['✓ Hades Designin verkkosivut', '✓ Vähintään yksi Okkuvan palvelu', '✓ Yksi 90 min maksuton palaveri'].forEach((t, i) => w.text(tx, dy + 92 + i * 28, t, { size: 16 }))
  w.btn(tx, y + ch - 92, 340, 52, 'Tutustu Kunnon boostiin →', { size: 16 })
  boostBrandPanels(w, x + 600, y + 40, 292, ch - 80, 16)
}

/* Mobiili: sama kortti pystysuunnassa */

function okkuvaPortalStack(w, x, y, cw, ch) {
  w.as('okkuva', () => {
    w.rect(x, y, cw, ch, { fill: '#fffaf3', stroke: '#cbbfb1', r: 28 })
    w.clip(x, y, cw, ch, 28, () => w.push(`<ellipse cx="${x + cw - 40}" cy="${y + 40}" rx="130" ry="86" fill="#ffa53a" opacity="0.16"/>`))
    const tx = x + 20
    const tw = cw - 40
    w.img(tx, y + 20, 104, 38, 'OKKUVA-logo', { size: 10, fill: '#fff3e8', r: 8 })
    w.text(tx, y + 104, 'Digimarkkinointi', { size: 32, weight: 800, font: F_OKK })
    const dy = w.para(tx, y + 134, tw, 'UGC-videot yrityksesi kanaviin ja kaupalliset yhteistyöt Danielin somekanavilla.', { size: 15, fill: '#58544f' })
    const cy = chipsRow(w, tx, dy + 18, tw, ['UGC-markkinointi', 'Kaupallinen yhteistyö'], { size: 11.5 })
    const pw = 96
    const gap = (tw - 3 * pw) / 2
    ;[0, 1, 2].forEach((i) => phoneFrame(w, tx + i * (pw + gap), cy + 20, pw, 170))
    w.text(tx, y + ch - 82, 'alkaen 200 € + alv', { size: 16, weight: 750 })
    w.btn(tx, y + ch - 66, tw, 48, 'Tutustu digimarkkinointiin →', { size: 15 })
  })
}

function hadesPortalStack(w, x, y, cw, ch) {
  w.as('hades', () => {
    w.rect(x, y, cw, ch, { fill: '#141318', stroke: '#5a5464', r: 24 })
    w.clip(x, y, cw, ch, 24, () => w.push(`<ellipse cx="${x + cw / 2}" cy="${y + ch - 20}" rx="${cw / 2}" ry="70" fill="#ff6a2b" opacity="0.18"/>`))
    const tx = x + 20
    const tw = cw - 40
    hadesMark(w, tx, y + 22, { s: 36, size: 13 })
    w.text(tx, y + 104, 'Verkkosivut', { size: 32, weight: 600, font: F_HAD, italic: true })
    const dy = w.para(tx, y + 134, tw, 'Myyntiä tukevat verkkosivut, jotka päivittyvät Facebookista.', { size: 15, fill: '#c3bdcd' })
    const cy = chipsRow(w, tx, dy + 18, tw, ['Yksi- tai monisivuiset', 'Päivittyy Facebook-julkaisuista'], { size: 11.5 })
    browserFrame(w, tx, cy + 18, tw, 150, 'Kuvakaappaus asiakastyöstä', { bar: 18 })
    w.text(tx, y + ch - 82, 'alkaen 800 € + alv', { size: 16, weight: 750 })
    w.btn(tx, y + ch - 66, tw, 48, 'Tutustu verkkosivuihin →', { size: 15 })
  })
}

function boostPortalStack(w, x, y, cw, ch) {
  const c = w.c
  w.rect(x, y, cw, ch, { fill: '#fffdf9', stroke: c.line, r: 28 })
  const tx = x + 20
  const tw = cw - 40
  w.text(tx, y + 40, 'OKKUVA × HADES DESIGN', { size: 12, weight: 700, fill: c.ink2 })
  w.text(tx, y + 84, 'Kunnon boosti', { size: 32, weight: 800, font: F_OKK })
  const dy = w.para(tx, y + 114, tw, 'Verkkosivut ja digimarkkinointi yhdessä – yksi kokonaisuus ja yksi maksuton palaveri.', { size: 15, fill: c.ink2 })
  const py = dy + 22
  boostBrandPanels(w, tx, py, (tw - 10) / 2, 210, 10, { compact: true })
  w.badge(tx, py + 230, '−20 % kaikista kertaluonteisista hinnoista', { kind: 'ok', size: 11.5 })
  ;['✓ Hades Designin verkkosivut', '✓ Vähintään yksi Okkuvan palvelu', '✓ Yksi 90 min maksuton palaveri'].forEach((t, i) => w.text(tx, py + 286 + i * 26, t, { size: 14 }))
  w.btn(tx, y + ch - 66, tw, 48, 'Tutustu Kunnon boostiin →', { size: 15 })
}

/* Kunnon boosti -palvelusivun jaettu brändiyläosa (02c) */

function splitHeader(w, x, y, cw, h) {
  w.as('okkuva', () => { w.rect(x, y, cw / 2, h, { fill: '#fffaf3', stroke: '#cbbfb1', r: 18 }); w.img(x + 18, y + h / 2 - 20, cw / 2 - 54, 40, 'OKKUVA-logo', { size: 10, fill: '#fff3e8', r: 8 }) })
  w.as('hades', () => {
    w.rect(x + cw / 2, y, cw / 2, h, { fill: '#141318', stroke: '#5a5464', r: 18 })
    w.rect(x + cw / 2 + 36, y + h / 2 - 18, 36, 36, { fill: '#2b2832', stroke: '#a58bff', r: 9 })
    w.text(x + cw / 2 + 54, y + h / 2 + 7, 'H', { size: 18, weight: 700, fill: '#ece8f2', anchor: 'middle' })
    w.text(x + cw / 2 + 82, y + h / 2 + 6, 'HADES DESIGN', { size: 12, weight: 700, fill: '#c3bdcd' })
  })
  w.circle(x + cw / 2, y + h / 2, 20, { fill: '#ffffff', stroke: '#bdb5aa' })
  w.text(x + cw / 2, y + h / 2 + 7, '×', { size: 20, weight: 700, anchor: 'middle' })
}

/* ------------------------------------------------------------------ 01 etusivu */

function homeDesktop() {
  const w = new W({
    file: '01-etusivu-desktop', title: '01 Etusivu – vaihe 1', device: 'Desktop 1440 px', width: 1440, height: 3150, theme: 'duo',
    notes: [
      [1, 'Yhteismerkki vasemmassa yläkulmassa. Ei header-navigaatiota, ei linkkejä (R-P1.4).'],
      [2, 'Yksi H1 ja yksi selittävä rivi – ei hero-osiota, ei yritys- tai henkilöesittelyä.'],
      [3, 'Nelivaiheinen ohjeviiva kertoo prosessin ilman käyttöohjeita (TP-33). Ei interaktiivinen.'],
      [4, 'Kolme palvelukokonaisuutta ALLEKKAIN tässä järjestyksessä: 1 Okkuva – Digimarkkinointi → 2 Hades Design – Verkkosivut → 3 Okkuva × Hades Design – Kunnon boosti. Allekkain kaikilla leveyksillä, myös suurilla näytöillä: pääpalvelukorteille ei kolmen sarakkeen ruudukkoa millään breakpointilla (OP-30). Jokainen kortti käyttää sisältöalueen koko leveyden (max 1 240 px).'],
      [5, 'Koko kortti on yksi suuri linkki vaiheeseen 2 (<a>). "Tutustu …" on kortin sisäinen toimintavihje, ei erillinen painike; hover ja fokusrengas koskevat koko korttia.'],
      [6, 'Desktopilla (≥ 1024 px) kortin sisältö on jaettu vaakasuunnassa: teksti 5/12 vasemmalla (merkki, otsikko, kuvaus, hinta, toimintavihje) ja visuaalinen materiaali 7/12 oikealla – sama järjestys kaikissa korteissa (TP-37).'],
      [7, 'Okkuva vaalealla kermapinnalla (Bricolage, linssiheijastus, pystyvideot); Hades Design tummalla obsidiaanipinnalla (Fraunces-kursiivi, ember-hehku, selainkehys). "alkaen"-hinta + alv.'],
      [8, 'Kunnon boosti: jaettu paperipinta; kortin sisällä Okkuva (kerma) ja Hades Design (obsidiaani) rinnakkain "×"-saumalla. Okkuva-logo aina vaalealla pinnalla.'],
      [9, 'Vasta palvelukokonaisuuksien jälkeen referenssit ja työnäytteet kategorioittain. Tyhjät kategoriat (katkoviiva) piilotetaan automaattisesti – julkaisussa näkyvät vain ne, joissa on julkaistuja, oikeuksiltaan vahvistettuja referenssejä.'],
      [10, 'Videokortit: vain poster ladataan; ≤ 5 s äänetön esikatselu näkyvissä/hoverissa (ei Save-Datalla, ei reduced motionilla); täysi video vasta painalluksesta. Merkintä aina: "Asiakastyö · …" tai "Danielin oma video".'],
      [11, 'Verkkosivureferenssit: kuvakaappaukset, asiakas, "Asiakastyö", linkki sivustolle.'],
      [12, 'Minimalistinen footer: yritystiedot, tietosuojaseloste, muu yhteydenotto (räätälöity videotuotanto, sponsorointi). Etusivulla ei muita sisältöosioita.'],
    ],
  })
  const c = w.c
  lockup(w, 100, 30)
  w.note(78, 48, 1)
  w.text(100, 158, 'Mitä yrityksesi tarvitsee seuraavaksi?', { size: 54, weight: 800 })
  w.note(78, 140, 2)
  w.text(100, 202, 'Valitse palvelu, kokoa paketti ja näe hinta heti. Palaveri on maksuton ja sitoumukseton.', { size: 20, fill: c.ink2 })
  let sx = 100
  ;['1 Valitse palvelu', '2 Tutustu', '3 Kokoa paketti', '4 Varaa maksuton palaveri'].forEach((t, i) => {
    sx += w.badge(sx, 226, t, { kind: 'soft', size: 13 }) + 8
    if (i < 3) { w.text(sx + 4, 244, '→', { size: 14, fill: c.ink3 }); sx += 30 }
  })
  w.note(78, 242, 3)
  const y1 = 290
  const y2 = y1 + 480 + 32
  const y3 = y2 + 480 + 32
  okkuvaPortalRow(w, 100, y1, 1240, 480)
  hadesPortalRow(w, 100, y2, 1240, 480)
  boostPortalRow(w, 100, y3, 1240, 520)
  ;[[y1, '1'], [y2, '2'], [y3, '3']].forEach(([yy, n]) => w.badge(1290, yy + 24, n, { kind: 'dashed', size: 12 }))
  w.note(78, y1 + 24, 4)
  w.note(78, y1 + 414, 5)
  w.note(672, y1 + 40, 6)
  w.note(78, y2 + 24, 7)
  w.note(78, y3 + 24, 8)
  const r0 = y3 + 520 + 76
  w.text(100, r0, 'Referenssit ja työnäytteet', { size: 34, weight: 750 })
  w.note(78, r0 - 13, 9)
  let bx = 100
  for (const [t, k] of [['Kaikki', 'solid'], ['Videotyönäytteet', 'outline'], ['Verkkosivut', 'outline'], ['Kaupallinen yhteistyö – piilossa', 'dashed'], ['UGC-markkinointi – piilossa', 'dashed'], ['Kunnon boosti – piilossa', 'dashed']]) bx += w.badge(bx, r0 + 21, t, { kind: k, size: 13 }) + 10
  w.text(100, r0 + 105, 'Videotyönäytteet · Okkuva', { size: 22, weight: 700 })
  const vids = [['Joensuun Pulla Puoti', 'Danielin oma video'], ['Turtiaisen kioski', 'Asiakastyö · VisitKarelia'], ['Taiteilijakoti Paateri', 'Asiakastyö · VisitKarelia'], ['Joensuun Herkkupaja', 'Danielin oma video'], ['Kekrijuhla', 'Asiakastyö · Kontiolahden kunta']]
  vids.forEach(([t, g], i) => videoCard(w, 100 + i * 255, r0 + 125, 220, t, g))
  w.note(78, r0 + 125, 10)
  w.text(100, r0 + 635, 'Verkkosivut · Hades Design', { size: 22, weight: 700 })
  siteCard(w, 100, r0 + 655, 610, 380, 'Pielisen Lumo', 'Pielisen Lumo Kulttuuriseura ry · matkailu ja kulttuuri')
  siteCard(w, 730, r0 + 655, 610, 380, 'Kuljetus Jumppanen', 'Kuljetus Jumppanen Oy · tavarankuljetus')
  w.note(78, r0 + 665, 11)
  footer(w, r0 + 1095)
  w.note(78, r0 + 1125, 12)
  return w.save()
}

function homeMobile() {
  const w = new W({
    file: '01-etusivu-mobiili', title: '01 Etusivu – vaihe 1', device: 'Mobiili 390 px', width: 390, height: 3140, theme: 'duo', mobile: true,
    notes: [
      [1, 'Yhteismerkki, ei valikkoa eikä hampurilaista.'],
      [2, 'H1 + yksi rivi; ohjeviiva tiiviinä.'],
      [3, 'Palvelukokonaisuudet allekkain samassa järjestyksessä (1 Okkuva → 2 Hades Design → 3 Kunnon boosti), täysleveinä. Kortin sisältö pystysuunnassa: merkki → otsikko → kuvaus → visuaali → hinta → toimintavihje. Koko kortti on yksi kosketusalue.'],
      [4, 'Okkuva vaalealla kermapinnalla, Hades Design tummalla obsidiaanipinnalla – brändi-ilmeet säilyvät myös mobiilissa.'],
      [5, 'Kunnon boosti: Okkuva ja Hades Design rinnakkain kortin sisällä (kaksi puolikasta, "×"-sauma) myös mobiilissa.'],
      [6, 'Referenssiryhmät vasta korttien jälkeen, vaakavieritettävinä riveinä (näkyvä vihje, näppäimistöllä Tab-järjestys); kategoriachipit vierittyvät.'],
      [7, 'Esikatselu käynnistyy vain keskimmäiselle näkyvälle kortille, ei mobiilidatan säästötilassa.'],
      [8, 'Footer pinottuna; kaikki linkit ≥ 44 px kosketusalueella.'],
    ],
  })
  const c = w.c
  lockup(w, 16, 20, { small: true })
  w.note(372, 36, 1)
  const hy = w.para(16, 100, 358, 'Mitä yrityksesi tarvitsee seuraavaksi?', { size: 28, weight: 800, lh: 34 })
  const sy2 = w.para(16, hy + 30, 350, 'Valitse palvelu, kokoa paketti ja näe hinta heti. Palaveri on maksuton.', { size: 15, fill: c.ink2 })
  w.text(16, sy2 + 30, '1 Valitse · 2 Tutustu · 3 Kokoa · 4 Varaa', { size: 13, weight: 600, fill: c.ink2 })
  w.note(372, 120, 2)
  const y1 = 256
  const y2 = y1 + 520 + 20
  const y3 = y2 + 530 + 20
  okkuvaPortalStack(w, 16, y1, 358, 520)
  hadesPortalStack(w, 16, y2, 358, 530)
  boostPortalStack(w, 16, y3, 358, 620)
  w.note(372, y1 + 14, 3)
  w.note(372, y2 + 14, 4)
  w.note(372, y3 + 14, 5)
  const r0 = y3 + 620 + 56
  w.text(16, r0, 'Referenssit ja työnäytteet', { size: 24, weight: 750 })
  let bx = 16
  for (const [t, k] of [['Kaikki', 'solid'], ['Videotyönäytteet', 'outline'], ['Verkkosivut', 'outline']]) bx += w.badge(bx, r0 + 18, t, { kind: k, size: 12 }) + 8
  w.note(372, r0 - 4, 6)
  w.text(16, r0 + 88, 'Videotyönäytteet · Okkuva', { size: 17, weight: 700 })
  ;[['Pulla Puoti', 'Danielin oma video'], ['Turtiaisen kioski', 'Asiakastyö · VisitKarelia'], ['Paateri', 'Asiakastyö']].forEach(([t, g], i) => videoCard(w, 16 + i * 166, r0 + 108, 150, t, g, { small: true }))
  w.text(195, r0 + 428, '← vieritä →', { size: 12, fill: c.ink3, anchor: 'middle' })
  w.note(372, r0 + 208, 7)
  w.text(16, r0 + 478, 'Verkkosivut · Hades Design', { size: 17, weight: 700 })
  siteCard(w, 16, r0 + 498, 330, 330, 'Pielisen Lumo', 'Kulttuuriseura · matkailu')
  w.rect(352, r0 + 498, 40, 330, { fill: c.surf, stroke: c.line, r: 16 })
  w.text(195, r0 + 858, '● ○', { size: 14, fill: c.ink3, anchor: 'middle' })
  footer(w, r0 + 908, 390, { mobile: true })
  w.note(372, r0 + 938, 8)
  return w.save()
}

/* ------------------------------------------------------------------ 02 palvelusivut */

function topArea(w, pathLabel, back, { mobile = false, step = 2 } = {}) {
  if (mobile) {
    lockup(w, 16, 16, { small: true })
    progressCompact(w, 16, 64, step, step === 2 ? 'Tutustu' : step === 3 ? 'Kokoa paketti' : 'Varaa palaveri')
    w.text(16, 112, `← ${back}`, { size: 14, weight: 600, fill: w.c.acc })
    return 130
  }
  lockup(w, 100, 26)
  progress(w, 100, 86, 1240, step, pathLabel)
  w.text(100, 178, `← ${back}`, { size: 15, weight: 600, fill: w.c.acc })
  return 200
}

function serviceBlock(w, x, y, bw, { title, font, what, who, benefits, gets, price, cta, ital = false }) {
  w.rect(x, y, bw, 650, { r: 24 })
  w.text(x + 28, y + 52, title, { size: 30, weight: font === F_HAD ? 600 : 800, font, italic: ital })
  let yy = w.para(x + 28, y + 90, bw - 56, what, { size: 15, fill: w.c.ink2 })
  for (const [h, list] of [['Kenelle', who], ['Hyödyt', benefits], ['Mitä saat', gets]]) {
    yy += 38
    w.text(x + 28, yy, h.toUpperCase(), { size: 12, weight: 700, fill: w.c.ink3 })
    for (const item of list) { yy += 24; w.text(x + 28, yy, `• ${item}`, { size: 14 }) }
  }
  w.rect(x + 28, y + 520, bw - 56, 52, { fill: w.c.alt, stroke: 'none', r: 12 })
  w.text(x + 44, y + 552, price, { size: 15, weight: 700 })
  w.btn(x + 28, y + 586, bw - 56, 46, cta, { kind: 'secondary' })
}

function okkuvaIntroDesktop() {
  const w = new W({
    file: '02a-okkuva-palvelut-desktop', title: '02a Okkuva – Digimarkkinointi (vaihe 2)', device: 'Desktop 1440 px', width: 1440, height: 3230, theme: 'okkuva',
    notes: [
      [1, 'Etenemispalkki: vaihe 1 valmis (polku + "vaihda"), vaihe 2 nykyinen. Valmiit vaiheet ovat linkkejä. Yhteismerkki = linkki etusivulle.'],
      [2, 'Johdanto: H1 Bricolage-fontilla, ensisijainen toiminto "Kokoa paketti". Daniel näkyy palveluiden toteuttajana – kuva vain, jos oikeudet vahvistettu (G-A2).'],
      [3, 'Kaksi palvelua rinnakkain: mitä, kenelle, hyödyt, mitä saat, hinta. Painikkeet avaavat konfiguraattorin oikeaan osioon (?avaa=…) valitsematta mitään.'],
      [4, 'Vertailutaulukko UGC vs. kaupallinen yhteistyö.'],
      [5, 'Kaupallisen yhteistyön hinnoittelu: aloitusmaksu + tasotaulukko + esimerkkilaskuri (ei muuta valintoja, numerokenttä vetämisen vaihtoehtona).'],
      [6, 'Työnäytteet rehellisin merkinnöin – ei UGC- tai yhteistyöasiakasreferensseinä (OP-28).'],
      [7, 'Ristiinmyynti Kunnon boostiin jaetulla brändipinnalla.'],
      [8, 'Ensisijainen toiminto toistuu sivun lopussa.'],
    ],
  })
  const c = w.c
  topArea(w, 'Digimarkkinointi', 'Kaikki palvelut')
  w.note(78, 104, 1)
  w.text(100, 240, 'OKKUVA · DIGIMARKKINOINTI', { size: 13, weight: 700, fill: c.ink2 })
  w.text(100, 304, 'Videoita, jotka tuovat', { size: 54, weight: 800, font: F_OKK })
  w.text(100, 364, 'yrityksesi esiin.', { size: 54, weight: 800, font: F_OKK, fill: c.acc })
  w.para(100, 412, 640, '[Luonnos] UGC-videot yrityksesi omiin kanaviin tai kaupallinen yhteistyö, joka julkaistaan Danielin Instagramissa, Facebookissa ja TikTokissa. Daniel ideoi, kuvaa ja editoi.', { size: 18, fill: c.ink2 })
  w.btn(100, 500, 330, 54, 'Kokoa digimarkkinointipaketti →')
  w.btn(450, 500, 260, 54, 'Miten hinta muodostuu ↓', { kind: 'text' })
  w.img(820, 220, 520, 360, 'KUVA: Daniel työssä tai muotokuva – vain jos oikeudet vahvistettu (G-A2)', { r: 28 })
  w.note(78, 290, 2)
  serviceBlock(w, 100, 640, 610, { title: 'UGC-markkinointi', font: F_OKK, what: 'Lyhyet, aidon näköiset mainosvideot yrityksesi omiin somekanaviin ja mainontaan. Oletuksena yrityksesi edustaja esiintyy videolla.', who: ['Yritykset, jotka mainostavat somessa', 'Tuote- ja palveluesittelyt', '[Luonnos – sisältö G-C2]'], benefits: ['Somekanavalle luontainen formaatti', 'Pakettihinta, isommassa paketissa edullisempi', 'Mainosoikeudet saatavilla'], gets: ['1, 3 tai 5 valmista videota', 'Lisänä Daniel esiintyjänä', 'Lisänä mainosoikeudet 6 kk'], price: '1 video 200 € · 3 videota 550 € · 5 videota 800 € + alv', cta: 'Valitse UGC-videot →' })
  serviceBlock(w, 730, 640, 610, { title: 'Kaupallinen yhteistyö', font: F_OKK, what: 'Daniel tekee yrityksestäsi videon, joka julkaistaan hänen Instagram-, Facebook- ja TikTok-tileillään. Valitse yrityshaastattelu, kohde-esittely tai molemmat.', who: ['Yritykset, jotka haluavat uutta yleisöä', 'Matkailu, kunnat, paikalliset yritykset', '[Luonnos – sisältö G-C3]'], benefits: ['Tarinallinen video, ei pelkkä mainospaikka', 'Avoimesti merkitty yhteistyö', 'Rinnakkaisjulkaisu omalle tilille'], gets: ['Video Danielin kanavilla', '7 päivän IG + FB -tilastot kuvakaappauksina', 'Lisänä oikeudet 6 kk'], price: 'Aloitusmaksu 250 € / video + mahdollinen lisälaskutus', cta: 'Valitse kaupallinen yhteistyö →' })
  w.note(78, 660, 3)
  const ty = 1340
  w.text(100, ty, 'UGC vai kaupallinen yhteistyö?', { size: 30, weight: 800, font: F_OKK })
  const rows = [['', 'UGC-markkinointi', 'Kaupallinen yhteistyö'], ['Missä julkaistaan', 'Yrityksesi omat kanavat ja mainokset', 'Danielin Instagram, Facebook ja TikTok'], ['Kuka esiintyy', 'Yrityksesi edustaja (lisänä Daniel)', 'Daniel ja yrityksesi'], ['Hinnoittelu', 'Kiinteä pakettihinta', '250 € / video + 0–300 € näyttöjen mukaan'], ['Oikeudet', 'Mainosoikeudet 6 kk +100 € / video', 'Rinnakkaisjulkaisu- ja mainosoikeudet 6 kk +100 € / video']]
  rows.forEach((r, i) => {
    const yy = ty + 30 + i * 48
    w.rect(100, yy, 1240, 48, { fill: i === 0 ? c.alt : c.surf, stroke: c.line })
    r.forEach((cell, j) => w.text([120, 380, 860][j], yy + 30, cell, { size: 14, weight: i === 0 || j === 0 ? 700 : 400 }))
  })
  w.note(78, ty + 50, 4)
  const py = 1680
  w.text(100, py, 'Näin kaupallisen yhteistyön hinta muodostuu', { size: 30, weight: 800, font: F_OKK })
  w.para(100, py + 34, 600, 'Jokaisesta videosta aloitusmaksu 250 € + alv. Lisälaskutus määräytyy Instagramin ja Facebookin orgaanisista näyttökerroista 7 päivän jälkeen. TikTok ei vaikuta hintaan.', { size: 15, fill: c.ink2 })
  ;[['Näyttökerrat (IG + FB, 7 pv)', 'Lisälaskutus / video'], ['Alle 20 000', '0 €'], ['20 000–49 999', '100 €'], ['50 000–69 999', '200 €'], ['Vähintään 70 000', '300 €']].forEach((r, i) => {
    const yy = py + 100 + i * 44
    w.rect(100, yy, 600, 44, { fill: i === 0 ? c.alt : i === 2 ? c.sel : c.surf, stroke: c.line })
    w.text(120, yy + 28, r[0], { size: 14, weight: i === 0 ? 700 : 400 })
    w.text(680, yy + 28, r[1], { size: 14, weight: 700, anchor: 'end' })
  })
  w.rect(740, py + 20, 600, 320, { r: 24 })
  w.text(764, py + 58, 'Esimerkkilaskuri – ei ennuste', { size: 18, weight: 750 })
  w.text(764, py + 82, 'Ei muuta valintojasi eikä hintaa.', { size: 13, fill: c.ink2 })
  field(w, 764, py + 96, 250, 'Esimerkkinäyttökerrat', { value: '35 000' })
  w.line(764, py + 200, 1316, py + 200, { stroke: c.line, sw: 4 })
  w.line(764, py + 200, 954, py + 200, { stroke: c.acc, sw: 4 })
  w.circle(954, py + 200, 10, { fill: c.acc, stroke: '#fff', sw: 2 })
  let cx = 764
  for (const v of ['10 000', '30 000', '60 000', '80 000']) cx += w.badge(cx, py + 222, v, { kind: 'soft', size: 12 }) + 8
  w.rect(764, py + 262, 552, 58, { fill: c.sel, stroke: 'none', r: 14 })
  w.text(784, py + 297, 'Lisälaskutus tältä videolta olisi 100 € + alv', { size: 15, weight: 700 })
  w.note(78, py + 60, 5)
  const vy = 2060
  w.text(100, vy, 'Työnäytteet', { size: 30, weight: 800, font: F_OKK })
  w.text(100, vy + 30, 'Danielin kanavilla julkaistuja ja asiakkaille tehtyjä videoita. Merkintä kertoo, kumpi on kyseessä.', { size: 15, fill: c.ink2 })
  ;[['Pulla Puoti', 'Danielin oma video'], ['Turtiaisen kioski', 'Asiakastyö · VisitKarelia'], ['Paateri – kohde-esittely', 'Asiakastyö · VisitKarelia'], ['Herkkupaja', 'Danielin oma video'], ['Kekrijuhla', 'Asiakastyö · Kontiolahti']].forEach(([t, g], i) => videoCard(w, 100 + i * 255, vy + 56, 220, t, g))
  w.note(78, vy + 60, 6)
  const sy = 2610
  w.text(100, sy, 'Näin yhteistyö etenee', { size: 26, weight: 800, font: F_OKK })
  ;['1 Maksuton palaveri', '2 Ideointi ja suunnitelma', '3 Kuvaus ja editointi', '4 Julkaisu / toimitus'].forEach((t, i) => { w.rect(100 + i * 315, sy + 24, 295, 70, { r: 16 }); w.text(120 + i * 315, sy + 66, t, { size: 15, weight: 650 }) })
  const xy = 2740
  w.rect(100, xy, 1240, 150, { fill: '#ffffff', stroke: c.line, r: 24 })
  w.rect(100, xy, 300, 150, { fill: '#141318', stroke: 'none', r: 24 })
  w.text(250, xy + 84, 'H × OKKUVA', { size: 16, weight: 700, fill: '#ece8f2', anchor: 'middle' })
  w.text(430, xy + 56, 'Tarvitsetko myös verkkosivut?', { size: 22, weight: 750 })
  w.text(430, xy + 86, 'Kunnon boostina saat −20 % kaikista kertaluonteisista hinnoista. Valintasi säilyvät.', { size: 15, fill: c.ink2 })
  w.btn(1060, xy + 52, 250, 46, 'Tutustu Kunnon boostiin', { kind: 'secondary' })
  w.note(78, xy + 20, 7)
  w.btn(520, 2950, 400, 58, 'Kokoa digimarkkinointipaketti →', { size: 17 })
  w.note(498, 2978, 8)
  footer(w, 3060)
  return w.save()
}

function okkuvaIntroMobile() {
  const w = new W({
    file: '02a-okkuva-palvelut-mobiili', title: '02a Okkuva – Digimarkkinointi (vaihe 2)', device: 'Mobiili 390 px', width: 390, height: 3170, theme: 'okkuva', mobile: true,
    notes: [
      [1, 'Tiivis etenemispalkki "Vaihe 2/4" + paluulinkki.'],
      [2, 'Palvelut allekkain; "Lue lisää" avaa kenelle/hyödyt/mitä saat -listat (aina luettavissa ilman JS:ää prerenderöitynä).'],
      [3, 'Vertailu kortteina taulukon sijaan.'],
      [4, 'Hinnoittelu ja esimerkkilaskuri: numerokenttä + pikavalinnat (ei pelkkää vetämistä).'],
      [5, 'Kiinteä alapalkki "Kokoa paketti" ilmestyy, kun johdannon painike on vieritetty pois näkyvistä; sisältöön varataan tila palkin alle.'],
      [6, 'Työnäytteet vaakarivinä, ristiinmyynti ja footer.'],
    ],
  })
  const c = w.c
  topArea(w, '', 'Kaikki palvelut', { mobile: true })
  w.note(372, 70, 1)
  w.text(16, 160, 'OKKUVA · DIGIMARKKINOINTI', { size: 12, weight: 700, fill: c.ink2 })
  const h1y = w.para(16, 196, 358, 'Videoita, jotka tuovat yrityksesi esiin.', { size: 30, weight: 800, font: F_OKK, lh: 36 })
  const ly = w.para(16, h1y + 34, 350, '[Luonnos] UGC-videot omiin kanaviisi tai kaupallinen yhteistyö Danielin somekanavilla.', { size: 15, fill: c.ink2 })
  w.btn(16, ly + 22, 358, 50, 'Kokoa digimarkkinointipaketti →')
  let y = ly + 100
  for (const [t, p, l] of [['UGC-markkinointi', '1 / 3 / 5 videota: 200 / 550 / 800 € + alv', 'Valitse UGC-videot →'], ['Kaupallinen yhteistyö', '250 € / video + 0–300 € näyttöjen mukaan', 'Valitse kaupallinen yhteistyö →']]) {
    w.rect(16, y, 358, 300, { r: 22 })
    w.text(36, y + 44, t, { size: 24, weight: 800, font: F_OKK })
    w.para(36, y + 76, 318, '[Luonnos] Mitä se on – kaksi lausetta palvelusta ja siitä, kenelle se sopii.', { size: 14, fill: c.ink2 })
    w.text(36, y + 150, 'Lue lisää: kenelle · hyödyt · mitä saat ▾', { size: 13, weight: 600, fill: c.acc })
    w.rect(36, y + 172, 318, 50, { fill: c.alt, stroke: 'none', r: 12 })
    w.text(48, y + 202, p, { size: 13, weight: 700 })
    w.btn(36, y + 236, 318, 44, l, { kind: 'secondary', size: 14 })
    y += 320
  }
  w.note(372, 450, 2)
  w.text(16, y + 30, 'UGC vai kaupallinen yhteistyö?', { size: 22, weight: 800, font: F_OKK })
  y += 50
  for (const [t, a, b] of [['Missä julkaistaan', 'Omat kanavasi', 'Danielin IG, FB, TikTok'], ['Hinnoittelu', 'Pakettihinta', '250 € + 0–300 € / video']]) {
    w.rect(16, y, 358, 96, { r: 16 })
    w.text(32, y + 28, t, { size: 13, weight: 700, fill: c.ink3 })
    w.text(32, y + 54, `UGC: ${a}`, { size: 14 })
    w.text(32, y + 78, `Yhteistyö: ${b}`, { size: 14 })
    y += 108
  }
  w.note(372, y - 200, 3)
  w.text(16, y + 30, 'Näin yhteistyön hinta muodostuu', { size: 20, weight: 800, font: F_OKK })
  y += 46
  ;[['Alle 20 000', '0 €'], ['20 000–49 999', '100 €'], ['50 000–69 999', '200 €'], ['≥ 70 000', '300 €']].forEach((r, i) => { w.rect(16, y + i * 40, 358, 40, { fill: c.surf, stroke: c.line }); w.text(32, y + i * 40 + 26, r[0], { size: 14 }); w.text(358, y + i * 40 + 26, r[1], { size: 14, weight: 700, anchor: 'end' }) })
  y += 180
  w.rect(16, y, 358, 220, { r: 20 })
  w.text(32, y + 32, 'Esimerkkilaskuri – ei ennuste', { size: 16, weight: 750 })
  field(w, 32, y + 46, 200, 'Näyttökerrat', { value: '35 000' })
  let bx = 32
  for (const v of ['10 000', '30 000', '60 000']) bx += w.badge(bx, y + 136, v, { kind: 'soft', size: 11 }) + 6
  w.text(32, y + 196, 'Lisälaskutus: 100 € + alv / video', { size: 15, weight: 700 })
  w.note(372, y + 20, 4)
  y += 250
  const barAt = () => {
    w.rect(0, 772, 390, 72, { fill: c.surf, stroke: NOTE, dash: '6 4' })
    w.btn(16, 786, 358, 44, 'Kokoa paketti →', { size: 15 })
    w.rect(70, 750, 250, 18, { fill: '#ffffff', stroke: NOTE, r: 9 })
    w.text(195, 763, 'kiinteä alapalkki (näkymän alareuna)', { size: 11, weight: 600, fill: NOTE, anchor: 'middle' })
    w.note(20, 772, 5)
  }
  w.text(16, y + 20, 'Työnäytteet', { size: 22, weight: 800, font: F_OKK })
  ;[['Pulla Puoti', 'Danielin oma video'], ['Turtiaisen kioski', 'Asiakastyö'], ['Paateri', 'Asiakastyö']].forEach(([t, g], i) => videoCard(w, 16 + i * 166, y + 40, 150, t, g, { small: true }))
  w.note(372, y + 20, 6)
  y += 380
  w.rect(16, y, 358, 190, { r: 22, fill: '#ffffff' })
  w.text(36, y + 42, 'Tarvitsetko myös verkkosivut?', { size: 18, weight: 750 })
  w.para(36, y + 70, 318, 'Kunnon boostina −20 % kaikista kertaluonteisista hinnoista. Valintasi säilyvät.', { size: 14, fill: c.ink2 })
  w.btn(36, y + 128, 318, 42, 'Tutustu Kunnon boostiin', { kind: 'secondary', size: 14 })
  footer(w, y + 220, 390, { mobile: true })
  w.height = y + 400
  barAt()
  return w.save()
}

/* ------------------------------------------------------------------ TALOS-havainnollistus (Hades-sivu, OP-31) */
// Kolme vaihetta: julkaisu Facebookissa → älykäs automaatio tunnistaa muuttuneet tiedot → aukioloaikaosio päivittyy.
// Esimerkkiaineisto on keksitty ja merkitty esimerkiksi (ei asiakastapaus). Faktapohja: TALOS-dokumentaatio @ ab00626
// (ARCHITECTURE §1, §4, §5a, §5b; palvelusopimuksen liite 1.1–1.3, §4). Ei upotusvertailua.

const TALOS_POST = 'Palvelemme jatkossa pidempään! Uudet aukioloajat: ma–pe 9–18 ja la 10–16. Sunnuntaisin olemme kiinni.'
const TALOS_HOURS = [['ma–pe', '10–17', '9–18', true], ['la', '10–14', '10–16', true], ['su', 'suljettu', 'suljettu', false]]
const TALOS_CONTENT = ['Aukioloajat', 'Tapahtumat', 'Palvelut', 'Hinnastot', 'Ajankohtaiset tiedot', 'Kausittaiset sisällöt', 'Yhteystiedot', 'Muut sovitut osiot']
const TALOS_BENEFITS = ['Samoja tietoja ei tarvitse päivittää kahteen paikkaan', 'Sisällönhallintajärjestelmää ei tarvitse opetella', 'Verkkosivujen ylläpito helpottuu', 'Asiakkaasi löytävät ajantasaiset tiedot', 'Voit keskittyä omaan liiketoimintaasi']
const TALOS_LEAD = 'Automaatio ei pelkästään näytä julkaisujasi tai päivitä uutisosiota. Se tunnistaa julkaisusta olennaiset tiedot ja päivittää ne verkkosivustosi oikeisiin sisältöosioihin – esimerkiksi aukioloaikoihin, tapahtumiin ja hinnastoon.'
const TALOS_SCOPE = 'Automaattisesti päivittyvät osiot sovitaan sivustoa suunniteltaessa. Automaatio päivittää tietoja – ulkoasu, sivujen rakenne ja markkinointitekstit pysyvät ennallaan.'
const TALOS_CARE = 'Sisältyy valinnaiseen ylläpitopalveluun: 30\u00a0€/kk\u00a0+\u00a0alv, verkkokaupan kanssa 70\u00a0€/kk\u00a0+\u00a0alv.' // \u00a0 = sitova välilyönti (ei rivitystä hinnan sisällä)

function stepHead(w, x, y, n, title, width, { size = 17 } = {}) {
  w.circle(x + 15, y - 5, 15, { fill: w.c.acc, stroke: 'none' })
  w.text(x + 15, y + 0.5, String(n), { size: 14, weight: 800, fill: '#141212', anchor: 'middle' })
  return w.para(x + 40, y, width - 40, title, { size, weight: 700, lh: Math.round(size * 1.3) })
}

function fbPost(w, x, y, pw, ph, { compact = false } = {}) {
  w.as('duo', () => {
    w.rect(x, y, pw, ph, { fill: '#f4f2f7', stroke: '#d6d1de', r: 14 })
    w.circle(x + 26, y + 28, 14, { fill: '#d6d1de', stroke: 'none' })
    w.text(x + 48, y + 25, 'Yrityksesi', { size: 14, weight: 700, fill: '#1d1b22' })
    w.text(x + 48, y + 42, 'Facebook-julkaisu · 2 t', { size: 11.5, fill: '#5b5661' })
    w.para(x + 16, y + (compact ? 68 : 74), pw - 32, TALOS_POST, { size: compact ? 13.5 : 15, fill: '#1d1b22', lh: compact ? 20 : 22 })
  })
}

function factsCard(w, x, y, fw, { compact = false } = {}) {
  w.rect(x, y, fw, compact ? 150 : 170, { fill: w.c.alt, stroke: 'none', r: 14 })
  w.badge(x + 14, y + 14, 'Kohde: Aukioloajat-osio', { kind: 'outline', size: 11.5 })
  TALOS_HOURS.forEach(([day, , now, changed], i) => {
    const ry = y + (compact ? 54 : 60) + i * (compact ? 30 : 34)
    w.rect(x + 14, ry, fw - 28, compact ? 26 : 28, { fill: w.c.surf, stroke: 'none', r: 8 })
    w.text(x + 26, ry + (compact ? 18 : 19), day, { size: 13.5, weight: 700 })
    w.text(x + 84, ry + (compact ? 18 : 19), now, { size: 13.5, weight: changed ? 700 : 400, fill: changed ? w.c.ink : w.c.ink2 })
    const tag = changed ? 'muuttunut' : 'ennallaan'
    const tw = textW(tag, 10.5) + 22
    w.badge(x + fw - 22 - tw, ry + (compact ? 2 : 3), tag, { kind: changed ? 'ok' : 'soft', size: 10.5 })
  })
  return y + (compact ? 150 : 170)
}

function siteSection(w, x, y, sw, sh, { compact = false } = {}) {
  w.as('duo', () => {
    w.rect(x, y, sw, 22, { fill: '#e8e2d8', stroke: '#bdb5aa', r: 7 })
    ;[0, 1, 2].forEach((i) => w.circle(x + 13 + i * 12, y + 11, 3.5, { fill: '#bdb5aa', stroke: 'none' }))
    w.text(x + 56, y + 15.5, 'verkkosivusi · Aukioloajat-osio', { size: 11, fill: '#5b5661' })
    w.rect(x, y + 22, sw, sh - 22, { fill: '#fffdf9', stroke: '#bdb5aa', r: 0 })
    w.text(x + 18, y + (compact ? 52 : 58), 'Aukioloajat', { size: compact ? 16 : 18, weight: 800, fill: '#24212a' })
    const c1 = x + 18
    const c2 = x + (compact ? 120 : 150)
    const c3 = x + (compact ? 212 : 270)
    const hy = y + (compact ? 78 : 88)
    w.text(c2, hy, 'ENNEN', { size: 11, weight: 700, fill: '#5b5661' })
    w.text(c3, hy, 'NYT', { size: 11, weight: 700, fill: '#1d6b3f' })
    TALOS_HOURS.forEach(([day, old, now, changed], i) => {
      const ry = hy + 14 + i * (compact ? 30 : 34)
      if (changed) w.rect(c3 - 8, ry, (x + sw) - c3 - 6, compact ? 26 : 28, { fill: '#e3f2e8', stroke: '#1d6b3f', r: 7 })
      w.text(c1, ry + (compact ? 18 : 19), day, { size: 14, weight: 700, fill: '#24212a' })
      w.text(c2, ry + (compact ? 18 : 19), old, { size: 14, fill: '#8b8691', deco: changed ? 'line-through' : undefined })
      w.text(c3, ry + (compact ? 18 : 19), now, { size: 14, weight: changed ? 800 : 400, fill: '#24212a' })
    })
    w.badge(x + 18, y + sh - (compact ? 34 : 38), compact ? '✓ Päivitetty automaattisesti' : '✓ Päivitetty automaattisesti Facebook-julkaisusta', { kind: 'ok', size: compact ? 10.5 : 11.5 })
  })
}

function talosExplainerDesktop(w, ty) {
  const c = w.c
  const H = 1150
  w.rect(100, ty, 1240, H, { fill: '#1b1920', stroke: '#a58bff', r: 28 })
  w.clip(100, ty, 1240, H, 28, () => w.push(`<ellipse cx="720" cy="${ty + H}" rx="600" ry="56" fill="#ff6a2b" opacity="0.14"/>`))
  w.text(140, ty + 60, 'AUTOMAATTISET PÄIVITYKSET FACEBOOKISTA', { size: 13, weight: 700, fill: '#c7b6ff' })
  w.text(140, ty + 120, 'Julkaise Facebookissa kuten ennenkin.', { size: 40, weight: 600, font: F_HAD, italic: true })
  w.text(140, ty + 172, 'Verkkosivusi päivittyvät automaattisesti.', { size: 40, weight: 600, font: F_HAD, italic: true, fill: c.acc })
  const ly = w.para(140, ty + 222, 980, TALOS_LEAD, { size: 17, fill: c.ink2, lh: 25 })
  w.badge(140, ly + 22, 'Havainnollistava esimerkki – ei asiakastapaus', { kind: 'soft', size: 12 })
  const sy = ty + 340
  const SH = 400
  // 1 julkaisu
  w.rect(140, sy, 340, SH, { fill: c.surf, r: 20 })
  stepHead(w, 160, sy + 40, 1, 'Julkaiset Facebookissa', 300)
  fbPost(w, 160, sy + 74, 300, 196)
  w.para(160, sy + 304, 300, 'Kuten ennenkin – tekstinä tai kuvana, esimerkiksi julisteena tai hinnastokuvana.', { size: 13.5, fill: c.ink2 })
  w.text(500, sy + SH / 2 + 9, '→', { size: 28, weight: 700, fill: c.acc, anchor: 'middle' })
  // 2 tunnistus
  w.rect(520, sy, 300, SH, { fill: c.surf, r: 20 })
  const h2 = stepHead(w, 540, sy + 40, 2, 'Älykäs automaatio tunnistaa muuttuneet tiedot', 260)
  const fy = factsCard(w, 540, h2 + 22, 260)
  const p1 = w.para(540, fy + 30, 260, 'Tiedot luetaan myös julkaisun kuvista.', { size: 13, fill: c.ink2, lh: 19 })
  w.para(540, p1 + 26, 260, 'Epäselvä julkaisu ohitetaan – sivusto pysyy ennallaan.', { size: 13, fill: c.ink2, lh: 19 })
  w.text(840, sy + SH / 2 + 9, '→', { size: 28, weight: 700, fill: c.acc, anchor: 'middle' })
  // 3 päivitys
  w.rect(860, sy, 440, SH, { fill: c.surf, stroke: c.acc, sw: 1.5, r: 20 })
  stepHead(w, 880, sy + 40, 3, 'Verkkosivusi aukioloaikaosio päivittyy', 400)
  siteSection(w, 880, sy + 74, 400, 300)
  w.note(118, sy + 20, 3)
  // mitä voi päivittyä
  const cy0 = sy + SH + 50
  w.text(140, cy0, 'Mitä verkkosivuillasi voi päivittyä automaattisesti?', { size: 17, weight: 700 })
  const ce = chipsRow(w, 140, cy0 + 16, 1160, TALOS_CONTENT, { size: 13 })
  const se = w.para(140, ce + 30, 1160, TALOS_SCOPE, { size: 14, fill: c.ink2 })
  w.note(118, cy0 - 6, 4)
  // hyödyt
  const by = se + 28
  TALOS_BENEFITS.forEach((t, i) => {
    const bx = 140 + i * 236
    w.rect(bx, by, 216, 124, { fill: c.surf, r: 18 })
    w.circle(bx + 30, by + 32, 13, { fill: '#33241d', stroke: c.acc })
    w.text(bx + 30, by + 37, '✓', { size: 14, weight: 800, fill: c.acc, anchor: 'middle' })
    w.para(bx + 18, by + 68, 184, t, { size: 14.5, weight: 650, lh: 20 })
  })
  w.note(118, by + 20, 5)
  w.rect(140, by + 146, 1160, 56, { fill: c.sel, stroke: c.acc, r: 16 })
  w.text(164, by + 180, TALOS_CARE, { size: 15.5, weight: 700 })
  return ty + H
}

function talosExplainerMobile(w, y0) {
  const c = w.c
  const x = 36
  const tw = 318
  w.text(x, y0 + 32, 'AUTOMAATTISET PÄIVITYKSET FACEBOOKISTA', { size: 11, weight: 700, fill: '#c7b6ff' })
  const qy = w.para(x, y0 + 70, tw, 'Julkaise Facebookissa kuten ennenkin.', { size: 24, font: F_HAD, italic: true, weight: 600, lh: 30 })
  const qy2 = w.para(x, qy + 30, tw, 'Verkkosivusi päivittyvät automaattisesti.', { size: 24, font: F_HAD, italic: true, weight: 600, lh: 30, fill: c.acc })
  const ly = w.para(x, qy2 + 34, tw, 'Automaatio tunnistaa julkaisusta olennaiset tiedot ja päivittää verkkosivustosi oikeat sisältöosiot – ei pelkkää uutisosiota.', { size: 14, fill: c.ink2, lh: 20 })
  w.badge(x, ly + 16, 'Havainnollistava esimerkki', { kind: 'soft', size: 11 })
  let y = ly + 78
  const s1 = stepHead(w, x, y, 1, 'Julkaiset Facebookissa', tw, { size: 15 })
  fbPost(w, x, s1 + 16, tw, 132, { compact: true })
  y = s1 + 16 + 132
  w.text(195, y + 30, '↓', { size: 22, weight: 700, fill: c.acc, anchor: 'middle' })
  const s2 = stepHead(w, x, y + 66, 2, 'Älykäs automaatio tunnistaa muuttuneet tiedot', tw, { size: 15 })
  const f2 = factsCard(w, x, s2 + 16, tw, { compact: true })
  w.text(195, f2 + 30, '↓', { size: 22, weight: 700, fill: c.acc, anchor: 'middle' })
  const s3 = stepHead(w, x, f2 + 66, 3, 'Aukioloaikaosio päivittyy', tw, { size: 15 })
  siteSection(w, x, s3 + 16, tw, 230, { compact: true })
  y = s3 + 16 + 230
  w.para(x, y + 30, tw, 'Tiedot luetaan myös julkaisun kuvista. Epäselvä julkaisu ohitetaan – sivusto pysyy ennallaan.', { size: 12.5, fill: c.ink2, lh: 18 })
  const cy0 = y + 96
  w.text(x, cy0, 'Voi päivittyä automaattisesti', { size: 15, weight: 700 })
  const ce = chipsRow(w, x, cy0 + 14, tw, TALOS_CONTENT, { size: 11.5 })
  const se = w.para(x, ce + 24, tw, 'Päivittyvät osiot sovitaan sivustoa suunniteltaessa. Ulkoasu ja markkinointitekstit pysyvät ennallaan.', { size: 12.5, fill: c.ink2, lh: 18 })
  let by = se + 40
  for (const t of TALOS_BENEFITS) {
    w.text(x, by, '✓', { size: 15, weight: 800, fill: c.acc })
    by = w.para(x + 24, by, tw - 24, t, { size: 14, weight: 600, lh: 19 }) + 30
  }
  const band = by - 4
  const bandH = 26 + wrap(TALOS_CARE, 13, tw - 12).length * 19 + 6
  w.rect(x - 8, band, tw + 16, bandH, { fill: c.sel, stroke: c.acc, r: 14 })
  w.para(x + 6, band + 28, tw - 12, TALOS_CARE, { size: 13, weight: 700, lh: 19 })
  return { steps: [s1, s2, s3], chips: cy0, benefits: se + 40, end: band + bandH + 24 }
}

function hadesIntroDesktop() {
  const w = new W({
    file: '02b-hades-palvelut-desktop', title: '02b Hades Design – Verkkosivut (vaihe 2)', device: 'Desktop 1440 px', width: 1440, height: 4120, theme: 'hades',
    notes: [
      [1, 'Hades-teema: obsidiaanipohja, ember-hehku, Fraunces-otsikot kursiivikorostuksin. Etenemispalkki ja painikkeet samat kuin muissa teemoissa.'],
      [2, 'Automaattiset päivitykset (TALOS) näkyvästi heti johdannon jälkeen: lukittu pääviesti sanatarkasti "Julkaise Facebookissa kuten ennenkin. Verkkosivusi päivittyvät automaattisesti." + lyhyt johdanto: automaatio ei pelkästään näytä julkaisuja eikä päivitä vain uutisosiota, vaan päivittää sivuston varsinaiset sisältöosiot (OP-31).'],
      [3, 'Kolmivaiheinen havainnollistus, merkitty esimerkiksi (ei asiakastapaus): 1 yritys julkaisee Facebookissa uudet aukioloajat → 2 älykäs automaatio tunnistaa muuttuneet tiedot (kohdeosio, muuttunut / ennallaan) → 3 verkkosivuston aukioloaikaosio päivittyy. Vanha ja uusi sisältö näkyvät konkreettisesti tekstinä rinnakkain (ENNEN | NYT), ei pelkkänä värinä. Rakenne valmis myöhempää animaatiota varten; reduced motion = staattinen lopputila.'],
      [4, 'Mitä voi päivittyä: aukioloajat, tapahtumat, palvelut, hinnastot, ajankohtaiset tiedot, kausittaiset sisällöt, yhteystiedot ja muut sovitut osiot. Rajaus TALOSin dokumentaation mukaan: osiot sovitaan sivustoa suunniteltaessa, ulkoasu ja markkinointitekstit eivät muutu, epäselvä julkaisu ohitetaan.'],
      [5, 'Asiakkaan hyödyt (5) ja "sisältyy valinnaiseen ylläpitopalveluun". Ei Facebook-syötteen upotusvertailua, ei pilotti- tai "tulossa"-merkintöjä, ei asiakasmäärä-, aikataulu- eikä "aina"-lupauksia (OP-07, OP-31).'],
      [6, 'Neljä painopistettä: myyntiä tukevat sivut, helppo ylläpito, nopeus/mobiili/haku, laajennettavuus.'],
      [7, 'Yksi- vs. monisivuiset; monisivuisilla merkintä "Suosittu" (ei esivalintaa tässäkään).'],
      [8, 'Ylläpito: sisältää / ei sisällä, 30 tai 70 €/kk, hosting erikseen ilman ylläpitoa, verkkotunnus asiakkaan.'],
      [9, 'Referenssit (oikeuksien vahvistuttua) ja prosessi.'],
      [10, 'Ristiinmyynti ja ensisijainen toiminto.'],
    ],
  })
  const c = w.c
  topArea(w, 'Verkkosivut', 'Kaikki palvelut')
  w.push(`<ellipse cx="720" cy="4120" rx="760" ry="260" fill="#ff6a2b" opacity="0.08"/>`)
  w.note(78, 104, 1)
  w.text(100, 240, 'HADES DESIGN · VERKKOSIVUT', { size: 13, weight: 700, fill: '#c7b6ff' })
  w.text(100, 306, 'Verkkosivut, jotka', { size: 56, weight: 600, font: F_HAD })
  w.text(100, 370, 'myyvät puolestasi.', { size: 56, weight: 600, font: F_HAD, italic: true, fill: c.acc })
  w.para(100, 418, 640, '[Luonnos] Selkeä viesti, toimintakehotteet ja nopeus – ja sisällöt, jotka pysyvät ajan tasalla ilman erillistä päivittämistä.', { size: 18, fill: c.ink2 })
  w.btn(100, 490, 320, 54, 'Kokoa verkkosivupaketti →')
  w.rect(820, 220, 520, 26, { fill: c.alt, stroke: 'none', r: 8 })
  w.img(820, 246, 520, 330, 'Kuvakaappaus: Pielisen Lumo (oikeudet G-R3)', { r: 0 })
  const ty = 640
  const te = talosExplainerDesktop(w, ty)
  w.note(118, ty + 110, 2)
  const by = te + 60
  ;[['Myyntiä tukeva rakenne', 'Selkeä viesti ja toimintakehotteet'], ['Helppo ylläpito', 'Päivittyy Facebookista, muutokset ylläpidossa'], ['Nopea ja löydettävä', 'Mobiili, nopeus ja hakukoneet alusta asti'], ['Laajennettavissa', 'Ajanvaraus, verkkokauppa, kielet, analytiikka']].forEach(([t, d], i) => { w.rect(100 + i * 315, by, 295, 150, { r: 20 }); w.text(124 + i * 315, by + 50, t, { size: 18, weight: 700 }); w.para(124 + i * 315, by + 82, 250, d, { size: 14, fill: c.ink2 }) })
  w.note(78, by + 20, 6)
  const sy = by + 220
  w.text(100, sy, 'Valitse sivuston laajuus', { size: 32, weight: 600, font: F_HAD })
  choice(w, 100, sy + 30, 610, 210, { title: 'Yksisivuiset verkkosivut', price: '800 € + alv', desc: '[Luonnos] Kaikki olennainen yhdellä selkeällä sivulla. Sopii yritykselle, jolla on yksi pääpalvelu.', radio: true })
  choice(w, 730, sy + 30, 610, 210, { title: 'Monisivuiset verkkosivut', price: '1 000 € + alv', desc: '[Luonnos] Omat sivut palveluille ja sisällöille. Sopii, kun palveluita tai sisältöä on enemmän.', radio: true, badge: 'Suosittu' })
  w.note(78, sy + 50, 7)
  const ay = sy + 300
  w.text(100, ay, 'Lisäpalvelut', { size: 32, weight: 600, font: F_HAD })
  ;[['Ajanvarauskalenteri ja hallintapaneeli', '+400 €'], ['Verkkokauppa ja hallintapaneeli', '+500 €'], ['Monikielisyys (sis. käännökset)', '+100 € / kieli'], ['Analytiikka', '+100 €']].forEach(([t, p], i) => { w.rect(100 + i * 315, ay + 26, 295, 130, { r: 18 }); w.para(122 + i * 315, ay + 64, 250, t, { size: 16, weight: 700 }); w.text(122 + i * 315, ay + 136, p, { size: 16, weight: 700, fill: c.acc }) })
  const my = ay + 230
  w.text(100, my, 'Ylläpito – valinnainen', { size: 32, weight: 600, font: F_HAD })
  w.rect(100, my + 26, 1240, 300, { r: 24 })
  w.text(130, my + 70, 'Sisältää', { size: 16, weight: 700 })
  ;['Tekninen ylläpito ja tekninen tuki', 'Automaattiset päivitykset Facebook-julkaisuista', 'Tavalliset teksti- ja kuvamuutokset', 'Verkkosivujen hosting'].forEach((t, i) => w.text(130, my + 104 + i * 30, `✓ ${t}`, { size: 15 }))
  w.text(560, my + 70, 'Ei sisällä', { size: 16, weight: 700 })
  ;['Laajemmat sivuston uudistukset (erikseen)', 'Verkkokaupan tuotteiden, hintojen ja saldojen päivitys', '(oma hallintapaneeli; teknisissä ongelmissa apu Hades Designilta)'].forEach((t, i) => w.text(560, my + 104 + i * 30, `– ${t}`, { size: 15, fill: c.ink2 }))
  w.rect(1040, my + 56, 270, 110, { fill: c.alt, stroke: 'none', r: 16 })
  w.text(1060, my + 96, '30 €/kk + alv', { size: 20, weight: 800 })
  w.text(1060, my + 126, '70 €/kk verkkokaupan kanssa', { size: 14, fill: c.ink2 })
  w.para(130, my + 262, 1150, 'Ilman ylläpitoa hosting sovitaan erikseen, eikä se sisälly laskettuun hintaan. Verkkotunnuksen maksat itse.', { size: 14, fill: c.ink2 })
  w.note(78, my + 40, 8)
  const ry = my + 390
  w.text(100, ry, 'Referenssit', { size: 32, weight: 600, font: F_HAD })
  siteCard(w, 100, ry + 26, 610, 380, 'Pielisen Lumo', 'Pielisen Lumo Kulttuuriseura ry')
  siteCard(w, 730, ry + 26, 610, 380, 'Kuljetus Jumppanen', 'Kuljetus Jumppanen Oy')
  w.note(78, ry + 40, 9)
  const py = ry + 460
  ;['1 Kartoitus', '2 Demoversio', '3 Toteutus', '4 Testaus', '5 Ylläpito'].forEach((t, i) => { w.rect(100 + i * 252, py, 232, 66, { r: 16 }); w.text(124 + i * 252, py + 40, t, { size: 15, weight: 650 }) })
  const xy = py + 120
  w.rect(100, xy, 1240, 150, { fill: '#fffaf3', stroke: '#cbbfb1', r: 24 })
  w.as('okkuva', () => {
    w.text(140, xy + 58, 'Lisää näkyvyyttä videoilla', { size: 22, weight: 750 })
    w.text(140, xy + 90, 'Yhdistä UGC-videot tai kaupallinen yhteistyö: Kunnon boostina −20 % kaikista kertaluonteisista hinnoista.', { size: 15, fill: '#58544f' })
    w.btn(1060, xy + 52, 250, 46, 'Tutustu Kunnon boostiin', { kind: 'secondary' })
  })
  w.btn(520, xy + 210, 400, 58, 'Kokoa verkkosivupaketti →', { size: 17 })
  w.note(498, xy + 238, 10)
  footer(w, xy + 370)
  return w.save()
}

function hadesIntroMobile() {
  const w = new W({
    file: '02b-hades-palvelut-mobiili', title: '02b Hades Design – Verkkosivut (vaihe 2)', device: 'Mobiili 390 px', width: 390, height: 3900, theme: 'hades', mobile: true,
    notes: [
      [1, 'Automaattiset päivitykset (TALOS) ensimmäisenä johdannon jälkeen myös mobiilissa: lukittu pääviesti sanatarkasti + lyhyt johdanto (OP-31).'],
      [2, 'Kolme vaihetta allekkain: julkaisu Facebookissa → älykäs automaatio tunnistaa muuttuneet tiedot → aukioloaikaosio päivittyy. ENNEN | NYT -arvot rinnakkain tekstinä. Merkitty esimerkiksi; ei upotusvertailua.'],
      [3, 'Päivittyvät sisällöt chipeinä (rivittyvät), rajaus ja asiakkaan hyödyt listana, "sisältyy valinnaiseen ylläpitopalveluun".'],
      [4, 'Laajuuden valinta: monisivuiset "Suosittu", ei esivalintaa.'],
      [5, 'Ylläpidon sisältö ja hosting-huomautus.'],
      [6, 'Kiinteä alapalkki "Kokoa paketti" kuten Okkuva-sivulla: ilmestyy, kun johdannon painike on vieritetty pois näkyvistä (piirretty tähän vierityskohtaan, jotta se ei peitä havainnollistusta).'],
    ],
  })
  const c = w.c
  topArea(w, '', 'Kaikki palvelut', { mobile: true })
  w.text(16, 160, 'HADES DESIGN · VERKKOSIVUT', { size: 12, weight: 700, fill: '#c7b6ff' })
  w.para(16, 200, 350, 'Verkkosivut, jotka myyvät puolestasi.', { size: 32, weight: 600, font: F_HAD, lh: 38 })
  w.btn(16, 300, 358, 50, 'Kokoa verkkosivupaketti →')
  const y0 = 380
  // osion tausta piirretään ensin; korkeus tiedetään vasta sisällön jälkeen → piirretään ensin varattu tausta
  const bgIndex = w.o.length
  const m = talosExplainerMobile(w, y0)
  w.o.splice(bgIndex, 0, `<rect x="16" y="${y0}" width="358" height="${m.end - y0}" rx="24" fill="#1b1920" stroke="#a58bff" stroke-width="1"/>`)
  w.note(372, y0 + 20, 1)
  w.note(372, m.steps[0] - 5, 2)
  w.note(372, m.chips - 5, 3)
  // Kiinteä alapalkki ilmestyy vasta, kun johdannon painike on vieritetty pois näkyvistä → piirretään tähän
  // vierityskohtaan (näkymän alareuna), jotta se ei peitä havainnollistusta.
  const fb = m.end + 40
  w.rect(0, fb, 390, 72, { fill: c.surf, stroke: NOTE, dash: '6 4' })
  w.btn(16, fb + 14, 358, 44, 'Kokoa paketti →', { size: 15 })
  w.rect(40, fb - 22, 310, 18, { fill: '#ffffff', stroke: NOTE, r: 9 }); w.text(195, fb - 9, 'kiinteä alapalkki (näkymän alareuna vierittäessä)', { size: 11, weight: 600, fill: NOTE, anchor: 'middle' })
  w.note(20, fb, 6)
  let y = fb + 72 + 60
  w.text(16, y, 'Valitse laajuus', { size: 24, weight: 600, font: F_HAD })
  choice(w, 16, y + 24, 358, 150, { title: 'Yksisivuiset', price: '800 €', desc: '[Luonnos] Kaikki olennainen yhdellä sivulla.', radio: true, small: true })
  choice(w, 16, y + 200, 358, 150, { title: 'Monisivuiset', price: '1 000 €', desc: '[Luonnos] Omat sivut palveluille.', radio: true, badge: 'Suosittu', small: true })
  w.note(372, y + 30, 4)
  y += 400
  w.text(16, y, 'Lisäpalvelut', { size: 24, weight: 600, font: F_HAD })
  ;[['Ajanvaraus + hallintapaneeli', '+400 €'], ['Verkkokauppa + hallintapaneeli', '+500 €'], ['Monikielisyys (sis. käännökset)', '+100 € / kieli'], ['Analytiikka', '+100 €']].forEach(([t, p], i) => { w.rect(16, y + 24 + i * 66, 358, 56, { r: 14 }); w.text(32, y + 58 + i * 66, t, { size: 14, weight: 650 }); w.text(358, y + 58 + i * 66, p, { size: 14, weight: 700, fill: c.acc, anchor: 'end' }) })
  y += 320
  w.text(16, y, 'Ylläpito – valinnainen', { size: 24, weight: 600, font: F_HAD })
  w.rect(16, y + 24, 358, 320, { r: 20 })
  ;['✓ Tekninen ylläpito ja tuki', '✓ Automaattiset päivitykset Facebookista', '✓ Teksti- ja kuvamuutokset', '✓ Hosting', '– Laajemmat uudistukset erikseen', '– Ei verkkokaupan tuotetietoja'].forEach((t, i) => w.text(36, y + 64 + i * 28, t, { size: 14, fill: t.startsWith('–') ? c.ink2 : c.ink }))
  w.text(36, y + 250, '30 €/kk · 70 €/kk verkkokaupan kanssa', { size: 15, weight: 750 })
  w.para(36, y + 284, 318, 'Ilman ylläpitoa hosting sovitaan erikseen. Verkkotunnus asiakkaan.', { size: 12.5, fill: c.ink2 })
  w.note(372, y + 30, 5)
  y += 390
  w.text(16, y, 'Referenssit', { size: 24, weight: 600, font: F_HAD })
  siteCard(w, 16, y + 20, 330, 330, 'Pielisen Lumo', 'Kulttuuriseura')
  w.rect(352, y + 20, 40, 330, { fill: c.surf, stroke: c.line, r: 16 })
  y += 390
  w.rect(16, y, 358, 150, { fill: '#fffaf3', stroke: '#cbbfb1', r: 22 })
  w.as('okkuva', () => { w.text(36, y + 40, 'Lisää näkyvyyttä videoilla', { size: 17, weight: 750 }); w.btn(36, y + 84, 318, 42, 'Tutustu Kunnon boostiin', { kind: 'secondary', size: 14 }) })
  footer(w, y + 200, 390, { mobile: true })
  w.height = y + 380
  return w.save()
}

function boostIntroDesktop() {
  const w = new W({
    file: '02c-kunnon-boosti-desktop', title: '02c Kunnon boosti (vaihe 2)', device: 'Desktop 1440 px', width: 1440, height: 2700, theme: 'duo',
    notes: [
      [1, 'Yhteinen teema + molempien brändien pinnat rinnakkain (kerma | obsidiaani).'],
      [2, 'Näin se toimii -kolmikko: verkkosivut + vähintään yksi Okkuvan palvelu → −20 % kaikista kertaluonteisista.'],
      [3, 'Esimerkkilaskelma (merkitty esimerkiksi) = testitapaus P-B01: 2 050 € − 410 € = 1 640 € + alv; kuukausimaksut 95 €/kk ilman alennusta.'],
      [4, 'Mihin alennus koskee / ei koske – suoraan REQUIREMENTS R-BU3/R-BU4.'],
      [5, 'Brändipaneelit linkittävät kummankin yrityksen palvelusivulle.'],
      [6, 'Bundle-referenssejä ei vielä ole → näytetään polkujen omat ryhmät omilla otsikoillaan (ei "bundle-referensseinä"). Kategoria ilmestyy automaattisesti ensimmäisestä julkaistusta bundle-asiakastyöstä.'],
      [7, '90 minuutin maksuton palaveri ja ensisijainen toiminto.'],
    ],
  })
  const c = w.c
  topArea(w, 'Kunnon boosti', 'Kaikki palvelut')
  splitHeader(w, 100, 210, 1240, 120)
  w.note(78, 230, 1)
  w.text(100, 410, 'Kunnon boosti', { size: 60, weight: 800, font: F_OKK })
  w.para(100, 456, 760, 'Verkkosivut ja digimarkkinointi yhdessä – säästät 20 % kaikista kertaluonteisista hinnoista.', { size: 20, fill: c.ink2 })
  w.btn(100, 500, 300, 54, 'Kokoa Kunnon boosti →')
  w.badge(420, 512, '−20 % kertaluonteisista', { kind: 'ok', size: 14 })
  const hy = 610
  ;[['1', 'Valitse Hades Designin verkkosivut'], ['2', 'Lisää vähintään yksi Okkuvan palvelu'], ['3', 'Saat −20 % kaikista kertaluonteisista hinnoista']].forEach(([n, t], i) => { w.rect(100 + i * 420, hy, 400, 120, { r: 22 }); w.circle(140 + i * 420, hy + 60, 22, { fill: c.sel, stroke: c.acc }); w.text(140 + i * 420, hy + 67, n, { size: 18, weight: 800, fill: c.acc, anchor: 'middle' }); w.para(180 + i * 420, hy + 56, 300, t, { size: 17, weight: 650 }) })
  w.note(78, hy + 20, 2)
  const ey = 790
  w.rect(100, ey, 600, 420, { r: 24 })
  w.badge(124, ey + 22, 'Esimerkki', { kind: 'soft', size: 12 })
  w.text(124, ey + 82, 'Monisivuiset verkkosivut', { size: 15, fill: c.ink2 }); w.text(676, ey + 82, '1 000 €', { size: 15, weight: 600, anchor: 'end' })
  w.text(124, ey + 110, 'Verkkokauppa ja hallintapaneeli', { size: 15, fill: c.ink2 }); w.text(676, ey + 110, '500 €', { size: 15, weight: 600, anchor: 'end' })
  w.text(124, ey + 138, 'UGC-videot, 3 videota', { size: 15, fill: c.ink2 }); w.text(676, ey + 138, '550 €', { size: 15, weight: 600, anchor: 'end' })
  w.line(124, ey + 156, 676, ey + 156)
  w.text(124, ey + 184, 'Normaalihinta', { size: 15 }); w.text(676, ey + 184, '2 050 €', { size: 15, weight: 600, anchor: 'end' })
  w.text(124, ey + 212, 'Kunnon boosti −20 %', { size: 15, weight: 650, fill: c.ok }); w.text(676, ey + 212, '−410 €', { size: 15, weight: 700, fill: c.ok, anchor: 'end' })
  w.text(124, ey + 252, 'Kertaluonteinen hinta', { size: 16, weight: 700 }); w.text(676, ey + 256, '1 640 € + alv', { size: 26, weight: 800, anchor: 'end' })
  w.rect(114, ey + 280, 572, 120, { fill: c.alt, stroke: 'none', r: 16 })
  w.text(134, ey + 312, 'Ylläpito (verkkosivut ja verkkokauppa)', { size: 14, fill: c.ink2 }); w.text(666, ey + 312, '70 €/kk', { size: 14, weight: 600, anchor: 'end' })
  w.text(134, ey + 338, 'Suomalaiset verkkopankkimaksut', { size: 14, fill: c.ink2 }); w.text(666, ey + 338, '25 €/kk', { size: 14, weight: 600, anchor: 'end' })
  w.text(134, ey + 372, 'Kuukausittain – ei alennusta', { size: 14, weight: 700 }); w.text(666, ey + 372, '95 €/kk + alv', { size: 16, weight: 800, anchor: 'end' })
  w.note(78, ey + 30, 3)
  w.rect(740, ey, 600, 200, { fill: c.okBg, stroke: 'none', r: 24 })
  w.text(764, ey + 42, 'Alennus koskee', { size: 17, weight: 750, fill: c.ok })
  ;['verkkosivut ja niiden lisäpalvelut', 'UGC-videopaketit ja UGC-lisäpalvelut', 'kaupallisen yhteistyön aloitusmaksut', 'mainos- ja julkaisuoikeudet'].forEach((t, i) => w.text(764, ey + 74 + i * 28, `✓ ${t}`, { size: 14.5 }))
  w.rect(740, ey + 220, 600, 200, { fill: c.alt, stroke: 'none', r: 24 })
  w.text(764, ey + 262, 'Alennus ei koske', { size: 17, weight: 750, fill: c.ink2 })
  ;['kuukausittaista ylläpitoa', 'verkkopankkimaksujen kuukausimaksua', 'myöhempää näyttöpohjaista lisälaskutusta', 'ulkopuolisen palveluntarjoajan kuluja'].forEach((t, i) => w.text(764, ey + 294 + i * 28, `– ${t}`, { size: 14.5, fill: c.ink2 }))
  w.note(718, ey + 30, 4)
  const py = 1270
  w.as('okkuva', () => { w.rect(100, py, 610, 280, { fill: '#fffaf3', stroke: '#cbbfb1', r: 24 }); w.text(130, py + 56, 'Okkuva', { size: 30, weight: 800, font: F_OKK }); w.para(130, py + 92, 550, 'UGC-videot yrityksesi kanaviin ja kaupallinen yhteistyö Danielin somekanavilla.', { size: 15, fill: '#58544f' }); w.btn(130, py + 200, 260, 44, 'Lue digimarkkinoinnista', { kind: 'secondary', size: 14 }) })
  w.as('hades', () => { w.rect(730, py, 610, 280, { fill: '#141318', stroke: '#5a5464', r: 24 }); w.text(760, py + 56, 'Hades Design', { size: 30, weight: 600, font: F_HAD, italic: true }); w.para(760, py + 92, 550, 'Myyntiä tukevat verkkosivut, jotka päivittyvät Facebookista.', { size: 15, fill: '#c3bdcd' }); w.btn(760, py + 200, 260, 44, 'Lue verkkosivuista', { kind: 'secondary', size: 14 }) })
  w.note(78, py + 20, 5)
  const ky = 1610
  w.text(100, ky, 'Kenelle Kunnon boosti sopii?', { size: 28, weight: 800, font: F_OKK })
  ;['[Luonnos] Yritykselle, joka tarvitsee uudet verkkosivut ja näkyvyyttä samaan aikaan', '[Luonnos] Uudelle yritykselle tai uudelle palvelulle', '[Luonnos] Kun haluat yhden palaverin ja yhden kokonaisuuden'].forEach((t, i) => w.text(100, ky + 40 + i * 30, `• ${t}`, { size: 15 }))
  const ry = 1790
  w.text(100, ry, 'Referenssit ja työnäytteet', { size: 28, weight: 800 })
  w.text(100, ry + 28, 'Verkkosivut · Hades Design', { size: 17, weight: 700, fill: c.ink2 })
  siteCard(w, 100, ry + 44, 400, 300, 'Pielisen Lumo', 'Kulttuuriseura')
  siteCard(w, 520, ry + 44, 400, 300, 'Kuljetus Jumppanen', 'Kuljetus Jumppanen Oy')
  w.text(960, ry + 28, 'Videotyönäytteet · Okkuva', { size: 17, weight: 700, fill: c.ink2 })
  videoCard(w, 960, ry + 44, 170, 'Pulla Puoti', 'Danielin oma video', { small: true })
  videoCard(w, 1150, ry + 44, 170, 'Paateri', 'Asiakastyö', { small: true })
  w.badge(100, ry + 370, 'Kunnon boosti -asiakastyöt – piilossa, kunnes ensimmäinen julkaistaan', { kind: 'dashed', size: 12 })
  w.note(78, ry + 10, 6)
  const cy = 2260
  w.rect(100, cy, 1240, 150, { fill: c.surf, r: 24 })
  w.text(130, cy + 62, 'Yksi 90 minuutin maksuton palaveri', { size: 24, weight: 750 })
  w.text(130, cy + 94, 'Käydään läpi sekä verkkosivut että markkinointi. Palaveri ei sido ostamaan.', { size: 15, fill: c.ink2 })
  w.btn(1010, cy + 48, 300, 56, 'Kokoa Kunnon boosti →')
  w.note(78, cy + 20, 7)
  footer(w, 2500)
  return w.save()
}

function boostIntroMobile() {
  const w = new W({
    file: '02c-kunnon-boosti-mobiili', title: '02c Kunnon boosti (vaihe 2)', device: 'Mobiili 390 px', width: 390, height: 2470, theme: 'duo', mobile: true,
    notes: [
      [1, 'Jaettu brändiyläosa (kerma | obsidiaani) tiiviinä.'],
      [2, 'Kolme askelta allekkain.'],
      [3, 'Esimerkkilaskelma P-B01, merkitty esimerkiksi; kuukausimaksut erillään.'],
      [4, 'Koskee / ei koske -listat ja ensisijainen toiminto (kiinteä alapalkki kuten muilla palvelusivuilla).'],
    ],
  })
  const c = w.c
  topArea(w, '', 'Kaikki palvelut', { mobile: true })
  splitHeader(w, 16, 140, 358, 90)
  w.note(372, 150, 1)
  w.text(16, 290, 'Kunnon boosti', { size: 38, weight: 800, font: F_OKK })
  w.para(16, 326, 350, 'Verkkosivut ja digimarkkinointi yhdessä – säästät 20 % kertaluonteisista hinnoista.', { size: 15, fill: c.ink2 })
  w.btn(16, 380, 358, 50, 'Kokoa Kunnon boosti →')
  ;['1 Valitse verkkosivut', '2 Lisää Okkuvan palvelu', '3 Saat −20 %'].forEach((t, i) => { w.rect(16, 460 + i * 72, 358, 60, { r: 16 }); w.text(36, 496 + i * 72, t, { size: 16, weight: 650 }) })
  w.note(372, 470, 2)
  const ey = 700
  w.rect(16, ey, 358, 420, { r: 22 })
  w.badge(32, ey + 18, 'Esimerkki', { kind: 'soft', size: 11 })
  ;[['Monisivuiset verkkosivut', '1 000 €'], ['Verkkokauppa', '500 €'], ['UGC-videot, 3', '550 €'], ['Normaalihinta', '2 050 €']].forEach(([a, b], i) => { w.text(32, ey + 80 + i * 28, a, { size: 14, fill: c.ink2 }); w.text(358, ey + 80 + i * 28, b, { size: 14, weight: 600, anchor: 'end' }) })
  w.text(32, ey + 200, 'Kunnon boosti −20 %', { size: 14, weight: 650, fill: c.ok }); w.text(358, ey + 200, '−410 €', { size: 14, weight: 700, fill: c.ok, anchor: 'end' })
  w.text(32, ey + 244, 'Kertaluonteinen', { size: 15, weight: 700 }); w.text(358, ey + 246, '1 640 € + alv', { size: 22, weight: 800, anchor: 'end' })
  w.rect(26, ey + 272, 338, 120, { fill: c.alt, stroke: 'none', r: 14 })
  w.text(40, ey + 304, 'Ylläpito 70 €/kk', { size: 13, fill: c.ink2 }); w.text(40, ey + 330, 'Verkkopankkimaksut 25 €/kk', { size: 13, fill: c.ink2 })
  w.text(40, ey + 368, 'Kuukausittain (ei alennusta)', { size: 13, weight: 700 }); w.text(350, ey + 368, '95 €/kk', { size: 14, weight: 800, anchor: 'end' })
  w.note(372, ey + 10, 3)
  const ly = 1160
  w.rect(16, ly, 358, 190, { fill: c.okBg, stroke: 'none', r: 20 })
  w.text(32, ly + 34, 'Alennus koskee', { size: 15, weight: 750, fill: c.ok })
  ;['verkkosivut ja lisäpalvelut', 'UGC-paketit ja lisäpalvelut', 'yhteistyön aloitusmaksut', 'mainos- ja julkaisuoikeudet'].forEach((t, i) => w.text(32, ly + 62 + i * 28, `✓ ${t}`, { size: 13.5 }))
  w.rect(16, ly + 206, 358, 190, { fill: c.alt, stroke: 'none', r: 20 })
  w.text(32, ly + 240, 'Alennus ei koske', { size: 15, weight: 750, fill: c.ink2 })
  ;['kuukausittaista ylläpitoa', 'verkkopankkimaksuja', 'näyttöpohjaista lisälaskutusta', 'ulkopuolisia kuluja'].forEach((t, i) => w.text(32, ly + 268 + i * 28, `– ${t}`, { size: 13.5, fill: c.ink2 }))
  w.note(372, ly + 10, 4)
  w.rect(0, 1990, 390, 72, { fill: c.surf, stroke: NOTE, dash: '6 4' })
  w.btn(16, 2004, 358, 44, 'Kokoa Kunnon boosti →', { size: 15 })
  w.rect(70, 1968, 250, 18, { fill: '#ffffff', stroke: NOTE, r: 9 }); w.text(195, 1981, 'kiinteä alapalkki (näkymän alareuna)', { size: 11, weight: 600, fill: NOTE, anchor: 'middle' })
  w.rect(16, 1600, 358, 150, { r: 20 })
  w.text(32, 1640, '90 min maksuton palaveri', { size: 17, weight: 750 })
  w.para(32, 1668, 326, 'Molemmat palvelut käydään läpi kerralla. Ei sido ostamaan.', { size: 14, fill: c.ink2 })
  w.text(16, 1800, 'Referenssit ja työnäytteet', { size: 20, weight: 750 })
  ;[['Pulla Puoti', 'Danielin oma video'], ['Paateri', 'Asiakastyö']].forEach(([t, g], i) => videoCard(w, 16 + i * 166, 1820, 150, t, g, { small: true }))
  footer(w, 2280, 390, { mobile: true })
  return w.save()
}

/* ------------------------------------------------------------------ 03 konfiguraattorit */

const OKKUVA_SUMMARY = {
  title: 'Pakettisi', path: 'Digimarkkinointi',
  groups: [
    { label: 'UGC-markkinointi', lines: [['UGC-videot, 3 videota', '550 €'], ['Daniel esiintyy · 2 videota', '100 €'], ['Mainosoikeudet 6 kk · 1 video', '100 €']] },
    { label: 'Kaupallinen yhteistyö', lines: [['Yrityshaastattelu · aloitusmaksu', '250 €'], ['Rinnakkaisjulkaisu- ja mainosoik.', '100 €']] },
  ],
  total: '1 100 €',
  contingent: '0–300 € + alv / video (Yrityshaastattelu). Määräytyy IG + FB -näyttökerroista 7 pv jälkeen.',
  meeting: 'Palaveri 30 min · maksuton',
}

function okkuvaConfigDesktop() {
  const w = new W({
    file: '03a-okkuva-konfiguraattori-desktop', title: '03a Okkuva – Palvelukonfiguraattori (vaihe 3)', device: 'Desktop 1440 px', width: 1440, height: 2480, theme: 'okkuva',
    notes: [
      [1, 'H1 + ohjerivi "hinta päivittyy heti, hinnat + alv". Etenemispalkissa vaihe 3.'],
      [2, 'UGC-määrä toisensa poissulkevina kortteina, myös "Ei videoita". Videokohtainen hinta ja säästö korostettuna (R-O13). Ei esivalintaa.'],
      [3, 'Lisäpalvelut määrävalitsimilla, enintään valittu videomäärä; rajalla "+" estetty ja syy näkyvissä. Rajaus ilmoitetaan (ks. 06).'],
      [4, 'Kaupallinen yhteistyö: molemmat videotyypit valittavissa (checkbox). Oikeudet +100 €/video näkyvät vain valitulla kortilla.'],
      [5, 'Avattava selitys + esimerkkilaskuri: ei muuta valintoja eikä hintaa.'],
      [6, 'Referenssit valittujen palveluiden mukaan; paneeli piilotetaan, jos osumia ei ole.'],
      [7, 'Ristiinmyynti Kunnon boostiin – valinnat säilyvät; siirto vain painikkeesta.'],
      [8, 'Tarttuva hintayhteenveto: rivit ryhmittäin, kertaluonteinen yhteensä, myöhempi lisälaskutus erikseen katkoviivalaatikossa, palaverin kesto, ensisijainen toiminto. aria-live (viive 600 ms).'],
      [9, '"Jatka yhteenvetoon" on aina käytettävissä; puutteet näytetään virheyhteenvetona.'],
    ],
  })
  const c = w.c
  topArea(w, 'Digimarkkinointi', 'Digimarkkinointi', { step: 3 })
  w.text(100, 250, 'Kokoa digimarkkinointipaketti', { size: 44, weight: 800, font: F_OKK })
  w.text(100, 284, 'Valitse yksi tai molemmat palvelut – hinta päivittyy heti. Kaikki hinnat + alv.', { size: 16, fill: c.ink2 })
  w.note(78, 240, 1)
  w.text(100, 350, '1  UGC-markkinointi', { size: 26, weight: 800, font: F_OKK })
  w.text(100, 378, 'Lyhyet mainosvideot omiin kanaviisi. Oletuksena yrityksesi edustaja esiintyy videoilla.', { size: 14.5, fill: c.ink2 })
  choice(w, 100, 400, 185, 150, { title: 'Ei videoita', radio: true, small: true })
  choice(w, 305, 400, 185, 150, { title: '1 video', price: '200 €', desc: '200 € / video', radio: true, small: true })
  choice(w, 510, 400, 185, 150, { title: '3 videota', price: '550 €', desc: '183,33 € / video', sub: 'Säästät 50 €', radio: true, sel: true, small: true })
  choice(w, 715, 400, 185, 150, { title: '5 videota', price: '800 €', desc: '160 € / video', sub: 'Säästät 200 €', radio: true, small: true })
  w.text(100, 580, 'Tarvitsetko muun määrän? Kerro siitä palaverissa.', { size: 13.5, fill: c.ink2 })
  w.note(78, 420, 2)
  w.text(100, 630, 'Lisäpalvelut UGC-videoihin', { size: 17, weight: 750 })
  stepper(w, 100, 648, 800, { label: 'Daniel esiintyy videoissa', sub: '+50 € / video', value: 2, max: 3, total: '100 €' })
  stepper(w, 100, 724, 800, { label: 'Mainosoikeudet 6 kk', sub: '+100 € / video', value: 1, max: 3, total: '100 €' })
  w.note(78, 670, 3)
  w.text(100, 860, '2  Kaupallinen yhteistyö', { size: 26, weight: 800, font: F_OKK })
  w.para(100, 888, 800, 'Video julkaistaan Danielin Instagram-, Facebook- ja TikTok-tileillä. Voit valita molemmat. Useampi video samaa tyyppiä? Kerro palaverissa.', { size: 14.5, fill: c.ink2 })
  choice(w, 100, 930, 390, 240, { title: 'Yrityshaastattelu', price: '250 €', desc: 'Aloitusmaksu / video + mahdollinen lisälaskutus 0–300 €.', sel: true, extra: (yy) => { w.rect(146, yy + 6, 330, 56, { fill: c.surf, stroke: c.line, r: 12 }); w.check(160, yy + 24, true, { s: 18 }); w.text(188, yy + 30, 'Rinnakkaisjulkaisu- ja', { size: 13, weight: 650 }); w.text(188, yy + 48, 'mainosoikeudet 6 kk  +100 €', { size: 13, weight: 650 }) } })
  choice(w, 510, 930, 390, 240, { title: 'Kohde-esittely', price: '250 €', desc: 'Aloitusmaksu / video + mahdollinen lisälaskutus 0–300 €.' })
  w.note(78, 950, 4)
  w.rect(100, 1200, 800, 330, { r: 22 })
  w.text(124, 1238, 'Näin näyttöpohjainen lisälaskutus muodostuu ▾', { size: 17, weight: 750 })
  ;[['Näyttökerrat / video', 'Lisä'], ['Alle 20 000', '0 €'], ['20 000–49 999', '100 €'], ['50 000–69 999', '200 €'], ['≥ 70 000', '300 €']].forEach((r, i) => { w.rect(124, 1258 + i * 40, 360, 40, { fill: i === 0 ? c.alt : i === 2 ? c.sel : c.surf, stroke: c.line }); w.text(140, 1284 + i * 40, r[0], { size: 13.5, weight: i === 0 ? 700 : 400 }); w.text(470, 1284 + i * 40, r[1], { size: 13.5, weight: 700, anchor: 'end' }) })
  w.text(124, 1480, 'IG + FB orgaaniset näyttökerrat 7 pv. TikTok ei vaikuta.', { size: 12.5, fill: c.ink2 })
  w.text(124, 1500, 'Daniel toimittaa tilastot kuvakaappauksina.', { size: 12.5, fill: c.ink2 })
  w.text(510, 1284, 'Esimerkkilaskuri – ei ennuste', { size: 14, weight: 700 })
  field(w, 510, 1296, 200, 'Näyttökerrat', { value: '35 000' })
  w.line(510, 1396, 876, 1396, { stroke: c.line, sw: 4 }); w.line(510, 1396, 640, 1396, { stroke: c.acc, sw: 4 }); w.circle(640, 1396, 9, { fill: c.acc, stroke: '#fff', sw: 2 })
  w.rect(510, 1420, 366, 50, { fill: c.sel, stroke: 'none', r: 12 })
  w.text(526, 1451, 'Lisälaskutus olisi 100 € + alv', { size: 14, weight: 700 })
  w.text(510, 1494, 'Ei muuta valintojasi eikä yhteenvedon hintaa.', { size: 12, fill: c.ink2 })
  w.note(78, 1220, 5)
  w.text(100, 1580, 'Työnäytteitä valitsemiisi palveluihin', { size: 18, weight: 750 })
  ;[['Pulla Puoti', 'Työnäyte · Danielin oma video'], ['Paateri', 'Työnäyte · Asiakastyö'], ['Herkkupaja', 'Työnäyte · Danielin oma'], ['Turtiaisen kioski', 'Työnäyte · Asiakastyö']].forEach(([t, g], i) => videoCard(w, 100 + i * 205, 1600, 185, t, g, { small: true }))
  w.note(78, 1600, 6)
  const xy = 2000
  w.rect(100, xy, 800, 160, { fill: '#ffffff', stroke: c.line, r: 22 })
  w.rect(100, xy, 180, 160, { fill: '#141318', stroke: 'none', r: 22 })
  w.text(190, xy + 88, 'H × O', { size: 18, weight: 700, fill: '#ece8f2', anchor: 'middle' })
  w.text(304, xy + 48, 'Tarvitsetko myös verkkosivut?', { size: 19, weight: 750 })
  w.para(304, xy + 76, 560, 'Kunnon boostina saat −20 % kaikista kertaluonteisista hinnoista. Valintasi säilyvät.', { size: 14, fill: c.ink2 })
  w.btn(304, xy + 102, 250, 42, 'Siirry Kunnon boostiin →', { kind: 'secondary', size: 14 })
  w.note(78, xy + 20, 7)
  w.btn(100, 2210, 180, 52, '← Takaisin', { kind: 'secondary' })
  w.text(300, 2242, 'Tyhjennä valinnat', { size: 13, fill: c.acc, deco: 'underline' })
  w.btn(620, 2210, 280, 52, 'Jatka yhteenvetoon →')
  w.note(598, 2236, 9)
  summaryPanel(w, 940, 330, 400, OKKUVA_SUMMARY)
  w.text(1140, 318, '↕ tarttuva (sticky) paneeli', { size: 11, weight: 600, fill: NOTE, anchor: 'middle' })
  w.note(1352, 350, 8)
  footer(w, 2320)
  return w.save()
}

function configMobile({ file, title, theme, h1, font, sections, total, monthly, notes, height, barNote = 1 }) {
  const w = new W({ file, title, device: 'Mobiili 390 px', width: 390, height, theme, mobile: true, notes })
  const c = w.c
  topArea(w, '', title.includes('Okkuva') ? 'Digimarkkinointi' : title.includes('Hades') ? 'Verkkosivut' : 'Kunnon boosti', { mobile: true, step: 3 })
  w.para(16, 170, 350, h1, { size: 28, weight: 800, font, lh: 34 })
  w.text(16, 236, 'Hinta päivittyy heti. Kaikki hinnat + alv.', { size: 13.5, fill: c.ink2 })
  let y = 270
  for (const s of sections) y = s(w, y) + 24
  w.btn(16, y, 170, 48, '← Takaisin', { kind: 'secondary', size: 14 })
  w.btn(196, y, 178, 48, 'Jatka →', { size: 15 })
  footer(w, y + 80, 390, { mobile: true })
  w.height = y + 260
  w.rect(0, 772, 390, 72, { fill: c.surf, stroke: c.line })
  mobileBar(w, 772, total, monthly, { label: 'kiinteä alapalkki – näkymän alareunassa aina (sisällölle varattu tila)' })
  w.note(20, 772, barNote)
  return w.save()
}

function okkuvaConfigMobile() {
  return configMobile({
    file: '03a-okkuva-konfiguraattori-mobiili', title: '03a Okkuva – Palvelukonfiguraattori (vaihe 3)', theme: 'okkuva', h1: 'Kokoa digimarkkinointipaketti', font: F_OKK, total: '1 100 € + alv', monthly: 'lisälaskutus 0–300 € / video', height: 2520,
    notes: [
      [1, 'Kiinteä alapalkki: kertaluonteinen summa, ehdollinen lisälaskutus, "Erittely" (avaa bottom sheetin, ks. 03d) ja "Jatka". Palkki ei peitä sisältöä: sisällön alle varataan sen korkeus ja fokus ei jää piiloon (WCAG 2.4.11).'],
      [2, 'UGC-määrä 2 × 2 -ruudukossa; "Ei videoita" mukana.'],
      [3, 'Määrävalitsimet täysleveinä, painikkeet 44 px.'],
      [4, 'Yhteistyökortit allekkain; oikeudet sisäkkäin valitulla kortilla.'],
      [5, 'Selitys ja laskuri avattavana osiona.'],
    ],
    sections: [
      (w, y) => {
        w.text(16, y + 20, '1  UGC-markkinointi', { size: 20, weight: 800, font: F_OKK })
        choice(w, 16, y + 40, 172, 110, { title: 'Ei videoita', radio: true, small: true })
        choice(w, 202, y + 40, 172, 110, { title: '1 video', price: '200 €', radio: true, small: true })
        choice(w, 16, y + 164, 172, 120, { title: '3 videota', price: '550 €', sub: 'Säästät 50 €', radio: true, sel: true, small: true })
        choice(w, 202, y + 164, 172, 120, { title: '5 videota', price: '800 €', sub: 'Säästät 200 €', radio: true, small: true })
        w.note(372, y + 50, 2)
        return y + 290
      },
      (w, y) => {
        w.rect(16, y, 358, 120, { r: 14 })
        w.text(32, y + 30, 'Daniel esiintyy · +50 € / video', { size: 14, weight: 650 })
        ;['−', '2', '+'].forEach((t, i) => { w.rect(32 + i * 60, y + 48, 50, 44, { fill: w.c.surf, stroke: w.c.ink3, r: 12 }); w.text(57 + i * 60, y + 76, t, { size: 17, weight: 700, anchor: 'middle' }) })
        w.text(222, y + 76, '/ 3 videota', { size: 12, fill: w.c.ink2 }); w.text(358, y + 76, '100 €', { size: 14, weight: 700, anchor: 'end' })
        w.rect(16, y + 132, 358, 120, { r: 14 })
        w.text(32, y + 162, 'Mainosoikeudet 6 kk · +100 € / video', { size: 14, weight: 650 })
        ;['−', '1', '+'].forEach((t, i) => { w.rect(32 + i * 60, y + 180, 50, 44, { fill: w.c.surf, stroke: w.c.ink3, r: 12 }); w.text(57 + i * 60, y + 208, t, { size: 17, weight: 700, anchor: 'middle' }) })
        w.text(222, y + 208, '/ 3 videota', { size: 12, fill: w.c.ink2 }); w.text(358, y + 208, '100 €', { size: 14, weight: 700, anchor: 'end' })
        w.note(372, y + 10, 3)
        return y + 252
      },
      (w, y) => {
        w.text(16, y + 20, '2  Kaupallinen yhteistyö', { size: 20, weight: 800, font: F_OKK })
        choice(w, 16, y + 40, 358, 190, { title: 'Yrityshaastattelu', price: '250 €', desc: 'Aloitusmaksu / video + 0–300 € näyttöjen mukaan.', sel: true, small: true, extra: (yy) => { w.check(62, yy + 10, true, { s: 18 }); w.text(90, yy + 24, 'Oikeudet 6 kk  +100 €', { size: 13, weight: 650 }) } })
        choice(w, 16, y + 246, 358, 120, { title: 'Kohde-esittely', price: '250 €', desc: 'Aloitusmaksu / video.', small: true })
        w.note(372, y + 50, 4)
        return y + 366
      },
      (w, y) => {
        w.rect(16, y, 358, 60, { r: 14 })
        w.text(32, y + 36, 'Näin lisälaskutus muodostuu ▸', { size: 15, weight: 700 })
        w.note(372, y + 10, 5)
        w.text(16, y + 100, 'Työnäytteitä valintoihisi', { size: 16, weight: 750 })
        ;[['Pulla Puoti', 'Työnäyte'], ['Paateri', 'Työnäyte']].forEach(([t, g], i) => videoCard(w, 16 + i * 166, y + 116, 150, t, g, { small: true }))
        return y + 440
      },
    ],
  })
}

function hadesConfigDesktop() {
  const w = new W({
    file: '03b-hades-konfiguraattori-desktop', title: '03b Hades Design – Palvelukonfiguraattori (vaihe 3)', device: 'Desktop 1440 px', width: 1440, height: 2420, theme: 'hades',
    notes: [
      [1, 'Verkkosivujen tyyppi: pakollinen, toisensa poissulkevat radiokortit; "Suosittu" merkintänä – ei esivalintaa (OP-08, R-G13).'],
      [2, 'Lisäpalvelut checkbox-kortteina; monikielisyys määrävalitsimella (0–10, sis. käännökset).'],
      [3, 'Maksutavat ilmestyvät vain verkkokaupan kanssa (animoitu esiin + ilmoitus). Korttimaksu oletuksena (0 €/kk), verkkopankki +25 €/kk, molemmat sallittu. Tapahtumakulut erikseen.'],
      [4, 'Ylläpito valinnainen, ei esivalittu. Hinta 70 €/kk, koska verkkokauppa on valittu – muutos kerrotaan. Sisältää / ei sisällä näkyvissä.'],
      [5, 'Ilman ylläpitoa: hosting sovitaan erikseen, ei laskettuun hintaan; verkkotunnus asiakkaan (aina näkyvä selite).'],
      [6, 'Ristiinmyynti lepäävistä valinnoista: aiemmin valitut 3 UGC-videota → "Kunnon boostina säästäisit 450 €" (laskettu moottorilla, P-S02). Ei vaikuta tämän polun hintaan.'],
      [7, 'Yhteenveto: kertaluonteiset ja kuukausittaiset erikseen, huomautukset, palaveri 60 min.'],
    ],
  })
  const c = w.c
  topArea(w, 'Verkkosivut', 'Verkkosivut', { step: 3 })
  w.text(100, 252, 'Kokoa verkkosivupaketti', { size: 44, weight: 600, font: F_HAD })
  w.text(100, 286, 'Valitse sivuston laajuus ja tarvitsemasi lisät – hinta päivittyy heti. Kaikki hinnat + alv.', { size: 16, fill: c.ink2 })
  w.text(100, 350, '1  Verkkosivujen tyyppi', { size: 26, weight: 600, font: F_HAD })
  w.badge(420, 332, 'pakollinen', { kind: 'soft', size: 12 })
  choice(w, 100, 380, 390, 190, { title: 'Yksisivuiset', price: '800 €', desc: '[Luonnos] Kaikki olennainen yhdellä selkeällä sivulla.', radio: true })
  choice(w, 510, 380, 390, 190, { title: 'Monisivuiset', price: '1 000 €', desc: '[Luonnos] Omat sivut palveluille ja sisällöille.', radio: true, sel: true, badge: 'Suosittu' })
  w.note(78, 400, 1)
  w.text(100, 630, '2  Lisäpalvelut', { size: 26, weight: 600, font: F_HAD })
  choice(w, 100, 656, 390, 130, { title: 'Ajanvarauskalenteri + hallintapaneeli', price: '+400 €', desc: 'Asiakkaat varaavat ajan sivuiltasi.', small: true })
  choice(w, 510, 656, 390, 130, { title: 'Verkkokauppa + hallintapaneeli', price: '+500 €', desc: 'Myy tuotteita; hallinnoit kauppaa itse.', sel: true, small: true })
  choice(w, 100, 806, 390, 130, { title: 'Analytiikka', price: '+100 €', desc: 'Kävijämittaus sivustollesi.', small: true })
  w.rect(510, 806, 390, 130, { r: 18 })
  w.text(530, 840, 'Monikielisyys · sis. käännökset', { size: 14, weight: 700 })
  w.text(530, 862, '+100 € / lisäkieli', { size: 12.5, fill: c.ink2 })
  ;['−', '2', '+'].forEach((t, i) => { w.rect(530 + i * 56, 878, 46, 40, { fill: c.surf, stroke: c.ink3, r: 12 }); w.text(553 + i * 56, 904, t, { size: 16, weight: 700, anchor: 'middle' }) })
  w.text(880, 904, '200 €', { size: 15, weight: 700, anchor: 'end' })
  w.note(78, 676, 2)
  w.rect(100, 960, 800, 210, { fill: c.surf, stroke: c.acc, r: 18 })
  w.rect(100, 960, 6, 210, { fill: c.acc, stroke: 'none' })
  w.text(126, 994, 'Verkkokaupan maksutavat', { size: 17, weight: 750 })
  w.text(126, 1016, 'Näkyy, koska valitsit verkkokaupan.', { size: 12.5, fill: c.ink2 })
  choice(w, 126, 1032, 360, 84, { title: 'Korttimaksut', price: '0 €/kk', sel: true, small: true, sub: 'oletus' })
  choice(w, 510, 1032, 370, 84, { title: 'Suomalaiset verkkopankit', price: '+25 €/kk', sel: true, small: true })
  w.text(126, 1148, 'Maksupalveluntarjoajan tapahtumakohtaiset kulut ilmoitetaan erikseen.', { size: 12.5, fill: c.ink2 })
  w.note(78, 980, 3)
  w.text(100, 1230, '3  Ylläpito', { size: 26, weight: 600, font: F_HAD })
  w.badge(232, 1212, 'valinnainen · suositeltu', { kind: 'soft', size: 12 })
  choice(w, 100, 1256, 800, 260, { title: 'Ylläpito ja automaattiset Facebook-päivitykset', price: '70 €/kk', sub: '70 €/kk, koska valitsit verkkokaupan (ilman verkkokauppaa 30 €/kk)', sel: true, extra: (yy) => {
    ;['✓ Tekninen ylläpito ja tuki', '✓ Automaattiset Facebook-päivitykset', '✓ Tavalliset teksti- ja kuvamuutokset', '✓ Hosting'].forEach((t, i) => w.text(146, yy + 4 + i * 26, t, { size: 13.5 }))
    ;['– Laajemmat uudistukset hinnoitellaan erikseen', '– Verkkokaupan tuotetiedot päivität itse', '  (apu teknisissä ongelmissa)'].forEach((t, i) => w.text(500, yy + 4 + i * 26, t, { size: 13.5, fill: c.ink2 }))
  } })
  w.note(78, 1276, 4)
  w.para(100, 1546, 800, 'Ilman ylläpitoa hosting sovitaan erikseen, eikä se sisälly laskettuun hintaan. Verkkotunnuksen maksat itse.', { size: 13.5, fill: c.ink2 })
  w.note(78, 1542, 5)
  w.text(100, 1610, 'Referenssit valintoihisi', { size: 18, weight: 750 })
  siteCard(w, 100, 1626, 390, 280, 'Pielisen Lumo', 'Kulttuuriseura')
  siteCard(w, 510, 1626, 390, 280, 'Kuljetus Jumppanen', 'Kuljetus Jumppanen Oy')
  const xy = 1940
  w.rect(100, xy, 800, 170, { fill: '#fffaf3', stroke: '#cbbfb1', r: 22 })
  w.as('okkuva', () => {
    w.text(124, xy + 44, 'Sinulla on valittuna myös: 3 UGC-videota', { size: 18, weight: 750 })
    w.para(124, xy + 72, 740, 'Yhdistämällä Kunnon boostiksi säästäisit 450 € (−20 % kaikista kertaluonteisista). Valinnat säilyvät.', { size: 14, fill: '#58544f' })
    w.btn(124, xy + 106, 260, 44, 'Siirry Kunnon boostiin →', { kind: 'secondary', size: 14 })
  })
  w.note(78, xy + 20, 6)
  w.btn(100, 2150, 180, 52, '← Takaisin', { kind: 'secondary' })
  w.btn(620, 2150, 280, 52, 'Jatka yhteenvetoon →')
  summaryPanel(w, 940, 330, 400, {
    title: 'Pakettisi', path: 'Verkkosivut',
    groups: [{ label: 'Verkkosivut', lines: [['Monisivuiset verkkosivut', '1 000 €'], ['Verkkokauppa ja hallintapaneeli', '500 €'], ['Monikielisyys · 2 lisäkieltä', '200 €']] }],
    total: '1 700 €',
    monthly: { lines: [['Ylläpito: sivut ja verkkokauppa', '70 €/kk'], ['Korttimaksujen integraatio', '0 €/kk'], ['Suomalaiset verkkopankkimaksut', '25 €/kk']], total: '95 €/kk' },
    notes: ['Maksupalvelun tapahtumakulut erikseen', 'Verkkotunnus asiakkaan oma kulu'],
    meeting: 'Palaveri 60 min · maksuton',
  })
  w.note(1352, 350, 7)
  footer(w, 2260)
  return w.save()
}

function hadesConfigMobile() {
  return configMobile({
    file: '03b-hades-konfiguraattori-mobiili', title: '03b Hades Design – Palvelukonfiguraattori (vaihe 3)', theme: 'hades', h1: 'Kokoa verkkosivupaketti', font: F_HAD, total: '1 700 € + alv', monthly: '+ 95 €/kk + alv', height: 2420,
    notes: [
      [1, 'Alapalkissa kertaluonteinen ja kuukausihinta; erittely bottom sheetissä.'],
      [2, 'Tyyppi pakollinen, "Suosittu" merkintänä.'],
      [3, 'Lisäpalvelut listana; monikielisyyden määrävalitsin.'],
      [4, 'Maksutavat näkyvät vain verkkokaupan kanssa.'],
      [5, 'Ylläpidon taso päivittyy verkkokaupan mukaan + ilmoitus; hosting-selite.'],
    ],
    sections: [
      (w, y) => {
        w.text(16, y + 20, '1  Verkkosivujen tyyppi', { size: 20, weight: 600, font: F_HAD })
        choice(w, 16, y + 40, 358, 96, { title: 'Yksisivuiset', price: '800 €', radio: true, small: true })
        choice(w, 16, y + 160, 358, 96, { title: 'Monisivuiset', price: '1 000 €', radio: true, sel: true, badge: 'Suosittu', small: true })
        w.note(372, y + 50, 2)
        return y + 256
      },
      (w, y) => {
        w.text(16, y + 20, '2  Lisäpalvelut', { size: 20, weight: 600, font: F_HAD })
        choice(w, 16, y + 36, 358, 70, { title: 'Ajanvaraus + paneeli', price: '+400 €', small: true })
        choice(w, 16, y + 114, 358, 70, { title: 'Verkkokauppa + paneeli', price: '+500 €', sel: true, small: true })
        choice(w, 16, y + 192, 358, 70, { title: 'Analytiikka', price: '+100 €', small: true })
        w.rect(16, y + 270, 358, 100, { r: 16 })
        w.text(32, y + 298, 'Monikielisyys · +100 € / kieli', { size: 14, weight: 650 })
        ;['−', '2', '+'].forEach((t, i) => { w.rect(32 + i * 60, y + 312, 50, 44, { fill: w.c.surf, stroke: w.c.ink3, r: 12 }); w.text(57 + i * 60, y + 340, t, { size: 17, weight: 700, anchor: 'middle' }) })
        w.text(358, y + 340, '200 €', { size: 14, weight: 700, anchor: 'end' })
        w.note(372, y + 40, 3)
        return y + 370
      },
      (w, y) => {
        w.rect(16, y, 358, 200, { fill: w.c.surf, stroke: w.c.acc, r: 16 })
        w.text(32, y + 30, 'Verkkokaupan maksutavat', { size: 15, weight: 750 })
        choice(w, 32, y + 48, 326, 60, { title: 'Korttimaksut', price: '0 €/kk', sel: true, small: true })
        choice(w, 32, y + 118, 326, 60, { title: 'Verkkopankit', price: '+25 €/kk', sel: true, small: true })
        w.note(372, y + 10, 4)
        return y + 200
      },
      (w, y) => {
        w.text(16, y + 20, '3  Ylläpito (valinnainen)', { size: 20, weight: 600, font: F_HAD })
        choice(w, 16, y + 36, 358, 170, { title: 'Ylläpito + FB-päivitykset', price: '70 €/kk', sub: '70 €/kk, koska valitsit verkkokaupan', desc: 'Tekninen ylläpito ja tuki, automaattiset päivitykset, teksti- ja kuvamuutokset, hosting.', sel: true, small: true })
        w.para(16, y + 232, 358, 'Ilman ylläpitoa hosting sovitaan erikseen. Verkkotunnus asiakkaan.', { size: 12.5, fill: w.c.ink2 })
        w.note(372, y + 40, 5)
        return y + 260
      },
    ],
  })
}

function boostConfigDesktop() {
  const w = new W({
    file: '03c-kunnon-boosti-konfiguraattori-desktop', title: '03c Kunnon boosti – Palvelukonfiguraattori (vaihe 3)', device: 'Desktop 1440 px', width: 1440, height: 2380, theme: 'duo',
    notes: [
      [1, 'Bundle-ehtorivi: ikonit + teksti. Molemmat ehdot täyttyvät → "−20 % voimassa".'],
      [2, 'Verkkosivuosiot Hades-brändipinnalla (obsidiaani). "Poista verkkosivupalvelut" ryhmätoimintona (kumottavissa).'],
      [3, 'Digimarkkinointi Okkuva-brändipinnalla (kerma). Samat ohjaimet kuin Okkuva-polulla.'],
      [4, 'Kuukausipalvelut viimeisenä – ei alennusta, kerrotaan yhteenvedossa.'],
      [5, 'Yhteenveto: normaalihinta (todellinen summa), alennus euroina vihreällä miinusmerkillä, kertaluonteinen yhteensä, "Säästät 410 €", kuukausimaksut erikseen "ei alennusta", palaveri 90 min. = P-B01.'],
      [6, 'Tilaesimerkki OP-17: Okkuvan palvelut poistettu → ilmoitus, alennus pois heti, kaksi toimintoa, ei automaattista siirtoa. "Jatka" näyttää virheen eikä etene.'],
    ],
  })
  const c = w.c
  topArea(w, 'Kunnon boosti', 'Kunnon boosti', { step: 3 })
  w.text(100, 252, 'Kokoa Kunnon boosti', { size: 44, weight: 800, font: F_OKK })
  w.text(100, 286, 'Verkkosivut + vähintään yksi Okkuvan palvelu = −20 % kaikista kertaluonteisista hinnoista.', { size: 16, fill: c.ink2 })
  notice(w, 100, 306, 800, 'ok', '✓ Verkkosivut valittu   ·   ✓ Okkuvan palvelu valittu   →   Kunnon boosti −20 % voimassa')
  w.note(78, 324, 1)
  w.as('hades', () => {
    w.rect(100, 380, 800, 470, { fill: '#141318', stroke: '#5a5464', r: 26 })
    w.text(128, 424, '1  Verkkosivut', { size: 24, weight: 600, font: F_HAD })
    w.text(872, 424, 'Poista verkkosivupalvelut', { size: 13, fill: '#ff8a50', anchor: 'end', deco: 'underline' })
    choice(w, 128, 446, 360, 140, { title: 'Yksisivuiset', price: '800 €', desc: 'Yksi selkeä sivu.', radio: true, small: true })
    choice(w, 512, 446, 360, 140, { title: 'Monisivuiset', price: '1 000 €', desc: 'Omat sivut palveluille.', radio: true, sel: true, badge: 'Suosittu', small: true })
    w.text(128, 622, '2  Lisäpalvelut', { size: 24, weight: 600, font: F_HAD })
    choice(w, 128, 640, 180, 90, { title: 'Ajanvaraus', desc: '+400 €', small: true })
    choice(w, 320, 640, 180, 90, { title: 'Verkkokauppa', desc: '+500 €', sel: true, small: true })
    choice(w, 512, 640, 180, 90, { title: 'Analytiikka', desc: '+100 €', small: true })
    choice(w, 704, 640, 168, 90, { title: 'Kielet: 0', desc: '+100 € / kieli', small: true })
    w.text(128, 780, 'Verkkokaupan maksutavat ja ylläpito: osio 4.', { size: 13, fill: '#c3bdcd' })
  })
  w.note(78, 400, 2)
  w.as('okkuva', () => {
    w.rect(100, 880, 800, 560, { fill: '#fffaf3', stroke: '#cbbfb1', r: 26 })
    w.text(128, 926, '3  Digimarkkinointi', { size: 24, weight: 800, font: F_OKK })
    w.text(128, 956, 'UGC-markkinointi', { size: 16, weight: 700 })
    choice(w, 128, 970, 176, 110, { title: 'Ei videoita', radio: true, small: true })
    choice(w, 316, 970, 176, 110, { title: '1 video', price: '200 €', radio: true, small: true })
    choice(w, 504, 970, 176, 110, { title: '3 videota', price: '550 €', sub: 'Säästät 50 €', radio: true, sel: true, small: true })
    choice(w, 692, 970, 180, 110, { title: '5 videota', price: '800 €', sub: 'Säästät 200 €', radio: true, small: true })
    stepper(w, 128, 1096, 744, { label: 'Daniel esiintyy videoissa', sub: '+50 € / video', value: 0, max: 3, total: '0 €' })
    stepper(w, 128, 1170, 744, { label: 'Mainosoikeudet 6 kk', sub: '+100 € / video', value: 0, max: 3, total: '0 €' })
    w.text(128, 1270, 'Kaupallinen yhteistyö', { size: 16, weight: 700 })
    choice(w, 128, 1284, 360, 120, { title: 'Yrityshaastattelu', price: '250 €', desc: 'Aloitusmaksu / video', small: true })
    choice(w, 512, 1284, 360, 120, { title: 'Kohde-esittely', price: '250 €', desc: 'Aloitusmaksu / video', small: true })
  })
  w.note(78, 900, 3)
  w.text(100, 1490, '4  Kuukausipalvelut', { size: 24, weight: 800 })
  w.text(100, 1516, 'Kunnon boosti -alennus ei koske kuukausimaksuja.', { size: 14, fill: c.ink2 })
  choice(w, 100, 1534, 390, 150, { title: 'Ylläpito + FB-päivitykset', price: '70 €/kk', sub: 'verkkokaupan kanssa 70 €/kk', desc: 'Tekninen ylläpito ja tuki, päivitykset, muutokset, hosting.', sel: true, small: true })
  choice(w, 510, 1534, 390, 150, { title: 'Verkkokaupan maksutavat', small: true, extra: (yy) => { w.check(556, yy - 20, true, { s: 18 }); w.text(584, yy - 6, 'Korttimaksut 0 €/kk', { size: 13 }); w.check(556, yy + 10, true, { s: 18 }); w.text(584, yy + 24, 'Verkkopankit +25 €/kk', { size: 13 }) } })
  w.note(78, 1500, 4)
  w.btn(100, 1720, 180, 52, '← Takaisin', { kind: 'secondary' })
  w.btn(620, 1720, 280, 52, 'Jatka yhteenvetoon →')
  summaryPanel(w, 940, 380, 400, {
    title: 'Pakettisi', path: 'Kunnon boosti',
    groups: [{ label: 'Verkkosivut · Hades Design', lines: [['Monisivuiset verkkosivut', '1 000 €'], ['Verkkokauppa ja hallintapaneeli', '500 €']] }, { label: 'Digimarkkinointi · Okkuva', lines: [['UGC-videot, 3 videota', '550 €']] }],
    subtotal: '2 050 €', discount: '−410 €', total: '1 640 €', saving: 'Säästät 410 €',
    monthly: { lines: [['Ylläpito: sivut ja verkkokauppa', '70 €/kk'], ['Korttimaksujen integraatio', '0 €/kk'], ['Suomalaiset verkkopankkimaksut', '25 €/kk']], total: '95 €/kk' },
    notes: ['Kuukausimaksuihin ei alennusta'],
    meeting: 'Palaveri 90 min · maksuton',
  })
  w.note(1352, 400, 5)
  const sy = 1830
  w.rect(80, sy, 1280, 520, { fill: 'none', stroke: NOTE, r: 20, dash: '8 6' })
  w.text(100, sy + 34, 'TILAESIMERKKI: Okkuvan palvelut poistettu (OP-17)', { size: 15, weight: 800, fill: NOTE })
  notice(w, 100, sy + 56, 800, 'warn', 'Valinnoissasi ei ole enää Okkuvan palvelua, joten Kunnon boosti -alennus ei ole voimassa. Lisää vähintään yksi Okkuvan palvelu tai jatka pelkillä verkkosivuilla – valintasi säilyvät.', [['Lisää Okkuvan palvelu', 'secondary'], ['Jatka pelkillä verkkosivuilla →', 'secondary']])
  notice(w, 100, sy + 210, 800, 'err', 'Tarkista seuraavat kohdat: Kunnon boosti edellyttää vähintään yhtä Okkuvan palvelua (linkki osioon 3).')
  w.text(100, sy + 320, '"Jatka yhteenvetoon" painettu → virheyhteenveto, ei siirtymää. Asiakas pysyy samalla sivulla.', { size: 14, fill: c.ink2 })
  summaryPanel(w, 940, sy + 56, 400, {
    title: 'Pakettisi', path: 'Kunnon boosti',
    groups: [{ label: 'Verkkosivut · Hades Design', lines: [['Monisivuiset verkkosivut', '1 000 €'], ['Verkkokauppa ja hallintapaneeli', '500 €']] }],
    subtotal: '1 500 €', discount: 'ei voimassa', discountLabel: 'Kunnon boosti −20 %', discountOff: true, total: '1 500 €',
    meeting: 'Palaveri 90 min · maksuton',
  })
  w.note(78, sy + 20, 6)
  return w.save()
}

function boostConfigMobile() {
  return configMobile({
    file: '03c-kunnon-boosti-konfiguraattori-mobiili', title: '03c Kunnon boosti – Palvelukonfiguraattori (vaihe 3)', theme: 'duo', h1: 'Kokoa Kunnon boosti', font: F_OKK, total: '1 640 € + alv', monthly: '−410 € · + 95 €/kk', height: 2420, barNote: 3,
    notes: [
      [1, 'Ehtorivi heti otsikon alla.'],
      [2, 'Verkkosivuosio obsidiaanipaneelissa, digimarkkinointi kermapaneelissa – brändit rinnakkain myös mobiilissa.'],
      [3, 'Alapalkissa alennuksen euromäärä näkyy jo tiiviissä tilassa; erittely ks. 03d.'],
    ],
    sections: [
      (w, y) => { notice(w, 16, y, 358, 'ok', '✓ Verkkosivut · ✓ Okkuvan palvelu → −20 % voimassa'); w.note(372, y + 10, 1); return y + 70 },
      (w, y) => {
        w.as('hades', () => {
          w.rect(16, y, 358, 470, { fill: '#141318', stroke: '#5a5464', r: 22 })
          w.text(32, y + 36, '1  Verkkosivut', { size: 20, weight: 600, font: F_HAD })
          choice(w, 32, y + 54, 326, 80, { title: 'Yksisivuiset', price: '800 €', radio: true, small: true })
          choice(w, 32, y + 160, 326, 80, { title: 'Monisivuiset', price: '1 000 €', radio: true, sel: true, badge: 'Suosittu', small: true })
          w.text(32, y + 276, '2  Lisäpalvelut', { size: 18, weight: 600, font: F_HAD })
          choice(w, 32, y + 290, 326, 60, { title: 'Verkkokauppa', price: '+500 €', sel: true, small: true })
          choice(w, 32, y + 360, 326, 60, { title: 'Ajanvaraus', price: '+400 €', small: true })
          w.text(32, y + 450, '+ analytiikka, kielet …', { size: 12.5, fill: '#c3bdcd' })
        })
        w.note(372, y + 10, 2)
        return y + 470
      },
      (w, y) => {
        w.as('okkuva', () => {
          w.rect(16, y, 358, 330, { fill: '#fffaf3', stroke: '#cbbfb1', r: 22 })
          w.text(32, y + 36, '3  Digimarkkinointi', { size: 20, weight: 800, font: F_OKK })
          choice(w, 32, y + 54, 156, 90, { title: '1 video', desc: '200 €', radio: true, small: true })
          choice(w, 202, y + 54, 156, 90, { title: '3 videota', desc: '550 €', radio: true, sel: true, small: true })
          choice(w, 32, y + 156, 326, 70, { title: 'Yrityshaastattelu', price: '250 €', small: true })
          choice(w, 32, y + 236, 326, 70, { title: 'Kohde-esittely', price: '250 €', small: true })
        })
        return y + 330
      },
      (w, y) => {
        w.text(16, y + 20, '4  Kuukausipalvelut', { size: 20, weight: 800 })
        choice(w, 16, y + 36, 358, 80, { title: 'Ylläpito', price: '70 €/kk', sel: true, small: true })
        choice(w, 16, y + 128, 358, 80, { title: 'Verkkopankkimaksut', price: '+25 €/kk', sel: true, small: true })
        return y + 208
      },
    ],
  })
}

function boostMobileStates() {
  const w = new W({
    file: '03d-mobiili-alapalkki-ja-erittely', title: '03d Mobiilin hintapalkki, erittely ja virheellinen bundle', device: 'Mobiili 3 × 390 px', width: 1250, height: 900, theme: 'duo',
    notes: [
      [1, 'Tiivis alapalkki: kertaluonteinen summa, alennus ja kuukausimaksu yhdellä silmäyksellä; "Erittely ▴" ja "Jatka". 64 px + turva-alue. Sisällön alle varattu tila – palkki ei peitä viimeisiä kortteja eikä fokusoitua elementtiä.'],
      [2, 'Bottom sheet (modaalinen dialogi): sama sisältö kuin desktopin sivupaneelissa. Fokus ansassa, sulkeminen Esc, sulje-painike tai alas pyyhkäisy; fokus palaa "Erittely"-painikkeeseen.'],
      [3, 'Virheellinen bundle mobiilissa: varoitus näkyy osion kohdalla ja alapalkki kertoo "alennus ei voimassa". Toiminnot: lisää Okkuvan palvelu / jatka pelkillä verkkosivuilla / kumoa.'],
    ],
  })
  const c = w.c
  const frame = (x, title) => { w.rect(x - 6, 24, 402, 856, { fill: '#1b2a44', stroke: 'none', r: 30 }); w.rect(x, 30, 390, 844, { fill: c.bg, stroke: 'none', r: 24 }); w.text(x + 195, 16, title, { size: 13, weight: 700, fill: '#1b2a44', anchor: 'middle' }) }
  frame(20, 'A · Alapalkki (tiivis)')
  w.push(`<g transform="translate(20,30)">`)
  w.text(16, 60, 'Vaihe 3/4 · Kokoa paketti', { size: 13, weight: 700 })
  choice(w, 16, 90, 358, 100, { title: '3 videota', price: '550 €', radio: true, sel: true, small: true })
  choice(w, 16, 210, 358, 100, { title: 'Yrityshaastattelu', price: '250 €', small: true })
  choice(w, 16, 330, 358, 100, { title: 'Kohde-esittely', price: '250 €', small: true })
  w.text(16, 470, '4  Kuukausipalvelut', { size: 18, weight: 800 })
  choice(w, 16, 490, 358, 90, { title: 'Ylläpito', price: '70 €/kk', sel: true, small: true })
  w.rect(16, 600, 358, 140, { fill: 'none', stroke: NOTE, dash: '5 4', r: 10 })
  w.text(195, 676, 'varattu tila palkin alla', { size: 12, fill: NOTE, anchor: 'middle' })
  mobileBar(w, 772, '1 640 € + alv', '−410 € · + 95 €/kk')
  w.push('</g>')
  w.note(417, 800, 1)
  frame(430, 'B · Erittely (bottom sheet)')
  w.push(`<g transform="translate(430,30)">`)
  w.rect(0, 0, 390, 844, { fill: '#000', stroke: 'none', op: 0.35, r: 24 })
  w.rect(0, 150, 390, 694, { fill: c.surf, stroke: 'none', r: 24 })
  w.rect(170, 162, 50, 5, { fill: c.line, stroke: 'none', r: 3 })
  w.text(20, 204, 'Hintaerittely', { size: 20, weight: 800 })
  w.text(370, 204, '✕', { size: 20, anchor: 'end' })
  ;[['VERKKOSIVUT', ''], ['Monisivuiset verkkosivut', '1 000 €'], ['Verkkokauppa', '500 €'], ['DIGIMARKKINOINTI', ''], ['UGC-videot, 3 videota', '550 €']].forEach(([a, b], i) => { w.text(20, 244 + i * 30, a, { size: a === a.toUpperCase() ? 11 : 14, weight: a === a.toUpperCase() ? 700 : 400, fill: a === a.toUpperCase() ? c.ink3 : c.ink2 }); if (b) w.text(370, 244 + i * 30, b, { size: 14, weight: 600, anchor: 'end' }) })
  w.line(20, 392, 370, 392)
  w.text(20, 420, 'Normaalihinta', { size: 14 }); w.text(370, 420, '2 050 €', { size: 14, weight: 600, anchor: 'end' })
  w.text(20, 448, 'Kunnon boosti −20 %', { size: 14, weight: 650, fill: c.ok }); w.text(370, 448, '−410 €', { size: 14, weight: 700, fill: c.ok, anchor: 'end' })
  w.text(20, 486, 'Kertaluonteinen', { size: 15, weight: 700 }); w.text(370, 490, '1 640 € + alv', { size: 24, weight: 800, anchor: 'end' })
  w.rect(12, 510, 366, 130, { fill: c.alt, stroke: 'none', r: 14 })
  w.text(26, 540, 'Ylläpito 70 €/kk', { size: 13, fill: c.ink2 }); w.text(26, 566, 'Korttimaksut 0 €/kk', { size: 13, fill: c.ink2 }); w.text(26, 592, 'Verkkopankkimaksut 25 €/kk', { size: 13, fill: c.ink2 })
  w.text(26, 624, 'Kuukausittain (ei alennusta)', { size: 13.5, weight: 700 }); w.text(364, 624, '95 €/kk', { size: 15, weight: 800, anchor: 'end' })
  w.text(20, 676, 'Palaveri 90 min · maksuton', { size: 13, fill: c.ink2 })
  w.btn(20, 700, 350, 50, 'Jatka yhteenvetoon →')
  w.push('</g>')
  w.note(417, 240, 2)
  frame(840, 'C · Virheellinen bundle')
  w.push(`<g transform="translate(840,30)">`)
  w.text(16, 60, 'Vaihe 3/4 · Kokoa paketti', { size: 13, weight: 700 })
  notice(w, 16, 84, 358, 'warn', 'Okkuvan palvelu puuttuu – Kunnon boosti -alennus ei ole voimassa. Valintasi säilyvät.', [['Lisää palvelu', 'secondary'], ['Jatka verkkosivuilla →', 'secondary']])
  w.text(16, 270, 'Kumoa poisto (10 s)', { size: 13, weight: 600, fill: c.acc, deco: 'underline' })
  w.as('okkuva', () => { w.rect(16, 300, 358, 300, { fill: '#fffaf3', stroke: '#cbbfb1', r: 22 }); w.text(32, 336, '3  Digimarkkinointi', { size: 20, weight: 800, font: F_OKK }); choice(w, 32, 356, 156, 90, { title: '1 video', desc: '200 €', radio: true, small: true }); choice(w, 202, 356, 156, 90, { title: '3 videota', desc: '550 €', radio: true, small: true }) })
  mobileBar(w, 772, '1 500 € + alv', 'alennus ei voimassa · + 95 €/kk')
  w.push('</g>')
  w.note(828, 150, 3)
  return w.save()
}

/* ------------------------------------------------------------------ 04 yhteenveto */

function summaryDesktop() {
  const w = new W({
    file: '04-yhteenveto-ja-palaveripyynto-desktop', title: '04 Yhteenveto ja palaveripyyntö (vaihe 4)', device: 'Desktop 1440 px', width: 1440, height: 2120, theme: 'duo',
    notes: [
      [1, 'Palveluvalintasi: täysi erittely (palvelukohtaiset hinnat, normaalihinta, alennus euroina, kertaluonteinen, kuukausimaksut, mahdollinen lisälaskutus erikseen). "Muokkaa valintoja" palaa vaiheeseen 3 – mitään ei menetetä.'],
      [2, 'Kalenteri: ma–la, sunnuntait ja menneet estetty (myös syy ruudunlukijalle), tänään rengas, huomisesta +30 pv. Arkipyhät valittavissa. APG-ruudukko.'],
      [3, 'Aloitusajat 8.00–18.00 radioina; teksti näyttää koko välin polun keston mukaan (bundle 90 min: 18.00–19.30).'],
      [4, 'Valittu aika tekstinä (aria-live) + "Suomen aikaa" + "ei vielä vahvistettu – Teams-kutsu erikseen".'],
      [5, 'Yhteystiedot: 4 pakollista, 2 valinnaista (merkitty). Näkyvät labelit, autocomplete, virheet kentän alla + yhteenveto.'],
      [6, 'Vakuutukset ennen painiketta: maksuton, ei sido, aika vahvistetaan Teams-kutsulla, vahvistus sähköpostiin. Tietosuojaviite (ei suostumusruutua).'],
      [7, 'Toimintakehote "Varaa maksuton palaveri". Turnstile näkymättömänä. Lähetystilat: Lähetetään… / kestää hetken / epävarma + Yritä uudelleen.'],
      [8, 'Tarttuva kooste: polku, summat, valittu aika ja kesto. Ei toista lähetyspainiketta.'],
    ],
  })
  const c = w.c
  topArea(w, 'Kunnon boosti', 'Muokkaa valintoja', { step: 4 })
  w.text(100, 252, 'Yhteenveto ja palaveripyyntö', { size: 44, weight: 800 })
  w.text(100, 286, 'Tarkista valintasi, valitse aika ja lähetä pyyntö. Palaveri on maksuton.', { size: 16, fill: c.ink2 })
  w.rect(100, 316, 760, 470, { r: 24 })
  w.text(128, 356, 'Palveluvalintasi · Kunnon boosti', { size: 20, weight: 750 })
  w.text(832, 356, 'Muokkaa valintoja', { size: 14, weight: 600, fill: c.acc, anchor: 'end', deco: 'underline' })
  ;[['VERKKOSIVUT · HADES DESIGN', ''], ['Monisivuiset verkkosivut', '1 000 €'], ['Verkkokauppa ja hallintapaneeli', '500 €'], ['DIGIMARKKINOINTI · OKKUVA', ''], ['UGC-videot, 3 videota', '550 €']].forEach(([a, b], i) => { const h = a === a.toUpperCase(); w.text(128, 394 + i * 28, a, { size: h ? 11 : 14.5, weight: h ? 700 : 400, fill: h ? c.ink3 : c.ink2 }); if (b) w.text(832, 394 + i * 28, b, { size: 14.5, weight: 600, anchor: 'end' }) })
  w.line(128, 540, 832, 540)
  w.text(128, 566, 'Normaalihinta', { size: 14.5 }); w.text(832, 566, '2 050 €', { size: 14.5, weight: 600, anchor: 'end' })
  w.text(128, 594, 'Kunnon boosti −20 %', { size: 14.5, weight: 650, fill: c.ok }); w.text(832, 594, '−410 €', { size: 14.5, weight: 700, fill: c.ok, anchor: 'end' })
  w.text(128, 630, 'Kertaluonteinen yhteensä', { size: 16, weight: 700 }); w.text(832, 634, '1 640 € + alv', { size: 26, weight: 800, anchor: 'end' })
  w.rect(118, 652, 724, 112, { fill: c.alt, stroke: 'none', r: 16 })
  w.text(138, 682, 'Ylläpito: sivut ja verkkokauppa 70 €/kk · Korttimaksut 0 €/kk · Verkkopankkimaksut 25 €/kk', { size: 13.5, fill: c.ink2 })
  w.text(138, 712, 'Kuukausittain – ei alennusta', { size: 14.5, weight: 700 }); w.text(822, 712, '95 €/kk + alv', { size: 17, weight: 800, anchor: 'end' })
  w.text(138, 744, 'Mahdollinen näyttöpohjainen lisälaskutus: ei kaupallisen yhteistyön videoita.', { size: 12.5, fill: c.ink3 })
  w.note(78, 336, 1)
  w.text(100, 846, 'Valitse palaverin ajankohta', { size: 26, weight: 800 })
  w.badge(100, 862, 'Kesto 90 min · Microsoft Teams · maksuton', { kind: 'soft', size: 13 })
  w.rect(100, 900, 760, 470, { r: 24 })
  const ch = calendar(w, 124, 924, 350)
  w.note(78, 930, 2)
  slots(w, 504, 924, 336, 3, end90, 2)
  w.note(882, 940, 3)
  w.rect(124, 924 + ch + 10, 712, 72, { fill: c.sel, stroke: c.acc, r: 14 })
  w.text(144, 924 + ch + 40, 'Pyytämäsi aika: keskiviikko 16.12.2026 klo 10.00–11.30 (Suomen aikaa)', { size: 15, weight: 700 })
  w.text(144, 924 + ch + 64, 'Ei vielä vahvistettu – Daniel vahvistaa ajan erikseen Teams-kutsulla.', { size: 13, fill: c.ink2 })
  w.note(78, 924 + ch + 40, 4)
  const fy = 1420
  w.text(100, fy, 'Yhteystietosi', { size: 26, weight: 800 })
  w.text(100, fy + 26, 'Kaikki kentät ovat pakollisia, ellei toisin mainita.', { size: 13.5, fill: c.ink2 })
  field(w, 100, fy + 40, 370, 'Yrityksen nimi', { value: 'Esimerkki Oy' })
  field(w, 490, fy + 40, 370, 'Yhteyshenkilön nimi', { value: 'Maija Meikäläinen' })
  field(w, 100, fy + 130, 370, 'Sähköposti', { value: 'maija@', error: 'Anna sähköpostiosoite muodossa nimi@yritys.fi' })
  field(w, 490, fy + 130, 370, 'Puhelinnumero', { value: '040 123 4567' })
  field(w, 100, fy + 236, 760, 'Nykyisten verkkosivujen osoite', { optional: true })
  field(w, 100, fy + 326, 760, 'Viesti', { optional: true, area: true })
  w.note(78, fy + 60, 5)
  const ry = 1890
  w.rect(100, ry, 760, 120, { fill: c.surf, r: 18 })
  ;['✓ Palaveri on maksuton eikä sido ostamaan.', '✓ Pyydetty aika vahvistetaan erikseen Microsoft Teams -kutsulla.', '✓ Saat vahvistuksen pyynnön vastaanottamisesta sähköpostiisi.'].forEach((t, i) => w.text(124, ry + 34 + i * 28, t, { size: 14.5 }))
  w.note(78, ry + 20, 6)
  w.btn(100, 2030, 420, 60, 'Varaa maksuton palaveri', { size: 18 })
  w.para(540, 2052, 320, 'Käsittelemme tietoja palaveripyynnön hoitamiseksi – lue tietosuojaseloste. Suojattu Cloudflare Turnstilella.', { size: 12, fill: c.ink2, lh: 16 })
  w.note(78, 2060, 7)
  w.rect(900, 316, 440, 420, { r: 24 })
  w.text(928, 358, 'Pyyntösi', { size: 20, weight: 750 })
  w.text(928, 392, 'Kunnon boosti – Okkuva × Hades Design', { size: 14, fill: c.ink2 })
  w.text(928, 436, 'Kertaluonteinen', { size: 14, fill: c.ink2 }); w.text(1312, 440, '1 640 € + alv', { size: 22, weight: 800, anchor: 'end' })
  w.text(1312, 462, 'sis. alennuksen −410 €', { size: 12.5, fill: c.ok, anchor: 'end' })
  w.text(928, 500, 'Kuukausittain', { size: 14, fill: c.ink2 }); w.text(1312, 500, '95 €/kk + alv', { size: 16, weight: 700, anchor: 'end' })
  w.line(928, 524, 1312, 524)
  w.text(928, 556, 'Pyydetty aika', { size: 14, fill: c.ink2 })
  w.text(928, 582, 'ke 16.12.2026 klo 10.00–11.30', { size: 16, weight: 700 })
  w.text(928, 606, '90 min · Teams · ei vielä vahvistettu', { size: 13, fill: c.ink2 })
  w.text(928, 660, 'Muokkaa valintoja', { size: 14, weight: 600, fill: c.acc, deco: 'underline' })
  w.text(1120, 304, '↕ tarttuva kooste', { size: 11, weight: 600, fill: NOTE, anchor: 'middle' })
  w.note(1352, 336, 8)
  return w.save()
}

function summaryMobile() {
  const w = new W({
    file: '04-yhteenveto-ja-palaveripyynto-mobiili', title: '04 Yhteenveto ja palaveripyyntö (vaihe 4)', device: 'Mobiili 390 px', width: 390, height: 2400, theme: 'duo', mobile: true,
    notes: [
      [1, 'Palveluvalinnat taitettavana korttina (oletuksena auki ensimmäisellä käynnillä); summat näkyvät myös suljettuna.'],
      [2, 'Kalenteri 7 × 48 px soluilla, kuukausinavigointi; aloitusajat 2 sarakkeessa.'],
      [3, 'Kentät allekkain, oikeat näppäimistötyypit (email, tel, url).'],
      [4, 'Ei kiinteää alapalkkia tässä vaiheessa (ei peitä lomakekenttiä eikä virtuaalinäppäimistöä); toimintakehote lomakkeen lopussa täysleveänä.'],
    ],
  })
  const c = w.c
  topArea(w, '', 'Muokkaa valintoja', { mobile: true, step: 4 })
  w.para(16, 170, 350, 'Yhteenveto ja palaveripyyntö', { size: 28, weight: 800, lh: 34 })
  w.rect(16, 230, 358, 300, { r: 20 })
  w.text(32, 264, 'Palveluvalintasi ▾', { size: 17, weight: 750 })
  w.text(358, 264, 'Muokkaa', { size: 13, fill: c.acc, anchor: 'end', deco: 'underline' })
  ;[['Monisivuiset verkkosivut', '1 000 €'], ['Verkkokauppa', '500 €'], ['UGC-videot, 3', '550 €'], ['Normaalihinta', '2 050 €']].forEach(([a, b], i) => { w.text(32, 300 + i * 26, a, { size: 13.5, fill: c.ink2 }); w.text(358, 300 + i * 26, b, { size: 13.5, weight: 600, anchor: 'end' }) })
  w.text(32, 410, 'Kunnon boosti −20 %', { size: 13.5, weight: 650, fill: c.ok }); w.text(358, 410, '−410 €', { size: 13.5, weight: 700, fill: c.ok, anchor: 'end' })
  w.text(32, 448, 'Kertaluonteinen', { size: 14, weight: 700 }); w.text(358, 450, '1 640 € + alv', { size: 20, weight: 800, anchor: 'end' })
  w.text(32, 486, 'Kuukausittain (ei alennusta)', { size: 13, fill: c.ink2 }); w.text(358, 486, '95 €/kk + alv', { size: 14, weight: 700, anchor: 'end' })
  w.text(32, 512, 'Palaveri 90 min · maksuton', { size: 12.5, fill: c.ink2 })
  w.note(372, 240, 1)
  w.text(16, 580, 'Valitse palaverin ajankohta', { size: 20, weight: 800 })
  w.text(16, 604, 'Kesto 90 min · Teams · Suomen aikaa', { size: 13, fill: c.ink2 })
  const ch = calendar(w, 16, 620, 350)
  w.note(372, 640, 2)
  slots(w, 16, 620 + ch + 16, 358, 2, end90, 2)
  const sy = 620 + ch + 16 + 340
  w.rect(16, sy, 358, 84, { fill: c.sel, stroke: c.acc, r: 14 })
  w.para(32, sy + 30, 326, 'Pyytämäsi aika: ke 16.12.2026 klo 10.00–11.30', { size: 14.5, weight: 700 })
  w.text(32, sy + 70, 'Ei vielä vahvistettu – Teams-kutsu erikseen.', { size: 12.5, fill: c.ink2 })
  let fy = sy + 120
  w.text(16, fy, 'Yhteystietosi', { size: 20, weight: 800 })
  fy += 16
  for (const [l, o] of [['Yrityksen nimi', {}], ['Yhteyshenkilön nimi', {}], ['Sähköposti', {}], ['Puhelinnumero', {}], ['Nykyisten verkkosivujen osoite', { optional: true }], ['Viesti', { optional: true, area: true }]]) fy += field(w, 16, fy, 358, l, o)
  w.note(372, sy + 140, 3)
  w.rect(16, fy + 4, 358, 110, { r: 16 })
  ;['✓ Maksuton, ei sido ostamaan', '✓ Aika vahvistetaan Teams-kutsulla', '✓ Vahvistus sähköpostiisi'].forEach((t, i) => w.text(32, fy + 36 + i * 26, t, { size: 13.5 }))
  w.btn(16, fy + 134, 358, 56, 'Varaa maksuton palaveri', { size: 17 })
  w.note(372, fy + 160, 4)
  footer(w, fy + 230, 390, { mobile: true })
  w.height = fy + 410
  return w.save()
}

/* ------------------------------------------------------------------ 05 kiitos */

function successDesktop() {
  const w = new W({
    file: '05-kiitos-desktop', title: '05 Onnistumisnäkymä', device: 'Desktop 1440 px', width: 1440, height: 1180, theme: 'duo',
    notes: [
      [1, 'Kaikki neljä vaihetta valmiina.'],
      [2, 'Kiitos palaveripyynnöstä – ei "varaus vahvistettu".'],
      [3, 'Pyydetty aika selvästi merkittynä "ei vielä vahvistettu".'],
      [4, 'Mitä seuraavaksi: vahvistussähköposti, Daniel lähettää Teams-kutsun manuaalisesti, uusi aika tarvittaessa.'],
      [5, 'Pyyntötunniste (ei henkilötietoja).'],
      [6, 'Varianttina: vahvistusviestin lähetys epäonnistui – pyyntö silti vastaanotettu.'],
      [7, 'Paluu etusivulle. Ei ristiinmyyntiä eikä uusia valintoja tässä näkymässä.'],
    ],
  })
  const c = w.c
  lockup(w, 100, 26)
  progress(w, 100, 86, 1240, 5, 'Kunnon boosti')
  w.note(78, 104, 1)
  w.rect(360, 180, 720, 880, { r: 32 })
  w.circle(720, 260, 44, { fill: c.okBg, stroke: c.ok, sw: 3 })
  w.text(720, 276, '✓', { size: 44, weight: 800, fill: c.ok, anchor: 'middle' })
  w.text(720, 360, 'Kiitos! Palaveripyyntösi on vastaanotettu.', { size: 32, weight: 800, anchor: 'middle' })
  w.note(338, 350, 2)
  w.rect(400, 392, 640, 130, { fill: c.sel, stroke: c.acc, r: 18 })
  w.badge(424, 410, 'Pyytämäsi aika – ei vielä vahvistettu', { kind: 'outline', size: 12 })
  w.text(424, 470, 'keskiviikko 16.12.2026 klo 10.00–11.30', { size: 22, weight: 800 })
  w.text(424, 500, 'Suomen aikaa · 90 min · Microsoft Teams · maksuton', { size: 14, fill: c.ink2 })
  w.note(378, 420, 3)
  w.text(400, 570, 'Mitä seuraavaksi?', { size: 20, weight: 750 })
  ;['1  Lähetimme vahvistuksen pyynnön vastaanottamisesta sähköpostiisi.', '2  Daniel tarkistaa ajan ja lähettää sinulle Microsoft Teams -kutsun.', '3  Jos aika ei sovi, Daniel ehdottaa uutta aikaa.'].forEach((t, i) => w.text(400, 606 + i * 34, t, { size: 15.5 }))
  w.note(378, 600, 4)
  w.text(400, 736, 'Pyyntötunniste: OKH-261214-7F3KQ', { size: 14, weight: 600, fill: c.ink2 })
  w.note(378, 732, 5)
  notice(w, 400, 760, 640, 'warn', 'Variantti: Vahvistusviestin lähetys epäonnistui. Pyyntösi on silti vastaanotettu – Daniel on yhteydessä sinuun.')
  w.note(378, 772, 6)
  w.btn(560, 900, 320, 56, 'Palaa etusivulle')
  w.note(538, 928, 7)
  footer(w, 1080)
  return w.save()
}

function successMobile() {
  const w = new W({
    file: '05-kiitos-mobiili', title: '05 Onnistumisnäkymä', device: 'Mobiili 390 px', width: 390, height: 1080, theme: 'duo', mobile: true,
    notes: [[1, 'Sama sisältö pinottuna: kiitos, pyydetty aika (ei vahvistettu), seuraavat askeleet, tunniste, paluu etusivulle.']],
  })
  const c = w.c
  lockup(w, 16, 16, { small: true })
  progressCompact(w, 16, 64, 4, 'Valmis')
  w.circle(195, 160, 34, { fill: c.okBg, stroke: c.ok, sw: 3 })
  w.text(195, 173, '✓', { size: 34, weight: 800, fill: c.ok, anchor: 'middle' })
  w.para(16, 240, 358, 'Kiitos! Palaveripyyntösi on vastaanotettu.', { size: 24, weight: 800, anchor: 'middle', lh: 30 })
  w.rect(16, 300, 358, 140, { fill: c.sel, stroke: c.acc, r: 16 })
  w.badge(32, 314, 'Pyydetty aika – ei vahvistettu', { kind: 'outline', size: 11 })
  w.text(32, 368, 'ke 16.12.2026', { size: 20, weight: 800 })
  w.text(32, 396, 'klo 10.00–11.30 (Suomen aikaa)', { size: 15, weight: 700 })
  w.text(32, 422, '90 min · Microsoft Teams', { size: 13, fill: c.ink2 })
  w.text(16, 490, 'Mitä seuraavaksi?', { size: 18, weight: 750 })
  w.para(16, 522, 358, '1  Vahvistus pyynnön vastaanottamisesta on lähetetty sähköpostiisi.', { size: 14.5 })
  w.para(16, 580, 358, '2  Daniel tarkistaa ajan ja lähettää Teams-kutsun.', { size: 14.5 })
  w.para(16, 638, 358, '3  Jos aika ei sovi, Daniel ehdottaa uutta.', { size: 14.5 })
  w.text(16, 710, 'Pyyntötunniste: OKH-261214-7F3KQ', { size: 13, weight: 600, fill: c.ink2 })
  w.btn(16, 750, 358, 54, 'Palaa etusivulle', { size: 16 })
  w.note(372, 260, 1)
  footer(w, 860, 390, { mobile: true })
  return w.save()
}

/* ------------------------------------------------------------------ 06 tilat */

function statesSheet() {
  const w = new W({
    file: '06-tilat-ja-komponentit', title: '06 Komponenttien tilat, virheet ja lataus', device: 'Desktop 1440 px', width: 1440, height: 2240, theme: 'duo',
    notes: [
      [1, 'Valintakortin tilat: oletus, hover, fokus (näkyvä rengas), valittu (väri + reunus + merkki + "Valittu"), suositeltu (merkki, ei valintaa), ryhmän virhe. Sama kaikissa teemoissa – tässä duo ja hades.'],
      [2, 'Määrävalitsin: minimi (− estetty), väli, maksimi (+ estetty, syy näkyvissä).'],
      [3, 'Ilmoitukset: info (automaattinen rajaus), onnistuminen (alennus voimassa), varoitus toiminnoin (bundle-ehdot), virheyhteenveto linkkeineen. Aina ikoni + teksti.'],
      [4, 'Painikkeet: ensisijainen (oranssi, tumma teksti 6,36:1), toissijainen, tekstipainike, fokus, lataus ("Lähetetään…").'],
      [5, 'Lähetystilat: pitkä odotus (6 s), epävarma tila (aikakatkaisu, sama submissionId uudelleen), kiintiö täynnä (varaohje sähköpostiin), aika vanhentunut.'],
      [6, 'Kalenterin ja aikavalintojen tilat.'],
      [7, 'Lomakekentät: oletus, fokus, täytetty, virhe, valinnainen.'],
      [8, 'Lataus: palautuksen luuranko (aria-busy), videon lataus, kuvan paikkavaraus. Tyhjä yhteenveto. 404.'],
    ],
  })
  const c = w.c
  w.text(100, 60, 'Komponenttien tilat (esimerkit)', { size: 32, weight: 800 })
  w.text(100, 120, 'Valintakortit', { size: 20, weight: 750 })
  const st = [['Oletus', {}], ['Hover', { hover: true }], ['Fokus', { focus: true }], ['Valittu', { sel: true }], ['Suosittu', { badge: 'Suosittu' }], ['Virhe', { err: true }]]
  st.forEach(([lab, o], i) => {
    const x = 100 + i * 206
    w.text(x, 150, lab, { size: 12, weight: 700, fill: c.ink3 })
    if (o.focus) w.rect(x - 5, 165, 196, 130, { fill: 'none', stroke: c.ink, sw: 2, r: 22 })
    if (o.err) w.rect(x - 5, 165, 196, 130, { fill: 'none', stroke: c.err, sw: 2, r: 22 })
    choice(w, x, 170, 186, 120, { title: 'Monisivuiset', radio: true, sel: o.sel, badge: o.badge, small: true, desc: o.hover ? '1 000 € + alv · reunus tummenee, nousu 2 px' : '1 000 € + alv' })
    if (o.err) w.text(x, 320, '⚠ Valitse verkkosivujen tyyppi', { size: 12, weight: 600, fill: c.err })
  })
  w.as('hades', () => {
    w.rect(100, 340, 1240, 170, { fill: '#141318', stroke: '#5a5464', r: 22 })
    w.text(124, 372, 'Hades-pinnalla', { size: 13, weight: 700, fill: '#9a93a6' })
    choice(w, 124, 390, 240, 100, { title: 'Yksisivuiset', price: '800 €', radio: true, small: true })
    choice(w, 384, 390, 240, 100, { title: 'Monisivuiset', price: '1 000 €', radio: true, sel: true, badge: 'Suosittu', small: true })
    choice(w, 644, 390, 240, 100, { title: 'Verkkokauppa', price: '+500 €', sel: true, small: true })
    w.btn(910, 416, 240, 48, 'Jatka yhteenvetoon →')
  })
  w.note(78, 130, 1)
  w.text(100, 560, 'Määrävalitsin', { size: 20, weight: 750 })
  stepper(w, 100, 580, 400, { label: 'Minimi', sub: '− estetty', value: 0, max: 3, total: '0 €' })
  stepper(w, 520, 580, 400, { label: 'Väli', sub: '+50 € / video', value: 2, max: 3, total: '100 €' })
  stepper(w, 940, 580, 400, { label: 'Maksimi', sub: '+ estetty (max 3)', value: 3, max: 3, total: '150 €' })
  w.note(78, 570, 2)
  w.text(100, 700, 'Ilmoitukset', { size: 20, weight: 750 })
  notice(w, 100, 720, 600, 'info', 'Daniel esiintyy -lisäpalvelun määrä päivitettiin 3:een, koska valitsit 3 videota.')
  notice(w, 740, 720, 600, 'ok', 'Kunnon boosti -alennus on taas voimassa: −410 €.')
  notice(w, 100, 810, 600, 'warn', 'Valinnoissasi ei ole enää Okkuvan palvelua, joten alennus ei ole voimassa.', [['Lisää Okkuvan palvelu', 'secondary'], ['Kumoa', 'secondary']])
  notice(w, 740, 810, 600, 'err', 'Tarkista seuraavat kohdat: · Sähköposti – anna osoite muodossa nimi@yritys.fi · Valitse palaverin aloitusaika')
  w.note(78, 712, 3)
  w.text(100, 990, 'Painikkeet', { size: 20, weight: 750 })
  w.btn(100, 1010, 260, 52, 'Jatka yhteenvetoon →')
  w.btn(380, 1010, 200, 52, '← Takaisin', { kind: 'secondary' })
  w.btn(600, 1010, 160, 52, 'Kumoa', { kind: 'text' })
  w.rect(776, 1004, 272, 64, { fill: 'none', stroke: c.ink, sw: 2, r: 32 })
  w.btn(782, 1010, 260, 52, 'Fokus (2 px + väli)')
  w.rect(1070, 1010, 270, 52, { fill: ACTION, stroke: 'none', r: 26, op: 0.85 })
  w.circle(1100, 1036, 9, { fill: 'none', stroke: ACTION_INK, sw: 2.5 })
  w.text(1220, 1042, 'Lähetetään…', { size: 15, weight: 650, fill: ACTION_INK, anchor: 'middle' })
  w.note(78, 1000, 4)
  w.text(100, 1120, 'Lähetyksen tilat', { size: 20, weight: 750 })
  notice(w, 100, 1140, 600, 'info', 'Lähetetään palaveripyyntöä… Tämä voi kestää hetken. (näytetään 6 s jälkeen)')
  notice(w, 740, 1140, 600, 'warn', 'Emme saaneet vahvistusta lähetyksestä. Se on voinut onnistua. Yritä uudelleen – samaa pyyntöä ei lähetetä kahdesti.', [['Yritä uudelleen', 'secondary']])
  notice(w, 100, 1260, 600, 'err', 'Pyyntöjä ei juuri nyt voida vastaanottaa. Lähetä sähköpostia osoitteeseen okkuvalle@gmail.com – valintasi on listattu alle kopioitavaksi.')
  notice(w, 740, 1300, 600, 'warn', 'Valitsemasi aika ei ole enää valittavissa. Valitse uusi aika. (yhteystiedot säilyvät)')
  w.note(78, 1130, 5)
  w.text(100, 1420, 'Kalenteri ja ajat', { size: 20, weight: 750 })
  const cells = [['16', 'valittavissa', 'avail'], ['16', 'valittu', 'sel'], ['14', 'tänään', 'today'], ['20', 'sunnuntai', 'sun'], ['12', 'mennyt', 'past']]
  cells.forEach(([d, l, k], i) => {
    const x = 100 + i * 120
    if (k === 'sel') w.rect(x, 1440, 52, 50, { fill: ACTION, stroke: 'none', r: 10 })
    else if (k === 'avail') w.rect(x, 1440, 52, 50, { fill: c.surf, stroke: c.line, r: 10 })
    else w.rect(x, 1440, 52, 50, { fill: c.alt, stroke: 'none', r: 10, op: 0.6 })
    if (k === 'today') w.circle(x + 26, 1465, 18, { fill: 'none', stroke: c.ink2, sw: 1.5 })
    w.text(x + 26, 1471, d, { size: 15, weight: k === 'sel' ? 800 : 500, fill: k === 'sun' || k === 'past' || k === 'today' ? c.ink3 : k === 'sel' ? ACTION_INK : c.ink, anchor: 'middle', deco: k === 'sun' ? 'line-through' : undefined })
    w.text(x + 26, 1512, l, { size: 11, fill: c.ink2, anchor: 'middle' })
  })
  ;[['10.00–11.30', false], ['10.00–11.30', true]].forEach(([t, s], i) => { w.rect(740 + i * 170, 1446, 150, 40, { fill: s ? ACTION : c.surf, stroke: s ? 'none' : c.ink3, r: 20 }); w.text(815 + i * 170, 1471, t, { size: 13, weight: s ? 750 : 500, fill: s ? ACTION_INK : c.ink, anchor: 'middle' }) })
  w.text(1090, 1471, 'Ennen päivän valintaa: "Valitse ensin päivä"', { size: 12.5, fill: c.ink2 })
  w.note(78, 1430, 6)
  w.text(100, 1580, 'Lomakekentät', { size: 20, weight: 750 })
  field(w, 100, 1596, 280, 'Oletus')
  w.rect(395, 1615, 290, 56, { fill: 'none', stroke: c.ink, sw: 2, r: 13 })
  field(w, 400, 1596, 280, 'Fokus', { value: '|' })
  field(w, 700, 1596, 280, 'Täytetty', { value: 'Esimerkki Oy' })
  field(w, 1000, 1596, 340, 'Virhe', { value: 'maija@', error: 'Anna osoite muodossa nimi@yritys.fi' })
  field(w, 100, 1700, 580, 'Nykyisten verkkosivujen osoite', { optional: true })
  w.note(78, 1590, 7)
  w.text(100, 1830, 'Lataus, tyhjä tila ja 404', { size: 20, weight: 750 })
  w.rect(100, 1850, 300, 260, { r: 20 })
  ;[0, 1, 2, 3].forEach((i) => w.rect(124, 1880 + i * 40, i === 3 ? 140 : 252, 18, { fill: c.alt, stroke: 'none', r: 9 }))
  w.text(124, 2060, 'Palautetaan valintoja… (aria-busy)', { size: 12, fill: c.ink2 })
  w.rect(430, 1850, 150, 260, { fill: '#2a2730', stroke: c.line, r: 16 })
  w.circle(505, 1980, 18, { fill: 'none', stroke: '#ffffff', sw: 3 })
  w.text(505, 2090, 'video latautuu', { size: 11, fill: '#ffffff', anchor: 'middle' })
  summaryPanel(w, 610, 1850, 360, { title: 'Pakettisi', path: 'Verkkosivut', groups: [], empty: true })
  w.rect(1000, 1850, 340, 260, { r: 20 })
  w.text(1024, 1900, 'Sivua ei löytynyt (404)', { size: 18, weight: 750 })
  w.para(1024, 1930, 290, 'Valitse palvelu, josta haluat jatkaa:', { size: 13.5, fill: c.ink2 })
  ;['Digimarkkinointi →', 'Verkkosivut →', 'Kunnon boosti →'].forEach((t, i) => w.text(1024, 1980 + i * 30, t, { size: 15, weight: 600, fill: c.acc, deco: 'underline' }))
  w.note(78, 1840, 8)
  return w.save()
}

/* ------------------------------------------------------------------ aja */

const all = [homeDesktop, homeMobile, okkuvaIntroDesktop, okkuvaIntroMobile, hadesIntroDesktop, hadesIntroMobile, boostIntroDesktop, boostIntroMobile, okkuvaConfigDesktop, okkuvaConfigMobile, hadesConfigDesktop, hadesConfigMobile, boostConfigDesktop, boostConfigMobile, boostMobileStates, summaryDesktop, summaryMobile, successDesktop, successMobile, statesSheet]
const index = []
for (const fn of all) {
  const w = fn()
  index.push({ file: `${w.file}.svg`, title: w.title, device: w.device, notes: w.notes })
}
writeFileSync(join(OUT, 'index.json'), JSON.stringify(index, null, 2) + '\n')
console.log(`Kirjoitettu ${index.length} wireframea → ${OUT}`)
