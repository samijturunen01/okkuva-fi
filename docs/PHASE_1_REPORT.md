# Phase 1 Report – Discovery & Material Audit

> 14.12.2026 · Tila: **hyväksytty** (omistajat, 14.12.2026; päätökset kirjattu [DECISIONS.md](DECISIONS.md) §1). Raportin sisältö on säilytetty Phase 1:n mukaisena.

## 1. Tarkastetut lähteet

| Lähde | Sijainti | Oletushaara | Tarkastettu commit | Teknologia | Pääsy |
|---|---|---|---|---|---|
| Okkuva | https://github.com/samijturunen01/okkuva (julkinen) | `main` | `83e1b82a80b83030a3c47c7bf69ec356bb5cc730` (5.11.2026) | React 19.2 + Vite 8.2 + React Router 7.18, JavaScript, puhdas CSS, prerender, GitHub Pages, Apps Script + reCAPTCHA v3 | OK |
| Hades Design | https://github.com/samijturunen01/hadesdesign (julkinen); paikallinen klooni `C:\VERKKOSIVUT\JULKAISTUT VERKKOSIVUT\Hades Design` samassa commitissa | `main` (+ `redesign` `dce81d8`, `conversion-first-redesign` `29b6b68`) | `61cec99ca19d48589d77a3b94bf4dee5d3a7ecf6` (11.12.2026) | React 19.3 + Vite 8.3 + React Router 8.4, TypeScript 6, prerender, fi/en, GitHub Pages, Apps Script + reCAPTCHA v3 | OK |
| Pielisen Lumo | https://github.com/samijturunen01/pielisen-lumo (yksityinen) | `main` | `65a403bbd0439b159847fdcad08880aab5ef5703` (27.9.2026) | Express + React + Radix/shadcn + Drizzle | OK |
| Kuljetus Jumppanen | https://github.com/samijturunen01/kuljetus-jumppanen (julkinen) | `main` | `81d590f71a4e78bae8dd962d498326a9229fc5c7` (25.10.2026) | React 18 + Vite 6 | OK |
| Starter | `C:\VERKKOSIVUT\Starter` (ei etärepositoriota) | `main` | `bb74893a1b6dfe5169813ecb75bc458877ce8b31` (v2.5.0, 10.12.2026) | React 19.3, Vite 8.4, RR 7.18, TS 6, Tailwind 4, GSAP, Vitest, Playwright | OK |
| TALOS | `C:\VERKKOSIVUT\Talos` = https://github.com/hades-design-fi/talos (yksityinen) | `main` | `ab00626e162545bc87f0d791cc198166dc055190` (11.12.2026) | Node 24, TypeScript, GitHub Actions, Meta Graph API, Anthropic API | OK (dokumentaatio; `.env` jätettiin avaamatta) |
| Ajanvarausalusta (metatiedot) | https://github.com/samijturunen01/booking-platform (yksityinen) | `main` | `PROGRESS.md` luettu API:lla | TypeScript, Supabase | OK |
| Julkaistut sivustot | okkuva.fi, hadesdesign.fi, pielisenlumo.net, kuljetusjumppanen.fi | – | – | HTTP 200, GitHub Pages; okkuva.fi ja hadesdesign.fi = repojen HEAD (Actions-deployt onnistuneet) | OK |
| DNS (julkiset kyselyt) | okkuva.fi, hadesdesign.fi | – | – | Cloudflare NS; okkuva.fi ilman MX:ää | OK |

Muut: GitHub-tilin ~40 `*-demo`-repositoriota (konseptidemoja, ei referenssejä), `hades-design-fi/talos-test-site`, paikallinen haku UGC-materiaalista ja logojen lähdetiedostoista. Puuttuvia käyttöoikeuksia ei ollut. Google Drive -liitin ei ole valtuutettu tässä ympäristössä; sitä ei tarvittu, mutta jos materiaaleja (esim. logon lähdetiedosto, alkuperäiset videot) on Drivessa, ne jäivät tarkastamatta.

Repositoriot kloonattiin vain luettaviksi väliaikaishakemistoon; alkuperäisiin repositorioihin, Starteriin, TALOSiin, sivustoihin tai DNS:ään ei tehty muutoksia (Starterin, TALOSin ja paikallisen Hades-kloonin `git status` puhdas tarkastuksen jälkeen).

## 2. Keskeiset havainnot

1. **Okkuvan nykyinen sivusto on Danielin henkilöbrändi** (10/2026 alkaen), joka myy kaupallisia videoyhteistyöitä ilman julkista hinnastoa. Uuden konseptin "digimarkkinointi" (kaupallinen yhteistyö + UGC) on sisällöllisesti uusi.
2. **Referenssit ovat ohuet uusissa kategorioissa:** kaupallinen yhteistyö 0, UGC 0, bundle 0, ylläpito/TALOS 0 todennettua asiakasreferenssiä. Vahvimmat Okkuva-näytöt ovat Danielin omat videot (Pulla Puoti 902 000 näyttöä) ja VisitKarelia-tilaustyö (> 1 milj. näyttöä, vahvistamatta). Hadesilla 3 verkkosivureferenssiä, joista yksi on Okkuva itse.
3. **Brändit jakavat lämpimän oranssin aksentin ja saman liikekielen,** mutta pohjasävy (vaalea vs. tumma) ja display-fontit (groteski vs. serif) ovat vastakkaiset. Okkuvan logo on vain rasterina.
4. **Starter tarjoaa vahvan teknisen perustan** (prerender, SEO, saavutettava lomakelogiikka, Turnstile, Apps Script -runko testeineen, CI/CD-portit, kuvaputki), mutta konfiguraattori, hinnoittelumoottori, palaveriajan valinta, vahvistussähköposti ja videoputki on rakennettava.
5. **TALOS on teknisesti valmis ensimmäiselle asiakkaalle, mutta ei tuotannossa:** Meta App Review kesken (lähetetty 11.12.2026), ei yhtään asiakasta, vaatii Starter 2.5 -pohjaisen sivuston.
6. **okkuva.fi:llä ei ole tietosuojaselostetta** eikä domain-sähköpostia.

Tarkemmin: [BRAND_AUDIT.md](BRAND_AUDIT.md), [ASSET_INVENTORY.md](ASSET_INVENTORY.md), [CONTENT_AUDIT.md](CONTENT_AUDIT.md), [TECHNICAL_REUSE_AUDIT.md](TECHNICAL_REUSE_AUDIT.md), [GAP_ANALYSIS.md](GAP_ANALYSIS.md).

## 3. Merkittävimmät riskit

| Riski | Taso | Viite |
|---|---|---|
| Videoiden käyttöoikeudet (esiintyjät, tilaustyöasiakkaat, **musiikki**) omalla sivustolla | Korkea | G-A3 |
| Referenssien puute uusissa kategorioissa; Danielin omien videoiden esittäminen asiakastöinä olisi harhaanjohtavaa | Korkea | G-R6, CONTENT_AUDIT §3 |
| TALOSin esittäminen valmiina ennen tuotantoa | Korkea | G-TA1–G-TA2, G-TA8 |
| Epäselvä rekisterinpitäjä/sopimusosapuoli kahden yrityksen sivustolla | Korkea | G-L1 |
| hadesdesign.fi:n ja okkuva.fi:n hakunäkyvyys ja Metan tietosuojaseloste-URL:t muutoksessa | Keskitaso | G-S1, G-S3, G-L6 |
| Videoiden suorituskyky (131 Mt, 4,5–13,3 Mt/video) | Keskitaso | G-T1 |
| Hinnan manipulointi ja vahvistusviestin väärinkäyttö | Keskitaso (tunnettu ratkaisu) | G-T3, G-T5 |
| Analytiikka vs. suostumus | Keskitaso | G-T4 |
| Myytävien lisäpalveluiden (ajanvaraus, verkkokauppa, maksut) toimituskyky | Keskitaso (liiketoiminta) | G-D1–G-D2 |

## 4. Valmius siirtyä Phase 2:een

**Kyllä, ehdollisesti.** Phase 1:n Definition of Done täyttyy ([ROADMAP.md](ROADMAP.md)). Phase 2 voidaan aloittaa, kun omistajat ovat hyväksyneet Phase 1:n. Arkkitehtuurin kannalta ratkaisevat päätökset (G-L1, G-S1, G-S3, G-E1–G-E3, G-T4, G-T1) kannattaa tehdä Phase 2:n alussa; hinnoittelun tulkinnat (G-P1–G-P13) ennen konfiguraattorin suunnittelua. Materiaali- ja oikeuskysymykset (G-A, G-R) eivät estä Phase 2:ta, mutta estävät julkaisun.

## 5. Luodut dokumentit

`C:\VERKKOSIVUT\Okkuva-Hades\docs\`: PROJECT_BRIEF.md, REQUIREMENTS.md, ROADMAP.md, BRAND_AUDIT.md, ASSET_INVENTORY.md, CONTENT_AUDIT.md, TECHNICAL_REUSE_AUDIT.md, GAP_ANALYSIS.md, PHASE_1_REPORT.md.
