/**
 * Konfiguraattorin tekstit (UX_FLOW.md §4, DESIGN_SYSTEM.md §6.3–§6.7, STATE_MANAGEMENT.md §3–§5).
 */
import type { PathId } from '../../domain/catalog/types'

export const configuratorCopy = {
  title: { okkuva: 'Kokoa digimarkkinointipaketti', hades: 'Kokoa verkkosivupaketti', boost: 'Kokoa Kunnon boosti' } satisfies Record<PathId, string>,
  back: { okkuva: 'Kaikki palvelut', hades: 'Kaikki palvelut', boost: 'Kunnon boosti' } satisfies Record<PathId, string>,
  /** Takaisin-linkin kohde: Okkuvalla ja Hadesilla etusivu (ei esittelysivua, OP-32). */
  backHref: { okkuva: '/', hades: '/', boost: '/kunnon-boosti' } satisfies Record<PathId, string>,
  eyebrow: { okkuva: 'Okkuva · Digimarkkinointi', hades: 'Hades Design · Verkkosivut', boost: 'Okkuva × Hades Design' } satisfies Record<PathId, string>,
  guide: 'Valitse palvelut – hinta päivittyy heti. Kaikki hinnat + alv.',
  continue: 'Jatka yhteenvetoon',
  backButton: 'Takaisin',
  clear: 'Tyhjennä valinnat',
  priceDetails: 'Erittely',
  priceSheetTitle: 'Hintaerittely',
  oneTimeShort: 'kertaluonteinen',
  noscriptTitle: 'Palvelukonfiguraattori tarvitsee JavaScriptin.',
  sections: {
    ugc: { title: 'UGC-markkinointi', help: 'Valitse videomäärä. Oletuksena yrityksesi edustaja esiintyy videoilla.', none: 'Ei videoita', other: 'Muu määrä? Kerro palaverissa.' },
    ugcAddons: { title: 'UGC-lisäpalvelut', help: 'Valitse, kuinka monessa videossa Daniel esiintyy ja kuinka monelle videolle haluat mainosoikeudet.' },
    collab: {
      title: 'Kaupallinen yhteistyö',
      help: 'Video julkaistaan Danielin Instagram-, Facebook- ja TikTok-tileillä. Voit valita toisen tai molemmat.',
      interviewText: 'Daniel haastattelee yrittäjää ja kertoo yrityksesi tarinan.',
      destinationText: 'Daniel esittelee kohteesi, esimerkiksi matkailu- tai kulttuurikohteen.',
      perVideo: 'Aloitusmaksu / video',
      rights: 'Rinnakkaisjulkaisu- ja mainosoikeudet 6 kk',
      more: 'Useampi video samaa tyyppiä? Kerro palaverissa.',
      howTitle: 'Näin lisälaskutus muodostuu',
    },
    website: { title: 'Verkkosivujen tyyppi', help: 'Valitse yksi. Pakollinen.', remove: 'Poista verkkosivupalvelut' },
    addons: { title: 'Lisäpalvelut', help: 'Valitse tarvitsemasi – voit valita useita.' },
    languages: { label: 'Monikielisyys – lisäkielet', unit: 'sis. käännökset', max: 'Enintään 10 lisäkieltä' },
    payments: { title: 'Verkkokaupan maksutavat', help: 'Korttimaksut on valittu oletuksena (0 €/kk). Voit valita molemmat.', fees: 'Maksupalveluntarjoajan tapahtumakohtaiset kulut ilmoitetaan erikseen.' },
    care: {
      title: 'Ylläpito',
      help: 'Valinnainen kuukausipalvelu – suosittelemme sitä, jotta sivusi pysyvät ajan tasalla.',
      card: 'Ylläpito ja automaattiset Facebook-päivitykset',
      cardShop: 'Ylläpito ja automaattiset Facebook-päivitykset – sisältää verkkokaupan',
      recommended: 'Suositeltu',
      noCare: 'Ilman ylläpitoa hosting sovitaan erikseen, eikä se sisälly laskettuun hintaan. Verkkotunnuksen maksat itse.',
    },
    monthly: { title: 'Kuukausipalvelut', help: 'Kuukausimaksuihin ei koske Kunnon boosti -alennus.' },
    okkuvaPanel: 'Digimarkkinointi · Okkuva',
    hadesPanel: 'Verkkosivut · Hades Design',
  },
  danielLabel: 'Daniel esiintyy videolla',
  adRightsLabel: 'Mainosoikeudet 6 kk',
  perVideoUnit: (price: string, videos: number) => `/ ${videos} ${videos === 1 ? 'video' : 'videota'} · ${price}/video`,
  maxReason: (n: number) => `Enintään valittu videomäärä (${n})`,
  pathSwitched: (to: string) => `Siirryit: ${to}. Valintasi säilyivät.`,
  restoredItems: (items: string) => `Palautettiin: ${items}.`,
  parkedItems: (items: string) => `Odottamaan jäivät: ${items} – ne eivät näy tämän polun hinnassa.`,
  boostHint: 'Valitse vielä puuttuvat, niin saat 20 % alennuksen.',
  priceAnnouncement: (oneTime: string, monthly: string | null) => `Kertaluonteinen hinta ${oneTime} plus alv${monthly ? `, kuukausittain ${monthly} plus alv` : ''}.`,
  guardTitle: 'Tarkista valinnat ennen yhteenvetoa',
}
