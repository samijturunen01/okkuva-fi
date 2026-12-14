import { StrictMode, startTransition } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app/App'
import { PAGES } from './app/pages'
import { matchRoute, notFoundRoute, stripBase } from './core/routing/registry'
import { BASE_PATH, ROUTES } from './core/runtime'
import './styles/index.css'

const basename = BASE_PATH.replace(/\/$/, '') || '/'
const container = document.getElementById('root')!
const route = matchRoute(ROUTES, stripBase(window.location.pathname, BASE_PATH)) ?? notFoundRoute(ROUTES)

// Nykyisen sivun chunk ensin: hydraatio vastaa prerenderöityä HTML:ää ilman latausvälähdystä.
await PAGES[route.id].preload().catch(() => undefined)

const app = (
  <StrictMode>
    <BrowserRouter basename={basename} useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// Prerenderöidyt sivut hydratoidaan transitiossa (Starter S23); dev-palvelin renderöi alusta.
if (container.firstElementChild) startTransition(() => void hydrateRoot(container, app))
else createRoot(container).render(app)
