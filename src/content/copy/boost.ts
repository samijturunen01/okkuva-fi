/**
 * Kunnon boosti (UX_FLOW.md §3.3, REQUIREMENTS.md §7). LUONNOS (tarkistuspiste E).
 * Esimerkkilaskelma lasketaan hinnoittelumoottorilla testitapauksesta P-B01 – ei kovakoodattu.
 */
export const boostIntro = {
  back: 'Kaikki palvelut',
  eyebrow: 'Okkuva × Hades Design',
  title: 'Kunnon boosti',
  lead: 'Verkkosivut ja digimarkkinointi yhdessä: Hades Designin verkkosivut ja Okkuvan videot yhtenä kokonaisuutena – ja −20 % kaikista kertaluonteisista hinnoista.',
  cta: 'Kokoa paketti',
  how: {
    title: 'Näin se toimii',
    steps: [
      ['Valitse verkkosivut', 'Yksi- tai monisivuiset Hades Designin verkkosivut.'],
      ['Lisää vähintään yksi Okkuvan palvelu', 'UGC-videot tai kaupallinen yhteistyö.'],
      ['Saat −20 %', 'Alennus koskee kaikkia kertaluonteisia hintoja.'],
    ],
  },
  example: {
    title: 'Esimerkkilaskelma',
    label: 'Esimerkki',
    caption: 'Monisivuiset verkkosivut, verkkokauppa ja 3 UGC-videota; ylläpito ja verkkopankkimaksut.',
    normal: 'Normaalihinta',
    discount: 'Kunnon boosti −20 %',
    total: 'Kertaluonteinen yhteensä',
    monthly: 'Kuukausittain',
    monthlyNote: 'ei alennusta',
  },
  applies: {
    title: 'Alennus koskee',
    items: ['Verkkosivujen hankintahintaa', 'Verkkosivujen lisäpalveluita', 'UGC-videopaketteja ja niiden lisäpalveluita', 'Kaupallisen yhteistyön aloitusmaksuja', 'Mainos- ja julkaisuoikeuksia'],
  },
  notApplies: {
    title: 'Alennus ei koske',
    items: ['Kuukausittaista ylläpitoa', 'Verkkopankkimaksujen kuukausimaksua', 'Kaupallisen yhteistyön myöhempää näyttöpohjaista lisälaskutusta', 'Erikseen sovittavia ulkopuolisen palveluntarjoajan kuluja'],
  },
  panels: {
    okkuva: { title: 'Okkuva', text: 'UGC-videot ja kaupallinen yhteistyö', link: 'Kokoa pelkkä digimarkkinointi' },
    hades: { title: 'Hades Design', text: 'Verkkosivut ja automaattiset päivitykset', link: 'Kokoa pelkät verkkosivut' },
  },
  forWhom: {
    title: 'Kenelle Kunnon boosti sopii',
    items: [
      'Yritykselle, joka tarvitsee uudet verkkosivut ja haluaa samalla näkyvyyttä somessa',
      'Kun haluat yhden palaverin ja yhden kokonaisuuden kahden erillisen hankinnan sijaan',
      'Kun haluat videoille kodin, johon kiinnostuneet asiakkaat voi ohjata',
    ],
  },
  references: { heading: 'Työnäytteitä molemmilta', intro: 'Kunnon boosti -asiakastöitä ei vielä ole – tässä Hades Designin verkkosivuja ja Okkuvan videotyönäytteitä.' },
  meeting: '90 minuutin maksuton palaveri, jossa käydään läpi sekä verkkosivut että markkinointi.',
  finalCta: 'Kokoa Kunnon boosti',
} as const
