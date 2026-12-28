# Testausstrategia (Phase 3)

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Päätös: TP-23. Testitapausten lähteet: [PRICING_ENGINE.md](PRICING_ENGINE.md) §11 (P-xx), [BOOKING_REQUEST.md](BOOKING_REQUEST.md) §7 (B-xx), [EMAIL_BACKEND.md](EMAIL_BACKEND.md) §14, [REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §9, [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) §9.

## 1. Periaatteet

1. **Liiketoimintasäännöt testataan puhtaina funktioina** (domain-ydin) – nopeasti, kattavasti ja deterministisesti (aika ja satunnaisuus injektoidaan).
2. **Sama testivektori ajetaan kahdesti:** TypeScript-ytimellä ja Apps Scriptiin generoidulla `Core.js`:llä (frontend = backend).
3. **Käyttäjäpolut testataan selaimessa** desktop- ja mobiiliprofiileilla; backend korvataan E2E:ssä hallitulla vastaajalla, ja oikea Apps Script testataan erillisellä savutestillä.
4. **Saavutettavuus, SEO, tietosuoja ja suorituskyky ovat automaattisia portteja**, ei jälkikäteistarkistuksia.
5. **Mikään ei julkaistu ilman vihreää CI:tä ja omistajan hyväksyntää.**

```
            ┌──────────────────────────┐
            │ Manuaalinen UAT + oikea   │  omistajat, ennen julkaisua
            │ sähköpostitesti           │
            ├──────────────────────────┤
            │ Savutesti: Apps Script    │  testikäyttöönotto, ennen julkaisua
            ├──────────────────────────┤
            │ Playwright E2E + a11y +   │  ~60 testiä × 3 profiilia
            │ SEO + suorituskyky        │
            ├──────────────────────────┤
            │ Integraatio: Core.js-sync,│  vm-hiekkalaatikko, tallennus, transport
            │ Apps Script, tila         │
            ├──────────────────────────┤
            │ Yksikkö: hinnoittelu,     │  satoja tapauksia + generoidut invariantit
            │ valinnat, kalenteri, data │
            └──────────────────────────┘
```

## 2. Välineet ja rakenne

| Väline | Käyttö | Lähde |
|---|---|---|
| Vitest (Node-ympäristö) | yksikkö- ja integraatiotestit, Apps Script `vm`-testit | Starter S20, S12 |
| Playwright | E2E, responsiivisuus, a11y, SEO, tuotantoesikatselu (`serve-dist`) | Starter S19, S7 |
| @axe-core/playwright | WCAG 2.2 A/AA -säännöt | Starter S19 |
| Lighthouse (Starterin `speedtest`-malli) | suorituskykybudjetit | Starter S29 |
| `check-dist`, `check-secrets`, `check-references`, `verify-deploy` | build- ja julkaisuportit | Starter S14–S16 |

Komennot (Phase 3.1): `npm test` (Vitest), `npm run test:e2e`, `npm run check`, `npm run check:secrets`, `npm run check:references`, `npm run validate` (kaikki järjestyksessä, kuten Starterissa).

Playwright-profiilit: `desktop-chromium` (1440 × 900), `mobile-chromium` (Pixel 7), `mobile-webkit` (iPhone 13). Kaikki E2E-testit ajetaan **tuotantobuildia vastaan** (`serve-dist`), ei dev-palvelinta vastaan. Aika kiinnitetään (`page.clock.setFixedTime('2026-12-14T10:00:00+02:00')`), jotta kalenteri on deterministinen.

## 3. Yksikkötestit

| Alue | Tiedosto | Sisältö |
|---|---|---|
| Hinnoittelu | `src/domain/pricing/price.test.ts` | P-U01…P-X05 (PRICING_ENGINE §11), invariantit §11.12 generoiduilla syötteillä |
| Raha ja muotoilu | `money.test.ts`, `format.test.ts` | P-F01…P-F08, sitova välilyönti, suuret luvut |
| Valinnat | `normalize.test.ts`, `validate.test.ts`, `project.test.ts` | N-01…N-06, V-01…V-13, projektio jokaiselle polulle, idempotenssi |
| URL-koodekki | `codec.test.ts` | edestakainen muunnos kaikille kelvollisille valinnoille (generoitu), oletusten pois jättö, virheellisten arvojen pudotus, tuntemattomien ohitus, `avaa` ei muuta valintaa |
| Reducer | `src/state/reducer.test.ts` | jokainen toiminto, ilmoitukset, undo (vanheneminen), `completeSubmission` |
| Kalenteri | `src/domain/booking/*.test.ts` | B-01…B-18, generoitu 2026–2030, injektoitu "tänään" |
| Lähetyksen skeema | `submission.test.ts` | kenttärajat (TP-32), puhelin- ja URL-normalisointi, ohjausmerkkien poisto |
| Referenssit | `references.test.ts` | säännöt R1–R10, suodatus kaikille poluille ja valinnoille |
| Reittirekisteri | `routes.test.ts`, `registry-purity.test.ts` | uniikit polut, teemat, noindex-säännöt, ohjauskohteet eivät ole ohjauksia, rekisteri puhdas (Starter S4) |
| Analytiikka | `analytics.test.ts` | sallintalista: tuntemattomat avaimet ja vapaa teksti pudotetaan; ei mitään ennen suostumusta (jos vaaditaan) |
| Moduulirajat | ESLint-säännöt | `domain/` ei tuo Reactia, DOMia, `Date.now`ia tai `Intl`iä (ARCHITECTURE §4) |

## 4. Integraatiotestit

### 4.1 Frontend–backend-hintojen synkronointi

- **Ajantasaisuus:** `apps-script/generated/Core.js` = tuore build nykyisestä lähteestä (P-X05).
- **Yhtäläisyys:** kaikki P-vektorit + 5 000 deterministisesti arvottua valintaa → `price()`, `validate()`, `validateSlot()` ja `formatEuros()` antavat syvästi samat tulokset TS-ytimessä ja `vm`:ssä ajetussa `Core.js`:ssä (P-X01).
- **Ympäristö:** `vm`-kontekstissa ei ole `window`-, `document`-, `process`- eikä `Intl`-globaaleja.

### 4.2 Apps Script

[EMAIL_BACKEND.md](EMAIL_BACKEND.md) §14: putken vaiheet ja järjestys, kaikki virhekoodit, idempotenssi ja `IN_PROGRESS`, nopeusrajat, kiintiöt (1/2/10/100), osittainen onnistuminen, escape, **asiakasvahvistus ei sisällä yhtäkään yhteystieto- tai viestikentän arvoa**, `PRICE_CHANGED`, `CATALOG_VERSION`, terveystarkistus ei paljasta asetuksia, testiprojektin uudelleenohjaus.

### 4.3 Lähetyskerros (selain)

Vale-`fetch`: onnistuminen, jokainen virhekoodi → oikea suomenkielinen viesti, 6 s "kestää hetken", 25 s aikakatkaisu → epävarma tila, uusinta samalla `submissionId`:llä, `IN_PROGRESS`-uusinnat (3 × 3 s), uusi `submissionId` vain sisällön muuttuessa.

### 4.4 Turnstile

Cloudflaren julkiset testiavaimet: sivuavain "läpäisee aina" `1x00000000000000000000AA`, "epäonnistuu aina" `2x00000000000000000000AB`; salainen avain "läpäisee aina" `1x0000000000000000000000000000000AA`, "epäonnistuu aina" `2x0000000000000000000000000000000AA`. Testit: widget ladataan vasta lomakkeen ensimmäisessä vuorovaikutuksessa; token käytetään kerran; epäonnistuminen → `TURNSTILE_FAILED`-viesti ja valinnat säilyvät; backend tarkistaa `action` ja `hostname` (väärä hostname → hylkäys).

### 4.5 Tilan palautus

URL vs. sessionStorage -yhdistelmät (STATE_MANAGEMENT §5.4), vanha skeema, vanha hinnastoversio, vanhentunut palaveriaika, sessionStorage estetty (toimii muistissa).

### 4.6 Selaintallennus ja tietosuoja

Playwright täyttää lomakkeen tunnistettavilla arvoilla (`E2E-YRITYS-7731`, `e2e+7731@example.invalid`, `0401237731`) ja tarkistaa kaikissa vaiheissa: `document.cookie === ''`; localStorage tyhjä (tai vain `okh:consent:v1`); sessionStorage vain sallitut avaimet (`okh:config:v1`, `okh:receipt:v1`, `okh:origin:v1`) eikä yksikään testiarvo, `@`-merkki tai puhelinnumero esiinny niissä. (Korvaa Starterin "ei tallennusta" -testin.)

### 4.7 Analytiikka

Taso 0: ei yhtään pyyntöä kolmannen osapuolen analytiikkaan. Taso 1 (kun otetaan käyttöön): ei pyyntöjä ennen suostumusta (jos vaaditaan); pyynnöissä ei testiarvoja, `@`-merkkiä, kyselyparametreja eikä päivämääriä; tapahtumat SEO_ANALYTICS §8.3:n mukaiset.

## 5. Päästä päähän -testit (Playwright)

Backend korvataan `page.route(FORM_ENDPOINT)`-vastaajalla, joka validoi pyynnön skeeman, tallentaa sen testiä varten ja palauttaa skenaarion mukaisen vastauksen. Jokainen skenaario ajetaan kolmella profiililla.

### 5.1 Onnistuneet polut

**E2E-O1 – Okkuva (digimarkkinointi)**
1. `/` → kolme palvelukokonaisuutta allekkain järjestyksessä Okkuva, Hades Design, Kunnon boosti (sama vasen reuna ja leveys, kasvavat yläreunat), referenssit vasta niiden jälkeen; ei `nav`-valikkoa.
2. Okkuva-kortti → `/digimarkkinointi` (kokoamissivu, OP-32), H1 saa fokuksen, etenemispalkki Palvelu · **Kokoa** · Varaa (ei "Tutustu").
3. **Mitään ei ole valittu**, yhteenveto tyhjä.
4. 3 videota → 550 € ja "Mitä saat" -tieto ilmestyy; "Lisätietoja: UGC-markkinointi" avaa dialogin (Kenelle, vertailutaulukko), Esc sulkee ja fokus palaa painikkeeseen; Daniel 2 → 650 €; mainosoikeudet 1 → **750 €** (P-U04); URL sisältää `ugc=3&daniel=2&mainosoikeudet=1`.
5. Sivun päivitys → valinnat ja 750 € säilyvät.
6. "Jatka yhteenvetoon" → `/digimarkkinointi/yhteenveto`: rivit, 750 € + alv, palaveri 30 min, ei alennusriviä.
7. Kalenteri: ensimmäinen valittava päivä ti 15.12.2026; klo 9.00 → "9.00–9.30".
8. Yhteystiedot → "Varaa maksuton palaveri" → pyyntö: `path: 'okkuva'`, projisoitu valinta (verkkosivuosat oletuksia), `slot: {date:'2026-12-15', time:'09:00'}`, `catalogVersion`, `client.oneTimeCents: 75000`, ei ylimääräisiä kenttiä.
9. `/kiitos`: pyydetty aika "ei vielä vahvistettu", maininta vahvistusviestistä ja Danielin Teams-kutsusta, pyyntötunniste; sessionStoragessa kuitti, valinnat tyhjät; "Palaa etusivulle" → `/`.

**E2E-H1 – Hades Design (verkkosivut)**
1. `/verkkosivut` (kokoamissivu, OP-32) → ylläpito-osion "Lisätietoja automaattisista Facebook-päivityksistä" avaa dialogin, jossa TALOS-pääviesti näkyy sanatarkasti; havainnollistuksessa kolme vaihetta järjestyksessä ja aukioloaikataulukossa sekä Ennen- että Nyt-arvot tekstinä (ma–pe 10–17 → 9–18, la 10–14 → 10–16); ei merkintää "Havainnollistava esimerkki" (OP-36); dialogissa ei tekstiä "upotus"; sulkeminen palauttaa fokuksen painikkeeseen.
2. Maksutavat eivät näy ennen verkkokauppaa.
3. Monisivuiset (merkintä "Suosittu", ei esivalittu) → verkkokauppa → maksutavat ilmestyvät, kortti valittuna 0 €/kk → 2 lisäkieltä → verkkopankki.
4. Ylläpito ennen verkkokauppaa = 30 €/kk; verkkokaupan kanssa 70 €/kk + ilmoitus `CARE_TIER_CHANGED` (aria-live).
5. Yhteenveto: **1 700 € + alv, 95 €/kk + alv** (P-H06), palaveri 60 min; aika klo 18.00 → "18.00–19.00".
6. Lähetys ja kiitos kuten E2E-O1.

**E2E-B1 – Kunnon boosti**
1. Etusivun Kunnon boosti -kortti → `/kunnon-boosti` (kokoamissivu, OP-33; etenemispalkissa ei "Tutustu"); "Lisätietoja Kunnon boostista" -dialogissa esimerkkilaskelma 2 050 € − 410 € = 1 640 €; Esc palauttaa fokuksen.
2. Konfiguraattori: monisivuiset + verkkokauppa + 3 UGC + ylläpito + verkkopankki → ehtorivi "−20 % voimassa"; **normaali 2 050 €, alennus −410 €, kertaluonteinen 1 640 € + alv, 95 €/kk + alv** (P-B01).
3. Yhteenveto: alennusrivi euroina, kuukausimaksut "ei alennusta", 90 min; klo 18.00 → "18.00–19.30".
4. Lähetys: `path: 'boost'`; kiitos.

**E2E-X1 – Ristiinmyynti ja bundleen siirtyminen**
Okkuva: 3 UGC → "Siirry Kunnon boostiin" → `/kunnon-boosti/valitse`, ilmoitus "Valintasi säilyivät: 3 UGC-videota", fokus verkkosivuosioon, ehtorivi "○ verkkosivut puuttuu"; monisivuiset → 1 550 − 310 = 1 240 €; selaimen takaisin → Okkuva-konfiguraattori 550 €. Hades-polulla lepäävä UGC näkyy ristiinmyynnissä "säästäisit 450 €" (P-S02).

### 5.2 Epäonnistumis- ja palautumisskenaariot

| ID | Skenaario | Odotettu |
|---|---|---|
| E2E-F01 | Bundlesta poistetaan UGC | alennus pois heti (1 500 €), varoitus + toiminnot, ei sivunvaihtoa; "Jatka" → virheyhteenveto; "Jatka pelkillä verkkosivuilla" → `/verkkosivut`, valinnat säilyvät (P-B10, P-B11) |
| E2E-F02 | "Poista verkkosivupalvelut" + "Kumoa" | ryhmä tyhjenee, kumoa palauttaa kaiken; 10 s jälkeen kumoa katoaa |
| E2E-F03 | Suora linkki `/verkkosivut/yhteenveto` tyhjällä tilalla | ohjaus `/verkkosivut`, virheyhteenveto saa fokuksen |
| E2E-F04 | Jaettu linkki `?v=1&ugc=2&kielet=99&tuntematon=1` | `ugc` pudotetaan, kielet 10, ilmoitus, ei kaatumista |
| E2E-F05 | Tyhjä lomake lähetetään | virheyhteenveto (`role="alert"`, fokus, linkit kenttiin), `aria-invalid`; korjauksen jälkeen lähetys onnistuu |
| E2E-F06 | Turnstile epäonnistuu (testiavain) | virheviesti, valinnat/aika/yhteystiedot säilyvät |
| E2E-F07 | Vastaaja viivästyy 30 s | 6 s: "kestää hetken"; 25 s: epävarma tila; "Yritä uudelleen" lähettää **saman `submissionId`:n**; vastaaja palauttaa aiemman tuloksen → yksi onnistuminen |
| E2E-F08 | `RATE_LIMITED` | viesti minuutteineen |
| E2E-F09 | `SLOT_INVALID` (kello siirretään yli keskiyön) | kalenteri lasketaan uudelleen, yhteystiedot säilyvät (B-13) |
| E2E-F10 | `PRICE_CHANGED` | uusi erittely, ilmoitus, uudelleenlähetys onnistuu |
| E2E-F11 | `QUOTA_EXCEEDED` | varaohje sähköpostiosoitteella + valintojen tekstiyhteenveto ilman yhteystietoja |
| E2E-F12 | `ok:true, confirmation:'failed'` | kiitossivun variantti |
| E2E-F13 | Takaisin onnistumissivulta | vaihe 4 näyttää "Palaveripyyntösi on jo lähetetty", ei uutta lähetystä |
| E2E-F14 | Päivitys vaiheessa 4 | valinnat ja aika palautuvat, yhteystiedot tyhjät |
| E2E-F15 | Tallennettu eri hinnastoversio | ilmoitus "Hinnasto on päivittynyt" |
| E2E-F16 | JavaScript pois | palvelusivut luettavissa; konfiguraattorissa `noscript`-ohje |
| E2E-F17 | sessionStorage estetty | ostopolku toimii; päivitys menettää valinnat (hyväksytty) |
| E2E-F18 | Etusivun lataus | ei yhtään `.mp4`-pyyntöä; "Toista" lataa täyden videon; reduced motion → ei esikatselua |
| E2E-F19 | Tuntematon URL | `404.html`, HTTP 404, linkit kolmeen polkuun |
| E2E-F20 | Vanhat okkuva.fi-polut (`/yhteistyot`, `/danielista`, `/ota-yhteytta?aihe=muu` …) | meta refresh oikeaan kohteeseen, canonical, noindex |

### 5.3 Savutesti oikeaa Apps Scriptiä vastaan (ennen julkaisua)

Testikäyttöönotto (`MODE=test`, `TEST_REDIRECT_TO`): yksi palaveripyyntö jokaisella polulla + yksi muu yhteydenotto esikatseluosoitteesta. Tarkistuslista: molemmat viestit saapuvat; hinnat = konfiguraattori; asiakasvahvistuksessa ei nimeä, yritystä, puhelinta, sivustoa eikä viestiä; otsikot oikein; Reply-To oikein; idempotenssi (sama lähetys kahdesti → yksi viestipari); nopeusraja; Turnstile-hostname.

## 6. Mobiili ja responsiivisuus

- Leveydet 360, 390, 430, 768, 1024, 1440, 1920: ei vaakavieritystä (paitsi merkityt vaakarivit), ei päällekkäisyyksiä (Starter S19 -testi).
- Etusivun palvelukortit allekkain kaikilla edellä mainituilla leveyksillä: ei kahta korttia samalla rivillä (bounding box -vertailu), kortit sisältöalueen levyisiä (R-P1.7, OP-30).
- Alapalkki: sisällön viimeinen elementti näkyy palkin yläpuolella; sarkaimella fokusoitu elementti ei jää palkin alle (WCAG 2.4.11 – testi vierittää ja vertaa bounding boxeja).
- Bottom sheet: avaus/sulku, Esc, fokus palaa.
- Kosketuskohteet ≥ 44 × 44 px (mitataan interaktiivisista elementeistä).
- Virtuaalinäppäimistö: vaiheessa 4 ei kiinteää palkkia.
- Oikeat laitteet ennen julkaisua: iPhone (Safari) ja Android (Chrome), manuaalinen läpikäynti.

## 7. Saavutettavuus (WCAG 2.2 AA)

- **Automaattinen:** axe (tagit `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) jokaisella reitillä ja keskeisissä tiloissa (valinnat tehty, virheyhteenveto auki, bottom sheet auki, kalenteri valittu, kiitossivu); 0 rikkomusta.
- **Tokenikontrastit:** yksikkötesti laskee DESIGN_SYSTEM §2.4:n parit `tokens.css`:stä (estää regressiot).
- **Näppäimistö:** jokainen E2E-onnistumispolku myös pelkällä näppäimistöllä (Tab, nuolet, välilyönti, Enter, Esc).
- **Ruudunlukijat (manuaalinen):** NVDA + Firefox/Chrome (Windows), VoiceOver + Safari (iOS): palvelukortit, valintaryhmät, hinnan muutosilmoitukset, kalenteri, virheet, onnistuminen.
- **Liike:** `prefers-reduced-motion: reduce` -emulointi → ei siirtymiä eikä esikatseluja.
- **Zoom ja teksti:** 200 % zoom ja WCAG 1.4.12 -välistykset (injektoitu CSS) eivät piilota sisältöä.

## 8. SEO-testit

`check-dist` + Playwright: jokaisella sivulla täsmälleen yksi H1, uniikki title ja description, canonical absoluuttinen ilman kyselyä, `lang="fi"`; indeksoitavat sivut = sitemap (6 kpl) ja muut `noindex`; esikatselubuildissa kaikki `noindex, nofollow`, ei sitemapia eikä CNAMEa; robots.txt; JSON-LD jäsentyy ja sisältää vain sallitut tyypit, `Offer`-hinnat = näkyvät hinnat; OG-kuvat olemassa ja 1200 × 630; ohjaussivut (§5.2 F20); sisäiset linkit ovat `<a href>`-linkkejä.

## 9. Suorituskykytestit

- Lighthouse mobiili (etusivu, kolme palvelusivua, konfiguraattori, yhteenveto): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO 100 (indeksoitavat).
- Budjetit (ARCHITECTURE §11): alkuperäinen JS ≤ 120 kt gzip, CSS ≤ 30 kt, LCP ≤ 2,5 s, CLS ≤ 0,05, INP ≤ 200 ms (lab-arvio TBT ≤ 200 ms).
- Pakettikoon raportti CI:ssä; kasvu > 10 % edelliseen → varoitus.
- Etusivun ensimmäinen lataus: ei videoita, enintään yksi esiladattu fontti, kuvat laiskasti.

## 10. Build- ja julkaisutestit

| Portti | Mitä estää |
|---|---|
| `tsc -b`, ESLint | tyyppivirheet, moduulirajojen rikkomiset |
| Vitest (kaikki) | sääntöregressiot |
| `build:core` + ajantasaisuus | vanha `Core.js` Apps Scriptissä |
| `check-references` | oikeuksiltaan vahvistamattomat tai harhaanjohtavat referenssit tuotannossa |
| `check-dist` | rikkinäiset linkit/assetit, SEO-säännöt, noindex-virheet, puuttuvat ohjaussivut |
| `check-secrets` | salaisuudet repossa tai `dist`issä |
| Playwright (E2E, a11y, SEO) | toiminnalliset ja saavutettavuusregressiot |
| `verify-deploy` | väärä repo/haara, `preview`-build tuotantoon, puuttuva tietosuojaseloste, Apps Scriptin hinnastoversio ≠ frontend (terveystarkistus), avoimet julkaisukriteerit |
| CSP-savutesti | tuotantobuildissa ei CSP-rikkomuksia konsolissa; Turnstile toimii |

## 11. Hyväksymistestaus (omistajat)

Ennen julkaisua omistajat käyvät esikatselussa läpi: jokainen polku omalla puhelimellaan ja tietokoneella; hinnat jokaisessa REQUIREMENTS-esimerkissä; tekstit ja referenssit; sähköpostien sisältö (testiprojekti). Tuotantokäyttöönoton jälkeen (ennen domain-siirtoa) **yksi oikea palaveripyyntö** okkuvalle@gmail.com-osoitteeseen omistajan luvalla ja vastaanottovahvistus omistajan osoitteeseen.

## 12. CI-matriisi

| Tapahtuma | Ajettavat |
|---|---|
| Jokainen push / PR | lint, typecheck, Vitest, build, build:core-tarkistus, check-dist, check-references, check-secrets, Playwright (desktop-chromium + mobile-chromium), axe |
| PR `main`iin | + mobile-webkit, Lighthouse-budjetit |
| Julkaisu (`deploy.yml`) | kaikki yllä + `verify-deploy` + `production`-ympäristön hyväksyntä |
| Ennen julkaisua (manuaalinen) | savutesti oikeaa Apps Scriptiä vastaan (§5.3), oikeiden laitteiden läpikäynti, ruudunlukijatarkistus |
