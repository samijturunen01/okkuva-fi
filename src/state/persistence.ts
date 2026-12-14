/**
 * Säilytys (STATE_MANAGEMENT.md §5, TP-07): vain sessionStorage ja URL-peili. Ei henkilötietoja,
 * ei localStoragea, ei evästeitä. Virheet (yksityinen tila, kiintiö, estetty tallennus) ohitetaan
 * hiljaa – sivusto toimii, mutta valinnat eivät säily päivityksen yli (E2E-F17).
 */
import { CATALOG_VERSION } from '../domain/catalog/catalog'
import type { PathId } from '../domain/catalog/types'
import { validateSlot, type Slot } from '../domain/booking/booking'
import { decodeSelection, mergeActive, type OpenTarget } from '../domain/selection/codec'
import { defaultSelection } from '../domain/selection/defaults'
import type { Selection } from '../domain/selection/types'
import type { StateNotice } from './reducer'

export const STORAGE_KEYS = {
  config: 'okh:config:v1',
  receipt: 'okh:receipt:v1',
  origin: 'okh:origin:v1',
} as const

export const ALLOWED_SESSION_KEYS: readonly string[] = Object.values(STORAGE_KEYS)

/** sessionStorage tai muistivarasto, jos selain estää tallennuksen. */
export interface KeyValueStore {
  get(key: string): string | null
  set(key: string, value: string): void
  remove(key: string): void
}

const memory = new Map<string, string>()
export const memoryStore: KeyValueStore = {
  get: (k) => memory.get(k) ?? null,
  set: (k, v) => void memory.set(k, v),
  remove: (k) => void memory.delete(k),
}

export function sessionStore(): KeyValueStore {
  try {
    const s = window.sessionStorage
    const probe = '__okh_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return {
      get: (k) => {
        try {
          return s.getItem(k)
        } catch {
          return null
        }
      },
      set: (k, v) => {
        try {
          s.setItem(k, v)
        } catch {
          /* kiintiö tai estetty – ohitetaan */
        }
      },
      remove: (k) => {
        try {
          s.removeItem(k)
        } catch {
          /* ohitetaan */
        }
      },
    }
  } catch {
    return memoryStore
  }
}

export interface StoredConfig {
  schema: 1
  catalogVersion: string
  selection: Selection
  slot: Slot | null
  savedAt: number
}

export function serializeConfig(selection: Selection, slot: Slot | null, now: number): string {
  const data: StoredConfig = { schema: 1, catalogVersion: CATALOG_VERSION, selection, slot, savedAt: now }
  return JSON.stringify(data)
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Lukee tallennetun valinnan lempeästi: kelvolliset kentät otetaan, virheelliset pudotetaan
 * (§5.3: "Hinnasto on päivittynyt – tarkista valintasi"). Hintoja ei koskaan lueta tallennuksesta.
 */
export function salvageSelection(value: unknown): { selection: Selection; dropped: boolean } {
  const s = defaultSelection()
  let dropped = false
  const take = <T>(ok: boolean, v: T, set: (v: T) => void, present = true) => {
    if (ok) set(v)
    else if (present) dropped = true
  }
  if (!isObj(value)) return { selection: s, dropped: value !== undefined }
  const w = isObj(value.website) ? value.website : {}
  take(w.type === null || w.type === 'one-page' || w.type === 'multi-page', w.type as Selection['website']['type'], (v) => (s.website.type = v), 'type' in w)
  for (const k of ['booking', 'shop', 'analytics'] as const) take(typeof w[k] === 'boolean', w[k] as boolean, (v) => (s.website[k] = v), k in w)
  take(Number.isInteger(w.extraLanguages) && (w.extraLanguages as number) >= 0 && (w.extraLanguages as number) <= 10, w.extraLanguages as number, (v) => (s.website.extraLanguages = v), 'extraLanguages' in w)
  const p = isObj(value.payments) ? value.payments : {}
  for (const k of ['card', 'bank'] as const) take(typeof p[k] === 'boolean', p[k] as boolean, (v) => (s.payments[k] = v), k in p)
  take(typeof value.care === 'boolean', value.care as boolean, (v) => (s.care = v), 'care' in value)
  const u = isObj(value.ugc) ? value.ugc : {}
  take([0, 1, 3, 5].includes(u.videos as number), u.videos as Selection['ugc']['videos'], (v) => (s.ugc.videos = v), 'videos' in u)
  for (const k of ['danielCount', 'adRightsCount'] as const) take(Number.isInteger(u[k]) && (u[k] as number) >= 0, u[k] as number, (v) => (s.ugc[k] = v), k in u)
  const c = isObj(value.collab) ? value.collab : {}
  for (const t of ['interview', 'destination'] as const) {
    const x = isObj(c[t]) ? c[t] : {}
    for (const k of ['selected', 'rights'] as const) take(typeof x[k] === 'boolean', x[k] as boolean, (v) => (s.collab[t][k] = v), k in x)
  }
  return { selection: s, dropped }
}

export interface RestoreInput {
  /** Nykyisen reitin polku (konfiguraattori/yhteenveto) tai null muilla sivuilla. */
  path: PathId | null
  search: string
  stored: string | null
  today: string
}

export interface RestoreResult {
  selection: Selection
  slot: Slot | null
  notices: StateNotice[]
  open: OpenTarget | null
}

/** Palautusjärjestys (§5.4): URL:n aktiiviset osat → tallennetut lepäävät osat ja aika → oletukset. */
export function restoreState({ path, search, stored, today }: RestoreInput): RestoreResult {
  const notices: StateNotice[] = []
  let base = defaultSelection()
  let slot: Slot | null = null

  if (stored) {
    let data: unknown
    try {
      data = JSON.parse(stored)
    } catch {
      data = null
    }
    if (!isObj(data) || data.schema !== 1) {
      notices.push({ code: 'RESTORE_FAILED' })
    } else {
      const { selection, dropped } = salvageSelection(data.selection)
      base = selection
      if (dropped || data.catalogVersion !== CATALOG_VERSION) notices.push({ code: 'CATALOG_UPDATED' })
      if (data.slot !== null && data.slot !== undefined) {
        if (validateSlot(data.slot, today).ok) slot = data.slot as Slot
        else notices.push({ code: 'SLOT_EXPIRED' })
      }
    }
  }

  let open: OpenTarget | null = null
  if (path) {
    const decoded = decodeSelection(search, path)
    open = decoded.open
    if (decoded.hasSelection) base = mergeActive(base, decoded.selection, path)
    if (decoded.invalid) notices.push({ code: 'LINK_INVALID' })
  }
  return { selection: base, slot, notices, open }
}

// ---------------------------------------------------------------------------------------------
// Onnistumiskuitti (TP-31): ei henkilötietoja.

export interface Receipt {
  requestId: string
  path: PathId
  slot: Slot
  durationMin: number
  confirmation: 'sent' | 'failed'
  createdAt: number
  /** Esikatselun paikallinen vastaaja – mitään ei lähetetty. */
  preview?: boolean
}

export function readReceipt(store: KeyValueStore): Receipt | null {
  try {
    const data = JSON.parse(store.get(STORAGE_KEYS.receipt) ?? 'null') as Receipt | null
    return data && typeof data.requestId === 'string' && data.slot ? data : null
  } catch {
    return null
  }
}

export function writeReceipt(store: KeyValueStore, receipt: Receipt) {
  store.set(STORAGE_KEYS.receipt, JSON.stringify(receipt))
}

// ---------------------------------------------------------------------------------------------
// Alkuperämetatieto (analytiikan taso 0, TP-21): aloitussivu, viittaava verkkotunnus, UTM, polunvaihdot.

export interface Origin {
  landingPath: string
  referrerHost: string
  utm: { source?: string; medium?: string; campaign?: string }
  pathSwitches: number
}

const UTM_RE = /^[a-z0-9_-]{1,50}$/

function hostOf(referrer: string, ownHost: string): string {
  try {
    const h = referrer ? new URL(referrer).hostname.toLowerCase() : ''
    return h && h !== ownHost.toLowerCase() ? h : ''
  } catch {
    return ''
  }
}

export function captureOrigin(input: { pathname: string; search: string; referrer: string; host: string }): Origin {
  const q = new URLSearchParams(input.search)
  const utm: Origin['utm'] = {}
  for (const key of ['source', 'medium', 'campaign'] as const) {
    const v = (q.get(`utm_${key}`) ?? '').toLowerCase()
    if (UTM_RE.test(v)) utm[key] = v
  }
  const referrerHost = hostOf(input.referrer, input.host)
  return { landingPath: input.pathname.split(/[?#]/)[0].slice(0, 80) || '/', referrerHost, utm, pathSwitches: 0 }
}

export function readOrigin(store: KeyValueStore): Origin | null {
  try {
    const o = JSON.parse(store.get(STORAGE_KEYS.origin) ?? 'null') as Origin | null
    return o && typeof o.landingPath === 'string' ? o : null
  } catch {
    return null
  }
}
