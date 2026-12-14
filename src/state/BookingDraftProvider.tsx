import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { BookingContact } from '../domain/submission/submission'

/**
 * Yhteystietoluonnos VAIN muistissa (STATE_MANAGEMENT.md §1, R-X3): säilyy vaiheiden 3 ↔ 4 välillä
 * (WCAG 3.3.7), mutta ei koskaan tallennu selaimeen – sivun päivitys tyhjentää kentät.
 */
export const EMPTY_CONTACT: BookingContact = { company: '', name: '', email: '', phone: '', website: '', message: '' }

interface DraftValue {
  contact: BookingContact
  setField: (field: keyof BookingContact, value: string) => void
  reset: () => void
}

const DraftContext = createContext<DraftValue | null>(null)

export function BookingDraftProvider({ children }: { children: ReactNode }) {
  const [contact, setContact] = useState<BookingContact>(EMPTY_CONTACT)
  const setField = useCallback((field: keyof BookingContact, value: string) => setContact((c) => ({ ...c, [field]: value })), [])
  const reset = useCallback(() => setContact(EMPTY_CONTACT), [])
  const value = useMemo(() => ({ contact, setField, reset }), [contact, setField, reset])
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>
}

export function useBookingDraft(): DraftValue {
  const ctx = useContext(DraftContext)
  if (!ctx) throw new Error('useBookingDraft vaatii BookingDraftProviderin')
  return ctx
}
