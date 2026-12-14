# Wireframet

> Phase 2 · 14.12.2026 · tila: **ehdotus, odottaa omistajan hyväksyntää**.
> Kuvat: `docs/wireframes/*.svg` (avautuvat selaimessa). Generaattori: `docs/wireframes/tools/build-wireframes.mjs` (dokumentaatiotyökalu ilman riippuvuuksia – `node docs/wireframes/tools/build-wireframes.mjs` tuottaa kuvat ja `index.json`in uudelleen; ei sivuston koodia).
> Kulku ja säännöt: [UX_FLOW.md](UX_FLOW.md). Visuaalinen kieli: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) ja [design/design-board.html](design/design-board.html).
> **Korjattu 14.12.2026 omistajan palautteella:** OP-30 – etusivun palvelukokonaisuudet allekkain kaikilla leveyksillä (kuvat 01); OP-31 – Hades-sivun TALOS-osio ilman upotusvertailua, kolmivaiheinen ennen/jälkeen-havainnollistus (kuvat 02b). Muut kuvat ennallaan.

## 1. Miten wireframeja luetaan

- Wireframet näyttävät **rakenteen, sisältöjärjestyksen, hierarkian, tilat ja vuorovaikutuksen** – eivät lopullista ilmettä. Värit vihjaavat vain teemaan (kerma = Okkuva, obsidiaani = Hades Design, paperi = yhteinen) ja toimintaväriin (oranssi = ensisijainen toiminto, valittu tila).
- **Siniset numeroympyrät** viittaavat kunkin kuvan oikealla tai alla olevaan merkintäluetteloon (sama luettelo alla).
- **[Hakasulkeissa]** olevat kuvat ovat selvästi merkittyjä paikkamerkkejä; sivustolle tulee vain todellista materiaalia, jonka oikeudet on vahvistettu. Ei tekoälykuvia.
- **[Luonnos]**-tekstit ovat sisältöpaikkamerkkejä; lopullinen teksti kirjoitetaan Phase 3.7–3.8:ssa omistajien toimittamista faktoista.
- Hinnat ja summat ovat oikeita esimerkkejä hinnoittelumoottorin testitapauksista (P-U04, P-H06, P-B01) – ne eivät ole keksittyjä.
- Desktop-kuvat 1440 px, mobiilikuvat 390 px (puhelinkehyksessä). Mobiilikuvissa **kiinteä alapalkki** on piirretty ensimmäisen näkymän alareunaan (katkoviiva/merkintä) – todellisuudessa se pysyy näkymän alareunassa vierityksen aikana ja sisällön alle varataan sen korkeus. Poikkeus: kuvassa 02b mobiili palkki on piirretty TALOS-osion jälkeiseen vierityskohtaan, jotta se ei peitä havainnollistusta (palkki ilmestyy palvelusivuilla vasta, kun johdannon painike on vieritetty pois näkyvistä).

## 2. Hyväksyttävät näkymät

| # | Näkymä | Desktop | Mobiili | Polku |
|---|---|---|---|---|
| 01 | Etusivu (vaihe 1) | [01-etusivu-desktop.svg](wireframes/01-etusivu-desktop.svg) | [01-etusivu-mobiili.svg](wireframes/01-etusivu-mobiili.svg) | kaikki |
| 02a | Okkuva – Digimarkkinointi (vaihe 2) | [02a-okkuva-palvelut-desktop.svg](wireframes/02a-okkuva-palvelut-desktop.svg) | [02a-okkuva-palvelut-mobiili.svg](wireframes/02a-okkuva-palvelut-mobiili.svg) | Okkuva |
| 02b | Hades Design – Verkkosivut (vaihe 2) | [02b-hades-palvelut-desktop.svg](wireframes/02b-hades-palvelut-desktop.svg) | [02b-hades-palvelut-mobiili.svg](wireframes/02b-hades-palvelut-mobiili.svg) | Hades |
| 02c | Kunnon boosti (vaihe 2) | [02c-kunnon-boosti-desktop.svg](wireframes/02c-kunnon-boosti-desktop.svg) | [02c-kunnon-boosti-mobiili.svg](wireframes/02c-kunnon-boosti-mobiili.svg) | bundle |
| 03a | Okkuva-konfiguraattori (vaihe 3) | [03a-okkuva-konfiguraattori-desktop.svg](wireframes/03a-okkuva-konfiguraattori-desktop.svg) | [03a-okkuva-konfiguraattori-mobiili.svg](wireframes/03a-okkuva-konfiguraattori-mobiili.svg) | Okkuva |
| 03b | Hades-konfiguraattori (vaihe 3) | [03b-hades-konfiguraattori-desktop.svg](wireframes/03b-hades-konfiguraattori-desktop.svg) | [03b-hades-konfiguraattori-mobiili.svg](wireframes/03b-hades-konfiguraattori-mobiili.svg) | Hades |
| 03c | Kunnon boosti -konfiguraattori (vaihe 3) + virheellinen bundle | [03c-kunnon-boosti-konfiguraattori-desktop.svg](wireframes/03c-kunnon-boosti-konfiguraattori-desktop.svg) | [03c-kunnon-boosti-konfiguraattori-mobiili.svg](wireframes/03c-kunnon-boosti-konfiguraattori-mobiili.svg) | bundle |
| 03d | Mobiilin hintapalkki, erittely (bottom sheet), virheellinen bundle | – | [03d-mobiili-alapalkki-ja-erittely.svg](wireframes/03d-mobiili-alapalkki-ja-erittely.svg) | kaikki |
| 04 | Yhteenveto ja palaveripyyntö (vaihe 4) | [04-yhteenveto-ja-palaveripyynto-desktop.svg](wireframes/04-yhteenveto-ja-palaveripyynto-desktop.svg) | [04-yhteenveto-ja-palaveripyynto-mobiili.svg](wireframes/04-yhteenveto-ja-palaveripyynto-mobiili.svg) | kaikki (esimerkkinä bundle) |
| 05 | Onnistumisnäkymä | [05-kiitos-desktop.svg](wireframes/05-kiitos-desktop.svg) | [05-kiitos-mobiili.svg](wireframes/05-kiitos-mobiili.svg) | kaikki |
| 06 | Komponenttien tilat, virheet, lataus, tyhjät tilat, 404 | [06-tilat-ja-komponentit.svg](wireframes/06-tilat-ja-komponentit.svg) | (tilat samat; mobiilikohtaiset 03d:ssä) | kaikki |

Vaihe 4 on rakenteeltaan sama kaikilla poluilla; erot: palaverin kesto (30/60/90 min ja aikavälien loppuajat), alennusrivit vain bundlessa ja näyttöpohjaisen lisälaskutuksen rivi vain kaupallisen yhteistyön kanssa. Muu yhteydenotto (`/yhteydenotto`) on yksinkertainen lomakesivu ([UX_FLOW.md](UX_FLOW.md) §9), jota ei kuvata erikseen; sen kentät ja tilat ovat samat kuin kuvassa 06.

## 3. Hyväksyttävät päälinjaukset (tarkistuslista omistajille)

- [ ] Etusivulla vain yhteismerkki, H1, ohjeviiva, kolme palvelukokonaisuutta, referenssit ja footer (ei navigaatiota, ei hero-osiota, ei muita sisältöosioita).
- [ ] Palvelukokonaisuudet **allekkain kaikilla leveyksillä** (ei kolmen sarakkeen ruudukkoa), täysleveinä, järjestyksessä Okkuva → Hades Design → Kunnon boosti; desktopilla kortin sisällä teksti | visuaali, mobiilissa pystysuunnassa; brändipinnat kerma / obsidiaani / jaettu, Kunnon boostissa brändit rinnakkain kortin sisällä (OP-30, TP-37).
- [ ] Palvelusivujen osioiden järjestys; TALOS-osio heti Hades-sivun johdannon jälkeen: pääviesti, kolmivaiheinen havainnollistus (julkaisu → tunnistus → aukioloaikaosio päivittyy, ennen/nyt), päivittyvät sisällöt, hyödyt, "sisältyy ylläpitoon" – ei upotusvertailua (OP-31, TP-38).
- [ ] Konfiguraattorin osioiden järjestys kullakin polulla; tarttuva yhteenveto desktopilla, alapalkki + bottom sheet mobiilissa.
- [ ] Bundle-ehtorivi ja virheellisen bundlen käsittely (ilmoitus + kaksi toimintoa, ei automaattista siirtoa).
- [ ] Yhteenvetosivun järjestys: valinnat → ajankohta → yhteystiedot → vakuutukset → "Varaa maksuton palaveri".
- [ ] Onnistumisnäkymä: pyydetty aika "ei vielä vahvistettu", Daniel lähettää Teams-kutsun.

## 4. Merkinnät kuvittain

Sama sisältö näkyy jokaisen kuvan omassa merkintälaatikossa.

### 01 Etusivu – vaihe 1 – Desktop 1440 px

[01-etusivu-desktop.svg](wireframes/01-etusivu-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | Yhteismerkki vasemmassa yläkulmassa. Ei header-navigaatiota, ei linkkejä (R-P1.4). |
| 2 | Yksi H1 ja yksi selittävä rivi – ei hero-osiota, ei yritys- tai henkilöesittelyä. |
| 3 | Nelivaiheinen ohjeviiva kertoo prosessin ilman käyttöohjeita (TP-33). Ei interaktiivinen. |
| 4 | Kolme palvelukokonaisuutta ALLEKKAIN tässä järjestyksessä: 1 Okkuva – Digimarkkinointi → 2 Hades Design – Verkkosivut → 3 Okkuva × Hades Design – Kunnon boosti. Allekkain kaikilla leveyksillä, myös suurilla näytöillä: pääpalvelukorteille ei kolmen sarakkeen ruudukkoa millään breakpointilla (OP-30). Jokainen kortti käyttää sisältöalueen koko leveyden (max 1 240 px). |
| 5 | Koko kortti on yksi suuri linkki vaiheeseen 2 (<a>). "Tutustu …" on kortin sisäinen toimintavihje, ei erillinen painike; hover ja fokusrengas koskevat koko korttia. |
| 6 | Desktopilla (≥ 1024 px) kortin sisältö on jaettu vaakasuunnassa: teksti 5/12 vasemmalla (merkki, otsikko, kuvaus, hinta, toimintavihje) ja visuaalinen materiaali 7/12 oikealla – sama järjestys kaikissa korteissa (TP-37). |
| 7 | Okkuva vaalealla kermapinnalla (Bricolage, linssiheijastus, pystyvideot); Hades Design tummalla obsidiaanipinnalla (Fraunces-kursiivi, ember-hehku, selainkehys). "alkaen"-hinta + alv. |
| 8 | Kunnon boosti: jaettu paperipinta; kortin sisällä Okkuva (kerma) ja Hades Design (obsidiaani) rinnakkain "×"-saumalla. Okkuva-logo aina vaalealla pinnalla. |
| 9 | Vasta palvelukokonaisuuksien jälkeen referenssit ja työnäytteet kategorioittain. Tyhjät kategoriat (katkoviiva) piilotetaan automaattisesti – julkaisussa näkyvät vain ne, joissa on julkaistuja, oikeuksiltaan vahvistettuja referenssejä. |
| 10 | Videokortit: vain poster ladataan; ≤ 5 s äänetön esikatselu näkyvissä/hoverissa (ei Save-Datalla, ei reduced motionilla); täysi video vasta painalluksesta. Merkintä aina: "Asiakastyö · …" tai "Danielin oma video". |
| 11 | Verkkosivureferenssit: kuvakaappaukset, asiakas, "Asiakastyö", linkki sivustolle. |
| 12 | Minimalistinen footer: yritystiedot, tietosuojaseloste, muu yhteydenotto (räätälöity videotuotanto, sponsorointi). Etusivulla ei muita sisältöosioita. |

### 01 Etusivu – vaihe 1 – Mobiili 390 px

[01-etusivu-mobiili.svg](wireframes/01-etusivu-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Yhteismerkki, ei valikkoa eikä hampurilaista. |
| 2 | H1 + yksi rivi; ohjeviiva tiiviinä. |
| 3 | Palvelukokonaisuudet allekkain samassa järjestyksessä (1 Okkuva → 2 Hades Design → 3 Kunnon boosti), täysleveinä. Kortin sisältö pystysuunnassa: merkki → otsikko → kuvaus → visuaali → hinta → toimintavihje. Koko kortti on yksi kosketusalue. |
| 4 | Okkuva vaalealla kermapinnalla, Hades Design tummalla obsidiaanipinnalla – brändi-ilmeet säilyvät myös mobiilissa. |
| 5 | Kunnon boosti: Okkuva ja Hades Design rinnakkain kortin sisällä (kaksi puolikasta, "×"-sauma) myös mobiilissa. |
| 6 | Referenssiryhmät vasta korttien jälkeen, vaakavieritettävinä riveinä (näkyvä vihje, näppäimistöllä Tab-järjestys); kategoriachipit vierittyvät. |
| 7 | Esikatselu käynnistyy vain keskimmäiselle näkyvälle kortille, ei mobiilidatan säästötilassa. |
| 8 | Footer pinottuna; kaikki linkit ≥ 44 px kosketusalueella. |

### 02a Okkuva – Digimarkkinointi (vaihe 2) – Desktop 1440 px

[02a-okkuva-palvelut-desktop.svg](wireframes/02a-okkuva-palvelut-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | Etenemispalkki: vaihe 1 valmis (polku + "vaihda"), vaihe 2 nykyinen. Valmiit vaiheet ovat linkkejä. Yhteismerkki = linkki etusivulle. |
| 2 | Johdanto: H1 Bricolage-fontilla, ensisijainen toiminto "Kokoa paketti". Daniel näkyy palveluiden toteuttajana – kuva vain, jos oikeudet vahvistettu (G-A2). |
| 3 | Kaksi palvelua rinnakkain: mitä, kenelle, hyödyt, mitä saat, hinta. Painikkeet avaavat konfiguraattorin oikeaan osioon (?avaa=…) valitsematta mitään. |
| 4 | Vertailutaulukko UGC vs. kaupallinen yhteistyö. |
| 5 | Kaupallisen yhteistyön hinnoittelu: aloitusmaksu + tasotaulukko + esimerkkilaskuri (ei muuta valintoja, numerokenttä vetämisen vaihtoehtona). |
| 6 | Työnäytteet rehellisin merkinnöin – ei UGC- tai yhteistyöasiakasreferensseinä (OP-28). |
| 7 | Ristiinmyynti Kunnon boostiin jaetulla brändipinnalla. |
| 8 | Ensisijainen toiminto toistuu sivun lopussa. |

### 02a Okkuva – Digimarkkinointi (vaihe 2) – Mobiili 390 px

[02a-okkuva-palvelut-mobiili.svg](wireframes/02a-okkuva-palvelut-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Tiivis etenemispalkki "Vaihe 2/4" + paluulinkki. |
| 2 | Palvelut allekkain; "Lue lisää" avaa kenelle/hyödyt/mitä saat -listat (aina luettavissa ilman JS:ää prerenderöitynä). |
| 3 | Vertailu kortteina taulukon sijaan. |
| 4 | Hinnoittelu ja esimerkkilaskuri: numerokenttä + pikavalinnat (ei pelkkää vetämistä). |
| 5 | Kiinteä alapalkki "Kokoa paketti" ilmestyy, kun johdannon painike on vieritetty pois näkyvistä; sisältöön varataan tila palkin alle. |
| 6 | Työnäytteet vaakarivinä, ristiinmyynti ja footer. |

### 02b Hades Design – Verkkosivut (vaihe 2) – Desktop 1440 px

[02b-hades-palvelut-desktop.svg](wireframes/02b-hades-palvelut-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | Hades-teema: obsidiaanipohja, ember-hehku, Fraunces-otsikot kursiivikorostuksin. Etenemispalkki ja painikkeet samat kuin muissa teemoissa. |
| 2 | Automaattiset päivitykset (TALOS) näkyvästi heti johdannon jälkeen: lukittu pääviesti sanatarkasti "Julkaise Facebookissa kuten ennenkin. Verkkosivusi päivittyvät automaattisesti." + lyhyt johdanto: automaatio ei pelkästään näytä julkaisuja eikä päivitä vain uutisosiota, vaan päivittää sivuston varsinaiset sisältöosiot (OP-31). |
| 3 | Kolmivaiheinen havainnollistus, merkitty esimerkiksi (ei asiakastapaus): 1 yritys julkaisee Facebookissa uudet aukioloajat → 2 älykäs automaatio tunnistaa muuttuneet tiedot (kohdeosio, muuttunut / ennallaan) → 3 verkkosivuston aukioloaikaosio päivittyy. Vanha ja uusi sisältö näkyvät konkreettisesti tekstinä rinnakkain (ENNEN \| NYT), ei pelkkänä värinä. Rakenne valmis myöhempää animaatiota varten; reduced motion = staattinen lopputila. |
| 4 | Mitä voi päivittyä: aukioloajat, tapahtumat, palvelut, hinnastot, ajankohtaiset tiedot, kausittaiset sisällöt, yhteystiedot ja muut sovitut osiot. Rajaus TALOSin dokumentaation mukaan: osiot sovitaan sivustoa suunniteltaessa, ulkoasu ja markkinointitekstit eivät muutu, epäselvä julkaisu ohitetaan. |
| 5 | Asiakkaan hyödyt (5) ja "sisältyy valinnaiseen ylläpitopalveluun". Ei Facebook-syötteen upotusvertailua, ei pilotti- tai "tulossa"-merkintöjä, ei asiakasmäärä-, aikataulu- eikä "aina"-lupauksia (OP-07, OP-31). |
| 6 | Neljä painopistettä: myyntiä tukevat sivut, helppo ylläpito, nopeus/mobiili/haku, laajennettavuus. |
| 7 | Yksi- vs. monisivuiset; monisivuisilla merkintä "Suosittu" (ei esivalintaa tässäkään). |
| 8 | Ylläpito: sisältää / ei sisällä, 30 tai 70 €/kk, hosting erikseen ilman ylläpitoa, verkkotunnus asiakkaan. |
| 9 | Referenssit (oikeuksien vahvistuttua) ja prosessi. |
| 10 | Ristiinmyynti ja ensisijainen toiminto. |

### 02b Hades Design – Verkkosivut (vaihe 2) – Mobiili 390 px

[02b-hades-palvelut-mobiili.svg](wireframes/02b-hades-palvelut-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Automaattiset päivitykset (TALOS) ensimmäisenä johdannon jälkeen myös mobiilissa: lukittu pääviesti sanatarkasti + lyhyt johdanto (OP-31). |
| 2 | Kolme vaihetta allekkain: julkaisu Facebookissa → älykäs automaatio tunnistaa muuttuneet tiedot → aukioloaikaosio päivittyy. ENNEN \| NYT -arvot rinnakkain tekstinä. Merkitty esimerkiksi; ei upotusvertailua. |
| 3 | Päivittyvät sisällöt chipeinä (rivittyvät), rajaus ja asiakkaan hyödyt listana, "sisältyy valinnaiseen ylläpitopalveluun". |
| 4 | Laajuuden valinta: monisivuiset "Suosittu", ei esivalintaa. |
| 5 | Ylläpidon sisältö ja hosting-huomautus. |
| 6 | Kiinteä alapalkki "Kokoa paketti" kuten Okkuva-sivulla: ilmestyy, kun johdannon painike on vieritetty pois näkyvistä (piirretty tähän vierityskohtaan, jotta se ei peitä havainnollistusta). |

### 02c Kunnon boosti (vaihe 2) – Desktop 1440 px

[02c-kunnon-boosti-desktop.svg](wireframes/02c-kunnon-boosti-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | Yhteinen teema + molempien brändien pinnat rinnakkain (kerma \| obsidiaani). |
| 2 | Näin se toimii -kolmikko: verkkosivut + vähintään yksi Okkuvan palvelu → −20 % kaikista kertaluonteisista. |
| 3 | Esimerkkilaskelma (merkitty esimerkiksi) = testitapaus P-B01: 2 050 € − 410 € = 1 640 € + alv; kuukausimaksut 95 €/kk ilman alennusta. |
| 4 | Mihin alennus koskee / ei koske – suoraan REQUIREMENTS R-BU3/R-BU4. |
| 5 | Brändipaneelit linkittävät kummankin yrityksen palvelusivulle. |
| 6 | Bundle-referenssejä ei vielä ole → näytetään polkujen omat ryhmät omilla otsikoillaan (ei "bundle-referensseinä"). Kategoria ilmestyy automaattisesti ensimmäisestä julkaistusta bundle-asiakastyöstä. |
| 7 | 90 minuutin maksuton palaveri ja ensisijainen toiminto. |

### 02c Kunnon boosti (vaihe 2) – Mobiili 390 px

[02c-kunnon-boosti-mobiili.svg](wireframes/02c-kunnon-boosti-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Jaettu brändiyläosa (kerma \| obsidiaani) tiiviinä. |
| 2 | Kolme askelta allekkain. |
| 3 | Esimerkkilaskelma P-B01, merkitty esimerkiksi; kuukausimaksut erillään. |
| 4 | Koskee / ei koske -listat ja ensisijainen toiminto (kiinteä alapalkki kuten muilla palvelusivuilla). |

### 03a Okkuva – Palvelukonfiguraattori (vaihe 3) – Desktop 1440 px

[03a-okkuva-konfiguraattori-desktop.svg](wireframes/03a-okkuva-konfiguraattori-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | H1 + ohjerivi "hinta päivittyy heti, hinnat + alv". Etenemispalkissa vaihe 3. |
| 2 | UGC-määrä toisensa poissulkevina kortteina, myös "Ei videoita". Videokohtainen hinta ja säästö korostettuna (R-O13). Ei esivalintaa. |
| 3 | Lisäpalvelut määrävalitsimilla, enintään valittu videomäärä; rajalla "+" estetty ja syy näkyvissä. Rajaus ilmoitetaan (ks. 06). |
| 4 | Kaupallinen yhteistyö: molemmat videotyypit valittavissa (checkbox). Oikeudet +100 €/video näkyvät vain valitulla kortilla. |
| 5 | Avattava selitys + esimerkkilaskuri: ei muuta valintoja eikä hintaa. |
| 6 | Referenssit valittujen palveluiden mukaan; paneeli piilotetaan, jos osumia ei ole. |
| 7 | Ristiinmyynti Kunnon boostiin – valinnat säilyvät; siirto vain painikkeesta. |
| 8 | Tarttuva hintayhteenveto: rivit ryhmittäin, kertaluonteinen yhteensä, myöhempi lisälaskutus erikseen katkoviivalaatikossa, palaverin kesto, ensisijainen toiminto. aria-live (viive 600 ms). |
| 9 | "Jatka yhteenvetoon" on aina käytettävissä; puutteet näytetään virheyhteenvetona. |

### 03a Okkuva – Palvelukonfiguraattori (vaihe 3) – Mobiili 390 px

[03a-okkuva-konfiguraattori-mobiili.svg](wireframes/03a-okkuva-konfiguraattori-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Kiinteä alapalkki: kertaluonteinen summa, ehdollinen lisälaskutus, "Erittely" (avaa bottom sheetin, ks. 03d) ja "Jatka". Palkki ei peitä sisältöä: sisällön alle varataan sen korkeus ja fokus ei jää piiloon (WCAG 2.4.11). |
| 2 | UGC-määrä 2 × 2 -ruudukossa; "Ei videoita" mukana. |
| 3 | Määrävalitsimet täysleveinä, painikkeet 44 px. |
| 4 | Yhteistyökortit allekkain; oikeudet sisäkkäin valitulla kortilla. |
| 5 | Selitys ja laskuri avattavana osiona. |

### 03b Hades Design – Palvelukonfiguraattori (vaihe 3) – Desktop 1440 px

[03b-hades-konfiguraattori-desktop.svg](wireframes/03b-hades-konfiguraattori-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | Verkkosivujen tyyppi: pakollinen, toisensa poissulkevat radiokortit; "Suosittu" merkintänä – ei esivalintaa (OP-08, R-G13). |
| 2 | Lisäpalvelut checkbox-kortteina; monikielisyys määrävalitsimella (0–10, sis. käännökset). |
| 3 | Maksutavat ilmestyvät vain verkkokaupan kanssa (animoitu esiin + ilmoitus). Korttimaksu oletuksena (0 €/kk), verkkopankki +25 €/kk, molemmat sallittu. Tapahtumakulut erikseen. |
| 4 | Ylläpito valinnainen, ei esivalittu. Hinta 70 €/kk, koska verkkokauppa on valittu – muutos kerrotaan. Sisältää / ei sisällä näkyvissä. |
| 5 | Ilman ylläpitoa: hosting sovitaan erikseen, ei laskettuun hintaan; verkkotunnus asiakkaan (aina näkyvä selite). |
| 6 | Ristiinmyynti lepäävistä valinnoista: aiemmin valitut 3 UGC-videota → "Kunnon boostina säästäisit 450 €" (laskettu moottorilla, P-S02). Ei vaikuta tämän polun hintaan. |
| 7 | Yhteenveto: kertaluonteiset ja kuukausittaiset erikseen, huomautukset, palaveri 60 min. |

### 03b Hades Design – Palvelukonfiguraattori (vaihe 3) – Mobiili 390 px

[03b-hades-konfiguraattori-mobiili.svg](wireframes/03b-hades-konfiguraattori-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Alapalkissa kertaluonteinen ja kuukausihinta; erittely bottom sheetissä. |
| 2 | Tyyppi pakollinen, "Suosittu" merkintänä. |
| 3 | Lisäpalvelut listana; monikielisyyden määrävalitsin. |
| 4 | Maksutavat näkyvät vain verkkokaupan kanssa. |
| 5 | Ylläpidon taso päivittyy verkkokaupan mukaan + ilmoitus; hosting-selite. |

### 03c Kunnon boosti – Palvelukonfiguraattori (vaihe 3) – Desktop 1440 px

[03c-kunnon-boosti-konfiguraattori-desktop.svg](wireframes/03c-kunnon-boosti-konfiguraattori-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | Bundle-ehtorivi: ikonit + teksti. Molemmat ehdot täyttyvät → "−20 % voimassa". |
| 2 | Verkkosivuosiot Hades-brändipinnalla (obsidiaani). "Poista verkkosivupalvelut" ryhmätoimintona (kumottavissa). |
| 3 | Digimarkkinointi Okkuva-brändipinnalla (kerma). Samat ohjaimet kuin Okkuva-polulla. |
| 4 | Kuukausipalvelut viimeisenä – ei alennusta, kerrotaan yhteenvedossa. |
| 5 | Yhteenveto: normaalihinta (todellinen summa), alennus euroina vihreällä miinusmerkillä, kertaluonteinen yhteensä, "Säästät 410 €", kuukausimaksut erikseen "ei alennusta", palaveri 90 min. = P-B01. |
| 6 | Tilaesimerkki OP-17: Okkuvan palvelut poistettu → ilmoitus, alennus pois heti, kaksi toimintoa, ei automaattista siirtoa. "Jatka" näyttää virheen eikä etene. |

### 03c Kunnon boosti – Palvelukonfiguraattori (vaihe 3) – Mobiili 390 px

[03c-kunnon-boosti-konfiguraattori-mobiili.svg](wireframes/03c-kunnon-boosti-konfiguraattori-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Ehtorivi heti otsikon alla. |
| 2 | Verkkosivuosio obsidiaanipaneelissa, digimarkkinointi kermapaneelissa – brändit rinnakkain myös mobiilissa. |
| 3 | Alapalkissa alennuksen euromäärä näkyy jo tiiviissä tilassa; erittely ks. 03d. |

### 03d Mobiilin hintapalkki, erittely ja virheellinen bundle – Mobiili 3 × 390 px

[03d-mobiili-alapalkki-ja-erittely.svg](wireframes/03d-mobiili-alapalkki-ja-erittely.svg)

| # | Merkintä |
|---|---|
| 1 | Tiivis alapalkki: kertaluonteinen summa, alennus ja kuukausimaksu yhdellä silmäyksellä; "Erittely ▴" ja "Jatka". 64 px + turva-alue. Sisällön alle varattu tila – palkki ei peitä viimeisiä kortteja eikä fokusoitua elementtiä. |
| 2 | Bottom sheet (modaalinen dialogi): sama sisältö kuin desktopin sivupaneelissa. Fokus ansassa, sulkeminen Esc, sulje-painike tai alas pyyhkäisy; fokus palaa "Erittely"-painikkeeseen. |
| 3 | Virheellinen bundle mobiilissa: varoitus näkyy osion kohdalla ja alapalkki kertoo "alennus ei voimassa". Toiminnot: lisää Okkuvan palvelu / jatka pelkillä verkkosivuilla / kumoa. |

### 04 Yhteenveto ja palaveripyyntö (vaihe 4) – Desktop 1440 px

[04-yhteenveto-ja-palaveripyynto-desktop.svg](wireframes/04-yhteenveto-ja-palaveripyynto-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | Palveluvalintasi: täysi erittely (palvelukohtaiset hinnat, normaalihinta, alennus euroina, kertaluonteinen, kuukausimaksut, mahdollinen lisälaskutus erikseen). "Muokkaa valintoja" palaa vaiheeseen 3 – mitään ei menetetä. |
| 2 | Kalenteri: ma–la, sunnuntait ja menneet estetty (myös syy ruudunlukijalle), tänään rengas, huomisesta +30 pv. Arkipyhät valittavissa. APG-ruudukko. |
| 3 | Aloitusajat 8.00–18.00 radioina; teksti näyttää koko välin polun keston mukaan (bundle 90 min: 18.00–19.30). |
| 4 | Valittu aika tekstinä (aria-live) + "Suomen aikaa" + "ei vielä vahvistettu – Teams-kutsu erikseen". |
| 5 | Yhteystiedot: 4 pakollista, 2 valinnaista (merkitty). Näkyvät labelit, autocomplete, virheet kentän alla + yhteenveto. |
| 6 | Vakuutukset ennen painiketta: maksuton, ei sido, aika vahvistetaan Teams-kutsulla, vahvistus sähköpostiin. Tietosuojaviite (ei suostumusruutua). |
| 7 | Toimintakehote "Varaa maksuton palaveri". Turnstile näkymättömänä. Lähetystilat: Lähetetään… / kestää hetken / epävarma + Yritä uudelleen. |
| 8 | Tarttuva kooste: polku, summat, valittu aika ja kesto. Ei toista lähetyspainiketta. |

### 04 Yhteenveto ja palaveripyyntö (vaihe 4) – Mobiili 390 px

[04-yhteenveto-ja-palaveripyynto-mobiili.svg](wireframes/04-yhteenveto-ja-palaveripyynto-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Palveluvalinnat taitettavana korttina (oletuksena auki ensimmäisellä käynnillä); summat näkyvät myös suljettuna. |
| 2 | Kalenteri 7 × 48 px soluilla, kuukausinavigointi; aloitusajat 2 sarakkeessa. |
| 3 | Kentät allekkain, oikeat näppäimistötyypit (email, tel, url). |
| 4 | Ei kiinteää alapalkkia tässä vaiheessa (ei peitä lomakekenttiä eikä virtuaalinäppäimistöä); toimintakehote lomakkeen lopussa täysleveänä. |

### 05 Onnistumisnäkymä – Desktop 1440 px

[05-kiitos-desktop.svg](wireframes/05-kiitos-desktop.svg)

| # | Merkintä |
|---|---|
| 1 | Kaikki neljä vaihetta valmiina. |
| 2 | Kiitos palaveripyynnöstä – ei "varaus vahvistettu". |
| 3 | Pyydetty aika selvästi merkittynä "ei vielä vahvistettu". |
| 4 | Mitä seuraavaksi: vahvistussähköposti, Daniel lähettää Teams-kutsun manuaalisesti, uusi aika tarvittaessa. |
| 5 | Pyyntötunniste (ei henkilötietoja). |
| 6 | Varianttina: vahvistusviestin lähetys epäonnistui – pyyntö silti vastaanotettu. |
| 7 | Paluu etusivulle. Ei ristiinmyyntiä eikä uusia valintoja tässä näkymässä. |

### 05 Onnistumisnäkymä – Mobiili 390 px

[05-kiitos-mobiili.svg](wireframes/05-kiitos-mobiili.svg)

| # | Merkintä |
|---|---|
| 1 | Sama sisältö pinottuna: kiitos, pyydetty aika (ei vahvistettu), seuraavat askeleet, tunniste, paluu etusivulle. |

### 06 Komponenttien tilat, virheet ja lataus – Desktop 1440 px

[06-tilat-ja-komponentit.svg](wireframes/06-tilat-ja-komponentit.svg)

| # | Merkintä |
|---|---|
| 1 | Valintakortin tilat: oletus, hover, fokus (näkyvä rengas), valittu (väri + reunus + merkki + "Valittu"), suositeltu (merkki, ei valintaa), ryhmän virhe. Sama kaikissa teemoissa – tässä duo ja hades. |
| 2 | Määrävalitsin: minimi (− estetty), väli, maksimi (+ estetty, syy näkyvissä). |
| 3 | Ilmoitukset: info (automaattinen rajaus), onnistuminen (alennus voimassa), varoitus toiminnoin (bundle-ehdot), virheyhteenveto linkkeineen. Aina ikoni + teksti. |
| 4 | Painikkeet: ensisijainen (oranssi, tumma teksti 6,36:1), toissijainen, tekstipainike, fokus, lataus ("Lähetetään…"). |
| 5 | Lähetystilat: pitkä odotus (6 s), epävarma tila (aikakatkaisu, sama submissionId uudelleen), kiintiö täynnä (varaohje sähköpostiin), aika vanhentunut. |
| 6 | Kalenterin ja aikavalintojen tilat. |
| 7 | Lomakekentät: oletus, fokus, täytetty, virhe, valinnainen. |
| 8 | Lataus: palautuksen luuranko (aria-busy), videon lataus, kuvan paikkavaraus. Tyhjä yhteenveto. 404. |
