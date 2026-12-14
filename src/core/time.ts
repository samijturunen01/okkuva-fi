/** Kellon luku tapahtumankäsittelijöissä (ei renderöinnissä). */
export const now = (): number => Date.now()

/** Tyhjä tilaus useSyncExternalStorelle: arvo luetaan selaimesta, ei muutostapahtumia. */
export const noSubscribe = () => () => {}
