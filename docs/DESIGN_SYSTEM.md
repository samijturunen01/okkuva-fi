# Design System – Okkuva × Hades Design

> Phase 2 · 14.12.2026 · tila: **ehdotus, odottaa omistajan hyväksyntää**. Päätökset: TP-03, TP-04, TP-11–TP-14, TP-35; korjaukset OP-30/TP-37 (§6.2, §7) ja OP-31/TP-38 (§6.14).
> Lähtöaineisto: [BRAND_AUDIT.md](BRAND_AUDIT.md), [ASSET_INVENTORY.md](ASSET_INVENTORY.md). Visuaalinen näyte (staattinen, avataan selaimessa): [design/design-board.html](design/design-board.html). Rakenne: [WIREFRAMES.md](WIREFRAMES.md).
> Kaikki tämän dokumentin kontrastiluvut on laskettu WCAG 2.x -kaavalla token-arvoista 14.12.2026.

## 1. Konsepti: "Valo ja ahjo"

Brändejä ei pakoteta samanlaisiksi – niiden ero tehdään näkyväksi ja hallituksi:

| | **Okkuva – Päivänvalo** | **Hades Design – Ahjo** | **Yhteinen – Kultainen tunti** |
|---|---|---|---|
| Tunnelma | lämmin, valoisa, leikkisä, ihmisläheinen | tumma, tarkka, syvä, premium | lämmin paperi, rauhallinen, kehystää molemmat |
| Pohja | kerma `#fffcf8` | obsidiaani `#09080d` | paperi `#f5f0e8` |
| Display-fontti | Bricolage Grotesque | Fraunces (kursiivi korostuksiin) | ei omaa – brändit puhuvat omilla fonteillaan |
| Erityispiirre | linssigradientti, pyöreät muodot, tarramaiset merkit, pysty-videokortit | alhaalta hehkuva ember-valo, violetti reunavalo, savulasipinnat | kaksi brändipintaa rinnakkain (kerma + obsidiaani) |
| Käyttö | `/digimarkkinointi/*` | `/verkkosivut/*` | etusivu, `/kunnon-boosti/*`, kiitos, yleissivut |

**Yhdistävät elementit (kaikissa teemoissa):** lämmin oranssi toimintaväri ja sama ensisijainen painike (TP-13), sama käyttöliittymäfontti Hanken Grotesk (TP-12), sama liikekieli ja easing `cubic-bezier(0.16, 1, 0.3, 1)` (molempien brändien nykyinen käyrä), pilleripainikkeet, sama hintayhteenvedon rakenne ja etenemispalkki. Näin käyttäjä kokee yhden käyttöliittymän, jonka "valaistus" vaihtuu polun mukaan.

**Periaatteet**

1. **Conversion First:** yksi ensisijainen toiminto näkymää kohden; hinta aina näkyvissä vaiheessa 3; selkeys ennen koristetta.
2. **Premium Always:** typografinen hierarkia, runsas tila, hillitty mutta laadukas liike, ei geneerisiä kuvituskuvia.
3. **Rehellisyys:** ei pimeitä kuvioita, ei keinotekoista kiirettä, valittu ≠ suositeltu (eri visuaaliset merkit), hinnan jokainen osa näkyvissä.

## 2. Värit

### 2.1 Perusvärit (primitiivit)

| Ryhmä | Token | Arvo | Huomio |
|---|---|---|---|
| Kerma (Okkuva) | `--c-cream-50` / `-100` / `-200` | `#fffcf8` / `#fff8f1` / `#fff3e8` | Okkuvan nykyiset |
| Paperi (yhteinen) | `--c-paper-100` / `-200` / `-300` | `#f5f0e8` / `#ece5da` / `#d9d0c3` | uusi, kerman ja obsidiaanin välissä |
| Muste (Okkuva) | `--c-ink-900` / `-700` / `-500` | `#121213` / `#4b4a48` / **`#6e6a63`** | `-500` korjattu (ent. `#79766f` 4,43:1 ❌) |
| Muste (yhteinen) | `--c-graphite-900` / `-700` / `-500` | `#17151a` / `#4a4650` / `#6b6570` | uusi |
| Obsidiaani (Hades) | `--c-obsidian-950` / `-900` / `-850` / `-800` / `-700` / `-500` | `#060509` / `#09080d` / `#100e16` / `#17141f` / `#2a2633` / `#6c6480` | Hadesin nykyiset + reunat |
| Sumu (Hades-teksti) | `--c-mist-100` / `-300` / `-500` | `#ece8f2` / `#bdb6ca` / `#958da4` | Hadesin nykyiset |
| Oranssi | `--c-amber-400` / `--c-orange-500` / `--c-orange-700` / `--c-orange-750` | `#ffa53a` / `#f86b2c` / `#c2410c` / `#b63c0b` | `-700`/`-750` tekstikäyttöön vaalealla |
| Ember (Hades) | `--c-ember-400` / `-300` / `--c-ember-ink` | `#ff7a3d` / `#ffb36b` / `#1c0c05` | tekstinä vain tummalla |
| Reunavalo (Hades) | `--c-rim-400` / `-300` | `#a58bff` / `#c7b6ff` | koriste, linkit tummalla |
| Koriste | `--c-red-deep` | `#e8352a` | **vain koristeena**, ei tekstin taustana |
| Tila, vaalea | success / danger / warning | `#1d6b3f` / `#b42318` / `#8a5300` | – |
| Tila, tumma | success / danger / warning | `#7fe0b0` / `#ff8f8f` / `#ffcf70` | – |
| Tilasävyt, vaalea | success-bg / danger-bg / warning-bg | `#e6f4ec` / `#fdecea` / `#fdf3e1` | – |
| Tilasävyt, tumma | success-bg / danger-bg / warning-bg | `#10261c` / `#2a1214` / `#2a2010` | – |

### 2.2 Semanttiset tokenit teemoittain

| Token | `duo` | `okkuva` | `hades` |
|---|---|---|---|
| `--canvas` | `#f5f0e8` | `#fffcf8` | `#09080d` |
| `--surface` | `#fffcf8` | `#ffffff` | `#100e16` |
| `--surface-alt` | `#ece5da` | `#fff3e8` | `#17141f` |
| `--ink` | `#17151a` | `#121213` | `#ece8f2` |
| `--ink-2` | `#4a4650` | `#4b4a48` | `#bdb6ca` |
| `--ink-3` | `#6b6570` | `#6e6a63` | `#958da4` |
| `--border` (koriste) | `#d9d0c3` | `#efe3d6` | `#2a2633` |
| `--border-strong` (≥ 3:1) | `#8a8178` | `#857b70` | `#6c6480` |
| `--accent-text` | `#b63c0b` | `#c2410c` | `#ff7a3d` |
| `--action-bg` | `linear-gradient(135deg, #ffa53a, #f86b2c)` | sama | sama |
| `--action-ink` | `#121213` | `#121213` | `#121213` |
| `--selected-bg` | `#fbeadc` | `#fff3e8` | `#1c130f` |
| `--selected-border` | `#b63c0b` | `#c2410c` | `#ff7a3d` |
| `--focus-ring` | `#17151a` | `#121213` | `#ffb36b` |
| `--success` / `--discount` | `#1d6b3f` | `#1d6b3f` | `#7fe0b0` |
| `--danger` | `#b42318` | `#b42318` | `#ff8f8f` |
| `--warning` | `#8a5300` | `#8a5300` | `#ffcf70` |
| `--glow` | `0 10px 30px rgb(248 107 44 / .22)` | sama | `0 0 0 1px rgb(255 122 61 / .35), 0 18px 48px rgb(255 106 43 / .28)` |
| `--shadow-card` | `0 1px 2px rgb(23 21 26 / .06), 0 12px 32px rgb(23 21 26 / .07)` | sama, lämpimämpi | `0 0 0 1px rgb(255 255 255 / .06), 0 20px 48px rgb(0 0 0 / .5)` |
| `color-scheme` / `theme-color` | light / `#f5f0e8` | light / `#fffcf8` | dark / `#09080d` |

### 2.3 Brändipinnat (sisäkkäisyys, TP-11)

`<html data-theme="duo">` asettaa sivun teeman. Mikä tahansa elementti voi määrittää `data-surface="okkuva"` tai `data-surface="hades"`, jolloin sen sisällä semanttiset tokenit vaihtuvat. Käyttö: etusivun palvelukortit (jokainen kortti omalla brändipinnallaan), Kunnon boosti -konfiguraattorin osiot (verkkosivut obsidiaanipaneelissa, digimarkkinointi kermapaneelissa), ristiinmyyntikortit (jaettu pinta).

### 2.4 Kontrastit (WCAG 2.2 AA: teksti ≥ 4,5:1, suuri teksti ja käyttöliittymäkomponentit ≥ 3:1)

| Pari | Suhde | | Pari | Suhde |
|---|---:|---|---|---:|
| duo `--ink` / canvas | 15,98 | | okkuva `--ink` / canvas | 18,30 |
| duo `--ink-2` / canvas | 8,11 | | okkuva `--ink-2` / canvas | 8,65 |
| duo `--ink-3` / canvas | 4,98 | | okkuva `--ink-3` / canvas | 5,26 |
| duo `--ink-3` / surface-alt | 4,51 | | okkuva `--ink-3` / surface-alt | 4,93 |
| duo `--accent-text` / canvas | 5,09 | | okkuva `--accent-text` / canvas | 5,06 |
| duo `--accent-text` / surface-alt | 4,61 | | okkuva `--accent-text` / surface-alt | 4,74 |
| duo `--accent-text` / selected-bg | 4,92 | | okkuva `--ink` / selected-bg | 17,15 |
| duo `--border-strong` / canvas | 3,37 | | okkuva `--border-strong` / surface | 4,15 |
| hades `--ink` / canvas | 16,53 | | `--action-ink` / `#f86b2c` (painikkeen tummin kohta) | 6,36 |
| hades `--ink-2` / surface | 9,77 | | `--action-ink` / `#ffa53a` | 9,54 |
| hades `--ink-3` / surface | 6,04 | | success `#1d6b3f` / kerma · paperi | 6,36 · 5,74 |
| hades `--accent-text` / surface | 7,39 | | danger `#b42318` / kerma · paperi | 6,43 · 5,80 |
| hades `--ink-3` / selected-bg | 5,76 | | warning `#8a5300` / kerma · paperi | 6,19 · 5,58 |
| hades `--border-strong` / surface · surface-alt | 3,44 · 3,26 | | hades success / danger / warning (surface) | 12,03 / 8,74 / 13,14 |
| hades `--focus-ring` / surface-alt | 10,30 | | tilatekstit omilla tilasävyillään | 5,74–10,98 |

**Korjatut Phase 1 -ongelmat (TP-14):** Okkuvan `--ink-3` 4,43 → 5,26; oranssi `#f86b2c` tekstinä vaalealla (2,88) → `--accent-text`; valkoinen teksti oranssilla painikkeella (2,94) → tumma teksti (6,36); musta teksti `#e8352a`:lla (4,43) → punainen poistettu painikkeen gradientista; ember vaalealla (2,53) → ember vain tummalla. Huom. `#c2410c` ei riitä duo-teeman `surface-alt`-pinnalla (4,14) → duo käyttää `#b63c0b`:tä.

**Ei pelkkä väri (WCAG 1.4.1):** valittu tila = väri + reunus + valintamerkki + sana "Valittu" (ruudunlukijalle tila natiivisti); virhe = väri + ikoni + teksti; alennus = väri + miinusmerkki + selite.

## 3. Typografia

### 3.1 Fontit (TP-12, TP-35)

| Rooli | Fontti | Akselit | Lataus |
|---|---|---|---|
| UI ja leipäteksti (kaikki teemat) | **Hanken Grotesk Variable** | wght 300–800 | esiladattu (latin, sis. å ä ö) |
| Okkuva display | **Bricolage Grotesque Variable** | wght 400–800, opsz | okkuva- ja duo-teemoissa (etusivun Okkuva-kortti, Kunnon boosti) |
| Hades display | **Fraunces Variable** (+ italic) | wght 400–700, opsz, SOFT | hades- ja duo-teemoissa |

Kaikki OFL-1.1, itse isännöidyt (`@fontsource-variable/*`), `font-display: swap`, varafontit metriikkasäädöillä (`size-adjust`) CLS:n minimoimiseksi. Hinnoissa `font-variant-numeric: tabular-nums` (Hanken Groteskin `tnum` varmistetaan osavaiheessa 3.2).

### 3.2 Asteikko (fluidi, rem = 16 px)

| Token | Koko | Riviväli | Paino | Käyttö |
|---|---|---|---|---|
| `--fs-display` | `clamp(2.5rem, 1.6rem + 4vw, 5rem)` | 1.0 | display 700 | palvelusivujen H1, etusivun korttiotsikot |
| `--fs-h1` | `clamp(2rem, 1.5rem + 2.2vw, 3.25rem)` | 1.08 | 700 | sivun H1 (etusivu, konfiguraattori, yhteenveto) |
| `--fs-h2` | `clamp(1.5rem, 1.25rem + 1.1vw, 2.25rem)` | 1.15 | 700 | osiot |
| `--fs-h3` | `clamp(1.125rem, 1.05rem + 0.4vw, 1.375rem)` | 1.25 | 650 | korttiotsikot |
| `--fs-lead` | `clamp(1.0625rem, 1rem + 0.35vw, 1.25rem)` | 1.55 | 400 | johdannot |
| `--fs-body` | `1rem` (mobiili) / `1.0625rem` (≥ 1024) | 1.6 | 400 | leipäteksti |
| `--fs-small` | `0.875rem` | 1.5 | 450 | selitteet, hinnan alv-merkintä |
| `--fs-price-xl` | `clamp(1.75rem, 1.4rem + 1.4vw, 2.5rem)` | 1.0 | 750, tnum | kokonaishinta |
| `--fs-price` | `1.0625rem` | 1.3 | 600, tnum | rivihinnat |

### 3.3 Otsikkohierarkia teemoittain

| Taso | duo | okkuva | hades |
|---|---|---|---|
| H1 sivun otsikko | Hanken 800, tiukka kirjainväli −0,02 em | Bricolage 750 | Fraunces 600, avainsana kursiivina `--accent-text` |
| H2 osio | Hanken 700 | Bricolage 700 | Fraunces 600 |
| H3 kortti | Hanken 650 | Hanken 650 | Hanken 650 |
| Pieni yläotsikko (eyebrow) | Hanken 650, 0.8125rem, versaali, kirjainväli 0,08 em, `--ink-2` | sama | sama, `--c-rim-300` |

Rivinpituus 60–72 merkkiä; otsikoissa `text-wrap: balance`, leipätekstissä `hyphens: auto` (`lang="fi"`). Täsmälleen yksi H1 sivulla.

## 4. Tila, ruudukko ja muodot

- **Välistys (4 px -pohja):** `--sp-1 … --sp-10` = 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px.
- **Ruudukko:** 12 saraketta, sisältö max 1 240 px, reunat 16 px (mobiili) / 24 px (≥ 768) / 32 px (≥ 1024). Konfiguraattori ≥ 1024 px: sisältö 8 saraketta + yhteenvetopaneeli 4 saraketta (360–400 px), väli 40 px.
- **Pyöristykset:**

| Token | duo | okkuva | hades |
|---|---|---|---|
| `--r-sm` (kentät, pienet merkit) | 10 px | 12 px | 10 px |
| `--r-md` (valintakortit) | 18 px | 22 px | 16 px |
| `--r-lg` (paneelit, palvelukortit) | 28 px | 32 px | 24 px |
| `--r-pill` (painikkeet, chipit) | 999 px | 999 px | 999 px |

- **Kerrokset (z-index):** sisältö 0 · tarttuva paneeli 10 · mobiilin hintapalkki 30 · bottom sheet 40 · dialogi 50 · ilmoitukset 60.

## 5. Taustat

Ei valokuvataustoja eikä tekoälykuvia; taustat ovat CSS-gradientteja (kevyitä, ei WebGL:ää – TP-04).

| Teema | Tausta |
|---|---|
| duo | paperi `#f5f0e8` + hyvin hienovarainen yläkulman lämmin säde (`radial-gradient` amber 6 % → läpinäkyvä) |
| okkuva | kerma + kaksi pehmeää "linssiheijastusta" (amber → oranssi, 10–14 % peittävyys) osioiden välissä; tarramaiset korostukset |
| hades | obsidiaani + alhaalta nouseva ember-hehku (`radial-gradient` `#ff6a2b` 18 % → 0) ja ylhäällä ohut violetti reunavalo (`#a58bff` 10 %); paneelit savulasina (`--surface` 85 % + `backdrop-filter: blur(16px)` vain, jos tuettu ja ei reduced transparency) |
| bundle-paneelit | kermapaneeli ja obsidiaanipaneeli samalla paperipohjalla; jakava "×"-saumamerkki osioiden välissä |

## 6. Komponentit

### 6.1 Painikkeet

| Muunnelma | Ulkoasu | Käyttö |
|---|---|---|
| **Ensisijainen** | `--action-bg` gradientti, teksti `--action-ink` 650, pilleri, korkeus 52 px (mobiili 48), oikealla nuoli | yksi per näkymä: "Tutustu", "Kokoa paketti", "Jatka yhteenvetoon", "Varaa maksuton palaveri" |
| Toissijainen | läpinäkyvä, 1,5 px `--border-strong`, teksti `--ink` | "Takaisin", "Muokkaa valintoja" |
| Tekstipainike | `--accent-text`, alleviivaus hoverissa | "Kumoa", "Lue lisää", "Poista verkkosivupalvelut" |
| Ikonipainike | 44 × 44 px, `aria-label` | määrävalitsimen −/+, dialogin sulku |

Tilat: hover (vaalennus 6 %, nuoli liukuu 2 px; vain `hover: hover` -laitteilla), aktiivinen (skaala 0,98), **fokus** (2 px `--focus-ring` + 2 px väli `--canvas`, aina näkyvä, ei poisteta), lataus (spinneri + "Lähetetään…", `aria-busy`, leveys ei muutu), estetty (vältetään; käytetään vain kun toiminto on mahdoton ja syy kerrotaan vieressä).

### 6.2 Palvelukortit (etusivu, "portaalit") – allekkain (OP-30, TP-37)

Kolme palvelukokonaisuutta **pystysuunnassa allekkain** järjestyksessä **1 Okkuva – Digimarkkinointi → 2 Hades Design – Verkkosivut → 3 Okkuva × Hades Design – Kunnon boosti**; vasta niiden jälkeen referenssit ja työnäytteet. Kortit ovat allekkain **kaikilla näyttöleveyksillä**, myös suurilla desktop-näytöillä – pääpalvelukorteille **ei käytetä kolmen (eikä kahden) sarakkeen ruudukkoa millään breakpointilla**. Jokainen kortti käyttää sisältöalueen koko leveyden (max 1 240 px); korttien väli 32 px (desktop) / 20 px (mobiili).

**Koko kortti on yksi suuri linkki** (`<a>`), jonka saavutettava nimi on otsikko ja kuvaus on lyhyt kuvaus + hinta (`aria-labelledby`/`aria-describedby`). Kortin sisällä ei ole muita interaktiivisia elementtejä: "Tutustu … →" näyttää ensisijaiselta painikkeelta, mutta on visuaalinen toimintavihje (`<span>`). Koko kortin alue on klikattava ja kosketettava.

| Leveys | Kortin sisäinen asettelu |
|---|---|
| < 1024 px | pystysuunnassa: brändimerkki → otsikko → kuvaus → chipit → visuaali → hinta / ehdot → toimintavihje; sisäreunus 20–24 px |
| ≥ 1024 px | vaakajako: **teksti 5/12 vasemmalla, visuaalinen materiaali 7/12 oikealla**, sama järjestys kaikissa korteissa; sisäreunus 48 px, väli 56 px, korkeus n. 440–520 px |

| Kortti | Pinta | Tekstisarake | Visuaali |
|---|---|---|---|
| 1 Okkuva – Digimarkkinointi | `data-surface="okkuva"` kerma, linssiheijastus (vaalea Okkuva-ilme) | Okkuva-logo, "Digimarkkinointi" (Bricolage), "UGC-videot yrityksesi kanaviin ja kaupalliset yhteistyöt Danielin somekanavilla", chipit UGC-markkinointi · Kaupallinen yhteistyö, "alkaen 200 € + alv", "Tutustu digimarkkinointiin →" | kolme pystyvideon posteria puhelinkehyksissä (todelliset työnäytteet, oikeudet vahvistettava) |
| 2 Hades Design – Verkkosivut | `data-surface="hades"` obsidiaani, ember-hehku alhaalta, violetti reunavalo (tumma Hades-ilme) | Hades-merkki, "Verkkosivut" (Fraunces-kursiivi), "Myyntiä tukevat verkkosivut, jotka päivittyvät Facebookista", chipit Yksi- tai monisivuiset · Päivittyy Facebook-julkaisuista, "alkaen 800 € + alv", "Tutustu verkkosivuihin →" | asiakastyön kuvakaappaus selainkehyksessä + mobiilikehys (oikeudet G-R3; ei TALOS-merkintöjä asiakastyön päälle) |
| 3 Kunnon boosti | jaettu: paperi (duo), sisällä kaksi brändipaneelia | "Okkuva × Hades Design", "Kunnon boosti" (Bricolage), "Verkkosivut ja digimarkkinointi yhdessä – yksi kokonaisuus ja yksi maksuton palaveri", merkki "−20 % kaikista kertaluonteisista hinnoista", ehdot (verkkosivut, vähintään yksi Okkuvan palvelu, 90 min palaveri), "Tutustu Kunnon boostiin →" | **Okkuva (kermapaneeli: logo, Digimarkkinointi) ja Hades Design (obsidiaanipaneeli: merkki, Verkkosivut) rinnakkain** "×"-saumalla – rinnakkain myös mobiilissa kahtena puolikkaana |

Jokaisella kokonaisuudella on oma display-fontti, pinta ja visuaali, joten identiteetit erottuvat vahvasti; yhteinen oranssi toimintavihje ja sama korttirakenne pitävät ne yhtenä valintana. Okkuva-logo on aina vaalealla pinnalla (§9). Visuaalit ovat koristeellisia kortin linkin sisällä (`alt=""`/`aria-hidden`); posterit ladataan laiskasti ensimmäistä korttia lukuun ottamatta.

Hover/fokus: kortti nousee 4 px, varjo syvenee, Okkuva-kortissa linssiheijastus liukuu, Hades-kortissa ember-hehku voimistuu, toimintavihjeen nuoli liukuu 2 px. Fokusrengas koko kortin ympärillä. Ei hover-riippuvuutta kosketuslaitteilla. Reduced motion: vain varjo ja reunus.

### 6.3 Valintakortit (konfiguraattori)

Natiivit `<input type="radio|checkbox">` + `<label>` koko kortin alueella (kosketusalue = kortti; WCAG 2.5.8 täyttyy reilusti).

Anatomia: valintaindikaattori (ympyrä/neliö, 22 px, reunus `--border-strong` ≥ 3:1) · otsikko (H3-tyyli) · hinta oikeassa yläkulmassa (`--fs-price`, tnum, "+ alv" pienellä) · lyhyt kuvaus · valinnaiset merkit (**Suosittu**, "Säästät 50 €") · sisäkkäiset lisävalinnat (näkyvät vain valittuna).

| Tila | Visuaalinen | Saavutettavuus |
|---|---|---|
| Oletus | `--surface`, 1 px `--border`, varjo `--shadow-card` | – |
| Hover | reunus `--border-strong`, nousu 2 px | vain hover-laitteilla |
| Fokus | fokusrengas kortin ympärillä (`:has(:focus-visible)`) | näkyvä aina |
| **Valittu** | `--selected-bg`, 2 px `--selected-border`, valintamerkki täytetyssä indikaattorissa, pieni teksti "Valittu" | natiivi `checked`; teksti näkyvä myös värisokeille |
| Suositeltu (Suosittu) | merkki kortin yläreunassa (`--accent-text` reunus, ei täyttöä) | merkki on osa nimeä: "Monisivuiset verkkosivut, suosittu" – **ei esivalintaa** |
| Virhe (pakollinen puuttuu) | ryhmän ympärillä `--danger`-reunus, ryhmän alla virheteksti ikoneineen | `aria-describedby`, virheyhteenveto linkittää ryhmään |
| Ei käytettävissä | ei käytetä – ehdolliset valinnat piilotetaan kokonaan (esim. maksutavat ennen verkkokauppaa) | – |

Toisensa poissulkevat (verkkosivujen tyyppi, UGC-määrä) ovat `fieldset` + radio; monivalinnat checkbox. UGC-määrässä on näkyvä vaihtoehto "Ei videoita" (radiota ei voi poistaa muuten).

### 6.4 Määrävalitsin (stepper)

`[−] [ 2 ] [+]` + selite "/ 3 videota · 50 €/video" + rivisumma. Natiivi `<input type="number" inputmode="numeric">` (min/max), −/+ ikonipainikkeet (`aria-label="Vähennä: Daniel esiintyy"`). Rajalla painike on `aria-disabled` ja vieressä selite "Enintään valittu videomäärä (3)". Rajaus (N-01) näytetään ilmoituksena (6.11), ei hiljaa.

### 6.5 Hintayhteenveto

**Desktop (≥ 1024 px): tarttuva sivupaneeli** (`position: sticky; top: 24px`), `--surface`, `--r-lg`.

1. Otsikko "Pakettisi" + polun nimi.
2. Rivit ryhmittäin (Verkkosivut · Digimarkkinointi), rivi = nimi + määrä + hinta (tnum, oikealle tasattu).
3. Väliviiva → (bundle) "Normaalihinta" → "Kunnon boosti −20 %" → **"Kertaluonteinen yhteensä 1 640 € + alv"** (`--fs-price-xl`).
4. Kuukausiosio omalla taustallaan `--surface-alt`: rivit + "Kuukausittain 95 €/kk + alv · ei alennusta".
5. Ehdollinen osio (kaupallinen yhteistyö): "Mahdollinen myöhempi lisälaskutus 0–300 € + alv / video" + "Miten?"-linkki laskuriin.
6. Huomautukset (hosting erikseen, maksupalvelun kulut, verkkotunnus).
7. "Palaveri 30/60/90 min · maksuton".
8. Ensisijainen painike "Jatka yhteenvetoon".

Tyhjä tila: "Et ole vielä valinnut palveluita. Valitse vasemmalta – hinta päivittyy tähän heti." Hinnan muutos: summa vaihtuu 160 ms ristihäivytyksellä ja lyhyellä taustakorostuksella; ruudunlukijalle `aria-live="polite"`, viive 600 ms (ei jokaista askelta): "Kertaluonteinen hinta 1 640 euroa plus alv."

**Mobiili ja tabletti (< 1024 px): kiinteä alapalkki** (korkeus 64 px + `env(safe-area-inset-bottom)`): vasemmalla "1 640 € + alv" ja pienellä "+ 95 €/kk", keskellä "Erittely ▴", oikealla "Jatka". Sisällön alalaitaan varataan palkin korkeus (`padding-bottom`, `scroll-padding-bottom`), jotta fokusoitu elementti ei jää piiloon (WCAG 2.4.11). "Erittely" avaa **bottom sheetin** (`<dialog>`, modaalinen, fokus ansassa, Esc/alas pyyhkäisy/sulje-painike sulkee), jossa sama sisältö kuin desktopin paneelissa. Palkki piilotetaan, kun virtuaalinäppäimistö on auki (lomakkeet vaiheessa 4 eivät käytä palkkia).

### 6.6 Alennuksen esitystapa

- Normaalihinta näkyy tavallisena rivinä (todellinen summa, ei yliviivattu keksitty hinta).
- Alennusrivi: "Kunnon boosti −20 %" + "−410 €" `--discount`-värillä ja miinusmerkillä; ruudunlukijalle "alennus 410 euroa".
- Kokonaishinta korostettuna; sen alla "Säästät 410 €" vain bundlessa.
- Kun ehdot eivät täyty: alennusrivin tilalla "Kunnon boosti −20 % – ei voimassa" `--ink-3`-värillä + syy ("Lisää vähintään yksi Okkuvan palvelu").
- Ei ajastimia, "vain tänään" -tekstejä tai muuta keinotekoista kiirettä.

### 6.7 Bundle-ehtorivi ja ristiinmyyntikortti

**Ehtorivi** (Kunnon boosti -konfiguraattorin yläosa, tarttuva desktopilla paneelin yläpuolella): "✓ Verkkosivut valittu · ✓ Okkuvan palvelu valittu → −20 % voimassa" (success-sävy) / "○ Lisää vähintään yksi Okkuvan palvelu" (warning-sävy + toiminnot). Ikonit + teksti, ei pelkkä väri.

**Ristiinmyyntikortti** (Okkuva- ja Hades-konfiguraattorin lopussa, vaiheen 2 lopussa): jaettu pinta (puoliksi kerma, puoliksi obsidiaani), otsikko "Tarvitsetko myös verkkosivut?" / "Lisää näkyvyyttä videoilla", teksti "Kunnon boostina saat −20 % kaikista kertaluonteisista hinnoista. Valintasi säilyvät.", lepäävien valintojen kohdalla laskettu säästö ("säästäisit 450 €"), toissijainen painike "Siirry Kunnon boostiin". Ei ponnahdusikkunoita.

### 6.8 Referenssikortit

| Tyyppi | Rakenne |
|---|---|
| Verkkosivureferenssi | selainkehys, desktop-kuvakaappaus + mobiilikaappaus päällekkäin, asiakas, toimiala, merkki "Asiakastyö", linkki "Katso sivusto ↗" |
| Videokortti | 9:16 poster puhelinkehyksessä, otsikko, merkki "Asiakastyö · VisitKarelia" tai "Danielin oma video" (+ "Työnäyte" palvelun yhteydessä), toistopainike "Toista · 1.16 · n. 8 Mt"; esikatselu ja soitin [REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §7 |
| Tulos (vain todennettu) | iso luku + selite + lähde ja ajankohta pienellä |

### 6.9 Etenemispalkki

Kolme vaihetta (OP-32, OP-33): 1 Palvelu · 2 Kokoa · 3 Varaa. Valmis vaihe: täytetty ympyrä + valintamerkki, linkki. Nykyinen: korostettu reunus + `aria-current="step"`. Tuleva: ohut reunus, ei linkkiä. Vaiheen 1 kohdalla valitun polun nimi ("Kunnon boosti – vaihda"). Mobiilissa tiivis muoto: "Vaihe 2/3 · Kokoa" + kolmen pisteen rivi.

### 6.10 Kalenteri

Kuukausiruudukko 7 saraketta, solut ≥ 44 × 44 px ([BOOKING_REQUEST.md](BOOKING_REQUEST.md) §4).

| Tila | Visuaalinen |
|---|---|
| Valittavissa | `--ink`, ohut reunus hoverissa |
| Valittu | `--action-bg` täyttö, `--action-ink` teksti, valintamerkki |
| Tänään | ohut rengas + piste, ei valittavissa (ruudunlukijalle "tänään, ei valittavissa") |
| Sunnuntai / ikkunan ulkopuolella | `--ink-3`, vinoviiva-kuvio taustalla, `aria-disabled` |
| Fokus | fokusrengas |

Kellonajat: pillerit "10.00–11.30" 3/4 sarakkeessa; valittu = toimintavärin täyttö. Selite: "Ajat ovat Suomen aikaa."

### 6.11 Lomakkeet, ilmoitukset ja virheet

- **Kentät:** näkyvä label kentän yläpuolella (ei pelkkää placeholderia), korkeus 48 px, `--r-sm`, reunus `--border-strong` (≥ 3:1), fokus = fokusrengas, "(valinnainen)" labelissa, ohjeteksti labelin alla.
- **Kenttävirhe:** reunus `--danger`, ikoni + teksti kentän alla ("Anna sähköpostiosoite muodossa nimi@yritys.fi"), `aria-invalid`, `aria-describedby`. Validointi lähetettäessä ja kentästä poistuttaessa sen jälkeen, kun kenttää on muokattu (ei kesken kirjoittamisen).
- **Virheyhteenveto:** lomakkeen yläpuolella `role="alert"`, otsikko "Tarkista seuraavat kohdat", linkit kenttiin, fokus yhteenvetoon (Starter S8).
- **Ilmoitukset:** info (`--ink-2`, i-ikoni), onnistuminen (success), varoitus (warning), virhe (danger); aina ikoni + teksti; kumottavissa olevat sisältävät "Kumoa"-painikkeen; `aria-live="polite"` (virheet `assertive` vain lähetyksessä).
- **Sivun virheet:** 404 (linkit kolmeen polkuun), lähetysvirheet [EMAIL_BACKEND.md](EMAIL_BACKEND.md) §4.2.

### 6.12 Lataustilat

| Tilanne | Esitys |
|---|---|
| Konfiguraattorin palautus hydraatiossa | hinta-alueiden luuranko (shimmer pois reduced motionilla), `aria-busy` |
| Lähetys | painikkeen spinneri + "Lähetetään…"; 6 s jälkeen "Tämä voi kestää hetken." |
| Video | poster + keskitetty spinneri toistopainikkeen paikalla, kunnes `canplay` |
| Kuvat | `aspect-ratio`-varaus + `--surface-alt`-tausta (ei hyppäystä) |

### 6.13 Footer

Minimalistinen, kaksi riviä: (1) "Okkuva · Y-tunnus 3457728-9 · okkuvalle@gmail.com" ja "Hades Design · Y-tunnus 3578899-3 · hadesdesign.fi"; (2) "Tietosuojaseloste · Muu yhteydenotto (räätälöity videotuotanto, videosarjan sponsorointi) · Kaikki hinnat + alv". Ei navigaatiovalikkoa. (Okkuvan virallinen nimi G-L2.)

### 6.14 TALOS-havainnollistus (`TalosExplainer`, Hades-palvelusivu – OP-31, TP-38)

Sijainti: `/verkkosivut` heti johdannon jälkeen ([UX_FLOW.md](UX_FLOW.md) §3.2). Hades-teema, oma paneeli (`--surface`-savulasi, violetti reunavalo, ember-hehku alareunassa).

1. Yläotsikko "Automaattiset päivitykset Facebookista"; **H2 lukittu pääviesti** "Julkaise Facebookissa kuten ennenkin. *Verkkosivusi päivittyvät automaattisesti.*" (Fraunces, jälkimmäinen virke `--accent-text`).
2. Johdanto (1–2 virkettä): automaatio ei pelkästään näytä julkaisuja eikä päivitä vain uutisosiota, vaan tunnistaa olennaiset tiedot ja päivittää ne sivuston oikeisiin sisältöosioihin.
3. ~~Merkki "Havainnollistava esimerkki – ei asiakastapaus".~~ Poistettu (OP-36).
4. **Kolme vaihetta** järjestettynä listana (`<ol>`): desktopilla rinnakkain (leveydet n. 1 : 0,9 : 1,3, nuolet välissä), mobiilissa allekkain (nuoli alas).
   - **1 Julkaiset Facebookissa** – neutraali julkaisukortti (vaalea, ei Facebookin käyttöliittymän eikä logon jäljitelmä): "Yrityksesi · Facebook-julkaisu" + teksti "Palvelemme jatkossa pidempään! Uudet aukioloajat: ma–pe 9–18 ja la 10–16. Sunnuntaisin olemme kiinni." Alla: "Kuten ennenkin – tekstinä tai kuvana, esimerkiksi julisteena tai hinnastokuvana."
   - **2 Älykäs automaatio tunnistaa muuttuneet tiedot** – kohdemerkki "Kohde: Aukioloajat-osio" ja rivit ma–pe 9–18 *muuttunut*, la 10–16 *muuttunut*, su suljettu *ennallaan* (merkki = teksti + väri). Alla: "Tiedot luetaan myös julkaisun kuvista. Epäselvä julkaisu ohitetaan – sivusto pysyy ennallaan."
   - **3 Verkkosivusi aukioloaikaosio päivittyy** – vaalea sivustokehys "verkkosivusi · Aukioloajat-osio" ja taulukko (`<table>`, sarakeotsikot **Ennen** ja **Nyt**): muuttuneet rivit korostettuina (vihreä reunus + lihavointi), vanha arvo yliviivattuna *ja* Ennen-sarakkeessa; merkki "✓ Päivitetty automaattisesti Facebook-julkaisusta". Vaihe 3 on korostettu (`--accent-text`-reunus), koska se on lopputulos.
5. **Mitä voi päivittyä** – chipit: Aukioloajat · Tapahtumat · Palvelut · Hinnastot · Ajankohtaiset tiedot · Kausittaiset sisällöt · Yhteystiedot · Muut sovitut osiot; rajaus: "Automaattisesti päivittyvät osiot sovitaan sivustoa suunniteltaessa. Automaatio päivittää tietoja – ulkoasu, sivujen rakenne ja markkinointitekstit pysyvät ennallaan."
6. **Hyödyt** (5 korttia desktop / lista mobiili): Samoja tietoja ei tarvitse päivittää kahteen paikkaan · Sisällönhallintajärjestelmää ei tarvitse opetella · Verkkosivujen ylläpito helpottuu · Asiakkaasi löytävät ajantasaiset tiedot · Voit keskittyä omaan liiketoimintaasi.
7. **Ylläpitorivi** (`--selected-bg`, reunus): "Sisältyy valinnaiseen ylläpitopalveluun: 30 €/kk + alv, verkkokaupan kanssa 70 €/kk + alv."

**Ei:** Facebook-syötteen upotuksen vertailua, pilotti- tai "tulossa"-merkintöjä, asiakasmäärä- tai tulosväitteitä, aikalupauksia ("heti", "minuuteissa") eikä "aina"-lupauksia. Esimerkin data on yhdessä vakiossa (`content/copy/`), jotta wireframe, design board ja toteutus pysyvät samoina.

**Myöhempi animaatio** (ei osa Phase 3:n minimitoteutusta, voidaan lisätä ilman rakennemuutosta): tila 1 julkaisukortti liukuu esiin → tila 2 tunnistetut arvot korostuvat julkaisussa ja "lentävät" tietoriveiksi → tila 3 Nyt-sarakkeen arvot ristihäivyttyvät Ennen-arvojen tilalle ja muuttuneet rivit saavat korostuksen; kokonaiskesto n. 4–6 s, toistuu vain painikkeesta ("Näytä uudelleen"), käynnistyy kun osio tulee näkyviin (IntersectionObserver). Liike `--ease-out`, kestot `--dur-3`/`--dur-4`. `prefers-reduced-motion: reduce` → staattinen lopputila (kuten wireframessa). Animaatio ei saa piilottaa tekstiä ruudunlukijalta: taulukko on DOM:ssa aina lopullisessa muodossaan.

## 7. Responsiivisuus

| Leveys | Etusivu | Palvelusivut | Konfiguraattori | Yhteenveto |
|---|---|---|---|---|
| 360–599 | palvelukortit allekkain täysleveinä, kortin sisältö pystysuunnassa; Kunnon boostin brändipaneelit rinnakkain puolikkaina; referenssit vaakavieritettävinä riveinä | yksi sarake, vertailutaulukot kortteina | yksi sarake + kiinteä alapalkki | yhteenveto taitettavana ylhäällä, kalenteri 7 × 44 px, kentät allekkain |
| 600–1023 | palvelukortit allekkain, kortin sisältö pystysuunnassa (visuaali leveämpänä) | 1–2 saraketta | yksi sarake + alapalkki | kuten mobiili, kentät 2 sarakkeessa |
| ≥ 1024 | palvelukortit **allekkain** (ei sarakeruudukkoa), kortin sisällä teksti 5/12 \| visuaali 7/12 (TP-37) | 2 saraketta | 8 + 4 saraketta, tarttuva paneeli | 7 + 5 saraketta, tarttuva kooste |
| ≥ 1440 | max 1 240 px keskitettynä | – | – | – |

Ei vaakavieritystä 360 px:ssä (paitsi tarkoitukselliset vaakarivit, joissa on näkyvä vihje ja näppäimistötuki). Kosketuskohteet ≥ 44 × 44 px. `env(safe-area-inset-*)` alapalkissa ja dialogeissa. Zoomaus 200 % ja tekstin välistyksen muutokset (1.4.12) eivät riko asettelua.

## 8. Liike ja sivusiirtymät (TP-04)

| Token | Arvo | Käyttö |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | kaikki siirtymät |
| `--dur-1` / `-2` / `-3` / `-4` | 120 / 200 / 320 / 560 ms | mikro / tila / paneeli / sivu |

- **Polun avaus etusivulta:** View Transition – valitun (täysleveän) palvelukortin pinta laajenee palvelusivun yläosaksi (`view-transition-name: path-<id>`), teema vaihtuu siirtymän aikana (sivu "valaistuu" tai "tummuu"). 560 ms.
- **Vaiheesta toiseen:** sisältö liukuu 24 px ja häivyttyy suunnan mukaan (eteenpäin vasemmalle, takaisin oikealle), etenemispalkin osoitin liukuu. 320 ms.
- **Ehdolliset valinnat** (maksutavat, sisäkkäiset oikeudet): korkeus + häivytys 200 ms (`interpolate-size` tai grid-rivitekniikka).
- **Valinta:** indikaattorin valintamerkki piirtyy 120 ms, kortin reunus vaihtuu 200 ms.
- **Hinta:** ristihäivytys 160 ms + taustakorostus 600 ms.
- **`prefers-reduced-motion: reduce`:** ei siirtymiä, liukumia eikä skaalauksia; sivusiirtymät välittömiä (tai 120 ms häivytys); ei videoesikatseluja; ei luurangon shimmeriä. Toteutus keskitetysti `motion.css`:ssä (token-arvot nollaan) + `useReducedMotion()` videoille.
- View Transitions ei tuettu → välitön vaihto, ei virhettä.

## 9. Logot ja brändimerkit

| Merkki | Lähde | Sääntö |
|---|---|---|
| Okkuva-logo (lasit + sanamerkki) | `okkuva-logo@2x.png` väliaikaisesti; vektori G-A1 | **Aina vaalealla pinnalla** (kerma/paperi/valkoinen) – logo on musta-oranssi eikä sillä ole tumman taustan versiota. Bundlessa logo on kortin kermapuolella. |
| Okkuva-merkki (lasit) | `favicon.svg`, `glasses/geometry.js` (vektori) | favicon, pienet merkinnät |
| Hades Design -merkki | `Logo.tsx` SVG (vektori) | toimii molemmilla pinnoilla (täytetty kuusikulmio); sanamerkki "Hades Design" Hanken Groteskilla |
| Yhteismerkki | uusi koostelma | `[Okkuva-logo] × [Hades-merkki] HADES DESIGN` – "×" Hanken 300, `--ink-3`; vain duo-pinnoilla |
| Favicon | Okkuva-lasit (sivusto on okkuva.fi) | generoidaan oikeisiin kokoihin (G-A5) |

Suoja-alue = merkin korkeus × 0,5; minimikoot: Okkuva-logo 96 px leveä, Hades-merkki 24 px.

## 10. Kuvat ja ikonit

- **Ei tekoälykuvia.** Vain todelliset kuvakaappaukset, videoiden posterit ja (oikeuksien vahvistuttua) Danielin muotokuva. Puuttuvat kuvat merkitään wireframeissa ja kehitysbuildissa näkyvästi: "[KUVA: … – oikeudet vahvistettava]" – ei koskaan tuotantoon.
- **Ikonit:** pieni oma joukko (~16 kpl: check, plus, minus, nuolet, info, varoitus, virhe, play, sulje, kalenteri, kello, ulkoinen linkki, chevron, kumoa) inline-SVG:nä, 24 px ruudukko, 1,75 px viiva, `currentColor`; koristeelliset `aria-hidden`.

## 11. Saavutettavuus (WCAG 2.2 AA) – suunnittelutason kattavuus

| Kriteeri | Ratkaisu |
|---|---|
| 1.1.1 Tekstivastineet | alt-tekstit referensseille; koristeet `aria-hidden` |
| 1.2.2 / 1.2.5 Tekstitykset, kuvailu | videoiden `captions` + tekstivastine (G-N5) |
| 1.3.1 Rakenne | fieldset/legend valintaryhmille, otsikkohierarkia, taulukot hinnoille ja tasoille |
| 1.4.1 Ei pelkkä väri | §2.4 |
| 1.4.3 / 1.4.11 Kontrasti | §2.4 |
| 1.4.10 Reflow | 320 px CSS-leveys ilman vaakavieritystä |
| 2.1.1 Näppäimistö | kaikki ohjaimet natiiveja tai APG-mallin mukaisia (kalenteri) |
| 2.2.2 Pysäytä | esikatselut ≤ 5 s, eivät toistu silmukassa |
| 2.4.3 / 2.4.7 Fokus | looginen järjestys, aina näkyvä fokusrengas, fokus H1:een sivunvaihdossa |
| 2.4.11 Fokus ei peity | alapalkin `scroll-padding-bottom` |
| 2.5.7 Vetäminen | liukusäätimelle numerokenttä ja pikavalinnat |
| 2.5.8 Kohteen koko | ≥ 24 px (tavoite 44 px) |
| 3.2.6 Johdonmukainen apu | yhteystiedot footerissa joka sivulla |
| 3.3.1–3.3.3 Virheet | kenttävirheet, yhteenveto, korjausohjeet |
| 3.3.7 Toistuva syöttö | yhteystiedot säilyvät vaiheiden 3 ↔ 4 välillä |
| 4.1.3 Tilaviestit | hinnan, ilmoitusten ja lähetyksen `aria-live` |

## 12. Sävy ja mikrokopio

| Konteksti | Sävy |
|---|---|
| Okkuva-polku | sinuttelu, lämmin, ihmisläheinen, kevyt huumori sallittu; ei murresanoja tai emojeja käyttöliittymäteksteissä |
| Hades-polku | sinuttelu, asiallinen, hyötylähtöinen, tarkka |
| Yhteiset näkymät | selkeä, lyhyt, rauhoittava (maksuton, ei sido) |

Keskeiset tekstit (lukittu omistajan päätöksillä): "Varaa maksuton palaveri" · "Julkaise Facebookissa kuten ennenkin. Verkkosivusi päivittyvät automaattisesti." · "Suosittu" · "+ alv". Kaikki käyttöliittymätekstit ovat `src/content/copy/`-tiedostoissa (ei kovakoodattuna komponentteihin).

## 13. Toteutus: token-tiedostot

```css
/* src/styles/tokens.css – primitiivit (§2.1) ja tila/typografia/liike (§3–§8) */
:root {
  --c-paper-100: #f5f0e8; --c-cream-50: #fffcf8; --c-obsidian-900: #09080d; /* … */
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1); --dur-2: 200ms; /* … */
}
/* src/styles/themes.css – semanttiset tokenit (§2.2) */
[data-theme='duo'], [data-surface='duo']       { --canvas: #f5f0e8; --ink: #17151a; --accent-text: #b63c0b; /* … */ }
[data-theme='okkuva'], [data-surface='okkuva'] { --canvas: #fffcf8; --ink: #121213; --accent-text: #c2410c; /* … */ }
[data-theme='hades'], [data-surface='hades']   { --canvas: #09080d; --ink: #ece8f2; --accent-text: #ff7a3d; color-scheme: dark; /* … */ }
@media (prefers-reduced-motion: reduce) { :root { --dur-1: 0ms; --dur-2: 0ms; --dur-3: 0ms; --dur-4: 0ms; } }
```

Komponentit käyttävät vain semanttisia tokeneita (lint-sääntö: ei heksa-arvoja CSS Moduleissa `tokens.css`:n ulkopuolella).
