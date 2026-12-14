/**
 * Projektio polulle (PRICING_ENGINE.md §3, TP-09): polkuun kuulumattomat osat palautetaan
 * oletusarvoihin. Vain projisoitu valinta hinnoitellaan, näytetään yhteenvedossa ja lähetetään;
 * muut osat "lepäävät" tilassa.
 */
import type { PathId } from '../catalog/types'
import { cloneSelection, defaultSelection } from './defaults'
import type { Selection } from './types'

export function pathHasWebsite(path: PathId): boolean {
  return path !== 'okkuva'
}

export function pathHasOkkuva(path: PathId): boolean {
  return path !== 'hades'
}

export function project(selection: Selection, path: PathId): Selection {
  const d = defaultSelection()
  const out = cloneSelection(selection)
  if (!pathHasWebsite(path)) {
    out.website = d.website
    out.payments = d.payments
    out.care = d.care
  } else if (!out.website.shop) {
    // Maksutavat näkyvät ja hinnoitellaan vain verkkokaupan kanssa (R-H5).
    out.payments = d.payments
  }
  if (!pathHasOkkuva(path)) {
    out.ugc = d.ugc
    out.collab = d.collab
  }
  return out
}
