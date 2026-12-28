# UX-kulku – ostopolku (kolme vaihetta, OP-33)

> Phase 2 · 14.12.2026 · tila: **ehdotus** · korjattu 14.12.2026 (OP-30 etusivu §2, OP-31 TALOS-esittely §3.2) ja 28.12.2026 (OP-32, OP-33: kaikki esittelysivut poistettu, §3; vaiheet Palvelu · Kokoa · Varaa). Vaatimukset: [REQUIREMENTS.md](REQUIREMENTS.md) §3, §7–§8. Wireframet: [WIREFRAMES.md](WIREFRAMES.md). Tila ja historia: [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md). Komponentit: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) §6.

## 1. Yleiskuva

```mermaid
flowchart TD
  H["Vaihe 1 · Etusivu /<br/>3 palvelukokonaisuutta allekkain + referenssit"]
  H -->|Okkuva| O2["Vaihe 2 · /digimarkkinointi"]
  H -->|Hades Design| H2["Vaihe 2 · /verkkosivut"]
  H -->|Kunnon boosti| B2["Vaihe 2 · /kunnon-boosti"]
  O2 -->|Kokoa paketti| O3["Vaihe 3 · /digimarkkinointi/valitse"]
  H2 -->|Kokoa paketti| H3["Vaihe 3 · /verkkosivut/valitse"]
  B2 -->|Kokoa paketti| B3["Vaihe 3 · /kunnon-boosti/valitse"]
  O3 -.->|ristiinmyynti: lisää verkkosivut| B3
  H3 -.->|ristiinmyynti: lisää videot| B3
  O2 -.->|ristiinmyynti| B2
  H2 -.->|ristiinmyynti| B2
  B3 -.->|ehdot eivät täyty: jatka pelkillä verkkosivuilla| H3
  B3 -.->|ehdot eivät täyty: jatka pelkällä digimarkkinoinnilla| O3
  O3 -->|Jatka| O4["Vaihe 4 · /digimarkkinointi/yhteenveto"]
  H3 -->|Jatka| H4["Vaihe 4 · /verkkosivut/yhteenveto"]
  B3 -->|Jatka (vain kelvollinen bundle)| B4["Vaihe 4 · /kunnon-boosti/yhteenveto"]
  O4 & H4 & B4 -->|Varaa maksuton palaveri| K["/kiitos · onnistumisnäkymä"]
  K -->|Palaa etusivulle| H
  F["Footer: Muu yhteydenotto /yhteydenotto"] -.-> X["kiitosviesti samalla sivulla"]
```

**Pääsääntö:** jokaisessa näkymässä on yksi ensisijainen toiminto, ja asiakas tietää aina, missä vaiheessa hän on, mitä on valinnut ja mitä se maksaa.

## 2. Vaihe 1 – Etusivu (`/`, teema duo)

| Osa | Sisältö | Huom. |
|---|---|---|
| Yläreuna | yhteismerkki "OKKUVA × HADES DESIGN" (ei navigaatiota, ei linkkejä) | R-P1.4 |
| Otsikko | H1 (luonnos) "Mitä yrityksesi tarvitsee seuraavaksi?" + yksi rivi: "Valitse palvelu, kokoa paketti ja näe hinta heti. Palaveri on maksuton." | ei hero-osiota |
| Ohjeviiva | "1 Valitse palvelu · 2 Tutustu · 3 Kokoa paketti · 4 Varaa palaveri" | TP-33 |
| **Palvelukokonaisuudet (allekkain)** | 1 Okkuva – Digimarkkinointi · 2 Hades Design – Verkkosivut · 3 Okkuva × Hades Design – Kunnon boosti (kortin sisällä molemmat brändit rinnakkain). **Pystysuunnassa allekkain kaikilla leveyksillä**, täysleveinä, ei sarakeruudukkoa millään breakpointilla; desktopilla kortin sisällä teksti \| visuaali, mobiilissa pystysuunnassa. Koko kortti on yksi linkki vaiheeseen 2. | OP-30, R-P1.7, DESIGN_SYSTEM §6.2, TP-37 |
| Referenssit | vasta palvelukokonaisuuksien jälkeen: "Referenssit ja työnäytteet" kategorioittain (§3 järjestys REFERENCE_SYSTEM), tyhjät piilotettu | R-P1.3 |
| Footer | yritystiedot, tietosuojaseloste, muu yhteydenotto | R-P1.5 |

Ei: navigaatiovalikkoa, ylimääräisiä sisältöosioita, henkilöbrändisisältöä, yritysesittelyä, blogia, uutiskirjettä, ponnahdusikkunoita. Analytiikan suostumusrivi vain, jos taso 1 otetaan käyttöön ([SEO_ANALYTICS.md](SEO_ANALYTICS.md) §8.5).

## 3. Vaihe 2 – Palveluihin tutustuminen

> **OP-32 (28.12.2026):** §3.1 ja §3.2 eivät ole enää omia sivujaan. Okkuvan ja Hadesin polku on Palvelu → Kokoa → Varaa; kokoamissivu on osoitteessa `/digimarkkinointi` / `/verkkosivut` ja sisältää näiden osioiden tiedot valintojen yhteydessä ("Mitä saat" valinnan jälkeen, "Lisätietoja"-dialogit, Hadesin ylläpito-osiossa TALOS-dialogi). Työnäytteet ja Kunnon boosti -kortti ovat kokoamissivulla valintojen alla koko levyisinä. **OP-33:** myös Kunnon boostin esittely (§3.3) on poistettu omana sivunaan – `/kunnon-boosti` on kokoamissivu, ja §3.3:n sisältö on "Lisätietoja Kunnon boostista" -dialogissa. Ostopolku on kolmivaiheinen: Palvelu · Kokoa · Varaa. Alla oleva teksti säilyy sisällön lähteenä.

Kaikissa kolmessa: etenemispalkki (vaihe 2), "← Kaikki palvelut", yksi ensisijainen toiminto "Kokoa paketti" (näkyy johdannossa ja sivun lopussa; mobiilissa lisäksi kiinteä alapalkki, kun johdannon painike on vieritetty pois näkyvistä).

### 3.1 Okkuva – Digimarkkinointi (`/digimarkkinointi`, teema okkuva)

1. **Johdanto:** Okkuva-logo, H1, 2–3 lauseen johdanto (mitä digimarkkinointi tässä tarkoittaa), Daniel palveluiden toteuttajana (kuva vain, jos G-A2 vahvistettu).
2. **Kaksi palvelua rinnakkain:** UGC-markkinointi ja Kaupallinen yhteistyö – kumpikin: mitä se on · kenelle sopii · hyödyt · mitä saat · hinta (UGC 1/3/5 videota; yhteistyö 250 € aloitusmaksu/video + mahdollinen lisälaskutus) · painike "Valitse UGC-videot" / "Valitse kaupallinen yhteistyö" (→ vaihe 3 `?avaa=…`, **ei esivalintaa**).
3. **Vertailu:** UGC vs. kaupallinen yhteistyö – julkaisukanava (yrityksen omat kanavat vs. Danielin IG/FB/TikTok), esiintyjä (yrityksen edustaja oletuksena / Daniel), hinnoittelu (kiinteä paketti / aloitusmaksu + näyttöpohjainen), oikeudet (mainosoikeudet / rinnakkaisjulkaisu- ja mainosoikeudet).
4. **Näin kaupallisen yhteistyön hinta muodostuu:** tasotaulukko + esimerkkilaskuri ([PRICING_ENGINE.md](PRICING_ENGINE.md) §7) + "Daniel toimittaa 7 päivän tilastot kuvakaappauksina. TikTok ei vaikuta hintaan."
5. **Työnäytteet:** videokortit merkinnöin (REFERENCE_SYSTEM §3).
6. **Näin yhteistyö etenee:** 4 vaihetta (palaveri → suunnittelu → kuvaus → julkaisu/toimitus; Phase 1 `collabSteps` pohjana, sisältö G-C2/G-C3).
7. **Ristiinmyynti:** "Tarvitsetko myös verkkosivut?" → Kunnon boosti.
8. **CTA:** "Kokoa digimarkkinointipaketti".

### 3.2 Hades Design – Verkkosivut (`/verkkosivut`, teema hades)

1. **Johdanto:** Hades-merkki, H1 (myyntiä tukevat verkkosivut), johdanto, kuvakaappaus referenssistä.
2. **Automaattiset päivitykset Facebookista (TALOS) – näkyvä pääetu (OP-31, R-H18–R-H25):** komponentti `TalosExplainer` ([DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) §6.14).
   - **Pääviesti (H2, sanatarkasti):** "Julkaise Facebookissa kuten ennenkin. Verkkosivusi päivittyvät automaattisesti."
   - **Johdanto:** "Automaatio ei pelkästään näytä julkaisujasi tai päivitä uutisosiota. Se tunnistaa julkaisusta olennaiset tiedot ja päivittää ne verkkosivustosi oikeisiin sisältöosioihin – esimerkiksi aukioloaikoihin, tapahtumiin ja hinnastoon." (luonnos)
   - **Kolmivaiheinen havainnollistus** (merkitty "Havainnollistava esimerkki – ei asiakastapaus"): **1** yritys julkaisee Facebookissa uudet aukioloajat ("Palvelemme jatkossa pidempään! Uudet aukioloajat: ma–pe 9–18 ja la 10–16. Sunnuntaisin olemme kiinni.") → **2** älykäs automaatio tunnistaa muuttuneet tiedot (kohde Aukioloajat-osio; ma–pe ja la *muuttunut*, su *ennallaan*) → **3** verkkosivuston aukioloaikaosio päivittyy: **Ennen** ma–pe 10–17 · la 10–14 · su suljettu → **Nyt** ma–pe 9–18 · la 10–16 · su suljettu. Myöhemmin animoitavissa.
   - **Mitä voi päivittyä:** aukioloajat, tapahtumat, palvelut, hinnastot, ajankohtaiset tiedot, kausittaiset sisällöt, yhteystiedot ja muut sovitut osiot; tiedot luetaan myös julkaisujen kuvista. Rajaus: päivittyvät osiot sovitaan sivustoa suunniteltaessa; ulkoasu, sivujen rakenne ja markkinointitekstit pysyvät ennallaan; epäselvä julkaisu ohitetaan ja sivusto pysyy ennallaan.
   - **Hyödyt:** samoja tietoja ei tarvitse päivittää kahteen paikkaan · sisällönhallintajärjestelmää ei tarvitse opetella · verkkosivujen ylläpito helpottuu · asiakkaasi löytävät ajantasaiset tiedot · voit keskittyä omaan liiketoimintaasi.
   - **"Sisältyy valinnaiseen ylläpitopalveluun"** (30 €/kk, verkkokaupan kanssa 70 €/kk + alv).
   - **Ei:** Facebook-syötteen upotuksen vertailua (OP-31), pilotti- tai "tulossa"-merkintöjä, väitteitä asiakasmääristä tai toteutuneista asiakasprojekteista (OP-07), aikalupauksia ("heti", "minuuteissa") eikä "aina"-lupauksia (§3.2.1).
3. **Painopisteet (4):** myyntiä tukeva rakenne ja toimintakehotteet · helppo ylläpito · nopeus, mobiili ja hakukoneet · laajennettavissa (ajanvaraus, verkkokauppa, monikielisyys, analytiikka).
4. **Valitse koko:** yksisivuiset (800 €) vs. monisivuiset (1 000 €, **Suosittu**) – kenelle kumpikin sopii.
5. **Lisäpalvelut:** neljä korttia hintoineen; monikielisyys sisältää käännökset.
6. **Ylläpito:** mitä sisältyy (tekninen ylläpito ja tuki, automaattiset Facebook-päivitykset, tavalliset teksti- ja kuvamuutokset, hosting) / mitä ei (laajemmat uudistukset, verkkokaupan tuotetiedot) · 30 €/kk tai 70 €/kk verkkokaupan kanssa · ilman ylläpitoa hosting sovitaan erikseen · verkkotunnus asiakkaan.
7. **Referenssit:** Pielisen Lumo, Kuljetus Jumppanen (kun oikeudet vahvistettu).
8. **Prosessi:** kartoitus → demoversio → toteutus → testaus → ylläpito (Phase 1 `processSteps`).
9. **Ristiinmyynti:** "Lisää näkyvyyttä videoilla" → Kunnon boosti.
10. **CTA:** "Kokoa verkkosivupaketti".

#### 3.2.1 TALOS-kuvauksen faktapohja (tarkistettu 14.12.2026)

Lähde: TALOSin dokumentaatio `C:\VERKKOSIVUT\Talos` @ `ab00626` (README, `docs/ARCHITECTURE.md` §1, §4, §5, §5a, §5b, `docs/REQUIREMENTS.md` F1–F20, `docs/STARTER_INTEGRATION.md`, `docs/legal/client-addendum.md` 1.1–1.3 ja §4). Repositoriota ei muutettu.

| Sivuston väite | TALOSin dokumentoitu toiminta | Tila |
|---|---|---|
| "Julkaise Facebookissa kuten ennenkin" | asiakas julkaisee Facebook-sivullaan normaalisti; TALOS lukee uudet ja muokatut julkaisut virallisen Graph API:n kautta vain sivuilta, joihin asiakas on antanut pääsyn (F1) | ✓ |
| Päivittää sivuston varsinaisia osioita, ei näytä julkaisuja eikä päivitä vain uutisosiota | päättelee, mitä sivuston osioita julkaisu koskee (myös useita kerralla, F3), poimii faktat ja päivittää sivuston rakenteiset sisältötietueet, jotka sivusto renderöi omilla komponenteillaan (§4, F10) | ✓ |
| Aukioloajat, tapahtumat, palvelut, hinnastot, ajankohtaiset tiedot, kausittaiset sisällöt, yhteystiedot, muut osiot | TALOS hallitsee faktoja: aukioloajat, yhteystiedot, hinnat, palvelut, tapahtumat, kausiohjelmat, tiedotteet, henkilöstö ja referenssit (§1); kaikki nämä toimintotyypit kuuluvat julkaisulaajuuteen R1 (§5a) | ✓ |
| Aukioloaikaesimerkki (vaiheet 1–3) | `singleton`-elinkaari: viimeisin selvä ilmoitus voittaa, tulevaisuuteen päivätyt muutokset ajastetaan; pysyvä aukioloaikamuutos tarkistetaan Facebook-sivun perustietoja vasten, kun ne ovat saatavilla (§4, portit 4 ja 7) – esimerkki on todellisen toiminnon mukainen | ✓ (huom. käyttöönotossa asiakasta ohjeistetaan pitämään sivun perustiedot ajan tasalla – TALOSin operatiivinen asia) |
| "Tiedot luetaan myös julkaisun kuvista" | julisteet, ruokalistat, hinnastot ja aukioloaikakuvat luetaan (F20, §5b, R1) | ✓ |
| "Epäselvä julkaisu ohitetaan – sivusto pysyy ennallaan" | puutteelliset, epäselvät tai ristiriitaiset julkaisut ohitetaan, nykyinen sisältö säilyy (F8, liite 1.2); ei keksittyjä tietoja (F7) | ✓ |
| "Ulkoasu, sivujen rakenne ja markkinointitekstit pysyvät ennallaan" | TALOS ei muuta ulkoasua, markkinointitekstejä, sivurakennetta, navigaatiota eikä koodia (§1, liite 1.3) | ✓ |
| "Osiot sovitaan sivustoa suunniteltaessa" | Hades määrittää sivustokohtaisesti, mitkä osiot ovat TALOSin hallinnoimia (`talos.json`, STARTER_INTEGRATION) | ✓ |
| Ei aikalupauksia, ei "aina" | TALOS ajetaan 30 min välein klo 6–22 ja julkaisee sivuston oman CI/CD:n kautta, mutta palvelu ei takaa jokaisen julkaisun päivittymistä eikä tiettyä aikaa (liite §4) → sivustolla ei luvata aikaa eikä kattavuutta | rajaus |
| Ei luvata: toisiinsa liittyvien julkaisujen yhdistely, palvelun poisto lopettamisilmoituksesta | R2-toimintoja (lasketaan, ei julkaista, §5a) | ei mainita |
| Edellytykset | Starter 2.5 -pohjainen sivusto (G-TA4), Meta App Review (G-TA2) – sisäisiä julkaisukriteerejä (DEPLOYMENT §6 J7), ei sivuston sisältöä | sisäinen |

### 3.3 Kunnon boosti (`/kunnon-boosti`, teema duo + brändipinnat)

1. **Johdanto:** molemmat merkit rinnakkain, H1 "Kunnon boosti", lupaus (verkkosivut + digimarkkinointi yhdessä, −20 %).
2. **Näin se toimii:** 1 valitse verkkosivut · 2 lisää vähintään yksi Okkuvan palvelu · 3 saat −20 % kaikista kertaluonteisista hinnoista.
3. **Esimerkkilaskelma** (merkitty "Esimerkki"): P-B01 – normaalihinta 2 050 €, alennus −410 €, kertaluonteinen 1 640 € + alv; ylläpito 70 €/kk + verkkopankkimaksut 25 €/kk = 95 €/kk + alv (ei alennusta).
4. **Mihin alennus koskee / ei koske** (kaksi listaa, R-BU3/R-BU4).
5. **Kaksi brändipaneelia:** kerma "Okkuva: UGC-videot ja kaupallinen yhteistyö" (linkki /digimarkkinointi) ja obsidiaani "Hades Design: verkkosivut + automaattiset päivitykset" (linkki /verkkosivut).
6. **Kenelle sopii.**
7. **Referenssit:** bundle-referenssejä ei vielä ole → näytetään polkujen omat ryhmät omilla otsikoillaan (ei "bundle-referensseinä").
8. **Palaveri:** "90 minuutin maksuton palaveri, jossa käydään läpi sekä verkkosivut että markkinointi."
9. **CTA:** "Kokoa Kunnon boosti".

## 4. Vaihe 3 – Palvelukonfiguraattori

### 4.1 Yhteinen anatomia

- Etenemispalkki (vaihe 3) · "← {Palvelusivu}" · H1 "Kokoa {polku}" + ohjerivi ("Valitse palvelut – hinta päivittyy heti. Kaikki hinnat + alv.").
- Osiot numeroituina otsikoina (H2), jokaisessa lyhyt ohje ja valintakortit.
- Hintayhteenveto: desktop sivupaneeli, mobiili alapalkki + bottom sheet (DESIGN_SYSTEM §6.5).
- Referenssipaneeli valintojen mukaan (piilossa, jos ei osumia).
- Ristiinmyyntikortti (Okkuva- ja Hades-polut).
- Lopussa "← Takaisin" ja "Jatka yhteenvetoon" (ensisijainen). "Tyhjennä valinnat" pienenä tekstipainikkeena (kumottavissa).

### 4.2 Okkuva-konfiguraattori

| Osio | Ohjain | Säännöt |
|---|---|---|
| 1 UGC-markkinointi | radioryhmä: Ei videoita · 1 video 200 € · 3 videota 550 € ("183,33 €/video · säästät 50 €") · 5 videota 800 € ("160 €/video · säästät 200 €"); selite "Muu määrä? Kerro palaverissa." · "Oletuksena yrityksesi edustaja esiintyy videoilla." | – |
| 1a Lisäpalvelut (näkyy, kun videoita > 0) | määrävalitsimet: Daniel esiintyy (+50 €/video), Mainosoikeudet 6 kk (+100 €/video), max = videomäärä | N-01 ilmoitus |
| 2 Kaupallinen yhteistyö | kaksi valintakorttia (checkbox): Yrityshaastattelu, Kohde-esittely – "Aloitusmaksu 250 €/video"; valittuna sisäkkäinen valinta "Rinnakkaisjulkaisu- ja mainosoikeudet 6 kk +100 €"; selite "Video julkaistaan Danielin Instagram-, Facebook- ja TikTok-tileillä. Useampi video samaa tyyppiä? Kerro palaverissa." | N-03 |
| 2a Näin lisälaskutus muodostuu (avattava) | tasotaulukko + esimerkkilaskuri | ei vaikuta valintoihin |

Validointi "Jatka": vähintään yksi Okkuvan palvelu (V-11). Palaveri 30 min.

### 4.3 Hades-konfiguraattori

| Osio | Ohjain | Säännöt |
|---|---|---|
| 1 Verkkosivujen tyyppi (pakollinen) | radio: Yksisivuiset 800 € · Monisivuiset 1 000 € **Suosittu** (ei esivalintaa) | V-10 |
| 2 Lisäpalvelut | checkbox-kortit: Ajanvarauskalenteri ja hallintapaneeli +400 € · Verkkokauppa ja hallintapaneeli +500 € · Analytiikka +100 € · Monikielisyys (määrävalitsin 0–10 lisäkieltä, +100 €/kieli, "sisältää käännökset") | – |
| 2a Verkkokaupan maksutavat (**näkyy vain verkkokaupan kanssa**, ilmestyy animoiden, ilmoitus "Valitse verkkokaupan maksutavat") | checkbox: Korttimaksujen integraatio 0 €/kk (oletuksena valittu) · Suomalaiset verkkopankkimaksut +25 €/kk; selite "Maksupalveluntarjoajan tapahtumakohtaiset kulut ilmoitetaan erikseen." | TP-28 |
| 3 Ylläpito (valinnainen, suositeltu) | yksi valintakortti: "Ylläpito ja automaattiset Facebook-päivitykset – 30 €/kk" (verkkokaupan kanssa "70 €/kk – sisältää verkkokaupan"), sisältö-/ei sisällä -listat | N-05 ilmoitus |
| 3a Ilman ylläpitoa | aina näkyvä selite: "Ilman ylläpitoa hosting sovitaan erikseen, eikä se sisälly laskettuun hintaan. Verkkotunnuksen maksat itse." | R-H15/R-H16 |

Validointi "Jatka": tyyppi valittu. Palaveri 60 min.

### 4.4 Kunnon boosti -konfiguraattori

Ylhäällä **bundle-ehtorivi** (DESIGN_SYSTEM §6.7). Osiot: 1 Verkkosivut (obsidiaanipaneeli: tyyppi + "Poista verkkosivupalvelut") · 2 Lisäpalvelut · 3 Digimarkkinointi (kermapaneeli: UGC + kaupallinen yhteistyö) · 4 Kuukausipalvelut (ylläpito, maksutavat). Yhteenvedossa normaalihinta, alennus ja lopullinen hinta (DESIGN_SYSTEM §6.6). Palaveri 90 min.

Järjestysperuste: pakollinen yksivalinta (verkkosivujen tyyppi) ensin, koska se on yksinkertaisin päätös ja avaa bundle-ehdon puolet; kuukausipalvelut viimeisenä kaikissa poluissa (johdonmukaisuus).

### 4.5 Vuorovaikutussäännöt

1. **Ei esivalittuja maksullisia palveluita.** Ainoa oletusvalinta on 0 €/kk korttimaksu verkkokaupan kanssa (OP-14).
2. **Jokainen automaattinen muutos kerrotaan** (rajaus, ylläpidon taso, palautetut lepäävät valinnat) näkyvällä ilmoituksella valinnan vieressä ja `aria-live`-alueella.
3. **Ehdolliset valinnat piilotetaan, eivät estetä:** maksutavat ja sisäkkäiset oikeudet näkyvät vain, kun niiden edellytys on valittu.
4. **Hinta päivittyy välittömästi** (synkroninen laskenta), ei "laske hinta" -painiketta.
5. **Jatka-painike on aina käytettävissä;** puuttuvat valinnat näytetään virheyhteenvetona painettaessa (ei harmaata, selittämätöntä painiketta).
6. **Polunvaihto vain painikkeesta**, ei koskaan automaattisesti (OP-17).

## 5. Ristiinmyynti ja bundleen siirtyminen

```mermaid
sequenceDiagram
  actor A as Asiakas
  participant O as Okkuva-konfiguraattori
  participant B as Kunnon boosti -konfiguraattori
  A->>O: valitsee 3 UGC-videota (550 €)
  O-->>A: ristiinmyyntikortti "Tarvitsetko myös verkkosivut? −20 % kaikesta"
  A->>O: "Siirry Kunnon boostiin"
  O->>B: navigate(push) + aktivoituneet/lepäävät valinnat
  B-->>A: ilmoitus "Valintasi säilyivät: 3 UGC-videota. Valitse vielä verkkosivut, niin saat 20 % alennuksen."
  B-->>A: fokus verkkosivuosion otsikkoon, ehtorivi "○ Verkkosivut puuttuu"
  A->>B: valitsee monisivuiset
  B-->>A: ehtorivi "✓ … −20 % voimassa", hinta 1 550 → 1 240 € (normaali 1 550, −310)
```

- **Lepäävät valinnat** (TP-09): jos asiakas on aiemmin valinnut toisen polun palveluita, ristiinmyyntikortti näyttää ne ja lasketun säästön ("Sinulla on valittuna myös 3 UGC-videota – Kunnon boostina säästäisit 450 €"). Ne eivät vaikuta nykyisen polun hintaan.
- **Takaisin-painike** bundlen jälkeen palauttaa edellisen polun konfiguraattoriin; valinnat ovat samat (projektio).

## 6. Bundle-ehtojen rikkoutuminen (OP-17)

| Askel | Mitä tapahtuu |
|---|---|
| 1 | Asiakas poistaa viimeisen Okkuvan palvelun (tai käyttää "Poista verkkosivupalvelut") |
| 2 | Hinta lasketaan heti ilman alennusta; alennusrivi: "Kunnon boosti −20 % – ei voimassa" |
| 3 | Ehtorivi muuttuu varoitukseksi: "Valinnoissasi ei ole enää Okkuvan palvelua, joten Kunnon boosti -alennus ei ole voimassa." + [Lisää Okkuvan palvelu] [Jatka pelkillä verkkosivuilla] (+ ryhmäpoistossa [Kumoa]) |
| 4 | Asiakas pysyy samalla sivulla; mitään ei siirretä automaattisesti |
| 5a | "Lisää Okkuvan palvelu" → vieritys ja fokus Okkuva-osioon |
| 5b | "Jatka pelkillä verkkosivuilla" → `/verkkosivut/valitse`, verkkosivuvalinnat säilyvät, ilmoitus |
| 6 | "Jatka yhteenvetoon" virheellisellä bundlella → virheyhteenveto, ei siirtymää; vaihe 4 ja backend hylkäävät myös |

## 7. Vaihe 4 – Yhteenveto ja palaveripyyntö

Rakenne (desktop: vasen 7 saraketta, oikealla tarttuva kooste; mobiili: allekkain):

1. **Palveluvalintasi** – täysi erittely ([PRICING_ENGINE.md](PRICING_ENGINE.md) §8): rivit ja hinnat, normaalihinta, alennus euroina, kertaluonteinen yhteensä, kuukausimaksut, mahdollinen näyttöpohjainen lisälaskutus erikseen, huomautukset; "Muokkaa valintoja" (→ vaihe 3, kaikki säilyy).
2. **Palaverin ajankohta** – kalenteri, aloitusajat, kesto, aikavyöhykeselite ([BOOKING_REQUEST.md](BOOKING_REQUEST.md) §4).
3. **Yhteystietosi** – 4 pakollista + 2 valinnaista kenttää.
4. **Vakuutukset** – maksuton · ei sido ostamaan · aika vahvistetaan erikseen Teams-kutsulla · vahvistus sähköpostiin; tietosuojaviite.
5. **"Varaa maksuton palaveri"**.
6. Oikea kooste (desktop): polku, kertaluonteinen ja kuukausihinta, valittu aika ja kesto, "Muokkaa valintoja".

Lähetyksen kulku ja virhetilat: [EMAIL_BACKEND.md](EMAIL_BACKEND.md) §4.2 ja §6. Yhteystiedot, aika ja valinnat säilyvät kaikissa virhetilanteissa.

## 8. Onnistumisnäkymä (`/kiitos`)

- Iso valintamerkki, H1 "Kiitos! Palaveripyyntösi on vastaanotettu."
- Laatikko **"Pyytämäsi aika – ei vielä vahvistettu"**: ke 16.12.2026 klo 10.00–11.30 (Suomen aikaa) · 90 min · Microsoft Teams.
- "Mitä seuraavaksi": 1) Lähetimme vahvistuksen pyynnön vastaanottamisesta sähköpostiisi. 2) Daniel tarkistaa ajan ja lähettää Teams-kutsun sähköpostitse. 3) Jos aika ei sovi, Daniel ehdottaa uutta aikaa.
- Pyyntötunniste.
- Vahvistuksen epäonnistuessa: huomautus "Vahvistusviestin lähetys epäonnistui – pyyntösi on silti vastaanotettu." (kohta 1 korvataan).
- "Palaa etusivulle" (ensisijainen). Ei ristiinmyyntiä eikä uusia valintoja tässä näkymässä.
- Etenemispalkissa kaikki neljä vaihetta valmiina.

## 9. Muu yhteydenotto (`/yhteydenotto`)

Footerin linkistä. Aihe (Räätälöity videotuotanto · Videosarjan sponsorointi · Muu asia), nimi, yritys (valinnainen), sähköposti, puhelin (valinnainen), viesti. "Lähetä viesti". Onnistuminen samalla sivulla: "Kiitos – vastaanotimme viestisi. Daniel vastaa sinulle sähköpostitse." Ei etenemispalkkia (ei osa ostopolkua).

## 10. Virheelliset valinnat ja tyhjät tilat

| Tilanne | Käsittely |
|---|---|
| Vaihe 3, ei valintoja | paneeli: "Et ole vielä valinnut palveluita…"; ei referenssejä; Jatka → virheyhteenveto |
| Hades, lisäpalvelu ilman tyyppiä | rivi näkyy hinnassa; Jatka → "Valitse verkkosivujen tyyppi" + linkki osioon |
| Verkkokauppa ilman maksutapaa | neutraali huomautus "Maksutavat voi tarkentaa palaverissa" (TP-28) |
| UGC-määrän lasku alle lisäpalveluiden | rajaus + ilmoitus (N-01) |
| Bundle ilman toista yritystä | §6 |
| Jaetussa linkissä virheellinen arvo | arvo ohitetaan + ilmoitus "Osa linkin valinnoista ei ollut voimassa" |
| Hinnasto vaihtunut tallennuksen jälkeen | "Hinnasto on päivittynyt – tarkista valintasi" |
| Vaihe 4 ilman kelvollisia valintoja | ohjaus vaiheeseen 3 + virheyhteenveto |
| Referenssit tyhjät | osio piilotetaan kokonaan |
| Kalenterin valittu aika vanhentunut | aika poistetaan + ilmoitus |
| JavaScript pois | palvelusivut toimivat (prerender); konfiguraattorissa `<noscript>`-ohje ja yhteystiedot |

## 11. Navigointi ilman header-valikkoa

- **Etenemispalkki** (vaiheet 2–4) on ainoa ostopolun navigaatio: valmiit vaiheet ovat linkkejä.
- **Takaisin-linkit** sivun yläosassa ("← Kaikki palvelut", "← Digimarkkinointi") ja konfiguraattorin lopussa.
- **Selaimen takaisin/eteenpäin ja päivitys:** [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) §6.3.
- **Logo/yhteismerkki** yläreunassa on linkki etusivulle vaiheissa 2–4 (vakiintunut odotus), ei etusivulla.

## 12. Näppäimistö, kosketus ja ruudunlukijat

| Näkymä | Näppäimistö | Kosketus | Ruudunlukija |
|---|---|---|---|
| Kaikki | Ohita sisältöön -linkki (S18), looginen sarkainjärjestys, näkyvä fokus | kohteet ≥ 44 px | maamerkit (`header`, `main`, `footer`, `nav` etenemispalkille), sivunvaihdon ilmoitus |
| Etusivu | kortit Tab-järjestyksessä 1 → 2 → 3 | koko kortti kosketusalue | kortin nimi = otsikko + kuvaus + hinta |
| Konfiguraattori | radiot nuolilla, checkboxit välilyönnillä, määrävalitsin ↑/↓ ja −/+ | kortit, ei hover-riippuvuutta | ryhmät `fieldset`/`legend`, hinta- ja ilmoitusmuutokset `aria-live`, valittu tila natiivisti |
| Alapalkki / bottom sheet | "Erittely" avaa dialogin, Esc sulkee, fokus palaa | pyyhkäisy alas sulkee + sulje-painike | dialogin nimi "Hintaerittely" |
| Kalenteri | APG-ruudukko (nuolet, Home/End, PgUp/PgDn) | 44 px solut | päivän koko nimi ja syy, jos ei valittavissa |
| Lomake | virheyhteenveto saa fokuksen | `autocomplete`, oikeat näppäimistötyypit (`email`, `tel`, `url`) | `aria-invalid`, `aria-describedby` |
| Videot | Enter/välilyönti avaa, Esc sulkee | napautus avaa | tekstitykset, tekstivastine |

## 13. Eettiset periaatteet (tarkistuslista)

- [ ] Ei esivalittuja maksullisia valintoja; "Suosittu" ≠ valittu.
- [ ] Ei keinotekoista kiirettä, ajastimia, "vain X jäljellä" -tekstejä.
- [ ] Kaikki hintakomponentit näkyvissä ennen yhteystietojen pyytämistä; ei piilokuluja (hosting, verkkotunnus ja maksupalvelun kulut kerrotaan erikseen).
- [ ] Ehdollinen lisälaskutus kerrotaan selvästi eikä sitä esitetä toteutuneena.
- [ ] Polunvaihto ja palveluiden poisto vain asiakkaan toimesta; kumoaminen mahdollista.
- [ ] Palaveri esitetään sitoumuksettomana; pyydetty aika ei ole vahvistettu varaus.
- [ ] Asiakas voi palata muokkaamaan kaikkea menettämättä syöttämäänsä.

## 14. Onnistuneet päästä päähän -skenaariot (tiivistelmä; testit [TESTING.md](TESTING.md) §5)

1. **Okkuva:** etusivu → Digimarkkinointi → "Valitse UGC-videot" → 3 videota, Daniel 2, mainosoikeudet 1 (750 €) → Jatka → ti klo 9.00 (30 min) → yhteystiedot → Varaa → kiitos.
2. **Hades:** etusivu → Verkkosivut → Kokoa → monisivuiset + verkkokauppa + 2 kieltä, verkkopankki, ylläpito (1 700 € + 95 €/kk) → Jatka → aika (60 min) → Varaa → kiitos.
3. **Kunnon boosti:** etusivu → Kunnon boosti → Kokoa → monisivuiset + verkkokauppa + 3 UGC + ylläpito + verkkopankki (2 050 − 410 = 1 640 € + 95 €/kk) → Jatka → klo 18.00 (päättyy 19.30) → Varaa → kiitos.
