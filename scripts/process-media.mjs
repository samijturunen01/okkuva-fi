/**
 * Mediaputki (REFERENCE_SYSTEM.md §7.2, Starter S21 + Okkuvan optimize-media.mjs (O1) laajennettuna).
 *
 *   media-src/videos/<slug>.mp4, <slug>-preview.mp4, <slug>-poster.webp
 *     → media/<slug>/poster-{270,360,540,720}.{avif,webp}, preview.mp4 (4,5 s, 360×640, ei ääntä),
 *       full-540.mp4, full-720.mp4 (+faststart, avainruutu 2 s)
 *   media-src/screens/<id>-{desktop,mobile}.webp
 *     → media/<id>/{desktop,mobile}-<leveys>.{avif,webp}
 *   media/manifest.json (mitat, leveydet, tavukoot – komponentit ja check-references lukevat tämän)
 *
 * ffmpeg: FFMPEG_PATH, ffmpeg-static (npm i --no-save ffmpeg-static) tai järjestelmän ffmpeg.
 * Ajetaan kehittäjän koneella, ei CI:ssä. Ei suurenna lähdettä. Inkrementaalinen (--force = kaikki).
 *
 *   npm run media                 kaikki
 *   npm run media -- pulla-puoti  yksi kohde
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const SRC = path.join(root, 'media-src')
const OUT = path.join(root, 'media')
const force = process.argv.includes('--force')
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))

export const VIDEO_SLUGS = [
  'pulla-puoti',
  'pulla-puoti-2',
  'turtiaisen-kioski',
  'herkkupaja',
  'kioski-70-luku',
  'paateri-koli',
  'liekinheitin-kirkossa',
  'karjalainen-kansanmusiikki',
  'kekrijuhla',
]
export const SCREEN_IDS = ['pielisen-lumo', 'kuljetus-jumppanen']
export const POSTER_WIDTHS = [270, 360, 540, 720]
export const SCREEN_WIDTHS = { desktop: [640, 960, 1440], mobile: [240, 390, 585] }

function ffmpegPath() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH
  try {
    return createRequire(import.meta.url)('ffmpeg-static')
  } catch {
    return 'ffmpeg'
  }
}

const fresh = async (out, src) => !force && existsSync(out) && (await stat(out)).mtimeMs >= (await stat(src)).mtimeMs

async function encodeVideo(slug) {
  const dir = path.join(OUT, slug)
  await mkdir(dir, { recursive: true })
  const ff = ffmpegPath()
  const full = path.join(SRC, 'videos', `${slug}.mp4`)
  const previewSrc = path.join(SRC, 'videos', `${slug}-preview.mp4`)
  const posterSrc = path.join(SRC, 'videos', `${slug}-poster.webp`)
  const run = (args) => execFileSync(ff, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' })
  const keyframes = ['-force_key_frames', 'expr:gte(t,n_forced*2)']

  for (const w of POSTER_WIDTHS) {
    const avif = path.join(dir, `poster-${w}.avif`)
    if (!(await fresh(avif, posterSrc))) {
      await sharp(posterSrc).resize({ width: w, withoutEnlargement: true }).avif({ quality: 50, effort: 6 }).toFile(avif)
      await sharp(posterSrc).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72, effort: 6 }).toFile(path.join(dir, `poster-${w}.webp`))
    }
  }
  const preview = path.join(dir, 'preview.mp4')
  if (!(await fresh(preview, previewSrc))) {
    run(['-i', previewSrc, '-t', '4.5', '-an', '-vf', 'scale=360:640:flags=lanczos,fps=30', '-c:v', 'libx264', '-profile:v', 'main', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', preview])
  }
  const f720 = path.join(dir, 'full-720.mp4')
  if (!(await fresh(f720, full))) {
    run(['-i', full, '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '26', '-maxrate', '1150k', '-bufsize', '2300k', ...keyframes, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', f720])
  }
  const f540 = path.join(dir, 'full-540.mp4')
  if (!(await fresh(f540, full))) {
    run(['-i', full, '-vf', 'scale=540:960:flags=lanczos', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '28', '-maxrate', '700k', '-bufsize', '1400k', ...keyframes, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', f540])
  }
  const size = async (f) => (await stat(path.join(dir, f))).size
  return { posterWidths: POSTER_WIDTHS, bytes: { preview: await size('preview.mp4'), full540: await size('full-540.mp4'), full720: await size('full-720.mp4'), poster360: await size('poster-360.webp') } }
}

async function processScreen(id, kind) {
  const src = path.join(SRC, 'screens', `${id}-${kind}.webp`)
  const dir = path.join(OUT, id)
  await mkdir(dir, { recursive: true })
  const meta = await sharp(src).metadata()
  for (const w of SCREEN_WIDTHS[kind]) {
    const avif = path.join(dir, `${kind}-${w}.avif`)
    if (await fresh(avif, src)) continue
    await sharp(src).resize({ width: w, withoutEnlargement: true }).avif({ quality: 52, effort: 6 }).toFile(avif)
    await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 76, effort: 6 }).toFile(path.join(dir, `${kind}-${w}.webp`))
  }
  return { width: meta.width, height: meta.height, widths: SCREEN_WIDTHS[kind] }
}

const manifestFile = path.join(OUT, 'manifest.json')
const manifest = existsSync(manifestFile) ? JSON.parse(await readFile(manifestFile, 'utf8')) : { videos: {}, images: {} }

for (const slug of VIDEO_SLUGS.filter((s) => !only.length || only.includes(s))) {
  if (!existsSync(path.join(SRC, 'videos', `${slug}.mp4`))) {
    console.warn(`ohitetaan ${slug}: lähde puuttuu media-src/videos/`)
    continue
  }
  const started = Date.now()
  manifest.videos[slug] = await encodeVideo(slug)
  const b = manifest.videos[slug].bytes
  console.log(`${slug}: preview ${(b.preview / 1024).toFixed(0)} kt · 540p ${(b.full540 / 1048576).toFixed(1)} Mt · 720p ${(b.full720 / 1048576).toFixed(1)} Mt (${((Date.now() - started) / 1000).toFixed(0)} s)`)
}
for (const id of SCREEN_IDS.filter((s) => !only.length || only.includes(s))) {
  for (const kind of ['desktop', 'mobile']) manifest.images[`${id}/${kind}`] = await processScreen(id, kind)
  console.log(`${id}: kuvakaappaukset`)
}
manifest.videos = Object.fromEntries(Object.entries(manifest.videos).sort())
manifest.images = Object.fromEntries(Object.entries(manifest.images).sort())
await writeFile(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`media/manifest.json: ${Object.keys(manifest.videos).length} videota, ${Object.keys(manifest.images).length} kuvaa`)
await readdir(OUT)
