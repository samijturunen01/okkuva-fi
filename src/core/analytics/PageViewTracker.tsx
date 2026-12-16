import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import type { AppRouteDef } from '../routing/registry'
import { track } from './index'

/**
 * Yksi page_view jokaista historiamerkintää kohden (ei tuplia StrictModessa). Sivun nimi on reitin
 * analyticsName – ei polkua eikä kyselyä (SEO_ANALYTICS §8.3). Vaiheet 2–4: myös step_enter.
 */
export function PageViewTracker({ route }: { route: AppRouteDef }) {
  const { key } = useLocation()
  const last = useRef<string | null>(null)
  useEffect(() => {
    if (last.current === key) return
    last.current = key
    track('page_view', { page: route.analyticsName, ...(route.step ? { step: route.step } : {}) })
    if (route.id === 'home') track('home_view')
    if (route.pathId && route.step && route.step >= 2) track('step_enter', { path: route.pathId, step: route.step })
  }, [key, route])
  return null
}
