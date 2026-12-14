/**
 * Raha kokonaislukusentteinä, prosentit peruspisteinä (TP-06, PRICING_ENGINE.md §5, §8).
 * Ei Intl-riippuvuutta: tulos on identtinen selaimessa ja Apps Scriptissä.
 */

/** Sitova välilyönti (U+00A0): tuhaterotin ja euromerkin edessä. */
export const NBSP = ' '
/** Miinusmerkki (U+2212) alennuksille. */
export const MINUS = '−'

/** round(cents × bp / 10 000), puolikkaat ylöspäin; ei-negatiivisille kokonaisluvuille. */
export function roundHalfUp(cents: number, bp: number): number {
  return Math.floor((cents * bp + 5_000) / 10_000)
}

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
}

/**
 * 164000 → "1 640 €", 18333 → "183,33 €", 0 → "0 €", −41000 → "−410 €".
 * Tasaeuroissa ei desimaaleja; muuten kaksi desimaalia pilkulla.
 */
export function formatEuros(cents: number): string {
  const sign = cents < 0 ? MINUS : ''
  const abs = Math.abs(Math.trunc(cents))
  const euros = Math.floor(abs / 100)
  const rest = abs % 100
  const decimals = rest === 0 ? '' : `,${String(rest).padStart(2, '0')}`
  return `${sign}${groupThousands(String(euros))}${decimals}${NBSP}€`
}

/** "1 640 € + alv" */
export function formatOneTime(cents: number): string {
  return `${formatEuros(cents)} + alv`
}

/** "95 €/kk + alv" */
export function formatMonthly(cents: number): string {
  return `${formatEuros(cents)}/kk + alv`
}

/** Ruudunlukijalle: 164000 → "1640 euroa" / 18333 → "183,33 euroa". */
export function spokenEuros(cents: number): string {
  const abs = Math.abs(Math.trunc(cents))
  const euros = Math.floor(abs / 100)
  const rest = abs % 100
  return `${euros}${rest ? `,${String(rest).padStart(2, '0')}` : ''} euroa`
}
