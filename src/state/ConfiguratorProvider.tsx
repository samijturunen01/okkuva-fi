import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type Dispatch, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { CATALOG } from '../domain/catalog/catalog'
import type { PathId } from '../domain/catalog/types'
import { encodeSelection } from '../domain/selection/codec'
import { pathSwitchDiff } from '../domain/selection/describe'
import { project } from '../domain/selection/project'
import { validate, type ValidationResult } from '../domain/selection/validate'
import { price, type PriceBreakdown } from '../domain/pricing/price'
import { matchRoute } from '../core/routing/registry'
import { ROUTES } from '../core/runtime'
import { initialState, reducer, type Action, type ConfiguratorState } from './reducer'
import {
  STORAGE_KEYS,
  captureOrigin,
  readOrigin,
  restoreState,
  serializeConfig,
  sessionStore,
  type KeyValueStore,
} from './persistence'
import { helsinkiToday } from './today'

interface ConfiguratorContextValue {
  state: ConfiguratorState
  dispatch: Dispatch<Action>
  store: KeyValueStore | null
}

let sharedStore: KeyValueStore | null = null
/** sessionStorage-varasto selaimessa (luodaan kerran); prerenderissä null. */
export function getStore(): KeyValueStore | null {
  if (typeof window === 'undefined') return null
  return (sharedStore ??= sessionStore())
}

const ConfiguratorContext = createContext<ConfiguratorContextValue | null>(null)

/**
 * Valintatilan tarjoaja (STATE_MANAGEMENT.md §1–§7): reducer muistissa, palautus vasta hydraation
 * jälkeen (ei hydraatio-epäsuhtaa), tallennus sessionStorageen 150 ms viiveellä.
 */
export function ConfiguratorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const location = useLocation()

  // 1. Palautus hydraation jälkeen (§5.4, §7). Ajetaan kerran.
  useEffect(() => {
    const store = getStore()!
    const route = matchRoute(ROUTES, location.pathname)
    const path = route?.pathId && route.step && route.step >= 3 ? route.pathId : null
    const restored = restoreState({ path, search: location.search, stored: store.get(STORAGE_KEYS.config), today: helsinkiToday() })
    dispatch({ type: 'restore', selection: restored.selection, slot: restored.slot, notices: restored.notices, open: restored.open })
    if (!readOrigin(store)) {
      store.set(
        STORAGE_KEYS.origin,
        JSON.stringify(captureOrigin({ pathname: route?.path ?? '/', search: location.search, referrer: document.referrer, host: window.location.hostname })),
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- vain ensimmäinen lataus
  }, [])

  // 2. Tallennus (debounce 150 ms) + välitön tallennus sivulta poistuttaessa (päivitys, ulkoinen linkki),
  //    jottei viimeinen muutos katoa viiveen aikana. Ei henkilötietoja.
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
  }, [state])
  useEffect(() => {
    const store = getStore()
    if (!state.restored || !store) return
    const id = window.setTimeout(() => store.set(STORAGE_KEYS.config, serializeConfig(state.selection, state.slot, Date.now())), 150)
    return () => window.clearTimeout(id)
  }, [state.selection, state.slot, state.restored])
  useEffect(() => {
    const flush = () => {
      const store = getStore()
      const s = latest.current
      if (store && s.restored) store.set(STORAGE_KEYS.config, serializeConfig(s.selection, s.slot, Date.now()))
    }
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [])

  // 3. Kumoa vanhenee 10 s jälkeen (TP-27).
  useEffect(() => {
    if (!state.undo) return
    const ms = Math.max(0, state.undo.expiresAt - Date.now()) + 20
    const id = window.setTimeout(() => dispatch({ type: 'expireUndo', now: Date.now() }), ms)
    return () => window.clearTimeout(id)
  }, [state.undo])

  const value = useMemo(() => ({ state, dispatch, store: getStore() }), [state])
  return <ConfiguratorContext.Provider value={value}>{children}</ConfiguratorContext.Provider>
}

export function useConfiguratorContext(): ConfiguratorContextValue {
  const ctx = useContext(ConfiguratorContext)
  if (!ctx) throw new Error('useConfigurator vaatii ConfiguratorProviderin')
  return ctx
}

export interface PathView {
  state: ConfiguratorState
  dispatch: Dispatch<Action>
  path: PathId
  projected: ConfiguratorState['selection']
  breakdown: PriceBreakdown
  validation: ValidationResult
}

/** Polun näkymä tilasta: projektio, hinta ja validointi ovat johdettuja (§3) – eivät tilaa. */
export function usePathView(path: PathId): PathView {
  const { state, dispatch } = useConfiguratorContext()
  const projected = useMemo(() => project(state.selection, path), [state.selection, path])
  const breakdown = useMemo(() => price(state.selection, path, CATALOG), [state.selection, path])
  const validation = useMemo(() => validate(projected, path), [projected, path])
  return { state, dispatch, path, projected, breakdown, validation }
}

/**
 * URL-peili (§5.2): aktiivisen polun valinnat kyselyyn replaceStatella (ei historiamerkintää).
 * avaa-parametri pudotetaan, kun kohde on käsitelty.
 */
export function useUrlMirror(path: PathId) {
  const { state } = useConfiguratorContext()
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    if (!state.restored) return
    const q = encodeSelection(state.selection, path)
    const search = q ? `?${q}` : ''
    if (search !== location.search) navigate({ pathname: location.pathname, search, hash: location.hash }, { replace: true, state: location.state, preventScrollReset: true })
  }, [state.selection, state.restored, path, location.pathname, location.search, location.hash, location.state, navigate])
}

export interface PathSwitchState {
  switchedFrom: PathId
  activated: string[]
  parked: string[]
  trigger: 'crosssell' | 'intro' | 'invalid-bundle'
}

const SLUGS: Record<PathId, string> = { okkuva: '/digimarkkinointi', hades: '/verkkosivut', boost: '/kunnon-boosti' }

/**
 * Polunvaihto on aina käyttäjän nimenomainen toiminto (§4.1): navigate(push) + aktivoituvat ja
 * lepäämään jäävät valinnat navigaatiotilana; alkuperämetatiedon polunvaihtolaskuri kasvaa.
 */
export function usePathSwitch() {
  const { state, store } = useConfiguratorContext()
  const navigate = useNavigate()
  return useCallback(
    (from: PathId, to: PathId, trigger: PathSwitchState['trigger']) => {
      const diff = pathSwitchDiff(state.selection, from, to)
      if (store) {
        try {
          const origin = JSON.parse(store.get(STORAGE_KEYS.origin) ?? 'null')
          if (origin) store.set(STORAGE_KEYS.origin, JSON.stringify({ ...origin, pathSwitches: Math.min(99, (origin.pathSwitches ?? 0) + 1) }))
        } catch {
          /* ohitetaan */
        }
      }
      const q = encodeSelection(state.selection, to)
      const nav: PathSwitchState = { switchedFrom: from, activated: diff.activated.map((i) => i.label), parked: diff.parked.map((i) => i.label), trigger }
      navigate({ pathname: `${SLUGS[to]}/valitse`, search: q ? `?${q}` : '' }, { state: nav })
    },
    [state.selection, store, navigate],
  )
}
