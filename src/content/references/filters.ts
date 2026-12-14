/**
 * Referenssien automaattinen suodatus (R-X10, REFERENCE_SYSTEM.md §5).
 * Tyhjät kategoriat piilotetaan; valintojen mukaiset referenssit vaiheessa 3.
 */
import type { PathId } from '../../domain/catalog/types'
import type { Selection } from '../../domain/selection/types'
import { CATEGORIES, CATEGORY_ORDER } from './categories.ts'
import type { Reference, ReferenceCategory } from './types.ts'

export type BuildMode = 'development' | 'preview' | 'production'

/** Tuotanto: vain published (+ oikeudet vahvistettu); esikatselu: published ja ready (R2, R10). */
export function visible(all: readonly Reference[], mode: BuildMode): Reference[] {
  return all.filter((r) => {
    if (r.status === 'published') return mode !== 'production' || r.rights.status === 'verified'
    return r.status === 'ready' && mode !== 'production'
  })
}

const byOrder = (a: Reference, b: Reference) => (a.type === b.type ? a.order - b.order : a.type === 'client-project' ? -1 : 1)

export interface ReferenceGroup {
  category: ReferenceCategory
  title: string
  references: Reference[]
}

/** Etusivu: kaikki näkyvät kategorioittain (§3 järjestys), tyhjät pois, enintään `limit` / kategoria. */
export function byCategory(refs: readonly Reference[], limit = 6, categories: readonly ReferenceCategory[] = CATEGORY_ORDER): ReferenceGroup[] {
  return categories
    .map((category) => ({
      category,
      title: CATEGORIES[category].title,
      references: refs
        .filter((r) => r.categories.includes(category))
        .sort((a, b) => a.order - b.order)
        .slice(0, limit),
    }))
    .filter((g) => g.references.length > 0)
}

/** Vaihe 2 (palvelusivut). */
export function forPath(refs: readonly Reference[], path: PathId, limit = 6): ReferenceGroup[] {
  if (path === 'okkuva') {
    const groups = byCategory(refs, limit, ['kaupallinen-yhteistyo', 'ugc', 'videotuotanto'])
    return groups
  }
  if (path === 'hades') return byCategory(refs, limit, ['verkkosivut', 'yllapito'])
  const boost = byCategory(refs, limit, ['kunnon-boosti'])
  // Bundle-referenssejä ei vielä ole → polkujen omat ryhmät omilla otsikoillaan (ei "bundle-referensseinä").
  return boost.length ? boost : byCategory(refs, limit, ['verkkosivut', 'videotuotanto'])
}

/** Vaihe 3: valittujen palveluiden kategoriat; tyhjä → paneeli piilotetaan. */
export function forSelection(refs: readonly Reference[], selection: Selection, path: PathId, limit = 4): Reference[] {
  const cats = new Set<ReferenceCategory>()
  const illustrates = new Set<'ugc' | 'kaupallinen-yhteistyo'>()
  if (path !== 'okkuva') {
    if (selection.website.type) cats.add('verkkosivut')
    if (selection.care) cats.add('yllapito')
  }
  if (path !== 'hades') {
    if (selection.ugc.videos > 0) {
      cats.add('ugc')
      illustrates.add('ugc')
    }
    if (selection.collab.interview.selected || selection.collab.destination.selected) {
      cats.add('kaupallinen-yhteistyo')
      illustrates.add('kaupallinen-yhteistyo')
    }
  }
  if (path === 'boost' && cats.size) cats.add('kunnon-boosti')
  return refs
    .filter((r) => r.categories.some((c) => cats.has(c)) || (r.illustrates ?? []).some((i) => illustrates.has(i)))
    .sort(byOrder)
    .slice(0, limit)
}

/** Työnäyte palvelun yhteydessä (illustrates), ei kategoriassa itsessään. */
export function isWorkSample(ref: Reference, context: 'ugc' | 'kaupallinen-yhteistyo' | null): boolean {
  return Boolean(context && ref.illustrates?.includes(context) && !ref.categories.includes(context))
}
