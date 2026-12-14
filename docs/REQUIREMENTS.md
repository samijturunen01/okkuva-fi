# Vaatimukset – Okkuva × Hades Design

> **Versio 2.1** · Phase 2:n korjaukset 14.12.2026 omistajan palautteesta (OP-30 etusivun palvelukorttien sijoittelu, OP-31 TALOS-esittely). Versio 2: päivitetty Phase 2:ssa 14.12.2026 omistajien hyväksymillä päätöksillä (Phase 2 -toimeksianto §3–§4, §7, §12). Versio 1: Phase 1, 14.12.2026.
> **Tämä tiedosto on liiketoiminnallisten vaatimusten, hintojen ja sääntöjen ensisijainen lähde.** Vanhat hinnastot (hadesdesign.fi:n Hermes/Apollo/Zeus, okkuva.fi:n poistettu hinnasto) eivät ole voimassa.
> Suunnittelupäätökset ja niiden perustelut: [DECISIONS.md](DECISIONS.md) (omistajan päätökset `OP-xx`, tekniset päätökset `TP-xx`). Hinnoittelun laskentasäännöt testitapauksineen: [PRICING_ENGINE.md](PRICING_ENGINE.md).
> Merkinnät: **[Päivitetty Phase 2, OP-xx]** = vaatimus muuttui tai täsmentyi omistajan päätöksellä. **[AVOIN G-xx]** = edelleen avoin kohta, ks. [GAP_ANALYSIS.md](GAP_ANALYSIS.md).

## 1. Yleiset vaatimukset

| ID | Vaatimus |
|---|---|
| R-G1 | Uusi yhteinen verkkosivusto julkaistaan domainissa **okkuva.fi**. Rakennetaan alusta omana projektinaan; vanhojen sivustojen lähdekoodia ei yhdistetä eikä Starteria käytetä sivupohjana. |
| R-G2 | Sivusto on ohjattu palvelukonfiguraattori (Guided Selling Platform), joka toimii digitaalisena myyjänä. Periaate: **Conversion First. Premium Design Always.** Ei tavallinen yrityssivusto. |
| R-G3 | Kieli: suomi. **[Päivitetty Phase 2, OP-06]** |
| R-G4 | Ulkoasu moderni, erottuva ja premium-tasoinen. Käyttöliittymä on niin intuitiivinen, ettei asiakas tarvitse käyttöohjeita. |
| R-G5 | Ei tekoälyllä generoituja kuvia. Käytetään todellisia materiaaleja tai selvästi merkittyjä paikkamerkkejä. |
| R-G6 | Verkkosivustolla ei makseta eikä tehdä sitovaa tilausta. |
| R-G7 | Palvelut suunnataan **yritysasiakkaille**. Kaikki hinnat esitetään **ilman arvonlisäveroa**, esim. "800 € + alv". Verollisia ja verottomia hintoja ei sekoiteta. **[Päivitetty Phase 2, OP-23 / G-P12]** |
| R-G8 | **hadesdesign.fi säilyy erillisenä sivustona.** Sitä ei uudelleenohjata okkuva.fi:hin eikä sitä muuteta tässä projektissa. hadesdesign.fi:n hinnaston yhdenmukaistaminen on erillinen myöhempi tehtävä. **[Uusi Phase 2, OP-01, OP-02]** |
| R-G9 | TALOSin nykyiset tietosuojaselosteen ja tietojen poisto-ohjeiden osoitteet (hadesdesign.fi) säilytetään. **[Uusi Phase 2, OP-03]** |
| R-G10 | Danielin nykyinen henkilöbrändisivusto (okkuva.fi) poistuu kokonaan. Danielille ei rakenneta henkilöbrändisivua, blogia eikä portfoliota. Daniel voi näkyä **Okkuvan palveluiden toteuttajana, kaupallisten yhteistöiden julkaisijana ja UGC-videoiden esiintyjänä**. **[Uusi Phase 2, OP-04]** |
| R-G11 | Vanhojen okkuva.fi-osoitteiden hakukonekäsittely suunnitellaan sisältökohtaisesti ([SEO_ANALYTICS.md](SEO_ANALYTICS.md) §4). **[Uusi Phase 2, OP-05]** |
| R-G12 | **Kaikki tässä tiedostossa määritellyt palvelut esitetään osana normaalia palveluvalikoimaa ja ovat valittavissa konfiguraattorissa.** Ei "Coming soon"- tai pilottimerkintöjä, ei palveluiden piilottamista eikä valinnan estämistä tuotantovalmiuden perusteella. Toimitusvalmiuden riippuvuudet dokumentoidaan sisäisesti ja huomioidaan julkaisun hyväksymiskriteereissä ([DEPLOYMENT.md](DEPLOYMENT.md) §6). **Toteutettuja asiakasprojekteja ei keksitä, eikä keskeneräistä teknistä ominaisuutta väitetä todennetusti tuotannossa olevaksi.** **[Uusi Phase 2, OP-07]** |
| R-G13 | Ei manipuloivia myyntikeinoja eikä tekaistua kiirettä. Maksullisia lisäpalveluita ei valita asiakkaan puolesta huomaamattomasti; suositeltu vaihtoehto saa erottua visuaalisesti, mutta asiakkaan on ymmärrettävä, mitä hän on valinnut ja mistä hinta muodostuu. **[Uusi Phase 2]** |

## 2. Brändi-identiteetti

| ID | Vaatimus |
|---|---|
| R-B1 | Etusivulla yhdistetään Okkuvan ja Hades Designin brändi-identiteetit. |
| R-B2 | Okkuvan ostopolussa visuaalinen ilme muuttuu hienovaraisesti Okkuvan brändin mukaiseksi. |
| R-B3 | Hades Designin ostopolussa ilme muuttuu hienovaraisesti Hades Designin brändin mukaiseksi. |
| R-B4 | Kunnon boosti -polussa molemmat brändit näkyvät ja niiden identiteetit yhdistetään. |
| R-B5 | Yhtenäinen Design System, jossa kolme teemaa: yhteinen (Okkuva × Hades Design), Okkuva ja Hades Design. Brändejä ei pakoteta samanlaisiksi; yhdistävät elementit ovat lämmin oranssi aksentti ja liikekieli. **[Uusi Phase 2]** – toteutus: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) |
| R-B6 | Saavutettavuustavoite **WCAG 2.2 AA**; Phase 1:n kontrastiongelmat korjataan; `prefers-reduced-motion` huomioidaan. **[Täsmennetty Phase 2]** |

## 3. Nelivaiheinen ostopolku

### Vaihe 1 – Etusivu

| ID | Vaatimus |
|---|---|
| R-P1.1 | Pääsisältö: kolme suurta visuaalista palvelukokonaisuutta **pystysuunnassa allekkain tässä järjestyksessä**: 1) Okkuva – Digimarkkinointi, 2) Hades Design – Verkkosivut, 3) Okkuva × Hades Design – Kunnon boosti bundle. **[Päivitetty Phase 2 -korjaus, OP-30]** |
| R-P1.2 | Kunnon boosti bundle -kortin **sisällä** Okkuva ja Hades Design esitetään rinnakkain. **[Täsmennetty Phase 2 -korjaus, OP-30]** |
| R-P1.3 | Vasta kolmen palvelukokonaisuuden jälkeen referenssit ja työnäytteet palvelukategorioittain; tyhjät kategoriat piilotetaan. |
| R-P1.4 | Ei perinteistä header-navigaatiota, ylimääräisiä hero-osioita, erillisiä yritysesittelyosioita eikä Danielin henkilöbrändisisältöä. |
| R-P1.5 | Minimalistinen footer sallitaan (yritystiedot, tietosuojaseloste, muun yhteydenoton reitti R-O14). |
| R-P1.6 | Etusivu suunnitellaan desktopille ja mobiilille. |
| R-P1.7 | **Palvelukorttien sijoittelu:** kortit ovat allekkain **kaikilla näyttöleveyksillä**, myös suurilla desktop-näytöillä; pääpalvelukorteille **ei käytetä kolmen sarakkeen ruudukkoa millään breakpointilla**. Jokainen kortti käyttää sisältöalueen koko leveyden. Desktopilla kortin sisäinen sisältö voi jakautua vaakasuunnassa tekstiin ja visuaaliseen materiaaliin; mobiilissa sisältö on pystysuunnassa. Koko kortti toimii yhtenä suurena interaktiivisena painikkeena. Okkuvan kortissa säilyy Okkuvan vaalea ilme, Hades Designin kortissa Hades Designin tumma ilme; "Valo ja ahjo" -konsepti säilyy. Jokaisella kokonaisuudella on riittävästi visuaalista tilaa ja vahva oma identiteetti. Etusivulle ei lisätä ylimääräisiä sisältöosioita eikä perinteistä navigaatiota. **[Uusi Phase 2 -korjaus, OP-30]** |

### Vaihe 2 – Palveluihin tutustuminen

| ID | Vaatimus |
|---|---|
| R-P2.1 | Omat näkymät Okkuvan palveluille, Hades Designin palveluille ja Kunnon boosti bundlelle. |
| R-P2.2 | Kerrotaan: mitä palvelu tarkoittaa, kenelle se sopii, mitä hyötyä siitä on, mitä asiakas saa sekä relevantit työnäytteet ja referenssit. |
| R-P2.3 | Okkuvan palvelut: UGC-markkinointi ja kaupallinen yhteistyö. |
| R-P2.4 | Hades Designin palveluissa korostetaan: myyntiä tukevia verkkosivuja, helppoa ylläpitoa, automaattisia Facebook-päivityksiä ja mahdollisuutta laajentaa sivustoa lisäpalveluilla. |
| R-P2.5 | Asiakas ohjataan sopivien palveluiden valintaan (vaiheeseen 3). |

### Vaihe 3 – Palvelukonfiguraattori

| ID | Vaatimus |
|---|---|
| R-P3.1 | Kaikki palvelut esitetään interaktiivisina, valittavina kortteina tai painikkeina – ei pelkkänä tekstihinnastona. |
| R-P3.2 | Yksittäiset valinnat, monivalinnat, toisensa poissulkevat vaihtoehdot, palvelukohtaiset määrät, lisäpalvelut ja ehdollisesti näkyvät vaihtoehdot. |
| R-P3.3 | Reaaliaikaisesti päivittyvä, jatkuvasti näkyvä hintayhteenveto (desktop: sivupaneeli; mobiili: kompakti alareunan yhteenveto, joka ei peitä olennaista sisältöä). |
| R-P3.4 | Palvelukohtaiset referenssit asiakkaan valintojen mukaan. |
| R-P3.5 | Kertaluonteisten ja kuukausittaisten maksujen erittely; bundle-alennus; kaupallisen yhteistyön mahdollisen myöhemmän lisälaskutuksen erittely. |
| R-P3.6 | Ristiinmyynti ja siirtyminen Kunnon boostiin menettämättä valintoja. |

### Vaihe 4 – Yhteenveto ja palaveripyyntö

| ID | Vaatimus |
|---|---|
| R-P4.1 | Yhteenveto: valitut palvelut, palvelukohtaiset hinnat, kertaluonteinen kokonaishinta, bundle-alennus euroina, kuukausittaiset maksut ja mahdollinen näyttöpohjainen lisälaskutus erikseen. |
| R-P4.2 | Asiakkaan yhteystiedot (§8), kalenteri, kellonajan valinta ja palaverin kesto. |
| R-P4.3 | Asiakas voi palata muokkaamaan valintojaan menettämättä niitä. |
| R-P4.4 | Toimintakehote: **"Varaa maksuton palaveri"**. Kerrotaan selvästi, että palaveri ei sido palveluiden ostamiseen ja aika vahvistetaan erikseen Teams-kutsulla. **[Päivitetty Phase 2]** |
| R-P4.5 | Erillinen onnistumisnäkymä: kiitos, asiakkaan **pyytämä** aika (ei vahvistettuna varauksena), tieto vahvistussähköpostista, tieto että Daniel lähettää Teams-kutsun manuaalisesti, paluu etusivulle. **[Uusi Phase 2]** |

## 4. Okkuvan palvelut ja hinnoittelu

Asiakas voi valita **sekä** UGC-markkinoinnin **että** kaupallisen yhteistyön.

### 4.1 Kaupallinen yhteistyö **[Päivitetty Phase 2, OP-12 / G-P1, OP-24 / G-P13]**

| ID | Vaatimus |
|---|---|
| R-O1 | Videotyypit: **Yrityshaastattelu** ja **Kohde-esittely**. Asiakas voi valita **toisen tai molemmat**. Konfiguraattorissa kumpaakin tyyppiä voi valita **yhden videon**; saman tyypin useampaa videota ei hinnoitella ilman erillistä päätöstä (asiakas voi kertoa tarpeesta palaverissa). |
| R-O2 | Video julkaistaan **Danielin Instagram-, Facebook- ja TikTok-tileillä**. |
| R-O3 | Hinnoittelu on **videokohtaista**. Jokaiselle videolle: **aloitusmaksu 250 €** sekä myöhempi näyttöpohjainen lisälaskutus (taulukko alla). |
| R-O4 | Näyttöpohjaiseen laskutukseen lasketaan vain **Instagramin ja Facebookin yhteenlasketut orgaaniset näyttökerrat ensimmäisen seitsemän (7) päivän aikana**, videokohtaisesti. **TikTokin näyttökerrat eivät vaikuta hintaan.** Mittarina näyttökerrat, ei tavoitettujen henkilöiden määrä. |
| R-O5 | Lisäpalvelu: **Rinnakkaisjulkaisu- ja mainosoikeudet kuudeksi (6) kuukaudeksi: +100 €/video**, valittavissa videokohtaisesti. |
| R-O6 | Aloitusmaksu ja seitsemän päivän näyttöpohjainen lisälaskutus esitetään **selkeästi**; lisälaskutus erotetaan kertaluonteisesta hankintahinnasta eikä sitä esitetä toteutuneena. |
| R-O7 | Daniel toimittaa asiakkaalle seitsemän päivän Instagram- ja Facebook-tilastot **kuvakaappauksina**. |

| Näyttökerrat / video (IG + FB, orgaaniset, 7 pv) | Myöhempi lisälaskutus / video |
|---|---:|
| Alle 20 000 | 0 € |
| 20 000–49 999 | 100 € |
| 50 000–69 999 | 200 € |
| Vähintään 70 000 | 300 € |

Johdettu esitys: videon kokonaishinta on siis 250–550 € + mahdolliset oikeudet; konfiguraattorin kertaluonteinen hinta sisältää vain aloitusmaksut ja valitut oikeudet, lisälaskutus (0–300 €/video) näytetään erikseen ehdollisena enimmäiskuluna.

### 4.2 UGC-markkinointi **[Päivitetty Phase 2, OP-13 / G-P2]**

| ID | Vaatimus |
|---|---|
| R-O8 | Valittavat määrät: **1 video 200 €**, **3 videota 550 €**, **5 videota 800 €**. Muut määrät sovitaan palaverissa (ei hinnoitella konfiguraattorissa). |
| R-O9 | **Yrityksen edustaja esiintyy videolla oletusarvoisesti.** |
| R-O10 | Lisäpalvelu: **Daniel esiintyy videolla +50 €/video**. |
| R-O11 | Lisäpalvelu: **Mainosoikeudet kuudeksi kuukaudeksi +100 €/video**. |
| R-O12 | Asiakas valitsee erikseen, **kuinka monelle videolle** hän haluaa mainosoikeudet ja **kuinka monessa videossa** Daniel esiintyy. **Lisäpalveluiden määrät eivät voi ylittää valittua videomäärää.** |
| R-O13 | Videokohtaista hintaa ja suurempien pakettien tuomaa säästöä korostetaan. Johdetut luvut: 200 € / 183,33 € / 160 € per video; säästö verrattuna yksittäisvideoihin: 3 videota 50 €, 5 videota 200 €. |

### 4.3 Muut Okkuvan palvelut **[Uusi Phase 2, OP-21 / G-P10]**

| ID | Vaatimus |
|---|---|
| R-O14 | **Räätälöity videotuotanto** ja **videosarjan sponsorointi** eivät kuulu konfiguraattoriin. Niistä voi kysyä **muun yhteydenoton** kautta (footer tai muu ostopolkua häiritsemätön sijainti). |

## 5. Hades Designin palvelut ja hinnoittelu

Hermes-, Apollo- ja Zeus-pakettinimistä luovutaan.

| ID | Vaatimus |
|---|---|
| R-H1 | Asiakkaan on valittava **joko** yksisivuiset **tai** monisivuiset verkkosivut (toisensa poissulkevat). |
| R-H2 | Monisivuisten verkkosivujen merkintä on **"Suosittu"** (omistajan päätös). Merkinnän todennettavuus tarkistetaan ennen julkaisua. **[Päivitetty Phase 2, OP-08 / G-B3]** |
| R-H3 | Lisäpalveluita voi valita useita. |
| R-H4 | **Monikielisyys +100 € lisäkieltä kohden; hinta sisältää käännökset**, asiakkaan ei tarvitse toimittaa valmiita käännöksiä. **[Päivitetty Phase 2, OP-25 / G-D3]** |

| Palvelu | Hinta (+ alv) |
|---|---:|
| Yksisivuiset verkkosivut | 800 € |
| Monisivuiset verkkosivut (Suosittu) | 1 000 € |
| Ajanvarauskalenteri ja hallintapaneeli | +400 € |
| Verkkokauppa ja hallintapaneeli | +500 € |
| Monikielisyys (sis. käännökset) | +100 €/lisäkieli |
| Analytiikka | +100 € |

### 5.1 Verkkokaupan maksutavat **[Päivitetty Phase 2, OP-14 / G-P3]**

| ID | Vaatimus |
|---|---|
| R-H5 | **Maksutapojen valinnat näkyvät vain, jos verkkokauppa on valittu.** |
| R-H6 | **Korttimaksujen integraatio oletuksena: 0 €/kk.** |
| R-H7 | **Suomalaiset verkkopankkimaksut valinnaisena: +25 €/kk.** |
| R-H8 | **Molemmat maksutavat voidaan valita yhdessä.** |
| R-H9 | Mahdolliset maksutapahtumakohtaiset palveluntarjoajan kulut ilmoitetaan erikseen. Maksupalveluntarjoajaa ei ole lukittu. |

### 5.2 Valinnainen ylläpitopalvelu **[Päivitetty Phase 2, OP-15 / G-P4, OP-16 / G-P5, OP-20 / G-P9]**

| Ylläpitopalvelu | Hinta (+ alv) |
|---|---:|
| Verkkosivut | 30 €/kk |
| Verkkosivut ja verkkokauppa | 70 €/kk |

| ID | Vaatimus |
|---|---|
| R-H10 | Ylläpito on **aina valinnainen** (saa näkyä suositeltuna, ei esivalittuna). |
| R-H11 | **Verkkokauppa-asiakas ei voi valita 30 €/kk ylläpitoa.** Jos ylläpito on valittu, verkkokaupan valinta muuttaa ylläpidon hinnan **automaattisesti 70 €/kk:een** (muutos kerrotaan asiakkaalle). |
| R-H12 | Verkkopankkimaksujen 25 €/kk on **erillinen** ylläpitopalvelusta. |
| R-H13 | Ylläpito sisältää: teknisen ylläpidon, teknisen tuen, automaattiset Facebook-julkaisuihin perustuvat sisältöpäivitykset (TALOS), **tavalliset verkkosivujen teksti- ja kuvamuutokset** sekä **verkkosivujen hostingin**. |
| R-H14 | Ylläpito ei sisällä: **laajempia sivuston uudistuksia** (hinnoitellaan erikseen) eikä **verkkokaupan tuotteiden, hintojen, varastosaldojen tai muiden tuotetietojen päivittämistä**. Asiakas hallinnoi verkkokauppaa omasta hallintapaneelistaan; teknisissä ongelmissa ylläpitoasiakas saa apua Hades Designilta. |
| R-H15 | **Jos ylläpitoa ei valita, asiakas maksaa hostingin erikseen.** Hostingin hintaa ilman ylläpitoa ei ole määritelty: sivustolla kerrotaan, että hosting **sovitaan erikseen eikä sisälly konfiguraattorin laskemaan hintaan**. Hostingille ei keksitä hintaa. |
| R-H16 | **Asiakas maksaa oman verkkotunnuksensa.** |
| R-H17 | Vanhoilta sivuilta ei siirretä vahvistamattomia SLA- tai varmuuskopiointilupauksia (esim. 99,9 %, varmuuskopiot 30 pv). |

### 5.3 TALOS – Automaattiset Facebook-päivitykset

| ID | Vaatimus |
|---|---|
| R-H18 | TALOS on yksi Hades Designin tärkeimmistä kilpailueduista; sen asiakashyöty esitetään **näkyvästi**. |
| R-H19 | Keskeinen viesti: **"Julkaise Facebookissa kuten ennenkin. Verkkosivusi päivittyvät automaattisesti."** |
| R-H20 | Korostetaan konkreettisesti, että **verkkosivuston varsinaiset sisällöt päivittyvät automaattisesti** yrityksen Facebook-julkaisujen perusteella: teknologia ei ainoastaan näytä julkaisuja eikä päivitä pelkkää uutisosiota, vaan tunnistaa julkaisujen olennaiset tiedot ja päivittää asianmukaiset sisältöosiot – esim. aukioloajat, tapahtumat, palvelut, hinnastot, ajankohtaiset tiedot, kausittaiset sisällöt ja muut soveltuvat osiot. **Esittelyä ei rakenneta Facebook-syötteen upotuksen ja oman ratkaisun vertailun ympärille** (ei upotusvertailua). **[Päivitetty Phase 2 -korjaus, OP-31]** |
| R-H21 | **Kuuluu ylläpitopalveluun; ei myydä erillisenä lisäpalveluna.** |
| R-H22 | Esitetään normaalina osana palvelua ilman pilotti- tai "tulossa"-merkintöjä (R-G12). Ei väitetä toteutettuja asiakasprojekteja eikä todennettua tuotantokäyttöä. TALOS-projektia ei muuteta. Toimitusvalmius (Meta App Review ym.) on julkaisun hyväksymiskriteeri. **[Päivitetty Phase 2, OP-07]** |
| R-H23 | Visuaalinen **kolmivaiheinen havainnollistus**: 1) yritys julkaisee Facebookissa esim. uudet aukioloajat, 2) älykäs automaatio tunnistaa muuttuneet tiedot, 3) verkkosivuston varsinainen aukioloaikaosio päivittyy automaattisesti. **Vanha ja uusi sisältö näytetään konkreettisesti**, jotta asiakas ymmärtää, mitä sivustolla tapahtuu. Havainnollistuksesta voidaan myöhemmin tehdä animaatio. **[Uusi Phase 2 -korjaus, OP-31]** |
| R-H24 | Korostettavat asiakashyödyt: samoja tietoja ei tarvitse päivittää kahteen paikkaan; sisällönhallintajärjestelmää ei tarvitse opetella; verkkosivujen ylläpito helpottuu; asiakkaat löytävät ajantasaiset tiedot; yrittäjä voi keskittyä omaan liiketoimintaansa. Ominaisuus **sisältyy valinnaiseen kuukausittaiseen ylläpitopalveluun** (R-H13, R-H21). **[Uusi Phase 2 -korjaus, OP-31]** |
| R-H25 | Ominaisuuden kuvaus vastaa TALOSin dokumentoitua toimintaa ([UX_FLOW.md](UX_FLOW.md) §3.2.1): ei luvata toimintoja, joita TALOS ei tee (ulkoasun, sivurakenteen tai markkinointitekstien muuttaminen), eikä aikarajaa tai jokaisen julkaisun päivittymistä. **[Uusi Phase 2 -korjaus, OP-31]** |

## 6. Hinnan esittäminen

| ID | Vaatimus |
|---|---|
| R-PR1 | Kertaluonteiset ja kuukausittaiset maksut eritellään. |
| R-PR2 | Kaupallisen yhteistyön mahdollinen näyttöpohjainen lisälaskutus erotetaan hankintahinnasta (R-O6). |
| R-PR3 | Bundlessa näytetään **normaalihinta, alennuksen euromäärä, lopullinen kertaluonteinen hinta sekä kuukausimaksut erikseen** (§7). |
| R-PR4 | Hintayhteenveto on reaaliaikainen ja jatkuvasti näkyvä. |
| R-PR5 | Yksi keskitetty hinnasto on kaikkien laskelmien ensisijainen tietolähde; frontend ja backend käyttävät samaa hinnastoa. Backend laskee hinnan uudelleen eikä luota selaimen lähettämiin hintoihin. |
| R-PR6 | Kaikki hinnat muodossa "X € + alv" (R-G7). |
| R-PR7 | Yksityiskohtaisia maksuehtoja ei esitetä sivustolla; ne sovitaan palaverissa ja asiakassopimuksessa. Poikkeus: kaupallisen yhteistyön aloitusmaksu ja 7 päivän näyttöpohjainen lisälaskutus esitetään selkeästi. **[Uusi Phase 2, OP-22 / G-P11]** |

## 7. Kunnon boosti bundle

| ID | Vaatimus |
|---|---|
| R-BU1 | Edellyttää **vähintään yhtä Okkuvan palvelua ja Hades Designin verkkosivupalvelua** (verkkosivujen tyyppi valittu). |
| R-BU2 | **20 % alennus kaikista hyväksytyistä kertaluonteisista hankinnoista.** |
| R-BU3 | Alennus **koskee**: verkkosivujen hankintahintaa, verkkosivujen lisäpalveluita, UGC-videopaketteja, UGC-lisäpalveluita, kaupallisen yhteistyön aloitusmaksuja sekä mainos- ja julkaisuoikeuksia. |
| R-BU4 | Alennus **ei koske**: kuukausittaista ylläpitoa, verkkopankkimaksujen kuukausimaksua, myöhemmin laskutettavia näyttöpohjaisia lisämaksuja eikä erikseen sovittavia ulkopuolisen palveluntarjoajan kuluja. |
| R-BU5 | Asiakkaalle näytetään normaalihinta, alennuksen euromäärä, lopullinen kertaluonteinen hinta ja kuukausimaksut erikseen. |
| R-BU6 | Siirtyminen bundleen onnistuu menettämättä aiempia valintoja. |
| R-BU7 | **Jos asiakas poistaa kaikki toisen yrityksen palvelut:** ilmoitetaan, ettei kokonaisuus enää täytä alennuksen ehtoja; alennus poistetaan hinnasta; tarjotaan siirtymistä yksittäiseen palvelupolkuun; kaikki edelleen relevantit valinnat säilytetään. Asiakasta **ei siirretä yllättäen** toiselle sivulle. **Virheellisellä bundle-kokonaisuudella ei voi lähettää palaveripyyntöä.** **[Uusi Phase 2, OP-17 / G-P6]** |
| R-BU8 | Hades Design laskuttaa Kunnon boosti bundlen. Bundlen tarkempi sopimusosapuoli ja yritysten välinen laskutusjärjestely ovat avoimia ([AVOIN G-L1]). **[Uusi Phase 2, OP-09]** |

Esimerkki (testitapaus P-B01, [PRICING_ENGINE.md](PRICING_ENGINE.md) §11): monisivuiset 1 000 € + verkkokauppa 500 € + 3 UGC-videota 550 € = normaalihinta 2 050 €; alennus 410 €; kertaluonteinen 1 640 € + alv; ylläpito 70 €/kk + verkkopankkimaksut 25 €/kk = 95 €/kk + alv.

## 8. Palaveripyynnöt

Kyseessä ei ole ajanvarausjärjestelmä, vaan **kalenterimuotoinen palaveripyyntölomake**. Ei varaustietokantaa, käyttäjätilejä, hallintapaneelia, kalenterisynkronointia, Teams-/Outlook-integraatiota eikä maksujärjestelmää.

| ID | Vaatimus |
|---|---|
| R-M1 | Päivät **maanantai–lauantai**; **sunnuntait estetään**. **Arkipyhät ja lauantaipyhät ovat varattavissa normaalisti.** **[Päivitetty Phase 2, OP-18 / G-P7]** |
| R-M2 | **Ei saman päivän pyyntöjä**; aikaisin valittava päivä on huominen. |
| R-M3 | Sallittu väli: **tänään + 1 päivä – tänään + 30 kalenteripäivää** (Suomen aikaa). **[Päivitetty Phase 2, OP-19 / G-P8]** |
| R-M4 | Aloitusajat **tunnin välein klo 8.00–18.00**; klo 18.00 on sallittu (11 aloitusaikaa/päivä). |
| R-M5 | Aikavyöhyke **Europe/Helsinki**. |
| R-M6 | Kestot: **Okkuva 30 min**, **Hades Design 60 min**, **Kunnon boosti 90 min** (klo 18.00 alkava bundle-palaveri päättyy klo 19.30). |
| R-M7 | Palaverit ovat **maksuttomia ja sitoumuksettomia**; järjestetään Microsoft Teamsissa. |
| R-M8 | Kalenteri **ei tarkista todellista saatavuutta eikä estä päällekkäisiä pyyntöjä**. Asiakkaalle kerrotaan, että aika vahvistetaan erikseen Teams-kutsulla. |
| R-M9 | Pakolliset kentät: **yrityksen nimi, yhteyshenkilön nimi, sähköposti, puhelinnumero**. |
| R-M10 | Valinnaiset kentät: **nykyisten verkkosivujen osoite, vapaa viesti**. |
| R-M11 | Päivämäärä ja kellonaika validoidaan **sekä frontendissä että backendissä**; vuodenvaihteet, kuukausien vaihtuminen ja kesäaika huomioidaan. |

## 9. Vastuut, sähköposti ja viestintä **[Uusi Phase 2, OP-09, OP-10]**

| ID | Vaatimus |
|---|---|
| R-E1 | **Daniel vastaa asiakasviestinnästä.** Daniel lähettää Microsoft Teams -kutsut **manuaalisesti**. |
| R-E2 | **Kaikki** sivuston yhteydenotot ja palaveripyynnöt lähetetään Okkuvan sähköpostiin **okkuvalle@gmail.com**. |
| R-E3 | Toteutus: Okkuvan nykyinen Gmail-tili + **Google Apps Script**. Ei maksullista Google Workspacea. |
| R-E4 | Asiakkaalle lähetetään **automaattinen vastaanottovahvistus**. Asiakkaan kirjoittamaa vapaata tekstiä ei sisällytetä vahvistukseen; viesti ei saa olla väärinkäytettävissä mielivaltaisen tekstin lähettämiseen. |
| R-E5 | Hades Designille **ei lähetetä automaattista kopiota**; Daniel välittää tarvittavat tiedot. |
| R-E6 | **Ei Google Sheets -tallennusta** alkuvaiheessa. |
| R-E7 | **Cloudflare Turnstile** -roskapostisuojaus, lähetyskohtainen validointi ja nopeusrajoitus. |
| R-E8 | Okkuvan ilmoitusviestissä: asiakkaan yhteystiedot, valitut palvelut, lisäpalvelut ja määrät, hintaerittely, bundle-alennus, kuukausimaksut, mahdollinen näyttöpohjainen lisälaskutus, pyydetty palaveriaika ja kesto, asiakkaan vapaa viesti ja pyyntötunniste. |
| R-E9 | Rekisterinpitäjän lopullinen määrittely tehdään myöhemmin, mutta **ennen tuotantojulkaisua ja henkilötietojen keräämistä** ([AVOIN G-L1]). |

## 10. Tekninen lähtökohta **[Uusi Phase 2, OP-11]**

| ID | Vaatimus |
|---|---|
| R-T1 | React, Vite, TypeScript, GitHub, **GitHub Pages** -hosting, GitHub Actions, Google Apps Script, Cloudflare Turnstile. |
| R-T2 | Starterin teknisiä ratkaisuja hyödynnetään [TECHNICAL_REUSE_AUDIT.md](TECHNICAL_REUSE_AUDIT.md):n mukaisesti; Starter ei ole verkkosivupohja. |
| R-T3 | GitHub Pages -yhteensopiva staattinen build, prerenderöinti, reititys ja automaattinen julkaisu. |
| R-T4 | GitHub Pagesin kaupallisen käytön ehdot ja niiden soveltuvuus dokumentoidaan ennen tuotantojulkaisua. |
| R-T5 | Arkkitehtuuri on siirrettävä: hosting voidaan vaihtaa ilman sovelluksen uudelleenrakentamista. Hostingia ei vaihdeta itsenäisesti. |
| R-T6 | Maksullisia palveluita ei oteta käyttöön ilman omistajien hyväksyntää. |

## 11. Hyväksytyt lisävaatimukset

| ID | Vaatimus |
|---|---|
| R-X1 | Etenemispalkki vaiheille 1–4. |
| R-X2 | Takaisin- ja eteenpäin siirtyminen ostopolussa (myös selaimen painikkeet). |
| R-X3 | Palveluvalintojen säilyttäminen sivun päivittämisen jälkeen; henkilötietoja ei tallenneta pysyvästi selaimeen (ei localStorageen). |
| R-X4 | Reaaliaikaisesti päivittyvä, jatkuvasti näkyvä hintayhteenveto. |
| R-X5 | Ristiinmyynti Okkuvan ja Hades Designin välillä. |
| R-X6 | Siirtyminen bundleen menettämättä aikaisempia valintoja. |
| R-X7 | Keskitetty hinnasto. |
| R-X8 | Keskitetty referenssitietolähde. |
| R-X9 | Uusien referenssien lisääminen ilman käyttöliittymäkomponenttien muuttamista. |
| R-X10 | Referenssien automaattinen suodatus (etusivu, vaihe 2, vaihe 3). |
| R-X11 | Hakukoneoptimoidut, prerenderöidyt palvelukohtaiset URL-osoitteet; suorat URL:t toimivat GitHub Pagesissa. |
| R-X12 | Ostopolun analytiikka ja konversioseuranta ilman henkilötietoja. |
| R-X13 | Cloudflare Turnstile -roskapostisuojaus. |
| R-X14 | Suorituskykyoptimoidut videoreferenssit (ei kaikkien videoiden latausta sivun avautuessa). |
| R-X15 | Automaattinen vastaanottovahvistus asiakkaalle. |
| R-X16 | Minimalistinen footer yritystietoineen ja tietosuojaselosteineen. |
| R-X17 | Erinomainen mobiilikäyttökokemus. |
| R-X18 | Saavutettavuus: WCAG 2.2 AA, näppäimistö, kosketus, ruudunlukijat. |
| R-X19 | Ei tekoälyllä generoituja kuvia. |

## 12. Projektin prosessirajoitteet

Phase 2: ei sivuston toteutusta, React-sovellusta, riippuvuuksien asennusta eikä toimivia komponentteja. Okkuvan, Hades Designin, Starterin, TALOSin ja ajanvarausalustan repositorioihin, nykyisiin sivustoihin, tuotantoasetuksiin ja DNS:ään ei kosketa. Ei etärepositoriota, ei julkaisuja, ei maksullisia palveluita, ei salaisuuksia dokumentaatioon. Phase 3 alkaa vasta omistajan erillisellä hyväksynnällä.

## 13. Muutoshistoria

| Versio | Pvm | Muutos |
|---|---|---|
| 1 | 14.12.2026 | Phase 1: hyväksytty konsepti ja hinnasto. |
| 2 | 14.12.2026 | Phase 2: omistajien päätökset OP-01–OP-29 ([DECISIONS.md](DECISIONS.md) §1); G-P1–G-P13, G-B3, G-D3 ratkaistu; uudet osiot §9 (vastuut ja sähköposti) ja §10 (tekniikka); vaatimustunnisteet R-O-, R-H- ja R-M-sarjoissa numeroitu uudelleen sisällön mukaan (vanhat viittaukset: R-O7→R-O8, R-O8→R-O9, R-O9→R-O10, R-O10→R-O11, R-O11→R-O12, R-O12→R-O13; R-H4–R-H7→R-H5–R-H9; R-H8–R-H11→R-H10–R-H17; R-H12–R-H16→R-H18–R-H22; R-M11→R-E8, R-M12→R-E4, R-M13→R-E1, R-M14→R-E2; uusi R-M11 = päivämäärän ja kellonajan validointi). |
| 2.1 | 14.12.2026 | Phase 2 -korjaukset omistajan palautteesta: **OP-30** etusivun palvelukokonaisuudet allekkain kaikilla leveyksillä (R-P1.1, R-P1.2, R-P1.3 päivitetty, uusi R-P1.7) ja **OP-31** TALOS-esittely ilman upotusvertailua, kolmivaiheinen ennen/jälkeen-havainnollistus (R-H20 päivitetty, uudet R-H23–R-H25). |
