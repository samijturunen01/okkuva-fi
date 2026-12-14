import type { CategoryInfo, ReferenceCategory } from './types.ts'

/** Kategoriat ja niiden järjestys etusivulla (REFERENCE_SYSTEM.md §3). */
export const CATEGORIES: Readonly<Record<ReferenceCategory, CategoryInfo>> = {
  'kaupallinen-yhteistyo': { id: 'kaupallinen-yhteistyo', title: 'Kaupallinen yhteistyö', brand: 'okkuva', allowedTypes: ['client-project'], order: 1 },
  ugc: { id: 'ugc', title: 'UGC-markkinointi', brand: 'okkuva', allowedTypes: ['client-project'], order: 2 },
  videotuotanto: { id: 'videotuotanto', title: 'Videotyönäytteet', brand: 'okkuva', allowedTypes: ['client-project', 'own-content'], order: 3 },
  verkkosivut: { id: 'verkkosivut', title: 'Verkkosivut', brand: 'hades', allowedTypes: ['client-project'], order: 4 },
  yllapito: { id: 'yllapito', title: 'Ylläpito ja automaattiset päivitykset', brand: 'hades', allowedTypes: ['client-project'], order: 5 },
  'kunnon-boosti': { id: 'kunnon-boosti', title: 'Kunnon boosti', brand: 'boost', allowedTypes: ['client-project'], order: 6 },
}

export const CATEGORY_ORDER: readonly ReferenceCategory[] = Object.values(CATEGORIES)
  .sort((a, b) => a.order - b.order)
  .map((c) => c.id)
