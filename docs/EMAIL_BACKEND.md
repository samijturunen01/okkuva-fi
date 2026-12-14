# Backend ja sähköpostit (Google Apps Script)

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Omistajan linjaukset: OP-09, OP-10. Päätökset: TP-05, TP-18, TP-19, TP-20, TP-22, TP-26, TP-34.
> Pohja: Starterin `apps-script/Code.js` (S12) – runko, Turnstile-varmistus, honeypot, nopeusrajoitus ja testiharness siirretään ja laajennetaan.

## 1. Yleiskuva

| Asia | Ratkaisu |
|---|---|
| Ajoympäristö | Google Apps Script -web-sovellus (V8), `executeAs: USER_DEPLOYING`, `access: ANYONE_ANONYMOUS`, aikavyöhyke Europe/Helsinki |
| Tili | **Okkuvan nykyinen Gmail-tili** (lähettäjä ja vastaanottaja okkuvalle@gmail.com); ei Workspacea |
| Oikeudet (OAuth-scopet) | `script.send_mail`, `script.external_request` (Turnstile siteverify) – ei Gmailin luku-, Drive- eikä Sheets-oikeuksia |
| Tallennus | **Ei mitään pysyvää.** CacheService vain nopeusrajoitukseen ja idempotenssiin (hashatut avaimet, enintään 6 h) |
| Viestit / pyyntö | 2: ilmoitus Okkuvalle + vastaanottovahvistus asiakkaalle. Ei kopiota Hades Designille (Daniel välittää) |
| Integraatiot | Ei Sheets-, Teams-, Outlook- eikä kalenteri-integraatiota |
| Pyyntötyypit | `booking` (palaveripyyntö), `contact` (muu yhteydenotto, TP-22) |

## 2. Projektin tiedostot

| Tiedosto | Sisältö |
|---|---|
| `appsscript.json` | runtime V8, timeZone Europe/Helsinki, scopet, webapp-asetukset |
| `Code.js` | `doPost` (reititys `kind`-kentän mukaan, putki §3), `doGet` (terveystarkistus) |
| `Config.js` | ei-salaiset asetukset: rajat, aiheet, lähettäjän nimi, viestien otsikot |
| `RateLimit.js` | nopeusrajoitus ja idempotenssi (CacheService + LockService) |
| `Templates.js` | sähköpostipohjat (HTML + teksti), escape-apurit |
| `generated/Core.js` | **generoitu** domain-ydin `OkkuvaCore` (hinnasto, validointi, hinnoittelu, palaveriaika, muotoilu) – [PRICING_ENGINE.md](PRICING_ENGINE.md) §9 |
| `*.test.ts` | Vitest + `node:vm`-hiekkalaatikko, Google-palveluiden valeolioilla (Starterin malli) |

## 3. Käsittelyputki (`kind: "booking"`)

| # | Vaihe | Epäonnistuessa | Huom. |
|---|---|---|---|
| 1 | Jäsennä runko (`text/plain` JSON), koko ≤ 20 kt, `schema = 1` | `BAD_REQUEST` | – |
| 2 | Honeypot tyhjä; täyttöaika ≥ 3 s (`meta.elapsedMs`) | `SPAM_SUSPECTED` | Starter S12 |
| 3 | **Turnstile** `siteverify`: `success`, `action = 'booking'`, `hostname` sallittujen listalla | `TURNSTILE_FAILED` | token kerran |
| 4 | **Idempotenssi:** `sub:<submissionId>` CacheServicesta (lukon sisällä) | aiempi tulos palautetaan sellaisenaan / `IN_PROGRESS` | §5 |
| 5 | **Nopeusrajoitus** (sähköpostikohtainen + globaali) | `RATE_LIMITED` (+ `retryAfterSec`) | §7.2 |
| 6 | **Yhteystiedot**: `OkkuvaCore.validateContact` (TP-32) | `VALIDATION` (+ kenttäkohtaiset koodit) | – |
| 7 | **Palveluvalinnat**: muoto, projektio, säännöt V-01…V-13 | `SELECTION_INVALID` (+ koodit) | ei normalisointia |
| 8 | **Palaveriaika**: `validateSlot(slot, helsinkiToday(), path)` | `SLOT_INVALID` (+ `reason`) | [BOOKING_REQUEST.md](BOOKING_REQUEST.md) §5 |
| 9 | **Hinnan uudelleenlaskenta** `price()` asiakkaan näkemällä tuetulla hinnastoversiolla; vertailu `client.oneTimeCents`/`monthlyCents` | `CATALOG_VERSION` / `PRICE_CHANGED` (+ palvelimen erittely) | TP-20 |
| 10 | **Kiintiö**: `MailApp.getRemainingDailyQuota() ≥ 2` | `QUOTA_EXCEEDED` | ennen kumpaakaan viestiä |
| 11 | **Pyyntötunniste** `OKH-YYMMDD-XXXXX` | – | TP-34 |
| 12 | **Ilmoitus Okkuvalle** (`replyTo` = asiakas) | `MAIL_FAILED` (merkintä poistetaan → uusinta mahdollinen) | liiketoimintakriittinen, ensin |
| 13 | **Vastaanottovahvistus asiakkaalle** (`replyTo` = okkuvalle@gmail.com) | jatketaan, `confirmation: "failed"` | §6.3 |
| 14 | Idempotenssitulos talteen (6 h), vastaus | – | – |

`kind: "contact"` käyttää samaa putkea ilman vaiheita 7–9; validoidaan aihe (`custom-video` · `series-sponsorship` · `other`), nimi, sähköposti, valinnainen yritys ja puhelin sekä pakollinen viesti (10–2 000 merkkiä). Turnstile-action `contact`.

## 4. Pyyntö- ja vastaussopimus

### 4.1 Pyyntö (selain → Apps Script)

`POST <FORM_ENDPOINT>` · `Content-Type: text/plain;charset=utf-8` (ei CORS-esitarkistusta, Starter S9) · runko JSON:

```json
{
  "kind": "booking",
  "schema": 1,
  "submissionId": "3f1c2a4e-8f0b-4c8e-9d7a-2b6f0e1c9a55",
  "catalogVersion": "2026-12-v1",
  "path": "boost",
  "selection": {
    "website": { "type": "multi-page", "booking": false, "shop": true, "extraLanguages": 0, "analytics": false },
    "payments": { "card": true, "bank": true },
    "care": true,
    "ugc": { "videos": 3, "danielCount": 0, "adRightsCount": 0 },
    "collab": { "interview": { "selected": false, "rights": false }, "destination": { "selected": false, "rights": false } }
  },
  "slot": { "date": "2026-12-16", "time": "10:00" },
  "contact": { "company": "Esimerkki Oy", "name": "Maija Meikäläinen", "email": "maija@example.fi", "phone": "040 123 4567", "website": "https://example.fi", "message": "" },
  "client": { "oneTimeCents": 164000, "monthlyCents": 9500 },
  "meta": { "elapsedMs": 84000, "landingPath": "/digimarkkinointi", "referrerHost": "instagram.com", "utm": { "source": "instagram" }, "pathSwitches": 1 },
  "hp": "",
  "turnstileToken": "…"
}
```

Arvot ovat esimerkkejä (P-B01). `client`-summat ovat vain poikkeaman havaitsemiseen; niitä ei koskaan käytetä viesteissä.

### 4.2 Vastaus (Apps Script → selain)

`ContentService` JSON (HTTP 200 kaikissa tapauksissa; selain lukee `ok`-kentän – Starterin sääntö "vain `{ok:true}` on onnistuminen").

| Vastaus | Merkitys | Käyttöliittymä (suomeksi) |
|---|---|---|
| `{ ok:true, requestId, confirmation:"sent" }` | valmis | onnistumisnäkymä |
| `{ ok:true, requestId, confirmation:"failed" }` | Okkuva sai pyynnön, vahvistus epäonnistui | onnistumisnäkymä + huomautus "Vahvistusviestin lähetys epäonnistui. Pyyntösi on silti vastaanotettu – Daniel on yhteydessä." |
| `BAD_REQUEST`, `SELECTION_INVALID`, `SERVER_ERROR` | odottamaton virhe | "Lähetys epäonnistui. Yritä uudelleen hetken kuluttua tai lähetä sähköpostia osoitteeseen okkuvalle@gmail.com." |
| `SPAM_SUSPECTED`, `TURNSTILE_FAILED` | roskapostisuoja | "Emme voineet varmistaa lähetystä. Päivitä sivu ja yritä uudelleen." (valinnat säilyvät) |
| `RATE_LIMITED` | liian monta lähetystä | "Olet lähettänyt useita pyyntöjä lyhyessä ajassa. Yritä uudelleen {n} minuutin kuluttua." |
| `VALIDATION` | kenttävirheet | kenttäkohtaiset virheet + virheyhteenveto |
| `SLOT_INVALID` | aika ei kelpaa | "Valitsemasi aika ei ole enää valittavissa. Valitse uusi aika." |
| `PRICE_CHANGED` | hinta poikkesi | uusi erittely näkyviin: "Hinta päivittyi. Tarkista yhteenveto ja lähetä uudelleen." |
| `CATALOG_VERSION` | hinnasto vaihtui | sivu ladataan uudelleen, valinnat palautetaan, ilmoitus |
| `QUOTA_EXCEEDED` | päivän lähetysraja täynnä | "Pyyntöjä ei juuri nyt voida vastaanottaa. Lähetä sähköpostia osoitteeseen okkuvalle@gmail.com – valintasi on listattu alle kopioitavaksi." (näytetään valintojen tekstiyhteenveto ilman yhteystietoja) |
| `IN_PROGRESS` | sama lähetys käsittelyssä | automaattinen uusinta 3 s välein, enintään 3 kertaa |
| verkkovirhe / aikakatkaisu | tila epävarma | §6 |

## 5. Kaksoislähetysten esto

1. Selain luo `submissionId`:n (`crypto.randomUUID()`) **kun käyttäjä painaa lähetä ensimmäisen kerran** ja käyttää samaa tunnistetta kaikissa saman sisällön uusinnoissa. Kun käyttäjä muuttaa valintoja, aikaa tai yhteystietoja, tunniste luodaan uudelleen.
2. Painike muuttuu tilaan "Lähetetään…" (`aria-busy`, ei toista painallusta); lomake on vain luku -tilassa (ei `disabled`, jotta sisältö on luettavissa).
3. Backend: `LockService.getScriptLock().tryLock(10 000)` → lue `sub:<id>`:
   - lopullinen tulos olemassa → palauta se (ei uusia viestejä),
   - `processing` → `IN_PROGRESS`,
   - puuttuu → kirjoita `processing` (TTL 300 s), vapauta lukko, jatka putkea.
4. Onnistumisen jälkeen `sub:<id>` = tulos (TTL 21 600 s = CacheServicen enimmäisaika). Virheessä ennen vaihetta 12 merkintä poistetaan.
5. Lisäsuoja: sähköpostikohtainen 120 s:n jäähy (§7.2) estää myös uudella tunnisteella tehdyt pikaiset toistot.

## 6. Aikakatkaisut ja lähetystilat

### 6.1 Aikajana selaimessa

| Aika | Tila |
|---|---|
| 0 s | "Lähetetään…" (painikkeen sisäinen spinneri, `aria-live`: "Lähetetään palaveripyyntöä") |
| 6 s | lisäteksti "Tämä voi kestää hetken." (Apps Scriptin kylmäkäynnistys, G-T8) |
| 25 s | aikakatkaisu → **epävarma tila** |

### 6.2 Epävarma tila (aikakatkaisu tai verkkovirhe ilman vastausta)

Viesti: "Emme saaneet vahvistusta lähetyksestä. Se on voinut onnistua. Yritä uudelleen – samaa pyyntöä ei lähetetä kahdesti." Painike "Yritä uudelleen" lähettää **saman `submissionId`:n** uudella Turnstile-tokenilla → backend palauttaa aiemman tuloksen, jos ensimmäinen ehti valmistua. Automaattista uusintaa ei tehdä ilman käyttäjää (paitsi `IN_PROGRESS`).

### 6.3 Osittain onnistuneet lähetykset

| Tilanne | Käsittely |
|---|---|
| Okkuvan ilmoitus epäonnistuu | `MAIL_FAILED` → asiakkaalle virhe, vahvistusta ei lähetetä, uusinta mahdollinen |
| Ilmoitus onnistuu, vahvistus epäonnistuu (esim. virheellinen osoite, kiintiö) | `ok:true, confirmation:"failed"`; onnistumisnäkymä kertoo asiasta; jos kiintiötä on jäljellä, Okkuvalle lähtee lyhyt lisäviesti "Asiakasvahvistus epäonnistui pyynnölle OKH-…"; lokiin koodi |
| Vahvistus palautuu myöhemmin (bounce) | Gmail toimittaa palautusilmoituksen Okkuvan postilaatikkoon; Daniel näkee, että osoite oli virheellinen, ja voi soittaa asiakkaalle (puhelin on pakollinen) |
| Lähetys onnistuu, vastaus katoaa | epävarma tila (§6.2) + idempotenssi |

## 7. Kiintiöt ja rajat

### 7.1 Googlen rajat (tarkistettu 14.12.2026, developers.google.com/apps-script/guides/services/quotas)

| Raja | Kuluttajatili (gmail.com) | Vaikutus |
|---|---|---|
| Sähköpostin vastaanottajat / vrk | **100** | 2 / pyyntö → **enintään 50 palaveripyyntöä vuorokaudessa** |
| Viestin runko | 200 kt | pohja < 20 kt |
| Suoritusaika | 6 min / suoritus | tyypillinen pyyntö 2–6 s |
| Samanaikaiset suoritukset | 30 / käyttäjä | riittää; lukko sarjallistaa lähetykset |
| URL Fetch (Turnstile) | 20 000 / vrk | ei rajoita |
| CacheService | arvo ≤ 100 kt, avain ≤ 250 merkkiä, TTL ≤ 21 600 s, enintään 1 000 kohdetta (yli → vanhimmat poistuvat) | avaimet lyhyitä hasheja; nopeusrajat mahtuvat |
| `MailApp.getRemainingDailyQuota()` | jäljellä olevat vastaanottajat tälle päivälle | vaihe 10 |

Rajat voivat muuttua ilman ennakkoilmoitusta; julkaisua edeltävä tarkistus vahvistaa ne uudelleen ([DEPLOYMENT.md](DEPLOYMENT.md) §6).

### 7.2 Sovelluksen nopeusrajat

| Avain (CacheService) | Raja | Peruste |
|---|---|---|
| `rl:c:<sha256(email)>` | 1 lähetys / 120 s | estää tuplaklikkaukset ja pikatoistot |
| `rl:e:<sha256(email)>` | 3 lähetystä / 6 h | estää vahvistusviestien tulvan yhteen osoitteeseen (G-T5) |
| `rl:g:<YYYYMMDDHH>` | 20 lähetystä / tunti (kaikki) | suojaa päivän kiintiötä hyökkäyksessä |
| kiintiö | jäljellä < 2 → `QUOTA_EXCEEDED`; ≤ 10 → varoitus Okkuvan viestiin | – |

Sähköpostiosoite normalisoidaan (trim, pienet kirjaimet) ennen hashausta; selväkielistä osoitetta ei tallenneta välimuistiin.

## 8. Sähköpostipohjat

Yleiset säännöt: HTML + tekstiversio; inline-tyylit, max-leveys 600 px, järjestelmäfontit; **ei ulkoisia kuvia eikä seurantapikseleitä**; kaikki dynaaminen sisältö HTML-escapetaan (`& < > " '`); otsikkoriveistä poistetaan rivinvaihdot ja ohjausmerkit; linkit vain kiinteisiin osoitteisiin (okkuva.fi, tietosuojaseloste).

### 8.1 Ilmoitus Okkuvalle

**Lähettäjä:** "okkuva.fi – palaveripyynnöt" <okkuvalle@gmail.com> · **Vastaanottaja:** `TO_EMAIL` · **Reply-To:** asiakkaan sähköposti.
**Otsikko:** `Palaveripyyntö · Kunnon boosti · ke 16.12. klo 10.00 · Esimerkki Oy [OKH-261214-7F3KQ]` (yrityksen nimi lyhennetään 60 merkkiin; tunniste pitää jokaisen pyynnön omana ketjunaan).

```
UUSI PALAVERIPYYNTÖ · OKH-261214-7F3KQ
Vastaanotettu ma 14.12.2026 klo 13.05 (Suomen aikaa)

PYYDETTY PALAVERI – EI VIELÄ VAHVISTETTU
ke 16.12.2026 klo 10.00–11.30 (Suomen aikaa) · 90 min · Microsoft Teams
→ Lähetä asiakkaalle Teams-kutsu tai ehdota uutta aikaa vastaamalla tähän viestiin.

ASIAKAS
Yritys ............... Esimerkki Oy
Yhteyshenkilö ........ Maija Meikäläinen
Sähköposti ........... maija@example.fi   (Vastaa-painike lähettää asiakkaalle)
Puhelin .............. 040 123 4567
Nykyiset sivut ....... https://example.fi

PALVELUPOLKU: Kunnon boosti – Okkuva × Hades Design

VERKKOSIVUT – HADES DESIGN
  Monisivuiset verkkosivut                      1 000 €
  Verkkokauppa ja hallintapaneeli                 500 €
DIGIMARKKINOINTI – OKKUVA
  UGC-videot, 3 videota                           550 €
    Daniel esiintyy: 0 videossa · Mainosoikeudet 6 kk: 0 videolle

KERTALUONTEISET
  Normaalihinta                                 2 050 € + alv
  Kunnon boosti −20 %                            −410 €
  Yhteensä                                      1 640 € + alv

KUUKAUSITTAISET (ei alennusta)
  Ylläpito: verkkosivut ja verkkokauppa         70 €/kk
  Korttimaksujen integraatio                     0 €/kk
  Suomalaiset verkkopankkimaksut                25 €/kk
  Yhteensä                                      95 €/kk + alv
  Maksupalveluntarjoajan tapahtumakohtaiset kulut ilmoitetaan erikseen.

NÄYTTÖPOHJAINEN LISÄLASKUTUS
  Ei kaupallisen yhteistyön videoita.
  [Jos on: "Yrityshaastattelu: aloitusmaksu 250 € + 0–300 € IG + FB -näyttöjen mukaan 7 pv jälkeen. Daniel toimittaa tilastot kuvakaappauksina."]

ASIAKKAAN VIESTI
  (ei viestiä)

HADES DESIGNILLE VÄLITETTÄVÄT TIEDOT
  Verkkosivuosio ja kuukausipalvelut yllä. Bundlen laskuttaa Hades Design.

TEKNISET TIEDOT (ei henkilötietoja)
  Hinnasto 2026-12-v1 · Aloitussivu /digimarkkinointi · Lähde instagram.com, utm_source=instagram · Polunvaihtoja 1
  Asiakasvahvistus: lähetetty · Päivän lähetyskiintiötä jäljellä: 96
```

HTML-versio: sama rakenne, otsikkopalkki oranssilla aksenttiviivalla, aikalaatikko korostettuna, hintataulukko tasavälinumeroin, asiakkaan viesti erillisessä lainauslaatikossa (escapetettu, rivinvaihdot säilytetään).

### 8.2 Vastaanottovahvistus asiakkaalle (kiinteä pohja, TP-19)

**Lähettäjä:** "Okkuva × Hades Design" <okkuvalle@gmail.com> · **Reply-To:** okkuvalle@gmail.com.
**Otsikko (kiinteä):** `Palaveripyyntösi on vastaanotettu – Okkuva × Hades Design`

```
Hei,

kiitos palaveripyynnöstäsi – olemme vastaanottaneet sen.

PYYTÄMÄSI AIKA (ei vielä vahvistettu)
keskiviikko 16. joulukuuta 2026 klo 10.00–11.30 (Suomen aikaa)
Kesto 90 min · Microsoft Teams · maksuton

MITÄ SEURAAVAKSI?
1. Daniel Okkuvalta tarkistaa ajan ja lähettää sinulle Microsoft Teams -kutsun sähköpostitse.
2. Jos aika ei sovi, Daniel ehdottaa uutta aikaa.
Palaveri on maksuton eikä sido ostamaan mitään.

VALITSEMASI PALVELUT – KUNNON BOOSTI
  Monisivuiset verkkosivut                      1 000 €
  Verkkokauppa ja hallintapaneeli                 500 €
  UGC-videot, 3 videota                           550 €
  Normaalihinta                                 2 050 € + alv
  Kunnon boosti −20 %                            −410 €
  Kertaluonteinen hinta                         1 640 € + alv
  Kuukausittain                                 95 €/kk + alv
    (Ylläpito 70 €/kk · Korttimaksut 0 €/kk · Verkkopankkimaksut 25 €/kk)
Hinnat perustuvat valintoihisi. Palveluiden sisältö ja ehdot sovitaan palaverissa ja asiakassopimuksessa.

Pyyntötunniste: OKH-261214-7F3KQ

Kysyttävää tai haluatko muuttaa aikaa? Vastaa tähän viestiin.
Jos et lähettänyt tätä pyyntöä, voit jättää viestin huomiotta.

Okkuva × Hades Design · okkuva.fi
Tietosuojaseloste: https://okkuva.fi/tietosuojaseloste
```

**Väärinkäytön esto:** viesti ei sisällä nimeä, yrityksen nimeä, verkkosivuosoitetta, puhelinta eikä viestiä – vain luetteloarvoja (palvelunimet hinnastosta), palvelimen laskemia hintoja, validoidun ajan ja tunnisteen. Hyökkääjä ei voi saada omaa tekstiään toimitetuksi kolmannelle osapuolelle; vahvistustulvan estävät Turnstile ja §7.2:n rajat.

### 8.3 Muu yhteydenotto (`kind: "contact"`)

- Okkuvalle: otsikko `Yhteydenotto · Räätälöity videotuotanto · Esimerkki Oy [OKH-…]`; sisältö: aihe, nimi, yritys, sähköposti, puhelin, viesti, tekniset tiedot.
- Asiakkaalle (kiinteä): "Kiitos yhteydenotostasi – olemme vastaanottaneet viestisi aiheesta *Räätälöity videotuotanto* (luetteloarvo). Daniel vastaa sinulle sähköpostitse. Tunniste OKH-…". Ei viestin sisältöä.

## 9. Roskapostisuojaus

| Kerros | Toteutus |
|---|---|
| Turnstile | Näkymätön/managed widget ladataan vasta lomakkeen ensimmäisessä vuorovaikutuksessa (Starter S10); action `booking`/`contact`; palvelin tarkistaa `success`, `action` ja `hostname` (okkuva.fi, esikatselun github.io-host, localhost testiprojektissa) |
| Honeypot | piilotettu kenttä `hp` (ei `autocomplete`-nimeä, `tabindex="-1"`, `aria-hidden`) |
| Täyttöaika | ≥ 3 s lomakkeen ensimmäisestä vuorovaikutuksesta |
| Koko | runko ≤ 20 kt; kenttäkohtaiset pituusrajat |
| Nopeusrajat | §7.2 |
| Sisältö | ei linkkejä tai HTML:ää asiakasvahvistukseen; Okkuvan viestissä kaikki escapetettu |

## 10. Salaisuudet ja asetukset

| Arvo | Sijainti | Salainen |
|---|---|---|
| `TURNSTILE_SECRET` | Apps Script → Project Settings → Script Properties | **kyllä** – ei repoon, ei lokeihin, ei dokumentaatioon |
| `TO_EMAIL` | Script Properties | ei salainen, mutta ympäristökohtainen |
| `MODE` (`test`/`production`) | Script Properties | ei |
| `ALLOWED_HOSTNAMES` | Script Properties (pilkuin erotettu) | ei; ympäristökohtainen |
| `TEST_REDIRECT_TO` | Script Properties (vain testiprojekti) | ei; ohjaa **kaikki** testiviestit kehittäjän osoitteeseen, jotta testeissä ei lähetetä viestejä satunnaisiin osoitteisiin |
| Turnstile site key, endpoint-URL | frontendin build-muuttujat | ei (julkisia) |
| `.clasprc.json` (clasp-tunnukset) | kehittäjän kotihakemisto | **kyllä**; `check-secrets` estää repoon päätymisen |

Turnstile-avaimen kierto: Starterin `scripts/turnstile.mjs rotate` → uusi salaisuus Script Propertiesiin → testi.

## 11. Käyttöönotto ja ylläpito (TP-26)

1. **Testiprojekti** (kehittäjän Google-tili): `MODE=test`, `TEST_REDIRECT_TO`, sallittu hostname localhost + esikatselu. Kaikki Phase 3:n integraatiotestit tehdään tällä.
2. **Tuotantoprojekti** (Okkuvan Google-tili): Daniel luo projektin tai jakaa sen editoriksi kehittäjälle; koodi viedään `clasp push`illa; **Daniel valtuuttaa scopet ja luo/päivittää käyttöönoton** ("Manage deployments → Edit → New version"), koska web-sovellus lähettää viestit käyttöönoton tekijän tilillä. Käyttöönoton URL pysyy samana versiopäivityksissä.
3. **Terveystarkistus:** `GET <endpoint>?health=1` → `{ ok:true, mode, catalogVersions:["2026-12-v1"], coreHash:"…" }` (ei salaisuuksia, ei henkilötietoja). Julkaisuportti vertaa `catalogVersions`/`coreHash` frontendin buildiin ([DEPLOYMENT.md](DEPLOYMENT.md) §4).
4. **Hintamuutos:** [PRICING_ENGINE.md](PRICING_ENGINE.md) §10.
5. Okkuvan tilin vaatimukset: kaksivaiheinen tunnistautuminen päällä; Apps Script -projektin editorit vain Daniel ja kehittäjä.

## 12. Lokitus ja valvonta

- `console.info/warn` vain rakenteisina tapahtumina: `{ evt:'booking_ok', requestId, path, ms }`, `{ evt:'booking_err', code }`, `{ evt:'quota_low', remaining }`. **Ei nimiä, sähköposteja, puhelinnumeroita eikä viestejä.**
- Seuranta: Apps Scriptin Executions-näkymä (virheprosentti, kesto). Kiintiövaroitus näkyy Okkuvan viestissä.
- Julkaisun jälkeen ensimmäisen viikon ajan päivittäinen tarkistus (Phase 3.16).

## 13. Henkilötietojen minimointi

Kerätään vain R-M9/R-M10:n kentät. Tiedot kulkevat selaimesta suoraan Apps Scriptin kautta Okkuvan postilaatikkoon ja asiakkaan omaan postilaatikkoon; mitään ei tallenneta Apps Scriptiin, Sheetsiin, selaimeen eikä analytiikkaan. Säilytys Gmailissa omistajien päättämän ajan (G-N4). Hades Designille Daniel välittää vain tarpeelliset tiedot. Tarkemmin: [SECURITY_PRIVACY.md](SECURITY_PRIVACY.md).

## 14. Testit

Vitest + `node:vm` (Starterin `Code.test.ts`-malli) valeolioilla `MailApp`, `UrlFetchApp`, `CacheService`, `LockService`, `PropertiesService`, `Utilities`, `ContentService`:

- jokainen putken vaihe ja virhekoodi; vaiheiden järjestys (esim. Turnstile-virheessä ei kutsuta MailAppia);
- idempotenssi: sama `submissionId` → yksi lähetyspari; `IN_PROGRESS`; virheen jälkeen uusinta onnistuu;
- nopeusrajat (jäähy, 3/6 h, 20/h) ja kiintiö (1, 2, 10, 100 jäljellä);
- osittainen onnistuminen (asiakasviesti heittää poikkeuksen);
- pohjat: escape (`<script>`, `"`, rivinvaihdot otsikossa), **asiakasvahvistus ei sisällä yhtäkään `contact`-kentän arvoa** (testi syöttää tunnistettavat merkkijonot kaikkiin kenttiin ja tarkistaa, ettei mikään niistä esiinny asiakkaan viestissä);
- hinnat sähköposteissa = `OkkuvaCore.price()` (P-X01); `PRICE_CHANGED` ja `CATALOG_VERSION`;
- `doGet?health=1` ei paljasta Script Propertiesin arvoja;
- testiprojektin `TEST_REDIRECT_TO` ohjaa kaikki viestit.
