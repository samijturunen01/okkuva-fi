import { useState } from 'react'
import type { Reference } from '../../content/references/types'
import { Sheet } from '../../ui/Sheet'
import { ReferenceLabels } from './ReferenceLabels'
import styles from './References.module.css'

/**
 * Täysi video modaalissa (REFERENCE_SYSTEM.md §7.4): oma chunk, src asetetaan avattaessa ja
 * poistetaan suljettaessa (lataus katkeaa), natiivit ohjaimet, fokus palaa korttiin.
 */
export default function VideoDialog({ reference, src, poster, onClose }: { reference: Reference; src: string; poster: string; bytes: number; onClose: () => void }) {
  const [showTranscript, setShowTranscript] = useState(false)
  const transcript = reference.media.video?.transcript
  return (
    <Sheet open onClose={onClose} title={`${reference.title} – video`} variant="dialog" labelledBy={`video-${reference.id}`}>
      <div className={styles.dialogBody}>
        <video className={styles.fullVideo} src={src} poster={poster} controls autoPlay playsInline preload="metadata" aria-label={`${reference.title} – video`} />
        <div className={styles.dialogInfo}>
          <ReferenceLabels reference={reference} />
          <p>{reference.description}</p>
          {transcript && (
            <>
              <button type="button" className={styles.textButton} aria-expanded={showTranscript} onClick={() => setShowTranscript((s) => !s)}>
                {showTranscript ? 'Piilota tekstivastine' : 'Näytä tekstivastine'}
              </button>
              {showTranscript && <p className={styles.transcript}>{transcript}</p>}
            </>
          )}
        </div>
      </div>
    </Sheet>
  )
}
