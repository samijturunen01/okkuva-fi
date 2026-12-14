# Hinnoittelumoottori

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Hinnat ja liiketoimintasäännöt ovat peräisin [REQUIREMENTS.md](REQUIREMENTS.md):stä (v2) – tässä dokumentissa **ei ole uusia hintoja eikä sääntöjä**, vain niiden koneellinen muoto, laskentajärjestys ja testit.
> Päätökset: TP-05 (jaettu ydin), TP-06 (sentit), TP-09 (lepäävät valinnat), TP-20 (versiointi), TP-28/TP-29.

## 1. Periaatteet

1. **Yksi hinnasto** (`src/domain/catalog/catalog.ts`) on kaikkien laskelmien ainoa lähde – käyttöliittymä, sähköpostit, testit ja Apps Script lukevat saman objektin.
2. **Käyttöliittymästä riippumaton:** moottori on puhdas funktio `price(selection, path, catalog) → PriceBreakdown`. Ei Reactia, ei selain-API:a, ei aikaa, ei satunnaisuutta.
3. **Backend laskee kaiken uudelleen** samalla, Apps Scriptiin käännetyllä koodilla (§9). Selaimen lähettämiä hintoja käytetään vain poikkeaman havaitsemiseen.
4. **Ei piilokuluja:** vain aktiivisen polun valinnat hinnoitellaan (TP-09); kaikki hintarivit näkyvät erittelyssä.
5. **Rahamäärät kokonaislukusentteinä;** prosentit peruspisteinä (1 % = 100 bp).

## 2. Hinnasto (catalog v `2026-12-v1`)

Hinnat ilman arvonlisäveroa (R-G7). `kind`: `one-time` (kertaluonteinen), `monthly` (kuukausittainen). `disc` = kuuluu Kunnon boosti -alennuksen piiriin (OP-26).

| ID | Nimi käyttöliittymässä | Ryhmä | Kind | Yksikköhinta (snt) | Yksikkö | Disc | Säännöt |
|---|---|---|---|---:|---|:-:|---|
| `site-one-page` | Yksisivuiset verkkosivut | website | one-time | 80 000 | kpl | ✓ | poissulkeva `site-multi-page` |
| `site-multi-page` | Monisivuiset verkkosivut | website | one-time | 100 000 | kpl | ✓ | merkintä **Suosittu** (OP-08) |
| `addon-booking` | Ajanvarauskalenteri ja hallintapaneeli | website | one-time | 40 000 | kpl | ✓ | – |
| `addon-shop` | Verkkokauppa ja hallintapaneeli | website | one-time | 50 000 | kpl | ✓ | avaa maksutavat; nostaa ylläpidon tason |
| `addon-language` | Monikielisyys (sis. käännökset) | website | one-time | 10 000 | lisäkieli | ✓ | 0–10 (TP-29) |
| `addon-analytics` | Analytiikka | website | one-time | 10 000 | kpl | ✓ | – |
| `pay-card` | Korttimaksujen integraatio | payments | monthly | 0 | kk | – | vain verkkokaupan kanssa; oletuksena valittu |
| `pay-bank` | Suomalaiset verkkopankkimaksut | payments | monthly | 2 500 | kk | – | vain verkkokaupan kanssa |
| `care-site` | Ylläpito: verkkosivut | care | monthly | 3 000 | kk | – | kun ylläpito valittu eikä verkkokauppaa |
| `care-shop` | Ylläpito: verkkosivut ja verkkokauppa | care | monthly | 7 000 | kk | – | kun ylläpito ja verkkokauppa valittu |
| `ugc-pack-1` | UGC-videot, 1 video | ugc | one-time | 20 000 | paketti | ✓ | videomäärä 1 |
| `ugc-pack-3` | UGC-videot, 3 videota | ugc | one-time | 55 000 | paketti | ✓ | videomäärä 3 |
| `ugc-pack-5` | UGC-videot, 5 videota | ugc | one-time | 80 000 | paketti | ✓ | videomäärä 5 |
| `ugc-daniel` | Daniel esiintyy videolla | ugc | one-time | 5 000 | video | ✓ | määrä 0…videomäärä |
| `ugc-ad-rights` | Mainosoikeudet 6 kk | ugc | one-time | 10 000 | video | ✓ | määrä 0…videomäärä |
| `collab-interview` | Kaupallinen yhteistyö: Yrityshaastattelu – aloitusmaksu | collab | one-time | 25 000 | video | ✓ | 0 tai 1 (OP-12) |
| `collab-destination` | Kaupallinen yhteistyö: Kohde-esittely – aloitusmaksu | collab | one-time | 25 000 | video | ✓ | 0 tai 1 |
| `collab-rights` | Rinnakkaisjulkaisu- ja mainosoikeudet 6 kk | collab | one-time | 10 000 | video | ✓ | per valittu videotyyppi |

**Ehdollinen myöhempi laskutus** (`collabPerformanceTiers`, per kaupallisen yhteistyön video, ei alennusta, ei summata kertaluonteiseen hintaan):

| Taso | Näyttökerrat (IG + FB, orgaaniset, 7 pv) | Lisälaskutus (snt) |
|---|---|---:|
| T0 | 0–19 999 | 0 |
| T1 | 20 000–49 999 | 10 000 |
| T2 | 50 000–69 999 | 20 000 |
| T3 | ≥ 70 000 | 30 000 |

**Bundle:** `{ id: 'boost', label: 'Kunnon boosti', discountBp: 2000 }`.
**Palaverin kesto** (ei hinta, mutta samassa versioidussa ytimessä): okkuva 30, hades 60, boost 90 min.

Hinnaston TypeScript-muoto (tiivistetty):

```ts
export const CATALOG = {
  version: '2026-12-v1',
  currency: 'EUR',
  pricesExcludeVat: true,
  items: { 'site-one-page': { label: 'Yksisivuiset verkkosivut', group: 'website', kind: 'one-time', unitCents: 80_000, discountable: true }, /* … */ },
  ugcPackages: { 1: 'ugc-pack-1', 3: 'ugc-pack-3', 5: 'ugc-pack-5' },
  limits: { extraLanguagesMax: 10 },
  collabPerformanceTiers: [ { minViews: 0, feeCents: 0 }, { minViews: 20_000, feeCents: 10_000 }, { minViews: 50_000, feeCents: 20_000 }, { minViews: 70_000, feeCents: 30_000 } ],
  bundle: { id: 'boost', label: 'Kunnon boosti', discountBp: 2_000 },
  meetingMinutes: { okkuva: 30, hades: 60, boost: 90 },
} as const satisfies Catalog
```

## 3. Syöte: valinnat ja polku

Tilan rakenne ja hallinta: [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) §2. Moottori saa **projisoidun** valinnan:

```ts
type PathId = 'okkuva' | 'hades' | 'boost'
interface Selection {
  website: { type: 'one-page' | 'multi-page' | null; booking: boolean; shop: boolean; extraLanguages: number; analytics: boolean }
  payments: { card: boolean; bank: boolean }   // oletus { card: true, bank: false }
  care: boolean                                 // ylläpito valittu; taso johdetaan verkkokaupasta
  ugc: { videos: 0 | 1 | 3 | 5; danielCount: number; adRightsCount: number }
  collab: { interview: { selected: boolean; rights: boolean }; destination: { selected: boolean; rights: boolean } }
}
```

`project(selection, path)` palauttaa saman muotoisen objektin, jossa polkuun kuulumattomat osat on palautettu oletusarvoihin:

| Polku | Aktiiviset osat | Oletusarvoihin palautetaan |
|---|---|---|
| `okkuva` | `ugc`, `collab` | `website`, `payments`, `care` |
| `hades` | `website`, `payments`*, `care` | `ugc`, `collab` |
| `boost` | kaikki | – |

\* `payments` palautetaan oletukseen myös, jos `website.shop === false` (maksutavat näkyvät vain verkkokaupan kanssa, R-H5).

## 4. Valintojen logiikka

### 4.1 Normalisointi (vain frontend, reducerin jälkeen)

Normalisointi pitää tilan aina kelvollisena muodoltaan ja tuottaa käyttäjälle ilmoituksen jokaisesta automaattisesta muutoksesta (R-G13: ei huomaamattomia muutoksia).

| ID | Sääntö | Ilmoitus (aria-live polite) |
|---|---|---|
| N-01 | `danielCount = min(danielCount, videos)`, `adRightsCount = min(adRightsCount, videos)` | `UGC_ADDONS_CLAMPED`: "Lisäpalveluiden määrä päivitettiin videomäärän mukaiseksi (enintään {n})." |
| N-02 | `videos = 0` → `danielCount = adRightsCount = 0` | `UGC_ADDONS_REMOVED` (vain jos jokin oli > 0) |
| N-03 | `collab.X.selected = false` → `collab.X.rights = false` | – (oikeuskytkin piilotetaan samalla kortilla) |
| N-04 | `extraLanguages` kokonaisluvuksi ja välille 0–10 | – (askelpainike ei salli yli/ali) |
| N-05 | Ylläpidon taso johdetaan: `care && shop → care-shop`, `care && !shop → care-site` | `CARE_TIER_CHANGED`: "Ylläpidon hinta on nyt 70 €/kk, koska valitsit verkkokaupan." / "… 30 €/kk, koska poistit verkkokaupan." |
| N-06 | Maksutapojen tila säilyy, vaikka verkkokauppa poistetaan (palautuu, jos kauppa valitaan uudelleen); projektio jättää ne hinnoittelematta | – |

Backend **ei normalisoi**, vaan hylkää normalisoimattoman syötteen (§4.2, V-08/V-09) – poikkeama tarkoittaa virhettä tai manipulointia.

### 4.2 Validointi (frontend ja backend, sama funktio)

`validate(selection, path) → { valid, errors: ValidationError[], bundle: BundleStatus }`

| ID | Tarkistus | Virhekoodi | Missä näkyy |
|---|---|---|---|
| V-01 | `path ∈ {okkuva, hades, boost}` | `INVALID_PATH` | backend |
| V-02 | `website.type ∈ {null, 'one-page', 'multi-page'}`; boolean-kentät boolean-tyyppiä | `INVALID_VALUE` | backend, URL-koodekki |
| V-03 | `extraLanguages` kokonaisluku 0–10 | `INVALID_VALUE` | backend, koodekki |
| V-04 | `ugc.videos ∈ {0, 1, 3, 5}` | `INVALID_VALUE` | backend, koodekki |
| V-05 | `danielCount`, `adRightsCount` kokonaislukuja ≥ 0 | `INVALID_VALUE` | backend, koodekki |
| V-06 | `danielCount ≤ videos`, `adRightsCount ≤ videos` | `UGC_ADDON_EXCEEDS_VIDEOS` | backend (frontend normalisoi) |
| V-07 | `collab.X.rights ⇒ collab.X.selected` | `RIGHTS_WITHOUT_VIDEO` | backend (frontend normalisoi) |
| V-08 | Valinta on projisoitu polulle (`deepEqual(sel, project(sel, path))`) | `SELECTION_NOT_PROJECTED` | backend |
| V-09 | Ei tuntemattomia avaimia, kaikki avaimet mukana | `SELECTION_SHAPE` | backend |
| V-10 | `hades`: `website.type !== null` | `WEBSITE_TYPE_REQUIRED` | vaihe 3 "Jatka", vaihe 4 suoja, backend |
| V-11 | `okkuva`: vähintään yksi Okkuvan palvelu (`videos > 0` tai jokin `collab.X.selected`) | `OKKUVA_SERVICE_REQUIRED` | sama |
| V-12 | `boost`: `website.type !== null` | `BUNDLE_WEBSITE_REQUIRED` | jatkuva bundle-tila + "Jatka" + backend |
| V-13 | `boost`: vähintään yksi Okkuvan palvelu | `BUNDLE_OKKUVA_REQUIRED` | sama |

`BundleStatus = { websiteOk: boolean; okkuvaOk: boolean; eligible: boolean }` – käyttöliittymän ehtorivi ("✓ Verkkosivut valittu · ✓ Okkuvan palvelu valittu") lukee tämän.

### 4.3 Riippuvuudet (yhteenveto)

```mermaid
flowchart LR
  type[Verkkosivujen tyyppi<br/>poissulkeva 1/2] --> elig{Bundle-ehto}
  okk[≥1 Okkuvan palvelu] --> elig
  shop[Verkkokauppa] --> pay[Maksutavat näkyvät]
  shop --> tier[Ylläpidon taso 70 €/kk]
  care[Ylläpito valittu] --> tier
  ugcN[UGC-videomäärä n] --> cap[Daniel ≤ n · Mainosoikeudet ≤ n]
  cv[Yhteistyövideo valittu] --> rights[Oikeudet +100 €/video]
  cv --> tiers[Ehdollinen lisälaskutus 0–300 €/video]
  elig --> disc[−20 % kertaluonteisista]
```

## 5. Laskenta-algoritmi

```text
price(selection, path, catalog):
  p ← project(selection, path)
  lines ← []

  // 1. Kertaluonteiset rivit kiinteässä järjestyksessä
  jos polulla on verkkosivut:
    p.website.type        → rivi site-one-page | site-multi-page (1)
    p.website.booking     → rivi addon-booking (1)
    p.website.shop        → rivi addon-shop (1)
    p.website.extraLanguages > 0 → rivi addon-language (n)
    p.website.analytics   → rivi addon-analytics (1)
  jos polulla on Okkuva:
    p.ugc.videos > 0      → rivi ugc-pack-{videos} (1)
    p.ugc.danielCount > 0 → rivi ugc-daniel (n)
    p.ugc.adRightsCount>0 → rivi ugc-ad-rights (n)
    kummallekin tyypille T ∈ [interview, destination]:
      T.selected → rivi collab-T (1); T.rights → rivi collab-rights:T (1)

  // 2. Kuukausirivit
  jos polulla on verkkosivut:
    p.care → rivi care-shop jos p.website.shop, muuten care-site
    p.website.shop: p.payments.card → rivi pay-card; p.payments.bank → rivi pay-bank

  // 3. Summat (kokonaislukuja)
  rivin summa ← unitCents × quantity
  oneTimeSubtotal ← Σ kertaluonteiset
  discountBase    ← Σ kertaluonteiset, joilla discountable
  status ← validate(p, path).bundle
  discount ← (path = boost ∧ status.eligible) ? roundHalfUp(discountBase × discountBp / 10 000) : 0
  oneTimeTotal ← oneTimeSubtotal − discount
  monthlyTotal ← Σ kuukausirivit            // ei koskaan alennusta
  contingent   ← kullekin valitulle yhteistyövideolle tasotaulukko; maxTotal = 30 000 × videoiden määrä

  palauta PriceBreakdown (§8)
```

**Alennusten laskentajärjestys:** (1) rivisummat → (2) alennuskelpoisten kertaluonteisten summa → (3) yksi alennus koko summasta → (4) kertaluonteinen loppusumma → (5) kuukausimaksut erikseen ilman alennusta → (6) ehdollinen lisälaskutus erikseen ilman alennusta. Muita alennuksia ei ole; jos niitä tulee, ne lisätään tähän järjestykseen ennen bundle-alennusta uudella päätöksellä.

**Pyöristys:** `roundHalfUp(x) = floor((n × bp + 5 000) / 10 000)` ei-negatiivisille kokonaisluvuille. Alennus lasketaan **kerran summasta**, ei riveittäin (riveittäin pyöristetyt alennukset voisivat poiketa summasta). Nykyisillä hinnoilla (kaikki 50 €:n monikertoja) alennus on aina tasaeuroja; pyöristyssääntö varmistaa tuloksen myös tulevilla hinnoilla.

**Videokohtainen hinta (R-O13):** `floor(pakettihinta / videomäärä)` → 200,00 € / 183,33 € / 160,00 €. Säästö: `videomäärä × 20 000 − pakettihinta` → 0 / 5 000 / 20 000 snt. Vain esitystä varten.

## 6. Kuukausimaksut

- Ylläpito on aina valinnainen (R-H10); kortti ei ole esivalittu maksullinen palvelu (0 €/kk).
- Ylläpidon taso ei ole erillinen valinta: verkkokauppa-asiakas ei voi saada 30 €/kk tasoa (R-H11).
- Verkkopankki on erillinen rivi (R-H12).
- **Jos ylläpitoa ei valita:** erittelyssä näytetään informatiivinen rivi ilman hintaa: "Hosting: sovitaan erikseen – ei sisälly laskettuun hintaan" ja "Verkkotunnus: asiakkaan oma kulu" (R-H15, R-H16). Nämä eivät ole hintarivejä eivätkä vaikuta summiin (`kind: 'note'`).

## 7. Näyttöpohjainen lisälaskutus ja esimerkkilaskuri

**Erittelyssä** (vaihe 3 paneeli, vaihe 4, sähköpostit): "Mahdollinen myöhempi lisälaskutus: 0–300 € + alv / video (Yrityshaastattelu, Kohde-esittely) – määräytyy Instagramin ja Facebookin orgaanisten näyttökertojen mukaan 7 päivän jälkeen. TikTok ei vaikuta hintaan." Kahdella videolla: "yhteensä enintään 600 € + alv".

**Esimerkkilaskuri** (vaihe 2 Okkuva-sivu ja vaihe 3 yhteistyöosion avattava "Näin lisälaskutus muodostuu"):

- Syöte: numerokenttä "Esimerkkinäyttökerrat (IG + FB, 7 pv)" 0–10 000 000 **ja** liukusäädin 0–100 000 (askel 1 000), jotka pysyvät synkronissa; pikavalinnat 10 000 · 30 000 · 60 000 · 80 000. Liukusäätimelle on aina vaihtoehto ilman vetämistä (WCAG 2.5.7).
- Tulos: "Tällä näyttömäärällä lisälaskutus olisi 100 € + alv tältä videolta (taso 20 000–49 999)" ja taulukon rivi korostettuna.
- **Ei muuta valintoja, yhteenvedon hintaa eikä lähetettävää dataa.** Laskurin arvo on komponentin paikallinen tila; sitä ei tallenneta eikä lähetetä. Otsikko: "Esimerkkilaskuri – ei ennuste". Ei tekstiä, joka antaisi ymmärtää tietyn näyttömäärän toteutuvan.
- Funktio: `performanceFee(views) → { tier, feeCents }` hinnastosta; virheellinen syöte (negatiivinen, ei-kokonaisluku, tyhjä) → kenttäkohtainen ohje, tulos ennallaan.

## 8. Hintaerittelyn rakenne

```ts
interface PriceLine {
  id: string                // esim. 'ugc-daniel', 'collab-rights:interview'
  itemId: CatalogItemId
  label: string             // hinnaston nimi + määreet, esim. 'Daniel esiintyy · 2 videota'
  group: 'website' | 'okkuva' | 'monthly'
  kind: 'one-time' | 'monthly'
  quantity: number
  unitCents: number
  totalCents: number
  discountable: boolean
}
interface PriceBreakdown {
  catalogVersion: string
  path: PathId
  oneTime: { lines: PriceLine[]; subtotalCents: number; discount: { applied: boolean; rateBp: number; amountCents: number }; totalCents: number }
  monthly: { lines: PriceLine[]; totalCents: number }
  contingent: { videos: Array<{ type: 'interview' | 'destination'; label: string; tiers: Tier[] }>; maxTotalCents: number }
  notes: Array<'HOSTING_SEPARATE' | 'DOMAIN_CUSTOMER' | 'PAYMENT_FEES_SEPARATE' | 'NO_PAYMENT_METHOD'>
  bundle: BundleStatus
  meetingMinutes: 30 | 60 | 90
}
```

Esimerkki P-B01:n tuloksesta (lyhennetty):

```json
{ "catalogVersion": "2026-12-v1", "path": "boost",
  "oneTime": { "lines": [
      { "id": "site-multi-page", "totalCents": 100000 },
      { "id": "addon-shop", "totalCents": 50000 },
      { "id": "ugc-pack-3", "totalCents": 55000 } ],
    "subtotalCents": 205000, "discount": { "applied": true, "rateBp": 2000, "amountCents": 41000 }, "totalCents": 164000 },
  "monthly": { "lines": [ { "id": "care-shop", "totalCents": 7000 }, { "id": "pay-card", "totalCents": 0 }, { "id": "pay-bank", "totalCents": 2500 } ], "totalCents": 9500 },
  "contingent": { "videos": [], "maxTotalCents": 0 },
  "notes": ["PAYMENT_FEES_SEPARATE"], "meetingMinutes": 90 }
```

**Esitysmuoto** (`formatEuros`, domain-ytimessä, ei `Intl`-riippuvuutta jotta tulos on identtinen Apps Scriptissä): tuhaterotin sitova välilyönti (U+00A0), desimaalierotin pilkku, tasaeuroissa ei desimaaleja, euromerkki sitovan välilyönnin jälkeen; jälkiliite " + alv" tai "/kk + alv" lisätään esityskerroksessa. Esim. `164000 → "1 640 €"`, `18333 → "183,33 €"`, `9500 + kk → "95 €/kk + alv"`.

## 9. Frontendin ja backendin synkronointi

1. `src/domain/index.ts` vie julkisen API:n: `CATALOG`, `project`, `normalize`, `validate`, `price`, `performanceFee`, `formatEuros`, `validateSlot`, `validateSubmission`.
2. `scripts/build-core.mjs` ajaa Viten kirjastobuildin: `formats: ['iife']`, `name: 'OkkuvaCore'`, kohde ES2019, ei minifiointia (luettavuus Apps Script -editorissa) → `apps-script/generated/Core.js`. Tiedoston alkuun kirjoitetaan otsake: hinnaston versio, lähdetiedostojen SHA-256 ja "GENERATED – älä muokkaa".
3. Testit (Vitest, ajetaan CI:ssä):
   - **Ajantasaisuus:** tuore build tuottaa tavu tavulta saman tiedoston kuin repossa (tai otsakkeen hash vastaa lähdettä) → muuten CI epäonnistuu ("aja `npm run build:core`").
   - **Yhtäläisyys:** generoitu `Core.js` ladataan `node:vm`-kontekstiin (kuten Starterin `site-sync.test.ts`), ja jokainen §11:n testivektori sekä 5 000 deterministisesti arvottua kelvollista valintaa lasketaan molemmilla; tulosten on oltava syvästi yhtä suuret.
   - **Apps Script -yhteensopivuus:** vm-konteksti ei tarjoa `window`-, `document`-, `Intl`- eikä `process`-globaaleja; ydin ei saa käyttää niitä.
4. `clasp push` lähettää `generated/Core.js`:n muiden tiedostojen mukana; julkaisuportti tarkistaa, että Apps Scriptin raportoima hinnaston versio (`doGet?health`) vastaa frontendin versiota ennen tuotantojulkaisua ([DEPLOYMENT.md](DEPLOYMENT.md) §4).

## 10. Versiointi

- `CATALOG.version` muodossa `YYYY-MM-vN`. **Jokainen** hinnan, tunnisteen, rajan tai säännön muutos nostaa versiota.
- Selain lähettää versionsa pyynnössä; tila tallentaa sen ([STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) §5.3).
- Backend sisältää `CATALOGS = { current, previous? }`. Tuettu versio → hinta lasketaan sillä versiolla, jonka asiakas näki, ja Okkuvan viesti näyttää version (edellisen version kohdalla huomautus). Tuntematon versio → `CATALOG_VERSION`.
- Julkaisujärjestys hintamuutoksessa: (1) Apps Script, jossa uusi `current` ja vanha `previous`; (2) frontend; (3) seuraavana päivänä Apps Script ilman `previous`-versiota ([DEPLOYMENT.md](DEPLOYMENT.md) §4.3).
- Hinnaston muutoshistoria pidetään `src/domain/catalog/CHANGELOG.md`:ssä ja hintojen lähteenä on aina REQUIREMENTS.md:n uusi versio.

## 11. Testitapaukset

Kaikki summat euroina ilman alv:tä. "Kerta" = kertaluonteinen loppusumma, "Kk" = kuukausimaksut. Jokainen tapaus toteutetaan Vitest-testinä (`src/domain/pricing/price.test.ts`) ja ajetaan myös generoidulla Core.js:llä (§9).

### 11.1 UGC

| ID | Polku | Valinnat | Odotettu |
|---|---|---|---|
| P-U01 | okkuva | 1 video | Kerta 200 € |
| P-U02 | okkuva | 3 videota | Kerta 550 € |
| P-U03 | okkuva | 5 videota | Kerta 800 € |
| P-U04 | okkuva | **3 videota, Daniel 2, mainosoikeudet 1** (toimeksiannon esimerkki) | 550 + 100 + 100 = **Kerta 750 €** |
| P-U05 | okkuva | 5 videota, Daniel 5, oikeudet 5 | 800 + 250 + 500 = Kerta 1 550 € |
| P-U06 | okkuva | 1 video, Daniel 1, oikeudet 1 | 200 + 50 + 100 = Kerta 350 € |
| P-U07 | okkuva | 3 videota, Daniel 0, oikeudet 3 | 550 + 300 = Kerta 850 € |
| P-U08 | okkuva | 5 videota, Daniel 4 → videomäärä 3 | N-01: Daniel 3, ilmoitus `UGC_ADDONS_CLAMPED`; Kerta 550 + 150 = 700 € |
| P-U09 | okkuva | 3 videota, Daniel 2, oikeudet 1 → videomäärä 0 | N-02: lisät 0, ilmoitus; V-11 virhe `OKKUVA_SERVICE_REQUIRED`; Kerta 0 € |
| P-U10 | – | Videokohtainen hinta ja säästö | 1: 200,00 € / säästö 0 · 3: 183,33 € / 50 € · 5: 160,00 € / 200 € |
| P-U11 | okkuva | Daniel-askelpainike, kun Daniel = videomäärä | "+"-painike estetty (`aria-disabled`), ohje "enintään {n}" |

### 11.2 Kaupallinen yhteistyö

| ID | Polku | Valinnat | Odotettu |
|---|---|---|---|
| P-C01 | okkuva | Yrityshaastattelu | Kerta 250 €; ehdollinen 0–300 €/video, max 300 € |
| P-C02 | okkuva | Kohde-esittely + oikeudet | Kerta 350 €; max 300 € |
| P-C03 | okkuva | Molemmat + oikeudet molempiin | 250 + 250 + 100 + 100 = Kerta 700 €; max 600 € |
| P-C04 | okkuva | Molemmat, oikeudet vain haastatteluun | Kerta 600 €; max 600 € |
| P-C05 | okkuva | Haastattelu + oikeudet → haastattelu pois | N-03: oikeudet pois; V-11 virhe; Kerta 0 € |
| P-C06 | okkuva | Saman tyypin toinen video | Ei mahdollinen (yksi valintaruutu/tyyppi); ohjeteksti "Useampi video samaa tyyppiä? Kerro palaverissa." |

### 11.3 Okkuva yhdistelmät

| ID | Valinnat | Odotettu |
|---|---|---|
| P-O01 | 3 UGC + haastattelu + oikeudet | 550 + 250 + 100 = Kerta 900 €; max lisälaskutus 300 €; palaveri 30 min |
| P-O02 | 1 UGC + molemmat yhteistyöt ilman oikeuksia | 200 + 500 = Kerta 700 €; max 600 € |

### 11.4 Hades Design

| ID | Valinnat | Odotettu |
|---|---|---|
| P-H01 | Yksisivuiset | Kerta 800 €; Kk 0 €; huomautukset `HOSTING_SEPARATE`, `DOMAIN_CUSTOMER` |
| P-H02 | Monisivuiset | Kerta 1 000 €; merkintä Suosittu |
| P-H03 | Monisivuiset + ajanvaraus + verkkokauppa + 2 kieltä + analytiikka | 1 000 + 400 + 500 + 200 + 100 = Kerta 2 200 €; kortti 0 €/kk (oletus) → Kk 0 € |
| P-H04 | Yksisivuiset + 10 lisäkieltä | 800 + 1 000 = Kerta 1 800 € |
| P-H05 | Yksisivuiset + ajanvaraus | Kerta 1 200 € |
| P-H06 | Monisivuiset + verkkokauppa + 2 kieltä + ylläpito + verkkopankki (wireframe-esimerkki) | Kerta 1 700 €; Kk 70 + 0 + 25 = 95 € |
| P-H07 | Monisivuiset → yksisivuiset (poissulkeva) | Vain `site-one-page`-rivi; Kerta 800 € |
| P-H08 | Lisäpalvelu ilman tyyppiä (verkkokauppa) | Rivi 500 € näkyy; V-10 virhe `WEBSITE_TYPE_REQUIRED`; "Jatka" näyttää virheen |

### 11.5 Kuukausimaksut

| ID | Valinnat | Odotettu |
|---|---|---|
| P-M01 | Yksisivuiset + ylläpito | Kk 30 € (`care-site`) |
| P-M02 | Yksisivuiset + verkkokauppa + ylläpito | Kk 70 € (`care-shop`) + kortti 0 € = 70 € |
| P-M03 | Verkkokauppa + kortti + verkkopankki + ylläpito | Kk 70 + 0 + 25 = 95 € |
| P-M04 | Verkkokauppa + verkkopankki, ei ylläpitoa | Kk 25 €; `HOSTING_SEPARATE` |
| P-M05 | Ylläpito valittu → verkkokauppa päälle → pois | 30 → 70 → 30 €/kk; `CARE_TIER_CHANGED` kahdesti |
| P-M06 | Verkkokauppa + verkkopankki → verkkokauppa pois → takaisin | 25 → 0 → 25 €/kk (N-06) |
| P-M07 | Verkkokauppa, kortti pois, verkkopankki pois | Kk 0 € maksutavoista; huomautus `NO_PAYMENT_METHOD`; valinta kelvollinen |
| P-M08 | Ylläpito ilman verkkokauppaa, 30 €/kk-tason valinta verkkokaupan kanssa | Ei mahdollista: tasoa ei voi valita erikseen (R-H11) |

### 11.6 Kunnon boosti

| ID | Valinnat | Odotettu |
|---|---|---|
| P-B01 | **Monisivuiset + verkkokauppa + 3 UGC; ylläpito + verkkopankki** (toimeksiannon esimerkki) | Normaali **2 050 €**, alennus **−410 €**, Kerta **1 640 €**; Kk 70 + 25 = **95 €** |
| P-B02 | Yksisivuiset + 1 UGC | 1 000 − 200 = Kerta 800 € |
| P-B03 | Monisivuiset + haastattelu + oikeudet | 1 350 − 270 = Kerta 1 080 €; ehdollinen max 300 € (ei alennusta) |
| P-B04 | Yksisivuiset + ajanvaraus + verkkokauppa + analytiikka + 3 kieltä; 5 UGC + Daniel 5 + oikeudet 5; molemmat yhteistyöt + oikeudet; ylläpito + verkkopankki | Verkkosivut 2 100 + UGC 1 550 + yhteistyö 700 = 4 350; −870; Kerta **3 480 €**; Kk 95 €; max lisälaskutus 600 € |
| P-B05 | Monisivuiset + verkkokauppa + 2 kieltä + 3 UGC | 2 250 − 450 = Kerta 1 800 € |
| P-B06 | Monisivuiset + ylläpito + 1 UGC | 1 200 − 240 = Kerta 960 €; Kk **30 €** (ei 24 €: kuukausimaksuun ei alennusta) |
| P-B07 | Vain verkkosivut (monisivuiset) | Ei alennusta; Kerta 1 000 €; `BUNDLE_OKKUVA_REQUIRED`; lähetys estetty |
| P-B08 | Vain 3 UGC | Ei alennusta; Kerta 550 €; `BUNDLE_WEBSITE_REQUIRED`; lähetys estetty |
| P-B09 | Verkkokauppa ilman tyyppiä + 3 UGC | `BUNDLE_WEBSITE_REQUIRED`; ei alennusta; Kerta 1 050 € |
| P-B10 | P-B01, josta poistetaan UGC | Alennus 410 → 0; Kerta 1 640 → **1 500 €**; ehtorivi "○ Okkuvan palvelu puuttuu"; ilmoitus ja siirtymätarjous (OP-17) |
| P-B11 | P-B10 → "Jatka pelkillä verkkosivuilla" | Polku hades; Kerta 1 500 €, Kk 95 €; kelvollinen; palaveri 60 min |
| P-B12 | P-B10 → UGC 3 takaisin | Kerta 1 640 € (alennus palautuu), ilmoitus "Kunnon boosti -alennus on taas voimassa" |
| P-B13 | Alennusinvariantti | Kaikille kelvollisille boost-valinnoille: `discount = roundHalfUp(subtotal × 0,2)`, `monthly` sama kuin ilman bundlea |

### 11.7 Virheelliset syötteet (backend hylkää, frontend-koodekki pudottaa)

| ID | Syöte | Odotettu backend | Odotettu frontend (URL/tallennus) |
|---|---|---|---|
| P-V01 | hades, `type: null` | `WEBSITE_TYPE_REQUIRED` | vaihe 3, virhe "Jatka"-painalluksella |
| P-V02 | okkuva, ei mitään | `OKKUVA_SERVICE_REQUIRED` | sama |
| P-V03 | `ugc.videos: 2` | `INVALID_VALUE` | arvo pudotetaan, ilmoitus "Osa linkin valinnoista ei ollut voimassa" |
| P-V04 | `videos: 3, danielCount: 4` | `UGC_ADDON_EXCEEDS_VIDEOS` | normalisoidaan 3:een + ilmoitus |
| P-V05 | `extraLanguages: 11` | `INVALID_VALUE` | rajataan 10:een + ilmoitus |
| P-V06 | `extraLanguages: 1.5`, `-1`, `"2"` | `INVALID_VALUE` | pudotetaan (0) |
| P-V07 | tuntematon avain `website.discount` | `SELECTION_SHAPE` | ohitetaan |
| P-V08 | `interview: { selected: false, rights: true }` | `RIGHTS_WITHOUT_VIDEO` | normalisoidaan |
| P-V09 | okkuva-polku, `website.type: 'multi-page'` | `SELECTION_NOT_PROJECTED` | (ei mahdollinen: lähetys projisoi aina) |
| P-V10 | hades, `shop: false`, `payments.bank: true` | `SELECTION_NOT_PROJECTED` | (ei mahdollinen) |
| P-V11 | `path: 'bundle'` | `INVALID_PATH` | tuntematon reitti → 404 |

### 11.8 Polunvaihto ja lepäävät valinnat (TP-09)

| ID | Kulku | Odotettu |
|---|---|---|
| P-S01 | okkuva (3 UGC) → hades-polku | UGC lepää: ei riviä, ei summaa; hades-hinta vain verkkosivuista |
| P-S02 | hades: monisivuiset + verkkokauppa + 2 kieltä (1 700 €), lepäävä 3 UGC | Ristiinmyyntikortti: "Kunnon boostina säästäisit 450 €" (= 20 % × 2 250) |
| P-S03 | P-S02 → "Siirry Kunnon boostiin" | boost: 2 250 − 450 = Kerta 1 800 €; ilmoitus listaa aktivoituneet valinnat ("3 UGC-videota") |
| P-S04 | boost (P-B01) → okkuva-polku | Kerta 550 €; verkkosivuvalinnat lepäävät; kuukausimaksut 0 € |
| P-S05 | Lepäävät valinnat lähetyksessä | Payload sisältää vain projisoidun valinnan (V-08) |

### 11.9 Raha, pyöristys ja muotoilu

| ID | Syöte | Odotettu |
|---|---|---|
| P-F01 | `formatEuros(164000)` | `"1 640 €"` (U+00A0 molemmissa väleissä) |
| P-F02 | `formatEuros(18333)` | `"183,33 €"` |
| P-F03 | `formatEuros(0)` | `"0 €"` |
| P-F04 | `formatEuros(100000000)` | `"1 000 000 €"` |
| P-F05 | `roundHalfUp(12347 × 2000 / 10000)` | 2 469 (2 469,4) |
| P-F06 | `roundHalfUp(12348 × 2000 / 10000)` | 2 470 (2 469,6) |
| P-F07 | `roundHalfUp(1 × 5000 / 10000)` | 1 (puolikas ylöspäin) |
| P-F08 | Kaikki summat | Kokonaislukuja; `Number.isSafeInteger` |

### 11.10 Ehdollinen lisälaskutus

| ID | Näyttökerrat | Odotettu `feeCents` |
|---|---|---|
| P-T01 | 0 / 19 999 | 0 / 0 |
| P-T02 | 20 000 / 49 999 | 10 000 / 10 000 |
| P-T03 | 50 000 / 69 999 | 20 000 / 20 000 |
| P-T04 | 70 000 / 1 000 000 | 30 000 / 30 000 |
| P-T05 | −1, 1,5, tyhjä, `NaN` | validointivirhe, ei tulosta |
| P-T06 | Laskurin käyttö | Valintatila, `price()`-tulos ja tallennettu tila identtiset ennen ja jälkeen (snapshot) |

### 11.11 Backend ja synkronointi

| ID | Tapaus | Odotettu |
|---|---|---|
| P-X01 | Kaikki yllä olevat + 5 000 arvottua valintaa generoidulla Core.js:llä | Syvästi sama tulos kuin TS-moottorilla |
| P-X02 | Selaimen `client.oneTimeCents` ≠ palvelimen | `{ ok:false, code:'PRICE_CHANGED', breakdown }`; ei sähköposteja |
| P-X03 | `catalogVersion` = edellinen tuettu | Hinnoittelu edellisellä versiolla; Okkuvan viestissä huomautus |
| P-X04 | `catalogVersion` tuntematon | `CATALOG_VERSION`; ei sähköposteja |
| P-X05 | Repossa oleva Core.js vs. tuore build | Identtinen (CI-portti) |

### 11.12 Invariantit (generoidut testit)

Kaikille kelvollisille valinnoille ja poluille: `oneTimeTotal ≥ 0`; `discount ≤ subtotal`; `discount > 0 ⇔ path = boost ∧ eligible`; kuukausisumma ei riipu polusta `hades`/`boost`; `price` on deterministinen; `project` ja `normalize` ovat idempotentteja (`f(f(x)) = f(x)`); lepäävät osat eivät muuta hintaa.
