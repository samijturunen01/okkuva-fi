# SEO ja analytiikka

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Omistajan linjaukset: OP-01, OP-02, OP-04, OP-05. Päätökset: TP-08, TP-10, TP-21, TP-25.
> Tekniikka: Starterin SEO-head-builder (S5), prerender (S3), analytiikkakerros (S24).

## 1. Lähtökohdat

- Kaikki indeksoitavat sivut ovat **prerenderöityjä HTML-sivuja** omalla `<head>`-osallaan (title, description, canonical, robots, Open Graph, JSON-LD); ne toimivat ilman JavaScriptiä hakukoneille.
- **Ei header-navigaatiota** (R-P1.4) → sisäinen linkitys rakentuu muuten: etusivun kolme palvelukorttia (`<a>`-linkkejä, eivät painikkeita) → palvelusivut; palvelusivujen ristiinmyyntilinkit toisiin palvelusivuihin; etenemispalkin linkit; minimalistinen footer (Tietosuojaseloste, Muu yhteydenotto, hadesdesign.fi); BreadcrumbList-rakenteinen data.
- Indeksoitavia sivuja on vähän ja ne ovat sisällöllisesti vahvoja; konfiguraattorin tilat eivät synnytä indeksoitavia URL:eja (TP-08).
- Kieli `lang="fi"`, ei hreflangia (vain suomi, OP-06).

## 2. URL-kartta ja metatiedot

Tekstit ovat luonnoksia, jotka viimeistellään sisällön kanssa (Phase 3.7–3.8); pituudet tarkistetaan `check-dist`issä (title ≤ 65 merkkiä, description 70–160).

| Polku | Title (luonnos) | Description (luonnos) | Index | OG-kuva |
|---|---|---|:-:|---|
| `/` | Okkuva × Hades Design – digimarkkinointi ja verkkosivut | Kokoa yrityksellesi UGC-videot, kaupallinen yhteistyö tai myyntiä tukevat verkkosivut ja näe hinta heti. Varaa maksuton palaveri. | ✓ | `og/duo.png` |
| `/digimarkkinointi` | UGC-videot ja kaupallinen yhteistyö yrityksille \| Okkuva | UGC-mainosvideot yrityksesi kanaviin ja kaupalliset yhteistyöt Danielin Instagramissa, Facebookissa ja TikTokissa. Alkaen 200 € + alv. | ✓ | `og/okkuva.png` |
| `/verkkosivut` | Verkkosivut yritykselle – päivittyvät Facebookista \| Hades Design | Myyntiä tukevat yksi- tai monisivuiset verkkosivut. Julkaise Facebookissa kuten ennenkin – verkkosivusi päivittyvät automaattisesti. | ✓ | `og/hades.png` |
| `/kunnon-boosti` | Kunnon boosti: verkkosivut ja digimarkkinointi −20 % | Yhdistä Hades Designin verkkosivut ja Okkuvan videot – säästät 20 % kaikista kertaluonteisista hinnoista. Varaa maksuton palaveri. | ✓ | `og/boost.png` |
| `/yhteydenotto` | Ota yhteyttä \| Okkuva × Hades Design | Kysy räätälöidystä videotuotannosta, videosarjan sponsoroinnista tai muusta asiasta. | ✓ | `og/duo.png` |
| `/tietosuojaseloste` | Tietosuojaseloste \| Okkuva × Hades Design | Miten käsittelemme palaveripyyntöjen ja yhteydenottojen tietoja okkuva.fi-sivustolla. | ✓ | – |
| `/{polku}/valitse` | Kokoa paketti – {Polku} \| Okkuva × Hades Design | – | ✗ `noindex, follow` | polun kuva |
| `/{polku}/yhteenveto` | Yhteenveto ja palaveripyyntö \| … | – | ✗ | – |
| `/kiitos` | Kiitos palaveripyynnöstä \| … | – | ✗ | – |
| 404 | Sivua ei löytynyt | – | ✗ | – |

- **Canonical:** absoluuttinen `https://okkuva.fi/<polku>` ilman kyselyä ja ilman loppukauttaviivaa; noindex-sivuilla canonical osoittaa samaan polkuun ilman kyselyä.
- **Open Graph / Twitter:** `og:title`, `og:description`, `og:url` (canonical), `og:image` 1200 × 630 (generoitu brändifonteilla ja logoilla, ei valokuvia, ei tekoälyä – O9), `og:locale = fi_FI`, `og:type = website`; `twitter:card = summary_large_image`.
- **H1:** täsmälleen yksi jokaisella sivulla (`check-dist`, S15).

## 3. Rakenteinen data (JSON-LD)

Vain todennettuja faktoja (Starterin S5-periaate). Julkaisija/ylläpitäjä on konfiguraatiota, koska rekisterinpitäjä on avoin (G-L1).

| Sivu | Solmut |
|---|---|
| Kaikki | `WebSite` (`name`, `url`, `inLanguage: fi`, `publisher` → konfiguroitu organisaatio) |
| Kaikki | `Organization` **Okkuva** (`@id: https://okkuva.fi/#okkuva`, `name` (virallinen nimi G-L2), `identifier` Y-tunnus 3457728-9, `email`, `sameAs` Instagram) ja **Hades Design** (`@id: …/#hades-design`, `url: https://hadesdesign.fi`, `identifier` 3578899-3) |
| `/digimarkkinointi` | `Service` × 2 (UGC-markkinointi, Kaupallinen yhteistyö), `provider` → Okkuva, `offers` → `Offer` + `UnitPriceSpecification` (`priceCurrency: EUR`, `valueAddedTaxIncluded: false`, hinnat sivulla näkyvien mukaan); `BreadcrumbList` |
| `/verkkosivut` | `Service` (Verkkosivut), `provider` → Hades Design, `offers` (800 € / 1 000 €); `BreadcrumbList` |
| `/kunnon-boosti` | `Service` (Kunnon boosti), `provider` → molemmat; ei hintatarjousta (alennus riippuu valinnoista); `BreadcrumbList` |

**Ei käytetä:** `LocalBusiness`-osoitetta (ei julkaistavaa vahvistettua osoitetta, G-L4), `Review`/`AggregateRating` (ei todennettuja arvioita), `FAQPage` (ei rich result -hyötyä tälle sivustotyypille), `areaServed` (palvelualuetta ei ole vahvistettu).

## 4. Vanhat okkuva.fi-osoitteet (sisältökohtainen käsittely, OP-05)

Lähde: okkuva.fi:n sitemap ja reitit 14.12.2026 ([CONTENT_AUDIT.md](CONTENT_AUDIT.md) §6.1).

| Vanha URL | Nykyinen sisältö | Käsittely | Uusi kohde | Perustelu |
|---|---|---|---|---|
| `/` | Danielin henkilöbrändin etusivu | sama URL, uusi sisältö | `/` | Etusivu säilyy URL:na; title ja sisältö muuttuvat. "Daniel"-brändihakujen heikkeneminen on hyväksytty seuraus (OP-04). |
| `/yhteistyot` | kaupalliset yhteistyöt (sponsorointi, yritysvierailu) | meta refresh | `/digimarkkinointi` | Lähin vastaava palvelu: kaupallinen yhteistyö. |
| `/videot` | Danielin videokonseptit | meta refresh | `/digimarkkinointi` | Videotyönäytteet esitetään Okkuvan palvelusivulla; konseptisivu poistuu. |
| `/danielista` | Danielin henkilöesittely | meta refresh | `/digimarkkinointi` | Henkilöbrändisivu poistuu (OP-04); Daniel esiintyy palveluiden toteuttajana Okkuvan sivulla. |
| `/ota-yhteytta` (+ `?aihe=…`) | yhteydenottolomake | meta refresh | `/yhteydenotto` | Vastaava toiminto; kyselyparametri ohitetaan (staattinen tiedosto). |
| `/hinnasto` | ohjaus → `/yhteistyot` | meta refresh | `/digimarkkinointi` | Ei ohjausketjuja. |
| `/tulokset` | ohjaus → `/yhteistyot#referenssit` | meta refresh | `/digimarkkinointi` | Ei ohjausketjuja; vahvistamattomia tuloksia ei käytetä (OP-28). |
| `/videos/*.mp4`, `*-poster.webp` | videotiedostot | ei ohjausta (404) | – | Media-URL:t eivät ole hakusivuja; ulkoiset upotukset (jos niitä on) katkeavat – hyväksyttävä. |
| `/og-image.png`, `favicon.*`, `site.webmanifest` | jakokuva, ikonit | korvataan samannimisillä uusilla tiedostoilla | – | Vanhat jakoesikatselut päivittyvät. |

**Toteutus (TP-10, O8):** jokaiselle vanhalle polulle prerenderöidään `x.html` ja `x/index.html`, joissa `<meta http-equiv="refresh" content="0; url=/digimarkkinointi">`, `<link rel="canonical" href="https://okkuva.fi/digimarkkinointi">`, `<meta name="robots" content="noindex">` ja näkyvä linkki "Sivu on siirtynyt: Digimarkkinointi". Ohjaustaulukko on `src/routes.ts` `LEGACY_REDIRECTS` (yksi lähde; testi varmistaa, ettei kohde ole itse ohjaus). Ohjaussivut pidetään vähintään 12 kuukautta.

**Search Console julkaisussa:** uusi `sitemap.xml` lähetetään; vanhat URL:t tarkistetaan URL-tarkistuksella; seurataan 4 viikkoa "Sivu, jossa on uudelleenohjaus" ja 404-raportteja. okkuva.fi:n Search Console -vahvistus (TXT) on jo olemassa (CONTENT_AUDIT §6.1).

## 5. hadesdesign.fi:n kanssa päällekkäinen sisältö

hadesdesign.fi säilyy erillisenä eikä sitä muuteta (OP-01). Vaikutukset ja linjaus:

| Riski | Arvio | Toimenpide tässä projektissa |
|---|---|---|
| **Avainsanakannibalisointi** ("verkkosivut yritykselle", "Joensuu") | keskitaso – kaksi domainia samalla aiheella jakavat signaaleja | okkuva.fi:n `/verkkosivut` painottaa eri hakuaikomusta: valmis paketti hinnalla, TALOS-hyöty ja yhdistelmä markkinoinnin kanssa; hadesdesign.fi pysyy Hades-brändihakujen ja palvelukuvausten pääsivustona. |
| **Kaksoissisältö** | korkea, jos tekstejä kopioidaan | okkuva.fi:lle kirjoitetaan **omat tekstit**; hadesdesign.fi:n kappaleita ei kopioida (sisältöohje Phase 3.8, katselmointi). Ei ristiin-canonicaleja (sisällöt eivät ole samat). |
| **Hintaristiriita** (hadesdesign.fi: ylläpito 40 €/kk ym.) | korkea asiakaskokemukselle, ei SEO:lle | Erillinen myöhempi tehtävä (OP-02, G-N9). Siihen asti okkuva.fi:n hinnat ovat voimassa olevat (REQUIREMENTS v2); Daniel ja Sami tietävät ristiriidan palavereissa. |
| **Brändisekaannus** | pieni | Hades Design esitetään okkuva.fi:ssä yhteistyökumppanina omalla merkillään; footerissa linkki hadesdesign.fi:hin; JSON-LD:ssä Hades Designin `url` = hadesdesign.fi. |
| **Linkitys** | myönteinen | okkuva.fi → hadesdesign.fi (footer, Hades-sivu); hadesdesign.fi → okkuva.fi -linkki on osa myöhempää erillistä tehtävää. |

Seuranta: Search Console molemmille domaineille; kyselyt "verkkosivut joensuu", "kotisivut yritykselle" – jos okkuva.fi alkaa syrjäyttää hadesdesign.fi:tä Hadesin brändihauissa, omistajat päättävät painotuksesta.

## 6. Tekninen SEO

| Kohde | Toteutus |
|---|---|
| `sitemap.xml` | vain indeksoitavat reitit (6 kpl), `lastmod` buildin päivästä; vain tuotantotilassa (S3) |
| `robots.txt` | tuotanto: `Allow: /` + `Sitemap: https://okkuva.fi/sitemap.xml`; esikatselu: `Allow: /` (jotta `noindex` luetaan – Starterin perustelu) |
| `noindex` | konfiguraattori-, yhteenveto- ja kiitossivut, ohjaussivut, 404, **koko esikatselubuild** |
| 404 | `404.html` (HTTP 404), linkit kolmeen palvelupolkuun |
| Suorituskyky | Core Web Vitals -budjetit [ARCHITECTURE.md](ARCHITECTURE.md) §11 |
| Kuvat | `alt`-tekstit, `width`/`height`, AVIF/WebP, kuvailevat tiedostonimet |
| Linkit | kaikki palvelupolut `<a href>`-linkkejä (ei `onClick`-navigointia); ulkoiset `rel="noopener"` |
| Tarkistus | `check-dist` (S15): yksi H1, uniikit title/description, canonical, JSON-LD jäsentyy, noindex-säännöt reittirekisterin mukaan, ohjaussivujen kohteet olemassa |

## 7. Esikatseluympäristöt

Esikatselubuild (`SITE_MODE=preview`, github.io-projektiosoite ennen julkaisua): `<meta name="robots" content="noindex, nofollow">` kaikilla sivuilla, ei canonicalia, ei sitemapia, ei CNAMEa, näkyvä "Esikatselu"-merkki footerissa. Julkaisuportti estää `preview`-buildin päätymisen okkuva.fi:hin ja `production`-buildin esikatseluosoitteeseen ([DEPLOYMENT.md](DEPLOYMENT.md) §4).

## 8. Ostopolun analytiikka

### 8.1 Vertailu

| Kriteeri | **A. Taso 0: backendin liidimetadata** | **B. Evästeetön analytiikka** (EU-isännöity, esim. Plausible- tai Umami-tyyppinen) | **C. GA4 + suostumusbanneri** |
|---|---|---|---|
| Lähetykset (konversio) | ✓ jokainen onnistunut pyyntö | ✓ | ✓ vain suostuneilta |
| Suppilo vaiheittain | – (vain lähetyksen hetken tieto: aloitussivu, polku, polunvaihtojen määrä) | ✓ | ✓ |
| Palvelu- ja lisäpalveluvalinnat, bundle-siirtymät | lopullinen valinta lähetyksessä | ✓ tapahtumina | ✓ |
| Liikenteen lähde | ✓ lähetyksille (UTM, viittaava verkkotunnus) | ✓ | ✓ |
| Evästeet / laitetallennus | ei (sessionStorage vain palvelun toimintaan) | ei evästeitä, mutta skripti lukee ja lähettää tietoja päätelaitteelta | evästeet |
| **Suostumus** | ei tarvita (osa pyydettyä palvelua; kuvataan selosteessa) | **ei automaattisesti vapautettu**: sähköisen viestinnän palveluista annetun lain 205 § koskee kaikkea päätelaitteen tietojen tallentamista ja käyttöä, ja EDPB:n ohje 2/2023 katsoo myös evästeettömät seurantatekniikat ePrivacy-säännön piiriin → oletuksena suostumus, ellei oikeudellinen arvio toisin totea | pakollinen ennen latausta |
| Käyttöliittymän häiriö | ei mitään | ei mitään, jos suostumusta ei tarvita; muuten kevyt, ei-modaalinen valinta | banneri tai modaali ennen käyttöä – ristiriidassa omistajien aiemman "ei banneria" -linjan kanssa |
| Kolmannet osapuolet selaimessa | ei | 1 (EU) | Google |
| Kustannus | 0 € | 0 € (itse isännöity) – maksullinen pilvipalvelu vaatii hyväksynnän | 0 € |
| Tietosuojariski | pienin | pieni | suurin |
| Toteutus | Phase 3.12–3.13 | adapteri valmiina, käyttöönotto päätöksellä | ei suunnitella |

### 8.2 Suositus

1. **Julkaisussa taso 0 (A)** – liiketoiminnan tärkein mittari (palaveripyynnöt lähteineen ja palveluyhdistelmineen) saadaan täydellisenä ilman yhtään seurantaskriptiä, evästettä tai banneria. Okkuvan ilmoituksen "Tekniset tiedot" -osio sisältää aloitussivun, viittaavan verkkotunnuksen, UTM-arvot ja polunvaihtojen määrän ([EMAIL_BACKEND.md](EMAIL_BACKEND.md) §8.1). Kuukausiraportti voidaan koota postilaatikosta.
2. **Taso 1 (B) myöhemmin omistajien päätöksellä** (G-N10): kun työkalu on valittu ja oikeudellinen arvio tehty. Sovellus rakennetaan valmiiksi tarjoajariippumattoman `track()`-rajapinnan varaan (Starter S24), joten käyttöönotto on asetusmuutos: `ANALYTICS_PROVIDER` + `ANALYTICS_REQUIRE_CONSENT` (oletus `true`).
3. **GA4:ää (C) ei suositella:** suurin tietosuojariski ja käyttöliittymähäiriö, ja suostumuksen varassa data jää vajaaksi.

### 8.3 Tapahtumat (taso 1; tason 0 vastine suluissa)

| Tapahtuma | Ominaisuudet (vain luetteloarvoja) | Laukaisu |
|---|---|---|
| `page_view` | `page` (reitin `analyticsName`, **ei kyselyä**), `step` | reitinvaihto |
| `home_view` | – | etusivun katselu (A: `landingPath`) |
| `path_select` | `path`, `source: home \| intro \| crosssell \| direct` | palvelupolun valinta |
| `step_enter` | `path`, `step: 2 \| 3 \| 4` | eteneminen vaiheisiin 2, 3 ja 4 |
| `service_toggle` | `path`, `service: website-type \| ugc \| collab-interview \| collab-destination \| care`, `action: add \| remove \| change`, `value` (luetteloarvo, esim. `multi-page`, `3`) | palvelun valinta (A: lopullinen valinta) |
| `addon_change` | `path`, `addon: booking \| shop \| analytics \| languages \| pay-card \| pay-bank \| ugc-daniel \| ugc-ad-rights \| collab-rights`, `quantity` | lisäpalvelun valinta |
| `bundle_switch` | `from: okkuva \| hades`, `trigger: crosssell \| intro \| invalid-bundle` | bundleen siirtyminen (A: `pathSwitches`) |
| `bundle_discount` | `active: true \| false` | bundle-alennuksen aktivoituminen / poistuminen |
| `bundle_invalid_action` | `action: add-okkuva \| add-website \| switch-hades \| switch-okkuva \| undo` | OP-17-tilanteen ratkaisu |
| `slot_select` | `weekday` (1–6), `hour` (8–18) – **ei päivämäärää** | ajan valinta |
| `booking_submit` | `path` | lähetyksen yritys |
| `booking_success` | `path`, `bundle: true \| false`, `duration`, `confirmation: sent \| failed`, `value_band` (`<500 \| 500–999 \| 1000–1999 \| 2000–3999 \| ≥4000`) | onnistunut lähetys (A: jokainen viesti) |
| `booking_error` | `code` (EMAIL_BACKEND §4.2 luettelo) | lähetysvirhe |
| `reference_play` | `category`, `type` | täyden videon toisto |
| `contact_success` | `topic` | muu yhteydenotto |

### 8.4 Tietosuojasäännöt analytiikalle

- **Ei henkilötietoja:** ei nimiä, sähköposteja, puhelinnumeroita, yrityksen nimiä, vapaata tekstiä, pyyntötunnisteita, tarkkoja päivämääriä eikä URL-kyselyitä. Starterin `sanitize.ts` laajennetaan sallittujen avainten ja luetteloarvojen **sallintalistaksi** – kaikki muu pudotetaan.
- Testi: Playwright kuuntelee analytiikkapyynnöt ja varmistaa, ettei niissä esiinny lomakkeeseen syötettyjä testiarvoja eikä `@`-merkkiä ([TESTING.md](TESTING.md) §4.7).
- Taso 1 ladataan vasta suostumuksen jälkeen (jos `REQUIRE_CONSENT`); ei koskaan ennen sitä yhtään pyyntöä analytiikkapalveluun.

### 8.5 Suostumusvalinta (vain jos taso 1 otetaan käyttöön suostumuksella)

Ei modaalia eikä koko näytön banneria. Etusivulla palvelukorttien ja referenssien jälkeen, ennen footeria, kevyt rivi: "Saammeko mitata sivuston käyttöä anonyymisti ilman evästeitä? [Sallin] [En salli] – lue lisää." Footerissa pysyvä linkki "Analytiikka-asetukset". Valinta tallennetaan `localStorage`-avaimeen `okh:consent:v1` (vain valinta, ei tunnisteita). Konfiguraattori- ja lomakesivuilla kysymystä ei näytetä (ei häiritä ostopolkua). Seuraus: suostumusaste jää matalaksi – hyväksytty vaihtokauppa pienen häiriön hyväksi.

### 8.6 Suppilon määritelmä (raportointi tason 1 jälkeen)

Etusivu → `path_select` → vaihe 2 → vaihe 3 → ensimmäinen `service_toggle add` → vaihe 4 → `booking_success`; erikseen bundle-osuus (`bundle: true`), ristiinmyynnin konversio (`bundle_switch` → `booking_success`), virheiden jakauma (`booking_error.code`).
