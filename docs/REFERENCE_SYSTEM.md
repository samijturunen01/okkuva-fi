# Referenssijärjestelmä ja videoiden tekninen toteutus

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Omistajan linjaus: OP-28. Päätökset: TP-15 (tietolähde ja portit), TP-16 (videot).
> Phase 1:n lähtöaineisto: [CONTENT_AUDIT.md](CONTENT_AUDIT.md) §3, [ASSET_INVENTORY.md](ASSET_INVENTORY.md) §2–§4.

## 1. Tavoitteet

1. **Yksi keskitetty tietolähde** (`src/content/references/references.ts`). Uuden referenssin lisääminen on datamuutos – käyttöliittymäkomponentteja ei muuteta (R-X9).
2. **Automaattinen suodatus** etusivulle, palvelusivuille ja konfiguraattoriin; tyhjät kategoriat piilotetaan (R-X10, R-P1.3).
3. **Rehellisyys rakenteessa:** tyyppi, oikeudet ja tulokset ovat skeemassa, ja build estää harhaanjohtavan tai oikeuksiltaan vahvistamattoman julkaisun (OP-28, R-G12).

## 2. Tietomalli

```ts
type ReferenceCategory =
  | 'kaupallinen-yhteistyo' | 'ugc' | 'videotuotanto'     // Okkuva
  | 'verkkosivut' | 'yllapito'                             // Hades Design
  | 'kunnon-boosti'                                        // molemmat

type ReferenceType =
  | 'client-project'   // asiakkaalle tehty työ → merkintä "Asiakastyö · {asiakas}"
  | 'own-content'      // Danielin omalla kanavalla julkaistu oma video → merkintä "Danielin oma video"

type PublicationStatus = 'draft' | 'ready' | 'published' | 'archived'
type RightsStatus = 'unverified' | 'requested' | 'verified' | 'denied'

interface Reference {
  id: string                                  // kebab-case, yksilöllinen, pysyvä
  title: string                               // esim. 'Pielisen Lumo'
  client: { name: string; url?: string } | null   // null vain own-contentilla
  description: string                         // 1–2 lausetta, ≤ 220 merkkiä, ei keksittyjä väitteitä
  type: ReferenceType
  categories: ReferenceCategory[]             // missä kategoriassa referenssinä
  illustrates?: Array<'ugc' | 'kaupallinen-yhteistyo'>   // saa näkyä työnäytteenä näiden palveluiden kohdalla (merkinnällä)
  formatLabel?: string                        // esim. 'Kohde-esittely', 'Yrityshaastattelu' – formaatin kuvaus, ei palveluväite
  media: {
    images?: Array<{ key: string; alt: string; role: 'screenshot-desktop' | 'screenshot-mobile' | 'photo'; capturedAt?: string }>
    video?: VideoAsset
  }
  links?: Array<{ label: string; url: string; kind: 'website' | 'instagram' | 'facebook' | 'tiktok' }>
  order: number                               // pienempi ensin kategorian sisällä
  status: PublicationStatus
  rights: {
    status: RightsStatus
    scope: string                             // esim. 'okkuva.fi:n referenssikäyttö'
    verifiedAt?: string                       // 'YYYY-MM-DD'
    verifiedBy?: string                       // 'Daniel' | 'Sami'
    evidence?: string                         // sisäinen viite (ei renderöidä), esim. 'sähköposti 4.1.2027'
    peopleConsent?: boolean                   // videolla esiintyvien suostumus
    musicCleared?: boolean                    // musiikin käyttöoikeus omalla sivustolla
  }
  results?: Array<{ label: string; value: string; source: string; measuredAt: string; verified: true }>
  testimonial?: { quote: string; author: string; role?: string; source: string; verifiedAt: string }
  internalNotes?: string                      // ei renderöidä
}

interface VideoAsset {
  key: string                                 // media/videos/<id>/
  durationSec: number
  aspect: '9:16' | '16:9' | '1:1'
  hasSpeech: boolean
  audio: 'original' | 'muted'                 // muted = musiikkioikeudet puuttuvat, ääni poistettu
  captions: 'vtt' | 'burned-in' | 'not-needed'
  transcript?: string                         // tekstivastine (WCAG 1.2.5 / 1.2.3)
  renditions: { full720: number; full540: number; preview: number }   // tavukoot (näytetään "n. 8 Mt")
}
```

## 3. Kategoriat ja merkinnät

> **OP-35 (28.12.2026):** korteissa ei enää näytetä merkintälaatikoita (asiakastyö/oma video/työnäyte/formaatti/"Oikeudet vahvistamatta") eikä videon pituutta tai kokoa; koko kortti on painettava. Alla olevat kategoriat ohjaavat edelleen suodatusta ja ryhmittelyä.

| Kategoria | Otsikko sivulla | Brändi | Sallitut tyypit | Etusivun järjestys |
|---|---|---|---|---|
| `kaupallinen-yhteistyo` | Kaupallinen yhteistyö | Okkuva | **vain** `client-project` | 1 |
| `ugc` | UGC-markkinointi | Okkuva | **vain** `client-project` | 2 |
| `videotuotanto` | Videotyönäytteet | Okkuva | `client-project`, `own-content` | 3 |
| `verkkosivut` | Verkkosivut | Hades Design | **vain** `client-project` | 4 |
| `yllapito` | Ylläpito ja automaattiset päivitykset | Hades Design | **vain** `client-project` | 5 |
| `kunnon-boosti` | Kunnon boosti | molemmat | **vain** `client-project` | 6 |

Etusivun järjestys noudattaa palvelupainikkeiden järjestystä (Okkuva → Hades → bundle). Jokaisessa kortissa näkyy aina tyyppimerkintä: **"Asiakastyö · VisitKarelia"** tai **"Danielin oma video"**. Kun video näytetään `illustrates`-perusteella palvelun yhteydessä, kortissa lukee lisäksi "Työnäyte" ja tarvittaessa `formatLabel` – ei koskaan "UGC-referenssi" tai "yhteistyöasiakas".

## 4. Julkaisu- ja oikeusportti (build-aikainen validointi)

`scripts/check-references.mjs` + yksikkötesti `references.test.ts`; ajetaan `npm run build`in osana ja CI:ssä.

| Sääntö | Tuotantobuild | Esikatselubuild |
|---|---|---|
| R1 `id` yksilöllinen, kebab-case | virhe | virhe |
| R2 `published` ⇒ `rights.status = 'verified'` + `verifiedAt` + `verifiedBy` | **virhe** | varoitus (kortissa ei merkintää, OP-35) |
| R3 Videolla `published` ⇒ `peopleConsent = true` ja (`musicCleared = true` tai `audio = 'muted'`) | **virhe** | varoitus |
| R4 Kategoria `ugc`, `kaupallinen-yhteistyo`, `kunnon-boosti`, `verkkosivut`, `yllapito` ⇒ `type = 'client-project'` ja `client` ≠ null | virhe | virhe |
| R5 Linkit tai kuvaukset eivät viittaa konseptidemoihin (`*-demo`-repot, `github.io/*-demo`, "konseptidemo") | virhe | virhe |
| R6 `results[]`: `verified: true`, `source` ja `measuredAt` pakollisia | virhe | virhe |
| R7 `testimonial`: `source` ja `verifiedAt` pakollisia | virhe | virhe |
| R8 Kuvilla `alt`; videoilla `captions` ≠ tyhjä ja `hasSpeech ⇒ captions ∈ {vtt, burned-in}` | virhe | varoitus |
| R9 Mediatiedostot löytyvät (`public/media/…` tai `MEDIA_BASE_URL`-luettelo) ja ovat kokobudjeteissa (§7.2) | virhe | virhe |
| R10 `draft` ja `archived` eivät koskaan näy; `ready` näkyy vain esikatselussa | – | – |

Näin OP-28:n linjaukset (ei demoja, ei vahvistamattomia tuloksia, videot eivät ole UGC-/yhteistyöasiakasreferenssejä) eivät ole pelkkä ohje vaan teknisesti estettyjä.

## 5. Suodatus

```ts
visible(all, mode)            // production: status = published (+ R2/R3) · preview: published | ready
byCategory(refs)              // Map<kategoria, refs järjestettynä>, tyhjät kategoriat pois
forPath(refs, path)           // vaihe 2
forSelection(refs, selection, path)   // vaihe 3 (projisoitu valinta)
```

| Näkymä | Kategoriat / sääntö | Enimmäismäärä |
|---|---|---|
| Etusivu | kaikki näkyvät, ryhmiteltynä kategorioittain (§3 järjestys), tyhjät piilotettu | 6 / kategoria + "Näytä kaikki" |
| Vaihe 2, Okkuva | `kaupallinen-yhteistyo`, `ugc`, `videotuotanto` (+ `illustrates`) | 6 |
| Vaihe 2, Hades | `verkkosivut`, `yllapito` | 6 |
| Vaihe 2, Kunnon boosti | `kunnon-boosti`; jos tyhjä → näytetään polkujen omat ryhmät (verkkosivut, videotyönäytteet) omilla otsikoillaan, ei "bundle-referensseinä" | 6 |
| Vaihe 3 | valittujen palveluiden kategoriat: verkkosivutyyppi → `verkkosivut`; ylläpito → `yllapito`; UGC → `ugc` + `illustrates: ugc`; yhteistyö → `kaupallinen-yhteistyo` + `illustrates: kaupallinen-yhteistyo`; boost → + `kunnon-boosti` | 4 |

Järjestys vaiheessa 3: `client-project` ennen `own-content`ia, sitten `order`. Jos valinnoille ei löydy yhtään referenssiä, paneeli piilotetaan kokonaan (ei korvaavaa sisältöä, ei tyhjää otsikkoa). Ennen valintoja vaihe 3 ei näytä referenssejä.

## 6. Lähtöinventaario (Phase 3:n ensimmäinen sisältö)

| `id` | Tyyppi | Kategoriat | `illustrates` | Media | Julkaisun edellytys |
|---|---|---|---|---|---|
| `pielisen-lumo` | client-project (Pielisen Lumo Kulttuuriseura ry) | verkkosivut | – | kuvakaappaukset desktop + mobiili (otetaan uudelleen Phase 3:ssa, nykyiset 14.10.2026) | asiakkaan lupa (G-R3) |
| `kuljetus-jumppanen` | client-project (Kuljetus Jumppanen Oy) | verkkosivut | – | sama | G-R3 |
| `pulla-puoti` | own-content | videotuotanto | kaupallinen-yhteistyo (formaatti "Yrityshaastattelu") | video | esiintyjien suostumus, musiikki (G-A3); näyttökertaluku vain Danielin vahvistamana `results`-kenttään |
| `pulla-puoti-2` | own-content | videotuotanto | kaupallinen-yhteistyo | video | G-A3 |
| `turtiaisen-kioski` | own-content | videotuotanto | kaupallinen-yhteistyo | video | G-A3; yrittäjän oma myyntiarvio vain alkuperäisellä varauksella tai ei lainkaan |
| `herkkupaja` | own-content | videotuotanto | kaupallinen-yhteistyo | video | G-A3 |
| `kioski-70-luku` | client-project (VisitKarelia) | videotuotanto | – | video | asiakkaan lupa, G-A3; **ei VisitKarelia-tuloslukuja** (OP-28) |
| `paateri-koli` | client-project (VisitKarelia) | videotuotanto | kaupallinen-yhteistyo (formaatti "Kohde-esittely") | video | sama |
| `liekinheitin-kirkossa` | client-project (VisitKarelia) | videotuotanto | – | video | sama + **musiikki** |
| `karjalainen-kansanmusiikki` | client-project (VisitKarelia) | videotuotanto | – | video | sama + musiikki |
| `kekrijuhla` | client-project (Kontiolahden kunta) | videotuotanto | – | video | asiakkaan lupa, G-A3 |

Ei lisätä: vanha Okkuva-verkkosivureferenssi (OP-28), viihdekonseptit (Jatkoon vai ei, Blessattu vai kokattu – Phase 1: vain viitteenä / älä käytä), konseptidemot, vanha asiakaspalaute (G-R5), "100 % asiakastyytyväisyys".

**Julkaisutilanne nykytiedoilla:** kaikki rivit ovat `draft`/`ready`, kunnes oikeudet vahvistetaan. Jos mitään ei vahvisteta ennen julkaisua, etusivun referenssiosio piiloutuu automaattisesti ja sivusto toimii (tyhjät kategoriat piilotetaan) – tämä on hyväksyttävä mutta myynnillisesti heikko tila, joten oikeuksien hankinta on julkaisukriteeri ([DEPLOYMENT.md](DEPLOYMENT.md) §6).

## 7. Videoiden tekninen toteutus

### 7.1 Lähteet

Okkuvan nykyiset 15 videota (720×1280 H.264, yhteensä 131,2 Mt) ovat jo pakattuja; alkuperäisiä ei löytynyt (G-A4). Phase 3 kopioi tarvittavat tiedostot read-only-kloonista `media-src/`-kansioon (ei versionhallintaan). Uudet alkuperäiset (jos löytyvät) korvaavat lähteen ilman koodimuutoksia.

### 7.2 Johdannaiset (`scripts/process-videos.mjs`, Okkuvan `optimize-media.mjs`:n (O1) laajennus)

| Tiedosto | Spesifikaatio | Kokotavoite (60 s video) |
|---|---|---|
| `poster-{270,360,540,720}.avif` + `.webp` | 9:16, valittu ruutu (aikaleima datassa), AVIF q≈50 / WebP q≈72 | 360 w ≤ 40 kt |
| `preview.mp4` | 4,5 s, 360×640, H.264 Main, CRF 30, **ei ääntä**, `+faststart`, ei silmukkaa | ≤ 250 kt (raja 400 kt) |
| `full-540.mp4` | 540×960, H.264 High, CRF 24, maxrate 1,0 Mbit/s, AAC 96 kbit/s, avainruutu 2 s, `+faststart` | ≈ 5 Mt |
| `full-720.mp4` | 720×1280, H.264 High, CRF 23, maxrate 1,6 Mbit/s, AAC 128 kbit/s, avainruutu 2 s, `+faststart` | ≈ 8 Mt (raja 15 Mt) |
| `captions.fi.vtt` | WebVTT, jos `captions = 'vtt'` | – |

Musiikkioikeuksien puuttuessa putki voi tuottaa äänettömän version (`audio: 'muted'`); jos videossa on puhetta, äänetön versio vaatii tekstitykset ja omistajan päätöksen, kannattaako videota käyttää.

ffmpeg ajetaan kehittäjän koneella (`ffmpeg-static` devDependency tai järjestelmän ffmpeg) – ei CI:ssä. Putki ei suurenna lähdettä.

### 7.3 Latausstrategia

| Vaihe | Mitä ladataan | Milloin |
|---|---|---|
| Sivun avaus | ei videoita; vain poster-kuvat näkyville korteille (`srcset`, `loading="lazy"`, ensimmäinen näkyvä `fetchpriority="high"` vain jos se on LCP-elementti) | heti / näkymään tullessa |
| Esikatselu | `preview.mp4` (`preload="none"` → `src` asetetaan vasta käynnistettäessä), äänetön, `playsinline`, toistetaan **kerran** (≤ 5 s, WCAG 2.2.2), sitten poster | kun kaikki ehdot täyttyvät: kortti ≥ 60 % näkyvissä tai hiiren alla/fokuksessa; `prefers-reduced-motion: no-preference`; ei `Save-Data`; `effectiveType` ei `slow-2g/2g/3g`; sivu näkyvissä; **vain yksi esikatselu kerrallaan** (keskimmäinen näkyvä mobiilissa, hiiren alla oleva desktopissa) |
| Täysi video | `full-540` (mobiili, kapea näkymä tai `Save-Data`) tai `full-720` | **vain käyttäjän painalluksesta** ("Toista video") |

Esikatselua ei käynnistetä lainkaan, jos jokin ehto ei täyty – poster riittää. Toistopainikkeessa näkyy kesto ja koko: "Toista video · 1.16 · n. 8 Mt" (mobiilidatan huomiointi).

### 7.4 Soitin ja saavutettavuus

- Täysi video avautuu `<dialog>`-elementtiin (modaali, fokus ansassa, Esc sulkee, fokus palaa korttiin); `src` asetetaan avattaessa ja poistetaan suljettaessa (lataus katkeaa).
- Natiivit `controls` (näppäimistö- ja ruudunlukijatuki selaimelta); `aria-label` dialogille "{otsikko} – video"; tekstitysraita `default`, jos saatavilla.
- Vain yksi video soi kerrallaan (Okkuvan O2-mallin `VideoPlayerContext`-periaate).
- Esikatselu on koristeellinen (`aria-hidden`), eikä sillä ole ääntä.
- Kortin mitat varataan `aspect-ratio`lla (ei CLS:ää). Poster-kuvan `alt` kuvaa videon sisällön lyhyesti.

### 7.5 Tekstitykset ja tekstivastineet (G-N5)

WCAG 2.2 AA: tallennetuille videoille tekstitys (1.2.2) ja kuvailutulkkaus tai tekstivastine (1.2.5/1.2.3). Ratkaisu: jokaisella julkaistulla videolla `captions` (`vtt` tai poltettu) ja lyhyt `transcript`, joka näytetään dialogissa "Näytä tekstivastine" -painikkeen takana. Puuttuva tekstitys estää kyseisen videon julkaisun (R8), ei sivuston julkaisua.

### 7.6 GitHub Pagesin rajat, kaista-arvio ja siirtopolku

Rajat (tarkistettu 14.12.2026, docs.github.com): julkaistu sivusto ≤ 1 Gt, lähderepositorio suositus ≤ 1 Gt, pehmeä kaistaraja 100 Gt/kk, julkaisun aikakatkaisu 10 min; ylityksessä GitHub voi rajoittaa (HTTP 429) tai pyytää siirtämään sisällön CDN:ään.

| Arvio | Laskelma | Tulos |
|---|---|---|
| Tallennus (10 julkaistua videota) | 10 × (8 + 5 + 0,25 + 0,3) Mt | ≈ 136 Mt (≈ 14 % 1 Gt:n rajasta) |
| Kaista / käynti ilman täysiä videoita | sivu ≈ 0,6 Mt + esikatselut ≈ 0,5–1 Mt | ≈ 1,6 Mt |
| Kaista / kk, 2 000 käyntiä, 25 % toistaa yhden täyden videon | 2 000 × 1,6 Mt + 500 × 8 Mt | ≈ 7,2 Gt/kk (≈ 7 % rajasta) |
| Raja-arvio | samalla käyttäytymisellä | ≈ 25 000 käyntiä/kk ennen kuin 100 Gt lähestyy |

**Siirtopolku:** kaikki mediaviittaukset kulkevat `mediaUrl(key)`-funktion kautta, joka käyttää `MEDIA_BASE_URL`-asetusta (oletus: sama origin). Siirto erilliseen palveluun (esim. objektitallennus + CDN) = tiedostojen kopiointi + yksi build-muuttuja; referenssidata ja komponentit eivät muutu. Maksullinen palvelu vaatii omistajien hyväksynnän (R-T6). Repositorion koon kasvua seurataan: jos `public/media` ylittää 500 Mt, siirto suunnitellaan.

## 8. Referenssin lisääminen (toimintaohje)

1. Kokoa materiaali `media-src/<id>/` (kuvakaappaukset tai video; ei tekoälykuvia).
2. Aja `npm run media -- <id>` (kuvat ja/tai videot → `public/media/...`, raportoi koot).
3. Lisää merkintä `references.ts`:iin tilassa `draft`: tyyppi, kategoriat, kuvaus, alt-tekstit, tekstitykset.
4. Hanki käyttöoikeus (asiakas, esiintyjät, musiikki) ja kirjaa `rights` (`verified`, päivä, vahvistaja, sisäinen viite).
5. Vaihda tila `ready` → tarkista esikatselussa → `published`.
6. `npm run check:references` + CI → julkaisu tavallisella julkaisuprosessilla.

Mitään käyttöliittymäkomponenttia ei muuteta. Uusi kategoria (esim. ensimmäinen UGC-asiakastyö) ilmestyy etusivulle automaattisesti, kun siihen tulee ensimmäinen julkaistu referenssi.

## 9. Testit

- Validointisäännöt R1–R10 (positiiviset ja negatiiviset fixturet, mm. demo-URL, `own-content` UGC-kategoriassa, vahvistamaton tulos).
- Suodatus: etusivun ryhmät ja tyhjien piilotus; vaiheiden 2 ja 3 kategoriat jokaiselle polulle ja valintayhdistelmälle; enimmäismäärät ja järjestys.
- Komponentit (Playwright): tyyppimerkintä näkyy aina; esikatselu ei käynnisty reduced motionilla eikä Save-Datalla (emuloitu); täysi video ei lataudu ennen painallusta (verkkopyyntöjen tarkistus); dialogin fokus ja Esc; vain yksi video soi.
- Suorituskyky: etusivun ensimmäisessä latauksessa ei yhtään `.mp4`-pyyntöä.
