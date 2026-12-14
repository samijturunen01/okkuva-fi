/// <reference types="vite/client" />

/** Käännösaikaiset vakiot (src/config/build.ts → defineConstants). */
declare const __SITE_MODE__: 'development' | 'preview' | 'production'
declare const __SITE_URL__: string
declare const __FORM_ENDPOINT__: string
declare const __TURNSTILE_SITE_KEY__: string
declare const __MEDIA_BASE_URL__: string

declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>
  export default classes
}
