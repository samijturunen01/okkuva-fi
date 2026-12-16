/**
 * JULKAISUPORTTI (DEPLOYMENT.md §3–§6, TESTING.md §10) – ajetaan valmiille buildille juuri ennen
 * julkaisua (deploy.yml). Estää:
 *  - väärän repositorion tai haaran (GitHub Actions: GITHUB_REPOSITORY, GITHUB_REF)
 *  - preview-buildin tuotantoon ja tuotantobuildin esikatseluosoitteeseen (SITE_URL ↔ tila ↔ robots)
 *  - puuttuvan tai luonnostilaisen tietosuojaselosteen, puuttuvan rekisterinpitäjän ja säilytysajan
 *  - tuotannon ilman lomakkeen endpointia tai Turnstile-avainta (myös Cloudflaren testiavaimet)
 *  - Apps Scriptin terveystarkistuksen (`?health=1`) poikkeaman: mode, hinnastoversio, Core.js-hash
 *  - avoimet kovat julkaisukriteerit (release-checklist.json, omistajan kuittaus)
 *
 *   npm run build && npm run verify:deploy            (tila ja osoitteet build-muuttujista)
 *   npm run verify:deploy -- --dir dist-prod --offline (ei terveystarkistusta – vain paikallinen kuiva-ajo)
 */
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { resolveBuild } from '../src/config/build.ts'
import { site as projectSite } from '../site.config.ts'
import { CATALOG_VERSION } from '../src/domain/catalog/catalog.ts'
import { isMain } from './lib/is-main.mjs'

/** Cloudflaren julkiset testiavaimet (aina läpäisevä / hylkäävä / pakotettu haaste). */
const TURNSTILE_TEST_KEYS = /^[123]x0{20,}A[AB]$/
const OPEN_MARK = '[Avoin ennen julkaisua]'

export function checkChecklist(checklist) {
  const errors = []
  const warnings = []
  if (!checklist || !Array.isArray(checklist.criteria)) return { errors: ['release-checklist.json puuttuu tai on virheellinen'], warnings }
  for (const c of checklist.criteria) {
    const signed = Boolean(c.by && /^\d{4}-\d{2}-\d{2}$/.test(c.date ?? ''))
    const done = (c.status === 'ok' && signed) || (c.status === 'waived' && signed && Boolean(c.note))
    if (done) continue
    const text = `${c.id} ${c.title} (${c.status}${c.status !== 'open' && !signed ? ', kuittaus puuttuu' : ''})`
    if (c.type === 'kova') errors.push(`julkaisukriteeri avoinna: ${text}`)
    else warnings.push(`materiaalikohtainen kriteeri avoinna: ${text}`)
  }
  return { errors, warnings }
}

/**
 * Puhdas tarkistus (yksikkötestattu). health = Apps Scriptin terveystarkistuksen vastaus tai null.
 */
export function verifyDeploy({ site, build, dir, env = {}, checklist, health, coreHash }) {
  const errors = []
  const warnings = []
  const production = build.mode === 'production'

  if (env.GITHUB_REPOSITORY) {
    const expected = `${site.deployment.githubOwner}/${site.deployment.repository}`
    if (env.GITHUB_REPOSITORY.toLowerCase() !== expected.toLowerCase()) errors.push(`väärä repositorio ${env.GITHUB_REPOSITORY} (odotettiin ${expected})`)
    if (env.GITHUB_REF && env.GITHUB_REF !== 'refs/heads/main') errors.push(`julkaisu vain main-haarasta (nyt ${env.GITHUB_REF})`)
  }

  if (build.mode === 'development') errors.push('development-buildia ei julkaista')
  const prodUrl = site.deployment.productionUrl
  if (production && build.siteUrl !== prodUrl) errors.push(`tuotantobuildin SITE_URL ${build.siteUrl} ≠ ${prodUrl}`)
  if (!production && build.siteUrl === prodUrl) errors.push(`esikatselubuildia ei julkaista tuotanto-osoitteeseen ${prodUrl}`)

  const read = (rel) => (existsSync(path.join(dir, rel)) ? readFileSync(path.join(dir, rel), 'utf8') : null)
  const index = read('index.html')
  if (!index) errors.push(`${dir}/index.html puuttuu – aja npm run build`)
  else {
    const robots = /<meta name="robots" content="([^"]+)"/.exec(index)?.[1] ?? ''
    if (production && !robots.startsWith('index')) errors.push(`tuotantobuildin etusivu on "${robots}" – väärä tila?`)
    if (!production && robots !== 'noindex, nofollow') errors.push(`esikatselubuildin etusivu ei ole noindex (${robots})`)
  }
  if (production && build.cname && read('CNAME')?.trim() !== build.cname) errors.push('CNAME puuttuu tai ei vastaa tuotannon domainia')

  const privacy = read('tietosuojaseloste.html')
  if (!privacy) errors.push('tietosuojaseloste.html puuttuu')
  if (production) {
    if (privacy?.includes(OPEN_MARK)) errors.push('tietosuojaselosteessa on avoimia kohtia (rekisterinpitäjä, peruste tai säilytysaika)')
    if (!site.privacy.controller) errors.push('site.config.ts → privacy.controller puuttuu (G-L1)')
    if (!site.privacy.retention) errors.push('site.config.ts → privacy.retention puuttuu (G-N4)')
    if (!build.formEndpoint) errors.push('FORM_ENDPOINT puuttuu – tuotannossa lomake ei saa olla kytkemättä')
    if (!build.turnstileSiteKey) errors.push('TURNSTILE_SITE_KEY puuttuu')
    else if (TURNSTILE_TEST_KEYS.test(build.turnstileSiteKey)) errors.push('TURNSTILE_SITE_KEY on Cloudflaren testiavain')

    if (!health) errors.push('Apps Scriptin terveystarkistus ei vastannut (FORM_ENDPOINT?health=1)')
    else {
      if (health.ok !== true) errors.push('terveystarkistus: ok ≠ true')
      if (health.mode !== 'production') errors.push(`Apps Script on tilassa "${health.mode}" (odotettiin production)`)
      if (!Array.isArray(health.catalogVersions) || !health.catalogVersions.includes(CATALOG_VERSION)) errors.push(`Apps Script ei tue hinnastoa ${CATALOG_VERSION} (${JSON.stringify(health.catalogVersions)})`)
      if (coreHash && health.coreHash !== coreHash) errors.push('Apps Scriptin Core.js ≠ repositorion generated/Core.js – clasp push + uusi käyttöönottoversio')
    }
    const c = checkChecklist(checklist)
    errors.push(...c.errors)
    warnings.push(...c.warnings)
  } else if (build.formEndpoint && health && health.mode === 'production') {
    warnings.push('esikatselu käyttää tuotannon Apps Scriptiä – testiprojekti suositeltu (TP-26)')
  }
  return { errors, warnings }
}

export function coreHashOf(root = process.cwd()) {
  const file = path.join(root, 'apps-script', 'generated', 'Core.js')
  return existsSync(file) ? (/Lähteiden SHA-256: ([0-9a-f]{64})/.exec(readFileSync(file, 'utf8'))?.[1] ?? null) : null
}

async function fetchHealth(endpoint, fetchImpl = fetch) {
  try {
    const url = `${endpoint}${endpoint.includes('?') ? '&' : '?'}health=1`
    const res = await fetchImpl(url, { redirect: 'follow', signal: AbortSignal.timeout(20_000) })
    return res.ok ? await res.json() : null
  } catch {
    return null
  }
}

if (isMain(import.meta.url)) {
  try {
    process.loadEnvFile('.env')
  } catch {
    /* ei .env-tiedostoa */
  }
  const argv = process.argv.slice(2)
  const i = argv.indexOf('--dir')
  const build = resolveBuild(process.env)
  const dir = path.resolve(i > -1 ? argv[i + 1] : build.outDir)
  const offline = argv.includes('--offline')
  const checklistFile = path.resolve('release-checklist.json')
  const checklist = existsSync(checklistFile) ? JSON.parse(readFileSync(checklistFile, 'utf8')) : null
  const health = build.formEndpoint && !offline ? await fetchHealth(build.formEndpoint) : null
  const { errors, warnings } = verifyDeploy({ site: projectSite, build, dir, env: process.env, checklist, health, coreHash: coreHashOf() })
  if (offline && build.mode === 'production') warnings.push('--offline: Apps Scriptin terveystarkistus ohitettiin (ei kelpaa julkaisuun)')
  for (const w of warnings) console.warn(`varoitus  ${w}`)
  for (const e of errors) console.error(`virhe     ${e}`)
  console.log(`verify-deploy: ${errors.length ? `JULKAISU ESTETTY – ${errors.length} virhettä` : 'OK'} (${build.mode}, ${build.siteUrl})`)
  process.exit(errors.length || (offline && build.mode === 'production') ? 1 : 0)
}
