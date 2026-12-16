# okkuva.fi – Okkuva × Hades Design

Ohjattu palvelukonfiguraattori ("digitaalinen myyjä") Okkuvan digimarkkinoinnille ja Hades Designin verkkosivuille. Staattisesti prerenderöity React-sivusto (GitHub Pages) + Google Apps Script -backend palaveripyynnöille.

- **Dokumentaatio:** [docs/README.md](docs/README.md) (Phase 1–2 suunnitelmat, päätökset, vaatimukset) ja [docs/PHASE_3_REPORT.md](docs/PHASE_3_REPORT.md) (toteutus).
- **Liiketoimintasäännöt ja hinnat:** [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) – ainoa lähde. Koneellinen hinnasto: [src/domain/catalog/catalog.ts](src/domain/catalog/catalog.ts).

## Vaatimukset

- Node.js ≥ 24 ja npm
- (valinnainen) ffmpeg videoiden uudelleenkoodaukseen – `npm run media` käyttää järjestelmän ffmpegiä

## Paikallinen kehitys ja esikatselu

```bash
npm ci                 # riippuvuudet lukitustiedostosta
npm run dev            # kehityspalvelin: http://127.0.0.1:5173/
```

Tuotantotyyppinen esikatselu (prerenderöity build, GitHub Pages -tyylinen palvelin):

```bash
npm run build          # oletustila preview: noindex, paikallinen esikatseluvastaaja lomakkeille
npm run preview        # http://127.0.0.1:4351/
```

Esikatselutilassa palaveripyyntö **ei lähetä mitään**: lomake ajaa saman validoinnin ja hinnan uudelleenlaskennan kuin backend ja näyttää onnistumissivulla merkinnän "Esikatselu – pyyntöä ei lähetetty". Design Systemin katselmointisivu: `/_design` (vain esikatselu- ja kehitysbuildeissa).

Tuotantobuild (vain tarkistuksia varten – julkaisu vaatii erillisen luvan, ks. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)):

```bash
SITE_MODE=production OUT_DIR=dist-prod node scripts/build.mjs
SITE_MODE=production OUT_DIR=dist-prod npm run check
npm run preview -- --dir dist-prod --port 4352 --base /     # http://127.0.0.1:4352/
```

PowerShellissa ympäristömuuttujat asetetaan erikseen:

```powershell
$env:SITE_MODE = 'production'; $env:OUT_DIR = 'dist-prod'; node scripts/build.mjs; npm run check
Remove-Item Env:SITE_MODE, Env:OUT_DIR
```

## Laatuportit

| Komento | Mitä tekee |
|---|---|
| `npm run lint` | ESLint + moduulirajat (domain/ puhdas, ui/ ei riipu domainista, ei `dangerouslySetInnerHTML`) |
| `npm run typecheck` | TypeScript strict |
| `npm test` | Vitest: hinnoittelu (P-xx), kalenteri (B-xx), valinnat, URL-koodekki, tila, referenssit, Apps Script (vm-hiekkalaatikko), kontrastit |
| `npm run build:core -- --check` | `apps-script/generated/Core.js` vastaa `src/domain/`-lähdettä |
| `npm run check` | valmiin buildin SEO-, linkki-, CSP- ja noindex-tarkistukset |
| `npm run check:references` | referenssien julkaisu- ja oikeusportti (R1–R10) |
| `npm run check:secrets` | salaisuusskanneri (repo + dist) |
| `npm run test:e2e` | Playwright: E2E, saavutettavuus (axe), responsiivisuus, SEO, tietosuoja |
| `npm run verify:deploy` | julkaisuportti: repo/haara, tila ↔ osoite, seloste, lomake, Apps Scriptin terveystarkistus, `release-checklist.json` (tuotannossa kaikki kovat kriteerit kuitattava) |
| `npm run validate` | kaikki yllä järjestyksessä |
| `npm run og` | OG-jakokuvat (`public/og/`, 1200 × 630) brändifonteilla |
| Lighthouse | `node C:\VERKKOSIVUT\Starter\scripts\speedtest.mjs --url http://127.0.0.1:4352/ --pages /,/digimarkkinointi --runs 3` (paikallinen tuotantobuild käynnissä) |

## Hakemistot

| Polku | Sisältö |
|---|---|
| `src/domain/` | puhdas TypeScript-ydin: hinnasto, valinnat, hinnoittelu, palaveriaika, lähetyksen skeema (jaetaan Apps Scriptin kanssa) |
| `src/state/` | valintatila (reducer), säilytys (sessionStorage + URL), kuitti, alkuperämetatieto |
| `src/features/` | sivut ja ominaisuudet (etusivu, palvelusivut, konfiguraattori, yhteenveto, kalenteri, referenssit…) |
| `src/ui/` | Design System -komponentit |
| `src/content/` | tekstit (`copy/`) ja referenssit (`references/`) |
| `src/styles/` | tokenit, teemat (duo / okkuva / hades), perustyylit, liike |
| `apps-script/` | Google Apps Script -backend + generoitu `Core.js` |
| `scripts/` | build, prerender, tarkistukset, media- ja ikoniputket |
| `tests/` | Playwright-testit |

## Mediatiedostot

Alkuperäiset kuvat ja videot säilytetään kansiossa `media-src/` (ei versionhallinnassa). Optimoidut johdannaiset: `npm run media` → `public/media/`. Brändi-ikonit: `npm run icons`. Referenssin lisääminen: [docs/REFERENCE_SYSTEM.md](docs/REFERENCE_SYSTEM.md) §8.
