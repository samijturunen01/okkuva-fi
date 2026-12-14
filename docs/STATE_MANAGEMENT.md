# Tilanhallinta ja reititys

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Päätökset: TP-07 (tila ja säilytys), TP-08 (URL:t), TP-09 (lepäävät valinnat), TP-27 (ryhmäpoisto + kumoa), TP-30 (vaihesuojat), TP-31 (kuitti).
> Hinnoittelun säännöt ja valintojen validointi: [PRICING_ENGINE.md](PRICING_ENGINE.md) §4. Käyttäjäpolut: [UX_FLOW.md](UX_FLOW.md).

## 1. Tilan kerrokset

| Kerros | Sisältö | Omistaja | Säilyy päivityksen yli | Henkilötietoja |
|---|---|---|---|---|
| **Valintatila** | palveluvalinnat kaikille poluille, hinnaston versio | `ConfiguratorProvider` (reducer) | kyllä: sessionStorage + URL (aktiiviset osat) | ei |
| **Navigaatiotila** | polku (`okkuva`/`hades`/`boost`) ja vaihe (1–4) | URL-polku (reittirekisteri) | kyllä (URL) | ei |
| **Palaveriaika** | `{ date, time }` | `ConfiguratorProvider` | kyllä: sessionStorage | ei |
| **Yhteystietoluonnos** | yritys, nimi, sähköposti, puhelin, sivusto, viesti | `BookingDraftProvider` (React state) | **ei** – vain muistissa; säilyy vaiheiden 3 ↔ 4 välillä | **kyllä** |
| **Kuitti** | pyyntötunniste, polku, pyydetty aika, kesto, vahvistuksen tila | `SuccessReceipt` | kyllä: sessionStorage | ei |
| **Alkuperämetatieto** (analytiikan taso 0) | aloitussivu, viittaavan sivuston verkkotunnus, siivotut UTM-arvot, polunvaihdot | `OriginTracker` | kyllä: sessionStorage | ei |
| **Käyttöliittymätila** | avatut paneelit, bottom sheet, esimerkkilaskurin arvo, ilmoitukset | komponentit | ei | ei |

`ConfiguratorProvider` ja `BookingDraftProvider` sijaitsevat reitittimen yläpuolella, joten tila säilyy kaikissa sovelluksen sisäisissä siirtymissä.

## 2. Tilan rakenne

```ts
interface ConfiguratorState {
  schema: 1                          // tallennusrakenteen versio
  catalogVersion: string             // esim. '2026-12-v1' (PRICING_ENGINE §10)
  selection: Selection               // PRICING_ENGINE §3 – yksi objekti kaikille poluille
  slot: { date: string; time: string } | null   // 'YYYY-MM-DD', 'HH:00' (Europe/Helsinki)
  undo: { snapshot: Selection; label: string; expiresAt: number } | null
  restored: boolean                  // false prerenderissä ja ennen palautusta
}

const DEFAULT_SELECTION: Selection = {
  website: { type: null, booking: false, shop: false, extraLanguages: 0, analytics: false },
  payments: { card: true, bank: false },          // kortti oletuksena (OP-14), 0 €/kk
  care: false,                                     // ylläpito aina valinnainen (OP-15)
  ugc: { videos: 0, danielCount: 0, adRightsCount: 0 },
  collab: { interview: { selected: false, rights: false }, destination: { selected: false, rights: false } },
}
```

Polku ja vaihe eivät ole reducerissa: ne johdetaan URL-polusta (yksi totuuden lähde, selaimen historia toimii natiivisti).

## 3. Toiminnot ja reducer

Reducer on puhdas funktio `(state, action) → { state, notices }` (`src/state/reducer.ts`). Jokaisen toiminnon jälkeen ajetaan `normalize()` ([PRICING_ENGINE.md](PRICING_ENGINE.md) §4.1); ilmoitukset välitetään `aria-live="polite"`-alueelle ja näkyvään ilmoitukseen valinnan vieressä.

| Toiminto | Parametrit | Vaikutus |
|---|---|---|
| `selectWebsiteType` | `'one-page' \| 'multi-page'` | poissulkeva valinta |
| `removeWebsiteServices` | – | (bundle) tyhjentää verkkosivuryhmän: tyyppi, lisäpalvelut, maksutavat oletukseen, ylläpito pois; tallentaa `undo`-tilannekuvan (10 s) |
| `toggleAddon` | `'booking' \| 'shop' \| 'analytics'`, `boolean` | `shop` muuttaa ylläpidon tasoa → `CARE_TIER_CHANGED` |
| `setExtraLanguages` | `0…10` | – |
| `togglePayment` | `'card' \| 'bank'`, `boolean` | vaikuttaa vain, kun verkkokauppa on valittu |
| `setCare` | `boolean` | – |
| `setUgcVideos` | `0 \| 1 \| 3 \| 5` | N-01/N-02 |
| `setUgcDaniel` · `setUgcAdRights` | `0…videos` | – |
| `toggleCollab` | `'interview' \| 'destination'`, `boolean` | N-03 |
| `toggleCollabRights` | tyyppi, `boolean` | sallittu vain, kun video valittu |
| `undo` | – | palauttaa tilannekuvan, jos voimassa |
| `clearSelections` | – | "Tyhjennä valinnat" (vahvistus kumoa-ilmoituksella) |
| `setSlot` | `{date,time} \| null` | validoidaan `validateSlot`illa ennen tallennusta |
| `restore` | tallennettu tila | hydraation jälkeen (§7) |
| `completeSubmission` | kuitti | tyhjentää valinnat ja ajan, tallentaa kuitin (TP-31) |

**Hinta ja validointi ovat johdettuja**, eivät tilaa: `useMemo(() => price(selection, path, CATALOG))` ja `validate(...)`. Tämä estää hinnan ja valintojen ristiriidan.

## 4. Polku, projektio ja lepäävät valinnat (TP-09)

- Aktiivinen polku = URL:n ensimmäinen segmentti (`/digimarkkinointi` → `okkuva`, `/verkkosivut` → `hades`, `/kunnon-boosti` → `boost`).
- `project(selection, path)` määrää, mitkä osat hinnoitellaan, näytetään yhteenvedossa ja lähetetään. Muut osat **lepäävät**: ne säilyvät sessionStoragessa, mutta niitä ei hinnoitella, näytetä hintana eikä lähetetä.
- Lepäävät osat näkyvät vain ristiinmyyntikortissa ("Sinulla on valittuna myös: 3 UGC-videota") laskettuna säästönä.

### 4.1 Polunvaihto

Polunvaihto on aina **käyttäjän nimenomainen toiminto** (painike), toteutetaan `navigate(push)`-siirtymänä ja välittää navigaatiotilana listan aktivoituvista ja lepäämään jäävistä valinnoista:

```ts
function pathSwitchDiff(sel: Selection, from: PathId, to: PathId) {
  return { activated: describe(project(sel, to)) minus describe(project(sel, from)),
           parked:    describe(project(sel, from)) minus describe(project(sel, to)) }
}
```

Kohdesivu näyttää ilmoituksen (ja ruudunlukija kuulee sen): "Siirryit Kunnon boostiin. Valintasi säilyivät. Palautettiin: 3 UGC-videota. Valitse vielä verkkosivut, niin saat 20 % alennuksen."

```mermaid
stateDiagram-v2
  direction LR
  okkuva: Okkuva-konfiguraattori
  hades: Hades-konfiguraattori
  boost: Kunnon boosti -konfiguraattori
  okkuva --> boost: "Lisää verkkosivut" (ristiinmyynti)
  hades --> boost: "Lisää videot" (ristiinmyynti)
  boost --> hades: "Jatka pelkillä verkkosivuilla"\n(vain kun Okkuva-palvelut puuttuvat)
  boost --> okkuva: "Jatka pelkällä digimarkkinoinnilla"\n(vain kun verkkosivut puuttuvat)
  boost --> boost: palvelun poisto → ilmoitus,\nalennus pois, ei automaattista siirtoa
```

### 4.2 Bundle-ehtojen rikkoutuminen (OP-17)

1. Käyttäjä poistaa viimeisen Okkuvan palvelun tai käyttää "Poista verkkosivupalvelut".
2. `validate()` → `bundle.eligible = false` → hinta lasketaan heti ilman alennusta.
3. Bundle-ehtorivi muuttuu varoitukseksi, ja sen alle tulee kaksi toimintoa: "Lisää Okkuvan palvelu" (vierittää ja siirtää fokuksen Okkuva-osioon) / "Jatka pelkillä verkkosivuilla" (polunvaihto). Symmetrisesti verkkosivujen puuttuessa.
4. Ryhmäpoistossa näkyy lisäksi "Kumoa" 10 sekunnin ajan (TP-27).
5. "Jatka yhteenvetoon" näyttää virheyhteenvedon eikä siirry; vaihe 4 ei hyväksy virheellistä bundlea (vaihesuoja §6.2), eikä backend (V-12/V-13).

## 5. Säilytys

### 5.1 sessionStorage

| Avain | Sisältö | Elinikä |
|---|---|---|
| `okh:config:v1` | `{ schema, catalogVersion, selection, slot, savedAt }` | välilehden istunto |
| `okh:receipt:v1` | `{ requestId, path, slot, durationMin, confirmation, createdAt }` | välilehden istunto |
| `okh:origin:v1` | `{ landingPath, referrerHost, utm: {source, medium, campaign}, pathSwitches: number }` | välilehden istunto |

- Kirjoitus jokaisen valintamuutoksen jälkeen (debounce 150 ms); virheet (yksityinen tila, kiintiö) ohitetaan hiljaa – sivusto toimii, mutta valinnat eivät säily päivityksen yli.
- **Ei henkilötietoja, ei localStoragea, ei evästeitä.** Ainoa mahdollinen localStorage-avain on analytiikan suostumusvalinta `okh:consent:v1`, ja vain jos tason 1 analytiikka otetaan käyttöön (TP-21).
- UTM-arvot siivotaan: vain `[a-z0-9_-]`, enintään 50 merkkiä; viittaava sivu tallennetaan vain verkkotunnuksena (ei polkua tai kyselyä).

### 5.2 URL-peili (jaettavat linkit)

Konfiguraattori- ja yhteenvetoreiteillä URL:n kysely kuvastaa **aktiivisen polun valinnat** (ei lepääviä, ei aikaa, ei yhteystietoja). Päivitys `history.replaceState`illa (ei historiamerkintää jokaisesta klikkauksesta). Oletusarvot jätetään pois, joten tyhjä valinta = puhdas URL.

| Parametri | Arvot | Vastaa |
|---|---|---|
| `v` | `1` | koodekin versio (pakollinen, jos muita parametreja) |
| `sivut` | `yksi` · `moni` | `website.type` |
| `ajanvaraus` · `kauppa` · `analytiikka` | `1` | lisäpalvelut |
| `kielet` | `1`–`10` | `extraLanguages` |
| `maksut` | `kortti` · `pankki` · `kortti,pankki` · `ei` | maksutavat (vain `kauppa=1` kanssa; puuttuessa oletus kortti) |
| `yllapito` | `1` | `care` |
| `ugc` | `1` · `3` · `5` | videomäärä |
| `daniel` · `mainosoikeudet` | `1`–`5` | UGC-lisäpalveluiden määrät |
| `haastattelu` · `kohde` | `1` · `oikeudet` | yhteistyövideo (+ oikeudet) |
| `avaa` | `sivut` · `lisat` · `yllapito` · `ugc` · `yhteistyo` | vain vieritys/fokus kohdeosioon; ei valintaa |

Esimerkki: `/kunnon-boosti/valitse?v=1&sivut=moni&kauppa=1&maksut=kortti,pankki&yllapito=1&ugc=3` (= P-B01).

Vaiheen 2 painikkeet ("Valitse UGC-videot") käyttävät vain `avaa`-parametria – **maksullista palvelua ei valita linkillä asiakkaan puolesta** (R-G13).

### 5.3 Versiointi ja migraatio

- `schema` muuttuu, kun tallennusrakenne muuttuu; `decodeStored()` sisältää migraatiot vanhemmista skeemoista. Tuntematon skeema → hylätään, ilmoitus "Aiempia valintoja ei voitu palauttaa".
- `catalogVersion` eri kuin nykyinen → valinnat palautetaan, normalisoidaan ja validoidaan nykyistä hinnastoa vasten; jos jokin tunniste ei ole enää olemassa tai arvo ei kelpaa, se pudotetaan ja näytetään "Hinnasto on päivittynyt – tarkista valintasi". Hintoja ei koskaan lueta tallennuksesta.
- URL-koodekin `v` erillään tallennusskeemasta (jaetut linkit voivat elää pitkään).

### 5.4 Palautusjärjestys (konfiguraattori- ja yhteenvetoreitit)

1. Jos URL:ssa on `v=1` + valintaparametreja → dekoodaa, pudota virheelliset (ilmoitus), normalisoi → **aktiiviset osat** URL:sta.
2. Lepäävät osat ja palaveriaika sessionStoragesta (jos ovat).
3. Jos URL:ssa ei ole valintaparametreja → kaikki sessionStoragesta.
4. Muuten oletukset.
5. Palaveriaika validoidaan uudelleen (`validateSlot` tämän päivän mukaan); vanhentunut aika poistetaan ilmoituksella "Aiemmin valitsemasi aika ei ole enää valittavissa".

### 5.5 Tyhjennys

Onnistuneen lähetyksen jälkeen valinnat ja aika tyhjennetään, kuitti tallennetaan (TP-31). "Tyhjennä valinnat" -toiminto konfiguraattorissa. Välilehden sulkeminen poistaa kaiken (sessionStorage).

## 6. Reititys

### 6.1 Reittirekisteri

`src/routes.ts` laajentaa Starterin `RouteDef`-tyyppiä (S4):

```ts
interface AppRouteDef extends RouteDef {
  theme: 'duo' | 'okkuva' | 'hades'
  pathId?: PathId                     // ostopolun polku
  step?: 1 | 2 | 3 | 4
  guard?: 'validSelection' | 'receipt'
  analyticsName: string               // tapahtumien sivunimi ilman parametreja
}
```

Rekisteri tuottaa reitittimen, prerenderöinnin, head-tiedot, sitemapin, etenemispalkin linkit ja testien reittilistan. Navigaatiopakko (Starterin "Etusivu ensin") poistetaan (ei header-navigaatiota).

### 6.2 Vaihesuojat

| Reitti | Ehto | Jos ei täyty |
|---|---|---|
| `/{polku}/yhteenveto` | `validate(project(sel, polku), polku).valid` | `navigate(replace)` → `/{polku}/valitse?…` + virheyhteenveto (fokus siihen) |
| `/{polku}/yhteenveto` | kuitti olemassa ja valinnat tyhjät (paluu lähetyksen jälkeen) | näytetään "Palaveripyyntösi on jo lähetetty (OKH-…)" + "Näytä kuittaus" / "Aloita uusi valinta" (ei automaattista ohjausta, ei silmukkaa) |
| `/kiitos` | kuitti olemassa | `navigate(replace)` → `/` |
| tuntematon polku | – | 404 (prerenderöity `404.html`) |

Suojat ajetaan **palautuksen jälkeen** (§7), koska valinnat tulevat sessionStoragesta vasta hydraation jälkeen.

### 6.3 Historia, päivitys ja suorat linkit

| Tilanne | Käyttäytyminen |
|---|---|
| Takaisin vaiheesta 3 | vaiheen 2 palvelusivu; valinnat säilyvät |
| Takaisin vaiheesta 4 | vaihe 3; valinnat, aika ja yhteystiedot (muistissa) säilyvät |
| Eteenpäin | vaihe palautuu; suoja tarkistaa kelpoisuuden uudelleen |
| Sivun päivitys vaiheessa 3 | valinnat palautuvat (URL + sessionStorage) |
| Sivun päivitys vaiheessa 4 | valinnat ja aika palautuvat; **yhteystietokentät tyhjenevät** (ei tallennusta, R-X3) |
| Suora linkki palvelusivulle | prerenderöity sivu, HTTP 200 |
| Jaettu konfiguraatiolinkki | valinnat dekoodataan; virheelliset pudotetaan ilmoituksella |
| Suora linkki vaiheeseen 4 ilman valintoja | ohjaus vaiheeseen 3 + virheyhteenveto |
| Polunvaihto (ristiinmyynti / bundle-ehdot) | `push`; selaimen takaisin palaa edelliseen polkuun saman valintaobjektin projektiona |
| Takaisin onnistumissivulta | vaihe 4: "Pyyntö on jo lähetetty" -tila (§6.2) |
| Vaiheen 4 lähetys kesken ja käyttäjä painaa takaisin | lähetys jatkuu taustalla; tulos käsitellään idempotenssiavaimella ([EMAIL_BACKEND.md](EMAIL_BACKEND.md) §5) – jos onnistuu, kuitti tallentuu ja vaiheessa 4 näkyy "jo lähetetty" |

### 6.4 Siirtymät, fokus ja vieritys

- Uusi sivu (`push`): vieritys ylös, fokus H1:een, Starterin `RouteAnnouncer` ilmoittaa sivun nimen ("Vaihe 3/4: Kokoa paketti – Kunnon boosti").
- Takaisin/eteenpäin (`pop`): vierityskohta palautetaan (Starterin `scroll-plan`).
- `avaa`-parametri: vieritys kohdeosioon ja fokus osion otsikkoon.
- Teema vaihdetaan `document.documentElement.dataset.theme`-arvolla View Transitionin sisällä ([DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) §8).

## 7. Hydraatio ja palautus

1. Prerender renderöi oletustilan (`restored: false`); konfiguraattorin juuressa `aria-busy="true"`, hinta-alueilla luuranko, lisäpalveluiden ohjaimet `disabled` ennen hydraatiota.
2. `hydrateRoot` → `useEffect` → `restore()` (§5.4) → `restored: true`.
3. Vaihesuojat ja `avaa`-vieritys ajetaan vasta tämän jälkeen.
4. Lukeminen ennen hydraatiota (esim. `useSyncExternalStore`-oikotie) hylättiin, koska se aiheuttaisi hydraatio-epäsuhdan (Phase 1 S3 -riski).

## 8. Muut huomiot

- **Useampi välilehti:** jokaisella välilehdellä on oma sessionStorage (selaimen "kopioi välilehti" kopioi sen – hyväksyttävää).
- **Selaintuki:** sessionStorage puuttuu/estetty → tila toimii muistissa; URL-peili toimii edelleen.
- **Kello:** "tänään" luetaan Helsingin ajassa vain palaveriajan validointiin; selaimen väärä kello voi näyttää väärän ikkunan, jolloin backend hylkää ajan (`SLOT_INVALID`) ja käyttöliittymä pyytää valitsemaan uudelleen ([BOOKING_REQUEST.md](BOOKING_REQUEST.md) §5).

## 9. Testit (tiivistelmä, tarkemmin [TESTING.md](TESTING.md))

- Reducer: jokainen toiminto, normalisointi-ilmoitukset, undo-vanhentuminen, `completeSubmission`.
- Koodekki: edestakainen muunnos kaikille kelvollisille valinnoille (generoitu), virheellisten arvojen pudotus, oletusten pois jättäminen, tuntemattomien parametrien ohitus.
- Palautusjärjestys: URL vs. sessionStorage -yhdistelmät, vanha skeema, vanha hinnasto, vanhentunut aika.
- Projektio: lepäävät osat eivät näy hinnassa, URL:ssa eivätkä payloadissa.
- Vaihesuojat ja historia (Playwright): takaisin/eteenpäin, päivitys vaiheissa 3 ja 4, suora linkki vaiheeseen 4, paluu onnistumissivulta.
- Tallennus (Playwright): vain sallitut sessionStorage-avaimet; ei `@`-merkkiä, puhelinnumeromuotoa tai lomakekenttien arvoja missään selaintallennuksessa; ei evästeitä.
