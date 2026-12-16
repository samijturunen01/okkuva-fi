import { track } from '../../core/analytics'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import type { PageProps } from '../../app/pages'
import { CONTACT_TOPICS, FIELD_LIMITS, TOPIC_LABELS, validateContactMessage, type ContactMessage, type ContactTopic } from '../../domain/submission/submission'
import { contactCopy as t } from '../../content/copy/success'
import { fieldError, summaryCopy } from '../../content/copy/summary'
import { getTransport } from '../../core/forms'
import { newSubmissionId, type SubmitOutcome } from '../../core/forms/transport'
import { getStore } from '../../state/ConfiguratorProvider'
import { readOrigin } from '../../state/persistence'
import { Button } from '../../ui/Button'
import { ErrorSummary, type SummaryError } from '../../ui/ErrorSummary'
import { Field } from '../../ui/Field'
import { Notice } from '../../ui/Notice'
import styles from './Contact.module.css'

type Fields = Omit<ContactMessage, 'topic'> & { topic: ContactTopic | '' }
const EMPTY: Fields = { topic: '', name: '', company: '', email: '', phone: '', message: '' }
const KEYS: Array<keyof Fields> = ['topic', 'name', 'company', 'email', 'phone', 'message']
const id = (k: keyof Fields) => (k === 'topic' ? 'aihe-ryhma' : `yhteys-${k}`)

/** Muu yhteydenotto (UX_FLOW.md §9, TP-22): sama backend, kind "contact", kiitos samalla sivulla. */
export default function OtherContactPage({ route }: PageProps) {
  const [values, setValues] = useState<Fields>(EMPTY)
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<{ kind: 'idle' | 'sending' | 'done' } | { kind: 'error'; message: string }>({ kind: 'idle' })
  const [preview, setPreview] = useState(false)
  const [hp, setHp] = useState('')
  const started = useRef<number | null>(null)
  const submission = useRef<{ id: string; fp: string } | null>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const checked = useMemo(() => validateContactMessage(values), [values])
  const errors: Partial<Record<keyof Fields, string>> = {}
  if (submitted) for (const k of KEYS) if (checked.errors[k]) errors[k] = fieldError(k, checked.errors[k]!)
  const summary: SummaryError[] = KEYS.filter((k) => errors[k]).map((k) => ({ target: id(k), message: errors[k]! }))
  const set = (k: keyof Fields, v: string) => setValues((x) => ({ ...x, [k]: v }))
  const touch = () => {
    if (started.current === null) {
      started.current = Date.now()
      getTransport().prepare()
    }
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    touch()
    setSubmitted(true)
    if (!checked.ok) {
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    const fp = JSON.stringify(checked.value)
    if (!submission.current || submission.current.fp !== fp) submission.current = { id: newSubmissionId(), fp }
    const store = getStore()
    const origin = store ? readOrigin(store) : null
    setStatus({ kind: 'sending' })
    const outcome: SubmitOutcome = await getTransport().submit({
      kind: 'contact',
      schema: 1,
      submissionId: submission.current.id,
      contact: checked.value,
      meta: { elapsedMs: Date.now() - (started.current ?? Date.now()), landingPath: origin?.landingPath ?? '', referrerHost: origin?.referrerHost ?? '', utm: origin?.utm ?? {}, pathSwitches: origin?.pathSwitches ?? 0 },
      hp,
    })
    if (outcome.type === 'ok') {
      track('contact_success', { topic: checked.value.topic })
      setPreview(outcome.preview)
      setStatus({ kind: 'done' })
      setValues(EMPTY)
      setSubmitted(false)
      submission.current = null
    } else if (outcome.type === 'uncertain') setStatus({ kind: 'error', message: `${summaryCopy.uncertainTitle}. ${summaryCopy.uncertainText}` })
    else if (outcome.code === 'RATE_LIMITED') setStatus({ kind: 'error', message: summaryCopy.rateLimited(Math.max(1, Math.ceil((outcome.retryAfterSec ?? 120) / 60))) })
    else if (outcome.code === 'TURNSTILE_FAILED' || outcome.code === 'SPAM_SUSPECTED') setStatus({ kind: 'error', message: summaryCopy.spam })
    else setStatus({ kind: 'error', message: summaryCopy.generic })
  }

  return (
    <div className={`container ${styles.page}`} data-route={route.id}>
      <div className={styles.head}>
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
        <p className="small muted">
          {t.bookingHint} <Link to="/">Palvelut</Link>
        </p>
      </div>
      {status.kind === 'done' ? (
        <div className={styles.done} role="status">
          <Notice tone="success" title={t.success}>
            {preview && 'Esikatselu – viestiä ei lähetetty.'}
          </Notice>
        </div>
      ) : (
        <form className={styles.form} noValidate onSubmit={onSubmit} onFocusCapture={touch}>
          {summary.length > 0 && <ErrorSummary ref={summaryRef} errors={summary} />}
          <fieldset className={styles.topics} id={id('topic')} aria-describedby={errors.topic ? 'aihe-virhe' : undefined}>
            <legend className={styles.legend}>{t.topicLegend}</legend>
            {errors.topic && (
              <p className={styles.error} id="aihe-virhe">
                {errors.topic}
              </p>
            )}
            <div className={styles.topicGrid}>
              {CONTACT_TOPICS.map((topic) => (
                <label key={topic} className={styles.topic} data-checked={values.topic === topic || undefined}>
                  <input type="radio" name="aihe" value={topic} checked={values.topic === topic} onChange={() => set('topic', topic)} />
                  <span>{TOPIC_LABELS[topic]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={styles.fields}>
            <Field id={id('name')} label={t.fields.name} autoComplete="name" value={values.name} maxLength={FIELD_LIMITS.name.max} onChange={(e) => set('name', e.currentTarget.value)} error={errors.name} />
            <Field id={id('company')} label={t.fields.company} optional autoComplete="organization" value={values.company} maxLength={FIELD_LIMITS.company.max} onChange={(e) => set('company', e.currentTarget.value)} error={errors.company} />
            <Field id={id('email')} label={t.fields.email} type="email" inputMode="email" autoComplete="email" value={values.email} maxLength={FIELD_LIMITS.email.max} onChange={(e) => set('email', e.currentTarget.value)} error={errors.email} />
            <Field id={id('phone')} label={t.fields.phone} optional type="tel" inputMode="tel" autoComplete="tel" value={values.phone} maxLength={FIELD_LIMITS.phone.max} onChange={(e) => set('phone', e.currentTarget.value)} error={errors.phone} />
            <div className={styles.wide}>
              <Field id={id('message')} label={t.fields.message} multiline rows={6} value={values.message} maxLength={FIELD_LIMITS.contactMessage.max} counterFrom={1800} onChange={(e) => set('message', e.currentTarget.value)} error={errors.message} />
            </div>
          </div>
          <div className={styles.honeypot} aria-hidden="true">
            <label htmlFor="hp-yhteys">Jätä tämä kenttä tyhjäksi</label>
            <input id="hp-yhteys" name="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.currentTarget.value)} />
          </div>
          <p className="small muted">
            {t.privacy} <Link to="/tietosuojaseloste">{t.privacyLink}</Link>.
          </p>
          {status.kind === 'error' && (
            <Notice tone="danger" role="alert">
              {status.message}
            </Notice>
          )}
          <Button type="submit" arrow loading={status.kind === 'sending'} loadingLabel={t.sending}>
            {t.submit}
          </Button>
        </form>
      )}
    </div>
  )
}
