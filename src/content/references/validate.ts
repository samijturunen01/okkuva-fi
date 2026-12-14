/**
 * Julkaisu- ja oikeusportti (REFERENCE_SYSTEM.md §4, R1–R10). Ajetaan buildissa ja CI:ssä
 * (scripts/check-references.mjs) sekä yksikkötesteissä.
 */
import { CATEGORIES } from './categories.ts'
import type { Reference } from './types.ts'
import type { BuildMode } from './filters.ts'

export interface ReferenceIssue {
  id: string
  rule: `R${number}`
  message: string
  severity: 'error' | 'warning'
}

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DEMO_RE = /-demo\b|github\.io\/[^\s/]*-demo|konseptidemo/i

/** mediaExists(key): onko mediatiedosto olemassa ja kokobudjetissa (R9) – skripti antaa toteutuksen. */
export function validateReferences(all: readonly Reference[], mode: BuildMode, mediaExists?: (key: string, kind: 'video' | 'image') => string | null): ReferenceIssue[] {
  const issues: ReferenceIssue[] = []
  const prod = mode === 'production'
  const seen = new Set<string>()
  const add = (r: Reference, rule: ReferenceIssue['rule'], message: string, severity: 'error' | 'warning' = 'error') => issues.push({ id: r.id, rule, message, severity })

  for (const r of all) {
    // R1
    if (!ID_RE.test(r.id)) add(r, 'R1', 'id ei ole kebab-case')
    if (seen.has(r.id)) add(r, 'R1', 'id ei ole yksilöllinen')
    seen.add(r.id)
    if (r.description.length > 220) add(r, 'R1', 'kuvaus yli 220 merkkiä')
    const shown = r.status === 'published' || (r.status === 'ready' && !prod)
    // R2
    if (r.status === 'published' && (r.rights.status !== 'verified' || !r.rights.verifiedAt || !r.rights.verifiedBy)) {
      add(r, 'R2', 'julkaistulta referenssiltä puuttuu vahvistettu käyttöoikeus', prod ? 'error' : 'warning')
    }
    if (r.status === 'ready' && !prod) add(r, 'R2', 'oikeudet vahvistamatta – näkyy vain esikatselussa', 'warning')
    // R3
    const v = r.media.video
    if (v && r.status === 'published' && (!r.rights.peopleConsent || !(r.rights.musicCleared || v.audio === 'muted'))) {
      add(r, 'R3', 'videolta puuttuu esiintyjien suostumus tai musiikin käyttöoikeus (tai äänetön versio)', prod ? 'error' : 'warning')
    }
    // R4
    for (const c of r.categories) {
      if (!CATEGORIES[c].allowedTypes.includes(r.type)) add(r, 'R4', `tyyppi ${r.type} ei ole sallittu kategoriassa ${c}`)
    }
    if (r.type === 'client-project' && !r.client) add(r, 'R4', 'asiakastyöltä puuttuu asiakas')
    if (r.type === 'own-content' && r.client) add(r, 'R4', 'oma video ei voi olla asiakastyö')
    // R5
    const text = [r.title, r.description, r.client?.url ?? '', ...(r.links ?? []).map((l) => l.url)].join(' ')
    if (DEMO_RE.test(text)) add(r, 'R5', 'viittaus konseptidemoon')
    // R6
    for (const res of r.results ?? []) {
      if (res.verified !== true || !res.source || !res.measuredAt) add(r, 'R6', 'tulosluvulta puuttuu todennus, lähde tai ajankohta')
    }
    // R7
    if (r.testimonial && (!r.testimonial.source || !r.testimonial.verifiedAt)) add(r, 'R7', 'asiakaspalautteelta puuttuu lähde tai vahvistuspäivä')
    // R8
    for (const img of r.media.images ?? []) if (!img.alt.trim()) add(r, 'R8', `kuvalta ${img.key} puuttuu alt-teksti`)
    if (v) {
      const captionsOk = v.captions !== 'unverified' && (!v.hasSpeech || v.captions === 'vtt' || v.captions === 'burned-in')
      if (!captionsOk) add(r, 'R8', 'videon tekstitys puuttuu tai on tarkistamatta (G-N5)', prod && r.status === 'published' ? 'error' : 'warning')
    }
    // R9
    if (shown && mediaExists) {
      for (const img of r.media.images ?? []) {
        const problem = mediaExists(img.key, 'image')
        if (problem) add(r, 'R9', problem)
      }
      if (v) {
        const problem = mediaExists(v.key, 'video')
        if (problem) add(r, 'R9', problem)
      }
    }
  }
  return issues
}
