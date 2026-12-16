/**
 * Analytiikkasuostumus (SEO_ANALYTICS.md §8.5) – käytössä vasta tasolla 1. Tallennetaan vain
 * valinta (`okh:consent:v1` localStorageen) ja vasta, kun kävijä tekee sen. Ei tunnisteita.
 */
export type Consent = 'unknown' | 'granted' | 'denied'

export const CONSENT_KEY = 'okh:consent:v1'

export function getConsent(): Consent {
  try {
    const value = typeof localStorage === 'undefined' ? null : localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : 'unknown'
  } catch {
    return 'unknown'
  }
}

export function setConsent(value: Exclude<Consent, 'unknown'>): void {
  try {
    localStorage.setItem(CONSENT_KEY, value)
  } catch {
    /* tallennus estetty: valinta koskee vain tätä sivunlatausta */
  }
}
