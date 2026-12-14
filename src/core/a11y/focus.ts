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

/** Sivun H1 (fokus reitinvaihdossa, STATE_MANAGEMENT.md §6.4). */
export function focusPageHeading() {
  focusElement(document.querySelector<HTMLElement>('main h1'))
}
