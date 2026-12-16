/**
 * Kääntää domain-ytimen (src/domain/index.ts) Apps Scriptille: IIFE, globaali `OkkuvaCore`,
 * kohde ES2019, ei minifiointia (luettavuus Apps Script -editorissa) → apps-script/generated/Core.js.
 * PRICING_ENGINE.md §9, TP-05.
 *
 *   npm run build:core            kirjoittaa tiedoston
 *   npm run build:core -- --check epäonnistuu, jos repossa oleva tiedosto ei vastaa tuoretta buildia (CI)
 *
 * Tiedoston alkuun kirjoitetaan otsake: hinnaston versio, lähdetiedostojen SHA-256 ja "GENERATED".
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { build } from 'vite'
import { isMain } from './lib/is-main.mjs'

if (process.platform === 'win32' && /^[a-z]:/.test(process.cwd())) {
  process.chdir(process.cwd()[0].toUpperCase() + process.cwd().slice(1))
}

export const CORE_FILE = path.join('apps-script', 'generated', 'Core.js')

async function listSources(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await listSources(full)))
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') && entry.name !== 'test-helpers.ts') out.push(full)
  }
  return out.sort()
}

/** Lähdetiedostojen yhteinen SHA-256 (polut + sisällöt, rivinvaihdot normalisoituna). */
export async function sourceHash(root = process.cwd()) {
  const hash = createHash('sha256')
  for (const file of await listSources(path.join(root, 'src', 'domain'))) {
    hash.update(path.relative(root, file).replace(/\\/g, '/'))
    hash.update('\0')
    hash.update((await readFile(file, 'utf8')).replace(/\r\n/g, '\n'))
    hash.update('\0')
  }
  return hash.digest('hex')
}

export async function buildCore(root = process.cwd()) {
  const outDir = path.join(root, '.ssr', 'core')
  await build({
    root,
    configFile: false,
    logLevel: 'warn',
    build: {
      outDir,
      emptyOutDir: true,
      minify: false,
      target: 'es2019',
      copyPublicDir: false,
      lib: { entry: path.join(root, 'src', 'domain', 'index.ts'), formats: ['iife'], name: 'OkkuvaCore', fileName: () => 'core.js' },
    },
  })
  const body = (await readFile(path.join(outDir, 'core.js'), 'utf8')).replace(/\r\n/g, '\n')
  await rm(outDir, { recursive: true, force: true })
  const catalog = /CATALOG_VERSION = "([^"]+)"/.exec(body)?.[1] ?? 'tuntematon'
  const header = [
    '/**',
    ' * GENERATED – älä muokkaa käsin. Lähde: src/domain/ (npm run build:core).',
    ' * Okkuva × Hades Design – jaettu domain-ydin (hinnasto, valinnat, hinnoittelu, palaveriaika, lähetys).',
    ` * Hinnasto: ${catalog}`,
    ` * Lähteiden SHA-256: ${await sourceHash(root)}`,
    ' */',
    '',
  ].join('\n')
  // Hash myös ajonaikaisena vakiona: Apps Scriptin terveystarkistus raportoi sen (EMAIL_BACKEND.md §11).
  return `${header}${body.trimEnd()}\nvar OKKUVA_CORE_HASH = '${await sourceHash(root)}';\n`
}

if (isMain(import.meta.url)) {
  const root = process.cwd()
  const fresh = await buildCore(root)
  const file = path.join(root, CORE_FILE)
  if (process.argv.includes('--check')) {
    const current = await readFile(file, 'utf8').catch(() => '')
    if (current.replace(/\r\n/g, '\n') !== fresh) {
      console.error(`${CORE_FILE} ei vastaa src/domain/-lähdettä – aja: npm run build:core`)
      process.exit(1)
    }
    console.log(`${CORE_FILE} on ajan tasalla.`)
  } else {
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, fresh)
    console.log(`Kirjoitettu ${CORE_FILE} (${(fresh.length / 1024).toFixed(1)} kt)`)
  }
}
