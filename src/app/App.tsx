import { Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { SkipLink } from '../core/a11y/landmarks'
import { HeadManager, RouteEffects, ThemeSync } from '../core/routing/RouteEffects'
import { notFoundRoute, pageRoutes } from '../core/routing/registry'
import { ROUTES } from '../core/runtime'
import { AppProviders } from './AppProviders'
import { Layout } from './Layout'
import { PAGES } from './pages'

/**
 * Sovelluksen juuri: tila reitittimen sisällä mutta kaikkien reittien yläpuolella, joten valinnat
 * säilyvät kaikissa sisäisissä siirtymissä (STATE_MANAGEMENT.md §1).
 */
export function App() {
  const notFound = notFoundRoute(ROUTES)
  const NotFound = PAGES[notFound.id].Component
  return (
    <AppProviders>
      <ThemeSync />
      <HeadManager />
      <SkipLink />
      <RouteEffects />
      <Suspense fallback={null}>
        <Routes>
          {pageRoutes(ROUTES).map((route) => {
            const Page = PAGES[route.id].Component
            return (
              <Route
                key={route.id}
                path={route.path}
                element={
                  <Layout route={route}>
                    <Page route={route} />
                  </Layout>
                }
              />
            )
          })}
          <Route
            path="*"
            element={
              <Layout route={notFound}>
                <NotFound route={notFound} />
              </Layout>
            }
          />
        </Routes>
      </Suspense>
    </AppProviders>
  )
}
