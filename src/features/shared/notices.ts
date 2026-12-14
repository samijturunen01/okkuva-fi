import type { StateNotice } from '../../state/reducer'

/** Automaattisten muutosten ja palautuksen ilmoitukset (R-G13: jokainen muutos kerrotaan). */
export function noticeText(n: StateNotice): string {
  switch (n.code) {
    case 'UGC_ADDONS_CLAMPED':
      return `Lisäpalveluiden määrä päivitettiin videomäärän mukaiseksi (enintään ${n.max}).`
    case 'UGC_ADDONS_REMOVED':
      return 'UGC-lisäpalvelut poistettiin, koska videoita ei ole valittuna.'
    case 'CARE_TIER_CHANGED':
      return n.tier === 'shop' ? 'Ylläpidon hinta on nyt 70 €/kk, koska valitsit verkkokaupan.' : 'Ylläpidon hinta on nyt 30 €/kk, koska poistit verkkokaupan.'
    case 'PAYMENTS_SHOWN':
      return 'Valitse verkkokaupan maksutavat – korttimaksut on valittu oletuksena (0 €/kk).'
    case 'WEBSITE_SERVICES_REMOVED':
      return 'Verkkosivupalvelut poistettiin.'
    case 'SELECTIONS_CLEARED':
      return 'Valinnat tyhjennettiin.'
    case 'UNDONE':
      return 'Muutos kumottiin – valintasi palautettiin.'
    case 'LINK_INVALID':
      return 'Osa linkin valinnoista ei ollut voimassa, ja ne ohitettiin.'
    case 'CATALOG_UPDATED':
      return 'Hinnasto on päivittynyt – tarkista valintasi.'
    case 'RESTORE_FAILED':
      return 'Aiempia valintoja ei voitu palauttaa.'
    case 'SLOT_EXPIRED':
      return 'Aiemmin valitsemasi palaveriaika ei ole enää valittavissa.'
  }
}

export type NoticeArea = 'top' | 'ugc' | 'website' | 'payments' | 'care' | 'bundle'

export function noticeArea(n: StateNotice): NoticeArea {
  switch (n.code) {
    case 'UGC_ADDONS_CLAMPED':
    case 'UGC_ADDONS_REMOVED':
      return 'ugc'
    case 'CARE_TIER_CHANGED':
      return 'care'
    case 'PAYMENTS_SHOWN':
      return 'payments'
    case 'WEBSITE_SERVICES_REMOVED':
    case 'UNDONE':
      return 'bundle'
    default:
      return 'top'
  }
}
