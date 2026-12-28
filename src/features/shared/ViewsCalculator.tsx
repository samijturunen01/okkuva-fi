import { useId, useState } from 'react'
import { formatEuros } from '../../domain/pricing/money'
import { performanceFee, tierRanges } from '../../domain/pricing/performanceFee'
import { calculatorCopy as t } from '../../content/copy/pricing'
import styles from './Shared.module.css'

const PRESETS = [10_000, 30_000, 60_000, 80_000]
const fmt = (n: number) => n.toLocaleString('fi-FI').replace(/\s/g, ' ')

/**
 * Esimerkkilaskuri (PRICING_ENGINE.md §7, P-T06): numerokenttä + liukusäädin + pikavalinnat
 * (vetämiselle aina vaihtoehto, WCAG 2.5.7). Arvo on komponentin paikallinen tila – EI muuta
 * valintoja, hintaa eikä lähetettävää dataa.
 */
export function ViewsCalculator({ id }: { id?: string }) {
  const auto = useId().replace(/:/g, '')
  const base = id ?? `laskuri-${auto}`
  const [raw, setRaw] = useState('30000')
  const parsed = raw.trim() === '' ? Number.NaN : Number(raw.replace(/\s/g, ''))
  const result = performanceFee(parsed)
  const [lastViews, setLastViews] = useState(30_000)
  const views = result.ok ? parsed : lastViews
  const shown = performanceFee(views)
  const update = (value: string) => {
    setRaw(value)
    const n = value.trim() === '' ? Number.NaN : Number(value.replace(/\s/g, ''))
    if (performanceFee(n).ok) setLastViews(n)
  }
  const ranges = tierRanges()
  const rangeText = (min: number, max: number | null) => (max === null ? `vähintään ${fmt(min)}` : `${fmt(min)}\u2060–\u2060${fmt(max)}` /* sananliitin: väli ei katkea viivan kohdalta (OP-36) */)
  return (
    <div className={styles.calculator} id={base}>
      <p className={styles.calcTitle}>{t.title}</p>
      <div className={styles.calcInputs}>
        <label className={styles.calcLabel} htmlFor={`${base}-luku`}>
          {t.inputLabel}
        </label>
        <input
          id={`${base}-luku`}
          className={styles.calcNumber}
          type="text"
          inputMode="numeric"
          value={raw}
          aria-invalid={!result.ok || undefined}
          aria-describedby={`${base}-tulos${result.ok ? '' : ` ${base}-virhe`}`}
          onChange={(e) => update(e.currentTarget.value)}
        />
        {!result.ok && (
          <p className={styles.calcError} id={`${base}-virhe`}>
            {t.invalid}
          </p>
        )}
        <input
          className={styles.calcRange}
          type="range"
          min={0}
          max={100_000}
          step={1_000}
          value={Math.min(100_000, views)}
          aria-label={t.sliderLabel}
          onChange={(e) => update(e.currentTarget.value)}
        />
        <div className={styles.presets} role="group" aria-label={t.presetsLabel}>
          {PRESETS.map((p) => (
            <button key={p} type="button" className={styles.preset} aria-pressed={parsed === p} onClick={() => update(String(p))}>
              {fmt(p)}
            </button>
          ))}
        </div>
      </div>
      <p className={styles.calcResult} id={`${base}-tulos`} aria-live="polite">
        {shown.ok && t.result(formatEuros(shown.feeCents), rangeText(shown.tier.minViews, shown.tier.maxViews))}
      </p>
      <table className={styles.tierTable}>
        <caption className="sr-only">Lisälaskutus näyttökertojen mukaan</caption>
        <thead>
          <tr>
            <th scope="col">Näyttökerrat (IG + FB, 7 pv)</th>
            <th scope="col">Lisälaskutus / video</th>
          </tr>
        </thead>
        <tbody>
          {ranges.map((r) => (
            <tr key={r.index} data-active={shown.ok && shown.tier.index === r.index ? true : undefined}>
              <td>{r.maxViews === null ? `Vähintään ${fmt(r.minViews)}` : r.minViews === 0 ? `Alle ${fmt(r.maxViews + 1)}` : rangeText(r.minViews, r.maxViews)}</td>
              <td className="tnum">{formatEuros(r.feeCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.calcNote}>{t.disclaimer}</p>
    </div>
  )
}
