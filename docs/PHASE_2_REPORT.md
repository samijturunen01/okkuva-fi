# Phase 2 Report – Architecture & UX/UI Planning

> 14.12.2026 · Tila: **valmis, korjattu omistajan palautteella 14.12.2026 (OP-30, OP-31), odottaa omistajan hyväksyntää**. Phase 3:a ei ole aloitettu.
> Lukijalle: Sami ja Daniel (omistajat). Yksityiskohdat ovat linkitetyissä dokumenteissa; dokumenttikartta [README.md](README.md).

## Tiivistelmä

okkuva.fi:stä suunniteltiin **digitaalinen myyjä**: staattisesti prerenderöity React-sivusto GitHub Pagesissa, jonka sydän on kolmen polun palvelukonfiguraattori. Hinnoittelu, valintasäännöt ja palaveriajan säännöt ovat yhdessä TypeScript-ytimessä, joka ajetaan **täsmälleen samana** selaimessa ja Okkuvan Gmail-tilin Apps Scriptissä – backend laskee jokaisen hinnan uudelleen. Visuaalinen konsepti **"Valo ja ahjo"** pitää Okkuvan vaalean ja Hades Designin tumman ilmeen erillään mutta yhdistää ne yhteisellä oranssilla toimintavärillä, käyttöliittymäfontilla ja liikekielellä. Kaikki omistajien päätökset on kirjattu, Phase 1:n dokumentit päivitetty, ja Phase 3 on jaettu 16 osavaiheeseen. Suunnittelua estäviä avoimia asioita ei ole; julkaisua estävät asiat on listattu erikseen.

### Korjaukset omistajan palautteesta (14.12.2026)

| # | Korjaus | Mitä muuttui | Päivitetyt |
|---|---|---|---|
| OP-30 | **Etusivun kolme palvelukokonaisuutta allekkain** (1 Okkuva – Digimarkkinointi, 2 Hades Design – Verkkosivut, 3 Okkuva × Hades Design – Kunnon boosti), vasta niiden jälkeen referenssit | Kortit ovat allekkain kaikilla leveyksillä täysleveinä – kolmen sarakkeen ruudukko poistettu kaikilta breakpointeilta. Desktopilla kortin sisällä teksti 5/12 \| visuaali 7/12 (sama järjestys kaikissa, TP-37), mobiilissa pystysuunnassa. Koko kortti on yksi linkki. Okkuva vaalea, Hades tumma; Kunnon boostin sisällä brändit rinnakkain. | REQUIREMENTS R-P1.1–R-P1.3, uusi R-P1.7; DECISIONS OP-30, TP-37; DESIGN_SYSTEM §6.2, §7; UX_FLOW §2; WIREFRAMES 01 (desktop + mobiili); design board §1; IMPLEMENTATION_PLAN 3.7; TESTING; PROJECT_BRIEF |
| OP-31 | **TALOS-esittely ilman upotusvertailua** | Upotusta käsittelevä vertailukortti poistettu. Tilalle kolmivaiheinen havainnollistus: yritys julkaisee Facebookissa uudet aukioloajat → älykäs automaatio tunnistaa muuttuneet tiedot → sivuston aukioloaikaosio päivittyy (Ennen ma–pe 10–17, la 10–14 → Nyt ma–pe 9–18, la 10–16). Lisäksi päivittyvät sisällöt, viisi asiakashyötyä ja "sisältyy valinnaiseen ylläpitopalveluun". Kuvaus tarkistettiin TALOSin dokumentaatiosta (UX_FLOW §3.2.1): ei aika- eikä kattavuuslupauksia, ulkoasu ja markkinointitekstit eivät muutu, epäselvät julkaisut ohitetaan. Animaatio myöhemmin (DESIGN_SYSTEM §6.14). | REQUIREMENTS R-H20, uudet R-H23–R-H25; DECISIONS OP-31, TP-38; DESIGN_SYSTEM §6.14; UX_FLOW §3.2, §3.2.1; WIREFRAMES 02b (desktop + mobiili); design board §2; IMPLEMENTATION_PLAN 3.8; TESTING; CONTENT_AUDIT §5 (viite) |

Muut Phase 2:n suunnitteluratkaisut ovat ennallaan.

---

## 1. Miten projektin arkkitehtuuri toimii?

- **Frontend:** React 19 + Vite 8 + TypeScript + React Router 8. Jokainen reitti prerenderöidään valmiiksi HTML:ksi (Starterin putki), joten palvelusivut ovat hakukoneille ja suorille linkeille valmiita ilman SPA-kikkoja. Selaimessa sivu hydratoituu interaktiiviseksi.
- **Domain-ydin** (`src/domain/`): hinnasto, valintojen normalisointi ja validointi, hinnoittelu, palaveriajan säännöt ja lähetyksen skeema – puhdasta TypeScriptiä ilman Reactia tai selainrajapintoja. Sama koodi käännetään Apps Scriptille (`apps-script/generated/Core.js`), ja testi varmistaa, että tulokset ovat identtiset.
- **Tila:** yksi valintaobjekti kaikille poluille; säilyy sivun päivityksen yli sessionStoragessa, ja aktiivisen polun valinnat näkyvät URL:ssa (jaettava linkki). Yhteystiedot ovat vain muistissa.
- **Backend:** Google Apps Script Okkuvan Gmail-tilillä: Turnstile → idempotenssi → nopeusraja → validointi → hinnan uudelleenlaskenta → kiintiö → ilmoitus Okkuvalle → vastaanottovahvistus asiakkaalle. Ei tietokantaa, ei Sheetsiä.
- **Hosting:** GitHub Pages + GitHub Actions; build on hosting-riippumaton staattinen hakemisto.

Lähde: [ARCHITECTURE.md](ARCHITECTURE.md), [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md).

## 2. Miltä uusi verkkosivusto tulee näyttämään?

- **Etusivu:** ei valikkoa eikä hero-kuvaa – yhteismerkki, yksi otsikko ("Mitä yrityksesi tarvitsee seuraavaksi?"), nelivaiheinen ohjeviiva ja kolme suurta, täysleveää palvelukokonaisuutta **allekkain kaikilla näyttöleveyksillä**: **kermainen Okkuva**, **obsidiaanimusta Hades Design ember-hehkulla** ja **jaettu Kunnon boosti**, jonka sisällä molemmat brändit ovat rinnakkain. Desktopilla jokaisen kortin sisällä teksti vasemmalla ja visuaali oikealla, mobiilissa pystysuunnassa. Vasta niiden jälkeen referenssit kategorioittain.
- **Palvelusivut:** Okkuvan sivu valoisa ja leikkisä (Bricolage Grotesque, linssin oranssi), Hadesin sivu tumma ja tarkka (Fraunces-kursiivi, alhaalta hehkuva ember-valo). Hadesin sivulla heti johdannon jälkeen automaattisten päivitysten (TALOS) osio: pääviesti, kolmivaiheinen ennen/jälkeen-havainnollistus aukioloajoista, päivittyvät sisällöt ja asiakashyödyt.
- **Konfiguraattori:** isot valittavat kortit, määrävalitsimet, desktopilla tarttuva hintapaneeli, mobiilissa kiinteä alapalkki ja avattava erittely.
- **Näe itse:** [design/design-board.html](design/design-board.html) (oikeat fontit, värit ja komponentit) ja 20 wireframea ([WIREFRAMES.md](WIREFRAMES.md)).

## 3. Miten molempien brändien identiteetit yhdistetään?

Brändejä ei pakoteta samanlaisiksi. Kolme teemaa: **yhteinen "Kultainen tunti"** (lämmin paperi, etusivu ja Kunnon boosti), **Okkuva "Päivänvalo"** ja **Hades Design "Ahjo"**. Yhdistävät tekijät: sama oranssi ensisijainen painike kaikkialla (tumma teksti, kontrasti 6,36:1), sama käyttöliittymäfontti (Hanken Grotesk), sama easing-käyrä ja liikekieli, sama hintayhteenveto ja etenemispalkki. Display-fontit esiintyvät vain omalla brändipinnallaan, joten ne eivät kilpaile. Kunnon boosti -konfiguraattorissa verkkosivuosiot ovat obsidiaanipaneelissa ja digimarkkinointi kermapaneelissa samalla sivulla. Okkuvan logo sijoitetaan aina vaalealle pinnalle (sillä ei ole tummaa versiota). Phase 1:n kontrastiongelmat on korjattu ([DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) §2.4).

## 4. Miten kaikki kolme ostopolkua toimivat?

Kaikissa: **1 Etusivu → 2 Palvelusivu → 3 Konfiguraattori → 4 Yhteenveto ja palaveripyyntö → kiitos**. Etenemispalkki, selaimen takaisin/eteenpäin ja sivun päivitys toimivat; suoria linkkejä vaiheisiin suojataan.

- **Okkuva (30 min):** UGC 1/3/5 videota (videokohtainen hinta ja säästö näkyvissä), Daniel esiintyy ja mainosoikeudet määrävalitsimilla (enintään videomäärä); kaupallinen yhteistyö: yrityshaastattelu ja/tai kohde-esittely, aloitusmaksu 250 €/video, oikeudet +100 €/video, myöhempi lisälaskutus 0–300 €/video erikseen ja esimerkkilaskuri, joka ei muuta valintoja.
- **Hades Design (60 min):** pakollinen yksi- tai monisivuinen ("Suosittu", ei esivalintaa), lisäpalvelut, maksutavat vain verkkokaupan kanssa, valinnainen ylläpito 30 €/kk tai automaattisesti 70 €/kk verkkokaupan kanssa (muutos kerrotaan), hosting-huomautus.
- **Kunnon boosti (90 min):** molemmat osiot samalla sivulla, ehtorivi näyttää, täyttyykö alennus; −20 % kaikista kertaluonteisista. Jos toisen yrityksen palvelut poistetaan: ilmoitus, alennus pois heti, "Lisää…" tai "Jatka pelkillä…", ei automaattista siirtoa, ei lähetystä virheellisellä bundlella.
- **Ristiinmyynti:** Okkuva- ja Hades-poluilla kortti "siirry Kunnon boostiin – valintasi säilyvät". Jos asiakas on aiemmin valinnut toisen polun palveluita, ne "lepäävät" (eivät näy hinnassa) ja ristiinmyynti näyttää lasketun säästön, esim. "säästäisit 450 €".

Lähde: [UX_FLOW.md](UX_FLOW.md), [WIREFRAMES.md](WIREFRAMES.md).

## 5. Miten hinnoittelumoottori toimii?

Yksi hinnasto (`catalog.ts`, versio `2026-12-v1`) on ainoa hintalähde. Moottori on puhdas funktio: valinta projisoidaan polulle (vain aktiiviset osat) → rivit kertaluonteisiin ja kuukausittaisiin → alennus **kerran** kaikkien kertaluonteisten summasta (20 % = 2 000 peruspistettä, pyöristys senttiin) → kuukausimaksut ja ehdollinen lisälaskutus erikseen ilman alennusta. Rahat ovat kokonaislukusentteinä. Backend hyväksyy nykyisen ja tarvittaessa edellisen hinnastoversion; poikkeava selaimen hinta → `PRICE_CHANGED`. Nimettyjä testitapauksia on 83 (lisäksi generoidut invariantit), esim. **3 UGC + Daniel 2 + mainosoikeudet 1 = 750 €** ja **bundle 2 050 € − 410 € = 1 640 € + 95 €/kk**. Lähde: [PRICING_ENGINE.md](PRICING_ENGINE.md).

## 6. Miten referenssejä lisätään myöhemmin?

Lisätään yksi merkintä tiedostoon `src/content/references/references.ts` (tyyppi, kategoriat, kuvaus, media, käyttöoikeus) ja ajetaan mediaputki. Käyttöliittymäkomponentteja ei muuteta. Build estää julkaisun, jos käyttöoikeutta ei ole vahvistettu, jos konseptidemo merkitään asiakastyöksi tai jos tulosluvulta puuttuu todennus. Uusi kategoria (esim. ensimmäinen UGC-asiakastyö) ilmestyy etusivulle automaattisesti. Nykyiset videot näkyvät rehellisin merkinnöin ("Asiakastyö · VisitKarelia" / "Danielin oma video"), ei UGC- tai yhteistyöasiakasreferensseinä. Lähde: [REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §8.

## 7. Miten palaveripyynnöt ja sähköpostit toimivat?

- **Kalenteri:** ma–la (sunnuntait estetty, arkipyhät sallittu), huomisesta +30 päivää, aloitukset 8.00–18.00 tunnin välein, Suomen aikaa; aika näytetään koko välinä (bundle klo 18.00 → 18.00–19.30). Validointi samalla koodilla selaimessa ja backendissä; vuodenvaihde, karkauspäivä ja kesäaika testattu ([BOOKING_REQUEST.md](BOOKING_REQUEST.md)).
- **Lähetys:** "Varaa maksuton palaveri" → Apps Script → **ilmoitus okkuvalle@gmail.com** (kaikki tiedot, hintaerittely, pyydetty aika, asiakkaan viesti, pyyntötunniste, "Vastaa" menee asiakkaalle) → **vastaanottovahvistus asiakkaalle** kiinteällä pohjalla, jossa ei ole mitään asiakkaan kirjoittamaa (ei edes nimeä). Daniel lähettää Teams-kutsun käsin ja välittää tarvittavan Hades Designille.
- **Suojaukset:** Turnstile, honeypot, nopeusrajat, kaksoislähetysten esto, aikakatkaisun jälkeinen turvallinen uusinta.
- **Kiintiö:** kuluttaja-Gmail sallii 100 vastaanottajaa vuorokaudessa (tarkistettu 14.12.2026) → **enintään 50 palaveripyyntöä/vrk**; riittää nykyvolyymille, ja ylitys käsitellään hallitusti. Lähde: [EMAIL_BACKEND.md](EMAIL_BACKEND.md).

## 8. Mitä Starterin teknisiä ratkaisuja käytetään?

TypeScript- ja Vite-konfiguraatio (sis. Windowsin asemakirjainkorjaus), build- ja prerender-putki, reittirekisteri (ilman navigaatiopakkoa), SEO-head-builder ja JSON-LD, demo/preview-tila, esikatselupalvelin, headless-lomakelogiikka ja lähetyskerros, Turnstile (frontend ja hallinta-CLI), Apps Script -runko testiharnessineen, salaisuusskanneri, dist-tarkistus, saavutettavuusprimitiivit (skip link, reittien ilmoitus, vieritys), Playwright- ja Vitest-pohja, kuvaputki, analytiikan suostumus- ja sanitointikerros, tietosuojaselosteen generaattori, CI/CD-pohja ja brändityökalut (Okkuvan logon jäljitys). Okkuvan vanhasta projektista videoputki ja datamallit, Hadesilta hinnoittelutestien malli ja OG-kuvageneraattori. Starteria ei muuteta – koodi kopioidaan uuteen repoon. Lähde: [ARCHITECTURE.md](ARCHITECTURE.md) §9.

## 9. Mitkä tekniset ratkaisut rakennetaan uudelleen?

Hinnoittelumoottori ja koko domain-ydin, konfiguraattorin tila ja URL-koodekki, palaverikalenteri, Apps Scriptin uusi putki (hinnan uudelleenlaskenta, idempotenssi, kiintiöt, asiakasvahvistus), molemmat sähköpostipohjat, referenssijärjestelmä ja oikeusportti, monitasoinen videoputki ja videokomponentit, koko visuaalinen kerros kolmella teemalla, mobiilin hintapalkki ja erittely, muu yhteydenotto -lomake ja julkaisuportti.

## 10. Mitkä suunnittelupäätökset tein itsenäisesti ja miksi?

Kaikki on kirjattu [DECISIONS.md](DECISIONS.md) §2:een (TP-01–TP-38; TP-37–TP-38 korjausten yhteydessä) perusteluineen ja hylättyine vaihtoehtoineen. Tärkeimmät:

| Päätös | Miksi |
|---|---|
| Uusi julkinen repo samalle GitHub-tilille; vanha okkuva-repo palautuspoluksi (TP-01) | ei DNS-muutoksia, palautus minuuteissa, Pages yksityisestä reposta maksaisi |
| Jaettu TypeScript-ydin Apps Scriptille (TP-05) | backend laskee hinnan täsmälleen samalla koodilla – ei synkronointiriskiä |
| Sentit ja yksi alennus summasta (TP-06) | ei pyöristysvirheitä; vastaa vaadittua esitystapaa |
| sessionStorage + URL, ei localStoragea (TP-07) | valinnat säilyvät ja ovat jaettavissa ilman pysyvää tallennusta |
| Lepäävät valinnat polkujen välillä (TP-09) | bundleen siirtyminen ilman menetyksiä ja rehellinen, laskettu ristiinmyynti |
| CSS-muuttujat + CSS Modules, ei Tailwindia; ei GSAPia/WebGL:ää (TP-03, TP-04) | kolme teemaa ja sisäkkäiset brändipinnat luontevasti; kevyempi sivu |
| Yksi UI-fontti, display-fontit vain omilla pinnoillaan (TP-12) | yksi käyttöliittymä; ratkaisee fonttien kilpailun |
| Asiakasvahvistuksessa ei nimeä eikä yritystä (TP-19) | nekin ovat vapaata tekstiä → estää väärinkäytön kokonaan |
| Analytiikka: julkaisussa vain backendin henkilötiedoton liidimetadata, ei GA4:ää (TP-21) | konversiot mitataan ilman evästeitä ja banneria; tarkempi suppilo myöhemmin päätöksellä |
| Kaikki reitit prerenderöidään, vanhat URL:t meta refresh -sivuina (TP-10) | suorat linkit toimivat GitHub Pagesissa HTTP 200:lla |
| Erilliset Apps Script -testi- ja tuotantoprojektit (TP-26) | testit eivät kuluta Okkuvan kiintiötä eivätkä lähetä viestejä oikeille ihmisille |
| Maksutapojen "ei kumpaakaan" sallittu huomautuksella; kielten tekninen raja 10 (TP-28, TP-29) | ei keksitä liiketoimintasääntöjä; omistajat voivat tarkentaa |
| Etusivun korteissa teksti aina vasemmalla, visuaali oikealla (TP-37) | sama hinnan ja toimintavihjeen paikka nopeuttaa kolmen vaihtoehdon vertailua; zig-zag hylätty |
| TALOS-havainnollistuksen esimerkki keksitty ja merkitty esimerkiksi, ei aika- eikä "aina"-lupauksia (TP-38) | TALOS ei ole vielä tuotannossa eikä palvelu takaa julkaisuaikaa; ei keksittyjä asiakastapauksia |

## 11. Mitä avoimia asioita vielä on?

| Asia | Tunniste |
|---|---|
| Rekisterinpitäjä; bundlen sopimusosapuoli ja yritysten välinen laskutus | G-L1 |
| Okkuvan virallinen nimi ja yritysmuoto | G-L2 |
| Tietosuojaselosteen teksti ja pyyntöjen säilytysaika Gmailissa | G-L3, G-N4 |
| GitHub Pagesin käyttöehtojen jäännösriskin hyväksyntä | G-N1 |
| Palvelukuvausten faktat (UGC-prosessi, toimitussisältö, kohde-esittely vs. haastattelu, lisäpalvelut), mainonnan merkintä | G-C2–G-C4, G-L5 |
| Danielin Facebook- ja TikTok-tilit | G-C1 |
| Käyttöoikeudet: asiakasreferenssit, videoiden esiintyjät ja musiikki, Danielin muotokuva; videoiden tekstitykset | G-R3, G-A2, G-A3, G-N5 |
| Okkuvan logon vektori | G-A1 |
| Toimitusvalmius: TALOS (Meta App Review), ajanvarausalusta, verkkokauppa ja maksupalveluntarjoaja | G-TA1, G-TA2, G-D1, G-D2 |
| "Suosittu"-merkinnän peruste | G-N8 |
| Monikielisyyden enimmäismäärä; verkkokauppa ilman maksutapaa | G-N2, G-N3 |
| Tason 1 analytiikkatyökalu ja oikeudellinen arvio | G-N10 |
| hadesdesign.fi:n hintojen yhdenmukaistus (erillinen tehtävä) | G-N9 |

Kokonaistilanne: [GAP_ANALYSIS.md](GAP_ANALYSIS.md) §0.

## 12. Mitkä asiat estävät toteutuksen ja mitkä ainoastaan julkaisun?

**Toteutuksen aloitusta estää vain Phase 2:n hyväksyntä.** Lisäksi yksittäiset osavaiheet tarvitsevat luvan tai pääsyn: uuden GitHub-repon luonti (3.1), Cloudflare-pääsy Turnstileen (3.12), Danielin Google-tili tuotannon Apps Scriptiin (3.15). Sisältö ja materiaalit eivät estä toteutusta – rakenne toteutetaan paikkamerkeillä.

**Julkaisun estävät** (DEPLOYMENT §6, J1–J15): rekisterinpitäjä ja seloste, Okkuvan virallinen nimi, GitHub Pages -riskin hyväksyntä, hyväksytyt palvelukuvaukset ja Danielin some-tilit, sisäinen toimitusvalmiuskuittaus (TALOS, ajanvaraus, verkkokauppa/maksut), "Suosittu"-peruste, Danielin Teams-tili, Okkuvan Google-tilin 2FA ja Apps Script -käyttöönotto, Turnstile-tuotantowidget, Okkuvan logo, kaikki testiportit vihreinä ja rajojen uudelleentarkistus. **Materiaalikohtaiset** oikeudet (videot, referenssit, muotokuva) estävät vain kyseisen materiaalin – sivusto voidaan julkaista ilman niitä, mutta referenssiosio jää ohueksi.

## 13. Mitkä dokumentit ja wireframet loin?

**Päivitetyt (Phase 1):** REQUIREMENTS.md (v2), PROJECT_BRIEF.md, ROADMAP.md, GAP_ANALYSIS.md (tila jokaiselle kohdalle + uudet G-N1–G-N10), TECHNICAL_REUSE_AUDIT.md (viittaukset), PHASE_1_REPORT.md (tilarivi).

**Uudet (Phase 2):** README.md, DECISIONS.md, ARCHITECTURE.md, DESIGN_SYSTEM.md, UX_FLOW.md, WIREFRAMES.md, PRICING_ENGINE.md, STATE_MANAGEMENT.md, REFERENCE_SYSTEM.md, BOOKING_REQUEST.md, EMAIL_BACKEND.md, SEO_ANALYTICS.md, SECURITY_PRIVACY.md, TESTING.md, DEPLOYMENT.md, IMPLEMENTATION_PLAN.md, PHASE_2_REPORT.md, `design/design-board.html`.

**Wireframet (20 SVG-tiedostoa, `docs/wireframes/`):** etusivu, kolme palvelusivua ja kolme konfiguraattoria – kukin desktop ja mobiili; mobiilin hintapalkki/erittely/virheellinen bundle; yhteenveto ja palaveripyyntö (desktop, mobiili); onnistumisnäkymä (desktop, mobiili); komponenttien tilat, virheet ja lataus. Jokaisessa numeroidut merkinnät. Generaattori `wireframes/tools/build-wireframes.mjs` (dokumentaatiotyökalu).

## 14. Miten Phase 3 jaetaan osavaiheisiin?

1 Tekninen perusta · 2 Design System (*omistajan katselmointi*) · 3 Palvelu- ja hinnastodata · 4 Hinnoittelumoottori, valintalogiikka ja jaettu ydin · 5 Tilanhallinta ja reititys · **6 Referenssijärjestelmä ja mediaputki** (siirretty ennen etusivua, koska etusivu tarvitsee sen) · 7 Etusivu · 8 Palvelusivut (*sisältöjen hyväksyntä*) · 9 Konfiguraattori (*käytettävyyskatselmointi*) · 10 Yhteenveto · 11 Kalenteri · 12 Apps Script, sähköpostit ja lähetys · 13 SEO, analytiikka ja tietosuojaseloste · 14 Kokonaistestaus · 15 Tuotantovalmius (*julkaisukriteerit*) · 16 Julkaisu (*erillinen lupa*). Jokaisella osavaiheella on tavoite, riippuvuudet, toteutettavat osat, testit ja hyväksymiskriteerit: [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## 15. Onko projekti valmis siirtymään Phase 3:een?

**Kyllä, kun omistajat hyväksyvät Phase 2:n.** Definition of Done täyttyy ([ROADMAP.md](ROADMAP.md)): päätökset kirjattu, hinnoittelusäännöt ja testitapaukset valmiit, kolme ostopolkua ja wireframet suunniteltu, Design System määritelty, tekniset osa-alueet suunniteltu, julkaisua estävät asiat eroteltu suunnittelua estävistä. Vanhoihin projekteihin ei tehty muutoksia (Starter `bb74893`, TALOS `ab00626` ja Hades Designin klooni `61cec99` puhtaina), eikä toteutusta, riippuvuuksien asennusta, etärepositoriota tai julkaisuja tehty.

**Hyväksyttäväksi pyydetään erityisesti:** visuaalinen suunta (design board), wireframejen rakenne ([WIREFRAMES.md](WIREFRAMES.md) §3), tekniset päätökset TP-01–TP-38, korjaukset OP-30 ja OP-31 (etusivu ja Hades-sivun TALOS-osio, wireframet 01 ja 02b) sekä analytiikkasuositus (julkaisussa vain taso 0).
