import type { Dispatch, ReactNode } from 'react'
import { CATALOG } from '../../domain/catalog/catalog'
import type { UgcVideoCount } from '../../domain/catalog/types'
import { formatEuros } from '../../domain/pricing/money'
import { ugcPackageEconomics } from '../../domain/pricing/price'
import type { Selection } from '../../domain/selection/types'
import { RECOMMENDED } from '../../content/copy/common'
import { configuratorCopy as t } from '../../content/copy/configurator'
import { hadesInfo } from '../../content/copy/hades'
import type { Action, UiNotice } from '../../state/reducer'
import { Badge } from '../../ui/Badge'
import { ChoiceCard } from '../../ui/ChoiceCard'
import { Icon } from '../../ui/Icon'
import { Notice } from '../../ui/Notice'
import { QuantityStepper } from '../../ui/QuantityStepper'
import { AreaNotices } from '../shared/AreaNotices'
export { AreaNotices }
import { ViewsCalculator } from '../shared/ViewsCalculator'
import { CollabPricingNotes, MoreInfo, OkkuvaMoreInfo, SelectedInfo } from './ServiceInfo'
import { TalosExplainer } from './TalosExplainer'
import styles from './Configurator.module.css'

const i = CATALOG.items
const plus = (cents: number) => `+${formatEuros(cents)}`

export interface SectionProps {
  selection: Selection
  dispatch: Dispatch<Action>
  disabled: boolean
  notices: UiNotice[]
  invalid?: boolean
}

export function SectionBlock({
  id,
  number,
  title,
  help,
  children,
  invalid,
  errorText,
  surface,
  actions,
}: {
  id: string
  number?: number
  title: string
  help?: ReactNode
  children: ReactNode
  invalid?: boolean
  errorText?: string
  surface?: 'okkuva' | 'hades'
  actions?: ReactNode
}) {
  return (
    <section className={styles.section} id={id} aria-labelledby={`${id}-otsikko`} data-surface={surface} data-invalid={invalid || undefined}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle} id={`${id}-otsikko`} tabIndex={-1}>
          {number !== undefined && (
            <span className={styles.sectionNum} aria-hidden="true">
              {number}
            </span>
          )}
          {title}
        </h2>
        {actions}
      </div>
      {help && <p className={styles.sectionHelp}>{help}</p>}
      {invalid && errorText && (
        <p className={styles.groupError} id={`${id}-virhe`}>
          <Icon name="error" size={16} /> {errorText}
        </p>
      )}
      {children}
    </section>
  )
}

/** 1 UGC-markkinointi: radioryhmä Ei videoita · 1 · 3 · 5 (UX_FLOW.md §4.2). */
/** Okkuvan videoiden kokonaismäärä: UGC-videot + valitut kaupallisen yhteistyön videot. */
function okkuvaVideoCount(selection: Selection): number {
  return selection.ugc.videos + Number(selection.collab.interview.selected) + Number(selection.collab.destination.selected)
}

/**
 * Useampi video → kaikki kuvataan samana kuvauspäivänä (omistajan päätös 29.12.2026, OP-37).
 * Näytetään kerran: UGC-osiossa, jos UGC-videoita on useampi, muuten kaupallisen yhteistyön osiossa.
 */
function SameDayNote() {
  return (
    <Notice tone="info" className={styles.sameDay}>
      {t.sameDayNote}
    </Notice>
  )
}

export function UgcSection({ selection, dispatch, disabled, notices, number, invalid, errorText }: SectionProps & { number?: number; errorText?: string }) {
  const videos = selection.ugc.videos
  const options: UgcVideoCount[] = [0, 1, 3, 5]
  return (
    <SectionBlock id="osio-ugc" number={number} title={t.sections.ugc.title} invalid={invalid} errorText={errorText} actions={<OkkuvaMoreInfo service="ugc" />}>
      <fieldset className={styles.fieldset} aria-describedby={invalid ? 'osio-ugc-virhe' : undefined}>
        <legend className="sr-only">UGC-videoiden määrä</legend>
        <div className={styles.grid2}>
          {options.map((n) => {
            if (n === 0) {
              return (
                <ChoiceCard
                  key={n}
                  type="radio"
                  name="ugc"
                  value="0"
                  size="compact"
                  checked={videos === 0}
                  disabled={disabled}
                  onChange={() => dispatch({ type: 'setUgcVideos', value: 0 })}
                  title={t.sections.ugc.none}
                />
              )
            }
            const e = ugcPackageEconomics(n)
            return (
              <ChoiceCard
                key={n}
                type="radio"
                name="ugc"
                value={String(n)}
                checked={videos === n}
                disabled={disabled}
                onChange={() => dispatch({ type: 'setUgcVideos', value: n })}
                title={n === 1 ? '1 video' : `${n} videota`}
                price={formatEuros(e.packCents)}
                meta={
                  <>
                    <Badge tone="neutral">{formatEuros(e.perVideoCents)}/video</Badge>
                    {e.savingCents > 0 && <Badge tone="success">Säästät {formatEuros(e.savingCents)}</Badge>}
                  </>
                }
              />
            )
          })}
        </div>
      </fieldset>
      {videos > 0 && <SelectedInfo service="ugc" />}
      {videos > 1 && <SameDayNote />}
      {videos > 0 && (
        <div className={styles.subBlock} id="osio-ugc-lisat">
          <h3 className={styles.subTitle}>{t.sections.ugcAddons.title}</h3>
          <p className={styles.sectionHelp}>{t.sections.ugcAddons.help}</p>
          <div className={styles.steppers}>
            <QuantityStepper
              id="maara-daniel"
              label={t.danielLabel}
              value={selection.ugc.danielCount}
              max={videos}
              disabled={disabled}
              onChange={(v) => dispatch({ type: 'setUgcDaniel', value: v })}
              unitHint={t.perVideoUnit(plus(i['ugc-daniel'].unitCents), videos)}
              maxReason={t.maxReason(videos)}
              total={selection.ugc.danielCount ? formatEuros(selection.ugc.danielCount * i['ugc-daniel'].unitCents) : undefined}
            />
            <QuantityStepper
              id="maara-mainosoikeudet"
              label={t.adRightsLabel}
              value={selection.ugc.adRightsCount}
              max={videos}
              disabled={disabled}
              onChange={(v) => dispatch({ type: 'setUgcAdRights', value: v })}
              unitHint={t.perVideoUnit(plus(i['ugc-ad-rights'].unitCents), videos)}
              maxReason={t.maxReason(videos)}
              total={selection.ugc.adRightsCount ? formatEuros(selection.ugc.adRightsCount * i['ugc-ad-rights'].unitCents) : undefined}
            />
          </div>
        </div>
      )}
      <AreaNotices notices={notices} area="ugc" dispatch={dispatch} />
    </SectionBlock>
  )
}

/** 2 Kaupallinen yhteistyö: kaksi valintakorttia, oikeudet sisäkkäin (N-03). */
export function CollabSection({ selection, dispatch, disabled, number }: SectionProps & { number?: number }) {
  const card = (type: 'interview' | 'destination', title: string, text: string) => {
    const c = selection.collab[type]
    return (
      <ChoiceCard
        type="checkbox"
        name={`yhteistyo-${type}`}
        checked={c.selected}
        disabled={disabled}
        onChange={(v) => dispatch({ type: 'toggleCollab', collab: type, value: v })}
        title={title}
        price={formatEuros(i[type === 'interview' ? 'collab-interview' : 'collab-destination'].unitCents)}
        priceSuffix="+ alv / video"
        description={text}
      >
        <label className={styles.nestedCheck}>
          <input
            type="checkbox"
            checked={c.rights}
            disabled={disabled}
            onChange={(e) => dispatch({ type: 'toggleCollabRights', collab: type, value: e.currentTarget.checked })}
          />
          <span>
            {t.sections.collab.rights} <strong className="tnum">{plus(i['collab-rights'].unitCents)}</strong> <span className={styles.vat}>+ alv</span>
          </span>
        </label>
      </ChoiceCard>
    )
  }
  return (
    <SectionBlock id="osio-yhteistyo" number={number} title={t.sections.collab.title} help={t.sections.collab.help} actions={<OkkuvaMoreInfo service="collab" />}>
      <fieldset className={styles.fieldset}>
        <legend className="sr-only">Kaupallisen yhteistyön videotyypit</legend>
        <div className={styles.grid2}>
          {card('interview', 'Yrityshaastattelu', t.sections.collab.interviewText)}
          {card('destination', 'Kohde-esittely', t.sections.collab.destinationText)}
        </div>
      </fieldset>
      {(selection.collab.interview.selected || selection.collab.destination.selected) && <SelectedInfo service="collab" />}
      {selection.ugc.videos <= 1 && okkuvaVideoCount(selection) > 1 && <SameDayNote />}
      <details className={styles.details} id="lisalaskutus">
        <summary>
          <Icon name="chevron-down" size={18} /> {t.sections.collab.howTitle}
        </summary>
        <div>
          <CollabPricingNotes />
        </div>
        <ViewsCalculator id="laskuri-konfiguraattori" />
      </details>
    </SectionBlock>
  )
}

/** 1 Verkkosivujen tyyppi: pakollinen, poissulkeva, "Suosittu" ilman esivalintaa (OP-08, R-G13). */
export function WebsiteTypeSection({ selection, dispatch, disabled, number, invalid, errorText, surface, actions }: SectionProps & { number?: number; errorText?: string; surface?: 'hades'; actions?: ReactNode }) {
  const type = selection.website.type
  return (
    <SectionBlock id="osio-sivut" number={number} title={t.sections.website.title} invalid={invalid} errorText={errorText} surface={surface} actions={actions}>
      <fieldset className={styles.fieldset} aria-describedby={invalid ? 'osio-sivut-virhe' : undefined}>
        <legend className="sr-only">{t.sections.website.title}</legend>
        <div className={styles.grid2}>
          <ChoiceCard
            type="radio"
            name="sivut"
            value="yksi"
            checked={type === 'one-page'}
            disabled={disabled}
            onChange={() => dispatch({ type: 'selectWebsiteType', value: 'one-page' })}
            title={i['site-one-page'].label}
            price={formatEuros(i['site-one-page'].unitCents)}
            description={hadesInfo.size.onePage.text}
          />
          <ChoiceCard
            type="radio"
            name="sivut"
            value="moni"
            checked={type === 'multi-page'}
            disabled={disabled}
            recommended={RECOMMENDED}
            onChange={() => dispatch({ type: 'selectWebsiteType', value: 'multi-page' })}
            title={i['site-multi-page'].label}
            price={formatEuros(i['site-multi-page'].unitCents)}
            description={
              <span className={styles.careLists}>
                <span>{hadesInfo.size.multiPage.text}</span>
                <span className={styles.pageLimit}>{hadesInfo.size.multiPage.limit}</span>
              </span>
            }
          />
        </div>
      </fieldset>
    </SectionBlock>
  )
}

/** 2 Lisäpalvelut (+ monikielisyys määrävalitsimella 0–10, TP-29). */
export function AddonsSection({ selection, dispatch, disabled, notices, number, surface, withPayments }: SectionProps & { number?: number; surface?: 'hades'; withPayments: boolean }) {
  const w = selection.website
  const addon = (key: 'booking' | 'shop' | 'analytics', item: 'addon-booking' | 'addon-shop' | 'addon-analytics', text: string) => (
    <ChoiceCard
      type="checkbox"
      name={`lisa-${key}`}
      checked={w[key]}
      disabled={disabled}
      onChange={(v) => dispatch({ type: 'toggleAddon', addon: key, value: v })}
      title={i[item].label}
      price={plus(i[item].unitCents)}
      description={text}
    />
  )
  return (
    <SectionBlock id="osio-lisat" number={number} title={t.sections.addons.title} surface={surface}>
      <fieldset className={styles.fieldset}>
        <legend className="sr-only">{t.sections.addons.title}</legend>
        <div className={styles.grid2}>
          {addon('booking', 'addon-booking', hadesInfo.addons.items.booking)}
          {addon('shop', 'addon-shop', hadesInfo.addons.items.shop)}
          {addon('analytics', 'addon-analytics', hadesInfo.addons.items.analytics)}
          <div className={styles.stepperCard}>
            <QuantityStepper
              id="maara-kielet"
              label={t.sections.languages.label}
              value={w.extraLanguages}
              max={CATALOG.limits.extraLanguagesMax}
              disabled={disabled}
              onChange={(v) => dispatch({ type: 'setExtraLanguages', value: v })}
              unitHint={`${plus(i['addon-language'].unitCents)} / lisäkieli + alv · ${t.sections.languages.unit}`}
              maxReason={t.sections.languages.max}
              total={w.extraLanguages ? formatEuros(w.extraLanguages * i['addon-language'].unitCents) : undefined}
            />
          </div>
        </div>
      </fieldset>
      {withPayments && w.shop && <PaymentsBlock selection={selection} dispatch={dispatch} disabled={disabled} notices={notices} />}
    </SectionBlock>
  )
}

/** Maksutavat – näkyvät vain verkkokaupan kanssa (R-H5); kortti oletuksena 0 €/kk (TP-28). */
export function PaymentsBlock({ selection, dispatch, disabled, notices }: SectionProps) {
  const p = selection.payments
  return (
    <div className={styles.subBlock} id="osio-maksutavat">
      <h3 className={styles.subTitle}>{t.sections.payments.title}</h3>
      <AreaNotices notices={notices} area="payments" dispatch={dispatch} />
      <p className={styles.sectionHelp}>{t.sections.payments.help}</p>
      <fieldset className={styles.fieldset}>
        <legend className="sr-only">{t.sections.payments.title}</legend>
        <div className={styles.grid2}>
          <ChoiceCard type="checkbox" name="maksu-kortti" size="compact" checked={p.card} disabled={disabled} onChange={(v) => dispatch({ type: 'togglePayment', method: 'card', value: v })} title={i['pay-card'].label} price={`${formatEuros(0)}/kk`} />
          <ChoiceCard type="checkbox" name="maksu-pankki" size="compact" checked={p.bank} disabled={disabled} onChange={(v) => dispatch({ type: 'togglePayment', method: 'bank', value: v })} title={i['pay-bank'].label} price={`${plus(i['pay-bank'].unitCents)}/kk`} />
        </div>
      </fieldset>
      {!p.card && !p.bank && (
        <Notice tone="info">Maksutavat voi tarkentaa palaverissa.</Notice>
      )}
      <p className={styles.hint}>{t.sections.payments.fees}</p>
    </div>
  )
}

/** Ylläpito: yksi valintakortti, taso johdetaan verkkokaupasta (N-05). Hosting-selite poistettu omistajan pyynnöstä (OP-34). */
export function CareSection({ selection, dispatch, disabled, notices, number, surface, children }: SectionProps & { number?: number; surface?: 'hades'; children?: ReactNode }) {
  const shop = selection.website.shop
  return (
    <SectionBlock id="osio-yllapito" number={number} title={t.sections.care.title} surface={surface}>
      <ChoiceCard
        type="checkbox"
        name="yllapito"
        checked={selection.care}
        disabled={disabled}
        onChange={(v) => dispatch({ type: 'setCare', value: v })}
        title={shop ? t.sections.care.cardShop : t.sections.care.card}
        price={`${formatEuros(i[shop ? 'care-shop' : 'care-site'].unitCents)}/kk`}
        meta={<Badge tone="outline">{t.sections.care.recommended}</Badge>}
        description={
          <span className={styles.careLists}>
            <span>
              <strong>Sisältää:</strong> {hadesInfo.care.includes.join(' · ')}
            </span>
            <span>
              <strong>Ei sisällä:</strong> {hadesInfo.care.excludes.join(' · ')}
            </span>
          </span>
        }
      />
      <div>
        <MoreInfo id="lisatiedot-facebook" tone="accent" label={hadesInfo.care.talosButton} title={hadesInfo.care.talosSheetTitle}>
          <TalosExplainer inDialog />
        </MoreInfo>
      </div>
      <AreaNotices notices={notices} area="care" dispatch={dispatch} />
      {children}
    </SectionBlock>
  )
}
