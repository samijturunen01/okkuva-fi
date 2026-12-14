import type { ComponentProps, MouseEvent } from 'react'

/** Pääsisällön tunniste – ohituslinkin ja reitinvaihdon fokuskohde. */
export const MAIN_ID = 'sisalto'

/** Sivun ainoa <main> (Starter S18). */
export function Main(props: Omit<ComponentProps<'main'>, 'id' | 'tabIndex'>) {
  return <main id={MAIN_ID} tabIndex={-1} {...props} />
}

/** Sivun ensimmäinen kohdistettava elementti; näkyy fokuksessa (.skip-link). */
export function SkipLink() {
  return (
    <a href={`#${MAIN_ID}`} className="skip-link" onClick={skipToMain}>
      Siirry sisältöön
    </a>
  )
}

function skipToMain(event: MouseEvent<HTMLAnchorElement>) {
  const main = document.getElementById(MAIN_ID)
  if (!main) return
  event.preventDefault()
  main.focus({ preventScroll: true })
  main.scrollIntoView({ block: 'start', behavior: 'instant' })
}
