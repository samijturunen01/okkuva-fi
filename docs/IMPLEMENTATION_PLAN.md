# Phase 3 – Toteutussuunnitelma

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Phase 3 alkaa vasta omistajan hyväksyttyä Phase 2:n. Tämä suunnitelma on tarkoitettu niin yksityiskohtaiseksi, ettei toteutuksen aikana tarvitse tehdä uusia arkkitehtuuripäätöksiä; jos sellainen kuitenkin tulee vastaan, se kirjataan [DECISIONS.md](DECISIONS.md):hen uutena TP-päätöksenä ennen toteutusta.

## 1. Toimintatapa

- **Yksi osavaihe kerrallaan**, kukin omassa haarassa (`phase3/NN-nimi`) ja PR:ssä `main`iin; PR yhdistetään vasta, kun osavaiheen hyväksymiskriteerit täyttyvät ja CI on vihreä.
- **Osavaiheen valmis-määritelmä (DoD):** toteutus + testit + dokumentaation päivitys (jos poikkeama suunnitelmasta) + lyhyt raportti (mitä tehtiin, testitulokset, avoimet asiat).
- **Omistajan tarkistuspisteet** (§2) pysäyttävät etenemisen, kunnes omistaja on kuitannut.
- **Ei julkaisua** ennen osavaihetta 3.16 ja sen erillistä lupaa. `vars.DEPLOY_ENABLED` pysyy `false` siihen asti (esikatselu julkaistaan erillisellä, esikatselutilaan lukitulla työnkululla vasta omistajan luvalla).
- Vanhoihin projekteihin (okkuva, hadesdesign, Starter, TALOS, ajanvarausalusta) ei kosketa; Starterista **kopioidaan** tiedostoja uuteen repoon.

## 2. Edellytykset ja omistajan tarkistuspisteet

| Kohta | Mitä tarvitaan | Ennen osavaihetta |
|---|---|---|
| A | Phase 2:n hyväksyntä | 3.1 |
| B | Lupa uuden julkisen GitHub-repositorion luontiin (`samijturunen01/okkuva-fi`) ja CI:n käyttöön | 3.1 (paikallinen työ voi alkaa ilman) |
| C | **Katselmointi:** Design System selaimessa (teemat, komponentit, kontrastit) | 3.7 |
| D | Materiaalien oikeustilanne ja mediatiedostot (videot, kuvakaappaukset, logo) | 3.6 (paikkamerkeillä voi edetä) |
| E | **Sisältöluonnosten hyväksyntä** (palvelukuvaukset G-C1–G-C4, G-L5) | 3.8:n valmistuminen |
| F | **Käytettävyyskatselmointi:** konfiguraattori esikatselussa (myös mobiili) | 3.10 |
| G | Cloudflare-pääsy Turnstile-widgetille; esikatselun julkaisulupa | 3.12 |
| H | Danielin osallistuminen: Apps Script -tuotantoprojekti Okkuvan tilillä | 3.15 |
| I | Rekisterinpitäjä (G-L1) ja säilytysajat (G-N4) selosteeseen | 3.13:n valmistuminen |
| J | **Julkaisukriteerien läpikäynti** ([DEPLOYMENT.md](DEPLOYMENT.md) §6) | 3.16 |
| K | **Erillinen kirjallinen julkaisulupa** | 3.16 |

## 3. Järjestys ja riippuvuudet

Toimeksiannon ehdottamaa järjestystä on muutettu yhdessä kohdassa: **referenssijärjestelmä ja mediaputki (3.6) siirretty ennen etusivua**, koska etusivu (3.7) näyttää referenssit kategorioittain ja tarvitsee niiden tietolähteen, suodatuksen ja videokortit. Lisäksi tilanhallintaan (3.5) on yhdistetty ostopolun reitityksen runko, koska vaihesuojat ja URL-peili ovat osa tilaa. Palaverikalenterin domain-säännöt toteutetaan osavaiheessa 3.4 (jaetun ytimen osana), käyttöliittymä osavaiheessa 3.11.

```mermaid
flowchart LR
  P1[3.1 Perusta] --> P2[3.2 Design System]
  P1 --> P3[3.3 Palvelu- ja hinnastodata]
  P3 --> P4[3.4 Hinnoittelumoottori + Core.js + kalenterisäännöt]
  P4 --> P5[3.5 Tila + reititys]
  P2 --> P6[3.6 Referenssit + media]
  P5 --> P6
  P2 --> P7[3.7 Etusivu]
  P6 --> P7
  P7 --> P8[3.8 Palvelusivut]
  P5 --> P9[3.9 Konfiguraattori]
  P8 --> P9
  P9 --> P10[3.10 Yhteenveto]
  P10 --> P11[3.11 Kalenteri-UI]
  P4 --> P12[3.12 Apps Script + lähetys]
  P11 --> P12
  P12 --> P13[3.13 SEO + analytiikka + seloste]
  P13 --> P14[3.14 Kokonaistestaus]
  P14 --> P15[3.15 Tuotantovalmius]
  P15 --> P16[3.16 Julkaisu]
```

## 4. Osavaiheet

### 3.1 Projektin tekninen perusta

- **Tavoite:** toimiva, testattu tyhjä sovellusrunko, joka prerenderöi GitHub Pages -yhteensopivasti.
- **Riippuvuudet:** A (B CI:tä varten).
- **Toteutettavat:** `git init`; `package.json` (Node 24, React 19, Vite 8, TS 6, React Router 8 – varapolku 7.18, TP-02), lukitus; Starterista kopioidaan ja muokataan S1 (tsconfig), S2 (vite.config, asemakirjainkorjaus, ei Tailwindia), S3 (build/prerender/entry-server), S4 (reittirekisteri ilman nav-pakkoa, kentät `theme`, `step`, `pathId`, `guard`, `analyticsName`), S5 (head/JSON-LD), S6 (`preview`-tila), S7 (serve-dist), S14 (check-secrets), S15 (check-dist muokattuna), S18 (SkipLink, Main, RouteAnnouncer, ScrollManager), S20 (Vitest); ESLint-moduulirajat (ARCHITECTURE §4); `site.config.ts`; `ci.yml` (deploy pois päältä); tyhjät sivut kaikille reiteille + 404 + ohjaussivut (SEO_ANALYTICS §4).
- **Testit:** reittirekisterin testit, registry-purity, build tuottaa `x.html` + `x/index.html` jokaiselle reitille, 404.html, ohjaussivut; check-dist; Playwright-savutesti (jokainen reitti 200, 404 → 404).
- **Hyväksymiskriteerit:** `npm run validate` vihreä paikallisesti (ja CI:ssä, jos B); suora URL jokaiseen reittiin toimii `serve-dist`issä; esikatselubuild on noindex; ei Starter-pakettikäsitteitä (Hermes/Apollo/Zeus) eikä esimerkki-UI:ta.

### 3.2 Design System

- **Tavoite:** tokenit, teemat ja perus-UI-komponentit valmiina ja katselmoitavissa.
- **Riippuvuudet:** 3.1.
- **Toteutettavat:** `tokens.css`, `themes.css` (duo/okkuva/hades + `data-surface`), `base.css`, `typography.css`, `motion.css` (reduced motion), fontit (TP-35; `tnum`-varmistus), ikonit, logot ja yhteismerkki (Okkuva väliaikaisesti rasterina, G-A1; favicon ja ikonit oikeisiin kokoihin, G-A5); `ui/`-komponentit: Button, Badge, ChoiceCard (radio/checkbox, kaikki tilat), QuantityStepper, Notice, ErrorSummary, Field, ProgressSteps, Sheet (dialog), Spinner, Skeleton, Price (muotoilu); kehityskäyttöön suojattu `/_design`-reitti (vain development-buildissa, ei prerenderöidä tuotantoon) komponenttien katselmointiin kaikissa teemoissa.
- **Testit:** tokenikontrastit (DESIGN_SYSTEM §2.4) yksikkötestinä; axe `/_design`-sivulla; näppäimistö ChoiceCardille ja Stepperille; reduced motion.
- **Hyväksymiskriteerit:** kaikki DESIGN_SYSTEM §6:n komponentit ja tilat näkyvät kolmessa teemassa; kontrastitesti vihreä; **omistajan katselmointi C kuitattu**.

### 3.3 Keskitetyt palvelu- ja hinnastotiedot

- **Tavoite:** yksi tyypitetty hinnasto ja palveluiden metatiedot.
- **Riippuvuudet:** 3.1.
- **Toteutettavat:** `src/domain/catalog/` (PRICING_ENGINE §2: tunnisteet, nimet, ryhmät, kind, sentit, discountable, rajat, tasot, bundle, palaverikestot, versio `2026-12-v1`), `CHANGELOG.md`; `src/content/copy/services.ts` (palveluiden nimet, lyhyet kuvaukset luonnoksina, mikrokopiot, virheviestit – UX_FLOW, EMAIL_BACKEND §4.2).
- **Testit:** hinnaston eheys (jokainen hinta = REQUIREMENTS v2:n taulukot; testi listaa hinnat eksplisiittisesti), tunnisteiden yksilöllisyys.
- **Hyväksymiskriteerit:** kaikki REQUIREMENTS §4–§7 hinnat ja säännöt koneellisessa muodossa; ei yhtään hintaa komponenteissa.

### 3.4 Hinnoittelumoottori, valintalogiikka ja jaettu ydin

- **Tavoite:** käyttöliittymästä riippumaton, täysin testattu domain-ydin ja sen Apps Script -paketti.
- **Riippuvuudet:** 3.3.
- **Toteutettavat:** `selection/` (tyypit, oletukset, normalize, validate, project, codec), `pricing/` (price, money, format, performanceFee), `booking/` (rules, civil-date, bookingWindow, validateSlot, format), `submission/` (kenttäsäännöt TP-32, payload-skeema); `scripts/build-core.mjs` → `apps-script/generated/Core.js`.
- **Testit:** kaikki P-, B- ja invarianttitestit (TESTING §3); Core.js-synkronointi ja vm-yhtäläisyys (TESTING §4.1).
- **Hyväksymiskriteerit:** 100 % haarakattavuus `domain/`-kansiossa; P-U04 = 750 € ja P-B01 = 2 050 / −410 / 1 640 / 95 €/kk; Core.js tuottaa identtiset tulokset.

### 3.5 Tilanhallinta ja ostopolun reititys

- **Tavoite:** valintatila, säilytys ja vaiheiden välinen navigointi toimivat ilman lopullista UI:ta.
- **Riippuvuudet:** 3.4.
- **Toteutettavat:** `ConfiguratorProvider` (reducer, notices, undo), `BookingDraftProvider` (vain muisti), persistence (sessionStorage-avaimet, URL-peili replaceStatella, palautusjärjestys, migraatiot), `OriginTracker`, vaihesuojat, polunvaihtohelper (aktivoitu/lepäävä-diff), fokus ja ilmoitukset reitinvaihdossa, teeman vaihto View Transitionilla (STATE_MANAGEMENT kokonaisuudessaan).
- **Testit:** reducer, koodekki, palautus (TESTING §4.5), tallennuksen tietosuojatesti (§4.6), Playwright: takaisin/eteenpäin, päivitys, suorat linkit, vaihesuojat (E2E-F03, F04, F13–F15, F17).
- **Hyväksymiskriteerit:** STATE_MANAGEMENT §6.3:n taulukon jokainen rivi testattu; ei henkilötietoja selaintallennuksessa.

### 3.6 Referenssijärjestelmä ja mediaputki

- **Tavoite:** referenssit datana, suodatus, oikeusportti ja optimoitu media.
- **Riippuvuudet:** 3.2, 3.5 (D materiaaleille).
- **Toteutettavat:** `references.ts` + tyypit + suodattimet + `check-references` (R1–R10); `process-images.mjs` (S21), `process-videos.mjs` (O1 laajennettuna, REFERENCE_SYSTEM §7.2), `mediaUrl()`/`MEDIA_BASE_URL`; komponentit SiteReferenceCard, VideoCard (esikatseluehdot, yksi kerrallaan), VideoDialog (lazy chunk), ReferenceShowcase (kategoriat, tyhjien piilotus); lähtöinventaario (REFERENCE_SYSTEM §6) tilassa `draft`/`ready`.
- **Testit:** REFERENCE_SYSTEM §9; E2E-F18; kokobudjetit.
- **Hyväksymiskriteerit:** tuotantobuild ei näytä yhtään vahvistamatonta referenssiä; esikatselussa merkintä "Oikeudet vahvistamatta"; etusivun latauksessa ei `.mp4`-pyyntöjä.

### 3.7 Etusivu

- **Tavoite:** vaihe 1 wireframen 01 mukaisesti.
- **Riippuvuudet:** 3.2, 3.6, C.
- **Toteutettavat:** yhteismerkki, H1 + ohjeviiva, PathPortals (kolme palvelukokonaisuutta **allekkain kaikilla leveyksillä**, täysleveinä brändipinnoilla; ≥ 1024 px kortin sisällä teksti 5/12 | visuaali 7/12, kapeammilla pystysuunnassa; Kunnon boostissa brändipaneelit rinnakkain; koko kortti yksi linkki; View Transition -nimet – OP-30, TP-37, DESIGN_SYSTEM §6.2), ReferenceShowcase, Footer (yritystiedot, tietosuojaseloste, muu yhteydenotto), etusivun head/JSON-LD.
- **Testit:** järjestys ja linkit, ei `nav`-valikkoa, axe, responsiivisuus 360–1920; **korttien sijoittelu:** jokaisella leveydellä (360, 768, 1024, 1440, 1920) kolmen kortin vasen reuna ja leveys ovat samat ja yläreunat kasvavat järjestyksessä Okkuva → Hades → Kunnon boosti (ei rinnakkaisia kortteja); referenssiosio alkaa vasta kolmannen kortin jälkeen; kortin sisällä ei sisäkkäisiä interaktiivisia elementtejä; Lighthouse.
- **Hyväksymiskriteerit:** wireframe 01 (desktop + mobiili) toteutunut – palvelukokonaisuudet allekkain kaikilla leveyksillä (R-P1.7); Lighthouse mobiili ≥ 90.

### 3.8 Palveluiden esittelynäkymät

- **Tavoite:** vaihe 2 kaikille kolmelle polulle (wireframet 02a–02c).
- **Riippuvuudet:** 3.7; sisältö E.
- **Toteutettavat:** OkkuvaIntro (vertailu, hinnoittelun selitys, ViewsCalculator), HadesIntro (TalosExplainer: sanatarkka pääviesti, kolmivaiheinen ennen/jälkeen-havainnollistus yhdestä esimerkkidatasta, päivittyvät sisällöt, hyödyt, "sisältyy ylläpitoon" – ei upotusvertailua, OP-31, DESIGN_SYSTEM §6.14; ylläpidon sisältö), BoostIntro (esimerkkilaskelma moottorista, koskee/ei koske), ristiinmyyntibannerit, mobiilin kiinteä CTA-palkki; sisältöluonnokset `content/copy/` (omat tekstit, ei hadesdesign.fi:n kopioita).
- **Testit:** esimerkkilaskelma = P-B01 (laskettu moottorilla, ei kovakoodattu); laskuri ei muuta tilaa (P-T06); axe; SEO-metatiedot.
- **Hyväksymiskriteerit:** wireframet 02a–02c toteutuneet; **sisältöluonnokset hyväksytty (E)**; ei pilotti- tai "tulossa"-merkintöjä eikä todentamattomia väitteitä; TALOS-tekstit vastaavat faktapohjaa ([UX_FLOW.md](UX_FLOW.md) §3.2.1). Animaatio (DESIGN_SYSTEM §6.14) ei ole osavaiheen edellytys.

### 3.9 Palvelukonfiguraattori

- **Tavoite:** vaihe 3 kaikille poluille (wireframet 03a–03d).
- **Riippuvuudet:** 3.5, 3.8.
- **Toteutettavat:** osiot kullekin polulle (UX_FLOW §4), SummaryPanel (sticky), MobilePriceBar + bottom sheet, BundleStatus, CrossSell (lepäävät valinnat ja laskettu säästö), ryhmäpoisto + kumoa, ilmoitukset, `avaa`-vieritys, referenssipaneeli valinnoille, virheyhteenveto "Jatka"-painalluksessa.
- **Testit:** E2E-O1…B1 vaiheisiin 3 asti, E2E-X1, E2E-F01, F02; alapalkin fokustesti (TESTING §6); axe kaikissa tiloissa; näppäimistöpolut.
- **Hyväksymiskriteerit:** jokainen P-testitapaus toistettavissa käyttöliittymässä samoin summin; ei esivalittuja maksullisia valintoja; **käytettävyyskatselmointi F kuitattu**.

### 3.10 Palveluyhteenveto

- **Tavoite:** vaiheen 4 yhteenveto-osa ja sivun rakenne (wireframe 04).
- **Riippuvuudet:** 3.9.
- **Toteutettavat:** PriceBreakdown (täysi erittely, alennus, kuukausimaksut, ehdollinen lisälaskutus, huomautukset), sticky-kooste, "Muokkaa valintoja", ContactFields (TP-32; Starter S8 -logiikka), vakuutukset, tietosuojaviite.
- **Testit:** lomakevalidointi (E2E-F05), yhteystiedot säilyvät vaiheiden 3 ↔ 4 välillä, päivitys tyhjentää yhteystiedot (E2E-F14).
- **Hyväksymiskriteerit:** R-P4.1–R-P4.4 täyttyvät; toistuva syöttö ei tarpeen (WCAG 3.3.7).

### 3.11 Palaverikalenteri

- **Tavoite:** päivän ja aloitusajan valinta (BOOKING_REQUEST §4).
- **Riippuvuudet:** 3.10 (säännöt 3.4:ssä).
- **Toteutettavat:** CalendarGrid (APG-ruudukko), TimeSlots (radiot), SlotSummary (aria-live), aikavyöhykehuomautus, vanhentuneen ajan käsittely.
- **Testit:** B-01…B-18 käyttöliittymätasolla kiinnitetyllä kellolla, näppäimistö (B-17), ruudunlukijan nimet, mobiili 7 × 44 px.
- **Hyväksymiskriteerit:** sunnuntait estetty, pyhät sallittu, ikkuna huomisesta +30 pv, klo 18.00 bundle = 18.00–19.30.

### 3.12 Apps Script, sähköpostit ja lähetys

- **Tavoite:** palaveripyyntö ja muu yhteydenotto toimivat päästä päähän testiprojektia vastaan.
- **Riippuvuudet:** 3.4, 3.11; G.
- **Toteutettavat:** `apps-script/` (Code, Config, RateLimit, Templates, appsscript.json; EMAIL_BACKEND kokonaisuudessaan), clasp-konfiguraatio testi/tuotanto, Turnstile-widget (Starter S11-CLI), lähetyskerros (S9 laajennettuna: submissionId, aikakatkaisu, epävarma tila, IN_PROGRESS), SuccessPage (kuitti), OtherContactPage (`kind: contact`).
- **Testit:** Apps Script -yksikkötestit (EMAIL_BACKEND §14), Turnstile-testiavaimet, E2E-F06…F12, savutesti testiprojektia vastaan (TESTING §5.3).
- **Hyväksymiskriteerit:** molemmat viestit saapuvat testiosoitteeseen oikealla sisällöllä; asiakasvahvistuksessa ei mitään asiakkaan kirjoittamaa; kaksoislähetys tuottaa yhden viestiparin.

### 3.13 SEO, analytiikka ja tietosuojaseloste

- **Tavoite:** hakukonevalmius, tason 0 mittaus ja seloste.
- **Riippuvuudet:** 3.12; I.
- **Toteutettavat:** metatiedot ja OG-kuvat (O9, kolme teemaa), JSON-LD (SEO_ANALYTICS §3), sitemap/robots, vanhojen URL:ien ohjaussivut (lopulliset), CSP- ja referrer-metat (SECURITY_PRIVACY §4), `track()`-adapteri (taso 0 = no-op + alkuperämetatieto backendiin; taso 1 valmiina mutta pois päältä), PrivacyNotice (S25, rekisterinpitäjä konfiguraatiosta).
- **Testit:** TESTING §8, §4.7; CSP-savutesti.
- **Hyväksymiskriteerit:** SEO-testit vihreät; ei kolmannen osapuolen analytiikkapyyntöjä; seloste vastaa toteutettuja integraatioita.

### 3.14 Kokonaisvaltainen testaus

- **Tavoite:** koko TESTING-strategia ajettu ja korjaukset tehty.
- **Riippuvuudet:** 3.1–3.13.
- **Toteutettavat:** puuttuvat E2E-skenaariot, mobiili-WebKit, Lighthouse-budjetit, manuaalinen ruudunlukija- ja laitetestaus, regressiokorjaukset, testiraportti.
- **Hyväksymiskriteerit:** TESTING §10:n kaikki portit vihreät; 0 axe-rikkomusta; budjetit täyttyvät; testiraportti omistajille.

### 3.15 Tuotantovalmiuden tarkastus

- **Tavoite:** julkaisukriteerit (DEPLOYMENT §6) läpikäyty.
- **Riippuvuudet:** 3.14; H, I, J.
- **Toteutettavat:** tuotannon Apps Script -projekti Okkuvan tilillä (Daniel), tuotannon Turnstile-widget, `release-checklist.json` kuittauksineen, esikatselun UAT (TESTING §11), domain-vahvistus GitHubissa, DNS-tarkistus (vain luku), go-live- ja palautusohjeen läpikäynti, rajojen ja kiintiöiden uudelleentarkistus.
- **Hyväksymiskriteerit:** kaikki kovat kriteerit kuitattu tai omistajien kirjallisesti hyväksymiä poikkeuksia; materiaalikohtaiset puutteet poistettu sisällöstä.

### 3.16 Julkaisu (vain erillisellä luvalla)

- **Tavoite:** okkuva.fi uudella sivustolla.
- **Riippuvuudet:** 3.15; K.
- **Toteutettavat:** DEPLOYMENT §5.2 vaiheet; Search Console; ensimmäisen viikon seuranta; 4 viikon jälkeen (luvalla) vanhan repon arkistointi ja vanhan backendin alasajo.
- **Hyväksymiskriteerit:** tuotannossa oikea palaveripyyntö kulkenut; vanhat URL:t ohjautuvat; palautuspolku dokumentoitu ja testattu; omistajat kuittaavat julkaisun.

## 5. Toteutuksen riskit

| Riski | Vaikutus | Hallinta |
|---|---|---|
| React Router 8 ja Starterin reitityskoodi eivät sovi yhteen | 3.1 viivästyy | varapolku 7.18 (TP-02) |
| Sisältöä (G-C1–G-C4) ei saada ajoissa | 3.8 ei valmistu | luonnokset merkittyinä; rakenne ei riipu tekstistä |
| Videoiden oikeuksia ei saada | referenssiosio ohut | järjestelmä piilottaa tyhjät kategoriat; julkaisu silti mahdollinen |
| Apps Scriptin kuluttajakiintiö (100 vastaanottajaa/vrk) | > 50 pyyntöä/vrk ei mahdu | kiintiövaroitus, varaohje; Workspace vaatisi omistajan päätöksen |
| Meta App Review viivästyy | TALOS ei toimitettavissa | julkaisukriteeri J7 – omistajat päättävät ajoituksesta |
| GitHub Pagesin ehdot | sivusto voidaan rajoittaa | J4, siirtopolku valmiina |
