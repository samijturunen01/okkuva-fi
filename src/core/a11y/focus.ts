/** Siirtää fokuksen elementtiin kuten natiivi ankkurilinkki, vierittämättä (Starter S18). */
export function focusElement(el: HTMLElement | null, options: { scroll?: boolean } = {}) {
  if (!el) return
  if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
  if (options.scroll) el.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

let pendingHeading: (() => void) | null = null

/**
 * Sivun H1 (fokus reitinvaihdossa, STATE_MANAGEMENT.md §6.4). Laiskasti ladattu sivu voi renderöityä
 * vasta reitinvaihdon jälkeen (View Transition + flushSync → Suspense-fallback, vanha sivu piilossa), joten H1:tä
 * odotetaan enintään `timeoutMs` – mutta vain, jos käyttäjä ei ole sillä välin siirtänyt fokusta.
 */
export function focusPageHeading(timeoutMs = 10_000) {
  pendingHeading?.()
  // Suspense piilottaa vanhan sivun (display: none) uuden latautuessa – vain näkyvä H1 kelpaa.
  const find = () => [...document.querySelectorAll<HTMLElement>('main h1')].find((h) => h.getClientRects().length > 0) ?? null
  const now = find()
  if (now) {
    focusElement(now)
    return
  }
  if (typeof MutationObserver === 'undefined') return
  const observer = new MutationObserver(() => {
    const h1 = find()
    if (!h1) return
    stop()
    const active = document.activeElement
    if (!active || active === document.body || active.id === 'sisalto') focusElement(h1)
  })
  const timer = window.setTimeout(() => stop(), timeoutMs)
  const stop = () => {
    observer.disconnect()
    window.clearTimeout(timer)
    pendingHeading = null
  }
  pendingHeading = stop
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'hidden'] })
}
