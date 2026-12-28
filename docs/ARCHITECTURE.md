# Arkkitehtuuri – okkuva.fi (Okkuva × Hades Design)

> Phase 2 · 14.12.2026 · tila: **ehdotus, odottaa omistajan hyväksyntää**.
> Päätösten perustelut: [DECISIONS.md](DECISIONS.md) (TP-xx). Liiketoimintasäännöt: [REQUIREMENTS.md](REQUIREMENTS.md).

## 1. Yleiskuva

okkuva.fi on **staattisesti prerenderöity React-sovellus**, joka hydratoituu selaimessa interaktiiviseksi palvelukonfiguraattoriksi. Sivustolla ei ole omaa palvelinta eikä tietokantaa. Ainoa palvelinpuolen komponentti on **Google Apps Script -web-sovellus**, joka vastaanottaa palaveripyynnöt, tarkistaa ne, laskee hinnan uudelleen ja lähettää kaksi sähköpostia Okkuvan Gmail-tililtä.

```mermaid
flowchart LR
  subgraph Selain
    UI[React-käyttöliittymä<br/>teemat, ostopolku]
    ST[Tila: reducer<br/>sessionStorage + URL]
    DC[Domain-ydin<br/>hinnasto · hinnoittelu · validointi]
    UI --> ST --> DC
  end
  GP[(GitHub Pages<br/>staattiset HTML/CSS/JS,<br/>kuvat ja videot)]
  TS[Cloudflare Turnstile]
  AS[Google Apps Script<br/>web-sovellus]
  GM[(Okkuvan Gmail<br/>okkuvalle@gmail.com)]
  AK[Asiakkaan sähköposti]
  GP -- HTML, assetit --> UI
  UI -- token --> TS
  UI -- POST palaveripyyntö --> AS
  AS -- siteverify --> TS
  AS -- sama domain-ydin<br/>(generoitu Core.js) --> AS
  AS -- ilmoitus --> GM
  AS -- vastaanottovahvistus --> AK
```

**Periaatteet**

1. **Yksi totuuden lähde jokaiselle asialle:** reitit (`src/routes.ts`), hinnasto (`src/domain/catalog/`), referenssit (`src/content/references/`), design tokenit (`src/styles/tokens.css`).
2. **Domain-ydin on puhdasta TypeScriptiä** ja ajetaan identtisenä selaimessa ja Apps Scriptissä (TP-05).
3. **Backend ei luota selaimeen:** hinta, valinnat ja palaveriaika lasketaan ja validoidaan uudelleen.
4. **Hosting-riippumattomuus:** build tuottaa tavallisen staattisen hakemiston, joka toimii millä tahansa staattisella hostingilla (§12).
5. **Henkilötiedot eivät tallennu selaimeen** eivätkä sivustolle; ne kulkevat vain selaimesta Apps Scriptin kautta sähköpostiin.

## 2. Teknologiapino

| Kerros | Valinta | Peruste |
|---|---|---|
| Kieli | TypeScript 6, `strict`, `erasableSyntaxOnly` | OP-11; Starter S1 |
| UI | React 19 | OP-11 |
| Build | Vite 8 + `@vitejs/plugin-react` | OP-11; Starter S2 (sis. Windowsin asemakirjainkorjaus) |
| Reititys | React Router 8 (varalla 7.18) | TP-02 |
| Prerender | Starterin `scripts/build.mjs` + `prerender.mjs` + `entry-server.tsx` (`prerenderToNodeStream`) | Starter S3, TP-10 |
| Tyylit | CSS custom properties + CSS Modules | TP-03 |
| Liike | CSS-siirtymät, View Transitions API | TP-04 |
| Fontit | `@fontsource-variable/hanken-grotesk`, `bricolage-grotesque`, `fraunces` (OFL-1.1) | TP-12, TP-35 |
| Kuvat | sharp-putki (Starter S21), AVIF + WebP | TP-16 |
| Videot | ffmpeg-putki (Okkuvan O1 laajennettuna) | TP-16 |
| Backend | Google Apps Script (V8), `clasp` | OP-10, OP-11 |
| Roskapostisuoja | Cloudflare Turnstile (näkymätön/managed) | OP-10 |
| Testit | Vitest, Playwright, @axe-core/playwright, Lighthouse | TP-23 |
| CI/CD | GitHub Actions → GitHub Pages | OP-11 |
| Ajoympäristö (kehitys/CI) | Node 24 LTS | Starter `engines` |

Ei ajonaikaisia riippuvuuksia Reactin, React DOMin ja React Routerin lisäksi. Ei tilakirjastoa, CSS-kehystä, animaatiokirjastoa eikä kolmannen osapuolen analytiikkaa julkaisussa (TP-21).

## 3. Hakemistorakenne (Phase 3:n kohde)

```
okkuva-fi/                         (= C:\VERKKOSIVUT\Okkuva-Hades)
├─ docs/                           Phase 1–2 dokumentaatio (tämä kansio)
├─ index.html                      head-merkit prerenderille (Starterin malli)
├─ site.config.ts                  sivuston asetukset: URL, tila, ympäristömuuttujat, analytiikka
├─ src/
│  ├─ main.tsx · entry-server.tsx
│  ├─ routes.ts                    reittirekisteri (polut, meta, teema, vaihe, indeksoitavuus)
│  ├─ domain/                      PUHDAS TS – jaettu Apps Scriptin kanssa (TP-05)
│  │  ├─ catalog/                  hinnasto (catalog.ts), tyypit, versio
│  │  ├─ selection/                tilan tyyppi, oletukset, normalize, validate, project, codec
│  │  ├─ pricing/                  price(), money (sentit, bp), format (fi-FI)
│  │  ├─ booking/                  siviilipäivät, slots, validateSlot
│  │  ├─ submission/               lähetyksen skeema ja validointi (kentät, rajat)
│  │  └─ index.ts                  julkinen API (myös Core.js:n vienti)
│  ├─ state/                       React-sidonta: ConfiguratorProvider, reducer, persistence, notices
│  ├─ content/
│  │  ├─ references/               references.ts, types.ts, filters.ts, validate.ts
│  │  └─ copy/                     sivu- ja palvelutekstit (fi), mikrokopiot, virheviestit
│  ├─ features/
│  │  ├─ home/                     PathPortals, ReferenceShowcase
│  │  ├─ intro/                    OkkuvaIntro, HadesIntro, BoostIntro, TalosExplainer, ViewsCalculator
│  │  ├─ configurator/             sections, ChoiceCard, QuantityStepper, SummaryPanel, MobilePriceBar, CrossSell, BundleStatus
│  │  ├─ summary/                  SummaryPage, PriceBreakdown, BookingForm, ContactFields
│  │  ├─ booking/                  CalendarGrid, TimeSlots, SlotSummary
│  │  ├─ success/                  SuccessPage
│  │  ├─ references/               ReferenceCard, SiteReferenceCard, VideoCard, VideoDialog
│  │  ├─ contact/                  OtherContactPage
│  │  └─ legal/                    PrivacyNotice
│  ├─ ui/                          design system -komponentit (Button, Badge, Notice, ProgressSteps, Field, ErrorSummary, Sheet, Spinner, Skeleton)
│  ├─ core/                        Starterista siirretyt moduulit (§9): seo, forms, a11y, routing, analytics, media, privacy, runtime
│  └─ styles/                      tokens.css, themes.css, base.css, typography.css, motion.css
├─ apps-script/
│  ├─ appsscript.json · Code.js · Config.js · Templates.js · RateLimit.js
│  ├─ generated/Core.js            buildin tuottama domain-ydin (ei käsin muokata)
│  └─ *.test.ts                    vm-hiekkalaatikkotestit
├─ scripts/                        build, prerender, build-core, process-images, process-videos, check-dist,
│                                  check-secrets, check-references, verify-deploy, serve-dist, og-images
├─ media-src/                      alkuperäiset kuvat/videot (gitignore; säilytys repo-ulkopuolella)
├─ public/                         favicon, ikonit, media/ (optimoidut johdannaiset), og/
├─ tests/                          e2e/, a11y/, seo/, visual/ (Playwright)
└─ .github/workflows/              ci.yml, deploy.yml
```

## 4. Moduulirajat ja riippuvuussäännöt

```mermaid
flowchart TB
  features --> ui
  features --> state
  features --> content
  features --> core
  state --> domain
  content --> domain
  core --> domain
  ui -.ei riippuvuutta.-> domain
  appsscript[apps-script/Code.js] --> generated[generated/Core.js]
  generated -. build .- domain
```

| Moduuli | Saa riippua | Ei saa riippua | Valvonta |
|---|---|---|---|
| `domain/` | ei mistään (vain TS-standardikirjasto ilman `Intl`-oletuksia, ks. [BOOKING_REQUEST.md](BOOKING_REQUEST.md) §3) | React, DOM, `window`, `document`, `localStorage`, Node API:t, `Date.now()` (aika annetaan parametrina) | ESLint `no-restricted-imports` + `no-restricted-globals`; Starterin `registry-purity.test.ts`-malli |
| `state/` | `domain/` | `features/`, `ui/` | ESLint |
| `content/` | `domain/` (tyypit) | React-komponentit | ESLint |
| `ui/` | `styles/` | `domain/`, `state/` | ESLint |
| `features/` | kaikki yllä | toiset featuret suoraan (yhteiset osat `ui/`:hin) | ESLint (sallittu: `features/references` muille) |
| `apps-script/` | `generated/Core.js` (globaali `OkkuvaCore`) | frontend-koodi | build + synkronointitesti |

## 5. Renderöinti ja hydraatio

1. `npm run build` = `tsc -b` → Vite client-build → saman konfiguraation SSR-build → **prerender kaikille reiteille** (TP-10): `x.html` ja `x/index.html`, `404.html`, `robots.txt`, `sitemap.xml` (vain indeksoitavat), `CNAME` (tuotanto), `.nojekyll`.
2. Jokainen sivu saa oman `<head>`-osan Starterin head-builderista: title, description, canonical, robots, Open Graph, JSON-LD, teeman `data-theme` ja `theme-color`.
3. Selaimessa `hydrateRoot` `startTransition`issa (Starterin nopeuskäytäntö S23).
4. **Konfiguraattorin tila palautetaan vasta hydraation jälkeen** (Phase 1 S3:n riski): prerenderöity konfiguraattori renderöi oletusvalinnat ja `aria-busy="true"`; hydraation jälkeen `restore()` lukee URL:n ja sessionStoragen ja poistaa busy-tilan. Hinta-alueet näyttävät luurangon palautuksen ajan (yleensä < 100 ms hydraatiosta), jotta tyhjä hinta ei välähdä. Lisäpalveluiden ja lähetyspainikkeen käyttö on estetty ennen hydraatiota (Starterin S8-käytäntö).
5. `<noscript>`: konfiguraattorisivuilla ohje ja yhteystiedot (sähköposti, puhelin), koska konfiguraattori vaatii JavaScriptin.

## 6. Reititys (tiivistelmä)

| Reitti | Näkymä | Vaihe | Teema | Indeksoitava |
|---|---|---|---|---|
| `/` | Etusivu | 1 | duo | kyllä |
| `/digimarkkinointi` | Okkuvan konfiguraattori (palvelusivu, OP-32) | 3 | okkuva | kyllä |
| `/verkkosivut` | Hades Designin konfiguraattori (palvelusivu, OP-32) | 3 | hades | kyllä |
| `/kunnon-boosti` | Kunnon boosti -esittely | 2 | duo (+ brändipinnat) | kyllä |
| `/kunnon-boosti/valitse` | Kunnon boosti -konfiguraattori | 3 | duo | ei |
| `/digimarkkinointi/yhteenveto` · `/verkkosivut/yhteenveto` · `/kunnon-boosti/yhteenveto` | Yhteenveto + palaveripyyntö | 4 | polun teema | ei |
| `/kiitos` | Onnistumisnäkymä | – | polun teema (kuitista) / duo | ei |
| `/yhteydenotto` | Muu yhteydenotto | – | duo | kyllä |
| `/tietosuojaseloste` | Tietosuojaseloste | – | duo | kyllä |
| vanhat okkuva.fi-polut | meta refresh -ohjaus | – | – | ei ([SEO_ANALYTICS.md](SEO_ANALYTICS.md) §4) |
| muut | 404 | – | duo | ei |

Tilan, historian, vaihesuojien ja URL-kyselyn yksityiskohdat: [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md).

## 7. Tietovirrat

### 7.1 Valinta → hinta (selain)

`dispatch(action)` → reducer → `normalize(selection)` (rajaa määrät, nollaa riippuvat valinnat, tuottaa ilmoitukset) → `project(selection, path)` → `price(projected, catalog)` → `PriceBreakdown` → yhteenvetopaneeli ja mobiilin alapalkki; `validate(projected, path)` → virheet ja bundle-tila. Kaikki synkronista ja puhdasta; ei verkkoliikennettä.

### 7.2 Palaveripyyntö (selain → Apps Script → Gmail)

```mermaid
sequenceDiagram
  autonumber
  participant B as Selain
  participant T as Turnstile
  participant A as Apps Script
  participant G as Gmail (Okkuva)
  participant C as Asiakas
  B->>B: validate(contact, selection, slot) paikallisesti
  B->>T: execute() → token (näkymätön)
  B->>A: POST text/plain JSON {submissionId, catalogVersion, path, selection, slot, contact, client totals, meta, token}
  A->>T: siteverify(token, action, hostname)
  A->>A: idempotenssi → nopeusraja → validointi → hinnan uudelleenlaskenta → kiintiö
  A->>G: ilmoitus (replyTo = asiakas)
  A->>C: vastaanottovahvistus (kiinteä pohja)
  A-->>B: {ok:true, requestId, confirmation:"sent"|"failed"}
  B->>B: kuitti sessionStorageen, valinnat tyhjäksi, /kiitos
```

Virhekoodit, aikakatkaisut ja osittaiset onnistumiset: [EMAIL_BACKEND.md](EMAIL_BACKEND.md) §5–§6.

## 8. Konfiguraatio ja ympäristöt

`site.config.ts` (ei salaisuuksia) + build-aikaiset muuttujat GitHub Actions `vars`-arvoista:

| Muuttuja | Esimerkki | Huomio |
|---|---|---|
| `SITE_MODE` | `development` · `preview` · `production` | preview = noindex, ei sitemapia/CNAMEa; Starterin demo-tila (S6) muokattuna |
| `SITE_URL` | `https://okkuva.fi/` | canonical, sitemap, OG |
| `BASE_PATH` | `/` tai `/okkuva-fi/` | esikatselu projektiosoitteessa |
| `FORM_ENDPOINT` | Apps Script `…/exec` -URL | julkinen tieto; testi- ja tuotantoprojekti erikseen (TP-26) |
| `TURNSTILE_SITE_KEY` | julkinen sivuavain | kehityksessä Cloudflaren testiavain |
| `MEDIA_BASE_URL` | tyhjä (= sama origin) | TP-16, siirto CDN:ään |
| `ANALYTICS_PROVIDER` | `none` | taso 1 vasta päätöksellä (TP-21) |

Salaisuudet (`TURNSTILE_SECRET`, `TO_EMAIL`) ovat vain Apps Scriptin Script Propertiesissa. GitHub Actions ei tarvitse salaisuuksia buildiin.

## 9. Starterin ja vanhojen projektien hyödyntäminen

Lähde: [TECHNICAL_REUSE_AUDIT.md](TECHNICAL_REUSE_AUDIT.md) (Starter `bb74893`, v2.5.0). Koodi **kopioidaan uuteen repoon ja muokataan siellä**; Starteria ei muuteta eikä `new-project.mjs`:ää käytetä.

| # | Ratkaisu | Päätös | Käyttö tässä projektissa |
|---|---|---|---|
| S1 | TypeScript-konfiguraatio | **Käytetään** | sellaisenaan |
| S2 | Vite-konfiguraatio | **Muokataan** | Tailwind-plugin pois; asemakirjainkorjaus säilyy; kirjastobuild Core.js:lle lisätään |
| S3 | Build + prerender | **Muokataan** | reittilista `routes.ts`:stä; noindex-vaiheet prerenderöidään; ohjaussivut |
| S4 | Reittirekisteri | **Muokataan** | nav-pakko ("Etusivu" ensin) poistetaan; uudet kentät `theme`, `step`, `path`, `guard` |
| S5 | SEO-head-builder, JSON-LD | **Käytetään** | kahden yrityksen JSON-LD ([SEO_ANALYTICS.md](SEO_ANALYTICS.md) §3) |
| S6 | Demo/production-tila | **Muokataan** | `preview`-tila: noindex, ei CNAMEa; "Konseptidemo"-footer pois |
| S7 | `serve-dist` | **Käytetään** | – |
| S8 | Headless-lomakelogiikka | **Muokataan** | kentät + palaveriaika + konfiguraattoridata payloadiin; Starterin lomake-UI:ta ei käytetä |
| S9 | Lähetyskerros (text/plain POST, aikakatkaisu, virhekoodit) | **Käytetään**, laajennetaan | `submissionId`, uudet virhekoodit, 25 s aikakatkaisu, uusinta |
| S10 | Turnstile frontend | **Käytetään** | `action` = `booking` / `contact` |
| S11 | Turnstile-CLI | **Käytetään työkaluna** | ajetaan Starterin kansiosta tämän projektin asetuksilla |
| S12 | Apps Script -runko + testit | **Muokataan merkittävästi** | asiakasvahvistus, hinnan uudelleenlaskenta, palaveriaika, rakenteinen data, idempotenssi, kiintiö, `kind`-reititys |
| S13 | Hinnoittelumoottori | **Rakennetaan** | [PRICING_ENGINE.md](PRICING_ENGINE.md) |
| S14 | Salaisuusskanneri | **Käytetään** | – |
| S15 | Dist-tarkistus | **Muokataan** | nav-/pakettisäännöt pois; noindex-reittien ja ohjaussivujen säännöt lisää |
| S16 | Julkaisuportti | **Rakennetaan idean pohjalta** | repo-, tila-, tietosuoja- ja julkaisukriteeritarkistukset |
| S17 | GitHub Actions | **Muokataan** | `production`-ympäristön hyväksyntä, Core.js-tarkistus |
| S18 | A11y-primitiivit (SkipLink, Main, RouteAnnouncer, ScrollManager) | **Käytetään** (scroll muokataan) | vaihesiirtymien fokuslogiikka |
| S19 | Playwright-testit | **Muokataan** | `data-nav`-sopimus ja "ei tallennusta" -testi korvataan |
| S20 | Vitest-asetukset | **Käytetään** | – |
| S21 | Kuvaputki + ResponsiveImage | **Käytetään** | posterit ja kuvakaappaukset |
| S23 | Nopeussäännöt | **Käytetään** | §11 |
| S24 | Analytiikkakerros (`track`, suostumus, sanitointi) | **Muokataan** | tarjoajariippumaton adapteri, ostopolun tapahtumat (TP-21) |
| S25 | Tietosuojaselosteen generaattori | **Muokataan** | rekisterinpitäjä konfiguraatiosta, palaveripyyntö, sessionStorage |
| S26 | GSAP | **Ei käytetä** | TP-04 |
| S27 | ClickToLoadEmbed | **Ei käytetä julkaisussa** | varalla, jos videot halutaan upotuksina |
| S28 | Brändityökalut | **Käytetään työkaluina** | Okkuvan logon jäljitys (G-A1), faviconit |
| S29 | review-shots, speedtest | **Käytetään työkaluina** | – |
| S30–S39 | new-project, esimerkki-UI, osionavigaatio, intro, i18n, TALOS-sisältökerros, integraatiostatukset, kuvankeruu, PDF, paketit | **Ei käytetä** | – |
| O1 | Okkuvan `optimize-media.mjs` | **Muokataan** | monitasoinen videoputki ([REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §7) |
| O2 | Okkuvan videokomponentit | **Rakennetaan uudelleen** mallina | yksi soitin kerrallaan, mitat ilman CLS:ää |
| O3 | `videos.js`-datamalli | **Mallina** | referenssiskeema |
| O4 | Hadesin `pricing.ts` + testit | **Mallina** | rakenne; data uusi |
| O5 | ZeusCalculator (telakoitu mobiilisumma) | **Rakennetaan uudelleen** mallina | MobilePriceBar |
| O6 | Valinnan siirto URL:lla | **Idea** | URL-koodekki |
| O8 | Vanhojen URL:ien ohjaukset | **Muokataan** | ohjaussivut |
| O9 | OG-kuvien generointi | **Muokataan** | kolme teemaa + PNG-mitoituksen korjaus |
| O10 | Aurinkolasien SVG-geometria | **Brändimateriaalina** | Okkuvan merkki, favicon |

## 10. Rakennetaan uudelleen (ei valmista ratkaisua)

Domain-ydin (hinnasto, hinnoittelu, valintalogiikka, URL-koodekki), palaverikalenteri ja sen validointi, Apps Scriptin uusi putki (idempotenssi, hinnan uudelleenlaskenta, asiakasvahvistus, kiintiöt), molemmat sähköpostipohjat, referenssijärjestelmä suodatuksineen ja oikeusportteineen, videoputki ja -komponentit, koko visuaalinen kerros ja kolme teemaa, ostopolun reititys ja vaihesuojat, mobiilin hintapalkki ja bottom sheet, muu yhteydenotto -lomake, julkaisuportti.

## 11. Suorituskykyarkkitehtuuri

| Mittari | Budjetti (mobiili, keskitason laite, 4G) |
|---|---|
| Alkuperäinen JS (gzip) | ≤ 120 kt (React + Router ≈ 65 kt, sovellus ≤ 55 kt) |
| CSS (gzip) | ≤ 30 kt |
| Fontit ennen ensimmäistä renderöintiä | 1 esiladattu woff2 (UI-fontti, latin) |
| LCP | ≤ 2,5 s (tavoite ≤ 2,0 s) |
| CLS | ≤ 0,05 |
| INP | ≤ 200 ms |
| Etusivun siirto ennen vuorovaikutusta | ≤ 600 kt, videot pois lukien (esikatselut vain näkyvissä, ei Save-Datalla) |
| Lighthouse (mobiili) | Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO 100 |

Keinot: reittikohtainen koodin pilkkominen (videodialogi, kalenteri ja lomake erillisinä chunkeina), CSS Modules per reitti, kuvien `width`/`height` + `srcset`, yksi `priority`-kuva per sivu, IntersectionObserver-pohjainen esikatselu, ei kolmannen osapuolen skriptejä ennen lomakkeen käyttöä (Turnstile ladataan vasta lomakkeen ensimmäisessä vuorovaikutuksessa, Starter S10).

## 12. Siirrettävyys (R-T5)

- Build tuottaa tavallisen hakemiston (`dist/`): HTML-tiedostot jokaiselle reitille, 404.html, assetit. Ei GitHub-kohtaista ajonaikaista koodia.
- `BASE_PATH` ja `SITE_URL` ovat asetuksia; CNAME kirjoitetaan vain tuotantoon.
- Ohjaukset ovat HTML-sivuja (toimivat kaikkialla); jos tuleva hosting tukee palvelinohjauksia (esim. `_redirects`), sama ohjaustaulukko (`src/routes.ts` `LEGACY_REDIRECTS`) voi tuottaa myös ne.
- Media osoitetaan `MEDIA_BASE_URL`:n kautta (TP-16).
- Backend-osoite on asetus; Apps Scriptin voi vaihtaa toiseen backendiin, joka toteuttaa saman JSON-sopimuksen ([EMAIL_BACKEND.md](EMAIL_BACKEND.md) §4) ja ajaa saman domain-ytimen.
- Hostingin vaihto edellyttäisi DNS-muutosta ja omistajan päätöstä; menettely [DEPLOYMENT.md](DEPLOYMENT.md) §7.3.

## 13. Ei-tavoitteet

Ei ajanvarausjärjestelmää, varaustietokantaa, käyttäjätilejä, hallintapaneelia, kalenterisynkronointia, Teams-/Outlook-integraatiota, maksuja, CMS:ää, monikielisyyttä, blogia, Danielin henkilöbrändisivua, palvelinpuolen istuntoja eikä GA4:ää.
