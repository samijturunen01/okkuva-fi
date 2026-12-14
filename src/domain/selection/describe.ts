/**
 * Valintojen lyhyet kuvaukset polunvaihdon ilmoituksiin ja ristiinmyyntiin
 * (STATE_MANAGEMENT.md §4.1: "Palautettiin: 3 UGC-videota").
 */
import type { PathId } from '../catalog/types'
import { languagesLabel, videosLabel } from '../pricing/price'
import { pathHasOkkuva, pathHasWebsite, project } from './project'
import type { Selection } from './types'

export interface DescribedItem {
  key: string
  label: string
}

export function describeSelection(selection: Selection, path: PathId): DescribedItem[] {
  const s = project(selection, path)
  const items: DescribedItem[] = []
  if (pathHasWebsite(path)) {
    const w = s.website
    if (w.type) items.push({ key: 'website-type', label: w.type === 'one-page' ? 'Yksisivuiset verkkosivut' : 'Monisivuiset verkkosivut' })
    if (w.booking) items.push({ key: 'booking', label: 'Ajanvarauskalenteri' })
    if (w.shop) items.push({ key: 'shop', label: 'Verkkokauppa' })
    if (w.extraLanguages > 0) items.push({ key: 'languages', label: `Monikielisyys, ${languagesLabel(w.extraLanguages)}` })
    if (w.analytics) items.push({ key: 'analytics', label: 'Analytiikka' })
    if (s.care) items.push({ key: 'care', label: 'Ylläpito' })
  }
  if (pathHasOkkuva(path)) {
    const u = s.ugc
    if (u.videos > 0) items.push({ key: 'ugc', label: u.videos === 1 ? '1 UGC-video' : `${u.videos} UGC-videota` })
    if (u.danielCount > 0) items.push({ key: 'ugc-daniel', label: `Daniel esiintyy, ${videosLabel(u.danielCount)}` })
    if (u.adRightsCount > 0) items.push({ key: 'ugc-ad-rights', label: `Mainosoikeudet, ${videosLabel(u.adRightsCount)}` })
    if (s.collab.interview.selected) items.push({ key: 'collab-interview', label: `Yrityshaastattelu${s.collab.interview.rights ? ' + oikeudet' : ''}` })
    if (s.collab.destination.selected) items.push({ key: 'collab-destination', label: `Kohde-esittely${s.collab.destination.rights ? ' + oikeudet' : ''}` })
  }
  return items
}

/** Polunvaihdossa aktivoituvat ja lepäämään jäävät valinnat (TP-09). */
export function pathSwitchDiff(selection: Selection, from: PathId, to: PathId): { activated: DescribedItem[]; parked: DescribedItem[] } {
  const a = describeSelection(selection, from)
  const b = describeSelection(selection, to)
  const keysA = new Set(a.map((i) => i.key))
  const keysB = new Set(b.map((i) => i.key))
  return { activated: b.filter((i) => !keysA.has(i.key)), parked: a.filter((i) => !keysB.has(i.key)) }
}

/** Lepäävät (toisen polun) valinnat, jotka eivät näy tämän polun hinnassa. */
export function restingItems(selection: Selection, path: PathId): DescribedItem[] {
  return pathSwitchDiff(selection, path, 'boost').activated
}
