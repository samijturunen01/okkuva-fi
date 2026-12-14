# Content & Reference Audit – Okkuva × Hades Design

> Phase 1 -dokumentti · 14.12.2026. Lähteet: **okkuva** `83e1b82` (`src/data/*.js`), **hadesdesign** `61cec99` (`src/data/*.ts`, `src/pages/legal/legalContent.ts`), julkaistut okkuva.fi ja hadesdesign.fi (tarkistettu 14.12.2026: kumpikin = repositorion HEAD).
> **Mitään referenssiä, palautetta, tulosta tai näyttökertamäärää ei ole keksitty.** Luvut ovat lähdetiedostojen sellaisinaan; niiden ajankohta on merkitty.

## 1. Yritys- ja yhteystiedot

### 1.1 Okkuva (`okkuva/src/data/site.js`)

| Tieto | Arvo | Huomio |
|---|---|---|
| Nimi | OKKUVA | – |
| Henkilö | Daniel (perustaja) | Sukunimeä ei sivustolla |
| Y-tunnus | 3457728-9 | Yritysmuotoa ei ole sivustolla [G-L2] |
| Sähköposti | okkuvalle@gmail.com | Gmail; okkuva.fi:llä **ei MX-tietuetta** (DNS 14.12.2026) |
| Puhelin | 044 578 8262 (`tel:+358445788262`) | – |
| Instagram | @danielsilkin – https://www.instagram.com/danielsilkin/ | Ainoa somekanava sivustolla |
| TikTok, YouTube, Facebook | **Ei tiedossa** (`socials`-listassa TODO, tyhjä) | Uusi palvelu edellyttää Danielin IG-, FB- ja TikTok-tilejä [G-C1] |
| Osoite | Ei julkaistu | – |
| Tietosuojaseloste | **Ei ole** (`/tietosuojaseloste` → 404; lomake linkittää vain Googlen tietosuojaan) | [G-L3] |
| Domain/DNS | okkuva.fi → GitHub Pages; NS `carter`/`nelci.ns.cloudflare.com`; www → apex 301 | Sama Cloudflare-nimipalvelinpari kuin hadesdesign.fi |

### 1.2 Hades Design (`hadesdesign/src/data/business.ts`, `legalContent.ts`)

| Tieto | Arvo | Huomio |
|---|---|---|
| Nimi | Hades Design (toiminimi) | `legalContent.ts` r. 138 |
| Henkilö | Sami Turunen, perustaja ja toimitusjohtaja | `business.ts` |
| Y-tunnus | 3578899-3 | Julkaistu tietosuojaselosteessa 11.12.2026; `docs/CONTENT-SOURCES.md` sanoo vielä "ei tiedossa" (vanhentunut) |
| Osoite | Katuosoite julkaistu tietosuojaselosteen TALOS-osiossa (`legalContent.ts` r. 138) | Ei toisteta tässä; toiminimen osoite voi olla kotiosoite – harkitse ennen footeriin nostamista [G-L4] |
| Sähköposti | contact.hadesdesign@gmail.com | hadesdesign.fi:llä nyt Cloudflare Email Routing -MX ja SPF (DNS 14.12.2026) – repo-dokumentaatio sanoo "no MX" (vanhentunut) |
| Puhelin | +358 45 108 8807 | – |
| Sijainti | Joensuu; "paikallisesti ja etänä" | – |
| Vasteaika | "yleensä 24 tunnin kuluessa arkipäivisin" | Todennettu vanhasta sivustosta |
| Somekanavat | Ei sivustolla | – |

## 2. Palvelukuvaukset ja myyntiargumentit

### 2.1 Okkuva – nykyinen sisältö ja vastaavuus uuteen palveluun

Nykyinen okkuva.fi myy **Danielin kaupallisia videoyhteistyöitä** ja videotuotantoa; julkinen hinnasto poistettiin 14.10.2026 (`899fedf`).

| Nykyinen (`collaboration.js`) | Vastaa uudessa konseptissa | Käyttökelpoisuus |
|---|---|---|
| "Yksittäinen yritysvierailu": Daniel ideoi tarinan, vierailee, haastattelee yrittäjää, kuvaa ja editoi – "valmis yritysvideo, ei pelkkä mainospaikka" | **Kaupallinen yhteistyö – Yrityshaastattelu** | Hyvä pohjateksti |
| "Videosarjan pääsponsorointi" (maininta kuvateksteissä ja biossa) | Ei vastinetta uudessa hinnastossa | [G-P10] |
| "Danielin ideoima tarina", "Tavoitteiden mukaan", "Avoimesti merkitty" (kaupallinen yhteistyö merkitään aina) | Kaupallisen yhteistyön hyödyt | Hyvä; "avoimesti merkitty" on myös lakisääteinen vaatimus |
| Vertailu "Perinteinen videotilaus vs. yhteistyö Danielin kanssa" (`comparison`) | Kaupallinen yhteistyö vs. UGC -erottelu | Käyttökelpoinen rakenne |
| Kohderyhmät: kaupungit ja kunnat, aluekehitys, matkailu, brändit, yrittäjät (`audiences`) | "Kenelle palvelu sopii" | Käyttökelpoinen |
| Sovitaan erikseen: sisältö, aikataulu, muokkauskierrokset, hinta, peruutus, kanavat, mainoskäyttöoikeudet, rinnakkaisjulkaisut (`collabTerms`) | Palaverin asialista | Käyttökelpoinen |
| Prosessi 01 Yhteydenotto → 02 Ideointi → 03 Sovitaan raamit → 04 Tuotanto ja julkaisu (`collabSteps`) | Okkuva-polun "mitä tapahtuu seuraavaksi" | Käyttökelpoinen |
| Konseptit: Ihmisten tarinat (pääkonsepti), Jatkoon vai ei, Blessattu vai kokattu (`concepts.js`) | Formaattiesimerkit | Ihmisten tarinat ≈ yrityshaastattelu; muut viihdettä |
| Arvot: Ihmiset ensin, Aitous, Huumori mukana, Uteliaisuus (`about.js`) | Okkuvan sävy | Käyttökelpoinen |
| **UGC-markkinointi** | Uusi palvelu | **Ei mitään sisältöä missään lähteessä** (haku koko `C:\VERKKOSIVUT`) [G-C2] |
| **Kohde-esittely** | Uusi vaihtoehto | Ei omaa kuvausta; lähin esimerkki `paateri-koli` (kicker "Kohde-esittely", VisitKarelian tilaustyö) |

### 2.2 Hades Design – käyttökelpoiset kuvaukset ja argumentit

| Sisältö | Lähde | Käyttökelpoisuus |
|---|---|---|
| Verkkosivupalvelun kuvaus ja hyödyt (yksilöllinen ulkoasu, selkeä viesti, toimintakehotteet, nopeus, SEO, "valmis sivusto on sinun maksun jälkeen") | `src/data/services.ts` `websites` | Hyvä; poista paketinimet |
| Neljä periaatetta (ulkoasu, SEO alusta asti, nopeus, mobiili) | `src/data/content.ts` `pillars` | Hyvä |
| Miksi Hades: yksilöllinen (ei massapohjia), lasku valmiista, vastaus 24 h | `content.ts` `reasons` | Hyvä; "maksat valmiista" vahvistettava [G-P11] |
| Prosessi: kartoitus → demoversio → toteutus → testaus → ylläpito | `content.ts` `processSteps` | Hyvä |
| FAQ: yksi- vs. monisivuinen, vanhan sivuston korvaaminen, omat kuvat ja tekstit, aikataulu, omistajuus, ajanvarauksen hyödyt | `content.ts` | Hyvä pohja; poista Hermes/Apollo/Zeus-viittaukset |
| Ylläpidon FAQ: 99,9 % käytettävyys, päivittäiset varmuuskopiot 30 pv, hosting-siirto ilman kuluja, hosting sisältyy | `content.ts` `maintenanceFaq`, `services.ts` | **Ristiriidassa uuden ylläpitomäärittelyn kanssa** (hosting ei mainittu) [G-P9] |
| Conversion First -filosofia | `docs/CONTENT-SOURCES.md` | Hyvä myyntiargumentti |
| Ylläpitohinta 40 €/kk tai 360 €/v (live-sivu) | `services.ts`, `packages.ts` | **Vanhentunut** – uusi 30 €/kk / 70 €/kk |
| Hermes 800 € / Apollo 1 000 € "Suosituin" / Zeus-lisät (maksut +300 €) | `src/data/pricing.ts` | **Ei voimassa** |
| Hero-luku "100 % asiakastyytyväisyys" | `PROJECT_STATUS.md` (omistajan vahvistama 14.10.2026 ilman dataa) | Ei suositella siirrettäväksi [G-R5] |
| TALOS-kuvaus | `legalContent.ts` (tietosuojateksti), `Talos/README.md` | Asiakaskieltä ei ole vielä; ks. §5 |

## 3. Referenssit palvelukategorioittain

Luokittelu perustuu lähdetiedoston `kind`-kenttään. **Okkuvan nykyinen sivusto erottaa tarkasti Danielin omat videot (`own`), maksetut yhteistyöt (`collab`) ja tilaustyöt (`production`); yhtään `collab`-videota ei ole.** Tämä ero on säilytettävä (mainonnan tunnistettavuus, ei harhaanjohtavia väitteitä).

### 3.1 Okkuva – Kaupallinen yhteistyö (Danielin tileillä julkaistu, maksettu)

**Todennettuja referenssejä: 0.** Lähimmät formaattiesimerkit ovat Danielin omat "Ihmisten tarinat" -videot, jotka **eivät ole maksettuja** yhteistöitä:

| Video | Julkaisu | Tavoittavuus (lähde, ajankohta) | Käyttö |
|---|---|---|---|
| Joensuun Pulla Puoti part 1 + part 2 | Danielin Instagram | Part 1: **902 000 näyttökertaa**; 35,8 t. tykkäystä, 390 kommenttia, 276 uudelleenjulkaisua, 4 458 jakoa, 1 503 tallennusta (`videos.js` `videoSeries`/`stats`) | Formaatti- ja tavoittavuusesimerkki – merkittävä "Danielin oma video", ei asiakastyö |
| Turtiaisen kioski part 2 | Danielin IG (yhteisjulkaisu, +2 tiliä) | 912 tykk., 48 komm., 10 uudelleenj., 129 jakoa, 47 tall. | Sama; jatko-osa VisitKarelia-videolle |
| Joensuun Herkkupaja | Danielin IG | 3 946 tykk., 194 komm., 41 uudelleenj., 355 jakoa, 186 tall. | Sama |

Turtiaisen kioskin sarjassa (`videoSeries`) on **yrittäjän oma arvio** "n. 20 % kasvua myyntiin" ja "munkkeja myytiin tuplasti" – merkitty lähteessä "ei varmennettua myyntidataa". Jos käytetään, merkintä säilytetään.

### 3.2 Okkuva – UGC-markkinointi

**Todennettuja referenssejä: 0.** Ei videoita, kuvauksia eikä asiakkaita. [G-C2]

### 3.3 Okkuva – Tilaustyöt / videotuotanto (`kind: 'production'`)

Nämä eivät ole kumpaakaan uuden hinnaston palvelua (julkaistu asiakkaan kanavilla), mutta ovat Okkuvan vahvimmat **tulosreferenssit**.

| Asiakas | Videot | Tulokset (lähde) | Huomio |
|---|---|---|---|
| **VisitKarelia** (Business Joensuun alla) | `kioski-70-luku` (Haastattelu), `paateri-koli` (Kohde-esittely), `liekinheitin-kirkossa` (Esitys), `karjalainen-kansanmusiikki` (Tapahtuma) | "noin 20 lyhytvideon kokonaisuus … yli **1 miljoona näyttökertaa Metassa** (IG + FB) alle kahdessa kuukaudessa; sama jakso edellisvuonna n. **10 000**; maksettua mainontaa **0 €**" (`caseStudies.js`). Video-kohtaiset IG-luvut `videos.js` (esim. Turtiaisen kioski part 1: 7 844 tykk.; noin 350 000 katselua) | `caseStudies.js`:ssä TODO: "tarkista luvut Meta-tilastoista ennen julkaisua" ja "vahvista, että kaikki neljä videota kuuluvat projektiin" → **vahvistamatta** [G-R1] |
| **Kontiolahden kunta** | `kekrijuhla` (Tapahtuma) | Ei lukuja | Ei VisitKarelia-projektia |

Asiakaspalautteita Okkuvalle: **0** (`quote: null`).

### 3.4 Okkuva – Viihdekonseptit (eivät palvelureferenssejä)

Jatkoon vai ei (4 videota: esittely/Soossi, Aloha Ramen, Saaristo Puoti, Kolin Ryynänen), Blessattu vai kokattu (Hammoodi Parturi, Parturi Riiassa). IG-luvut 32–741 tykkäystä (tilannekuva 5.11.2026). Eivät maksettuja; voidaan näyttää vain "Danielin omana sisältönä" tai jättää pois.

### 3.5 Hades Design – Verkkosivut (`hadesdesign/src/data/projects.ts`)

| Projekti | Asiakas | URL (live 14.12.2026) | Kategoria | Repo | Tekniikka | Huomio |
|---|---|---|---|---|---|---|
| **Pielisen Lumo** | Pielisen Lumo Kulttuuriseura ry | https://pielisenlumo.net (200) | Matkailu ja kulttuuri | `samijturunen01/pielisen-lumo` (yksityinen, `65a403b`, 27.9.2026); build julkaistaan `samiturunen01.github.io`-repoon | Express + React + Radix/shadcn, Drizzle (Replit-tyyppinen pino) | Monisivuinen: tapahtumat, majoitus, elämykset, kahvilat, Paaterin kohteet |
| **Kuljetus Jumppanen** | Kuljetus Jumppanen Oy (perustettu 6/2026) | https://kuljetusjumppanen.fi/ (200) | Tavarankuljetus | `samijturunen01/kuljetus-jumppanen` (julkinen, `81d590f`, 25.10.2026) | React 18 + Vite 6 + React Router 6 | Monisivuinen: palvelut, paino-/km-hinnasto, yritysesittely, yhteystiedot |
| **Okkuva** | Okkuva | https://okkuva.fi/ (200) | Videotuotanto | `samijturunen01/okkuva` | React 19 + Vite 8 | Kuvaus ja kuvakaappaus kuvaavat **vanhaa** sivua (pakettihinnasto) [G-R2]. Okkuva on uuden sivuston toinen osapuoli – sopiiko se Hadesin referenssiksi omalla sivullaan? |

Asiakaspalaute (ainoa): "Suosittelen Hadesta jokaiselle, joka haluaa tyylikkäät nettisivut. Laatu, luovuus ja yksityiskohtien huomiointi on aivan omaa luokkaansa." – attribuutio **Okkuva** (siirretty Shadylta omistajan pyynnöstä 14.10.2026, sanatarkka vanhalta sivulta; `content.ts` r. 375). **Riski:** lainaus oli alun perin toisen asiakkaan; yhdistetyllä sivulla Okkuva suosittelee omaa kumppaniaan [G-R5].

Muut Hadesin repositoriot (~40 kpl `*-demo`, esim. `jokiclean-demo`, `karelian-sahko-demo`) ovat **spekulatiivisia konseptidemoja** ("not the official website", `noindex`). **Niitä ei saa esittää asiakasreferensseinä.** [G-R4]

### 3.6 Hades Design – Ylläpito ja TALOS

Ylläpitoasiakkaita tai TALOS-asiakkaita ei ole dokumentoitu. TALOSilla on testisivusto `hades-design-fi/talos-test-site` (demo, noindex) – ei asiakasreferenssi.

### 3.7 Bundle-referenssit

Ei yhtään yhdistettyä Okkuva + Hades -toimitusta asiakkaalle. (Hades on tehnyt Okkuvalle verkkosivut – tämä on ainoa yhteinen projekti, eikä se ole asiakasbundle.)

### 3.8 Yhteenveto referenssimääristä

| Kategoria | Todennetut asiakasreferenssit | Muu käyttökelpoinen |
|---|---:|---|
| Kaupallinen yhteistyö | 0 | 3 omaa formaattiesimerkkiä + tavoittavuusluvut |
| UGC-markkinointi | 0 | – |
| Videotuotanto (ei uudessa hinnastossa) | 2 asiakasta, 5 videota | VisitKarelia-tulostarina (vahvistettava) |
| Verkkosivut | 3 (joista 1 = Okkuva) | 1 palaute |
| Ylläpito / TALOS | 0 | Testisivusto |
| Bundle | 0 | – |

## 4. Sosiaalisen median profiilit

| Profiili | URL | Lähde | Tila |
|---|---|---|---|
| Daniel / Okkuva – Instagram | https://www.instagram.com/danielsilkin/ | `okkuva/src/data/site.js` | Todennettu repositoriosta |
| Daniel – Facebook | – | – | **Puuttuu** [G-C1] |
| Daniel – TikTok | – | – | **Puuttuu** [G-C1] |
| VisitKarelia – Instagram (asiakkaan) | @visitkarelia_finland | `videos.js` `reelsAccount` | Asiakkaan tili |
| Hades Design | – | – | Ei somekanavia sivustolla |

## 5. TALOS – viestinnän sisältöpohja

Todennetut faktat asiakasviestintään (`Talos/README.md`, `hadesdesign/src/pages/legal/legalContent.ts`):

- Asiakas julkaisee Facebook-sivullaan kuten ennenkin; TALOS lukee julkaisut virallisen Graph API:n kautta vain sivuilta, joihin asiakas on antanut pääsyn, poimii faktat (aukioloajat, hinnat, tapahtumat, tiedotteet, kuvien julisteet ym.) ja päivittää sivuston rakenteiset sisältöosiot, julkaisee, varmistaa ja tarvittaessa palauttaa.
- Ei upotus, ei rutiininomaista ihmisen hyväksyntää; epävarmat tapaukset ohitetaan.
- Edellyttää Starter 2.5 -pohjaista sivustoa (TALOS `REQUIREMENTS.md` G3, F18).

> **Phase 2 -korjaus (OP-31, 14.12.2026):** okkuva.fi:n esittelyä ei rakenneta upotusvertailun ympärille, vaan konkreettisen ennen/jälkeen-havainnollistuksen (sivuston varsinaiset sisällöt päivittyvät). Tarkistettu faktapohja ja sallitut väitteet: [UX_FLOW.md](UX_FLOW.md) §3.2.1.

**Tila 14.12.2026: ei tuotannossa yhdelläkään asiakkaalla** – ks. [GAP_ANALYSIS.md](GAP_ANALYSIS.md) §6. Viestintä ei saa antaa ymmärtää, että ominaisuus on jo käytössä asiakkailla.

## 6. SEO-metadata ja nykyiset URL-osoitteet

### 6.1 okkuva.fi (sitemap 14.12.2026, lastmod 2026-11-05)

| URL | Title | Description (lyhennetty) |
|---|---|---|
| `/` | Daniel – tarinankertoja ja videontekijä \| OKKUVA | Moro! Olen Daniel. Teen videoita ihmisistä ja tarinoista… |
| `/yhteistyot` | Kaupalliset yhteistyöt \| OKKUVA | Kaupalliset videoyhteistyöt Danielin kanssa: videosarjan pääsponsorointi ja yksittäiset yritysvierailut… |
| `/videot` | Videot & konseptit \| OKKUVA | Danielin videokonseptit… |
| `/danielista` | Danielista \| OKKUVA | Kuka on Daniel?… |
| `/ota-yhteytta` | Ota yhteyttä \| OKKUVA | Ota yhteyttä Danieliin… |
| `/hinnasto` → `/yhteistyot` | (meta refresh + canonical) | Vanha |
| `/tulokset` → `/yhteistyot#referenssit` | (meta refresh + canonical) | Vanha |

Lisäksi ankkurit `/videot#ihmisten-tarinat`, `#jatkoon-vai-ei`, `#blessattu-vai-kokattu`, `#tilaustyot`; `/ota-yhteytta?aihe=yhteistyo|videotuotanto|tarina|muu`. robots.txt `Allow: /` + Sitemap. Ei JSON-LD:tä (`grep` – ei osumia). Google Search Console -vahvistus-TXT olemassa.

### 6.2 hadesdesign.fi (sitemap 14.12.2026, 20 URL:ia)

`/`, `/palvelut`, `/palvelut/verkkosivut`, `/palvelut/yllapito-ja-hosting`, `/referenssit`, `/hinnasto`, `/meista`, `/ota-yhteytta`, `/tietosuojaseloste`, `/kayttoehdot` + englanninkieliset `/en/...` vastineet. Uudelleenohjaukset: vanhan sivuston `/home`, `/services`, `/portfolio`, `/pricing`, `/hosting`, `/about`, `/contact`, `/privacypolicy`, `/terms` sekä `/palvelut/verkkokaupat`, `/palvelut/verkkosivujen-uudistus` ja EN-vastineet (`hadesdesign/src/routes.ts` `LEGACY_REDIRECTS`). Titlet kohdistettu hakuihin "verkkosivut yritykselle", "verkkosivujen suunnittelu", "kotisivut yritykselle", Joensuu (`src/seo/pageMeta.ts`). JSON-LD käytössä (`src/seo/schema.ts`). Sitemap lähetetty Search Consoleen 15.10.2026.

Tietosuojaselosteen TALOS-osiot ja niiden ankkurit (`#talos`, `#talos-tietojen-poistaminen`) ovat **Metan App Review'n viittaamia URL:eja** – hadesdesign.fi:n `/tietosuojaseloste` ei saa kadota ennen kuin Metan sovellusasetukset päivitetään [G-S2].
