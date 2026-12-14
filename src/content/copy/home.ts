/**
 * Etusivun tekstit (UX_FLOW.md §2, DESIGN_SYSTEM.md §6.2, TP-33). Luonnoksia, jotka omistajat
 * hyväksyvät (tarkistuspiste E). Hinnat lasketaan hinnastosta – ei kovakoodattuja hintoja.
 */
export const home = {
  title: 'Mitä yrityksesi tarvitsee seuraavaksi?',
  lead: 'Valitse palvelu, kokoa paketti ja näe hinta heti. Palaveri on maksuton ja sitoumukseton.',
  guide: ['Valitse palvelu', 'Tutustu', 'Kokoa paketti', 'Varaa palaveri'],
  portalsLabel: 'Palvelut',
  portals: {
    okkuva: {
      eyebrow: 'Okkuva',
      title: 'Digimarkkinointi',
      description: 'UGC-videot yrityksesi kanaviin ja kaupalliset yhteistyöt Danielin somekanavilla.',
      chips: ['UGC-markkinointi', 'Kaupallinen yhteistyö'],
      cta: 'Tutustu digimarkkinointiin',
    },
    hades: {
      eyebrow: 'Hades Design',
      title: 'Verkkosivut',
      description: 'Myyntiä tukevat verkkosivut, jotka päivittyvät Facebookista.',
      chips: ['Yksi- tai monisivuiset', 'Päivittyy Facebook-julkaisuista'],
      cta: 'Tutustu verkkosivuihin',
    },
    boost: {
      eyebrow: 'Okkuva × Hades Design',
      title: 'Kunnon boosti',
      description: 'Verkkosivut ja digimarkkinointi yhdessä – yksi kokonaisuus ja yksi maksuton palaveri.',
      badge: '−20 % kaikista kertaluonteisista hinnoista',
      conditions: ['Verkkosivut Hades Designilta', 'Vähintään yksi Okkuvan palvelu', '90 minuutin maksuton palaveri'],
      cta: 'Tutustu Kunnon boostiin',
      okkuvaPanel: 'Digimarkkinointi',
      hadesPanel: 'Verkkosivut',
    },
  },
  references: {
    heading: 'Referenssit ja työnäytteet',
    intro: 'Toteutettuja verkkosivuja ja videotyönäytteitä. Jokaisessa kerrotaan, onko kyseessä asiakastyö vai Danielin oma video.',
  },
} as const
