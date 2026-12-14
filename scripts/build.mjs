/**
 * Tuotantobuild: asiakasbundle → SSR-bundle → prerenderöity HTML jokaiselle reitille (Starter S3).
 *
 *   npm run build      (tyyppitarkistus + tämä skripti)
 *
 * Ympäristö (valinnainen, .env.example): SITE_MODE, SITE_URL, BASE_PATH, OUT_DIR, FORM_ENDPOINT,
 * TURNSTILE_SITE_KEY, MEDIA_BASE_URL. Oletustila on preview (noindex).
 */
import { rm } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { prerender } from './prerender.mjs'

if (process.platform === 'win32' && /^[a-z]:/.test(process.cwd())) {
  process.chdir(process.cwd()[0].toUpperCase() + process.cwd().slice(1))
}

const root = process.cwd()
const configFile = path.join(root, 'vite.config.ts')
const outDir = path.resolve(root, process.env.OUT_DIR?.trim() || 'dist')
const ssrDir = path.join(root, '.ssr', path.basename(outDir))

const started = Date.now()
await build({ root, configFile, logLevel: 'warn' })
await build({
  root,
  configFile,
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.tsx', outDir: ssrDir, emptyOutDir: true, copyPublicDir: false, minify: false },
})
try {
  const entry = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)
  await prerender({ entry, distDir: outDir })
} finally {
  await rm(ssrDir, { recursive: true, force: true })
}
console.log(`Build valmis ${((Date.now() - started) / 1000).toFixed(1)} s → ${path.relative(root, outDir) || '.'}`)
