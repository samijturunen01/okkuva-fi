/**
 * Okkuva – Digimarkkinointi (UX_FLOW.md §3.1). LUONNOS omistajien hyväksyttäväksi (tarkistuspiste E,
 * G-C2–G-C4, G-L5). Omat tekstit – ei kopioita vanhoilta sivuilta. Vain todennetut faktat:
 * hinnat ja säännöt REQUIREMENTS.md §4, julkaisukanavat R-O2, laskutusperuste R-O4, tilastot R-O7.
 * Avoimet faktat (videoiden pituus, toimitusaika, muokkauskierrokset, matkat) kerrotaan
 * "sovitaan palaverissa" -muodossa, ei keksittyinä lupauksina.
 */
export const okkuvaIntro = {
  back: 'Kaikki palvelut',
  eyebrow: 'Okkuva · Digimarkkinointi',
  title: 'Videoita, jotka saavat ihmiset pysähtymään',
  lead:
    'Okkuva tekee yrityksille lyhyitä videoita kahdella tavalla: UGC-videoina yrityksesi omiin kanaviin tai kaupallisena yhteistyönä, jossa video julkaistaan Danielin omilla somekanavilla. Videot toteuttaa Daniel.',
  cta: 'Kokoa paketti',
  services: {
    ugc: {
      title: 'UGC-markkinointi',
      kicker: 'Videot yrityksesi omiin kanaviin',
      what: 'Aidon ja arkisen näköisiä lyhyitä videoita, joita yrityksesi julkaisee omilla somekanavillaan ja voi käyttää mainonnassa.',
      forWhom: 'Yrityksille, jotka haluavat säännöllisesti uutta videosisältöä omiin kanaviinsa ilman omaa videotuotantoa.',
      benefits: ['Video näyttää somessa luontevalta eikä mainokselta', 'Pakettina edullisempi videokohtainen hinta', 'Mainosoikeudet lisättävissä videokohtaisesti'],
      gets: [
        'Valmiit videot yrityksesi käyttöön',
        'Yrityksesi edustaja esiintyy videolla – tai Daniel, jos niin haluat (+50 € / video)',
        'Halutessasi mainosoikeudet 6 kuukaudeksi (+100 € / video)',
      ],
      detailsNote: 'Videoiden aiheet, pituus, kuvauspaikka ja aikataulu sovitaan palaverissa.',
      choose: 'Valitse UGC-videot',
    },
    collab: {
      title: 'Kaupallinen yhteistyö',
      kicker: 'Video Danielin somekanavilla',
      what: 'Daniel tekee yrityksestäsi videon – yrityshaastattelun tai kohde-esittelyn – ja julkaisee sen omilla Instagram-, Facebook- ja TikTok-tileillään.',
      forWhom: 'Yrityksille, kunnille ja matkailukohteille, jotka haluavat tarinan kerrottuna Danielin yleisölle.',
      benefits: ['Tarina kerrotaan Danielin tyylillä hänen omalle yleisölleen', 'Aloitusmaksu on kiinteä ja tiedossa etukäteen', 'Lisälaskutus vain, jos video tavoittaa paljon katsojia'],
      gets: [
        'Yrityshaastattelu tai kohde-esittely Danielin tileillä (IG, FB, TikTok)',
        'Seitsemän päivän Instagram- ja Facebook-tilastot kuvakaappauksina',
        'Halutessasi rinnakkaisjulkaisu- ja mainosoikeudet 6 kuukaudeksi (+100 € / video)',
      ],
      detailsNote: 'Julkaisu merkitään kaupalliseksi yhteistyöksi. Sisältö ja aikataulu sovitaan palaverissa.',
      choose: 'Valitse kaupallinen yhteistyö',
    },
  },
  comparison: {
    title: 'UGC vai kaupallinen yhteistyö?',
    columns: ['', 'UGC-markkinointi', 'Kaupallinen yhteistyö'],
    rows: [
      ['Missä video julkaistaan', 'Yrityksesi omissa kanavissa', 'Danielin Instagramissa, Facebookissa ja TikTokissa'],
      ['Kuka esiintyy', 'Yrityksesi edustaja (tai Daniel lisähintaan)', 'Daniel ja yrityksesi'],
      ['Hinnoittelu', 'Kiinteä pakettihinta: 1, 3 tai 5 videota', 'Aloitusmaksu 250 € / video + mahdollinen näyttöpohjainen lisälaskutus'],
      ['Oikeudet', 'Mainosoikeudet 6 kk +100 € / video', 'Rinnakkaisjulkaisu- ja mainosoikeudet 6 kk +100 € / video'],
    ],
  },
  pricing: {
    title: 'Näin kaupallisen yhteistyön hinta muodostuu',
    lead: 'Jokaisesta videosta maksetaan aloitusmaksu 250 € + alv. Seitsemän päivän kuluttua julkaisusta video voi saada lisälaskutuksen sen mukaan, kuinka monta kertaa sitä on katsottu.',
    tableCaption: 'Myöhempi lisälaskutus videota kohden',
    tableHeads: ['Näyttökerrat (IG + FB, orgaaniset, 7 pv)', 'Lisälaskutus / video'],
    notes: [
      'Mukaan lasketaan vain Instagramin ja Facebookin yhteenlasketut orgaaniset näyttökerrat ensimmäisten seitsemän päivän ajalta. Mittarina ovat näyttökerrat, ei tavoitettujen henkilöiden määrä.',
      'TikTokin näyttökerrat eivät vaikuta hintaan.',
      'Daniel toimittaa sinulle seitsemän päivän tilastot kuvakaappauksina.',
    ],
  },
  references: {
    heading: 'Työnäytteitä',
    intro: 'Esimerkkejä Danielin videoista. Jokaisessa kerrotaan, onko kyseessä asiakastyö vai Danielin oma video.',
  },
  process: {
    title: 'Näin yhteistyö etenee',
    steps: [
      ['Maksuton palaveri', 'Käydään läpi tavoitteet, valitut palvelut ja aikataulu.'],
      ['Suunnittelu', 'Sovitaan videoiden aiheet, kuvauspaikat ja esiintyjät.'],
      ['Kuvaus', 'Daniel kuvaa ja editoi videot.'],
      ['Julkaisu ja toimitus', 'UGC-videot toimitetaan sinulle; yhteistyövideo julkaistaan Danielin kanavilla.'],
    ],
  },
  crossSell: {
    title: 'Tarvitsetko myös verkkosivut?',
    text: 'Yhdistä videot Hades Designin verkkosivuihin Kunnon boostina ja saat −20 % kaikista kertaluonteisista hinnoista.',
    link: 'Tutustu Kunnon boostiin',
  },
  finalCta: 'Kokoa digimarkkinointipaketti',
} as const
