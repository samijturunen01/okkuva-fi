import { useState } from 'react'
import type { PageProps } from '../../app/pages'
import { Badge } from '../../ui/Badge'
import { HadesLockup, JointMark, OkkuvaLogo } from '../../ui/Brand'
import { Button } from '../../ui/Button'
import { ChoiceCard } from '../../ui/ChoiceCard'
import { ErrorSummary } from '../../ui/ErrorSummary'
import { Field } from '../../ui/Field'
import { Notice } from '../../ui/Notice'
import { Price } from '../../ui/Price'
import { ProgressSteps } from '../../ui/ProgressSteps'
import { QuantityStepper } from '../../ui/QuantityStepper'
import { Skeleton } from '../../ui/Skeleton'
import { Spinner } from '../../ui/Spinner'
import styles from './Design.module.css'

const SWATCHES = ['--canvas', '--surface', '--surface-alt', '--ink', '--ink-2', '--ink-3', '--border-strong', '--accent-text', '--selected-bg', '--success', '--warning', '--danger']

function ThemePanel({ theme, title }: { theme: 'duo' | 'okkuva' | 'hades'; title: string }) {
  const [radio, setRadio] = useState('b')
  const [check, setCheck] = useState(true)
  const [qty, setQty] = useState(3)
  return (
    <section className={styles.panel} data-surface={theme} aria-labelledby={`teema-${theme}`}>
      <p className="eyebrow">Teema: {theme}</p>
      <h2 id={`teema-${theme}`} className={styles.display}>
        {theme === 'hades' ? (
          <>
            {title} <em>ahjo</em>
          </>
        ) : (
          title
        )}
      </h2>
      <p className="muted">Leipäteksti Hanken Groteskilla. Hinnat tasavälinumeroin: 1 640 € · 183,33 € · 95 €/kk.</p>
      <div className={styles.swatches}>
        {SWATCHES.map((s) => (
          <span key={s} className={styles.swatch} style={{ background: `var(${s})` }}>
            <span>{s}</span>
          </span>
        ))}
      </div>
      <h3 className={styles.sub}>Painikkeet</h3>
      <div className={styles.row}>
        <Button arrow>Ensisijainen</Button>
        <Button variant="secondary">Toissijainen</Button>
        <Button variant="text">Tekstipainike</Button>
        <Button loading loadingLabel="Lähetetään…">
          Lataus
        </Button>
      </div>
      <h3 className={styles.sub}>Valintakortit</h3>
      <div className={styles.grid}>
        <ChoiceCard type="radio" name={`r-${theme}`} checked={radio === 'a'} onChange={() => setRadio('a')} title="Oletus" price="800 €" description="Valitsematon kortti." />
        <ChoiceCard type="radio" name={`r-${theme}`} checked={radio === 'b'} onChange={() => setRadio('b')} title="Valittu" price="1 000 €" recommended="Suosittu" description="Suositeltu merkki ei tarkoita esivalintaa." />
        <ChoiceCard type="checkbox" name={`c-${theme}`} checked={check} onChange={setCheck} title="Monivalinta" price="+500 €" description="Sisäkkäinen lisävalinta näkyy valittuna.">
          <span className="small">Sisäkkäinen sisältö</span>
        </ChoiceCard>
        <ChoiceCard type="checkbox" name={`d-${theme}`} checked={false} onChange={() => undefined} title="Estetty (hydraatio)" price="+100 €" disabled />
      </div>
      <h3 className={styles.sub}>Määrävalitsin</h3>
      <QuantityStepper label="Daniel esiintyy videolla" value={qty} max={3} onChange={setQty} unitHint="/ 3 videota · +50 €/video" maxReason="Enintään valittu videomäärä (3)" total="150 €" />
      <h3 className={styles.sub}>Ilmoitukset</h3>
      <div className={styles.stack}>
        <Notice tone="info">Lisäpalveluiden määrä päivitettiin videomäärän mukaiseksi (enintään 3).</Notice>
        <Notice tone="success" title="−20 % voimassa">Kunnon boosti -alennus on voimassa.</Notice>
        <Notice tone="warning" title="Alennus ei ole voimassa" actions={<Button size="small" variant="secondary">Lisää Okkuvan palvelu</Button>}>
          Valinnoissasi ei ole enää Okkuvan palvelua.
        </Notice>
        <ErrorSummary id={`virheet-${theme}`} errors={[{ target: `kentta-${theme}`, message: 'Anna sähköpostiosoite muodossa nimi@yritys.fi.' }]} />
      </div>
      <h3 className={styles.sub}>Kentät ja merkit</h3>
      <div className={styles.grid}>
        <Field id={`kentta-${theme}`} label="Sähköposti" defaultValue="maija@" error="Anna sähköpostiosoite muodossa nimi@yritys.fi." />
        <Field label="Verkkosivut" optional hint="Esimerkiksi yrityksesi.fi" />
      </div>
      <div className={styles.row}>
        <Badge>Neutraali</Badge>
        <Badge tone="accent">Suosittu</Badge>
        <Badge tone="success">Säästät 50 €</Badge>
        <Badge tone="warning">Oikeudet vahvistamatta</Badge>
        <Price value="1 640 €" size="xl" spoken="1640 euroa plus alv" />
        <Spinner label="Ladataan" />
        <Skeleton width={120} height={16} />
      </div>
    </section>
  )
}

/**
 * /_design – Design Systemin katselmointi (IMPLEMENTATION_PLAN 3.2, tarkistuspiste C). Vain
 * development- ja preview-buildeissa (devOnly-reitti); noindex.
 */
export default function DesignSystemPage({ route }: PageProps) {
  return (
    <div className={`container ${styles.page}`} data-route={route.id}>
      <h1>Design System – katselmointi</h1>
      <p className="lead">Kolme teemaa, yksi käyttöliittymä (DESIGN_SYSTEM.md). Sivu on vain esikatselussa.</p>
      <div className={styles.row}>
        <JointMark />
        <OkkuvaLogo width={96} />
        <HadesLockup />
      </div>
      <ProgressSteps
        steps={[
          { label: 'Palvelu', status: 'done', to: '/', detail: 'Kunnon boosti – vaihda' },
          { label: 'Tutustu', status: 'done', to: '/kunnon-boosti' },
          { label: 'Kokoa', status: 'current' },
          { label: 'Varaa', status: 'upcoming' },
        ]}
      />
      <div className={styles.themes}>
        <ThemePanel theme="duo" title="Kultainen tunti" />
        <ThemePanel theme="okkuva" title="Päivänvalo" />
        <ThemePanel theme="hades" title="Valo ja" />
      </div>
    </div>
  )
}
