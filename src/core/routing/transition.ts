import { useCallback, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import { prefersReducedMotion } from '../a11y/focus'

type DocWithVT = Document & { startViewTransition?: (cb: () => void) => unknown }

/**
 * Navigointi View Transitionilla (DESIGN_SYSTEM.md §8, TP-04): valitun kortin pinta laajenee
 * palvelusivun yläosaksi ja teema vaihtuu siirtymän aikana. Ei tukea tai reduced motion →
 * tavallinen navigointi. Muokkausnäppäimillä (uusi välilehti) selaimen oletus.
 */
export function useTransitionLink(to: string) {
  const navigate = useNavigate()
  return useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      const doc = document as DocWithVT
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!doc.startViewTransition || prefersReducedMotion()) return
      event.preventDefault()
      doc.startViewTransition(() => {
        flushSync(() => navigate(to))
      })
    },
    [navigate, to],
  )
}
