import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import type { PageProps } from '../../app/pages'
import { formatSlotLong, formatSlotShort, validateSlot, weekday, type Slot } from '../../domain/booking/booking'
import { CATALOG_VERSION } from '../../domain/catalog/catalog'
import type { PathId } from '../../domain/catalog/types'
import { formatEuros } from '../../domain/pricing/money'
import { describeSelection } from '../../domain/selection/describe'
import { hasAnyService } from '../../domain/selection/validate'
import { FIELD_LIMITS, validateContact, type BookingContact } from '../../domain/submission/submission'
import { CONFIGURE_PATHS, CTA_BOOK, PATH_NAMES, PATH_SLUGS } from '../../content/copy/common'
import { fieldError, summaryCopy as t } from '../../content/copy/summary'
import { bookingCopy } from '../../content/copy/booking'
import { track, valueBand } from '../../core/analytics'
import { getTransport } from '../../core/forms'
import { newSubmissionId, SLOW_MS, type SubmitOutcome } from '../../core/forms/transport'
import { focusElement } from '../../core/a11y/focus'
import { noSubscribe, now } from '../../core/time'
import { useBookingDraft } from '../../state/BookingDraftProvider'
import { getStore, usePathView, useUrlMirror } from '../../state/ConfiguratorProvider'
import { readOrigin, readReceipt, writeReceipt } from '../../state/persistence'
import { deviceOutsideHelsinki, helsinkiToday } from '../../state/today'
import { Button, ButtonLink } from '../../ui/Button'
import { ErrorSummary, type SummaryError } from '../../ui/ErrorSummary'
import { Field } from '../../ui/Field'
import { Icon } from '../../ui/Icon'
import { Notice } from '../../ui/Notice'
import { Skeleton } from '../../ui/Skeleton'
import { CalendarGrid } from '../booking/CalendarGrid'
import { SlotSummary, TimeSlots } from '../booking/TimeSlots'
import { PriceBreakdownView } from '../shared/PriceBreakdown'
import { AreaNotices } from '../shared/AreaNotices'
import styles from './Summary.module.css'

type Status =
  | { kind: 'idle' }
  | { kind: 'sending'; slow: boolean }
  | { kind: 'uncertain' }
  | { kind: 'error'; message: string; code?: string }
  | { kind: 'quota' }

const FIELDS: Array<keyof BookingContact> = ['company', 'name', 'email', 'phone', 'website', 'message']
const fieldId = (f: keyof BookingContact) => `kentta-${f}`

/** Vaihe 4 – yhteenveto ja palaveripyyntö (wireframe 04, UX_FLOW.md §7). */
export default function SummaryPage({ route }: PageProps) {
  const path = route.pathId as PathId
  const view = usePathView(path)
  const { state, dispatch, breakdown, validation } = view
  const { contact, setField, reset } = useBookingDraft()
  const navigate = useNavigate()
  const location = useLocation()
  useUrlMirror(path)
  const restored = state.restored
  const store = getStore()
  const minutes = breakdown.meetingMinutes
  const configureHref = `${CONFIGURE_PATHS[path]}${location.search}`

  const receipt = restored && store ? readReceipt(store) : null
  const alreadySent = Boolean(receipt) && restored && !hasAnyService(state.selection, path)
  // "Tänään" ja aikavyöhyke luetaan vasta selaimessa (prerender ei tiedä katselupäivää → ei hydraatio-epäsuhtaa).
  const today = useSyncExternalStore(noSubscribe, helsinkiToday, () => null)
  const outsideHelsinki = useSyncExternalStore(noSubscribe, deviceOutsideHelsinki, () => false)

  // Vaihesuoja (TP-30, STATE_MANAGEMENT.md §6.2): virheellinen valinta → vaihe 3 + virheyhteenveto.
  useEffect(() => {
    if (!restored || alreadySent || validation.valid) return
    navigate(
      { pathname: CONFIGURE_PATHS[path], search: location.search },
      { replace: true, state: { guardErrors: validation.errors.map((e) => e.code) } },
    )
  }, [restored, alreadySent, validation.valid, validation.errors, navigate, path, location.search])

  const [touched, setTouched] = useState<Partial<Record<keyof BookingContact, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [serverFields, setServerFields] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [hp, setHp] = useState('')
  const summaryRef = useRef<HTMLDivElement>(null)
  const startedAt = useRef<number | null>(null)
  const submission = useRef<{ id: string; fingerprint: string } | null>(null)

  const checked = useMemo(() => validateContact(contact), [contact])
  const fieldErrors: Partial<Record<keyof BookingContact, string>> = {}
  for (const f of FIELDS) {
    const code = checked.errors[f] ?? serverFields[f]
    if (code && (submitted || touched[f])) fieldErrors[f] = fieldError(f, code)
  }
  const slot = state.slot
  const slotOk = slot && today ? validateSlot(slot, today, path).ok : false

  const summaryErrors: SummaryError[] = submitted
    ? [
        ...(!slotOk ? [{ target: t.slotMissingTarget, message: t.slotMissing }] : []),
        ...FIELDS.filter((f) => fieldErrors[f]).map((f) => ({ target: fieldId(f), message: fieldErrors[f]! })),
      ]
    : []

  const firstTouch = () => {
    if (startedAt.current === null) {
      startedAt.current = now()
      getTransport().prepare()
    }
  }

  const setDate = (date: string) => {
    firstTouch()
    dispatch({ type: 'setSlot', slot: { date, time: slot?.time ?? '' } })
  }
  const setTime = (time: string) => {
    if (!slot?.date) return
    dispatch({ type: 'setSlot', slot: { date: slot.date, time } })
    // Ei päivämäärää analytiikkaan (SEO_ANALYTICS §8.4): vain viikonpäivä 1–6 ja tunti.
    track('slot_select', { weekday: weekday(slot.date) || 7, hour: Number(time.slice(0, 2)) })
  }

  const handleOutcome = (outcome: SubmitOutcome, sentSlot: Slot) => {
    if (outcome.type === 'ok') {
      track('booking_success', { path, bundle: path === 'boost', duration: minutes, confirmation: outcome.confirmation, value_band: valueBand(breakdown.oneTime.totalCents) })
      if (store) {
        writeReceipt(store, { requestId: outcome.requestId, path, slot: sentSlot, durationMin: minutes, confirmation: outcome.confirmation, createdAt: now(), preview: outcome.preview })
      }
      submission.current = null
      dispatch({ type: 'completeSubmission' })
      reset()
      navigate('/kiitos')
      return
    }
    track('booking_error', { code: outcome.type === 'uncertain' ? 'UNCERTAIN' : outcome.code })
    if (outcome.type === 'uncertain') {
      setStatus({ kind: 'uncertain' })
      return
    }
    switch (outcome.code) {
      case 'VALIDATION':
        setServerFields(outcome.fields ?? {})
        setStatus({ kind: 'error', message: t.validationServer, code: outcome.code })
        break
      case 'SLOT_INVALID':
        dispatch({ type: 'setSlot', slot: null })
        setStatus({ kind: 'error', message: t.slotInvalid, code: outcome.code })
        requestAnimationFrame(() => focusElement(document.getElementById('kalenteri-otsikko'), { scroll: true }))
        break
      case 'RATE_LIMITED':
        setStatus({ kind: 'error', message: t.rateLimited(Math.max(1, Math.ceil((outcome.retryAfterSec ?? 120) / 60))), code: outcome.code })
        break
      case 'SPAM_SUSPECTED':
      case 'TURNSTILE_FAILED':
        setStatus({ kind: 'error', message: t.spam, code: outcome.code })
        break
      case 'CAPTCHA_UNAVAILABLE':
        setStatus({ kind: 'error', message: t.captchaUnavailable, code: outcome.code })
        break
      case 'PRICE_CHANGED':
        setStatus({ kind: 'error', message: t.priceChanged, code: outcome.code })
        break
      case 'CATALOG_VERSION':
        setStatus({ kind: 'error', message: t.catalogChanged, code: outcome.code })
        break
      case 'QUOTA_EXCEEDED':
        setStatus({ kind: 'quota' })
        break
      default:
        setStatus({ kind: 'error', message: t.generic, code: outcome.code })
    }
  }

  const send = async () => {
    if (!slot || !today) return
    const contactValue = checked.value
    const fingerprint = JSON.stringify([view.projected, slot, contactValue])
    // Sama submissionId saman sisällön uusinnoissa; uusi, kun valinnat, aika tai yhteystiedot muuttuvat.
    if (!submission.current || submission.current.fingerprint !== fingerprint) submission.current = { id: newSubmissionId(), fingerprint }
    const origin = store ? readOrigin(store) : null
    const body = {
      kind: 'booking' as const,
      schema: 1 as const,
      submissionId: submission.current.id,
      catalogVersion: CATALOG_VERSION,
      path,
      selection: view.projected,
      slot,
      contact: contactValue,
      client: { oneTimeCents: breakdown.oneTime.totalCents, monthlyCents: breakdown.monthly.totalCents },
      meta: {
        elapsedMs: startedAt.current ? now() - startedAt.current : 0,
        landingPath: origin?.landingPath ?? '',
        referrerHost: origin?.referrerHost ?? '',
        utm: origin?.utm ?? {},
        pathSwitches: origin?.pathSwitches ?? 0,
      },
      hp,
    }
    setStatus({ kind: 'sending', slow: false })
    track('booking_submit', { path })
    const slowTimer = window.setTimeout(() => setStatus((s) => (s.kind === 'sending' ? { kind: 'sending', slow: true } : s)), SLOW_MS)
    try {
      handleOutcome(await getTransport().submit(body), slot)
    } finally {
      window.clearTimeout(slowTimer)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (status.kind === 'sending') return
    firstTouch()
    setSubmitted(true)
    setServerFields({})
    if (!checked.ok || !slotOk) {
      setStatus({ kind: 'idle' })
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    void send()
  }

  if (alreadySent && receipt) {
    return (
      <div className={`container ${styles.page}`} data-route={route.id}>
        <div className={styles.head}>
          <h1>{t.alreadySentTitle}</h1>
          <p className="lead">{t.alreadySentText(receipt.requestId)}</p>
          <div className={styles.row}>
            <ButtonLink to="/kiitos" arrow>
              {t.showReceipt}
            </ButtonLink>
            <ButtonLink to={PATH_SLUGS[path]} variant="secondary">
              {t.startOver}
            </ButtonLink>
          </div>
        </div>
      </div>
    )
  }

  const sending = status.kind === 'sending'
  const quotaText = describeSelection(state.selection, path)
    .map((i) => `– ${i.label}`)
    .concat([`Kertaluonteinen yhteensä ${formatEuros(breakdown.oneTime.totalCents)} + alv`, ...(breakdown.monthly.totalCents ? [`Kuukausittain ${formatEuros(breakdown.monthly.totalCents)}/kk + alv`] : []), ...(slot && slot.time ? [`Toivottu aika: ${formatSlotShort(slot, minutes)}`] : [])])
    .join('\n')

  return (
    <div className={`container ${styles.page}`} data-route={route.id} aria-busy={!restored || undefined}>
      <div className={styles.head}>
        <Link to={configureHref} className={styles.back}>
          <Icon name="arrow-left" size={16} /> {t.edit}
        </Link>
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
      </div>

      <div className={styles.layout}>
        <form className={styles.form} noValidate onSubmit={onSubmit} onFocusCapture={firstTouch} aria-describedby="lomake-ohje">
          {summaryErrors.length > 0 && <ErrorSummary ref={summaryRef} errors={summaryErrors} />}
          <AreaNotices notices={state.notices} area="top" dispatch={dispatch} />

          <section className={styles.card} aria-labelledby="valinnat-otsikko">
            <details className={styles.selections} open>
              <summary>
                <h2 id="valinnat-otsikko" className={styles.cardTitle}>
                  {t.selectionsTitle} <span className={styles.pathName}>{PATH_NAMES[path]}</span>
                </h2>
                <span className={styles.summaryTotal}>
                  <strong className="tnum">{formatEuros(breakdown.oneTime.totalCents)}</strong> + alv
                  {breakdown.monthly.totalCents > 0 && <span className="tnum"> · {formatEuros(breakdown.monthly.totalCents)}/kk</span>}
                </span>
              </summary>
              <PriceBreakdownView breakdown={breakdown} loading={!restored} variant="summary" />
            </details>
            <Link to={configureHref} className={styles.editLink}>
              <Icon name="arrow-left" size={16} /> {t.edit}
            </Link>
          </section>

          <section className={styles.card} aria-labelledby="kalenteri-otsikko">
            <h2 id="kalenteri-otsikko" className={styles.cardTitle} tabIndex={-1}>
              {bookingCopy.title}
            </h2>
            {today ? (
              <div className={styles.booking}>
                <CalendarGrid today={today} selected={slot?.date ?? null} onSelect={setDate} disabled={!restored} headingId="kalenteri" />
                <div className={styles.bookingSide}>
                  <TimeSlots date={slot?.date ?? null} time={slot?.time || null} minutes={minutes} onSelect={setTime} />
                </div>
              </div>
            ) : (
              <Skeleton height={320} />
            )}
            <SlotSummary slot={slot && slot.time ? slot : null} minutes={minutes} outsideHelsinki={outsideHelsinki} />
          </section>

          <section className={styles.card} aria-labelledby="yhteystiedot-otsikko">
            <h2 id="yhteystiedot-otsikko" className={styles.cardTitle}>
              {t.contactTitle}
            </h2>
            <p className="muted small" id="lomake-ohje">
              {t.contactLegend}
            </p>
            <div className={styles.fields}>
              <Field id={fieldId('company')} label={t.fields.company} autoComplete="organization" value={contact.company} maxLength={FIELD_LIMITS.company.max} onChange={(e) => setField('company', e.currentTarget.value)} onBlur={() => setTouched((x) => ({ ...x, company: true }))} error={fieldErrors.company} required readOnly={sending} />
              <Field id={fieldId('name')} label={t.fields.name} autoComplete="name" value={contact.name} maxLength={FIELD_LIMITS.name.max} onChange={(e) => setField('name', e.currentTarget.value)} onBlur={() => setTouched((x) => ({ ...x, name: true }))} error={fieldErrors.name} required readOnly={sending} />
              <Field id={fieldId('email')} label={t.fields.email} type="email" inputMode="email" autoComplete="email" value={contact.email} maxLength={FIELD_LIMITS.email.max} onChange={(e) => setField('email', e.currentTarget.value)} onBlur={() => setTouched((x) => ({ ...x, email: true }))} error={fieldErrors.email} required readOnly={sending} />
              <Field id={fieldId('phone')} label={t.fields.phone} type="tel" inputMode="tel" autoComplete="tel" value={contact.phone} maxLength={FIELD_LIMITS.phone.max} onChange={(e) => setField('phone', e.currentTarget.value)} onBlur={() => setTouched((x) => ({ ...x, phone: true }))} error={fieldErrors.phone} required readOnly={sending} />
              <Field id={fieldId('website')} label={t.fields.website} hint={t.fields.websiteHint} optional type="url" inputMode="url" autoComplete="url" value={contact.website} maxLength={FIELD_LIMITS.website.max} onChange={(e) => setField('website', e.currentTarget.value)} onBlur={() => setTouched((x) => ({ ...x, website: true }))} error={fieldErrors.website} readOnly={sending} />
              <div className={styles.wide}>
                <Field id={fieldId('message')} label={t.fields.message} hint={t.fields.messageHint} optional multiline rows={5} value={contact.message} maxLength={FIELD_LIMITS.message.max} counterFrom={1800} onChange={(e) => setField('message', e.currentTarget.value)} onBlur={() => setTouched((x) => ({ ...x, message: true }))} error={fieldErrors.message} readOnly={sending} />
              </div>
            </div>
            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor="hp-kentta">Jätä tämä kenttä tyhjäksi</label>
              <input id="hp-kentta" name="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.currentTarget.value)} />
            </div>
          </section>

          <section className={styles.assurances} aria-labelledby="vakuutukset-otsikko">
            <h2 id="vakuutukset-otsikko" className="sr-only">
              {t.assurancesTitle}
            </h2>
            <ul>
              {t.assurances.map((a) => (
                <li key={a}>
                  <Icon name="check" size={18} /> {a}
                </li>
              ))}
            </ul>
            <p className="small muted">
              {t.privacy} <Link to="/tietosuojaseloste">{t.privacyLink}</Link>.
            </p>
          </section>

          <div className={styles.submitArea} aria-live="polite">
            {status.kind === 'error' && (
              <Notice tone="danger" role="alert" actions={status.code === 'CATALOG_VERSION' ? <Button size="small" variant="secondary" onClick={() => window.location.reload()}>{t.reload}</Button> : undefined}>
                {status.message}
              </Notice>
            )}
            {status.kind === 'uncertain' && (
              <Notice tone="warning" role="alert" title={t.uncertainTitle} actions={<Button size="small" variant="secondary" onClick={() => void send()}>{t.retry}</Button>}>
                {t.uncertainText}
              </Notice>
            )}
            {status.kind === 'quota' && (
              <Notice tone="warning" role="alert" title={t.quotaTitle}>
                <p>{t.quotaText}</p>
                <label className={styles.quotaLabel} htmlFor="valinnat-teksti">
                  {t.quotaListLabel}
                </label>
                <textarea id="valinnat-teksti" className={styles.quotaText} readOnly value={quotaText} rows={6} />
              </Notice>
            )}
            <Button type="submit" block arrow loading={sending} loadingLabel={t.sending} disabled={!restored}>
              {CTA_BOOK}
            </Button>
            {status.kind === 'sending' && status.slow && <p className={styles.slow}>{t.slow}</p>}
          </div>
        </form>

        <aside className={styles.aside} aria-label={t.recapTitle}>
          <div className={styles.recap}>
            <p className={styles.recapTitle}>
              {t.recapTitle} <span>{PATH_NAMES[path]}</span>
            </p>
            <p className={styles.recapTotal}>
              <strong className="tnum">{formatEuros(breakdown.oneTime.totalCents)}</strong> + alv
            </p>
            {breakdown.oneTime.discount.applied && <p className={styles.recapDiscount}>Kunnon boosti −{formatEuros(breakdown.oneTime.discount.amountCents)}</p>}
            {breakdown.monthly.totalCents > 0 && <p className="tnum">+ {formatEuros(breakdown.monthly.totalCents)}/kk + alv</p>}
            <hr />
            <p className={styles.recapSlot}>
              <Icon name="calendar" size={18} /> {slot && slot.time ? formatSlotLong(slot, minutes) : t.slotMissing}
            </p>
            <p className="small muted">{bookingCopy.duration(minutes)}</p>
            <Link to={configureHref} className={styles.editLink}>
              {t.edit}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
