/**
 * Validointi – sama funktio selaimessa ja Apps Scriptissä (PRICING_ENGINE.md §4.2, V-01…V-13).
 *
 *  checkShape(value)        V-02…V-05, V-09: tuntematon syöte (backend, tallennus) → tyypitetty valinta
 *  validate(selection,path) V-01, V-06…V-08, V-10…V-13 + bundle-tila
 */
import { CATALOG, isPathId } from '../catalog/catalog'
import type { PathId } from '../catalog/types'
import { deepEqual } from './defaults'
import { pathHasOkkuva, pathHasWebsite, project } from './project'
import type { Selection } from './types'

export type SelectionErrorCode =
  | 'INVALID_PATH'
  | 'INVALID_VALUE'
  | 'SELECTION_SHAPE'
  | 'UGC_ADDON_EXCEEDS_VIDEOS'
  | 'RIGHTS_WITHOUT_VIDEO'
  | 'SELECTION_NOT_PROJECTED'
  | 'WEBSITE_TYPE_REQUIRED'
  | 'OKKUVA_SERVICE_REQUIRED'
  | 'BUNDLE_WEBSITE_REQUIRED'
  | 'BUNDLE_OKKUVA_REQUIRED'

export interface SelectionError {
  code: SelectionErrorCode
  /** Polku kenttään, esim. 'ugc.videos' (vain muoto- ja arvovirheissä). */
  field?: string
}

export interface BundleStatus {
  websiteOk: boolean
  okkuvaOk: boolean
  eligible: boolean
}

export interface ValidationResult {
  valid: boolean
  errors: SelectionError[]
  bundle: BundleStatus
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isBool = (v: unknown): v is boolean => typeof v === 'boolean'
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0

/** Tarkat avainjoukot (V-09): ei tuntemattomia, kaikki mukana. */
const SHAPE: Record<string, readonly string[]> = {
  '': ['website', 'payments', 'care', 'ugc', 'collab'],
  website: ['type', 'booking', 'shop', 'extraLanguages', 'analytics'],
  payments: ['card', 'bank'],
  ugc: ['videos', 'danielCount', 'adRightsCount'],
  collab: ['interview', 'destination'],
  'collab.interview': ['selected', 'rights'],
  'collab.destination': ['selected', 'rights'],
}

function sameKeys(obj: Record<string, unknown>, keys: readonly string[]): boolean {
  const own = Object.keys(obj)
  return own.length === keys.length && keys.every((k) => Object.prototype.hasOwnProperty.call(obj, k))
}

/** Tarkistaa tuntemattoman arvon rakenteen ja arvot. Ei normalisoi. */
export function checkShape(value: unknown): { ok: true; selection: Selection } | { ok: false; errors: SelectionError[] } {
  const errors: SelectionError[] = []
  const shape = (obj: unknown, path: string): obj is Record<string, unknown> => {
    if (!isObject(obj) || !sameKeys(obj, SHAPE[path])) {
      errors.push({ code: 'SELECTION_SHAPE', field: path || 'selection' })
      return false
    }
    return true
  }
  const value_ = (ok: boolean, field: string) => {
    if (!ok) errors.push({ code: 'INVALID_VALUE', field })
  }

  if (!shape(value, '')) return { ok: false, errors }
  const v = value
  if (shape(v.website, 'website')) {
    const w = v.website
    value_(w.type === null || w.type === 'one-page' || w.type === 'multi-page', 'website.type')
    value_(isBool(w.booking), 'website.booking')
    value_(isBool(w.shop), 'website.shop')
    value_(isBool(w.analytics), 'website.analytics')
    value_(isCount(w.extraLanguages) && w.extraLanguages <= CATALOG.limits.extraLanguagesMax, 'website.extraLanguages')
  }
  if (shape(v.payments, 'payments')) {
    value_(isBool(v.payments.card), 'payments.card')
    value_(isBool(v.payments.bank), 'payments.bank')
  }
  value_(isBool(v.care), 'care')
  if (shape(v.ugc, 'ugc')) {
    const u = v.ugc
    value_(u.videos === 0 || u.videos === 1 || u.videos === 3 || u.videos === 5, 'ugc.videos')
    value_(isCount(u.danielCount), 'ugc.danielCount')
    value_(isCount(u.adRightsCount), 'ugc.adRightsCount')
  }
  if (shape(v.collab, 'collab')) {
    for (const t of ['interview', 'destination'] as const) {
      const c = v.collab[t]
      if (shape(c, `collab.${t}`)) {
        value_(isBool(c.selected), `collab.${t}.selected`)
        value_(isBool(c.rights), `collab.${t}.rights`)
      }
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, selection: value as unknown as Selection }
}

export function hasOkkuvaService(s: Selection): boolean {
  return s.ugc.videos > 0 || s.collab.interview.selected || s.collab.destination.selected
}

export function bundleStatus(s: Selection): BundleStatus {
  const websiteOk = s.website.type !== null
  const okkuvaOk = hasOkkuvaService(s)
  return { websiteOk, okkuvaOk, eligible: websiteOk && okkuvaOk }
}

/** Liiketoimintasäännöt valinnalle, jonka muoto on jo tarkistettu (frontend: aina normalisoitu ja projisoitu). */
export function validate(selection: Selection, path: string): ValidationResult {
  const errors: SelectionError[] = []
  const bundle = bundleStatus(selection)
  if (!isPathId(path)) {
    return { valid: false, errors: [{ code: 'INVALID_PATH' }], bundle }
  }
  const p: PathId = path
  const { ugc, collab } = selection
  if (ugc.danielCount > ugc.videos || ugc.adRightsCount > ugc.videos) errors.push({ code: 'UGC_ADDON_EXCEEDS_VIDEOS' })
  if ((collab.interview.rights && !collab.interview.selected) || (collab.destination.rights && !collab.destination.selected)) {
    errors.push({ code: 'RIGHTS_WITHOUT_VIDEO' })
  }
  if (!deepEqual(selection, project(selection, p))) errors.push({ code: 'SELECTION_NOT_PROJECTED' })

  if (p === 'hades' && !bundle.websiteOk) errors.push({ code: 'WEBSITE_TYPE_REQUIRED' })
  if (p === 'okkuva' && !bundle.okkuvaOk) errors.push({ code: 'OKKUVA_SERVICE_REQUIRED' })
  if (p === 'boost') {
    if (!bundle.websiteOk) errors.push({ code: 'BUNDLE_WEBSITE_REQUIRED' })
    if (!bundle.okkuvaOk) errors.push({ code: 'BUNDLE_OKKUVA_REQUIRED' })
  }
  return { valid: errors.length === 0, errors, bundle }
}

/** Onko polulla valittuna yhtään palvelua (tyhjän tilan tunnistus). */
export function hasAnyService(selection: Selection, path: PathId): boolean {
  const p = project(selection, path)
  const website =
    pathHasWebsite(path) && (p.website.type !== null || p.website.booking || p.website.shop || p.website.analytics || p.website.extraLanguages > 0 || p.care)
  return website || (pathHasOkkuva(path) && hasOkkuvaService(p))
}
