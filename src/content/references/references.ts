/**
 * KESKITETTY REFERENSSITIETOLÄHDE (R-X8, REFERENCE_SYSTEM.md §6 lähtöinventaario).
 *
 * Uuden referenssin lisääminen on datamuutos – käyttöliittymäkomponentteja ei muuteta (R-X9).
 * Ohje: REFERENCE_SYSTEM.md §8. Kaikki alla olevat ovat tilassa `published`: omistaja vahvisti
 * 29.12.2026 asiakkaiden, esiintyjien ja musiikin käyttöoikeudet okkuva.fi:n referenssikäyttöön
 * (G-R3, G-A3, J13). Puheelliset videot on tekstitetty kuvaan (burned-in, tarkistettu 29.12.2026).
 *
 * Ei: konseptidemoja, vanhaa Okkuva-verkkosivureferenssiä, viihdekonsepteja, vahvistamattomia
 * VisitKarelia-tuloksia, katselulukuja ilman Danielin vahvistusta eikä vanhaa asiakaspalautetta (OP-28).
 */
import type { Reference } from './types.ts'

const VERIFIED = { status: 'verified', verifiedAt: '2026-12-29', verifiedBy: 'omistaja', evidence: 'Omistajan kirjallinen vahvistus 29.12.2026' } as const
const VERIFIED_VIDEO = { ...VERIFIED, scope: 'okkuva.fi:n referenssikäyttö', peopleConsent: true, musicCleared: true } as const
const VERIFIED_SITE = { ...VERIFIED, scope: 'okkuva.fi:n referenssikäyttö (kuvakaappaukset ja linkki)' } as const

/** Puheelliset videot: tekstitys poltettu kuvaan; puheettomat (musiikki) eivät tarvitse tekstitystä. */
const video = (key: string, durationSec: number, hasSpeech: boolean) =>
  ({ key, durationSec, aspect: '9:16', hasSpeech, audio: 'original', captions: hasSpeech ? 'burned-in' : 'not-needed' }) as const

export const REFERENCES: readonly Reference[] = [
  {
    id: 'pielisen-lumo',
    title: 'Pielisen Lumo',
    client: { name: 'Pielisen Lumo Kulttuuriseura ry', url: 'https://pielisenlumo.net' },
    description: 'Monisivuinen sivusto matkailu- ja kulttuuritoimijalle: tapahtumat, majoitus, elämykset ja Paaterin kohteet.',
    type: 'client-project',
    categories: ['verkkosivut'],
    media: {
      images: [
        { key: 'pielisen-lumo/desktop', alt: 'Pielisen Lumon verkkosivujen etusivu tietokoneella', role: 'screenshot-desktop', capturedAt: '2026-10-14' },
        { key: 'pielisen-lumo/mobile', alt: 'Pielisen Lumon verkkosivut puhelimella', role: 'screenshot-mobile', capturedAt: '2026-10-14' },
      ],
    },
    links: [{ label: 'Katso sivusto', url: 'https://pielisenlumo.net', kind: 'website' }],
    order: 1,
    status: 'published',
    rights: VERIFIED_SITE,
    internalNotes: 'Asiakkaan lupa vahvistettu 29.12.2026 (G-R3). Kuvakaappaukset 14.10.2026 – päivitä, jos sivusto muuttuu.',
  },
  {
    id: 'kuljetus-jumppanen',
    title: 'Kuljetus Jumppanen',
    client: { name: 'Kuljetus Jumppanen Oy', url: 'https://kuljetusjumppanen.fi/' },
    description: 'Monisivuinen sivusto tavarankuljetusyritykselle: palvelut, paino- ja kilometrihinnasto, yritysesittely ja yhteystiedot.',
    type: 'client-project',
    categories: ['verkkosivut'],
    media: {
      images: [
        { key: 'kuljetus-jumppanen/desktop', alt: 'Kuljetus Jumppasen verkkosivujen etusivu tietokoneella', role: 'screenshot-desktop', capturedAt: '2026-10-14' },
        { key: 'kuljetus-jumppanen/mobile', alt: 'Kuljetus Jumppasen verkkosivut puhelimella', role: 'screenshot-mobile', capturedAt: '2026-10-14' },
      ],
    },
    links: [{ label: 'Katso sivusto', url: 'https://kuljetusjumppanen.fi/', kind: 'website' }],
    order: 2,
    status: 'published',
    rights: VERIFIED_SITE,
    internalNotes: 'Asiakkaan lupa vahvistettu 29.12.2026 (G-R3).',
  },
  {
    id: 'pulla-puoti',
    title: 'Joensuun Pulla Puoti, osa 1',
    client: null,
    description: 'Danielin oma video paikallisesta leipomosta ja sen tekijöistä – esimerkki tarinallisesta yritysvideosta.',
    type: 'own-content',
    categories: ['videotuotanto'],
    illustrates: ['kaupallinen-yhteistyo'],
    formatLabel: 'Yrityshaastattelu',
    media: { video: video('pulla-puoti', 75.9, true) },
    order: 1,
    status: 'published',
    rights: VERIFIED_VIDEO,
    internalNotes: 'Esiintyjien suostumus ja musiikki vahvistettu 29.12.2026 (G-A3). Näyttökertaluku vain Danielin vahvistamana results-kenttään.',
  },
  {
    id: 'pulla-puoti-2',
    title: 'Joensuun Pulla Puoti, osa 2',
    client: null,
    description: 'Jatko-osa: Daniel palaa leipomoon kuulemaan, mitä ensimmäisen videon jälkeen tapahtui.',
    type: 'own-content',
    categories: ['videotuotanto'],
    illustrates: ['kaupallinen-yhteistyo'],
    formatLabel: 'Yrityshaastattelu',
    media: { video: video('pulla-puoti-2', 89.1, true) },
    order: 2,
    status: 'published',
    rights: VERIFIED_VIDEO,
  },
  {
    id: 'turtiaisen-kioski',
    title: 'Turtiaisen kioski, osa 2',
    client: null,
    description: 'Danielin oma jatkovideo: mitä kioskille kuuluu ensimmäisen videon jälkeen.',
    type: 'own-content',
    categories: ['videotuotanto'],
    illustrates: ['kaupallinen-yhteistyo'],
    formatLabel: 'Yrityshaastattelu',
    media: { video: video('turtiaisen-kioski', 86.4, true) },
    order: 3,
    status: 'published',
    rights: VERIFIED_VIDEO,
    internalNotes: 'Yrittäjän oma myyntiarvio vain alkuperäisellä varauksella tai ei lainkaan.',
  },
  {
    id: 'herkkupaja',
    title: 'Joensuun Herkkupaja',
    client: null,
    description: 'Danielin oma video Joensuun Herkkupajasta ja sen tekijöistä.',
    type: 'own-content',
    categories: ['videotuotanto'],
    illustrates: ['kaupallinen-yhteistyo'],
    formatLabel: 'Yrityshaastattelu',
    media: { video: video('herkkupaja', 65.5, true) },
    order: 4,
    status: 'published',
    rights: VERIFIED_VIDEO,
  },
  {
    id: 'kioski-70-luku',
    title: 'Turtiaisen kioski, osa 1',
    client: { name: 'VisitKarelia' },
    description: 'Alkuperäinen 70-luvun kioski ja sen omistaja kertovat tarinansa. Tilaustyö VisitKarelian kanaville.',
    type: 'client-project',
    categories: ['videotuotanto'],
    formatLabel: 'Haastattelu',
    media: { video: video('kioski-70-luku', 49.4, true) },
    order: 5,
    status: 'published',
    rights: VERIFIED_VIDEO,
    internalNotes: 'Asiakkaan lupa vahvistettu 29.12.2026 (G-A3). Ei VisitKarelia-tuloslukuja (OP-28).',
  },
  {
    id: 'paateri-koli',
    title: 'Taiteilijakoti Paateri',
    client: { name: 'VisitKarelia' },
    description: 'Kierros Kolin lähellä sijaitsevassa Taiteilijakoti Paaterissa ja Eva Ryynäsen veistosten parissa.',
    type: 'client-project',
    categories: ['videotuotanto'],
    illustrates: ['kaupallinen-yhteistyo'],
    formatLabel: 'Kohde-esittely',
    media: { video: video('paateri-koli', 68.9, true) },
    order: 6,
    status: 'published',
    rights: VERIFIED_VIDEO,
  },
  {
    id: 'liekinheitin-kirkossa',
    title: 'Liekinheitin kirkossa',
    client: { name: 'VisitKarelia' },
    description: 'Euroviisukappale Liekinheitin esitettynä kirkossa. Tilaustyö VisitKarelian kanaville.',
    type: 'client-project',
    categories: ['videotuotanto'],
    formatLabel: 'Esitys',
    media: { video: video('liekinheitin-kirkossa', 56.9, false) },
    order: 7,
    status: 'published',
    rights: VERIFIED_VIDEO,
    internalNotes: 'Musiikin käyttöoikeus omalla sivustolla vahvistettu 29.12.2026 (G-A3).',
  },
  {
    id: 'karjalainen-kansanmusiikki',
    title: 'Karjalaista kansanmusiikkia',
    client: { name: 'VisitKarelia' },
    description: 'Karjalaista kansanmusiikkia ja tanssia ulkoilmalavalla. Tilaustyö VisitKarelian kanaville.',
    type: 'client-project',
    categories: ['videotuotanto'],
    formatLabel: 'Tapahtuma',
    media: { video: video('karjalainen-kansanmusiikki', 35.0, false) },
    order: 8,
    status: 'published',
    rights: VERIFIED_VIDEO,
    internalNotes: 'Musiikin käyttöoikeus vahvistettu 29.12.2026 (G-A3).',
  },
  {
    id: 'kekrijuhla',
    title: 'Kekrijuhla',
    client: { name: 'Kontiolahden kunta' },
    description: 'Kekrijuhlassa tulitaide-esitys, kekrikokko, musiikkia ja savusaunomista. Tilaustyö Kontiolahden kunnalle.',
    type: 'client-project',
    categories: ['videotuotanto'],
    formatLabel: 'Tapahtuma',
    media: { video: video('kekrijuhla', 61.0, true) },
    order: 9,
    status: 'published',
    rights: VERIFIED_VIDEO,
  },
]
