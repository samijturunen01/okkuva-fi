import type { ReactNode } from 'react'
import { BookingDraftProvider } from '../state/BookingDraftProvider'
import { ConfiguratorProvider } from '../state/ConfiguratorProvider'

/** Tilan tarjoajat reitittimen sisällä, kaikkien reittien yläpuolella (STATE_MANAGEMENT.md §1). */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ConfiguratorProvider>
      <BookingDraftProvider>{children}</BookingDraftProvider>
    </ConfiguratorProvider>
  )
}
