/** Onnistumisnäkymä (UX_FLOW.md §8, R-P4.5) ja muu yhteydenotto (§9). */
export const successCopy = {
  title: 'Kiitos! Palaveripyyntösi on vastaanotettu.',
  slotTitle: 'Pyytämäsi aika – ei vielä vahvistettu',
  teams: 'Microsoft Teams',
  nextTitle: 'Mitä seuraavaksi',
  next: [
    'Lähetimme vahvistuksen pyynnön vastaanottamisesta sähköpostiisi.',
    'Daniel tarkistaa ajan ja lähettää Teams-kutsun sähköpostitse.',
    'Jos aika ei sovi, Daniel ehdottaa uutta aikaa.',
  ],
  confirmationFailed: 'Vahvistusviestin lähetys epäonnistui – pyyntösi on silti vastaanotettu, ja Daniel on sinuun yhteydessä.',
  requestId: 'Pyyntötunniste',
  home: 'Palaa etusivulle',
  preview: 'Esikatselu – pyyntöä ei lähetetty eikä sähköposteja lähtenyt. Tunniste on esimerkki.',
}

export const contactCopy = {
  title: 'Ota yhteyttä',
  lead: 'Kysy räätälöidystä videotuotannosta, videosarjan sponsoroinnista tai muusta asiasta. Daniel vastaa sinulle sähköpostitse.',
  topicLegend: 'Aihe',
  fields: { name: 'Nimi', company: 'Yritys', email: 'Sähköposti', phone: 'Puhelinnumero', message: 'Viesti' },
  submit: 'Lähetä viesti',
  sending: 'Lähetetään…',
  success: 'Kiitos – vastaanotimme viestisi. Daniel vastaa sinulle sähköpostitse.',
  privacy: 'Käsittelemme tietoja yhteydenottoosi vastaamiseksi –',
  privacyLink: 'lue tietosuojaseloste',
  bookingHint: 'Haluatko kokoonpanon ja hinnan heti? Valitse palvelu etusivulta ja varaa maksuton palaveri.',
}

export const notFoundCopy = {
  title: 'Sivua ei löytynyt',
  lead: 'Etsimääsi sivua ei ole – se on voinut siirtyä. Valitse palvelu:',
  links: [
    ['/digimarkkinointi', 'Digimarkkinointi – Okkuva'],
    ['/verkkosivut', 'Verkkosivut – Hades Design'],
    ['/kunnon-boosti', 'Kunnon boosti – molemmat yhdessä'],
  ] as const,
  home: 'Etusivulle',
}
