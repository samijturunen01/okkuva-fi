import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export interface PreloadableComponent<P> {
  Component: LazyExoticComponent<ComponentType<P>>
  preload: () => Promise<unknown>
}

/** React.lazy + preload: nykyisen reitin chunk ladataan ennen hydraatiota (ei latausvälähdystä). */
export function lazyPage<P extends object>(load: () => Promise<{ default: ComponentType<P> }>): PreloadableComponent<P> {
  let promise: Promise<{ default: ComponentType<P> }> | null = null
  const preload = () => (promise ??= load())
  return { Component: lazy(preload), preload }
}
