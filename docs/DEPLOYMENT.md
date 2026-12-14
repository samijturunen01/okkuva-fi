# Julkaisu, ympäristöt ja tuotantovalmius

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Päätökset: OP-11, TP-01, TP-25, TP-26. **Mitään tässä kuvattua ei ole tehty** – repositoriota, käyttöönottoja, DNS:ää tai julkaisuja ei ole luotu eikä muutettu (Phase 2 -rajoitus). Jokainen julkaisuun liittyvä toimenpide vaatii omistajan erillisen luvan.

## 1. Ympäristöt

| Ympäristö | Osoite | Build-tila | Backend | Indeksointi | Milloin |
|---|---|---|---|---|---|
| Kehitys | `localhost` (Vite) | `development` | Apps Script **testiprojekti** tai valevastaaja | – | Phase 3 |
| CI | GitHub Actions | `production` + `preview` | valevastaaja (Playwright) | – | jokainen push |
| Esikatselu | `https://samijturunen01.github.io/okkuva-fi/` | `preview` (`BASE_PATH=/okkuva-fi/`) | testiprojekti (hostname sallittu) | `noindex, nofollow`, ei sitemapia | Phase 3, ennen go-liveä |
| Tuotanto | `https://okkuva.fi/` | `production` | Apps Script **tuotantoprojekti** (Okkuvan tili) | indeksoitava | go-livestä alkaen |
| Tuotantoesikatselu go-liven jälkeen | paikallinen `npm run preview` (Starter `serve-dist`) + CI | `production` | valevastaaja | – | jatkokehitys |

Kun okkuva.fi on liitetty uuteen repoon, GitHub ohjaa projektiosoitteen custom domainiin, joten erillinen julkinen esikatselu ei ole enää käytettävissä samasta reposta. Tämä on hyväksytty (TP-25): jatkokehityksen tarkistukset tehdään tuotantobuildilla paikallisesti ja CI:ssä. Jos omistajat myöhemmin haluavat pysyvän julkisen esikatselun, vaihtoehto on toinen repositorio (vaatii luvan).

## 2. Repositorio

- **Uusi julkinen repositorio** `samijturunen01/okkuva-fi` (työnimi), paikallinen kansio `C:\VERKKOSIVUT\Okkuva-Hades`. Luonti vaatii omistajan luvan osavaiheessa 3.1 (G-N6).
- Sama tili kuin nykyinen `samijturunen01/okkuva` → `www`-CNAME (`samijturunen01.github.io`) ja apex-A/AAAA-tietueet (GitHub Pagesin osoitteet) pysyvät ennallaan → **ei DNS-muutoksia** (tarkistetaan lukuoperaatiolla ennen go-liveä).
- Asetukset: `main`-haaran suojaus (PR + vihreä CI pakollinen, ei force-pushia); GitHub Pages lähde = GitHub Actions; ympäristö `production` (vaadittu hyväksyjä: omistaja; deploy vain `main`ista); Dependabot-hälytykset ja -päivitykset; salaisuuksien skannaus päällä.
- **Muuttujat (`vars`)**: `DEPLOY_ENABLED` (`true` vasta julkaisuluvan jälkeen), `SITE_MODE`, `SITE_URL`, `BASE_PATH`, `FORM_ENDPOINT`, `TURNSTILE_SITE_KEY`, `MEDIA_BASE_URL`, `ANALYTICS_PROVIDER`. **Ei salaisuuksia** (build ei tarvitse niitä).
- `.gitignore`: `node_modules`, `dist`, `media-src/`, `.env*`, `.clasprc.json`, `test-results`, `playwright-report`.
- Alkuperäiset mediatiedostot (`media-src/`) säilytetään repositorion ulkopuolella (omistajien tallennus); repoon tulevat vain optimoidut johdannaiset (REFERENCE_SYSTEM §7).

## 3. CI/CD (GitHub Actions)

Pohjana Starterin `ci.yml` ja `deploy.yml` (S17).

**`ci.yml`** – jokainen push ja PR: `npm ci` → lint → typecheck → Vitest → `build:core`-tuoreus → build (production + preview) → `check-dist` → `check-references` → `check-secrets` → Playwright (TESTING §12) → raportit artefakteiksi.

**`deploy.yml`** – push `main`iin tai manuaalinen käynnistys:

```yaml
on: { push: { branches: [main] }, workflow_dispatch: {} }
concurrency: { group: pages, cancel-in-progress: false }
permissions: { contents: read, pages: write, id-token: write }
jobs:
  build:   # kaikki CI-portit + verify-deploy, SITE_MODE vars-arvosta
    if: ${{ vars.DEPLOY_ENABLED == 'true' }}
  deploy:
    needs: build
    environment: { name: production, url: ${{ steps.deployment.outputs.page_url }} }   # vaatii hyväksynnän
    steps: [ actions/deploy-pages ]
```

- Actions-versiot kuten Starterissa (`checkout`, `setup-node`, `upload-pages-artifact`, `deploy-pages` ajantasaiset major-versiot); kolmannen osapuolen actionit SHA-kiinnitettyinä.
- `verify-deploy` estää: väärän repon tai haaran, `preview`-buildin tuotantoon (ja päinvastoin), puuttuvan tietosuojaselosteen, `Core.js`:n ja Apps Scriptin terveystarkistuksen hinnastoversioiden eroavuuden, avoimet kovat julkaisukriteerit (§6, konfiguraatiotiedosto `release-checklist.json`, jonka omistaja kuittaa).
- GitHub Pagesin julkaisun aikakatkaisu on 10 min (tarkistettu 14.12.2026) – build-aika on minuutteja, media ladataan valmiina tiedostoina.

## 4. Apps Script -käyttöönotto

### 4.1 Projektit (TP-26)

| | Testiprojekti | Tuotantoprojekti |
|---|---|---|
| Google-tili | kehittäjän oma | **Okkuvan Gmail-tili** (okkuvalle@gmail.com) |
| Script Properties | `MODE=test`, `TO_EMAIL`, `TEST_REDIRECT_TO`, `ALLOWED_HOSTNAMES=localhost,samijturunen01.github.io`, `TURNSTILE_SECRET` | `MODE=production`, `TO_EMAIL=okkuvalle@gmail.com`, `ALLOWED_HOSTNAMES=okkuva.fi,www.okkuva.fi`, `TURNSTILE_SECRET` |
| Turnstile-widget | testiavaimet tai esikatselun widget | tuotantowidget (vain okkuva.fi) |
| Käyttöönoton luo | kehittäjä | **Daniel** (web-sovellus lähettää viestit käyttöönoton tekijän tilillä) |

### 4.2 Päivitysmenettely

1. `npm run build:core` → `clasp push` (testi) → savutesti (TESTING §5.3).
2. `clasp push` (tuotanto, editorioikeuksin) → **Daniel**: Manage deployments → Edit → New version (URL säilyy).
3. `GET …/exec?health=1` → `catalogVersions` ja `coreHash` vastaavat frontendin buildia.
4. Vasta tämän jälkeen frontendin julkaisu (jos muutos koskee molempia).

### 4.3 Hintamuutoksen järjestys (TP-20)

1. REQUIREMENTS.md päivitetään (omistajan päätös) → `catalog.ts` uusi versio, vanha säilyy `previous`-versiona Core.js:ssä.
2. Apps Script (§4.2) – hyväksyy molemmat versiot.
3. Frontend-julkaisu.
4. Seuraavana päivänä Apps Script ilman `previous`-versiota.

## 5. Go-live (osavaihe 3.16) ja palautus

### 5.1 Edellytykset

- [ ] Kaikki §6:n julkaisukriteerit kuitattu; omistajien **kirjallinen julkaisulupa** (päivämäärä ja kellonaika).
- [ ] Tuotannon Apps Script käyttöönotettu, terveystarkistus ok, oikea testipyyntö kulkenut (TESTING §11).
- [ ] Tuotannon Turnstile-widget: hostname okkuva.fi; Apps Scriptin `ALLOWED_HOSTNAMES` sama.
- [ ] okkuva.fi on **vahvistettu domain** GitHub-tilin Pages-asetuksissa (estää domainin kaappauksen siirron aikana, T11).
- [ ] DNS tarkistettu (vain luku): apex osoittaa GitHub Pagesiin, `www` → `samijturunen01.github.io`.
- [ ] Palautuspolku käyty läpi (§5.3) ja aikaikkuna sovittu (arkiaamu, hiljainen liikenne).

### 5.2 Vaiheet

1. **Vanha repo** `samijturunen01/okkuva`: poista custom domain Pages-asetuksista; aseta vanhan workflow'n `CUSTOM_DOMAIN`-muuttuja tyhjäksi tai poista julkaisu käytöstä, jottei vanha deploy palauta CNAMEa.
2. **Uusi repo**: `vars.DEPLOY_ENABLED=true`, `SITE_MODE=production`, `SITE_URL=https://okkuva.fi/`, `BASE_PATH=/`, tuotannon `FORM_ENDPOINT` ja `TURNSTILE_SITE_KEY`.
3. Pages-asetuksiin custom domain `okkuva.fi` → DNS-tarkistus → varmenne (yleensä minuutteja, enintään noin tunti; HTTPS-virheen mahdollisuus tänä aikana) → **Enforce HTTPS**.
4. Käynnistä `deploy.yml` → hyväksy `production`-ympäristö.
5. **Tarkistus:** etusivu ja palvelusivut; `www` → apex; vanhat polut ohjautuvat (SEO_ANALYTICS §4); `sitemap.xml`, `robots.txt`; CSP-konsoli puhdas; Turnstile; **yksi oikea palaveripyyntö** omistajan toimesta → Okkuvan viesti + vahvistus perillä.
6. Search Console: lähetä uusi sitemap, URL-tarkistus etusivulle ja palvelusivuille.
7. Ensimmäinen viikko: päivittäinen tarkistus (Apps Scriptin suoritukset, saapuneet pyynnöt, 404:t Search Consolessa).

### 5.3 Palautus (rollback)

- **Nopea palautus (minuutteja):** poista custom domain uudesta reposta → lisää vanhaan → (tarvittaessa) aja vanha deploy uudelleen. Vanha sivusto ja sen reCAPTCHA-lomakebackend ovat ennallaan, koska niitä ei poisteta vakiintumisjakson aikana.
- **Koodin palautus uudessa repossa:** `git revert` + deploy (edellinen versio).
- **Backendin palautus:** Apps Scriptin edellinen versio Manage deployments -näkymästä (URL ei muutu).
- Vakiintumisjakso **4 viikkoa**: vanhaa repoa ja vanhaa Apps Script -backendia ei arkistoida eikä poisteta. Sen jälkeen (omistajan luvalla) vanha repo arkistoidaan ja vanha backend poistetaan käytöstä.

## 6. Julkaisukriteerit (tuotantovalmius)

Kovat kriteerit estävät julkaisun; materiaalikohtaiset estävät vain kyseisen materiaalin.

| # | Kriteeri | Viite | Tyyppi |
|---|---|---|---|
| J1 | Rekisterinpitäjä määritelty; bundlen sopimusosapuoli ja laskutusjärjestely joko ratkaistu tai omistajien hyväksymä avoimena | G-L1, OP-09 | kova |
| J2 | Tietosuojaseloste hyväksytty ja julkaistu; säilytysajat päätetty | G-L3, G-N4 | kova |
| J3 | Okkuvan virallinen nimi/yritysmuoto footeriin ja JSON-LD:hen | G-L2 | kova |
| J4 | GitHub Pagesin käyttöehtojen jäännösriski hyväksytty (tai hosting-päätös muutettu) | G-N1, §7 | kova |
| J5 | Palvelukuvausten sisältö hyväksytty (UGC, kaupallinen yhteistyö, lisäpalvelut), mainonnan merkintä | G-C2–G-C4, G-L5 | kova |
| J6 | Danielin IG-, FB- ja TikTok-tilien URL:t | G-C1 | kova |
| J7 | **Toimitusvalmius (sisäinen, OP-07):** omistajat vahvistavat, että jokainen konfiguraattorissa myytävä palvelu voidaan toimittaa myyntihetkellä – TALOS (Meta App Review hyväksytty tai omistajien hyväksymä toimitussuunnitelma), ajanvarausalusta, verkkokauppa ja maksuintegraatiot (palveluntarjoaja) | G-TA1, G-TA2, G-TA4, G-D1, G-D2 | kova (sisäinen kuittaus) |
| J8 | "Suosittu"-merkinnän peruste kirjattu | OP-08, G-N8 | kova |
| J9 | Danielin Teams-tili kutsuu ulkoisia osallistujia | G-E5 | kova |
| J10 | Okkuvan Google-tili: 2FA, Apps Script valtuutettu ja käyttöönotettu | G-N7 | kova |
| J11 | Turnstile-tuotantowidget ja Cloudflare-pääsy | G-T6 | kova |
| J12 | Okkuvan logo (vektori tai hyväksytty jäljitys) | G-A1 | kova (laatu) |
| J13 | Referenssien ja videoiden oikeudet (asiakkaat, esiintyjät, musiikki), tekstitykset | G-A2, G-A3, G-R3, G-N5 | materiaalikohtainen |
| J14 | Kaikki TESTING §10–§11 portit vihreinä; Lighthouse-budjetit; axe 0 rikkomusta | TESTING | kova |
| J15 | Googlen kiintiöt ja GitHub Pagesin rajat tarkistettu uudelleen julkaisuviikolla | EMAIL_BACKEND §7, tämä dokumentti §7 | kova |

## 7. GitHub Pages: rajat ja käyttöehdot (R-T4)

### 7.1 Todennetut tiedot (docs.github.com, tarkistettu 14.12.2026)

- "Published GitHub Pages sites may be no larger than 1 GB." Lähderepositorion suositusraja 1 Gt.
- "GitHub Pages sites have a *soft* bandwidth limit of 100 GB per month." Rajoituksissa GitHub voi palauttaa HTTP 429 tai pyytää siirtämään sisällön CDN:ään tai toiseen palveluun.
- "GitHub Pages deployments will timeout if they take longer than 10 minutes." 10 buildin tuntiraja ei koske omaa Actions-työnkulkua.
- Käyttörajoitus: "GitHub Pages is not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site, or any other website that is primarily directed at either facilitating commercial transactions or providing commercial software as a service (SaaS)."
- "GitHub Pages sites shouldn't be used for sensitive transactions like sending passwords or credit card numbers."
- Acceptable Use Policies §10: sisällön pääpaino ei saa olla mainonnassa tai promootiossa, "This includes Content posted in or through Pages."
- GitHub kirjaa Pages-kävijöiden IP-osoitteet tietoturvasyistä (mainitaan tietosuojaselosteessa).
- Pages yksityisestä reposta vaatii maksullisen GitHub-tilauksen (GitHubin tilaussivujen mukaan; vahvistetaan repoa luotaessa) → julkinen repo (TP-01).

### 7.2 Arvio tälle sivustolle

| Näkökulma | Arvio |
|---|---|
| Maksut, salasanat, korttitiedot | **ei** – sivusto ei käsittele niitä (lomake kulkee Apps Scriptiin) |
| Sitovat tilaukset, verkkokauppa | **ei** – vain sitoumukseton palaveripyyntö |
| SaaS | **ei** |
| "Online business" / promootio | **jäännösriski** – sivusto on kahden yrityksen markkinointi- ja myyntisivusto. Ehtojen sanamuoto jättää tulkinnanvaraa; okkuva.fi ja hadesdesign.fi ovat jo nyt GitHub Pagesissa vastaavalla käytöllä. |
| Kaista ja koko | selvästi rajojen alla (REFERENCE_SYSTEM §7.6: ≈ 136 Mt, ≈ 7 Gt/kk 2 000 käynnillä) |
| Vaikutus, jos GitHub rajoittaa | sivusto voi olla poissa käytöstä, kunnes siirto toiseen hostingiin tehdään (§7.3); lomakebackend ja sähköpostit eivät riipu GitHubista |

**Suositus:** julkaistaan GitHub Pagesissa omistajien hyväksymänä jäännösriskinä (J4), koska sivusto ei käsittele maksuja eikä tilauksia, liikenne on pientä ja siirto on valmisteltu. Vaihtoehto on päättää ennen julkaisua toisesta staattisesta hostingista (esim. palvelu, jonka ehdot sallivat kaupallisen käytön) – tämä on omistajien päätös (OP-11: hostingia ei vaihdeta itsenäisesti).

### 7.3 Siirto toiseen hostingiin (valmisteltu, ei tehdä)

Arkkitehtuuri on hosting-riippumaton (ARCHITECTURE §12). Siirto: sama `dist` (`BASE_PATH=/`) uuteen staattiseen palveluun → custom domain siellä → DNS-tietueiden muutos Cloudflaressa (vaatii luvan) → Turnstile-hostname ja Apps Script ennallaan → ohjaussivut toimivat sellaisenaan. Arvioitu työ 1–2 h + DNS:n leviäminen.

## 8. Valvonta julkaisun jälkeen

- Apps Script: Executions-näkymä (virheet, kestot), Okkuvan viestin kiintiövaroitukset.
- Search Console: kattavuus, ohjaukset, 404:t, Core Web Vitals.
- Kuukausittain: kaistan käyttö (GitHubin ilmoitukset), repositorion koko, riippuvuuspäivitykset (Dependabot), Googlen ja GitHubin rajojen muutokset.
- Gmail: pyyntöviestien säilytysajan mukainen poisto (G-N4).
