# Brand Audit – Okkuva ja Hades Design

> Phase 1 -dokumentti · 14.12.2026. Havainnot perustuvat lähdekoodiin; commitit:
> **okkuva** `83e1b82a80b83030a3c47c7bf69ec356bb5cc730` · **hadesdesign** `61cec99ca19d48589d77a3b94bf4dee5d3a7ecf6`.
> Kontrastit laskettu WCAG 2.x -kaavalla tokenien heksa-arvoista. **Tämä on kartoitus – yhteistä väriteemaa tai uutta käyttöliittymää ei ole päätetty.**

## 1. Okkuva

### 1.1 Identiteetti ja tunnistettavuus

- **Logo:** mustat aurinkolasit oransseilla linsseillä (linssiheijastus), kulmakarvat yläpuolella ja paksu, pyöreäreunainen "OKKUVA"-sanamerkki alla. Persoonallinen, leikkisä, "katse/näkökulma"-metafora.
  - `okkuva/src/assets/okkuva-logo.png` (640×402), `okkuva-logo@2x.png` (1280×805), `okkuva-mark.png` (512×512, pelkkä merkki).
  - Vektorilogoa **ei ole** repositoriossa. `public/favicon.svg` ja `src/components/glasses/geometry.js` ovat koodissa jäljitetyt **aurinkolasit**, eivät sanamerkki (`README.md`: "geometry was traced from the original logo file").
  - Sanamerkin fontti ei ole sivuston fontti eikä sitä ole tunnistettu tai lisensoitu repositoriossa → [GAP G-A1].
- **Persoona:** sivusto on vuodesta 10/2026 alkaen ollut **Danielin henkilöbrändi** ("Daniel – tarinankertoja ja videontekijä"), ei "lyhytvideoita yrityksille" -palvelusivu (commit `dc5f853` "Reposition the site around Daniel…", `899fedf` "Remove public pricing…").
- **Äänensävy:** puhekielinen, lämmin, itäsuomalainen ("Moro!", "Miut saattaa nähdä…", "jeesata"), emojit (🎬 😇 🔥 ✅ ❌). Lähde: `src/data/site.js` `founderIntro`, `src/data/concepts.js` `verdicts`.
- **Tagline:** "Tarinoita, jotka tuntuvat. Videoita, jotka muistetaan." (`src/data/site.js`).
- **Visuaaliset erityispiirteet:** Instagram Reels -tyyliset puhelinkortit ja Reels-päällyskerros oikeilla luvuilla (`src/components/video/*`), tarrat (`Sticker`), marquee, kursorin mukaan liikkuvat aurinkolasit (`components/glasses`), split-word-otsikot, scroll reveal, View Transitions.

### 1.2 Värit (`okkuva/src/styles/tokens.css`)

| Rooli | Token | Arvo |
|---|---|---|
| Tausta (lämmin luonnonvalkoinen) | `--bg` / `--bg-soft` / `--bg-tint` | `#fffcf8` / `#fff3e8` / `#fff8f1` |
| Tumma pinta | `--dark` / `--dark-2` / `--dark-3` | `#0e0e0f` / `#17171a` / `#232326` |
| Teksti | `--ink` / `--ink-2` / `--ink-3` | `#121213` / `#4b4a48` / `#79766f` |
| Linssin aksentit | `--amber` / `--orange-1` / `--orange-2` / `--red` / `--red-deep` / `--peach` | `#ffa53a` / `#f58a2f` / `#f86b2c` / `#f74d2c` / `#e8352a` / `#fbb068` |
| Pieni oranssi teksti vaalealla | `--orange-ink` | `#c2410c` |
| Gradientit | `--grad-lens`, `--grad-accent`, `--grad-text` | amber → oranssi → punaoranssi |

Kontrastit: `#f86b2c` vaalealla `#fffcf8` **2,88:1** (ei riitä tekstille), `#c2410c` vaalealla 5,06:1, `#121213` vaalealla 18,3:1, `#f86b2c` tummalla `#0e0e0f` 6,55:1, valkoinen teksti oranssilla napilla 2,94:1 (ei riitä) – musta teksti oranssilla 6,36:1.

### 1.3 Typografia

| Käyttö | Fontti | Lisenssi | Lähde |
|---|---|---|---|
| Display | Bricolage Grotesque Variable | OFL-1.1 (npm-rekisteri) | `@fontsource-variable/bricolage-grotesque` |
| Leipäteksti | Instrument Sans Variable | OFL-1.1 (npm-rekisteri) | `@fontsource-variable/instrument-sans` |
| Logon sanamerkki | tuntematon | tuntematon | rasterikuva |

Muoto: suuret pyöristykset (`--radius-m` 18 px … `--radius-xl` 40 px, pillerinapit), pehmeät varjot, oranssi hehku (`--shadow-glow`), ease `cubic-bezier(0.16,1,0.3,1)`.

### 1.4 Nykyinen julkaistu ilme

okkuva.fi = repositorion HEAD `83e1b82` (GitHub Pages -deploy onnistui 5.11.2026; sitemap `lastmod` 2026-11-05). Sivut: `/`, `/videot`, `/yhteistyot`, `/danielista`, `/ota-yhteytta` (+ uudelleenohjaukset `/hinnasto`, `/tulokset`).

## 2. Hades Design

### 2.1 Identiteetti ja tunnistettavuus

- **Design-suunta "Obsidian & Ember"** (valittu 14.10.2026, `hadesdesign/docs/PROJECT_STATUS.md`): Hades ahjona – obsidiaani (vulkaaninen lasi) → tumma savulasi-glassmorfismi, alhaalta hehkuva **ember-valo** ja ylhäältä **viileä violetti reunavalo**.
- **Logo:** geometrinen SVG-merkki – fasetoitu obsidiaanikuusikulmio, jossa vaalea "H" ja ember-gradienttinen poikkiviiva (`src/components/Logo.tsx`, sama geometria `scripts/generate-assets.mjs`). Sanamerkki "Hades Design" on ladottu sivuston fontilla (Hanken Grotesk), ei erillistä logotiedostoa. Vektori on saatavilla (koodissa).
- **Filosofia/slogan:** "Conversion First" – "Suunniteltu näyttämään hyvältä. Rakennettu myymään." (`docs/CONTENT-SOURCES.md`, OG-kuvat `public/og/hades-design-{fi,en}.png`).
- **Äänensävy:** asiallinen, hyötylähtöinen, me-muoto, tarkka ("Vastaamme yleensä … 24 tunnin kuluessa arkipäivisin").
- **Visuaaliset erityispiirteet:** WebGL2-ember-kenttä herossa CSS-fallbackilla (`src/pages/home/emberField.ts`), kursorivalokeila, tilt, magneettinapit (`src/lib/interactions.ts`), View Transitions, glass-kortit. Kaikki kunnioittavat `prefers-reduced-motion`.

### 2.2 Värit (`hadesdesign/src/styles/tokens.css`)

| Rooli | Token | Arvo |
|---|---|---|
| Obsidiaanitausta | `--bg` / `--bg-raised` / `--bg-sunken` | `#09080d` / `#100e16` / `#060509` |
| Teksti | `--ink` / `--ink-2` / `--ink-3` | `#ece8f2` / `#bdb6ca` / `#958da4` |
| Ember | `--ember` / `--ember-2` / `--ember-deep` / `--ember-ink` | `#ff7a3d` / `#ffb36b` / `#d9481a` / `#1c0c05` |
| Reunavalo | `--rim` / `--rim-2` | `#a58bff` / `#c7b6ff` |
| Tila | `--ok` / `--danger` | `#7fe0b0` / `#ff8f8f` |
| Gradientit | `--grad-ember`, `--grad-rim` | `#ff6a2b → #ffc07a`; violetti → ember |
| Lasi | `--glass`, `--glass-strong`, `--glass-edge` | läpikuultava lähes musta, 1 px vaalea reuna, blur 18 px |

Kontrastit: `#ece8f2` taustalla 16,5:1, `#958da4` 6,3:1, `#ff7a3d` 7,7:1, `#a58bff` 7,35:1; tumma teksti `#1c0c05` ember-napilla 7,34:1. Ember **vaalealla** taustalla vain 2,53:1.

### 2.3 Typografia

| Käyttö | Fontti | Lisenssi | Lähde |
|---|---|---|---|
| Display (optinen koko, kursiivi ember-korostuksiin) | Fraunces Variable | OFL-1.1 (todennettu `node_modules`-paketista) | `@fontsource-variable/fraunces` |
| UI/leipäteksti | Hanken Grotesk Variable | OFL-1.1 (todennettu) | `@fontsource-variable/hanken-grotesk` |

Muoto: pyöristykset 12/20/30 px, pillerit, syvät varjot, ember-hehku (`--glow-ember`), sama ease-käyrä kuin Okkuvalla.

### 2.4 Nykyinen julkaistu ilme

hadesdesign.fi = repositorion HEAD `61cec99` (deploy 11.12.2026). Kaksikielinen (fi/en), 20 sitemap-URL:ia.

## 3. Vertailu

| Ulottuvuus | Okkuva | Hades Design | Arvio |
|---|---|---|---|
| Pohjasävy | Vaalea, lämmin (`#fffcf8`) | Tumma, kylmä (`#09080d`) | **Ristiriita** – päinvastaiset |
| Aksentti | Oranssi linssigradientti `#ffa53a → #f74d2c` | Ember `#ff6a2b → #ffc07a` | **Yhteensopiva** – sama lämmin oranssi perhe (sävyero pieni) |
| Toissijainen aksentti | – | Violetti `#a58bff` | Hades-erottava |
| Display-fontti | Groteski, leveä, leikkisä (Bricolage) | Serif, kirjallinen (Fraunces) | **Ristiriita** – eri luonne |
| Leipäfontti | Instrument Sans | Hanken Grotesk | Lähes vaihdettavissa |
| Logo | Rasteri, kuvitteellinen, kasvot | Vektori, geometrinen merkki | Eri tyylilajit, molemmissa oranssi |
| Äänensävy | Minä-muoto, murre, emojit, viihde | Me-muoto, asiallinen, myyntihyöty | Eri rekisterit |
| Liike | Leikkisä (tarrat, marquee, kursorilasit) | Tunnelmallinen (WebGL-hehku, glass, spotlight) | Molemmat reduced-motion-yhteensopivia |
| Muodot | Isot pyöristykset, pillerit | Keskikokoiset pyöristykset, pillerit | Yhteensopiva |
| Easing | `cubic-bezier(0.16,1,0.3,1)` | sama | **Identtinen** |

### 3.1 Yhteensopivat elementit

- Lämmin oranssi on molempien brändien tunnusväri → luonnollinen yhdistävä aksentti bundlelle.
- Molemmilla tumma väri (Okkuvalla `--dark` `#0e0e0f` tummiin osioihin, Hadesilla pohjana).
- Sama easing-käyrä, pillerinapit, View Transitions, reduced-motion-käytäntö, self-hosted OFL-fontit.
- Molemmat korostavat aitoutta ja "ei keksittyjä lukuja" -periaatetta (README:t, `CONTENT-SOURCES.md`).

### 3.2 Ristiriidat ja riskit

1. **Vaalea vs. tumma pohja** – suurin yksittäinen ristiriita. "Hienovarainen" brändisiirtymä polkujen välillä on vaikea, jos pohjasävy kääntyy kokonaan.
2. **Oranssi tekstinä vaalealla** ei täytä WCAG AA:ta (2,5–2,9:1) kummallakaan brändillä; Okkuvalla on siihen erillinen `--orange-ink`.
3. **Valkoinen teksti oranssilla napilla** (2,9:1) ei riitä; tumma teksti riittää.
4. **Display-fontit** (Bricolage vs. Fraunces) kilpailevat, jos molemmat ovat samalla näkymällä.
5. **Okkuvan logo on vain rasterina** – terävä skaalaus ja tumman taustan versio puuttuvat.
6. **Brändien positiointi on liikkunut:** Okkuvan nykyinen sivu myy Danielin henkilöbrändiä ja omia konsepteja, uusi konsepti myy "digimarkkinointia" (kaupallinen yhteistyö + UGC). Hadesin sivun Okkuva-referenssi kuvaa vielä vanhaa "lyhytvideoita yrityksille + pakettihinnasto" -sivua.

### 3.3 Brändien erottavat ominaisuudet (säilytettävät tunnisteet)

- **Okkuva:** aurinkolasit + kulmakarvat, linssigradientti, Danielin kasvot ja ääni, Reels-puhelinkehys, tarrat/verdictit.
- **Hades Design:** obsidiaani-H-merkki, ember-hehku alhaalta + violetti reunavalo, savulasi, Fraunces-kursiivi korostuksena, "Conversion First".

## 4. Myöhemmin hyödynnettävät brändimateriaalit

| Materiaali | Lähde | Huomio |
|---|---|---|
| Okkuvan logo PNG 1×/2× ja merkki | `okkuva/src/assets/` | Pyydä alkuperäinen vektori/korkearesoluutioinen tiedosto [G-A1] |
| Okkuvan aurinkolasigeometria (SVG-polut) | `okkuva/src/components/glasses/geometry.js`, `public/favicon.svg` | Uudelleenkäytettävä vektori ilman sanamerkkiä |
| Okkuvan värit ja tokenit | `okkuva/src/styles/tokens.css` | Lähtökohta Okkuva-polun teemalle |
| Hades-merkki (SVG-koodi) | `hadesdesign/src/components/Logo.tsx` | Valmis vektori |
| Hadesin värit ja tokenit | `hadesdesign/src/styles/tokens.css` | Lähtökohta Hades-polun teemalle |
| Fontit (4 kpl, OFL-1.1) | `@fontsource-variable/*` | Vapaasti käytettävissä; valinta Phase 2:ssa |
| Danielin muotokuva | `okkuva/src/assets/portrait-{800,1400}.webp` | Kuvaajan oikeudet tuntemattomat [G-A2] |
| Liike-ideat | Okkuva `glasses/`, `Sticker`, `ReelsOverlay`; Hades `emberField.ts`, `interactions.ts` | Ideatasolla; ei koodin kopiointia (R-G1) |

Ei vielä päätetty: yhteinen väriteema, fonttipari, polkukohtainen teemanvaihto. Ne ovat Phase 2:n asioita.
