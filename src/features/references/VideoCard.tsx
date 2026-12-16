import { track } from '../../core/analytics'
import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Reference } from '../../content/references/types'
import { Icon } from '../../ui/Icon'
import { formatDuration, formatMegabytes, posterSources, videoInfo, videoSrc } from './media'
import { previewAllowed, previewStore, prefersLightVideo } from './previewStore'
import { ReferenceLabels } from './ReferenceLabels'
import styles from './References.module.css'

const VideoDialog = lazy(() => import('./VideoDialog'))

/**
 * Videokortti (DESIGN_SYSTEM.md §6.8, REFERENCE_SYSTEM.md §7.3): sivun avautuessa vain poster.
 * Äänetön ≤ 4,5 s esikatselu vain, kun kaikki ehdot täyttyvät (näkyvissä/hiiren alla, ei reduced
 * motionia, ei Save-Dataa, ei hidasta yhteyttä) ja vain yksi kerrallaan. Täysi video vasta painalluksesta.
 */
export function VideoCard({ reference, context, eager = false }: { reference: Reference; context?: 'ugc' | 'kaupallinen-yhteistyo' | null; eager?: boolean }) {
  const v = reference.media.video!
  const info = videoInfo(v.key)
  const poster = posterSources(v.key)
  const cardRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [previewing, setPreviewing] = useState(false)
  const [open, setOpen] = useState(false)
  const active = useSyncExternalStore(previewStore.subscribe, previewStore.get, () => null) === reference.id
  const lightVideo = typeof window !== 'undefined' && open ? prefersLightVideo() : false
  const fullBytes = info ? (lightVideo ? info.bytes.full540 : info.bytes.full720) : 0

  // Kosketuslaitteilla esikatselu käynnistyy, kun kortti on ≥ 60 % näkyvissä (keskimmäinen voittaa).
  useEffect(() => {
    const el = cardRef.current
    if (!el || window.matchMedia('(hover: hover)').matches || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.6 && previewAllowed()) previewStore.set(reference.id)
        else if (previewStore.get() === reference.id) previewStore.set(null)
      },
      { threshold: [0, 0.6, 1] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reference.id])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (active && previewAllowed() && !open) {
      video.src = videoSrc(v.key, 'preview')
      video.play().catch(() => undefined)
    } else if (video.getAttribute('src')) {
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [active, open, v.key])

  const start = () => previewAllowed() && previewStore.set(reference.id)
  const stop = () => previewStore.get() === reference.id && previewStore.set(null)

  return (
    <article ref={cardRef} className={styles.videoCard} onMouseEnter={start} onMouseLeave={stop} onFocus={start} onBlur={stop}>
      <div className={styles.phone}>
        <picture>
          <source type="image/avif" srcSet={poster.avif} sizes="(min-width: 1024px) 220px, 46vw" />
          <source type="image/webp" srcSet={poster.webp} sizes="(min-width: 1024px) 220px, 46vw" />
          <img
            className={styles.poster}
            src={poster.fallback}
            alt={`Videon "${reference.title}" aloituskuva`}
            width={360}
            height={640}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
        </picture>
        <video
          ref={videoRef}
          className={styles.preview}
          data-active={previewing || undefined}
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPreviewing(true)}
          onPause={() => setPreviewing(false)}
          onEmptied={() => setPreviewing(false)}
          onEnded={() => previewStore.get() === reference.id && previewStore.set(null)}
        />
      </div>
      <div className={styles.videoBody}>
        <ReferenceLabels reference={reference} context={context} />
        <h3 className={styles.refTitle}>{reference.title}</h3>
        <p className={styles.refDesc}>{reference.description}</p>
        <button type="button" className={styles.play} onClick={() => {
            track('reference_play', { category: context ?? reference.categories[0], type: 'video' })
            setOpen(true)
          }} aria-haspopup="dialog">
          <span className={styles.playIcon} aria-hidden="true">
            <Icon name="play" size={16} />
          </span>
          <span>
            Toista video
            <span className={styles.playMeta}>
              {' '}
              · {formatDuration(v.durationSec)}
              {info ? ` · ${formatMegabytes(info.bytes.full720)}` : ''}
            </span>
          </span>
        </button>
      </div>
      {open && (
        <Suspense fallback={null}>
          <VideoDialog reference={reference} src={videoSrc(v.key, lightVideo ? 'full-540' : 'full-720')} poster={poster.fallback} bytes={fullBytes} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </article>
  )
}
