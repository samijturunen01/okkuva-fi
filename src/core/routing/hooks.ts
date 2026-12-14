import { useLocation } from 'react-router'
import { ROUTES } from '../runtime'
import { matchRoute, notFoundRoute, type AppRouteDef } from './registry'

/** Nykyinen reitti rekisteristä (404-reitti tuntemattomille poluille). */
export function useCurrentRoute(): AppRouteDef {
  const { pathname } = useLocation()
  return matchRoute(ROUTES, pathname) ?? notFoundRoute(ROUTES)
}
