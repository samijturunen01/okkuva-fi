/**
 * Tokenikontrastit (DESIGN_SYSTEM.md §2.4, TESTING.md §7) lasketaan suoraan tokens.css- ja
 * themes.css-tiedostoista, jotta värimuutos ei voi rikkoa WCAG 2.2 AA -kontrastia huomaamatta.
 * Lisäksi: CSS Moduleissa ei heksa-arvoja (vain semanttiset tokenit, §13).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync('src/styles/tokens.css', 'utf8')
const themes = readFileSync('src/styles/themes.css', 'utf8')

function vars(block: string): Record<string, string> {
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
}

const root = vars(tokens.slice(0, tokens.indexOf('@media')))
function themeBlock(name: string): Record<string, string> {
  const start = themes.indexOf(`[data-theme='${name}']`)
  const open = themes.indexOf('{', start)
  return vars(themes.slice(open, themes.indexOf('}', open)))
}

function resolve(value: string, theme: Record<string, string>): string {
  const m = /^var\((--[\w-]+)\)$/.exec(value)
  if (!m) return value
  return resolve(theme[m[1]] ?? root[m[1]], theme)
}

function luminance(hex: string): number {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

const t = { duo: themeBlock('duo'), okkuva: themeBlock('okkuva'), hades: themeBlock('hades') }
const c = (theme: keyof typeof t, fg: string, bg: string) => contrast(resolve(t[theme][fg], t[theme]), resolve(t[theme][bg], t[theme]))

describe('kontrastit (WCAG 2.2 AA, §2.4)', () => {
  // [teema, etuväri, tausta, vähimmäis, dokumentoitu suhde]
  const pairs: Array<[keyof typeof t, string, string, number, number]> = [
    ['duo', '--ink', '--canvas', 4.5, 15.98],
    ['duo', '--ink-2', '--canvas', 4.5, 8.11],
    ['duo', '--ink-3', '--canvas', 4.5, 4.98],
    ['duo', '--ink-3', '--surface-alt', 4.5, 4.51],
    ['duo', '--accent-text', '--canvas', 4.5, 5.09],
    ['duo', '--accent-text', '--surface-alt', 4.5, 4.61],
    ['duo', '--accent-text', '--selected-bg', 4.5, 4.92],
    ['duo', '--border-strong', '--canvas', 3, 3.37],
    ['okkuva', '--ink', '--canvas', 4.5, 18.3],
    ['okkuva', '--ink-2', '--canvas', 4.5, 8.65],
    ['okkuva', '--ink-3', '--canvas', 4.5, 5.26],
    ['okkuva', '--ink-3', '--surface-alt', 4.5, 4.93],
    ['okkuva', '--accent-text', '--canvas', 4.5, 5.06],
    ['okkuva', '--accent-text', '--surface-alt', 4.5, 4.74],
    ['okkuva', '--ink', '--selected-bg', 4.5, 17.15],
    ['okkuva', '--border-strong', '--surface', 3, 4.15],
    ['hades', '--ink', '--canvas', 4.5, 16.53],
    ['hades', '--ink-2', '--surface', 4.5, 9.77],
    ['hades', '--ink-3', '--surface', 4.5, 6.04],
    ['hades', '--accent-text', '--surface', 4.5, 7.39],
    ['hades', '--ink-3', '--selected-bg', 4.5, 5.76],
    ['hades', '--border-strong', '--surface', 3, 3.44],
    ['hades', '--border-strong', '--surface-alt', 3, 3.26],
    ['hades', '--focus-ring', '--surface-alt', 3, 10.3],
  ]
  for (const [theme, fg, bg, min, documented] of pairs) {
    it(`${theme} ${fg} / ${bg} ≥ ${min} (${documented})`, () => {
      const ratio = c(theme, fg, bg)
      expect(ratio).toBeGreaterThanOrEqual(min)
      expect(Math.abs(ratio - documented)).toBeLessThan(0.03)
    })
  }

  it('ensisijainen painike: tumma teksti oranssilla ≥ 6,36 (TP-13)', () => {
    expect(contrast(root['--c-ink-900'], root['--c-orange-500'])).toBeGreaterThanOrEqual(6.35)
    expect(contrast(root['--c-ink-900'], root['--c-amber-400'])).toBeGreaterThanOrEqual(9.5)
  })

  it('tilavärit omilla tilasävyillään ≥ 4,5', () => {
    for (const theme of ['duo', 'okkuva', 'hades'] as const) {
      for (const k of ['success', 'danger', 'warning']) {
        expect(c(theme, `--${k}`, `--${k}-bg`), `${theme} ${k}`).toBeGreaterThanOrEqual(4.5)
        expect(c(theme, `--${k}`, '--surface'), `${theme} ${k}/surface`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('kaikki tekstitokenit kaikilla pinnoilla ≥ 4,5 (paitsi ink-3 surface-alt duo, dokumentoitu 4,51)', () => {
    for (const theme of ['duo', 'okkuva', 'hades'] as const) {
      for (const fg of ['--ink', '--ink-2', '--ink-3', '--accent-text']) {
        for (const bg of ['--canvas', '--surface', '--surface-alt']) {
          expect(c(theme, fg, bg), `${theme} ${fg}/${bg}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })
})

describe('CSS Modulet käyttävät vain tokeneita', () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const full = path.join(dir, n)
      return statSync(full).isDirectory() ? walk(full) : full.endsWith('.module.css') ? [full] : []
    })
  it('ei heksa-värejä *.module.css-tiedostoissa', () => {
    const offenders = walk('src').filter((f) => /#[0-9a-f]{3,8}\b/i.test(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')))
    expect(offenders).toEqual([])
  })
})
