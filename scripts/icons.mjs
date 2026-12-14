/**
 * Brändi- ja ikonitiedostot oikeisiin kokoihin (G-A5, DESIGN_SYSTEM.md §9, Starter S28-ajatus):
 *
 *   media-src/brand/okkuva-logo@2x.png → public/brand/okkuva-logo-{160,320,480}.webp (rajattu)
 *   media-src/brand/favicon.svg        → public/favicon.svg, favicon.ico (32), favicon-32.png,
 *                                        apple-touch-icon.png (180), icon-192.png, icon-512.png
 *   public/site.webmanifest
 *
 * Okkuvan logo on väliaikaisesti rasteri (G-A1, vektori puuttuu). Favicon = Okkuvan lasit,
 * koska sivusto on okkuva.fi. Ajetaan käsin: npm run icons (media-src/ ei ole versionhallinnassa).
 */
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const src = (p) => path.join(root, 'media-src', 'brand', p)
const pub = (p) => path.join(root, 'public', p)

await mkdir(pub('brand'), { recursive: true })

// Okkuva-logo: rajaus läpinäkyvästä reunasta, WebP-leveydet.
const trimmed = await sharp(src('okkuva-logo@2x.png')).trim().png().toBuffer()
const meta = await sharp(trimmed).metadata()
for (const width of [160, 320, 480]) {
  await sharp(trimmed).resize({ width }).webp({ quality: 88, alphaQuality: 100, effort: 6 }).toFile(pub(`brand/okkuva-logo-${width}.webp`))
}
console.log(`okkuva-logo: ${meta.width}×${meta.height} → 160/320/480 px`)

// Faviconit Okkuvan lasimerkistä (SVG on jo vektori).
await copyFile(src('favicon.svg'), pub('favicon.svg'))
const svg = await readFile(src('favicon.svg'))
const transparent = { r: 0, g: 0, b: 0, alpha: 0 }
const square = async (size, { padding = 0, background = transparent } = {}) => {
  const inner = Math.round(size * (1 - 2 * padding))
  const icon = await sharp(svg, { density: 512 }).resize(inner, inner, { fit: 'contain', background: transparent }).png().toBuffer()
  return sharp({ create: { width: size, height: size, channels: 4, background } }).composite([{ input: icon, gravity: 'center' }]).png().toBuffer()
}
const cream = { r: 255, g: 252, b: 248, alpha: 1 }
const png32 = await square(32)
await writeFile(pub('favicon-32.png'), png32)
await writeFile(pub('apple-touch-icon.png'), await square(180, { padding: 0.12, background: cream }))
await writeFile(pub('icon-192.png'), await square(192, { padding: 0.12, background: cream }))
await writeFile(pub('icon-512.png'), await square(512, { padding: 0.12, background: cream }))

// ICO, jonka sisällä 32 × 32 PNG (tuettu kaikissa nykyselaimissa).
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(1, 4)
const entry = Buffer.alloc(16)
entry.writeUInt8(32, 0)
entry.writeUInt8(32, 1)
entry.writeUInt8(0, 2)
entry.writeUInt8(0, 3)
entry.writeUInt16LE(1, 4)
entry.writeUInt16LE(32, 6)
entry.writeUInt32LE(png32.length, 8)
entry.writeUInt32LE(22, 12)
await writeFile(pub('favicon.ico'), Buffer.concat([header, entry, png32]))

await writeFile(
  pub('site.webmanifest'),
  `${JSON.stringify(
    {
      name: 'Okkuva × Hades Design',
      short_name: 'okkuva.fi',
      lang: 'fi',
      start_url: '.',
      display: 'browser',
      background_color: '#f5f0e8',
      theme_color: '#f5f0e8',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  )}\n`,
)
for (const f of ['favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) {
  const m = await sharp(pub(f)).metadata()
  console.log(`${f}: ${m.width}×${m.height}`)
}
