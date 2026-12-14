# Technical Reuse Audit – Starter ja vanhat projektit

> Phase 1 -dokumentti · 14.12.2026. Lähdekoodista todennettu.
> **Starter:** `C:\VERKKOSIVUT\Starter`, paikallinen repositorio **ilman etärepositoriota**, `main` @ `bb74893a1b6dfe5169813ecb75bc458877ce8b31` (v2.5.0, 10.12.2026), työpuu puhdas. Paketti `hades-design-starter`, Node ≥ 24.
> **okkuva** `83e1b82` (React 19.2, Vite 8.2, React Router 7.18, **JavaScript**, puhdas CSS). **hadesdesign** `61cec99` (React 19.3, Vite 8.3, **React Router 8.4**, TypeScript 6, puhdas CSS).
> Koodia ei ole kopioitu eikä refaktoroitu. Luokitus: **REUSE** (lähes sellaisenaan) · **ADAPT** (muokattuna) · **REBUILD** (rakennetaan uudelleen) · **N/A** (ei sovellu).
> **Phase 2 -huomio (14.12.2026):** auditointi on voimassa sellaisenaan; Phase 2:n hyödyntämispäätökset ja Starter-komponenttien lopullinen käyttö: [ARCHITECTURE.md](ARCHITECTURE.md) §9. Vaatimusviittaukset päivitetty REQUIREMENTS.md v2:n tunnisteisiin.

## 1. Lähtökohta

Starter on **monisivuisten Hermes/Apollo/Zeus-asiakassivustojen tekninen perusta** (`package.json` description: "Not a visual template"). Se on hyvin testattu (Vitest-yksikkötestit, Playwright desktop/mobile/production-preview, axe WCAG 2.2 AA, Lighthouse 100 omien mittaustensa mukaan) ja sen ydin (`src/core`) on tyylitön. Sen oletukset eroavat tästä projektista kolmessa kohdassa:

1. **Navigaatio-oletus:** reittirekisteri vaatii päänavigaation, jonka ensimmäinen kohta on "Etusivu" (`src/core/routing/routes.ts` r. 47), ja geneeriset testit nojaavat `data-nav`-attribuutteihin. Uudessa sivustossa ei ole header-navigaatiota (R-P1.4).
2. **Tila-oletus:** "No cookies, storage or third-party requests by default (tested)" (`tests/starter/privacy.spec.ts` r. 6–21). Uusi sivusto **vaatii** valintojen säilymisen sivun päivityksen yli (R-X3).
3. **Lomakeoletus:** yksi Apps Script -käyttöönotto palvelee yhtä lomaketta, kenttätyypit `text | email | tel | textarea | select | radio | checkbox` (`src/core/forms/types.ts`); ei päivä-/aikavalitsinta, ei rakenteista tilausdataa, ei asiakkaan vahvistussähköpostia.

Lisäksi Starter on sidottu pakettikäsitteisiin `PackageId = 'hermes' | 'apollo' | 'zeus'` (`site.config.ts`), jotka on tässä projektissa hylätty.

## 2. Starter – ratkaisukohtainen arvio

### 2.1 Projektin pohja ja build

| # | Ratkaisu | Tiedostot | Mitä tekee | Luokka | Muutostarve | Riskit | Säästö |
|---|---|---|---|---|---|---|---|
| S1 | TypeScript-konfiguraatio | `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` | Strict, app/node-jako, `erasableSyntaxOnly` (Node voi importata `.ts`:n suoraan) | **REUSE** | Ei juuri mitään | – | Pieni mutta varma |
| S2 | Vite-konfiguraatio | `vite.config.ts`, `src/config/build.ts` | React + Tailwind 4 -pluginit, base path `site.config.ts`:stä, compile-time-vakiot (`__SITE_MODE__` ym.), **Windowsin pienen asemakirjaimen normalisointi** (estää kaksi React-kopiota VS Coden `c:\`-polussa) | **ADAPT** | Poista paketti-/demo-sidonnaisuudet tai yksinkertaista; säilytä asemakirjainkorjaus | Tailwind-valinta on Phase 2:n päätös | Kohtalainen; asemakirjainkorjaus on tällä koneella välttämätön |
| S3 | Build- ja prerender-putki | `scripts/build.mjs`, `scripts/prerender.mjs`, `src/entry-server.tsx` | Client-build + saman konfiguraation SSR-build → `prerenderToNodeStream` jokaiselle reitille; kirjoittaa `x.html` **ja** `x/index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `CNAME`, `.nojekyll` | **ADAPT** | Reittilista tämän projektin rakenteesta; konfiguraattorin tilasivut voivat olla client-only, palvelusivut prerenderöidään (R-X11) | Hydraatio-epäsuhta, jos tila luetaan tallennuksesta ennen hydraatiota → luettava vasta hydraation jälkeen | Suuri – GitHub Pages -yhteensopiva SEO ilman SPA-404-kikkaa |
| S4 | Reittirekisteri ja validointi | `src/routes.ts`, `src/core/routing/routes.ts` (+ `routes.test.ts`, `registry-purity.test.ts`) | Yksi totuuden lähde URL:eille, metatiedoille, sitemapille, murupoluille | **ADAPT** | Poista nav-pakko ("Etusivu" ensimmäisenä) tai tee valinnaiseksi; lisää palvelupolkujen URL:t | Rekisterin puhtaussääntö (ei build-vakioita) on säilytettävä | Kohtalainen |
| S5 | SEO-head-builder | `src/core/seo/head.ts`, `HeadManager.tsx`, `jsonld.ts` | Sama head-logiikka prerenderille ja selaimelle: title, description, canonical, OG, robots, hreflang, JSON-LD (vain todennetuista faktoista) | **REUSE** | Business-JSON-LD kahden yrityksen tilanteeseen [G-L1] | – | Suuri |
| S6 | Demo/production-tila | `site.config.ts` `mode`, `src/config/build.ts`, `src/core/runtime.ts` | Demo-build ei voi lähettää, tallentaa eikä seurata mitään; demo = `noindex`, ei canonicalia | **ADAPT** | Hyödyllinen esikatseluille (github.io-preview `noindex`) ennen okkuva.fi-julkaisua; poista "Konseptidemo"-footer-vaatimus | – | Kohtalainen; suojaa vahingolta indeksoinnilta |
| S7 | Esikatselupalvelin | `scripts/serve-dist.mjs` | GitHub Pages -tyylinen palvelin, tarkka kirjainkoko (Windows on muuten case-insensitive) | **REUSE** | – | – | Pieni, varma |

### 2.2 Lomakkeet, roskapostisuoja ja sähköposti

| # | Ratkaisu | Tiedostot | Mitä tekee | Luokka | Muutostarve | Riskit | Säästö |
|---|---|---|---|---|---|---|---|
| S8 | Headless-lomakelogiikka | `src/core/forms/useForm.ts`, `validate.ts`, `types.ts`, `components.tsx` | Validointi submitissa, virheyhteenveto (`role="alert"`, fokus, linkit kenttiin), `aria-invalid`/`aria-describedby`, ehdolliset kentät (`showWhen`), honeypot, täyttöaika, tuplalähetyksen esto, nappi pois päältä ennen hydraatiota | **ADAPT** | Lisää kenttätyypit päivä- ja kellonaikavalinnalle (tai erillinen komponentti), konfiguraattorin valinnat liitetään payloadiin rakenteisena | Lomakkeen UI:ta ei saa käyttää sellaisenaan (toimeksianto) – vain logiikka | Suuri – saavutettavat virheet ovat työläitä tehdä oikein |
| S9 | Lähetyskerros (transport) | `src/core/forms/transport.ts`, `apps-script.ts` | Demo / disabled / Apps Script; POST `text/plain` JSON (ei CORS-preflightia), 20 s aikakatkaisu, tyypitetyt virhekoodit → suomenkieliset viestit; vain `{ok:true}` on onnistuminen | **REUSE** | Payloadiin konfiguraattoridata | – | Suuri |
| S10 | **Cloudflare Turnstile** (frontend) | `src/core/forms/turnstile.ts` (+ `turnstile.test.ts`) | Näkymätön widget ladataan vasta `form_start`-hetkellä, tarkistus submitissa, jokainen token kerran | **REUSE** | – | Turnstile vaatii tietosuojaselosteeseen Cloudflaren lisäyksen (Starterin privacy-generaattori tekee) | Suuri – täyttää R-X13 suoraan |
| S11 | Turnstile-hallinta-CLI | `scripts/turnstile.mjs` (+ test) | Luo/näyttää/kierrättää näkymättömän widgetin Cloudflare API:lla; salaisuus ei koskaan tulosteeseen | **REUSE** (työkaluna) | Ajetaan projektikansiossa (`node C:\VERKKOSIVUT\Starter\scripts\turnstile.mjs show`); lukee `site.config.ts` + `apps-script/Site.js` | Vaatii `CLOUDFLARE_API_TOKEN`/`ACCOUNT_ID` käyttäjän ympäristössä (`~/.hades-design/`, ei tarkistettu sisältöä) ; ilmaisessa tilissä 20 widgettiä | Kohtalainen |
| S12 | Apps Script -backend | `apps-script/Code.js` (376 r.), `Site.js`, `Code.test.ts`, `site-sync.test.ts` | Palvelinvalidointi (kentät `Site.js`:stä), honeypot, minimiaika 2,5 s, Turnstile-varmistus (success/action/hostname), nopeusrajoitus (60 s/sähköposti, 40/h globaali, CacheService), HTML-escapattu sähköposti, `replyTo` = asiakas, valinnainen Sheets-loki kaavainjektiosuojalla; yksikkötestattu Node-hiekkalaatikossa | **ADAPT** | (1) **asiakkaan vahvistussähköposti** puuttuu kokonaan (R-E4, ent. R-M12); (2) **palvelinpuolen hinnan uudelleenlaskenta** – asiakkaan selaimen lähettämään hintaan ei voi luottaa (R-PR5, ent. R-M11); (3) palaveriajan validointi (ma–la, 8–18, huominen–30 pv, Europe/Helsinki); (4) rakenteinen tilausdata (listat, määrät) nykyisen litteän kenttälistan sijaan; (5) aiheiden erottelu (palaveripyyntö vs. muu yhteydenotto, R-E2, ent. R-M14) | Vahvistusviesti mihin tahansa osoitteeseen = väärinkäyttöriski (roskapostin välitys) → vain Turnstilen ja nopeusrajoituksen jälkeen, ei käyttäjän vapaata tekstiä viestiin. MailApp-kiintiöt [G-E3] | Suuri – runko ja testiharness valmiina |
| S13 | Hinnoittelumoottori | – | **Ei ole Starterissa** | **REBUILD** | Ks. §3 Hades `pricing.ts` -malli | – | – |

### 2.3 Laatu, tietoturva ja julkaisu

| # | Ratkaisu | Tiedostot | Mitä tekee | Luokka | Muutostarve | Riskit | Säästö |
|---|---|---|---|---|---|---|---|
| S14 | Salaisuusskanneri | `scripts/check-secrets.mjs` (+ test) | Etsii avaimia, tokeneita, `.env`-tiedostoja, `.clasprc.json` repo- ja `dist`-tiedostoista | **REUSE** | – | Kuviopohjainen, ei täydellinen (Starterin oma huomio) | Pieni, varma |
| S15 | Dist-tarkistus | `scripts/check-dist.mjs` (+ test) | Rikkinäiset linkit/assetit tarkalla kirjainkoolla, title/description-duplikaatit, tasan yksi `<h1>`, JSON-LD jäsentyy, `target=_blank` + `rel=noopener`, nopeussäännöt | **ADAPT** | Poista navigaatio- ja pakettisidonnaiset säännöt | – | Kohtalainen |
| S16 | Julkaisuportti | `scripts/verify-deploy.mjs` (+ test) | Estää julkaisun väärästä repositoriosta, Starterista, demo/prod-sekaannuksesta, ilman tietosuojaselostetta; estää lisäosat ei-Zeus-paketeilla | **ADAPT** (idea) / **REBUILD** (toteutus) | Paketti- ja Starter-tunnistus pois; säilytä repo-/tila-/tietosuojatarkistukset | – | Pieni |
| S17 | GitHub Actions | `.github/workflows/ci.yml`, `deploy.yml` | CI kaikille haaroille; deploy vain jos `vars.DEPLOY_ENABLED == 'true'` + lint/typecheck/testit/build/check/secrets/verify/e2e läpi; ajantasaiset actionit (`checkout@v7`, `setup-node@v7`, `upload-pages-artifact@v5`, `deploy-pages@v5`); `cancel-in-progress: false` | **ADAPT** | Muuttujat (`FORM_ENDPOINT`, `TURNSTILE_SITE_KEY`, `ANALYTICS_ID`) säilyvät; okkuva-repon nykyinen workflow (`CUSTOM_DOMAIN`, `VITE_*`) korvautuu | Julkaisu okkuva.fi:hin korvaa nykyisen sivuston → vaatii erillisen hyväksynnän ja palautussuunnitelman | Kohtalainen |
| S18 | Saavutettavuusprimitiivit | `src/core/a11y/landmarks.tsx` (SkipLink, Main), `src/core/routing/RouteAnnouncer.tsx`, `ScrollManager.tsx`, `scroll-plan.ts` | Skip link, yksi `<main>`, fokus ja ilmoitus reitinvaihdossa, vierityslogiikka (puhdas funktio, testattu) | **REUSE** (a11y) / **ADAPT** (scroll) | Ostopolun vaihesiirtymät (R-X1, R-X2) tarvitsevat oman fokuslogiikan | – | Suuri |
| S19 | Playwright-testit | `tests/starter/*.spec.ts`, `playwright.config.ts` | a11y (axe WCAG 2.2 AA), responsiivisuus 360/390/768/1024/1440 ilman vaakavieritystä, kursori, SEO, lomakkeet, reititys, production-preview | **ADAPT** | `data-nav`-sopimus ja "ei tallennusta" -testi eivät päde; responsiivisuus-, a11y- ja SEO-testit siirtyvät lähes sellaisinaan | – | Suuri |
| S20 | Yksikkötestit | `vitest.config.ts`, `scripts/vitest.mjs` | Vitest Node-ympäristössä, asemakirjainkorjaus | **REUSE** | – | – | Pieni |

### 2.4 Media, suorituskyky, analytiikka ja tietosuoja

| # | Ratkaisu | Tiedostot | Mitä tekee | Luokka | Muutostarve | Riskit | Säästö |
|---|---|---|---|---|---|---|---|
| S21 | Kuvaputki | `scripts/process-images.mjs`, `images.config.mjs`, `src/core/media/ResponsiveImage.tsx` | sharp: WebP-leveydet (ei suurennusta), JPEG-fallback, manifest luontaisilla mitoilla → `<picture>` width/height (ei CLS), `priority` LCP-kuvalle | **REUSE** | Lisää AVIF tarvittaessa; postereille omat leveydet | sharp natiivibinääri lukittu 0.35.5 | Suuri – täyttää kuvien automaattisen optimoinnin |
| S22 | **Videoputki** | – | **Ei ole Starterissa** | – | Ks. §3 okkuva `optimize-media.mjs` | – | – |
| S23 | Nopeussäännöt | `docs/TECHNICAL_ARCHITECTURE.md` §10, `check-dist` | Mobiilin LCP-kuva ≤ 110 kt, yksi priority-kuva, IntersectionObserver-reveal, hydraatio `startTransition`issa | **REUSE** (käytäntöinä) | – | – | Kohtalainen |
| S24 | Analytiikka | `src/core/analytics/` (`track`, `PageViewTracker`, `consent.ts`, `ga4.ts`, `sanitize.ts`) | Turvallinen no-op `track()`, suostumustila (localStorage vasta valinnan jälkeen), GA4 ladataan vasta suostumuksella, PII-sanitointi | **ADAPT** | Ostopolun tapahtumat (vaihe, palveluvalinta, bundle-siirtymä, lähetys) R-X12; **suostumus-UI puuttuu** (Starter: "designed per project"); työkalun valinta (GA4 vs. evästeetön) on päätös [G-T4] | Suostumusbanneri vs. omistajien "ei banneria" -linja (hadesdesign.fi poisti GA:n ja bannerin 14.10.2026) | Kohtalainen |
| S25 | Tietosuojaselosteen generaattori | `src/core/privacy/` (`PrivacyNotice.tsx`, `notice.ts` + test) | Seloste generoidaan konfiguraatiosta ja buildin todellisista integraatioista (Apps Script, Turnstile + Privacy Addendum, analytiikka, upotukset) | **ADAPT** | Kahden yrityksen rekisterinpitäjäasetelma, palaveripyynnön tiedot, valintojen tallennus selaimeen | Lopullinen teksti vaatii omistajan päätöksen [G-L1, G-L3] | Kohtalainen |
| S26 | GSAP-lataus | `src/core/motion/gsap.ts`, `registry.ts`, `reduced-motion.ts` | GSAP + ScrollTrigger omassa chunkissa vasta käytettäessä, reduced motion keskitetysti | **ADAPT** (jos GSAP valitaan) | Phase 2 päättää animaatiokirjaston | – | Pieni |
| S27 | Klikkauksella ladattava upotus | `src/core/media/ClickToLoadEmbed.tsx` | Kolmannen osapuolen iframe vasta pyynnöstä | **ADAPT** (jos Instagram/TikTok-upotuksia) | – | Upotukset = kolmannen osapuolen evästeet | Pieni |
| S28 | Brändityökalut | `scripts/brand-colors.mjs`, `brand-trace.mjs`, `brand-assets.mjs` | Logon tarkat värit rasterista; **rasterilogo → SVG jäljittämällä** (potrace, GPL, asennetaan erikseen); favicon/OG | **REUSE** (kehitystyökaluina) | Okkuvan logon vektorointi, jos alkuperäistä ei löydy [G-A1] | Jäljitetty logo on verrattava alkuperäiseen | Kohtalainen |
| S29 | Katselmointi- ja nopeustyökalut | `scripts/review-shots.mjs`, `scripts/speedtest.mjs` | Kuvakaappaukset eri leveyksillä; Lighthouse-mittaus | **REUSE** (työkaluina) | – | – | Pieni |

### 2.5 Ei sovellu tähän projektiin

| # | Ratkaisu | Tiedostot | Miksi N/A |
|---|---|---|---|
| S30 | Projektin alustus | `scripts/new-project.mjs` | Kopioi Starterin uuden projektin pohjaksi – **kielletty** (toimeksianto) |
| S31 | Esimerkkikäyttöliittymä | `src/examples/`, `tests/site/example.spec.ts` | Starterin testikäyttöliittymä; ei visuaalista arvoa |
| S32 | Hermes-osionavigaatio | `SectionLink`, `useStickyHeaderOffset`, reittien `sections` | Yksisivuisen sivuston header-navigaatio – ei headeria |
| S33 | Intro-boot-skripti | `index.html` inline-skripti, `src/core/intro.ts` | Etusivun intro-animaatio; ei vaatimusta (voi palata Phase 2:ssa) |
| S34 | Monikielisyys | `src/core/i18n` (fi/en, hreflang) | Sivusto vain suomeksi (R-G3); `strings`-rakenne riittää |
| S35 | TALOS-sisältökerros | `src/core/content/`, `src/blocks/`, `src/content/talos.json` | Tarkoitettu Hadesin asiakassivustoille, joita TALOS päivittää; okkuva.fi:n päivittäminen Facebookista ei ole vaatimus |
| S36 | Ajanvaraus- ja maksustatukset | `src/core/integrations/` (`bookingStatus`, `paymentsStatus`) | Sivustolle ei integroida ajanvarausalustaa eikä maksuja (R-G6, §8) |
| S37 | Kuvien rekisterikilpien sumennus, Facebook-kuvapaketit | `scripts/photo-prepare.mjs`, `unpack-photo-bundle.mjs`, `scripts/browser/facebook-photo-collector.js` | Asiakasdemojen kuvankeruu |
| S38 | Raportti-PDF | `scripts/report-pdf.mjs` | Myyntidemojen raportit |
| S39 | Pakettikäsitteet | `site.config.ts` `PackageId`, `verify-deploy`-pakettisäännöt | Hermes/Apollo/Zeus hylätty |

## 3. Vanhat projektit – arvio

| # | Ratkaisu | Lähde | Mitä tekee | Luokka | Perustelu |
|---|---|---|---|---|---|
| O1 | Videon optimointiskripti | `okkuva/scripts/optimize-media.mjs` (107 r.) | ffmpeg: 720×1280 H.264 + AAC (streaming-ystävällinen), 6 s 480 px äänetön esikatselu, WebP-poster valitusta kohdasta; slug-validointi | **ADAPT** | Ainoa olemassa oleva videoputki; täyttää R-X14:n pohjan. Lisättävä: useampi resoluutio/bittinopeus, posterin leveydet, mahdollisesti äänetön versio musiikkioikeuksia varten. Vaatii ffmpegin (ei asennettu tällä koneella; skripti osaa käyttää `ffmpeg-static`ia) |
| O2 | Videokortit ja soitin | `okkuva/src/components/video/` (VideoCard, VideoReel, VideoModal, ReelsOverlay, VideoPlayerContext) | Puhelinkortit, hover-esikatselu, modaalisoitin, yksi video kerrallaan, Reels-päällys oikeilla luvuilla | **REBUILD** | JavaScript, sidottu Okkuvan vanhaan designiin; toiminnallinen malli (yksi soitin kerrallaan, `pointer-events:none`-päällys, mitat ilman CLS:ää) on hyvä referenssi |
| O3 | Videodatan malli | `okkuva/src/data/videos.js` | `kind` own/collab/production, `stats` vain todellisilla luvuilla, `series`, placeholderit | **ADAPT** (mallina) | Hyvä pohja keskitetylle referenssitiedostolle (R-X8–R-X10); lisättävä palvelukategoriat (kaupallinen yhteistyö, UGC, verkkosivut, bundle) ja suodatusavaimet |
| O4 | Hinnoittelun yksi totuuden lähde + testit | `hadesdesign/src/data/pricing.ts`, `scripts/pricing.test.mjs` (`node --test`, 26–32 testiä) | Hinnat, laskurin matematiikka, `?package=`-URL-muoto, yksikkötestit | **ADAPT** (malli) / **REBUILD** (data) | Rakenne sopii R-X7:ään; kaikki hinnat ja säännöt uusia |
| O5 | Laskuri-UI ja telakoitu mobiilisumma | `hadesdesign/src/pages/pricing/ZeusCalculator.tsx` | Checkbox-kortit, kielilaskuri, live-summa, mobiilissa alareunaan telakoitu summa, näppäimistökäytettävä | **REBUILD** | Hyvä UX-referenssi R-X4:lle; design ja paketit vanhoja |
| O6 | Valinnan siirto lomakkeelle URL:lla | `hadesdesign/src/features/contact/quote.ts`, `fields.ts` | `?package=zeus&addons=…&languages=1` esitäyttää lomakkeen | **ADAPT** (idea) | Tilan säilyttämiseen (R-X3) ja jaettaviin linkkeihin; yhdistettävä selaintallennukseen |
| O7 | reCAPTCHA v3 -lomakebackendit | `okkuva/apps-script/Code.gs`, `hadesdesign/apps-script/Code.js` | Toimivat tuotannossa (okkuvalle@gmail.com, contact.hadesdesign@gmail.com) | **N/A** | Korvautuu Turnstilella (R-X13); Starterin `Code.js` on näiden jalostettu versio |
| O8 | Vanhojen URL:ien uudelleenohjaukset | `okkuva/src/data/site.js` `LEGACY_REDIRECTS` + `scripts/prerender.mjs`; `hadesdesign/src/routes.ts` | Staattinen sivu: välitön meta refresh + canonical + `noindex` | **ADAPT** | Tarvitaan vanhoille okkuva.fi-URL:eille (`/videot`, `/yhteistyot`, `/danielista`, `/ota-yhteytta`, `/hinnasto`, `/tulokset`) [G-S1] |
| O9 | OG-kuvien generointi headless Chromella | `hadesdesign/scripts/generate-assets.mjs` | Brändifonttien kanssa renderöidyt jakokuvat | **ADAPT** | Hyödyllinen; korjaa PNG-mitoitus (`resize` puuttuu) |
| O10 | Aurinkolasien SVG-geometria | `okkuva/src/components/glasses/geometry.js`, `scripts/generate-favicon.mjs` | Logon lasit vektorina, kursoriin reagoiva animaatio | **ADAPT** (asset) | Brändimateriaalina, ei koodina |
| O11 | Hadesin WebGL-ember-kenttä | `hadesdesign/src/pages/home/emberField.ts` | Käsin kirjoitettu WebGL2-shader CSS-fallbackilla, lazy | **REBUILD** (jos käytetään) | Design-ratkaisu, Phase 2 päättää |
| O12 | Kuljetus Jumppanen, Pielisen Lumo | – | Asiakassivustoja | **N/A** | Vain referensseinä |

## 4. Yhteenveto

**Kannattaa hyödyntää Starterista (REUSE/ADAPT):** TypeScript- ja Vite-konfiguraatio (asemakirjainkorjaus), build + prerender GitHub Pagesille, SEO-head-builder, headless-lomakelogiikka ja lähetyskerros, **Turnstile (frontend + CLI)**, Apps Script -backendin runko testeineen, salaisuusskanneri, dist-tarkistus, saavutettavuusprimitiivit, Playwright-testien responsiivisuus/a11y/SEO-osat, kuvaputki, analytiikan suostumuskerros, tietosuojaselosteen generaattori, CI/CD:n opt-in-julkaisuportti, brändityökalut (logon vektorointi).

**Rakennetaan uudelleen:** hinnoittelumoottori ja sen testit, palvelukonfiguraattori ja ostopolun tila (tallennus + URL), palaveriajan valitsin ja sen validointi (frontend + backend), asiakkaan vahvistussähköposti ja palvelinpuolen hinnan uudelleenlaskenta, keskitetty referenssitiedosto suodatuksineen, videokomponentit ja monitasoinen videoputki, koko visuaalinen kerros, suostumus-UI (jos analytiikka vaatii).

**Tekninen yhteensopivuushuomio:** Starter käyttää React Router 7.18:aa, hadesdesign 8.4:ää; Starter vaatii Node ≥ 24. Versio on Phase 2:n päätös; Starterin koodi on tuotu `react-router`-paketista v8-siirtymää varten.
