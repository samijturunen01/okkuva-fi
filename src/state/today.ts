/**
 * "Tänään Helsingissä" selaimessa (BOOKING_REQUEST.md §3). Domain-ydin ei lue kelloa – tämä arvo
 * annetaan sille parametrina. Apps Script käyttää vastaavasti Utilities.formatDatea.
 */
export function helsinkiToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/** Onko laitteen aikavyöhyke muu kuin Europe/Helsinki (aikavyöhykehuomautus, §4.3). */
export function deviceOutsideHelsinki(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    return Boolean(tz) && tz !== 'Europe/Helsinki'
  } catch {
    return false
  }
}
