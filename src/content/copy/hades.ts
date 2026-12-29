/**
 * Hades Design – Verkkosivut: kokoamissivun tekstit (OP-32: erillinen esittelysivu poistettu).
 * LUONNOS (tarkistuspiste E, G-C4). Omat tekstit, ei hadesdesign.fi:n kappaleita (SEO_ANALYTICS.md §5).
 */
export const hadesInfo = {
  lead: 'Hades Design suunnittelee ja toteuttaa yrityksille selkeät, nopeat ja myyntiä tukevat verkkosivut. Valinnaisella ylläpidolla sivusi pysyvät ajan tasalla myös silloin, kun julkaiset uutiset vain Facebookissa.',
  size: {
    onePage: { text: 'Yksi selkeä sivu, jolla kerrotaan yrityksestä, palveluista ja yhteystiedoista. Sopii, kun asiakkaasi tarvitsevat nopeasti olennaisen.' },
    multiPage: {
      text: 'Omat sivut palveluille ja muulle sisällölle. Sopii, kun palveluita on useampi tai haluat erottua hauissa useammalla aiheella.',
      /** Omistajan päätös 29.12.2026 (OP-37). */
      limit: 'Hintaan sisältyy enintään 10 sivua. Jokainen 10 sivun ylittävä sivu 100 € + alv.',
    },
  },
  addons: {
    items: {
      booking: 'Asiakkaasi varaavat ajan suoraan sivuilta; ajat hallitaan hallintapaneelista.',
      shop: 'Myy tuotteita verkossa. Tuotteita, hintoja ja varastoa hallitset itse hallintapaneelista.',
      analytics: 'Näe, miten kävijät löytävät sivuillesi ja mitä he tekevät.',
    },
  },
  care: {
    includes: ['Tekninen ylläpito ja tekninen tuki', 'Automaattiset sisältöpäivitykset Facebook-julkaisuista', 'Tavalliset teksti- ja kuvamuutokset', 'Verkkosivujen hosting'],
    excludes: ['Laajemmat sivuston uudistukset (hinnoitellaan erikseen)', 'Verkkokaupan tuotteiden, hintojen, varastosaldojen tai muiden tuotetietojen päivittäminen'],
    /** Painike, joka avaa TALOS-havainnollistuksen (omistajan pyyntö 28.12.2026). */
    talosButton: 'Lisätietoja automaattisista Facebook-päivityksistä',
    talosSheetTitle: 'Automaattiset päivitykset Facebookista',
  },
  references: { heading: 'Toteutettuja verkkosivuja', intro: 'Hades Designin asiakastöitä.' },
} as const

/**
 * TALOS-havainnollistus (DESIGN_SYSTEM.md §6.14, OP-31, TP-38). Pääviesti on lukittu sanatarkasti
 * (R-H19). Esimerkkiaineisto on keksitty ja merkitty esimerkiksi – yksi vakio, jotta wireframe,
 * design board ja toteutus pysyvät samoina.
 */
export const talos = {
  eyebrow: 'Automaattiset päivitykset Facebookista',
  headingFirst: 'Julkaise Facebookissa kuten ennenkin.',
  headingSecond: 'Verkkosivusi päivittyvät automaattisesti.',
  lead:
    'Automaatio ei pelkästään näytä julkaisujasi tai päivitä uutisosiota. Se tunnistaa julkaisusta olennaiset tiedot ja päivittää ne verkkosivustosi oikeisiin sisältöosioihin – esimerkiksi aukioloaikoihin, tapahtumiin ja hinnastoon.',
  steps: {
    post: {
      title: 'Julkaiset Facebookissa',
      author: 'Yrityksesi',
      meta: 'Facebook-julkaisu',
      text: 'Palvelemme jatkossa pidempään! Uudet aukioloajat: ma–pe 9–18 ja la 10–16. Sunnuntaisin olemme kiinni.',
      note: 'Kuten ennenkin – tekstinä tai kuvana, esimerkiksi julisteena tai hinnastokuvana.',
    },
    detect: {
      title: 'Älykäs automaatio tunnistaa muuttuneet tiedot',
      target: 'Kohde: Aukioloajat-osio',
      note: 'Tiedot luetaan myös julkaisun kuvista. Epäselvä julkaisu ohitetaan – sivusto pysyy ennallaan.',
    },
    site: {
      title: 'Verkkosivusi aukioloaikaosio päivittyy',
      frame: 'verkkosivusi · Aukioloajat-osio',
      heading: 'Aukioloajat',
      before: 'Ennen',
      now: 'Nyt',
      updated: 'Päivitetty automaattisesti Facebook-julkaisusta',
    },
  },
  /** Esimerkkidata: päivä, ennen, nyt, muuttunut. */
  hours: [
    { day: 'ma–pe', before: '10–17', now: '9–18', changed: true },
    { day: 'la', before: '10–14', now: '10–16', changed: true },
    { day: 'su', before: 'suljettu', now: 'suljettu', changed: false },
  ],
  changedLabel: 'muuttunut',
  unchangedLabel: 'ennallaan',
  scopeTitle: 'Mitä voi päivittyä',
  scope: ['Aukioloajat', 'Tapahtumat', 'Palvelut', 'Hinnastot', 'Ajankohtaiset tiedot', 'Kausittaiset sisällöt', 'Yhteystiedot', 'Muut sovitut osiot'],
  scopeNote:
    'Automaattisesti päivittyvät osiot sovitaan sivustoa suunniteltaessa. Automaatio päivittää tietoja – ulkoasu, sivujen rakenne ja markkinointitekstit pysyvät ennallaan.',
  benefitsTitle: 'Mitä hyötyä siitä on',
  benefits: [
    'Samoja tietoja ei tarvitse päivittää kahteen paikkaan',
    'Sisällönhallintajärjestelmää ei tarvitse opetella',
    'Verkkosivujen ylläpito helpottuu',
    'Asiakkaasi löytävät ajantasaiset tiedot',
    'Voit keskittyä omaan liiketoimintaasi',
  ],
  careLine: 'Sisältyy valinnaiseen ylläpitopalveluun',
} as const
