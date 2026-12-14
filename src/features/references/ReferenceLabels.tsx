import { isPreview } from '../../core/runtime'
import type { Reference } from '../../content/references/types'
import { isWorkSample } from '../../content/references/filters'
import { Badge } from '../../ui/Badge'

/**
 * Tyyppimerkintä näkyy aina (REFERENCE_SYSTEM.md §3): "Asiakastyö · VisitKarelia" tai
 * "Danielin oma video"; palvelun yhteydessä lisäksi "Työnäyte" ja formaatti. Esikatselussa
 * vahvistamattomat merkitään "Oikeudet vahvistamatta" (R2).
 */
export function ReferenceLabels({ reference, context }: { reference: Reference; context?: 'ugc' | 'kaupallinen-yhteistyo' | null }) {
  const sample = isWorkSample(reference, context ?? null)
  return (
    <span className="ref-labels">
      {reference.type === 'client-project' ? (
        <Badge tone="neutral">Asiakastyö{reference.client ? ` · ${reference.client.name}` : ''}</Badge>
      ) : (
        <Badge tone="neutral">Danielin oma video</Badge>
      )}
      {sample && <Badge tone="outline">Työnäyte{reference.formatLabel ? ` · ${reference.formatLabel}` : ''}</Badge>}
      {!sample && reference.formatLabel && <Badge tone="outline">{reference.formatLabel}</Badge>}
      {isPreview && reference.rights.status !== 'verified' && <Badge tone="warning">Oikeudet vahvistamatta</Badge>}
    </span>
  )
}
