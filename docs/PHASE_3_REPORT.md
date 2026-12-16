# Phase 3 -raportti – toteutus

> 16.12.2026 · Tila: **osavaiheet 3.1–3.15 toteutettu siltä osin kuin ilman ulkoisia pääsyjä ja omistajien päätöksiä on mahdollista. 3.16 (julkaisu) ei ole aloitettu – vaatii erillisen kirjallisen luvan.** Mitään ei ole julkaistu, okkuva.fi:hin, DNS:ään, vanhoihin repoihin tai Google-/Cloudflare-tileihin ei ole koskettu.
> Lukijalle: Sami ja Daniel (omistajat). Yksityiskohdat: [TEST_REPORT.md](TEST_REPORT.md) (testiraportti), [DECISIONS.md](DECISIONS.md) (TP-39–TP-44 Phase 3:sta), [../apps-script/README.md](../apps-script/README.md) (backendin käyttöönotto).

## Tiivistelmä

Uusi okkuva.fi on toteutettu kokonaisuudessaan paikallisessa repositoriossa `C:\VERKKOSIVUT\Okkuva-Hades` (Phase 3:n 13 committia `main`-haarassa). Sivusto toimii päästä päähän: etusivu → palvelusivu → konfiguraattori → yhteenveto ja palaveriaika → palaveripyyntö → kiitossivu, kolmella polulla (Okkuva, Hades Design, Kunnon boosti). Hinnat lasketaan yhdellä domain-ytimellä, joka ajetaan samana selaimessa ja Apps Scriptissä; jokainen REQUIREMENTS-esimerkki (esim. P-B01 2 050 − 410 = 1 640 € + 95 €/kk) on testattu sekä yksikkötesteissä että selaimessa.

**Laatu mitattuna:** 210 yksikkö- ja integraatiotestiä (domain-kattavuus 100 %), 185 selaintestiä (desktop, mobiili ja tuotantobuild), axe 0 rikkomusta kaikilla reiteillä ja tiloissa, Lighthouse mobiili: Performance 100, Accessibility 100 ja Best Practices 100 kaikilla mitatuilla sivuilla tavallisella sisääntulolla, SEO 100 indeksoitavilla sivuilla, CLS 0 (ks. §5; tunnetut rajoitukset samassa kohdassa).

**Julkaisua estävät enää omistajien päätökset ja pääsyt**, eivät tekniset puutteet: rekisterinpitäjä ja säilytysaika, sisältöjen hyväksyntä, Turnstile- ja Apps Script -tuotantokäyttöönotto Okkuvan tileillä, GitHub-repositorion luonti sekä julkaisukriteerit J1–J15. Julkaisuportti `verify-deploy` estää tuotantojulkaisun automaattisesti, kunnes ne on kuitattu.

## 1. Osavaiheet 3.1–3.16

| # | Osavaihe | Tila | Toteutus (pääkohdat) | Commit |
|---|---|---|---|---|
| 3.1 | Tekninen perusta | ✅ | Vite 8, React 19, React Router 8, TypeScript 6 strict, Node 24; Starterista kopioitu ja muokattu build/prerender, reittirekisteri, head/JSON-LD, serve-dist, check-dist, check-secrets; ESLint-moduulirajat; CI (julkaisu pois päältä) | c601b35 |
| 3.2 | Design System | ✅ | tokenit, kolme teemaa (duo/okkuva/hades), itse isännöidyt fontit, 14 UI-komponenttia, `/_design` (vain esikatselu), kontrastitesti | c601b35 |
| 3.3 | Palvelu- ja hinnastodata | ✅ | `src/domain/catalog` (hinnasto `2026-12-v1`), ei yhtään hintaa komponenteissa | a8e266e |
| 3.4 | Hinnoittelumoottori ja jaettu ydin | ✅ | valinnat, normalisointi, validointi, hinnoittelu, palaveriaika, lähetyksen skeema; `apps-script/generated/Core.js`; 100 % haarakattavuus | a8e266e |
| 3.5 | Tilanhallinta ja reititys | ✅ | reducer, sessionStorage + URL-peili, palautusjärjestys, polunvaihto, vaihesuojat; Phase 3.14:ssä lisätty välitön tallennus sivulta poistuttaessa | 695a3f4 |
| 3.6 | Referenssit ja mediaputki | ✅ | 11 referenssiä datana, oikeusportti (tuotannossa näkyy vain vahvistettu), mediaputki AVIF/WebP + 540p/720p | d6a6b27 |
| 3.7 | Etusivu | ✅ | kolme palvelukokonaisuutta allekkain kaikilla leveyksillä (OP-30, TP-37); Phase 3.14:ssä korttilinkki saavutettavaksi (TP-43) | 14d290c |
| 3.8 | Palvelusivut | ✅ (sisältö luonnos) | Okkuva, Hades (TALOS-havainnollistus OP-31/TP-38), Kunnon boosti (esimerkkilaskelma moottorilla) | 14d290c |
| 3.9 | Konfiguraattori | ✅ | kolme polkua, bundle-ehtorivi ja OP-17, tarttuva hintapaneeli, mobiilin hintapalkki + erittely, kumoa, ristiinmyynti | 14d290c |
| 3.10 | Yhteenveto | ✅ | täysi erittely, yhteystiedot (TP-32), virheyhteenveto, vakuutukset | 14d290c |
| 3.11 | Palaverikalenteri | ✅ | APG-ruudukko, aloitusajat polun keston mukaan, aikavyöhykehuomautus | 14d290c |
| 3.12 | Apps Script ja lähetys | ✅ koodi ja testit · ⏳ oikea savutesti | putki EMAIL_BACKEND §3, sähköpostipohjat, idempotenssi, nopeusrajat, kiintiö, `sendTestEmail`, käyttöönotto-ohje; lähetyskerros (25 s, epävarma tila, IN_PROGRESS) | 586ceb7 |
| 3.13 | SEO, analytiikka, seloste | ✅ | OG-kuvat (4 × 1200 × 630), `track()` sallintalistalla (taso 0), tietosuojaseloste generoituna integraatioista, tuotantobuildin SEO/CSP-testit | 7e99248 |
| 3.14 | Kokonaistestaus | ✅ | 6 uutta selaintestisarjaa; testit löysivät 10 vikaa, kaikki korjattu (§4) | 35f6224 … bb7df05 |
| 3.15 | Tuotantovalmius | ✅ tekninen osuus · ⏳ omistajien osuus | `verify-deploy`-julkaisuportti, `release-checklist.json` (J1–J15), käyttöönotto-ohjeet | dec9922 |
| 3.16 | Julkaisu | ⛔ ei aloitettu | vaatii erillisen kirjallisen luvan (K) ja §7:n avoimet asiat | – |

Poikkeamat suunnitelmasta: osavaiheet tehtiin yhdessä paikallisessa `main`-haarassa ilman PR:iä, koska GitHub-repositoriota ei ole luotu (§6). Osavaiheiden 3.5–3.11 selaintestit kirjoitettiin osavaiheessa 3.14.

## 2. Tarkistuspisteet (sisäinen laadunvarmistus)

Toimeksiannon mukaisesti tarkistuspisteet ajettiin sisäisinä QA-pisteinä ilman pysähtymistä. Omistajien kuittaus tarvitaan silti ennen julkaisua (J5, J14).

| Piste | Sisältö | Tulos | Näyttö |
|---|---|---|---|
| **C** Design System selaimessa | teemat, komponentit, kontrastit | ✅ kaikki komponentit ja tilat kolmessa teemassa `/_design`-sivulla; kontrastitesti tokeneista vihreä; axe 0 | [qa/C-design-system-1440.jpg](qa/C-design-system-1440.jpg) |
| **E** Sisältöluonnokset | palvelukuvaukset (G-C1–G-C4, G-L5) | ⚠️ luonnokset valmiina (`src/content/copy/*.ts`, merkitty LUONNOS); faktat, joita ei ole todennettu, on jätetty pois tai merkitty. **Omistajien hyväksyntä puuttuu** (J5). Danielin FB/TikTok-osoitteet puuttuvat (G-C1, J6) | palvelusivut esikatselussa |
| **F** Konfiguraattorin käytettävyys (myös mobiili) | polut, virheet, hintapalkki | ✅ kaikki polut, virhe- ja palautumistilanteet selaintesteinä desktopilla ja mobiilissa; tässä löytyi ja korjattiin 6 käytettävyys-/saavutettavuusvikaa (§4) | [qa/F-konfiguraattori-boost-1440.jpg](qa/F-konfiguraattori-boost-1440.jpg), [qa/F-konfiguraattori-boost-390.jpg](qa/F-konfiguraattori-boost-390.jpg), [qa/F-hintaerittely-390.jpg](qa/F-hintaerittely-390.jpg) |
| **J** Julkaisukriteerit | DEPLOYMENT §6 | ⏳ tekninen osuus valmis (J14 täyttyy paikallisesti, ks. §3–§5); J1–J13 ja J15 ovat omistajien kuittauksia → `release-checklist.json` | `npm run verify:deploy` |
| **K** Kirjallinen julkaisulupa | – | ⛔ ei pyydetty eikä annettu | – |

## 3. Testit

| Taso | Määrä | Tulos |
|---|---|---|
| Yksikkö- ja integraatiotestit (Vitest) | 210 testiä, 15 tiedostoa | ✅ kaikki läpi; `src/domain/` 100 % lauseista, haaroista, funktioista ja riveistä |
| Apps Script (node:vm + valeoliot) | 20 testiä | ✅ putken jokainen vaihe ja virhekoodi, idempotenssi, nopeusrajat, kiintiö, osittainen onnistuminen, TP-19 (asiakasvahvistuksessa ei asiakkaan tekstiä), escape, `TEST_REDIRECT_TO` |
| Core.js = selaimen ydin | 5 000 arvottua valintaa × 3 polkua | ✅ identtiset tulokset (P-X01), Core.js ajan tasalla (P-X05) |
| Selaintestit (Playwright) | 185 testiä: desktop-chromium 93, mobile-chromium 75, production 17 | ✅ kaikki läpi |
| Saavutettavuus (axe, WCAG 2.2 AA + best practice) | jokainen reitti + 8 tilaa × 2 profiilia | ✅ 0 rikkomusta |
| Julkaisuportit | check-dist (preview + production), check-references, check-secrets, verify-deploy | ✅ preview läpi; tuotantojulkaisu **estyy oikein** avoimiin päätöksiin |

Tarkemmin, mitä jokainen sarja kattaa ja mitä ei automatisoitu: [TEST_REPORT.md](TEST_REPORT.md).

## 4. Phase 3:n aikana löydetyt ja korjatut viat

| # | Vika | Vaikutus | Korjaus |
|---|---|---|---|
| 1 | Etusivun kortista siirryttäessä fokus jäi `<body>`-elementtiin (View Transition + laiskasti ladattu sivu) | ruudunlukija- ja näppäimistökäyttäjä ei tiennyt sivun vaihtuneen | H1:tä odotetaan, kunnes se näkyy; fokusta ei varasteta, jos käyttäjä on jo siirtänyt sitä |
| 2 | Etusivun korttilinkin nimi ≠ näkyvä teksti (WCAG 2.5.3) | puheohjaus ei toiminut näkyvällä tekstillä | venytetty otsikkolinkki + nimeen toimintavihje (TP-43) |
| 3 | Valintakortin otsikko valui hinnan päälle (pitkät yhdyssanat) 360 px:stä desktopin kahteen sarakkeeseen | "Ajanvarauskalenteri400 €" päällekkäin | container query: kapeassa kortissa hinta otsikon alle |
| 4 | Korttien hover-nousu väreili, kun osoitin oli alareunassa | visuaalinen värinä | hover-alue ei liiku kortin mukana |
| 5 | Viimeisin valinta katosi, jos sivu päivitettiin 150 ms:n sisällä | valinnan menetys | välitön tallennus `pagehide`-tapahtumassa |
| 6 | Vertailutaulukon vierivä alue ei ollut näppäimistöllä saavutettava (WCAG 2.1.1) | taulukon oikea reuna jäi lukematta | kohdistettava alue omalla nimellä ("– vierivä taulukko", ei samaa nimeä kuin osiolla) |
| 7 | 360 px:n leveydellä palvelusivuilla 7 px vaakavieritys | sivu heilui sivusuunnassa | ruudukon `minmax(0, 1fr)` |
| 8 | Referenssikortin pitkä merkintä ylitti kortin reunan | teksti katkesi | merkinnät rivittyvät |
| 9 | Laskurin liukusäädin 32 px (tavoite 44 px) | vaikea osua mobiilissa | 44 px |
| 10 | **CLS 0,58 ja LCP 3,8 s** (Lighthouse mobiili, etusivu) – sivun CSS saapui vasta JS-chunkin mukana, ja fonttien vaihto siirsi sisältöä | sisältö hyppi latautuessa | reitin CSS prerenderöityyn HTML:ään + mittasovitetut varafontit (TP-44) → CLS 0, LCP 0,9 s |
| 11 | Apps Script kirjasi nopeusrajan ennen lähetystä | `MAIL_FAILED`-uusinta olisi saanut "liian monta pyyntöä" 2 min ajan | raja kirjataan vasta onnistuneen ilmoituksen jälkeen (TP-39) |
| 12 | Okkuvan ilmoitusviesti väitti "Asiakasvahvistus: lähetetty" ennen kuin vahvistus oli lähetetty | harhaanjohtava tieto | teksti korjattu; epäonnistumisesta lähtee erillinen viesti |
| 13 | Palvelusivulla otsikkohierarkia hyppäsi h1 → h3 | ruudunlukijan otsikkonavigointi | piilotettu h2 "Palvelut" |

## 5. Visuaalinen laatu, suorituskyky, saavutettavuus ja tietoturva

**Visuaalinen laatu.** Sivut tarkistettiin selaimessa desktopilla (1440 px) ja mobiilissa (360–430 px); kuvakaappaukset kansiossa [qa/](qa/). Automaattiset tarkistukset seitsemällä leveydellä (360–1920 px): ei vaakavieritystä, etusivun kortit allekkain ja samassa linjassa, kosketuskohteet ≥ 44 px, mobiilin hintapalkki ei peitä sisältöä eikä fokusoitua elementtiä, valintakorttien tekstit eivät mene päällekkäin.

**Suorituskyky (Lighthouse 13.7, mobiili: hidas 4G, 4 × CPU, paikallinen tuotantobuild gzipillä, kolmen ajon mediaani):**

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

Alkulatauksen JS 104 kt gzip (budjetti 120 kt), CSS 4,9 kt + sivukohtainen CSS (budjetti 30 kt). Etusivulla ei yhtään videopyyntöä ennen "Toista video" -painallusta. Mittaus tehtiin paikallisesti; julkaistun sivuston luvut mitataan uudelleen GitHub Pagesissa ennen go-liveä (J14).

**Saavutettavuus (WCAG 2.2 AA).** axe 0 rikkomusta; näppäimistöpolku koko ostopolun läpi testattu; fokus siirtyy reitinvaihdossa H1:een; virheyhteenvedot `role="alert"` ja fokus; reduced motion poistaa siirtymät ja videoesikatselut; kontrastit tokeneista testattu. Manuaalinen ruudunlukijatestaus (NVDA, VoiceOver) ja oikeat laitteet ovat vielä tekemättä (§7).

**Tietoturva ja tietosuoja.** Ei salaisuuksia repossa eikä buildissa (`check-secrets`); CSP ja referrer-policy meta-tageina, tuotannossa 0 CSP-rikkomusta; Turnstile tarkistetaan palvelimella (action + hostname); honeypot, täyttöaika, nopeusrajat (120 s / 3 per 6 h / 20 per h), idempotenssi; kaikki sähköpostin dynaaminen sisältö escapetaan ja otsikoista poistetaan rivinvaihdot; asiakasvahvistus ei sisällä mitään asiakkaan kirjoittamaa (TP-19, testattu tunnistettavilla merkkijonoilla); hinta lasketaan palvelimella uudelleen. Selaimeen tallennetaan vain valinnat, aika ja henkilötiedoton alkuperä (ei yhteystietoja – testattu). Ei analytiikkaa eikä kolmannen osapuolen pyyntöjä (testattu tuotantobuildissa); `track()` pudottaa kaiken sallintalistan ulkopuolisen.

## 6. GitHub-repositorio

**Ei luotu.** Uuden julkisen repositorion `samijturunen01/okkuva-fi` luonti vaatii suunnitelman mukaan omistajan erillisen luvan (tarkistuspiste B, G-N6), eikä lupaa ole kirjattu. Repo on valmis vietäväksi: CI-työnkulku (`.github/workflows/ci.yml`) ja julkaisutyönkulku (`deploy.yml`, pois päältä `vars.DEPLOY_ENABLED`-muuttujalla) ovat valmiina.

Kun lupa annetaan:

```powershell
gh repo create samijturunen01/okkuva-fi --public --source . --remote origin --push
```

Sen jälkeen DEPLOYMENT §2:n asetukset (main-haaran suojaus, Pages-lähde = Actions, `production`-ympäristön hyväksyjä). `DEPLOY_ENABLED` pidetään `false`-arvossa 3.16:een asti.

## 7. Paikallinen esikatselu

```powershell
cd C:\VERKKOSIVUT\Okkuva-Hades
npm ci
npm run build          # esikatselutila: noindex, lomake ei lähetä mitään
npm run preview        # http://127.0.0.1:4351/
```

Esikatselussa palaveripyyntö käy läpi saman validoinnin ja hinnan uudelleenlaskennan kuin backend, mutta mitään ei lähetetä; kiitossivulla näkyy merkintä "Esikatselu – pyyntöä ei lähetetty". Design System: `http://127.0.0.1:4351/_design`. Tuotantobuildin tarkistus PowerShellissä: ks. [../README.md](../README.md). Kaikki laatuportit: `npm run validate`.

## 8. Jäljellä olevat asiat

**Omistajien päätökset (estävät julkaisun, `release-checklist.json`):**

| Asia | Viite | Mitä tarvitaan |
|---|---|---|
| Rekisterinpitäjä, bundlen sopimusosapuoli | G-L1, J1 | päätös → `site.config.ts → privacy.controller` |
| Säilytysaika, selosteen hyväksyntä | G-N4, G-L3, J2 | päätös → `privacy.retention`; seloste generoituu |
| Okkuvan virallinen nimi | G-L2, J3 | – |
| GitHub Pagesin käyttöehtoriski | G-N1, J4 | hyväksyntä tai hosting-päätös |
| Palvelukuvausten hyväksyntä, mainonnan merkintä | G-C2–G-C4, G-L5, J5 | luonnosten läpiluku esikatselussa |
| Danielin FB- ja TikTok-osoitteet | G-C1, J6 | URL:t → `site.config.ts → danielChannels` |
| Toimitusvalmius (TALOS, ajanvaraus, verkkokauppa, maksut) | OP-07, J7 | sisäinen kuittaus |
| "Suosittu"-merkinnän peruste | OP-08, J8 | kirjaus |
| Teams-kutsut ulkoisille | G-E5, J9 | Danielin tarkistus |
| Okkuvan logo vektorina | G-A1, J12 | nyt rasteri |
| Referenssien ja videoiden oikeudet, tekstitykset | G-A2, G-A3, G-R3, G-N5, J13 | ilman niitä tuotannossa ei näy referenssejä (järjestelmä piilottaa) |

**Ulkoiset pääsyt (eivät estäneet toteutusta, estävät julkaisun):**

| Asia | Tila |
|---|---|
| Cloudflare: Turnstile-widgetit (esikatselu + tuotanto) | ei tunnuksia koneella (`~/.hades-design/cloudflare.env` puuttuu) → ohje [apps-script/README.md](../apps-script/README.md) §2 |
| Apps Script -testiprojekti + savutesti oikeaa backendia vastaan | clasp ei asennettu, ei Google-tunnuksia → tarkistuslista apps-script/README §4 |
| Apps Script -tuotantoprojekti Okkuvan tilillä (Daniel) | G-N7, J10 |
| GitHub-repositorio | lupa puuttuu (§6) |

**Testaus, joka vaatii ihmisen tai muun ympäristön:** manuaalinen ruudunlukijatestaus (NVDA + VoiceOver), oikeat laitteet (iPhone Safari, Android Chrome), mobile-WebKit-profiili (ei käynnisty tällä Windows-koneella – ajetaan CI:ssä), savutesti oikeaa Apps Scriptiä vastaan, Lighthouse julkaistulla sivulla, omistajien hyväksymistestaus (TESTING §11).

**Myöhemmät (eivät estä):** G-A4, G-A6, G-TA9, G-N2, G-N3, G-N9, G-N10 (analytiikan taso 1), TALOS-havainnollistuksen animaatio.

## 9. Tuotantovalmius

**Tekninen valmius: valmis julkaisuun**, kun ulkoiset palvelut on kytketty. Koodi, testit, julkaisuportit ja ohjeet ovat valmiita; viimeinen paikallinen ajo: lint, tyypit, 210 yksikkötestiä, 185 selaintestiä, check-dist (molemmat tilat), check-references, check-secrets vihreinä.

**Liiketoiminnallinen valmius: ei vielä.** `npm run verify:deploy` tuotantobuildille estää julkaisun 20 syyllä – kaikki ovat §8:n omistajapäätöksiä tai ulkoisia kytkentöjä (rekisterinpitäjä, säilytysaika, lomakkeen endpoint, Turnstile-avain, Apps Scriptin terveystarkistus, J1–J15). Tuotannossa ei myöskään näy yhtään referenssiä ennen oikeuksien vahvistamista.

**Ehdotettu järjestys julkaisuun:** (1) lupa GitHub-repoon → push ja CI; (2) Cloudflare-pääsy → Turnstile-widgetit; (3) Apps Script -testiprojekti → savutesti esikatselusta; (4) sisältöjen ja selosteen hyväksyntä, rekisterinpitäjä ja säilytysaika; (5) Daniel: tuotantoprojekti ja `sendTestEmail`; (6) omistajien UAT esikatselussa; (7) `release-checklist.json` kuitattu → `verify-deploy` vihreä; (8) kirjallinen julkaisulupa → 3.16.
