# Testiraportti (Phase 3.14)

> 16.12.2026 · Kohde: `main` @ Phase 3 -toteutus, paikallinen ajo (Windows 11, Node 24, Playwright 1.66 / Chromium). Lukijalle: omistajat ja jatkokehittäjä. Strategia: [TESTING.md](TESTING.md).

## 1. Yhteenveto

| Portti (TESTING §10) | Komento | Tulos |
|---|---|---|
| Tyypit ja moduulirajat | `npm run typecheck`, `npm run lint` | ✅ 0 virhettä |
| Yksikkö- ja integraatiotestit | `npm test` | ✅ 210 / 210 (15 tiedostoa) |
| Domain-kattavuus | `npm run test:coverage` | ✅ 100 % lauseet, haarat, funktiot, rivit (`src/domain/`) |
| Core.js ajan tasalla | `npm run build:core -- --check` | ✅ |
| Buildin tarkistus | `npm run check` (preview + production) | ✅ 40 / 38 HTML-tiedostoa, 0 virhettä |
| Referenssiportti | `npm run check:references` | ✅ (tuotannossa 0 julkaistua – oikeudet vahvistamatta, odotettu) |
| Salaisuudet | `npm run check:secrets` | ✅ ei löydöksiä (repo + dist) |
| Selaintestit | `npm run test:e2e` | ✅ 185 / 185 |
| Julkaisuportti | `npm run verify:deploy` | ✅ preview · ⛔ production estyy avoimiin omistajapäätöksiin (oikein) |
| Lighthouse (mobiili) | ks. §5 | ✅ budjetit täyttyvät paikallisesti (kaksi tunnettua poikkeusta harvinaisilla sisääntuloilla, §5) |

## 2. Yksikkö- ja integraatiotestit (Vitest)

| Alue | Kattaa |
|---|---|
| Hinnasto ja hinnoittelu | kaikki REQUIREMENTS-hinnat eksplisiittisesti; P-U, P-H, P-B, P-S, P-F, P-T -tapaukset; 5 000 arvotun valinnan invariantit |
| Valinnat | oletukset, projektio, normalisointi N-01…N-06, validointi V-01…V-13, URL-koodekki |
| Palaveriaika | B-01…B-18: ikkuna huomisesta +30 pv, sunnuntait, pyhät sallittu, kestot, kesäaika, karkausvuosi |
| Lomake ja lähetys | kenttäsäännöt TP-32, pyyntötunniste TP-34, kuoren tarkistus |
| Tila | reducer, palautusjärjestys, kuitti, alkuperä, tallennuksen tietosuoja (ei yhteystietoja) |
| Apps Script (vm) | putken vaiheet ja virhekoodit, järjestys (Turnstile-virheessä ei MailAppia), idempotenssi, IN_PROGRESS, uusinta MAIL_FAILEDin jälkeen, nopeusrajat, kiintiö 1/2/100, osittainen onnistuminen, escape (`<script>`, rivinvaihto otsikossa), TP-19 tunnistettavilla merkkijonoilla, P-B01 sähköpostissa, PRICE_CHANGED/CATALOG_VERSION, terveystarkistus ilman salaisuuksia, `TEST_REDIRECT_TO`, `sendTestEmail` |
| Core.js | P-X01 (5 000 valintaa × 3 polkua identtiset), P-X05 (hash), ajo ilman `Intl`/`URL`/`window` |
| SEO ja reitit | head-builder, robots tilan mukaan, CSP, reittirekisteri, ohjaukset, `PAGE_FILES` = lazy-importit |
| Analytiikka | sallintalista (henkilötiedot eivät läpäise yhtään tapahtumaa), portti, taso 0 |
| Skriptit | check-secrets, verify-deploy (repo/haara, tilasekaannukset, seloste, lomake, terveystarkistus, kriteerit) |
| Design | tokenikontrastit (DESIGN_SYSTEM §2.4) |

## 3. Selaintestit (Playwright)

185 testiä kolmella profiililla: **desktop-chromium** (1440 × 900) 93, **mobile-chromium** (Pixel 7) 75, **production** (tuotantobuild) 17. Backend korvataan hallitulla vastaajalla ja Turnstile vale-skriptillä – oikeaan Apps Scriptiin tai Cloudflareen ei lähde mitään. Kello kiinnitetään ma 14.12.2026 klo 10.00.

| Sarja | Skenaariot |
|---|---|
| `smoke` | jokainen reitti 200 + yksi H1 + teema; 404; vanhojen polkujen ohjaukset (E2E-F19, F20) |
| `journeys` | E2E-O1 (Okkuva 750 €), H1 (Hades 1 700 € + 95 €/kk), B1 (Kunnon boosti P-B01), X1 (ristiinmyynti 1 240 €, takaisin 550 €), P-S02 (säästäisit 450 €); pyyntörungot kentittäin |
| `scenarios` | E2E-F01 (bundle rikki), F02 (poista + kumoa, 10 s), F03 (vaihesuoja), F04 (virheellinen linkki), F05 (tyhjä lomake), F14 (päivitys vaiheessa 4), F15 (vanha hinnasto), F16 (JavaScript pois), F17 (sessionStorage estetty), F18 (ei videoita etusivun latauksessa) |
| `submission` | onnistuminen, E2E-F06 (Turnstile), F07 (25 s → epävarma tila → sama submissionId), verkkovirhe, IN_PROGRESS-uusinta, F08–F12, VALIDATION, CATALOG_VERSION, tuntematon vastaus, F13 (takaisin kiitossivulta), muu yhteydenotto |
| `a11y` | axe (WCAG 2.0/2.1/2.2 A+AA + best practice) jokaisella reitillä, 404, konfiguraattori valinnoilla, bundle rikki, vaihesuoja, lomakevirheet, kalenteri, kiitos, bottom sheet (Esc + fokuksen palautus); näppäimistöpolku; reduced motion |
| `responsive` | 7 leveyttä × 8 sivua ilman vaakavieritystä; etusivun kortit allekkain (sama vasen reuna ja leveys, kasvavat yläreunat, yksi linkki kortissa); kosketuskohteet ≥ 44 px; hintapalkki ei peitä sisältöä eikä fokusta (WCAG 2.4.11); vaiheessa 4 ei kiinteää palkkia; valintakorttien teksti ei valu hinnan päälle |
| `production` | jokaisen reitin head palvelimen HTML:stä (canonical, robots, CSP, referrer), 0 CSP-rikkomusta, ei yhtään pyyntöä toiseen originiin, ei esikatselumerkintöjä; uniikit title/description ja pituudet; OG-kuvat 1200 × 630; sitemap = 6 indeksoitavaa; JSON-LD sallitut tyypit ja Offer-hinnat = näkyvät hinnat; sisäiset linkit `<a href>` |

## 4. Mitä ei automatisoitu tai ajettu tässä ympäristössä

| Asia | Syy | Miten katetaan |
|---|---|---|
| mobile-webkit (iPhone 13) | Playwrightin WebKit ei käynnisty tällä Windows-koneella | ajetaan CI:ssä (Linux) – `PW_WEBKIT=1` pakottaa paikallisesti |
| E2E-F16 `<noscript>` selaimessa | Chromiumin skriptien emulointi ei renderöi `<noscript>`-sisältöä | testi tarkistaa prerenderöidyn HTML:n; palvelusivujen luettavuus testataan selaimessa ilman JS:ää |
| Savutesti oikeaa Apps Scriptiä vastaan (TESTING §5.3) | ei Google-tunnuksia eikä claspia tällä koneella | tarkistuslista [apps-script/README.md](../apps-script/README.md) §4 |
| Turnstile oikealla widgetillä | ei Cloudflare-pääsyä | testiavaimet + palvelinpuolen testit; oikea widget savutestissä |
| Ruudunlukijat (NVDA, VoiceOver), oikeat laitteet | vaatii ihmisen | ennen julkaisua (TESTING §7, §11) |
| Lighthouse julkaistulla sivulla | ei julkaistu | GitHub Pagesissa ennen go-liveä (J14) |

## 5. Suorituskyky

| Sivu | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS | Siirto |
|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0,91 s | 15 ms | 0 | 355 kt |
| `/digimarkkinointi` | 100 | 100¹ | 100 | 100 | 1,07 s | 39 ms | 0 | 287 kt |
| `/verkkosivut` | 100 | 100 | 100 | 100 | 1,07 s | 15 ms | 0 | 339 kt |
| `/kunnon-boosti` | 100 | 100 | 100 | 100 | 0,92 s | 13 ms | 0 | 358 kt |
| `/kunnon-boosti/valitse` | 100 | 100 | 100 | 66² | 1,08 s | 37 ms | 0 | 206 kt |
| `/kunnon-boosti/yhteenveto?…` (P-B01-valinnat) | 100 | 100 | 100 | 66² | 1,07 s | 62 ms | 0 | 188 kt |
| `/yhteydenotto` | 100 | 100 | 100 | 100 | 1,07 s | 33 ms | 0 | 175 kt |

¹ 99 → 100 otsikkohierarkian korjauksen jälkeen (mitattu uudelleen). ² Konfiguraattori ja yhteenveto ovat tarkoituksella `noindex` – Lighthouse vähentää SEO-pisteitä siitä.

**Tunnetut rajoitukset:** (a) jaettu linkki konfiguraattoriin *valintoineen* (`/kunnon-boosti/valitse?v=1&…`): Performance 94, LCP 3,0 s – valinnat palautetaan URL:sta vasta hydraation jälkeen (STATE_MANAGEMENT §7, hydraatio-epäsuhdan esto), jolloin näkymä muuttuu ja kortin kuvaus muodostuu uudeksi LCP-elementiksi. Tavallinen siirtyminen palvelusivulta: LCP 1,1 s. (b) suora linkki yhteenvetoon ilman valintoja: vaihesuoja ohjaa konfiguraattoriin selaimessa, LCP 3,2 s (virheyhteenveto piirtyy ohjauksen jälkeen) – harvinainen virhepolku.

Mittaus: Lighthouse 13.7 mobiiliprofiililla (simuloitu hidas 4G, 4 × CPU), paikallinen tuotantobuild gzip-pakattuna (`serve-dist`), kolmen ajon mediaani yhden lämmittelyajon jälkeen. Windowsin sovellusvalvonta estää Playwrightin täyden Chromiumin, joten mittaus ajettiin Chromiumin headless shellillä (sama moottori kuin E2E-testeissä). Konfiguraattori ja yhteenveto ovat `noindex`-sivuja, joten Lighthousen SEO-pisteet ovat niillä odotetusti alle 100.

Budjetit (ARCHITECTURE §11): alkuperäinen JS 104 kt gzip (≤ 120 kt), CSS 4,9 kt + sivukohtainen CSS (≤ 30 kt), LCP ≤ 2,5 s, CLS ≤ 0,05, TBT ≤ 200 ms – täyttyvät kaikilla mitatuilla sivuilla tavallisella sisääntulolla; poikkeukset yllä (tunnetut rajoitukset).

## 6. Testien löytämät viat

Kaikki 13 korjattu ja jokaiselle on regressiotesti – luettelo [PHASE_3_REPORT.md](PHASE_3_REPORT.md) §4.

## 7. Ajo-ohje

```powershell
npm run validate                                  # kaikki portit järjestyksessä
npx playwright test --project=desktop-chromium    # yksi profiili
npx playwright test tests/e2e/journeys.spec.ts    # yksi sarja
npm run test:coverage                             # domain-kattavuus (raja 100 %)
```
