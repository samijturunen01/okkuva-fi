/**
 * Hades Design – Verkkosivut (UX_FLOW.md §3.2). LUONNOS (tarkistuspiste E, G-C4). Omat tekstit,
 * ei hadesdesign.fi:n kappaleita (SEO_ANALYTICS.md §5). TALOS-tekstit vastaavat faktapohjaa
 * (UX_FLOW.md §3.2.1, R-H23–R-H25): ei aikalupauksia, ei "aina"-lupauksia, ei asiakasmääriä.
 */
export const hadesIntro = {
  back: 'Kaikki palvelut',
  eyebrow: 'Hades Design · Verkkosivut',
  titleBefore: 'Verkkosivut, jotka',
  titleEm: 'myyvät puolestasi',
  lead:
    'Hades Design suunnittelee ja toteuttaa yrityksille selkeät, nopeat ja myyntiä tukevat verkkosivut. Valinnaisella ylläpidolla sivusi pysyvät ajan tasalla myös silloin, kun julkaiset uutiset vain Facebookissa.',
  cta: 'Kokoa paketti',
  pillars: {
    title: 'Mihin verkkosivut keskittyvät',
    items: [
      ['Myyntiä tukeva rakenne', 'Selkeä viesti ja toimintakehotteet ohjaavat kävijää ottamaan yhteyttä tai varaamaan.'],
      ['Helppo ylläpito', 'Tavalliset teksti- ja kuvamuutokset sisältyvät ylläpitoon – sinun ei tarvitse opetella julkaisujärjestelmää.'],
      ['Nopea, mobiili ja löydettävä', 'Sivut toimivat puhelimella ja on rakennettu hakukoneet huomioiden.'],
      ['Laajennettavissa', 'Lisää ajanvaraus, verkkokauppa, uusia kieliä tai analytiikka silloin, kun tarvitset.'],
    ],
  },
  size: {
    title: 'Valitse sivujen laajuus',
    onePage: { title: 'Yksisivuiset verkkosivut', text: 'Yksi selkeä sivu, jolla kerrotaan yrityksestä, palveluista ja yhteystiedoista. Sopii, kun asiakkaasi tarvitsevat nopeasti olennaisen.' },
    multiPage: { title: 'Monisivuiset verkkosivut', text: 'Omat sivut palveluille ja muulle sisällölle. Sopii, kun palveluita on useampi tai haluat erottua hauissa useammalla aiheella.' },
    note: 'Sivujen tarkka määrä ja sisältö sovitaan palaverissa.',
  },
  addons: {
    title: 'Lisäpalvelut',
    items: {
      booking: 'Asiakkaasi varaavat ajan suoraan sivuilta; ajat hallitaan hallintapaneelista.',
      shop: 'Myy tuotteita verkossa. Tuotteita, hintoja ja varastoa hallitset itse hallintapaneelista.',
      language: 'Sivut useammalla kielellä – hinta sisältää käännökset.',
      analytics: 'Näe, miten kävijät löytävät sivuillesi ja mitä he tekevät.',
    },
  },
  care: {
    title: 'Ylläpito',
    lead: 'Ylläpito on valinnainen kuukausipalvelu.',
    includesTitle: 'Sisältää',
    includes: ['Tekninen ylläpito ja tekninen tuki', 'Automaattiset sisältöpäivitykset Facebook-julkaisuista', 'Tavalliset teksti- ja kuvamuutokset', 'Verkkosivujen hosting'],
    excludesTitle: 'Ei sisällä',
    excludes: ['Laajemmat sivuston uudistukset (hinnoitellaan erikseen)', 'Verkkokaupan tuotteiden, hintojen, varastosaldojen tai muiden tuotetietojen päivittäminen'],
    shopNote: 'Verkkokauppaa hallinnoit omasta hallintapaneelistasi; teknisissä ongelmissa ylläpitoasiakas saa apua Hades Designilta.',
    noCare: 'Ilman ylläpitoa hosting sovitaan erikseen, eikä se sisälly laskettuun hintaan. Verkkotunnuksen maksat itse.',
  },
  references: { heading: 'Toteutettuja verkkosivuja', intro: 'Hades Designin asiakastöitä.' },
  process: {
    title: 'Näin verkkosivut syntyvät',
    steps: [
      ['Kartoitus', 'Maksuttomassa palaverissa käydään läpi tavoitteet, sisältö ja tarpeet.'],
      ['Demoversio', 'Näet suunnan ennen varsinaista toteutusta.'],
      ['Toteutus', 'Sivut rakennetaan valitulla laajuudella ja lisäpalveluilla.'],
      ['Testaus', 'Sivut tarkistetaan eri laitteilla ennen julkaisua.'],
      ['Ylläpito', 'Halutessasi Hades Design huolehtii sivuista julkaisun jälkeen.'],
    ],
  },
  crossSell: {
    title: 'Lisää näkyvyyttä videoilla',
    text: 'Yhdistä verkkosivut Okkuvan UGC-videoihin tai kaupalliseen yhteistyöhön Kunnon boostina ja saat −20 % kaikista kertaluonteisista hinnoista.',
    link: 'Tutustu Kunnon boostiin',
  },
  finalCta: 'Kokoa verkkosivupaketti',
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
  exampleLabel: 'Havainnollistava esimerkki – ei asiakastapaus',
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
