/**
 * Referenssien julkaisu- ja oikeusportti (REFERENCE_SYSTEM.md §4, R1–R10). Ajetaan buildin jälkeen
 * ja CI:ssä. Tila (SITE_MODE) ratkaisee: tuotannossa vahvistamaton julkaistu referenssi on virhe,
 * esikatselussa varoitus. R9: mediatiedostot olemassa ja kokobudjeteissa (media/manifest.json).
 *
 *   node scripts/check-references.mjs
 */
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { resolveBuild } from '../src/config/build.ts'
import { REFERENCES } from '../src/content/references/references.ts'
import { validateReferences } from '../src/content/references/validate.ts'
import { isMain } from './lib/is-main.mjs'

export const BUDGETS = { preview: 400 * 1024, full720: 15 * 1024 * 1024, poster360: 60 * 1024 }

export function mediaChecker(root = process.cwd()) {
  const manifestFile = path.join(root, 'media', 'manifest.json')
  const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : { videos: {}, images: {} }
  return (key, kind) => {
    if (kind === 'video') {
      const v = manifest.videos[key]
      if (!v) return `video ${key} puuttuu media/manifest.json:sta (aja npm run media)`
      for (const f of ['preview.mp4', 'full-540.mp4', 'full-720.mp4', 'poster-360.webp']) {
        if (!existsSync(path.join(root, 'media', key, f))) return `tiedosto media/${key}/${f} puuttuu`
      }
      if (v.bytes.preview > BUDGETS.preview) return `esikatselu ${Math.round(v.bytes.preview / 1024)} kt > ${BUDGETS.preview / 1024} kt`
      if (v.bytes.full720 > BUDGETS.full720) return `720p-video ${Math.round(v.bytes.full720 / 1048576)} Mt > 15 Mt`
      if (v.bytes.poster360 > BUDGETS.poster360) return `poster-360 ${Math.round(v.bytes.poster360 / 1024)} kt > ${BUDGETS.poster360 / 1024} kt`
      return null
    }
    const img = manifest.images[key]
    if (!img) return `kuva ${key} puuttuu media/manifest.json:sta`
    const [id, k] = key.split('/')
    for (const w of img.widths) if (!existsSync(path.join(root, 'media', id, `${k}-${w}.webp`))) return `tiedosto media/${id}/${k}-${w}.webp puuttuu`
    return null
  }
}

if (isMain(import.meta.url)) {
  try {
    process.loadEnvFile('.env')
  } catch {
    /* ei .env-tiedostoa */
  }
  const { mode } = resolveBuild(process.env)
  const issues = validateReferences(REFERENCES, mode, mediaChecker())
  const errors = issues.filter((i) => i.severity === 'error')
  const warnings = issues.filter((i) => i.severity === 'warning')
  for (const w of warnings) console.warn(`varoitus  ${w.rule} ${w.id}: ${w.message}`)
  for (const e of errors) console.error(`virhe     ${e.rule} ${e.id}: ${e.message}`)
  const published = REFERENCES.filter((r) => r.status === 'published').length
  if (errors.length) {
    console.error(`\ncheck-references: ${errors.length} virhettä (${mode})`)
    process.exit(1)
  }
  console.log(`check-references: OK (${mode}) – ${REFERENCES.length} referenssiä, julkaistuja ${published}, varoituksia ${warnings.length}`)
}
