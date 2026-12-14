import styles from './Skeleton.module.css'

/** Luuranko palautuksen ajan (§6.12); shimmer pois reduced motionilla. */
export function Skeleton({ width = '100%', height = 16, className }: { width?: number | string; height?: number | string; className?: string }) {
  return <span className={[styles.skeleton, className].filter(Boolean).join(' ')} style={{ width, height }} aria-hidden="true" />
}
