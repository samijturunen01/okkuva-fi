/**
 * Valintatilan reducer – puhdas funktio (STATE_MANAGEMENT.md §3, TP-07). Jokaisen toiminnon
 * jälkeen ajetaan normalize() (PRICING_ENGINE.md §4.1); ilmoitukset tallentuvat tilaan, josta
 * käyttöliittymä näyttää ne valinnan vieressä ja aria-live-alueella.
 *
 * Aika (undo-vanheneminen) annetaan toiminnon parametrina – reducer ei lue kelloa.
 */
import { CATALOG_VERSION } from '../domain/catalog/catalog'
import type { PathId, UgcVideoCount } from '../domain/catalog/types'
import { cloneSelection, defaultSelection, deepEqual } from '../domain/selection/defaults'
import { normalize, type NormalizeNotice } from '../domain/selection/normalize'
import { pathHasOkkuva, pathHasWebsite } from '../domain/selection/project'
import type { AddonKey, CollabType, PaymentKey, Selection, WebsiteType } from '../domain/selection/types'
import type { Slot } from '../domain/booking/booking'
import type { OpenTarget } from '../domain/selection/codec'

export const UNDO_MS = 10_000

export type StateNotice =
  | NormalizeNotice
  | { code: 'WEBSITE_SERVICES_REMOVED' }
  | { code: 'SELECTIONS_CLEARED' }
  | { code: 'UNDONE' }
  | { code: 'PAYMENTS_SHOWN' }
  | { code: 'LINK_INVALID' }
  | { code: 'CATALOG_UPDATED' }
  | { code: 'RESTORE_FAILED' }
  | { code: 'SLOT_EXPIRED' }

export interface UiNotice {
  id: number
  notice: StateNotice
}

export interface UndoSnapshot {
  snapshot: Selection
  label: 'WEBSITE_SERVICES_REMOVED' | 'SELECTIONS_CLEARED'
  expiresAt: number
}

export interface ConfiguratorState {
  schema: 1
  catalogVersion: string
  selection: Selection
  slot: Slot | null
  undo: UndoSnapshot | null
  /** false prerenderissä ja ennen palautusta (STATE_MANAGEMENT.md §7). */
  restored: boolean
  notices: UiNotice[]
  noticeSeq: number
  /** Ensimmäisen latauksen avaa-kohde (vain vieritys/fokus, R-G13); kulutetaan kerran. */
  open: OpenTarget | null
}

export type Action =
  | { type: 'selectWebsiteType'; value: WebsiteType }
  | { type: 'removeWebsiteServices'; now: number }
  | { type: 'toggleAddon'; addon: AddonKey; value: boolean }
  | { type: 'setExtraLanguages'; value: number }
  | { type: 'togglePayment'; method: PaymentKey; value: boolean }
  | { type: 'setCare'; value: boolean }
  | { type: 'setUgcVideos'; value: UgcVideoCount }
  | { type: 'setUgcDaniel'; value: number }
  | { type: 'setUgcAdRights'; value: number }
  | { type: 'toggleCollab'; collab: CollabType; value: boolean }
  | { type: 'toggleCollabRights'; collab: CollabType; value: boolean }
  | { type: 'undo'; now: number }
  | { type: 'expireUndo'; now: number }
  | { type: 'clearSelections'; path: PathId; now: number }
  | { type: 'setSlot'; slot: Slot | null }
  | { type: 'restore'; selection: Selection; slot: Slot | null; notices: StateNotice[]; open?: OpenTarget | null }
  | { type: 'consumeOpen' }
  | { type: 'completeSubmission' }
  | { type: 'dismissNotice'; id: number }

export function initialState(): ConfiguratorState {
  return { schema: 1, catalogVersion: CATALOG_VERSION, selection: defaultSelection(), slot: null, undo: null, restored: false, notices: [], noticeSeq: 0, open: null }
}

function withNotices(state: ConfiguratorState, notices: StateNotice[]): ConfiguratorState {
  if (!notices.length) return state
  let seq = state.noticeSeq
  const added = notices.map((notice) => ({ id: ++seq, notice }))
  return { ...state, notices: added, noticeSeq: seq }
}

/** Valinnan muutos + normalisointi; ilmoitukset korvaavat edelliset (vain tuoreimmat näkyvät). */
function update(state: ConfiguratorState, mutate: (s: Selection) => void, extra: StateNotice[] = []): ConfiguratorState {
  const draft = cloneSelection(state.selection)
  mutate(draft)
  const { selection, notices } = normalize(draft, state.selection)
  if (deepEqual(selection, state.selection) && !extra.length) return state
  return withNotices({ ...state, selection, notices: [] }, [...notices, ...extra])
}

export function reducer(state: ConfiguratorState, action: Action): ConfiguratorState {
  switch (action.type) {
    case 'selectWebsiteType':
      return update(state, (s) => {
        s.website.type = action.value
      })
    case 'removeWebsiteServices': {
      const snapshot = cloneSelection(state.selection)
      const next = update(state, (s) => {
        const d = defaultSelection()
        s.website = d.website
        s.payments = d.payments
        s.care = false
      }, [{ code: 'WEBSITE_SERVICES_REMOVED' }])
      return { ...next, undo: { snapshot, label: 'WEBSITE_SERVICES_REMOVED', expiresAt: action.now + UNDO_MS } }
    }
    case 'toggleAddon': {
      const showsPayments = action.addon === 'shop' && action.value && !state.selection.website.shop
      return update(
        state,
        (s) => {
          s.website[action.addon] = action.value
        },
        showsPayments ? [{ code: 'PAYMENTS_SHOWN' }] : [],
      )
    }
    case 'setExtraLanguages':
      return update(state, (s) => {
        s.website.extraLanguages = action.value
      })
    case 'togglePayment':
      return update(state, (s) => {
        s.payments[action.method] = action.value
      })
    case 'setCare':
      return update(state, (s) => {
        s.care = action.value
      })
    case 'setUgcVideos':
      return update(state, (s) => {
        s.ugc.videos = action.value
      })
    case 'setUgcDaniel':
      return update(state, (s) => {
        s.ugc.danielCount = action.value
      })
    case 'setUgcAdRights':
      return update(state, (s) => {
        s.ugc.adRightsCount = action.value
      })
    case 'toggleCollab':
      return update(state, (s) => {
        s.collab[action.collab].selected = action.value
      })
    case 'toggleCollabRights':
      return update(state, (s) => {
        if (s.collab[action.collab].selected) s.collab[action.collab].rights = action.value
      })
    case 'undo': {
      if (!state.undo || action.now > state.undo.expiresAt) return { ...state, undo: null }
      return withNotices({ ...state, selection: cloneSelection(state.undo.snapshot), undo: null }, [{ code: 'UNDONE' }])
    }
    case 'expireUndo':
      return state.undo && action.now >= state.undo.expiresAt ? { ...state, undo: null } : state
    case 'clearSelections': {
      const snapshot = cloneSelection(state.selection)
      const next = update(state, (s) => {
        const d = defaultSelection()
        if (pathHasWebsite(action.path)) {
          s.website = d.website
          s.payments = d.payments
          s.care = false
        }
        if (pathHasOkkuva(action.path)) {
          s.ugc = d.ugc
          s.collab = d.collab
        }
      }, [{ code: 'SELECTIONS_CLEARED' }])
      return { ...next, undo: { snapshot, label: 'SELECTIONS_CLEARED', expiresAt: action.now + UNDO_MS } }
    }
    case 'setSlot':
      return { ...state, slot: action.slot }
    case 'restore': {
      const { selection } = normalize(action.selection)
      return withNotices({ ...state, selection, slot: action.slot, restored: true, notices: [], open: action.open ?? null }, action.notices)
    }
    case 'completeSubmission':
      return { ...state, selection: defaultSelection(), slot: null, undo: null, notices: [] }
    case 'consumeOpen':
      return state.open ? { ...state, open: null } : state
    case 'dismissNotice':
      return { ...state, notices: state.notices.filter((n) => n.id !== action.id) }
  }
}
