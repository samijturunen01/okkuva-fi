/**
 * Mediaviittaukset referenssidatasta (TP-16): kaikki osoitteet mediaUrl()-funktion kautta,
 * joten siirto CDN:ään on yksi build-muuttuja (MEDIA_BASE_URL).
 */
import manifestJson from '../../../media/manifest.json'
import { mediaUrl } from '../../core/runtime'

interface VideoManifest {
  posterWidths: number[]
  bytes: { preview: number; full540: number; full720: number; poster360: number }
}
interface ImageManifest {
  width: number
  height: number
  widths: number[]
}
const manifest = manifestJson as { videos: Record<string, VideoManifest>; images: Record<string, ImageManifest> }

export function videoInfo(key: string): VideoManifest | undefined {
  return manifest.videos[key]
}

export function imageInfo(key: string): ImageManifest | undefined {
  return manifest.images[key]
}

export function posterSources(key: string) {
  const widths = manifest.videos[key]?.posterWidths ?? [270, 360, 540, 720]
  const set = (ext: string) => widths.map((w) => `${mediaUrl(`media/${key}/poster-${w}.${ext}`)} ${w}w`).join(', ')
  return { avif: set('avif'), webp: set('webp'), fallback: mediaUrl(`media/${key}/poster-360.webp`) }
}

export function screenSources(key: string) {
  const [id, kind] = key.split('/')
  const info = manifest.images[key]
  const widths = info?.widths ?? []
  const set = (ext: string) => widths.map((w) => `${mediaUrl(`media/${id}/${kind}-${w}.${ext}`)} ${w}w`).join(', ')
  const mid = widths[Math.min(1, widths.length - 1)] ?? 640
  return { avif: set('avif'), webp: set('webp'), fallback: mediaUrl(`media/${id}/${kind}-${mid}.webp`), width: info?.width ?? 1600, height: info?.height ?? 1000 }
}

export function videoSrc(key: string, rendition: 'preview' | 'full-540' | 'full-720'): string {
  return mediaUrl(`media/${key}/${rendition}.mp4`)
}

/** "1.16" (min.s) */
export function formatDuration(sec: number): string {
  const s = Math.round(sec)
  return `${Math.floor(s / 60)}.${String(s % 60).padStart(2, '0')}`
}

/** "n. 8 Mt" */
export function formatMegabytes(bytes: number): string {
  const mb = bytes / 1_048_576
  return `n. ${mb < 1 ? mb.toFixed(1).replace('.', ',') : Math.round(mb)} Mt`
}
