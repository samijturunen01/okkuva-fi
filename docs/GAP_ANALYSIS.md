# Gap & Risk Analysis – Okkuva × Hades Design

> Phase 1 -dokumentti 14.12.2026 · **päivitetty Phase 2:ssa 14.12.2026**. Alkuperäiset havainnot on säilytetty sanatarkasti jäljitettävyyden vuoksi; jokaiselle riville on lisätty **Tila (Phase 2)**.
> Havaintotyyppi: **V** = todennettu havainto (lähde mainittu), **O** = oletus, **K** = avoin kysymys omistajille.
> Tilat: **RATKAISTU (OP-xx)** = omistajan päätös · **RATKAISTU SUUNNITTELUSSA (TP-xx)** = Phase 2:n tekninen ratkaisu · **JULKAISUKRITEERI** = ei estä toteutusta, tarkistetaan ennen tuotantojulkaisua · **ESTÄÄ JULKAISUN** = avoin, ratkaistava ennen tuotantojulkaisua · **AVOIN – EI ESTÄ** = voidaan ratkaista myöhemmin · **RAJOITE** = voimassa oleva tosiasia, joka on huomioitu suunnittelussa.
> Päätökset ja perustelut: [DECISIONS.md](DECISIONS.md). Tunnisteita (G-xx) käytetään muissa dokumenteissa.

## 0. Tilannekatsaus Phase 2:n jälkeen

| Tila | Kohteet |
|---|---|
| RATKAISTU (omistaja) | G-P1–G-P13, G-B3, G-D3, G-S1, G-S2, G-S3, G-E1, G-E2, G-E3, G-E4, G-R1, G-R2, G-R4, G-L6, G-TA8, G-TA10, G-P10 |
| RATKAISTU SUUNNITTELUSSA | G-A5, G-A6 (osin), G-R5, G-R6, G-T1, G-T2, G-T3, G-T4 (suositus), G-T5, G-T7, G-T8, G-S4, G-S5, G-L3 (rakenne), G-L4 (oletus) |
| **ESTÄÄ JULKAISUN** (ei estä toteutusta) | G-L1 (rekisterinpitäjä, bundlen sopimusosapuoli), G-L2, G-L3 (selosteen teksti), G-L5, G-A1, G-A2*, G-A3*, G-R3*, G-C1, G-C2, G-C3, G-C4, G-E5, G-T6, G-N1, G-N4, G-N5*, G-N7 |
| JULKAISUKRITEERI (sisäinen toimitusvalmius, OP-07) | G-TA1, G-TA2, G-TA4, G-D1, G-D2, G-N8 |
| AVOIN – EI ESTÄ | G-A4, G-A6 (aidot yhteiskuvat), G-TA9, G-N2, G-N3, G-N6 (lupa Phase 3:ssa), G-N9, G-N10 |

\* = estää vain kyseisen materiaalin julkaisun; sivusto voidaan julkaista ilman sitä (referenssi/video jätetään pois tai korvataan paikkamerkittömällä rakenteella).

**Suunnittelua estäviä avoimia asioita ei ole.** Toteutusta (Phase 3) estää vain Phase 2:n hyväksyntä; yksittäiset Phase 3:n osavaiheet tarvitsevat omistajan luvan tai pääsyn (uusi GitHub-repositorio, Cloudflare-tili, Okkuvan Google-tilin valtuutus) – ks. [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) §2.

## 1. Brändimateriaalit (G-A)

| ID | Tyyppi | Havainto / kysymys | Lähde | Vaikutus | Tila (Phase 2) |
|---|---|---|---|---|---|
| G-A1 | V + K | Okkuvan logo on olemassa vain rasterina (paras 1280×805). Sanamerkin fontti ja lisenssi tuntemattomat. **Onko alkuperäinen vektori- tai lähdetiedosto (AI/SVG/PDF/Figma) olemassa, ja kuka logon teki?** Varasuunnitelma: Starterin `brand:trace` (jäljitys) + vertailu. | `okkuva/src/assets/`, `README.md` | Terävä logo kaikissa koissa, tumman taustan versio | **ESTÄÄ JULKAISUN** (laatu). Toteutus käyttää väliaikaisesti `okkuva-logo@2x.png`:tä; tumman taustan ongelma ratkaistu sijoittamalla Okkuva-logo aina vaalealle pinnalle ([DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) §9). |
| G-A2 | K | Danielin muotokuvan (`portrait-*.webp`) kuvaaja ja käyttöoikeus. | `okkuva/src/assets/` | Okkuva-polun pääkuva | **ESTÄÄ JULKAISUN*** – kuvaa ei käytetä ilman vahvistusta; asettelu toimii ilman sitä. |
| G-A3 | K | Videoiden käyttöoikeudet Okkuvan **omassa myyntimarkkinoinnissa**: (a) esiintyvien yrittäjien/henkilöiden suostumus, (b) VisitKarelian ja Kontiolahden kunnan tilaustöiden referenssikäyttö, (c) **musiikki** – Instagramin musiikkikirjaston lisenssi ei kata omaa sivustoa (erit. `liekinheitin-kirkossa`, `karjalainen-kansanmusiikki`). | `okkuva/public/videos/`, `videos.js` | Videoreferenssien julkaisu; tarvittaessa äänettömät versiot tai upotukset | **ESTÄÄ JULKAISUN*** videokohtaisesti. Referenssijärjestelmän oikeusportti estää julkaisun teknisesti ([REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §4); videoputki tukee äänetöntä versiota (TP-16). |
| G-A4 | V | Alkuperäisiä videotiedostoja (`.mov`) ei löytynyt repositorioista eikä tavallisista kansioista. Uudelleenkoodaus tehtäisiin jo pakatusta (720p) materiaalista. **Missä alkuperäiset ovat?** | `okkuva/.gitignore`, haku 14.12.2026 | Videolaatu ja uudet resoluutiot | **AVOIN – EI ESTÄ.** Putki koodaa 720p-lähteestä (ei suurennusta); alkuperäiset parantaisivat laatua. |
| G-A5 | V | Hadesin ikoni-PNG:t ovat väärän kokoisia (esim. `icon-512.png` 2731×2731) – generoitava uudelleen, ei kopioida. | `hadesdesign/public/` | Pieni | **RATKAISTU SUUNNITTELUSSA** – ikonit generoidaan SVG:stä oikeisiin kokoihin (IMPLEMENTATION_PLAN 3.2). |
| G-A6 | K | Yhteinen OG-/jakokuva ja bundle-visuaali puuttuvat (uusi materiaali). Kuvat: aitoja, ei tekoälyä (R-G5). Onko olemassa aitoja kuvia Danielista ja Samista työssä / yhdessä? | – | Etusivu, bundle | **OSIN RATKAISTU SUUNNITTELUSSA** – OG-kuvat ja bundle-visuaali rakennetaan logoista, typografiasta ja brändipinnoista (ei valokuvia, ei tekoälyä). Aidot yhteiskuvat: AVOIN – EI ESTÄ. |

## 2. Referenssit ja sisältö (G-R, G-C)

| ID | Tyyppi | Havainto / kysymys | Lähde | Vaikutus | Tila (Phase 2) |
|---|---|---|---|---|---|
| G-R1 | V + K | VisitKarelia-tulokset (">1 milj. näyttökertaa Metassa < 2 kk, edellisvuonna n. 10 000, 0 € mainontaa, n. 20 videota") ovat lähteessä TODO-merkinnällä "tarkista luvut Meta-tilastoista ennen julkaisua"; videoiden kuuluminen projektiin vahvistamatta. Lisäksi VisitKarelian lupa tulosten julkaisuun. | `okkuva/src/data/caseStudies.js` | Vahvin tulosreferenssi | **RATKAISTU (OP-28)** – vahvistamattomia tuloksia ei käytetä. Tulos voidaan lisätä myöhemmin vain todennettuna (`verifiedResults`). |
| G-R2 | V + K | Hadesin Okkuva-referenssi (kuvaus + kuvakaappaus) kuvaa okkuva.fi:n ennen 14.10.2026 versiota. Kun okkuva.fi korvataan uudella yhteissivustolla, referenssi vanhenee kokonaan. **Pidetäänkö Okkuva Hadesin verkkosivureferenssinä?** | `hadesdesign/src/data/projects.ts`, `assets-src/work/okkuva-*` | Hades-referenssien määrä 3 → 2 | **RATKAISTU (OP-28)** – ei siirretä sellaisenaan. Ensisijaiset: Pielisen Lumo ja Kuljetus Jumppanen. |
| G-R3 | K | Pielisen Lumon ja Kuljetus Jumppasen lupa referenssikäyttöön **uudella** sivustolla (nyt hadesdesign.fi:ssä). | – | Hades-polun referenssit | **ESTÄÄ JULKAISUN*** (kyseisten referenssien osalta). |
| G-R4 | V | ~40 `*-demo`-repositoriota ovat spekulatiivisia konseptidemoja ("not the official website", noindex) – **ei asiakasreferenssejä**. | `gh repo list` | Ei saa esittää referensseinä | **RATKAISTU (OP-28)** – sääntö toteutetaan referenssiskeeman validoinnissa ([REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §4). |
| G-R5 | V + K | Ainoa Hades-asiakaspalaute on alun perin Shadyn; attribuutio siirretty Okkuvalle 14.10.2026. Yhteissivustolla Okkuva suosittelisi omaa kumppaniaan. Lisäksi "100 % asiakastyytyväisyys" ilman dataa. **Käytetäänkö?** Suositus Phase 1:n perusteella: ei siirretä sellaisenaan. | `hadesdesign/src/data/content.ts` r. 372–383, `docs/PROJECT_STATUS.md` | Uskottavuus- ja harhaanjohtavuusriski | **RATKAISTU SUUNNITTELUSSA (TP-15)** – ei käytetä. Asiakaspalautteet tuetaan vain todennetulla lähteellä ja attribuutiolla. Omistajat voivat lisätä uuden, todennetun palautteen. |
| G-R6 | V | **Kaupallisen yhteistyön (maksettu, Danielin tileillä) referenssejä on 0** – kaikki Danielin tileillä julkaistut videot ovat `own`. **UGC-referenssejä 0.** Bundle-referenssejä 0. Ylläpito/TALOS-referenssejä 0. | `videos.js` (`kind`), haku | Referenssiosion rakenne; tyhjien kategorioiden käsittely | **RATKAISTU SUUNNITTELUSSA (TP-15)** – tyhjät kategoriat piilotetaan; videot esitetään rehellisesti merkittyinä työnäytteinä ("Danielin oma video", "Tilaustyö"), ei UGC- tai yhteistyöasiakasreferensseinä (OP-28). |
| G-C1 | V + K | Danielin **Facebook- ja TikTok-tilit** eivät ole missään lähteessä, vaikka kaupallinen yhteistyö julkaistaan IG + FB + TikTok ja hinnoittelu perustuu IG + FB -näyttöihin. Tarvitaan tilit, seuraajamäärät (jos halutaan näyttää) ja tyypilliset näyttömäärät. | `okkuva/src/data/site.js` (`socials` TODO) | Kaupallisen yhteistyön uskottavuus | **ESTÄÄ JULKAISUN** – tilien URL:t tarvitaan sisältöön; seuraaja- ja näyttömääriä näytetään vain todennettuina. |
| G-C2 | V + K | UGC-markkinoinnista ei ole kuvausta, esimerkkejä, prosessia eikä toimitussisältöä (pituus, formaatti, raakamateriaali, muokkauskierrokset, toimitusaika). | Haku `C:\VERKKOSIVUT` | Vaiheen 2 sisältö | **ESTÄÄ JULKAISUN** (sisältö). Phase 3 laatii luonnoksen, jossa avoimet faktat merkitään; omistajat hyväksyvät. |
| G-C3 | K | Kohde-esittelyn ja yrityshaastattelun erot, toimitusaika, kuvauspaikat/matkat (sisältyykö matkustaminen?), muokkauskierrokset; "Daniel esiintyy" -lisän sisältö. | – | Palvelukuvaukset | **ESTÄÄ JULKAISUN** (sisältö), kuten G-C2. |
| G-C4 | K | Hadesin uusien lisäpalveluiden kuvaukset (verkkokauppa + hallintapaneeli, analytiikka ilman bannerilinjausta, monikielisyyden käännösvastuu), sivumäärä monisivuisessa, toimitusajat. Vanhoista teksteistä puuttuvat (`CONTENT-SOURCES.md` "Not known"). | `hadesdesign/docs/CONTENT-SOURCES.md` | Vaiheen 2 sisältö | **OSIN RATKAISTU** – käännösvastuu (OP-25) ja ylläpidon laajuus (OP-16) ratkaistu. Muut kuvaukset: **ESTÄÄ JULKAISUN** (sisältö). |

## 3. Hinnoittelu ja valintalogiikka (G-P)

Kaikki kohdat ratkaistu omistajan päätöksillä 14.12.2026. Tarkka sisältö: [REQUIREMENTS.md](REQUIREMENTS.md) v2 ja [DECISIONS.md](DECISIONS.md) §1.

| ID | Tyyppi | Alkuperäinen kysymys | Tila (Phase 2) |
|---|---|---|---|
| G-P1 | K | Kaupallinen yhteistyö: valitaanko yksi vaihtoehto (yrityshaastattelu **tai** kohde-esittely) vai voiko tilata molemmat / useamman videon? Koskeeko +100 € rinnakkaisjulkaisuoikeus per video? | **RATKAISTU (OP-12)** – molemmat valittavissa, videokohtainen hinnoittelu, oikeudet +100 €/video; ei rajoittamatonta määrää samaa tyyppiä (yksi kutakin konfiguraattorissa). |
| G-P2 | K | UGC: ovatko 1, 3 ja 5 ainoat määrät, vai voiko valita esim. 2, 4 tai yli 5? Miten muut määrät hinnoitellaan? | **RATKAISTU (OP-13)** – 1/3/5; muut määrät palaverissa; lisäpalveluiden määrät ≤ videomäärä. |
| G-P3 | K | Verkkokaupan maksutavat: onko korttimaksu oletus/pakollinen, voiko valita molemmat, voiko valita ei kumpaakaan? Kuka on maksupalveluntarjoaja? | **RATKAISTU (OP-14)** – kortti oletuksena 0 €/kk, verkkopankki +25 €/kk, molemmat sallittu, näkyvät vain verkkokaupan kanssa; palveluntarjoaja lukitsematta. Jatkokysymys "ei kumpaakaan": G-N3. |
| G-P4 | K | Ylläpito: valitaanko 70 €/kk automaattisesti, jos verkkokauppa on valittu, vai voiko verkkokaupan kanssa valita 30 €/kk? | **RATKAISTU (OP-15)** – aina valinnainen; verkkokauppa nostaa valitun ylläpidon automaattisesti 70 €/kk:een. |
| G-P5 | K | Manuaalisten sisältöpäivitysten laajuus (toimeksianto: "määritellään myöhemmin") – miten esitetään sivustolla siihen asti? | **RATKAISTU (OP-16)** – tavalliset teksti- ja kuvamuutokset sisältyvät; laajemmat uudistukset erikseen; tuotetiedot eivät kuulu. |
| G-P6 | K | Bundle: jos asiakas poistaa bundlesta kaikki Okkuvan palvelut (tai verkkosivut), siirretäänkö hänet automaattisesti yksittäiseen polkuun, näytetäänkö varoitus, vai estetäänkö poisto? | **RATKAISTU (OP-17)** – ilmoitus, alennus pois, tarjotaan siirtymää, valinnat säilyvät, ei yllättävää siirtoa, ei lähetystä virheellisellä bundlella. |
| G-P7 | K | Palaverikalenteri: suljetaanko arkipyhät (esim. 24.–26.12., 1.1., 6.1.) ja lauantaipyhät? | **RATKAISTU (OP-18)** – pyhät sallittu, vain sunnuntait estetään. |
| G-P8 | K | "Varausikkuna 30 päivää": huomisesta + 29 päivää vai tänään + 30 päivää? | **RATKAISTU (OP-19)** – tänään + 1 … tänään + 30, Europe/Helsinki. |
| G-P9 | V + K | Sisältyykö hosting (ja verkkotunnus) uuteen 30 €/kk ylläpitoon? Vanha sivusto lupasi hostingin, 99,9 % käytettävyyden ja päivittäiset varmuuskopiot 30 pv; uusi määrittely ei mainitse niitä. Entä jos ylläpitoa ei valita – kuka maksaa/hoitaa hostingin? | **RATKAISTU (OP-20)** – hosting sisältyy ylläpitoon; ilman ylläpitoa hosting sovitaan erikseen (ei hintaa sivustolla); verkkotunnus asiakkaan; ei vahvistamattomia SLA-/varmuuskopiolupauksia. |
| G-P10 | K | Okkuvan "videosarjan pääsponsorointi" ja räätälöity videotuotanto (VisitKarelia-tyyppiset tilaustyöt) puuttuvat uudesta hinnastosta – lopetetaanko vai ohjataanko ne "muu yhteydenotto" -reitille? | **RATKAISTU (OP-21)** – eivät kuulu konfiguraattoriin; muu yhteydenotto -reitti footerissa (`/yhteydenotto`). |
| G-P11 | K | Maksuehdot uudelle palvelulle (Hadesin "lasku valmiista" ja Okkuvan 7 päivän lisälaskutus) – näytetäänkö sivustolla? | **RATKAISTU (OP-22)** – ei yksityiskohtaisia maksuehtoja; poikkeuksena aloitusmaksu ja 7 pv lisälaskutus. |
| G-P12 | K | Näytetäänkö hinnat myös ALV:n kanssa (ALV 25,5 %), vai vain "+ ALV"? Onko asiakaskunta vain yrityksiä (B2B)? | **RATKAISTU (OP-23)** – B2B, kaikki hinnat ilman alv:tä muodossa "800 € + alv". |
| G-P13 | K | Kaupallisen yhteistyön näyttömittaus: kuka toimittaa 7 päivän IG + FB -luvut asiakkaalle ja missä muodossa (kuvakaappaus Insightsista)? Metan "Näyttökerrat/Views"-mittari – mikä mittari täsmälleen? | **RATKAISTU (OP-24)** – Daniel toimittaa kuvakaappaukset; mittari orgaaniset näyttökerrat (ei tavoitetut henkilöt), videokohtaisesti. |
| G-B3 | V + K | "Monisivuiset suosituimmat" – **perustetta ei löytynyt** (ei myyntidataa; vanha "Suosituin"-merkintä oli omistajan valinta 23.11.2026 ilman dataa). Toimeksiannon mukaan käytetään tällöin **suosittelua**, ellei omistaja toimita perustetta. | **RATKAISTU (OP-08)** – merkintä "Suosittu". Todennettavuus: **JULKAISUKRITEERI** (G-N8). |

## 4. Juridiikka, tietosuoja ja tietoturva (G-L, G-T)

| ID | Tyyppi | Havainto / kysymys | Tila (Phase 2) |
|---|---|---|---|
| G-L1 | K | **Kuka on okkuva.fi:n ylläpitäjä ja palaveripyyntöjen rekisterinpitäjä** (Okkuva, Hades Design vai yhteisrekisterinpitäjät)? Kuka on bundlen sopimusosapuoli ja laskuttaja (yksi lasku vai kaksi, miten 20 % alennus jaetaan)? | **OSIN RATKAISTU (OP-09)** – Daniel vastaa asiakasviestinnästä; Hades Design laskuttaa bundlen. **Rekisterinpitäjä sekä bundlen sopimusosapuoli ja yritysten välinen laskutusjärjestely: ESTÄÄ JULKAISUN** (ennen henkilötietojen keräämistä). Arkkitehtuuri ei riipu valinnasta: rekisterinpitäjän tiedot ovat konfiguraatiota ([SECURITY_PRIVACY.md](SECURITY_PRIVACY.md) §6). |
| G-L2 | V + K | Okkuvan Y-tunnus 3457728-9 on tiedossa; yritysmuoto ja virallinen nimi puuttuvat footeria varten. Hades Design: toiminimi, Y-tunnus 3578899-3. | **ESTÄÄ JULKAISUN** (footer, tietosuojaseloste, JSON-LD). |
| G-L3 | V | **okkuva.fi:llä ei ole tietosuojaselostetta** (`/tietosuojaseloste` 404), vaikka lomake kerää henkilötietoja ja käyttää reCAPTCHAa. Uusi sivusto tarvitsee selosteen (R-X16). | **RATKAISTU SUUNNITTELUSSA** – seloste `/tietosuojaseloste`, sisältörunko [SECURITY_PRIVACY.md](SECURITY_PRIVACY.md) §6. Lopullinen teksti **ESTÄÄ JULKAISUN** (riippuu G-L1:stä). |
| G-L4 | K | Hadesin katuosoite on julkaistu tietosuojaselosteessa; toiminimen osoite voi olla kotiosoite. Näytetäänkö footerissa osoite vai vain paikkakunta? | **RATKAISTU SUUNNITTELUSSA (oletus)** – footerissa nimi, Y-tunnus ja paikkakunta, ei katuosoitetta. Omistajat voivat muuttaa. |
| G-L5 | O + K | Kaupallisen yhteistyön videot ovat mainontaa → merkittävä selvästi (Okkuvan nykyinen käytäntö: "merkitään aina"). UGC-videoissa, joissa Daniel esiintyy yrityksen mainoksessa, sama vaatimus. Toimitusehdot/sopimusehdot uusille palveluille puuttuvat (Hadesin käyttöehdot 1/2025 koskevat vain verkkosivuja). | **OSIN RATKAISTU (OP-22)** – sopimusehtoja ei sivustolla. Mainonnan tunnistettavuutta koskeva lause palvelukuvauksiin: **ESTÄÄ JULKAISUN** (sisällön tarkistus). |
| G-L6 | V | hadesdesign.fi:n tietosuojaseloste on **Metan TALOS-sovelluksen** tietosuojakäytäntö ja tietojen poisto-ohje (App Review -lähetyksen URL:t). Se ei saa kadota tai siirtyä ennen kuin Metan sovellusasetukset päivitetään. | **RATKAISTU (OP-01, OP-03)** – hadesdesign.fi ja URL:t säilyvät. |
| G-T1 | V | **Videoiden suorituskyky:** 15 täyttä videota = 131 Mt; 4,5–13,3 Mt/kpl. GitHub Pages -rajat (sivusto ≤ 1 Gt, tiedosto ≤ 100 Mt, n. 100 Gt/kk pehmeä kaistaraja) riittävät nyt, mutta kasvava videokirjasto ja suosittu sivu voivat ylittää kaistarajan. Videohostingin valinta (GitHub Pages vs. erillinen CDN/striimaus) on Phase 2:n päätös. | **RATKAISTU SUUNNITTELUSSA (TP-16)** – optimoidut johdannaiset GitHub Pagesissa, `mediaBaseUrl`-abstraktio siirtoa varten ([REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §7). Rajat tarkistettu 14.12.2026 ([DEPLOYMENT.md](DEPLOYMENT.md) §7). |
| G-T2 | V | **Valintojen säilytys** (R-X3) vaatii selaintallennuksen (localStorage/sessionStorage) tai URL-tilan. Tekninen tallennus, jonka käyttäjä itse pyytää, ei tyypillisesti vaadi suostumusta, mutta mainittava selosteessa; yhteystietoja ei pidä tallentaa selaimeen. Starterin "ei tallennusta" -testi on muutettava. | **RATKAISTU SUUNNITTELUSSA (TP-07)** – sessionStorage + URL-peili, ei henkilötietoja ([STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) §5). |
| G-T3 | V | **Hinnan manipulointi:** selaimen lähettämään hintaan ei voi luottaa → backendin on laskettava hinta uudelleen samasta hinnastosta (yksi hinnastotiedosto kahdelle ajoympäristölle tai synkronointitesti, kuten Starterin `site-sync.test.ts`). | **RATKAISTU SUUNNITTELUSSA (TP-05)** – sama TypeScript-ydin käännetään Apps Scriptille ([PRICING_ENGINE.md](PRICING_ENGINE.md) §9). |
| G-T4 | K | **Analytiikka ja konversioseuranta (R-X12):** GA4 vaatii ennakkosuostumuksen (Hadesin oma linjaus, `PROJECT_STATUS.md`); hadesdesign.fi poisti GA:n ja bannerin juuri tästä syystä. Valitaanko suostumusbanneri + GA4, evästeetön analytiikka (esim. palvelinpuoleinen tai Cloudflare Web Analytics, edellyttää selvitystä) vai pelkät lomakelähetykset? | **RATKAISTU SUUNNITTELUSSA (TP-21, suositus)** – taso 0 (backendin henkilötiedoton liidimetadata) julkaisussa; taso 1 (evästeetön työkalu, suostumuskytkin) vasta työkalun valinnan ja oikeudellisen arvion jälkeen (G-N10). Ei GA4:ää. ([SEO_ANALYTICS.md](SEO_ANALYTICS.md) §8). |
| G-T5 | V | **Automaattinen vahvistussähköposti** mihin tahansa annettuun osoitteeseen on väärinkäyttövektori (roskapostin välitys, häirintä). Suojaukset: Turnstile + nopeusrajoitus ennen lähetystä, ei asiakkaan vapaata tekstiä vahvistusviestiin, kiinteä pohja. | **RATKAISTU SUUNNITTELUSSA (TP-19, OP-10)** – vahvistus ei sisällä mitään asiakkaan kirjoittamaa (ei myöskään nimeä tai yritystä) ([EMAIL_BACKEND.md](EMAIL_BACKEND.md) §8). |
| G-T6 | V | Turnstile vaatii Cloudflare-tilin widgetin (Starterin CLI tekee); `allowedHostnames` vain okkuva.fi (+ esikatselu). okkuva.fi ja hadesdesign.fi käyttävät samaa Cloudflare-nimipalvelinparia (todennäköisesti sama tili – vahvistettava). | **ESTÄÄ JULKAISUN** (tuotantowidget). Toteutus ja testit käyttävät Cloudflaren julkisia testiavaimia. |
| G-T7 | V | Uudelleenohjaukset: GitHub Pages ei osaa HTTP 301:tä → meta refresh + canonical (nykyinen käytäntö). Cloudflaren uudelleenohjaussäännöt vaatisivat proxyn (nyt "DNS only"). | **RATKAISTU SUUNNITTELUSSA (TP-10)** – meta refresh + canonical + noindex; proxy on valinnainen myöhempi parannus (vaatisi DNS-muutoksen ja luvan). |
| G-T8 | O | Apps Scriptin web-sovelluksen ensimmäinen kutsu voi kestää sekunteja (kylmäkäynnistys); Starterin 20 s aikakatkaisu kattaa sen, mutta UX:n on näytettävä lähetystila. | **RATKAISTU SUUNNITTELUSSA** – lähetystilat, 6 s "kestää hetken" -viesti, 25 s aikakatkaisu ja idempotentti uusinta ([EMAIL_BACKEND.md](EMAIL_BACKEND.md) §6). |

## 5. Sähköpostijärjestelmä (G-E)

| ID | Tyyppi | Havainto / kysymys | Tila (Phase 2) |
|---|---|---|---|
| G-E1 | K | **Millä Google-tilillä Apps Script ajetaan**, eli mistä osoitteesta Okkuvan ilmoitus ja asiakkaan vahvistus lähtevät? (okkuvalle@gmail.com on Okkuvan nykyinen vastaanottaja; skriptin omistajatili on lähettäjä.) | **RATKAISTU (OP-10)** – Okkuvan nykyinen Gmail-tili. Käyttöönotto (valtuutus) Phase 3:ssa (G-N7). |
| G-E2 | K | Vastaanottajat: toimeksiannon mukaan kaikki Okkuvan sähköpostiin. Saako Hades Design kopion verkkosivu- ja bundle-pyynnöistä (vai välittääkö Okkuva)? | **RATKAISTU (OP-10)** – ei automaattista kopiota; Daniel välittää. |
| G-E3 | V + O | Kuluttaja-Gmail-tilin MailApp-kiintiö on n. 100 vastaanottajaa/vrk (Googlen dokumentoitu raja, tarkistettava ajankohtaisesta dokumentaatiosta); jokainen pyyntö = 2 viestiä. Riittää nykyvolyymille. **okkuva.fi:llä ei ole MX-, SPF- eikä DMARC-tietueita** (DNS 14.12.2026) → vahvistusviestit lähtevät Gmail-osoitteesta, eivät @okkuva.fi:stä. Halutaanko oma osoite (esim. Google Workspace / Cloudflare Email Routing vastaanottoon)? | **RATKAISTU (OP-10)** – Gmail-lähettäjä, ei Workspacea, ei domain-osoitetta. Kiintiö vahvistettu 14.12.2026: 100 vastaanottajaa/vrk (kuluttajatili) → enintään 50 pyyntöä/vrk; hallinta [EMAIL_BACKEND.md](EMAIL_BACKEND.md) §7. |
| G-E4 | K | Tallennetaanko pyynnöt myös Google Sheetiin (Starterin `SHEET_ID`) – säilytysaika ja tietosuoja? | **RATKAISTU (OP-10)** – ei Sheets-tallennusta. Säilytys Gmailissa: G-N4. |
| G-E5 | V | Toimeksiannon mukaan Teams-kutsu lähetetään manuaalisesti; sivuston ei tarvitse integroitua Microsoft 365:een. Okkuvan omistajalla on oltava Teams-tili, jolla voi kutsua ulkoisia osallistujia (O). | **RATKAISTU (OP-09)**; Danielin Teams-tilin ulkoiset kutsut: **ESTÄÄ JULKAISUN** (operatiivinen tarkistus). |

## 6. TALOS – tuotantovalmius ja riippuvuudet (G-TA)

Lähde: `C:\VERKKOSIVUT\Talos` = `hades-design-fi/talos` `main` @ `ab00626e162545bc87f0d791cc198166dc055190` (11.12.2026; paikallinen = etä, työpuu puhdas). Projektia ei muutettu Phase 1:ssä eikä Phase 2:ssa.

**Phase 2 -linjaus (OP-07):** TALOS esitetään ylläpitopalvelun normaalina osana ilman pilotti- tai "tulossa"-merkintöjä. Sivusto ei väitä toteutettuja asiakasprojekteja eikä todennettua tuotantokäyttöä. Alla olevat toimitusvalmiuden kohdat ovat **sisäisiä julkaisukriteerejä** ([DEPLOYMENT.md](DEPLOYMENT.md) §6).

| ID | Tyyppi | Havainto | Tila (Phase 2) |
|---|---|---|---|
| G-TA1 | V | **Ei tuotannossa yhdelläkään asiakkaalla.** PROGRESS: "The only remaining work is onboarding the first real customer". `TALOS_ENABLED=true` vaatii omistajan hyväksynnän (`CLAUDE.md`). | **JULKAISUKRITEERI** |
| G-TA2 | V | **Meta App Review lähetetty 11.12.2026, "Review in progress"** (Meta: useimmat 20 päivässä). Ilman hyväksyntää TALOS ei voi lukea asiakkaiden (muiden yritysten) Facebook-sivuja (Advanced Access + Live mode). Business Verification hyväksytty 9.12.; Tech Provider ilmoitettu 11.12. | **JULKAISUKRITEERI** |
| G-TA3 | V | Tekninen valmius: vaiheet 1a, 1b, 3a, 3b valmiit; vaihe 4 "Ready for the first client" (`npm run onboard`, `visual-diff`); 253 testiä; end-to-end testisivustolla (`hades-design-fi/talos-test-site`) todennettu oikeilla palveluilla. | RAJOITE (tieto) |
| G-TA4 | V | **Edellyttää Starter 2.5 -pohjaista asiakassivustoa** (REQUIREMENTS G3, F18) ja sivuston repositorion siirtoa `hades-design-fi`-organisaatioon (GitHub App). Nykyiset referenssisivustot (Pielisen Lumo: Express/Replit-pino; Kuljetus Jumppanen: React 18) **eivät ole** Starter-pohjaisia → vaativat migraation ennen TALOSia. | **JULKAISUKRITEERI** (uudet asiakassivustot Starter-pohjaisia) |
| G-TA5 | V | Kustannus: arvio n. $0,55–0,75 / asiakas / kk (Anthropic API, kuvat mukana); kulukatot koodissa ja palveluntarjoajalla; luottosaldo rajallinen, automaattinen lataus pois. Hinta asiakkaalle "asetettava" (PROGRESS) – nyt päätetty: sisältyy 30/70 €/kk ylläpitoon. | RAJOITE (tieto) |
| G-TA6 | V | Juridiikka: suomenkielinen lisäys + henkilötietojen käsittelysopimus (DPA) allekirjoitettava jokaisen asiakkaan kanssa; 2FA-vaatimukset GitHub-organisaatiolle ja Metan liiketoimintasalkulle avoinna. | RAJOITE (asiakastoimitus, ei sivuston asia) |
| G-TA7 | V | Riskit ensimmäisellä asiakkaalla (PROGRESS): toisen tilin omistaman sivun lukeminen pelkillä insights-oikeuksilla testaamatta; `pages_show_list`-tarkastus voi edellyttää kirjautumisvirtaa. | RAJOITE (tieto) |
| G-TA8 | K | **Viestintälinjaus:** miten TALOS esitetään ennen ensimmäistä tuotantoasiakasta (esim. "uusi ominaisuus, käyttöönotto alkaa …", "pilottiasiakkaille")? Toimeksianto kieltää esittämästä keskeneräistä valmiina (R-H16, nyk. R-H22). | **RATKAISTU (OP-07)** |
| G-TA9 | K | Sisältyykö TALOS ylläpitoon myös asiakkaalle, jonka sivusto ei ole Starter-pohjainen (vanhat sivustot), vai vain uusille sivustoille? | **AVOIN – EI ESTÄ** (koskee vanhoja asiakkaita, ei okkuva.fi:n kautta myytäviä uusia sivustoja) |
| G-TA10 | V | TALOS ei vaadi mitään okkuva.fi-sivustolta itseltään; okkuva.fi:n ainoa TALOS-riippuvuus on hadesdesign.fi:n tietosuojaselosteen URL (G-L6). | **RATKAISTU (OP-03)** |

## 7. Palveluiden toimituskyky (myydään konfiguraattorissa) (G-D)

| ID | Tyyppi | Havainto / kysymys | Tila (Phase 2) |
|---|---|---|---|
| G-D1 | V | **Ajanvarauskalenteri ja hallintapaneeli (+400 €)** rakentuu Hades Designin ajanvarausalustaan (`samijturunen01/booking-platform`, yksityinen). Sen `PROGRESS.md` (päivitetty 25.11.2026): v1.0.0 **ei tuotannossa** – julkaisua estävät mm. juridinen hyväksyntä, tagi ja tuotannon puuttuva avain. Sivustolle sitä ei integroida (toimeksianto). | **JULKAISUKRITEERI** (OP-07: valittavissa normaalisti, toimitusvalmius sisäisesti) |
| G-D2 | V + K | **Verkkokauppa ja hallintapaneeli (+500 €)** sekä maksuintegraatiot: valmista verkkokauppa-alustaa ei löytynyt (vain `moilanenari-demo`-konseptidemo); Hades poisti verkkokauppapaketin 23.11.2026. Maksupalveluntarjoajat (kortti 0 €/kk, verkkopankki 25 €/kk) nimeämättä. | **JULKAISUKRITEERI** (OP-07, OP-14: palveluntarjoaja ei estä konfiguraattoria) |
| G-D3 | K | Monikielisyys +100 €/kieli: sisältyykö käännös vai toimittaako asiakas tekstit? | **RATKAISTU (OP-25)** – sisältää käännökset. |

## 8. Omistajien päätettävät asiat (päivitetty kooste Phase 2:n jälkeen)

**Ennen Phase 3:n aloitusta:** Phase 2:n hyväksyntä (arkkitehtuuri, Design System, wireframet).

**Phase 3:n aikana (osavaiheen edellytys, ei estä aloitusta):**

1. **G-N6** Lupa uuden GitHub-repositorion luontiin (osavaihe 3.1) – julkinen repositorio, ks. [DEPLOYMENT.md](DEPLOYMENT.md) §2.
2. **G-T6** Pääsy Cloudflare-tiliin Turnstile-widgetin luontiin (osavaihe 3.12).
3. **G-N7** Danielin osallistuminen Apps Script -tuotantokäyttöönottoon Okkuvan Google-tilillä (osavaihe 3.12/3.15).
4. Sisältö: **G-C1–G-C4, G-L5** palvelukuvausten faktat (osavaiheet 3.7–3.8, luonnokset omistajien hyväksyttäviksi).

**Ennen tuotantojulkaisua:** G-L1, G-L2, G-L3 (teksti), G-A1, G-E5, G-N1, G-N4, materiaalikohtaiset oikeudet (G-A2, G-A3, G-R3, G-N5) sekä julkaisukriteerit (G-TA1, G-TA2, G-TA4, G-D1, G-D2, G-N8). Kokonaislista: [DEPLOYMENT.md](DEPLOYMENT.md) §6.

**Myöhemmin:** G-A4, G-A6, G-TA9, G-N2, G-N3, G-N9, G-N10.

## 9. Hakukonenäkyvyys (G-S)

| ID | Tyyppi | Havainto | Tila (Phase 2) |
|---|---|---|---|
| G-S1 | V + K | Ks. §8 kohta 2 (Phase 1). Jos hadesdesign.fi ohjataan okkuva.fi:hin, menetetään todennäköisesti osa "verkkosivut / Joensuu" -näkyvyydestä, jonka hadesdesign.fi on kerännyt 15.10.2026 alkaen (sitemap Search Consolessa); jos se säilyy erillisenä, hinnat on päivitettävä (vanhat 800/1000 €, ylläpito 40 €/kk ovat ristiriidassa uuden hinnaston kanssa). | **RATKAISTU (OP-01, OP-02)** – säilyy erillisenä; hintojen yhdenmukaistus erillinen myöhempi tehtävä (G-N9). Päällekkäisyyden SEO-vaikutus: [SEO_ANALYTICS.md](SEO_ANALYTICS.md) §5. |
| G-S2 | V | Ks. G-L6. | **RATKAISTU (OP-03)** |
| G-S3 | V | okkuva.fi:n nykyiset indeksoidut sivut (5 + 2 uudelleenohjausta) ja brändihaut ("Daniel", "OKKUVA") – sisältö muuttuu henkilöbrändistä palvelukonfiguraattoriksi. Vanhoille URL:eille tarvitaan ohjaukset (G-T7) ja Search Consolen päivitys. | **RATKAISTU (OP-04, OP-05)** – sisältökohtainen ohjaustaulukko [SEO_ANALYTICS.md](SEO_ANALYTICS.md) §4. |
| G-S4 | V | Okkuva-sivustolla ei ole JSON-LD:tä; hadesdesign.fi:llä on. Uudella sivustolla kahden yrityksen rakenteinen data riippuu G-L1:stä. | **RATKAISTU SUUNNITTELUSSA** – kaksi `Organization`-solmua ja `Service`-tarjoukset; julkaisijatieto konfiguraatiota (G-L1). |
| G-S5 | O | Konfiguraattorin vaiheet (vaihe 3–4) eivät ole hakukoneille arvokkaita; palvelukohtaiset URL:t (R-X11) ovat. Esikatselubuildit on pidettävä `noindex` (Starterin demo-tila). | **RATKAISTU SUUNNITTELUSSA (TP-08, TP-25)** |

## 10. Muutokset nykyisiin järjestelmiin, joita julkaisu aikanaan edellyttää (ei tehty)

Kirjattu tulevaa hyväksyntää varten – Phase 1:ssä ja Phase 2:ssa ei tehty mitään näistä:

- okkuva.fi:n GitHub Pages -julkaisun siirto uuteen repositorioon (TP-01): custom domain poistetaan vanhasta `samijturunen01/okkuva`-reposta ja lisätään uuteen; vanha repo säilyy palautuspolkuna ([DEPLOYMENT.md](DEPLOYMENT.md) §5).
- Uusi Apps Script -käyttöönotto ja Turnstile-widget; nykyisen okkuva-lomakkeen reCAPTCHA-backendin alasajo julkaisun jälkeen.
- ~~Mahdollinen hadesdesign.fi:n muutos (G-S1) ja Metan sovellusasetusten päivitys (G-L6).~~ **Ei tehdä (OP-01, OP-03).**
- DNS: ei muutostarvetta, kun uusi repositorio on samalla GitHub-tilillä (`samijturunen01`) ja hosting pysyy GitHub Pagesissa. Sähköpostin domain-osoitetta ei oteta käyttöön (OP-10).

## 11. Phase 2:ssa tunnistetut uudet kohdat (G-N)

| ID | Tyyppi | Havainto / kysymys | Tila |
|---|---|---|---|
| G-N1 | V + K | **GitHub Pagesin käyttöehdot** (tarkistettu 14.12.2026): "not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site, or any other website that is primarily directed at either facilitating commercial transactions or providing commercial software as a service (SaaS)"; AUP §10: sisällön pääpaino ei saa olla mainonnassa tai promootiossa (koskee myös Pagesia). Sivusto ei käsittele maksuja eikä sitovia tilauksia, mutta on yrityksen markkinointisivusto → **jäännösriski**. Arvio ja vaihtoehdot: [DEPLOYMENT.md](DEPLOYMENT.md) §7. | **ESTÄÄ JULKAISUN** – omistajien riskinhyväksyntä (tai hostingvaihtoehdon valinta) ennen tuotantoa. |
| G-N2 | K | Monikielisyyden enimmäismäärä konfiguraattorissa. Liiketoimintasääntöä ei ole; tekninen syöterajaus on 10 lisäkieltä (TP-29). | **AVOIN – EI ESTÄ** – omistajat vahvistavat tai muuttavat rajan (yksi luku hinnastossa). |
| G-N3 | K | Voiko verkkokaupan valita ilman yhtään maksutapaa (korttimaksun oletusvalinta poistettu)? OP-14 ei kiellä. Suunnittelu: sallitaan, näytetään neutraali huomautus "maksutavat voi tarkentaa palaverissa" (TP-28). | **AVOIN – EI ESTÄ** |
| G-N4 | K | Palaveripyyntöjen ja yhteydenottojen **säilytysaika** Okkuvan Gmailissa ja poistokäytäntö (tietosuojaseloste). | **ESTÄÄ JULKAISUN** |
| G-N5 | V | WCAG 2.2 AA edellyttää tallennetuille videoille **tekstityksiä** (1.2.2) ja **kuvailutulkkausta tai tekstivastinetta** (1.2.5). Nykyisten videoiden tekstityksiä ei ole todennettu. | **ESTÄÄ JULKAISUN*** videokohtaisesti ([REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §7.5) |
| G-N6 | K | Uuden GitHub-repositorion luonti (julkinen, `samijturunen01`-tilille) ja okkuva.fi:n custom domainin siirto vanhasta repositoriosta. | **AVOIN – EI ESTÄ**; lupa osavaiheissa 3.1 (repo) ja 3.16 (domain). |
| G-N7 | K | Apps Script -tuotantokäyttöönotto Okkuvan Google-tilillä: skriptin valtuutus (send_mail, external_request) ja käyttöönoton luonti Okkuvan tilillä (lähettäjä = käyttöönoton tekijä), tilin 2FA. | **ESTÄÄ JULKAISUN** (ei toteutusta: testikäyttöönotto erillisellä tilillä) |
| G-N8 | V | "Suosittu"-merkinnän todennettavuus (kuluttaja- ja markkinointisääntelyn näkökulmasta väite on voitava perustella, vaikka asiakkaat ovat yrityksiä). | **JULKAISUKRITEERI** (OP-08) |
| G-N9 | V | hadesdesign.fi esittää vanhoja hintoja (mm. ylläpito 40 €/kk) ja osittain samoja palveluita kuin okkuva.fi → asiakas voi nähdä kaksi eri hintaa. | **AVOIN – EI ESTÄ** – erillinen myöhempi tehtävä (OP-02); riski kirjattu [SEO_ANALYTICS.md](SEO_ANALYTICS.md) §5. |
| G-N10 | K | Tason 1 analytiikkatyökalun valinta (ilmainen vs. maksullinen, EU-isännöinti) ja oikeudellinen arvio suostumustarpeesta (sähköisen viestinnän palveluista annettu laki 205 §). | **AVOIN – EI ESTÄ** – julkaisu tasolla 0 ([SEO_ANALYTICS.md](SEO_ANALYTICS.md) §8). |
