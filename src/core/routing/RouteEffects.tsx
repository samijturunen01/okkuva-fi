import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { MAIN_ID } from '../a11y/landmarks'
import { focusPageHeading } from '../a11y/focus'
import { THEME_COLOR, buildHead } from '../seo/head'
import { ROUTES, SITE_MODE, SITE_URL, site } from '../runtime'
import { useCurrentRoute } from './hooks'
import type { AppRouteDef } from './registry'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Ruudunlukijalle ilmoitettava sivun nimi ("Vaihe 2/3: Kokoa paketti – …"); vaiheet Palvelu · Kokoa · Varaa (OP-33). */
export function announcementFor(route: AppRouteDef): string {
  const name = route.title.split(' | ')[0]
  return route.step && route.step > 1 ? `Vaihe ${route.step}/3: ${name}` : name
}

/**
 * Teema reitin mukaan (TP-11): <html data-theme>. Prerender kirjoittaa saman arvon valmiiksi,
 * joten välähdystä ei synny; asiakaspuolen siirtymissä teema vaihtuu layout-vaiheessa, jolloin
 * View Transition (navigateWithTransition) kuvaa uuden tilan.
 */
export function ThemeSync() {
  const route = useCurrentRoute()
  useIsoLayoutEffect(() => {
    const root = document.documentElement
    if (root.dataset.theme !== route.theme) root.dataset.theme = route.theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[route.theme])
  }, [route.theme])
  return null
}

/** <title> ja head-tagit asiakaspuolen siirtymissä (Starter S5 HeadManager). */
export function HeadManager() {
  const route = useCurrentRoute()
  const first = useRef(true)
  useEffect(() => {
    const prerendered = first.current && document.head.querySelector('meta[name="description"][data-head]')
    first.current = false
    if (prerendered) return
    const head = buildHead({ route, routes: ROUTES, site, mode: SITE_MODE, siteUrl: SITE_URL })
    document.title = head.title
    document.head.querySelectorAll('[data-head]').forEach((el) => el.remove())
    for (const tag of head.tags) {
      const el = document.createElement(tag.tag)
      for (const [name, value] of Object.entries(tag.attrs)) el.setAttribute(name, value)
      el.setAttribute('data-head', '')
      if (tag.children) el.textContent = tag.children
      document.head.appendChild(el)
    }
  }, [route])
  return null
}

/** Tallennetut vierityskohdat historiamerkinnöittäin (vain muistissa). */
const positions = new Map<string, number>()

/**
 * Reitinvaihdon fokus, ilmoitus ja vieritys (Starter S18, STATE_MANAGEMENT.md §6.4):
 *  - uusi sivu (PUSH/REPLACE): ylös, fokus H1:een, sivun nimi aria-live-alueelle
 *  - takaisin/eteenpäin (POP): tallennettu vierityskohta palautetaan
 *  - saman sivun kyselymuutokset (URL-peili replaceStatella) eivät vieritä eivätkä siirrä fokusta
 */
export function RouteEffects() {
  const location = useLocation()
  const navType = useNavigationType()
  const route = useCurrentRoute()
  const first = useRef(true)
  const prevPath = useRef(location.pathname)
  const keyRef = useRef(location.key)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    let raf = 0
    const save = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => positions.set(keyRef.current, window.scrollY))
    }
    window.addEventListener('scroll', save, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', save)
    }
  }, [])

  useIsoLayoutEffect(() => {
    const samePage = prevPath.current === location.pathname
    prevPath.current = location.pathname
    keyRef.current = location.key
    if (first.current) {
      first.current = false
      return
    }
    if (samePage) return
    if (navType === 'POP') {
      window.scrollTo({ top: positions.get(location.key) ?? 0, left: 0, behavior: 'instant' })
      document.getElementById(MAIN_ID)?.focus({ preventScroll: true })
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      focusPageHeading()
    }
    const id = window.setTimeout(() => setMessage(announcementFor(route)), 60)
    return () => window.clearTimeout(id)
  }, [location.key])

  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true" data-route-announcer="">
      {message}
    </p>
  )
}
