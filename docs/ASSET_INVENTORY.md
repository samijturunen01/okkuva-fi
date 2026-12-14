# Asset Inventory – Okkuva × Hades Design

> Phase 1 -dokumentti · 14.12.2026. Mitat ja koot mitattu tiedostoista (tiedostootsakkeet, MP4 `moov`-atomit) read-only-klooneista.
> Lähteet: **okkuva** `83e1b82` · **hadesdesign** `61cec99` · **pielisen-lumo** `65a403b` · **kuljetus-jumppanen** `81d590f`.
> **Mitään ei ole kopioitu uuteen projektiin.** Suositus kertoo, kannattaako tiedosto ottaa Phase 3:ssa käyttöön ja millä ehdoilla.

Suositusluokat: **KÄYTÄ** (sellaisenaan) · **OPTIMOI** (käytä uudelleenkäsiteltynä) · **KORVAA** (tarvitaan parempi lähde) · **VAIN VIITTEENÄ** · **ÄLÄ KÄYTÄ**.
Oikeudet: **OK** (oma tuotos / OFL) · **VAHVISTA** (oikeus epäselvä) · **ASIAKKAAN** (kolmannen osapuolen omaisuutta).

## 1. Yhteenveto

| Ryhmä | Määrä | Koko yhteensä | Pääsuositus |
|---|---:|---:|---|
| Okkuvan videoreferenssit (täysi MP4) | 15 | 131,2 Mt | OPTIMOI + oikeudet VAHVISTA |
| Okkuvan hover-esikatselut (MP4, ei ääntä) | 15 | 4,2 Mt | KÄYTÄ / OPTIMOI |
| Okkuvan poster-kuvat (WebP) | 15 | 2,4 Mt | OPTIMOI (pienemmät leveydet + AVIF) |
| Okkuvan logot, ikonit, muotokuva | 12 | ~1,1 Mt | Logo KORVAA vektorilla |
| Hadesin referenssikuvakaappaukset (lähde) | 6 | 1,4 Mt | KÄYTÄ (Okkuva-kaappaus KORVAA) |
| Hadesin generoidut responsiiviset kuvat | 36 | ~1,4 Mt | Generoi uudelleen omalla putkella |
| Hadesin brändi-/ikonitiedostot | 8 | ~0,9 Mt | Merkki KÄYTÄ (SVG-koodista) |
| Pielisen Lumo -kuvat (`client/public`) | 44 | 11,2 Mt | ÄLÄ KÄYTÄ (asiakkaan) |
| Kuljetus Jumppanen -kuvat ja fontit | 13 + 7 fonttia | ~3,3 Mt | ÄLÄ KÄYTÄ (asiakkaan), paitsi luvalla |
| Fontit (npm-paketit) | 4 | – | KÄYTÄ (OFL-1.1) |

Alkuperäisiä videolähteitä (`.mov`) ei ole missään repositoriossa (`okkuva/.gitignore` sulkee ne pois) eikä niitä löytynyt `C:\VERKKOSIVUT`, `Downloads`, `Pictures`, `Documents` tai `Desktop` -kansioista → [GAP G-A4].

## 2. Okkuva – videoreferenssit

Jokaisesta videosta on kolme tiedostoa `okkuva/public/videos/`: `<slug>.mp4` (täysi, 720×1280, H.264 + AAC), `<slug>-preview.mp4` (6,0 s, 480×854, H.264, ei ääntä), `<slug>-poster.webp` (720×1280). Metatiedot: `okkuva/src/data/videos.js`. Kaikki 9:16 pystyvideoita.

| Slug | Nimi (`videos.js`) | Tyyppi `kind` | Kesto | Täysi MP4 | kbps | Esikatselu | Poster | Suositus |
|---|---|---|---:|---:|---:|---:|---:|---|
| `pulla-puoti` | Joensuun Pulla Puoti part 1 | own | 75,9 s | 10,7 Mt | 1158 | 306 kt | 212 kt | OPTIMOI · tärkein tavoittavuusnäyttö |
| `pulla-puoti-2` | Joensuun Pulla Puoti part 2 | own | 89,1 s | 13,2 Mt | 1212 | 171 kt | 232 kt | OPTIMOI |
| `kioski-70-luku` | Turtiaisen kioski part 1 | production (VisitKarelia) | 49,4 s | 7,5 Mt | 1243 | 212 kt | 182 kt | OPTIMOI · oikeudet VAHVISTA |
| `turtiaisen-kioski` | Turtiaisen kioski part 2 | own | 86,4 s | 13,3 Mt | 1265 | 171 kt | 228 kt | OPTIMOI |
| `herkkupaja` | Joensuun Herkkupaja | own | 65,5 s | 9,3 Mt | 1157 | 237 kt | 184 kt | OPTIMOI |
| `jatkoon-vai-ei-esittely` | Jatkoon vai ei? – Sarjan esittely | own | 37,6 s | 4,5 Mt | 975 | 229 kt | 132 kt | VAIN VIITTEENÄ (viihdekonsepti) |
| `aloha-ramen` | Jatkoon vai ei? – Ramen | own | 60,9 s | 6,5 Mt | 875 | 315 kt | 75 kt | VAIN VIITTEENÄ |
| `saaristo-puoti` | Jatkoon vai ei? – Saaristo Puoti | own | 56,8 s | 11,5 Mt | 1665 | 356 kt | 102 kt | VAIN VIITTEENÄ |
| `kolin-ryynanen` | Jatkoon vai ei? – Kolin Ryynänen | own | 54,9 s | 7,7 Mt | 1152 | 350 kt | 239 kt | VAIN VIITTEENÄ |
| `hammoodi-parturi` | Hammoodi Parturi (Blessattu vai kokattu) | own | 37,4 s | 6,2 Mt | 1349 | 187 kt | 222 kt | VAIN VIITTEENÄ |
| `parturi-riika` | Kokattu vai blessattu? – Parturi Riiassa | own | 29,6 s | 5,0 Mt | 1392 | 340 kt | 176 kt | ÄLÄ KÄYTÄ (heikot luvut, ei palvelua kuvaava) |
| `paateri-koli` | Taiteilijakoti Paateri (kohde-esittely) | production (VisitKarelia) | 68,9 s | 8,1 Mt | 958 | 287 kt | 160 kt | OPTIMOI · oikeudet VAHVISTA |
| `liekinheitin-kirkossa` | Liekinheitin kirkossa | production (VisitKarelia) | 56,9 s | 9,0 Mt | 1295 | 310 kt | 130 kt | OPTIMOI · **musiikkioikeudet VAHVISTA** |
| `karjalainen-kansanmusiikki` | Karjalaista kansanmusiikkia | production (VisitKarelia) | 35,0 s | 9,6 Mt | **2249** | 473 kt | 129 kt | OPTIMOI (bittinopeus poikkeava) · oikeudet VAHVISTA |
| `kekrijuhla` | Kekrijuhla | production (Kontiolahden kunta) | 61,0 s | 12,2 Mt | 1645 | 377 kt | 62 kt | OPTIMOI · oikeudet VAHVISTA |

Luokittelu palvelukategorioihin: [CONTENT_AUDIT.md](CONTENT_AUDIT.md) §3.

**Optimointitarve (havainnot, ei vielä ratkaisua):**

- 15 täyttä videota = 131 Mt; yksittäinen 4,5–13,3 Mt. Täysi video saa latautua vasta käyttäjän toiminnosta (`preload="none"`), muuten mobiilisuorituskyky romahtaa.
- Bittinopeus vaihtelee 875–2249 kbps saman resoluution sisällä → yhtenäinen uudelleenkoodaus parantaisi ennustettavuutta. Alkuperäistiedostoja ei ole, joten uudelleenkoodaus tehdään jo pakatusta materiaalista (laatuhäviö) [G-A4].
- Posterit 62–244 kt yhdessä 720×1280-koossa; korttikoossa tarvitaan pienempiä leveyksiä (esim. 360/540) ja AVIF/WebP-parit.
- Esikatselut (171–473 kt) ovat kohtuullisia; hover-esikatselu ei toimi kosketuslaitteilla.
- Okkuvan `scripts/optimize-media.mjs` tuottaa nämä kolme tiedostoa ffmpegillä (ks. [TECHNICAL_REUSE_AUDIT.md](TECHNICAL_REUSE_AUDIT.md)). ffmpeg ei ole asennettuna tällä koneella.

**Oikeudet (koskee kaikkia videoita):**

- Videoissa esiintyy kolmansia osapuolia (yrittäjät, esiintyjät, asiakkaat). Lupa käyttää videoita **Okkuvan omassa myyntimarkkinoinnissa** ei käy ilmi repositoriosta [G-A3].
- **Musiikki:** jos videoissa on Instagramin musiikkikirjaston kappaleita, lisenssi kattaa vain Instagramin; MP4:n isännöinti omalla sivustolla voi vaatia erillisen lisenssin tai äänettömän version [G-A3]. Erityisesti `liekinheitin-kirkossa` (euroviisukappale) ja `karjalainen-kansanmusiikki`.
- VisitKarelia- ja Kontiolahti-videot ovat tilaustöitä asiakkaan kanaviin; käyttöoikeus Okkuvan referenssinä vahvistettava [G-A3].

## 3. Okkuva – logot, ikonit ja kuvat

| Tiedosto | Polku | Tyyppi | Koko | Mitat | Käyttö nykyisin | Suositus | Oikeudet |
|---|---|---|---:|---|---|---|---|
| `okkuva-logo.png` | `okkuva/src/assets/` | Logo (sanamerkki + lasit), läpinäkyvä | 97 kt | 640×402 | Navbar, footer | KORVAA vektorilla; väliaikaisesti `@2x` | OK (oma brändi), fontti tuntematon |
| `okkuva-logo@2x.png` | `okkuva/src/assets/` | Logo | 313 kt | 1280×805 | Retina | OPTIMOI (paras saatavilla oleva rasteri) | OK |
| `okkuva-mark.png` | `okkuva/src/assets/` | Merkki (lasit) | 60 kt | 512×512 | – | **Duplikaatti** = `public/icon-512.png` (sama MD5) | OK |
| `favicon.svg` | `okkuva/public/` | Jäljitetty lasimerkki (SVG) | 3 kt | viewBox −40 −380 1420 1420 | Favicon | KÄYTÄ (Okkuva-polun ikoniksi) | OK |
| `favicon.ico`, `favicon-32.png` | `okkuva/public/` | Favicon | 1 kt | 32×32 | Favicon | Generoi uudelleen | OK |
| `apple-touch-icon.png` | `okkuva/public/` | Ikoni | 12 kt | 180×180 | iOS | Generoi uudelleen | OK |
| `icon-192.png`, `icon-512.png` | `okkuva/public/` | PWA-ikonit | 13 / 60 kt | 192 / 512 | Manifest | Generoi uudelleen | OK |
| `og-image.png` | `okkuva/public/` | Jakokuva | 127 kt | 1200×630 | OG | ÄLÄ KÄYTÄ – logo näkyy valkoisena laatikkona luonnonvalkoisella pohjalla; uusi sivusto tarvitsee uudet OG-kuvat | OK |
| `portrait-1400.webp` | `okkuva/src/assets/` | Danielin muotokuva | 340 kt | 1400×1750 | Esittely, CTA | KÄYTÄ (Okkuva-polku, Daniel-esiintyy-lisäpalvelu) | **VAHVISTA** kuvaaja |
| `portrait-800.webp` | `okkuva/src/assets/` | Muotokuva | 148 kt | 800×1000 | – | Generoi uudelleen lähteestä | VAHVISTA |
| `daniel-avatar.jpg` | `okkuva/public/brand/` | Instagram-profiilikuva | 6 kt | 150×150 | Reels-kerros | KÄYTÄ, jos Reels-kerros säilyy | OK (oma) |
| `visitkarelia-logo.jpg` | `okkuva/public/brand/` | VisitKarelian logo | 3 kt | 150×150 | Reels-kerros | ÄLÄ KÄYTÄ ilman lupaa | **ASIAKKAAN** (tavaramerkki) |
| `site.webmanifest`, `robots.txt` | `okkuva/public/` | Konfiguraatio | – | – | – | VAIN VIITTEENÄ | – |

## 4. Hades Design – logot, ikonit ja kuvat

| Tiedosto | Polku | Tyyppi | Koko | Mitat | Suositus | Oikeudet |
|---|---|---|---:|---|---|---|
| Logo-SVG (koodissa) | `hadesdesign/src/components/Logo.tsx`, `scripts/generate-assets.mjs` | Vektorimerkki | – | viewBox 0 0 32 32 | KÄYTÄ | OK |
| `favicon.svg` | `hadesdesign/public/` | Merkki SVG | 1 kt | 32×32 | KÄYTÄ | OK |
| `hades-design-mark.png` | `hadesdesign/public/brand/` | Merkki PNG | 204 kt | 2731×2731 | Generoi uudelleen järkevään kokoon | OK |
| `favicon-32.png` | `hadesdesign/public/` | Favicon | 10 kt | **171×171** (nimi 32) | Virheellinen koko – generoi uudelleen | OK |
| `icon-192.png` | `hadesdesign/public/` | PWA | 47 kt | **1024×1024** (manifest: 192) | Virheellinen koko | OK |
| `icon-512.png` | `hadesdesign/public/` | PWA | 155 kt | **2731×2731** (manifest: 512) | Virheellinen koko | OK |
| `apple-touch-icon.png` | `hadesdesign/public/` | iOS | 42 kt | **960×960** (odotus 180) | Virheellinen koko | OK |
| `og/hades-design-fi.png`, `-en.png` | `hadesdesign/public/og/` | Jakokuva | 236 / 227 kt | 1200×630 | VAIN VIITTEENÄ (hadesdesign.fi-sidonnainen) | OK |

Havainto: `generate-assets.mjs` renderöi PNG:t `density: 384` -asetuksella ilman `resize`-kutsua, joten ikonit ovat moninkertaisia nimettyyn kokoon nähden. Ei vaikuta uuteen projektiin, mutta tiedostoja ei pidä kopioida sellaisenaan.

### 4.1 Hadesin referenssikuvakaappaukset

| Tiedosto | Polku | Koko | Mitat | Kuvattu | Suositus |
|---|---|---:|---|---|---|
| `pielisen-lumo-desktop.webp` | `hadesdesign/assets-src/work/` | 607 kt | 2880×1800 | Live-sivu 14.10.2026 | KÄYTÄ (lähde responsiivisille versioille) |
| `pielisen-lumo-mobile.webp` | `hadesdesign/assets-src/work/` | 292 kt | 1170×2532 | 14.10.2026 | KÄYTÄ |
| `kuljetus-jumppanen-desktop.webp` | `hadesdesign/assets-src/work/` | 113 kt | 2880×1800 | 14.10.2026 | KÄYTÄ |
| `kuljetus-jumppanen-mobile.webp` | `hadesdesign/assets-src/work/` | 97 kt | 1170×2532 | 14.10.2026 | KÄYTÄ |
| `okkuva-desktop.webp` | `hadesdesign/assets-src/work/` | 145 kt | 2880×1800 | **Vanha okkuva.fi** (navissa "Hinnasto", "Tulokset"; otsikko "Videoita, jotka pysäyttävät scrollaamisen") | KORVAA – ei vastaa nykyistä okkuva.fi:tä |
| `okkuva-mobile.webp` | `hadesdesign/assets-src/work/` | 133 kt | 1170×2532 | Vanha okkuva.fi | KORVAA |
| 36 × `*-{390,640,780,960,1440,1920}.{avif,webp}` | `hadesdesign/public/images/work/` | 8–146 kt/kpl | ks. nimi | Generoitu yllä olevista | Generoi uudelleen omalla putkella; ÄLÄ kopioi |

Kuvakaappaukset on otettu omien asiakasprojektien julkisista sivuista; asiakkaan lupa referenssikäyttöön on oletettavasti annettu, koska ne ovat jo hadesdesign.fi:ssä → vahvistettava uudelle sivustolle [G-R3].

## 5. Referenssiprojektien omat materiaalit

### 5.1 Pielisen Lumo (`samijturunen01/pielisen-lumo`, yksityinen, `65a403b`)

44 kuvaa `client/public/images/` + `client/public/` (yht. 11,2 Mt; mm. `home-hero-1.webp` 2304×1728 666 kt, `gallery-*.webp` 31–775 kt, `paateri-*.webp`, `tapahtumat-*.webp`, `opengraph.jpg` 1280×720). Lisäksi `attached_assets/`-kansio (15 tiedostoa). Tiedostonimissä ääkkösiä ja välilyöntejä.
**Suositus: ÄLÄ KÄYTÄ** – asiakkaan (Pielisen Lumo Kulttuuriseura ry) kuvia; referenssissä käytetään kuvakaappausta. Oikeudet: ASIAKKAAN.

### 5.2 Kuljetus Jumppanen (`samijturunen01/kuljetus-jumppanen`, julkinen, `81d590f`)

| Tiedosto | Koko | Mitat | Suositus |
|---|---:|---|---|
| `kuljetus-jumppanen-logo.png` (juuri) | 985 kt | 1672×941 | ÄLÄ KÄYTÄ ilman lupaa (asiakkaan logo) |
| `public/logo-kuljetus-jumppanen.png` | 226 kt | 1200×467 | Sama |
| `public/og-kuljetus-jumppanen.png` | 155 kt | 1200×630 | ÄLÄ KÄYTÄ |
| `public/favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | 1–82 kt | 32–512 | ÄLÄ KÄYTÄ |
| `src/assets/lava-auto-{edesta,logo,sivulta}.webp` | 272–396 kt | 1600 leveä | ÄLÄ KÄYTÄ (asiakkaan) |
| `src/assets/logo-kuljetus-jumppanen{,-light}.png` | 84–87 kt | 640×249 | ÄLÄ KÄYTÄ ilman lupaa |
| `src/assets/roope-jumppanen.webp` (yrittäjän kuva) | 373 kt | 1457×1600 | ÄLÄ KÄYTÄ (henkilökuva) |
| `src/assets/fonts/*.woff2` (Archivo, Barlow; 7 kpl) | 14–35 kt | – | Ei tarvetta |

## 6. Fontit

| Fontti | Paketti | Lisenssi | Brändi | Suositus |
|---|---|---|---|---|
| Bricolage Grotesque Variable | `@fontsource-variable/bricolage-grotesque` | OFL-1.1 | Okkuva display | Ehdolla (Phase 2) |
| Instrument Sans Variable | `@fontsource-variable/instrument-sans` | OFL-1.1 | Okkuva body | Ehdolla |
| Fraunces Variable | `@fontsource-variable/fraunces` | OFL-1.1 | Hades display | Ehdolla |
| Hanken Grotesk Variable | `@fontsource-variable/hanken-grotesk` | OFL-1.1 | Hades body | Ehdolla |
| Okkuva-logon sanamerkin fontti | – | **Tuntematon** | Okkuva logo | Selvitettävä [G-A1] |

Fonttitiedostoja ei ole repositorioissa; ne asennetaan npm-paketteina (self-hosted, ei Google Fonts -pyyntöjä).

## 7. Päällekkäiset, vanhentuneet, heikkolaatuiset ja tarpeettomat

| Havainto | Tiedosto(t) | Toimenpide-ehdotus |
|---|---|---|
| Duplikaatti | `okkuva/src/assets/okkuva-mark.png` = `okkuva/public/icon-512.png` | Ota vain yksi |
| Duplikaatti | `pielisen-lumo/client/public/favicon.jpg` = `public/images/favicon.jpg` | Ei koske uutta projektia |
| Vanhentunut | `hadesdesign/assets-src/work/okkuva-*.webp` (ennen 14.10.2026 okkuva.fi) | Korvaa uudella kaappauksella tai poista Okkuva Hades-referensseistä [G-R2] |
| Vanhentunut | `hadesdesign` Okkuva-projektikuvaus mainitsee "pakettihinnasto" – poistettu okkuva.fi:stä `899fedf` (14.10.2026) | Ei kopioida |
| Heikkolaatuinen | `okkuva/public/og-image.png` (näkyvä valkoinen logolaatikko) | Ei käytetä |
| Väärät mitat | Hadesin `favicon-32.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Generoi uudelleen |
| Poikkeava bittinopeus | `karjalainen-kansanmusiikki.mp4` 2249 kbps / 35 s | Uudelleenkoodaus |
| Tarpeeton uudelle sivustolle | Okkuvan Jatkoon vai ei- ja Blessattu vai kokattu -viihdevideot | Korkeintaan tavoittavuusesimerkkeinä, ei palvelureferensseinä |
| Ei koske projektia | ~40 `*-demo`-repositoriota (spekulatiiviset konseptidemot, `noindex`) | **Ei saa esittää asiakasreferensseinä** [G-R4] |
