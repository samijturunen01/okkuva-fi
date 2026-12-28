import { useEffect, useMemo, useRef, useState, type Dispatch } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import type { PageProps } from '../../app/pages'
import type { PathId } from '../../domain/catalog/types'
import { encodeSelection, OPEN_TARGETS, type OpenTarget } from '../../domain/selection/codec'
import { formatEuros, spokenEuros } from '../../domain/pricing/money'
import type { PriceBreakdown } from '../../domain/pricing/price'
import type { BundleStatus as Bundle, SelectionError } from '../../domain/selection/validate'
import { boostIntro } from '../../content/copy/boost'
import { PATH_NAMES, PATH_SLUGS, noscript } from '../../content/copy/common'
import { configuratorCopy as t } from '../../content/copy/configurator'
import { hadesInfo } from '../../content/copy/hades'
import { okkuvaInfo } from '../../content/copy/okkuva'
import { VALIDATION_TEXT, bundleCopy } from '../../content/copy/pricing'
import { REFERENCES } from '../../content/references/references'
import { forPath, visible } from '../../content/references/filters'
import { focusElement } from '../../core/a11y/focus'
import { SITE_MODE } from '../../core/runtime'
import { usePathSwitch, usePathView, useUrlMirror, type PathSwitchState } from '../../state/ConfiguratorProvider'
import type { Action, ConfiguratorState } from '../../state/reducer'
import { Button } from '../../ui/Button'
import { ErrorSummary, type SummaryError } from '../../ui/ErrorSummary'
import { Icon } from '../../ui/Icon'
import { Notice } from '../../ui/Notice'
import { Sheet } from '../../ui/Sheet'
import { ReferenceShowcase } from '../references/ReferenceShowcase'
import { CrossSell } from '../shared/CrossSell'
import { PriceBreakdownView } from '../shared/PriceBreakdown'
import { AreaNotices, AddonsSection, CareSection, CollabSection, PaymentsBlock, UgcSection, WebsiteTypeSection } from './sections'
import styles from './Configurator.module.css'

/** Polun pääsivun johdanto (OP-32: Okkuvan ja Hadesin kokoamissivu on myös palvelun esittely). */
const LEAD: Partial<Record<PathId, string>> = { okkuva: okkuvaInfo.lead, hades: hadesInfo.lead }
const REFERENCES_COPY: Record<PathId, { heading: string; intro: string }> = { okkuva: okkuvaInfo.references, hades: hadesInfo.references, boost: boostIntro.references }

const OPEN_SECTION: Record<OpenTarget, string> = { sivut: 'osio-sivut', lisat: 'osio-lisat', yllapito: 'osio-yllapito', ugc: 'osio-ugc', yhteistyo: 'osio-yhteistyo' }

export interface GuardState {
  guardErrors?: SelectionError['code'][]
}

function summaryErrors(errors: SelectionError[]): SummaryError[] {
  return errors.map((e) => VALIDATION_TEXT[e.code]).filter((x): x is { message: string; target: string } => Boolean(x))
}

/** Hinnan ja ilmoitusten aria-live (§6.5): viive 600 ms, ei jokaista askelta. */
function PriceAnnouncer({ breakdown, restored }: { breakdown: PriceBreakdown; restored: boolean }) {
  const [message, setMessage] = useState('')
  const first = useRef(true)
  const oneTime = breakdown.oneTime.totalCents
  const monthly = breakdown.monthly.totalCents
  useEffect(() => {
    if (!restored) return
    if (first.current) {
      first.current = false
      return
    }
    const id = window.setTimeout(() => setMessage(t.priceAnnouncement(spokenEuros(oneTime), monthly ? spokenEuros(monthly) : null)), 600)
    return () => window.clearTimeout(id)
  }, [oneTime, monthly, restored])
  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {message}
    </p>
  )
}

/** Bundle-ehtorivi (§6.7, OP-17): ikonit + teksti; rikkoutuneena varoitus ja toiminnot, ei automaattista siirtoa. */
function BundleStatusRow({
  bundle,
  everEligible,
  state,
  dispatch,
  onSwitch,
}: {
  bundle: Bundle
  everEligible: boolean
  state: ConfiguratorState
  dispatch: Dispatch<Action>
  onSwitch: (to: PathId) => void
}) {
  const item = (ok: boolean, okText: string, missing: string) => (
    <li data-ok={ok || undefined}>
      <Icon name={ok ? 'check' : 'info'} size={16} /> {ok ? okText : missing}
    </li>
  )
  const broken = everEligible && !bundle.eligible && (bundle.websiteOk || bundle.okkuvaOk)
  const jump = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ block: 'start' })
      focusElement(document.getElementById(`${id}-otsikko`))
    }
  }
  return (
    <div className={styles.bundleRow} data-eligible={bundle.eligible || undefined} data-broken={broken || undefined} id="bundle-ehdot">
      <ul className={styles.bundleChecks} aria-label="Kunnon boosti -alennuksen ehdot">
        {item(bundle.websiteOk, bundleCopy.websiteOk, bundleCopy.websiteMissing)}
        {item(bundle.okkuvaOk, bundleCopy.okkuvaOk, bundleCopy.okkuvaMissing)}
        <li className={styles.bundleResult}>
          <Icon name={bundle.eligible ? 'sparkle' : 'arrow-right'} size={16} /> {bundle.eligible ? bundleCopy.active : bundleCopy.inactive}
        </li>
      </ul>
      {broken && (
        <Notice
          tone="warning"
          role="status"
          title={bundle.okkuvaOk ? bundleCopy.brokenWebsite : bundleCopy.brokenOkkuva}
          actions={
            <>
              {bundle.okkuvaOk ? (
                <>
                  <Button variant="secondary" size="small" onClick={() => jump('osio-sivut')}>
                    {bundleCopy.addWebsite}
                  </Button>
                  <Button variant="secondary" size="small" onClick={() => onSwitch('okkuva')}>
                    {bundleCopy.continueOkkuva}
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="secondary" size="small" onClick={() => jump('osio-ugc')}>
                    {bundleCopy.addOkkuva}
                  </Button>
                  <Button variant="secondary" size="small" onClick={() => onSwitch('hades')}>
                    {bundleCopy.continueHades}
                  </Button>
                </>
              )}
              {state.undo?.label === 'WEBSITE_SERVICES_REMOVED' && (
                <Button variant="text" size="small" onClick={() => dispatch({ type: 'undo', now: Date.now() })}>
                  <Icon name="undo" size={16} /> Kumoa
                </Button>
              )}
            </>
          }
        />
      )}
      <AreaNotices notices={state.notices} area="bundle" dispatch={dispatch} />
    </div>
  )
}

/** Mobiilin kiinteä hintapalkki + erittely (§6.5, wireframe 03d). */
function MobilePriceBar({ breakdown, loading, onContinue }: { breakdown: PriceBreakdown; loading: boolean; onContinue: () => void }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    document.documentElement.classList.add('has-pricebar')
    return () => document.documentElement.classList.remove('has-pricebar')
  }, [])
  const d = breakdown.oneTime.discount
  return (
    <>
      <div className={styles.priceBar} role="region" aria-label="Hinta">
        <div className={styles.barPrice}>
          <span className={styles.barTotal}>
            <strong className="tnum">{loading ? '…' : formatEuros(breakdown.oneTime.totalCents)}</strong> <span className={styles.vat}>+ alv</span>
          </span>
          <span className={styles.barSub}>
            {d.applied && <span className={styles.barDiscount}>−{formatEuros(d.amountCents)} · </span>}
            {breakdown.monthly.totalCents > 0 && <span className="tnum">+ {formatEuros(breakdown.monthly.totalCents)}/kk</span>}
            {breakdown.contingent.videos.length > 0 && <span> · + lisälaskutus 0–{formatEuros(breakdown.contingent.maxTotalCents)}</span>}
          </span>
        </div>
        <button type="button" className={styles.barDetails} onClick={() => setOpen(true)} aria-haspopup="dialog">
          {t.priceDetails} <Icon name="chevron-up" size={16} />
        </button>
        <Button size="small" onClick={onContinue} className={styles.barContinue}>
          Jatka
        </Button>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title={t.priceSheetTitle} labelledBy="erittely-otsikko">
        <PriceBreakdownView breakdown={breakdown} variant="sheet" calculatorHref="#lisalaskutus" />
      </Sheet>
    </>
  )
}

/** Vaihe 3 – palvelukonfiguraattori (wireframet 03a–03d, UX_FLOW.md §4). */
export default function ConfiguratorPage({ route }: PageProps) {
  const path = route.pathId as PathId
  const view = usePathView(path)
  const { state, dispatch, breakdown, validation } = view
  const location = useLocation()
  const navigate = useNavigate()
  const switchPath = usePathSwitch()
  useUrlMirror(path)
  const summaryRef = useRef<HTMLDivElement>(null)
  const restored = state.restored
  const disabled = !restored
  const nav = (location.state ?? {}) as Partial<PathSwitchState> & GuardState
  const [errors, setErrors] = useState<SummaryError[]>(() => (nav.guardErrors ? summaryErrors(nav.guardErrors.map((code) => ({ code }))) : []))
  const refs = useMemo(() => forPath(visible(REFERENCES, SITE_MODE), path), [path])

  // Bundle on ollut voimassa → rikkoutuessa varoitus (OP-17). Ilmoitus, kun alennus palautuu (P-B12).
  // Johdetaan renderöinnissä edellisestä arvosta (ei efektiä).
  const eligible = validation.bundle.eligible
  const [prevEligible, setPrevEligible] = useState(false)
  const [everEligible, setEverEligible] = useState(false)
  const [restoredNote, setRestoredNote] = useState(false)
  if (path === 'boost' && restored && eligible !== prevEligible) {
    setPrevEligible(eligible)
    if (eligible) {
      if (everEligible) setRestoredNote(true)
      setEverEligible(true)
    } else setRestoredNote(false)
  }

  // avaa-parametri: vieritys ja fokus kohdeosioon (ei valintaa, R-G13). Vaihesuojan virheet: fokus yhteenvetoon.
  const handledOpen = useRef(false)
  useEffect(() => {
    if (!restored || handledOpen.current) return
    handledOpen.current = true
    if (errors.length) {
      summaryRef.current?.focus()
      return
    }
    const fromQuery = new URLSearchParams(location.search).get('avaa') as OpenTarget | null
    const target = state.open ?? (fromQuery && OPEN_TARGETS.includes(fromQuery) ? fromQuery : null)
    if (state.open) dispatch({ type: 'consumeOpen' })
    if (target) {
      const id = OPEN_SECTION[target]
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ block: 'start' })
        focusElement(document.getElementById(`${id}-otsikko`))
      }
    } else if (nav.switchedFrom && path === 'boost') {
      const missing = !validation.bundle.websiteOk ? 'osio-sivut' : !validation.bundle.okkuvaOk ? 'osio-ugc' : null
      if (missing) focusElement(document.getElementById(`${missing}-otsikko`))
    }
  }, [restored, errors.length, location.search, state.open, dispatch, nav.switchedFrom, path, validation.bundle])

  const proceed = () => {
    if (!validation.valid) {
      setErrors(summaryErrors(validation.errors))
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setErrors([])
    const q = encodeSelection(state.selection, path)
    navigate({ pathname: `${PATH_SLUGS[path]}/yhteenveto`, search: q ? `?${q}` : '' })
  }
  // Virheet poistuvat näkyvistä, kun ne korjataan.
  const shownErrors = validation.valid ? [] : errors

  const errorCodes = new Set(validation.errors.map((e) => e.code))
  const showErrors = shownErrors.length > 0
  const websiteInvalid = showErrors && (errorCodes.has('WEBSITE_TYPE_REQUIRED') || errorCodes.has('BUNDLE_WEBSITE_REQUIRED'))
  const okkuvaInvalid = showErrors && (errorCodes.has('OKKUVA_SERVICE_REQUIRED') || errorCodes.has('BUNDLE_OKKUVA_REQUIRED'))
  const okkuvaError = VALIDATION_TEXT[path === 'boost' ? 'BUNDLE_OKKUVA_REQUIRED' : 'OKKUVA_SERVICE_REQUIRED']?.message
  const websiteError = VALIDATION_TEXT[path === 'boost' ? 'BUNDLE_WEBSITE_REQUIRED' : 'WEBSITE_TYPE_REQUIRED']?.message
  const sectionProps = { selection: state.selection, dispatch, disabled, notices: state.notices }

  const switched = nav.switchedFrom && nav.switchedFrom !== path
  const removeWebsite = (
    <Button variant="text" size="small" onClick={() => dispatch({ type: 'removeWebsiteServices', now: Date.now() })}>
      {t.sections.website.remove}
    </Button>
  )

  return (
    <div className={`container ${styles.page}`} data-route={route.id} aria-busy={!restored || undefined}>
      <noscript>
        <div className="noscript-box">
          <strong>{noscript.title}</strong> {noscript.body}
        </div>
      </noscript>
      <div className={styles.head}>
        <Link to={t.backHref[path]} className={styles.back}>
          <Icon name="arrow-left" size={16} /> {t.back[path]}
        </Link>
        {LEAD[path] && <p className="eyebrow">{t.eyebrow[path]}</p>}
        <h1>{t.title[path]}</h1>
        {LEAD[path] ? (
          <>
            <p className={`lead ${styles.lead}`}>{LEAD[path]}</p>
            <p className={styles.guideLine}>
              <Icon name="info" size={16} /> {t.guide}
            </p>
          </>
        ) : (
          <p className="lead">{t.guide}</p>
        )}
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          {showErrors && <ErrorSummary ref={summaryRef} errors={shownErrors} title={nav.guardErrors ? t.guardTitle : undefined} />}
          <AreaNotices notices={state.notices} area="top" dispatch={dispatch} />
          {switched && (
            <Notice tone="success" role="status" title={t.pathSwitched(PATH_NAMES[path])}>
              {nav.activated && nav.activated.length > 0 && <p>{t.restoredItems(nav.activated.join(', '))}</p>}
              {nav.parked && nav.parked.length > 0 && <p>{t.parkedItems(nav.parked.join(', '))}</p>}
              {path === 'boost' && !validation.bundle.eligible && <p>{t.boostHint}</p>}
            </Notice>
          )}
          {path === 'boost' && (
            <>
              <BundleStatusRow bundle={validation.bundle} everEligible={everEligible} state={state} dispatch={dispatch} onSwitch={(to) => switchPath('boost', to, 'invalid-bundle')} />
              {restoredNote && eligible && (
                <Notice tone="success" role="status">
                  {bundleCopy.restored}
                </Notice>
              )}
            </>
          )}

          {path === 'okkuva' && (
            <>
              <UgcSection {...sectionProps} number={1} invalid={okkuvaInvalid} errorText={okkuvaError} />
              <CollabSection {...sectionProps} number={2} />
            </>
          )}
          {path === 'hades' && (
            <>
              <WebsiteTypeSection {...sectionProps} number={1} invalid={websiteInvalid} errorText={websiteError} />
              <AddonsSection {...sectionProps} number={2} withPayments />
              <CareSection {...sectionProps} number={3} />
            </>
          )}
          {path === 'boost' && (
            <>
              <div className={styles.brandPanel} data-surface="hades">
                <p className={styles.panelLabel}>{t.sections.hadesPanel}</p>
                <WebsiteTypeSection {...sectionProps} number={1} invalid={websiteInvalid} errorText={websiteError} actions={removeWebsite} />
                <AddonsSection {...sectionProps} number={2} withPayments={false} />
              </div>
              <span className={styles.seam} aria-hidden="true">
                ×
              </span>
              <div className={styles.brandPanel} data-surface="okkuva">
                <p className={styles.panelLabel}>{t.sections.okkuvaPanel}</p>
                <UgcSection {...sectionProps} number={3} invalid={okkuvaInvalid} errorText={okkuvaError} />
                <CollabSection {...sectionProps} number={4} />
              </div>
              <div className={styles.brandPanel} data-surface="hades">
                <p className={styles.panelLabel}>{t.sections.monthly.title}</p>
                <CareSection {...sectionProps} number={5}>
                  {state.selection.website.shop && <PaymentsBlock {...sectionProps} />}
                </CareSection>
                <p className={styles.hint}>{t.sections.monthly.help}</p>
              </div>
            </>
          )}

          <div className={styles.actions}>
            <Link to={t.backHref[path]} className={styles.backButton}>
              <Icon name="arrow-left" size={18} /> {t.backButton}
            </Link>
            <Button onClick={proceed} arrow disabled={disabled}>
              {t.continue}
            </Button>
          </div>
          <div className={styles.clearRow}>
            <Button variant="text" size="small" onClick={() => dispatch({ type: 'clearSelections', path, now: Date.now() })} disabled={disabled}>
              {t.clear}
            </Button>
            {state.undo?.label === 'SELECTIONS_CLEARED' && (
              <Button variant="text" size="small" onClick={() => dispatch({ type: 'undo', now: Date.now() })}>
                <Icon name="undo" size={16} /> Kumoa
              </Button>
            )}
          </div>
        </div>

        <aside className={styles.aside} aria-label="Hintayhteenveto">
          <div className={styles.panel}>
            <p className={styles.panelTitle}>
              Pakettisi <span>{PATH_NAMES[path]}</span>
            </p>
            <PriceBreakdownView breakdown={breakdown} loading={!restored} calculatorHref="#lisalaskutus" />
            <Button block arrow onClick={proceed} disabled={disabled}>
              {t.continue}
            </Button>
          </div>
        </aside>
      </div>

      {/* Hintapaneeli tarttuu vain valintojen ajan; työnäytteet ja Kunnon boosti ovat sen alla koko levyisinä. */}
      <div className={styles.below}>
        <ReferenceShowcase groups={refs} heading={REFERENCES_COPY[path].heading} intro={REFERENCES_COPY[path].intro} id="tyonaytteet" context={path === 'okkuva' ? 'kaupallinen-yhteistyo' : null} />
        {path !== 'boost' && (
          <div className={styles.crossWrap}>
            <CrossSell from={path} selection={restored ? state.selection : undefined} onSwitch={() => switchPath(path, 'boost', 'crosssell')} />
          </div>
        )}
      </div>
      <MobilePriceBar breakdown={breakdown} loading={!restored} onContinue={proceed} />
      <PriceAnnouncer breakdown={breakdown} restored={restored} />
    </div>
  )
}
