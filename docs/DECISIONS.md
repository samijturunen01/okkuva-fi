# Päätösloki – Okkuva × Hades Design

> Phase 2 · 14.12.2026. **Hyväksyttyjen suunnittelupäätösten ja niiden perusteluiden ensisijainen lähde.**
> **OP-xx** = omistajan päätös (Phase 2 -toimeksianto 14.12.2026; OP-30–OP-31 Phase 2:n korjauspalaute 14.12.2026; OP-32–OP-36 esikatselupalaute 28.12.2026), sitova. **TP-xx** = Phase 2:ssa tehty tekninen tai suunnittelupäätös, joka ei muuta liiketoimintavaatimuksia; voimassa, kun omistaja hyväksyy Phase 2:n. Liiketoimintavaatimusten sisältö: [REQUIREMENTS.md](REQUIREMENTS.md).
> Tila: **Hyväksytty** (OP) · **Ehdotettu** (TP, odottaa Phase 2:n hyväksyntää). TP-päätöstä muutetaan kirjaamalla uusi päätös, joka korvaa vanhan (vanha merkitään "Korvattu").

## 1. Omistajan päätökset (OP)

| ID | Päätös | Korvaa / ratkaisee |
|---|---|---|
| OP-01 | Uusi yhteinen sivusto **okkuva.fi**:ssä. **hadesdesign.fi säilyy erillisenä**, sitä ei uudelleenohjata eikä muuteta tässä projektissa. | G-S1, G-L6 |
| OP-02 | hadesdesign.fi:n hinnaston yhdenmukaistaminen dokumentoidaan erilliseksi myöhemmäksi tehtäväksi. | G-S1, G-N9 |
| OP-03 | TALOSin nykyiset tietosuojaselosteen ja tietojen poisto-ohjeiden osoitteet säilytetään. | G-L6, G-S2, G-TA10 |
| OP-04 | Danielin henkilöbrändisivusto poistuu kokonaan; ei henkilöbrändisivua, blogia eikä portfoliota. Daniel voi näkyä palveluiden toteuttajana, kaupallisten yhteistöiden julkaisijana ja UGC-videoiden esiintyjänä. | G-S3 |
| OP-05 | Vanhojen okkuva.fi-osoitteiden SEO-käsittely suunnitellaan sisältökohtaisesti. | G-S3 |
| OP-06 | Sivusto toteutetaan suomeksi. | – |
| OP-07 | Kaikki vaatimusten palvelut ovat normaalisti valittavissa: ei Coming soon- tai pilottimerkintöjä, ei piilottamista eikä valinnan estämistä tuotantovalmiuden perusteella. Toimitusvalmius dokumentoidaan sisäisesti ja huomioidaan julkaisun hyväksymiskriteereissä. Asiakasprojekteja ei keksitä eikä keskeneräistä ominaisuutta väitetä todennetusti tuotannossa olevaksi. | G-TA8, R-H16 (v1) |
| OP-08 | Monisivuisen verkkosivuvaihtoehdon merkintä on **"Suosittu"**; todennettavuus on julkaisua edeltävä tarkistuskohta. | G-B3, R-H2 |
| OP-09 | Daniel vastaa asiakasviestinnästä ja lähettää Teams-kutsut manuaalisesti. Hades Design laskuttaa Kunnon boosti bundlen. Kaikki yhteydenotot ja palaveripyynnöt Okkuvan sähköpostiin. Rekisterinpitäjä määritellään myöhemmin (ennen tuotantoa ja henkilötietojen keräämistä); bundlen sopimusosapuoli ja laskutusjärjestely avoimia. | G-L1 (osin), G-E5 |
| OP-10 | Sähköposti: Okkuvan nykyinen Gmail-tili (okkuvalle@gmail.com) + Google Apps Script; asiakkaalle automaattinen vahvistus; ei kopiota Hades Designille; ei Sheets-tallennusta; ei Workspacea; ei Teams/Outlook-integraatiota; Turnstile; validointi ja nopeusrajoitus; ei asiakkaan vapaata tekstiä vahvistukseen. | G-E1–G-E4, G-T5 |
| OP-11 | Tekniikka: React, Vite, TypeScript, GitHub, GitHub Pages, GitHub Actions, Apps Script, Turnstile. Starterin tekniset ratkaisut hyödynnetään, Starter ei ole sivupohja. Arkkitehtuuri siirrettävä; hostingia ei vaihdeta itsenäisesti. | – |
| OP-12 | **G-P1** Kaupallinen yhteistyö: molemmat videotyypit valittavissa; videokohtainen aloitusmaksu 250 € + näyttöpohjainen lisälaskutus 0/100/200/300 €; oikeudet 6 kk +100 €/video; julkaisu Danielin IG, FB, TikTok; laskutukseen vain IG + FB orgaaniset näytöt 7 pv; ei rajoittamatonta määrää samaa tyyppiä. | G-P1 |
| OP-13 | **G-P2** UGC: 1 = 200 €, 3 = 550 €, 5 = 800 €; muut määrät palaverissa; Daniel +50 €/video; mainosoikeudet 6 kk +100 €/video; lisäpalveluiden määrät ≤ videomäärä. | G-P2 |
| OP-14 | **G-P3** Maksutavat: kortti oletuksena 0 €/kk; verkkopankki +25 €/kk; molemmat sallittu; näkyvät vain verkkokaupan kanssa; tapahtumakulut erikseen; palveluntarjoaja lukitsematta. | G-P3 |
| OP-15 | **G-P4** Ylläpito aina valinnainen; 30 €/kk verkkosivut, 70 €/kk verkkosivut + verkkokauppa; verkkokauppa-asiakas ei voi valita 30 €/kk; verkkokauppa muuttaa valitun ylläpidon automaattisesti 70 €:oon; verkkopankki erillinen. | G-P4 |
| OP-16 | **G-P5** Ylläpito sisältää tavalliset teksti- ja kuvamuutokset; laajemmat uudistukset erikseen; verkkokaupan tuotetiedot eivät kuulu; asiakas hallinnoi kauppaa omasta paneelistaan; teknisissä ongelmissa apu Hades Designilta. | G-P5 |
| OP-17 | **G-P6** Bundle-ehtojen rikkoutuessa: ilmoitus, alennus pois, siirtymätarjous, relevantit valinnat säilyvät, ei yllättävää sivunvaihtoa, ei lähetystä virheellisellä bundlella. | G-P6 |
| OP-18 | **G-P7** Arkipyhät ja lauantaipyhät varattavissa; vain sunnuntait estetään. | G-P7 |
| OP-19 | **G-P8** Varausikkuna tänään + 1 … tänään + 30 kalenteripäivää, Europe/Helsinki. | G-P8 |
| OP-20 | **G-P9** Hosting sisältyy ylläpitoon; ilman ylläpitoa hosting sovitaan erikseen (ei hintaa, ei konfiguraattorin hintaan); verkkotunnus asiakkaan; ei vahvistamattomia SLA- tai varmuuskopiolupauksia. | G-P9 |
| OP-21 | **G-P10** Räätälöity videotuotanto ja videosarjan sponsorointi eivät kuulu konfiguraattoriin; muun yhteydenoton reitti ostopolkua häiritsemättömään paikkaan. | G-P10 |
| OP-22 | **G-P11** Ei yksityiskohtaisia maksuehtoja sivustolla; aloitusmaksu ja 7 pv lisälaskutus esitetään selkeästi. | G-P11, G-L5 (osin) |
| OP-23 | **G-P12** B2B; kaikki hinnat ilman alv:tä ("800 € + alv"); ei sekoiteta verollisia ja verottomia. | G-P12 |
| OP-24 | **G-P13** Daniel toimittaa 7 pv IG- ja FB-tilastot kuvakaappauksina; mittarina orgaaniset näyttökerrat, videokohtaisesti. | G-P13 |
| OP-25 | **G-D3** Monikielisyys +100 €/lisäkieli, sisältää käännökset. | G-D3 |
| OP-26 | Kunnon boosti -alennus 20 % koskee kaikkia hyväksyttyjä kertaluonteisia hankintoja; ei koske kuukausittaista ylläpitoa, verkkopankkimaksua, näyttöpohjaisia lisämaksuja eikä ulkopuolisia kuluja. | R-BU2–R-BU4 |
| OP-27 | Palaveripyyntö: ma–la, ei saman päivän, 30 pv, aloitukset 8.00–18.00 tunnin välein, Europe/Helsinki; kestot 30/60/90 min; ei saatavuustarkistusta eikä varausjärjestelmää. | R-M1–R-M11 |
| OP-28 | Referenssit: yksi keskitetty tietolähde; Pielisen Lumo ja Kuljetus Jumppanen ensisijaiset Hades-referenssit; ei spekulatiivisia demoja; vanhaa Okkuva-referenssiä ei sellaisenaan; ei vahvistamattomia VisitKarelia-tuloksia; nykyiset videot työnäytteinä, ei UGC-/yhteistyöasiakasreferensseinä ilman todennusta; käyttöoikeudet tarkistetaan ennen julkaisua. | G-R1, G-R2, G-R4 |
| OP-29 | Ostopolku: neljä vaihetta; etusivulla kolme suurta palvelupainiketta järjestyksessä Okkuva → Hades → Kunnon boosti, sitten referenssit (sijoittelu tarkennettu: OP-30); CTA "Varaa maksuton palaveri"; pakolliset kentät yritys, yhteyshenkilö, sähköposti, puhelin; valinnaiset nykyinen sivusto ja vapaa viesti; erillinen onnistumisnäkymä. | R-P1–R-P4 |
| OP-30 | **Phase 2 -korjaus (14.12.2026): etusivun kolme palvelukokonaisuutta pystysuunnassa allekkain** järjestyksessä 1 Okkuva – Digimarkkinointi, 2 Hades Design – Verkkosivut, 3 Okkuva × Hades Design – Kunnon boosti bundle; vasta niiden jälkeen referenssit ja työnäytteet. Allekkain kaikilla näyttöleveyksillä, myös suurilla desktop-näytöillä; **ei kolmen sarakkeen ruudukkoa pääpalvelukorteille millään breakpointilla**. Jokainen kortti käyttää sisältöalueen koko leveyden; desktopilla kortin sisältö voi jakautua tekstiin ja visuaaliseen materiaaliin, mobiilissa pystysuuntainen. Koko kortti on yksi suuri interaktiivinen painike. Okkuvan kortissa Okkuvan vaalea ilme, Hadesin kortissa Hadesin tumma ilme; Kunnon boosti -kortin sisällä Okkuva ja Hades Design rinnakkain. "Valo ja ahjo" säilyy. Ei ylimääräisiä sisältöosioita eikä perinteistä navigaatiota. Korvaa wireframejen ja design boardin aiemman ehdotuksen (kolme korttia rinnakkain desktopilla). | R-P1.1–R-P1.3, R-P1.7; DESIGN_SYSTEM §6.2, §7 |
| OP-31 | **Phase 2 -korjaus (14.12.2026): TALOS-esittely.** Esittelyä ei rakenneta Facebook-syötteen upotuksen ja oman ratkaisun vertailun ympärille; upotusta käsittelevä vertailukortti poistetaan. Sen sijaan korostetaan konkreettisesti, että verkkosivuston varsinaiset sisällöt (aukioloajat, tapahtumat, palvelut, hinnastot, ajankohtaiset tiedot, kausittaiset sisällöt, muut soveltuvat osiot) päivittyvät automaattisesti Facebook-julkaisujen perusteella. Kolmivaiheinen havainnollistus (julkaisu → älykäs automaatio tunnistaa muuttuneet tiedot → aukioloaikaosio päivittyy) vanhoine ja uusine sisältöineen, myöhemmin animoitavissa. Pääviesti "Julkaise Facebookissa kuten ennenkin. Verkkosivusi päivittyvät automaattisesti." Hyödyt: ei päivitystä kahteen paikkaan, ei sisällönhallintajärjestelmän opettelua, helpompi ylläpito, ajantasaiset tiedot asiakkaille, yrittäjä voi keskittyä liiketoimintaansa. Sisältyy valinnaiseen kuukausittaiseen ylläpitopalveluun. Kuvauksen tulee vastata TALOSin dokumentoitua toimintaa. | R-H20 (v2), R-H23–R-H25; UX_FLOW §3.2 |
| OP-32 | **Esikatselupalaute (28.12.2026): Okkuvan ja Hadesin esittelysivut ("Tutustu") poistetaan kokonaan.** Okkuvan ja Hadesin kokoamissivu on polun pääosoite (`/digimarkkinointi`, `/verkkosivut`; indeksoitava palvelusivu esittelysivun title-, description-, jakokuva- ja JSON-LD-tiedoilla); vanhat `/…/valitse`-osoitteet ohjataan niihin. Etenemispalkki on näillä poluilla Palvelu · Kokoa · Varaa. **Okkuva:** palvelun tiedot ilmestyvät, kun palvelu valitaan ("Mitä saat"), ja kummassakin osiossa on "Lisätietoja"-painike (dialogi: mitä, kenelle, hyödyt, mitä saat, UGC vs. kaupallinen yhteistyö, eteneminen); lisälaskutuksen periaatteet laskurin yhteydessä. Tavoite: sivu helpompi ymmärtää, selkeämpi ja yksinkertaisempi. **Hades:** verkkosivujen kokoamisosiot ennallaan; ylläpito-osioon painike "Lisätietoja automaattisista Facebook-päivityksistä" (TALOS-havainnollistus OP-31 dialogissa). **Molemmat (ja Kunnon boosti -kokoamissivu):** "Pakettisi"-hintapaneeli tarttuu vain valintojen ajan; työnäytteet ja Kunnon boosti -kortti valintojen alla koko levyisinä. Kunnon boostin esittelysivu poistettiin myöhemmin samana päivänä (OP-33). Korvaa UX_FLOW §3.1–§3.2:n ja wireframejen 02a/02b erilliset esittelysivut. | UX_FLOW §3, §4; TP-08, TP-30 |
| OP-33 | **Esikatselupalaute (28.12.2026): myös Kunnon boostin esittelysivu ("Tutustu") poistetaan.** Kunnon boosti -kokoamissivu on polun pääosoite `/kunnon-boosti` (indeksoitava palvelusivu entisen esittelysivun title-, description-, jakokuva- ja JSON-LD-tiedoilla); `/kunnon-boosti/valitse` ohjataan siihen. Esittelysivun sisältö (näin se toimii, P-B01-esimerkkilaskelma hinnoittelumoottorista, mihin alennus koskee / ei koske, kenelle, 90 min palaveri) on "Lisätietoja Kunnon boostista" -dialogissa sivun johdannossa. Erillistä esittelyvaihetta ei ole millään polulla: ostopolku on kolmivaiheinen **Palvelu · Kokoa · Varaa** (reittien `step` 1–3; analytiikan `step_enter` 2 = kokoa, 3 = varaa; lähde/laukaisija `intro` poistettu). Takaisin-linkki kokoamissivulta vie etusivulle. Täydentää OP-32:ta. | UX_FLOW §3–§4; TP-08, TP-30 |
| OP-34 | **Esikatselupalaute (28.12.2026): kokoamissivujen ohjetekstit pois (kaikki polut).** Poistetaan "Valitse palvelut – hinta päivittyy heti. Kaikki hinnat + alv." ikoneineen; UGC: "Valitse videomäärä…", "Muu määrä? Kerro palaverissa.", "Videoiden aiheet, pituus, kuvauspaikka ja aikataulu sovitaan palaverissa."; kaupallinen yhteistyö: "Useampi video samaa tyyppiä? Kerro palaverissa."; verkkosivut: "Valitse yksi. Pakollinen.", "Valitse tarvitsemasi – voit valita useita."; ylläpito: "Valinnainen kuukausipalvelu…" sekä "Ilman ylläpitoa hosting sovitaan erikseen…" -laatikko. R-H15 täyttyy edelleen hintapaneelin huomautuksella "Hosting sovitaan erikseen ilman ylläpitoa – ei sisälly laskettuun hintaan." (näkyy, kun verkkosivut valittu ilman ylläpitoa); pakollisen verkkosivutyypin puuttuminen näkyy validointivirheenä. | UX_FLOW §4; R-H15 |
| OP-35 | **Esikatselupalaute (28.12.2026): referenssikorteista pois merkintälaatikot ja videon tekniset tiedot; koko kortti painettava.** Kaikista referenssi- ja työnäytekorteista (etusivu ja kokoamissivut) sekä videodialogista poistetaan merkinnät "Asiakastyö · …", "Danielin oma video", "Työnäyte · …", formaattimerkinnät ja esikatselun "Oikeudet vahvistamatta"; videokortista poistetaan videon pituus ja tiedostokoko. Koko kortti on painettava: videokortti avaa videon, verkkosivukortti avaa sivuston (yksi sarkainpysähdys, venytetty painike/linkki). Korvaa REFERENCE_SYSTEM §3:n vaatimuksen "tyyppimerkintä näkyy aina"; asiakastyön ja oman videon ero näkyy tarvittaessa kuvaustekstissä. R2 (vain vahvistetut oikeudet tuotannossa) on ennallaan – check-references estää edelleen vahvistamattomien julkaisun. | REFERENCE_SYSTEM §3, §7; DESIGN_SYSTEM §6.8 |
| OP-36 | **Esikatselupalaute (28.12.2026): tekstin viimeistely.** (1) TALOS-havainnollistuksesta poistetaan merkki "Havainnollistava esimerkki – ei asiakastapaus". (2) Sanat eivät katkea riviltä toiselle tavutusviivalla: automaattinen tavutus pois (`hyphens: manual`); pitkät sanat mahtuvat mitoituksella – etusivun Kunnon boosti -paneelien otsikot ja palvelukorttien otsikot skaalautuvat leveyden mukaan, kokoamissivun korttiruudukko on yksisarakkeinen kapeassa osiossa (container query), TALOSin hyötylaatikot vähintään 320 px leveitä ("Sisällönhallintajärjestelmää" ei enää jää viereisen laatikon alle), aikavälit ("9–18", näyttökertatasot) eivät katkea viivan kohdalta. Tarkistettu 320–1920 px. (3) Etusivun H1: "Digimarkkinointia ja verkkosivuja edullisesti". | TP-38; UX_FLOW §2 |

## 2. Tekniset ja suunnittelupäätökset (TP)

Jokaisessa: **päätös** – perustelu – hylätyt vaihtoehdot – seuraukset. Tila kaikissa: *Ehdotettu*.

### Arkkitehtuuri ja tekniikka

**TP-01 Uusi repositorio samalle GitHub-tilille, vanha repositorio palautuspoluksi.**
Uusi julkinen repositorio (työnimi `okkuva-fi`) tilille `samijturunen01`, paikallisesti `C:\VERKKOSIVUT\Okkuva-Hades`. Julkaisussa okkuva.fi:n custom domain siirretään vanhasta `samijturunen01/okkuva`-reposta uuteen.
– Perustelu: puhdas historia; vanha sivusto säilyy koskemattomana ja palautettavissa minuuteissa; sama tili → `www`-CNAME (`samijturunen01.github.io`) ja apex-A-tietueet pysyvät → **ei DNS-muutoksia**. Julkinen repo, koska GitHub Pages yksityisestä reposta vaatii maksullisen GitHub-tilauksen (R-T6), ja nykyiset okkuva- ja hadesdesign-repot ovat jo julkisia. Repossa ei ole salaisuuksia (TP-24, [SECURITY_PRIVACY.md](SECURITY_PRIVACY.md) §3).
– Hylätty: vanhan repon sisällön korvaaminen (palautus vaatisi git-revertin ja uudelleenjulkaisun; historia sekoittuu); `hades-design-fi`-organisaatio (vaatisi DNS-muutoksen).
– Seuraus: repositorion luonti vaatii luvan osavaiheessa 3.1 (G-N6).

**TP-02 Teknologiaversiot.** React 19.x, Vite 8.x, TypeScript 6 (strict), **React Router 8.x** (sama major kuin hadesdesign.fi:n tuotannossa), Node 24 LTS, npm. Versiot lukitaan `package-lock.json`:lla osavaiheessa 3.1.
– Perustelu: OP-11; Starterin reitityskoodi tuodaan `react-router`-paketista v8-siirtymää varten (Phase 1). Varapolku: jos Starterin reititystestit eivät mene läpi v8:lla osavaiheessa 3.1, käytetään Starterin testaamaa 7.18:aa – päätös ei vaikuta muuhun arkkitehtuuriin.
– Hylätty: Next.js/Astro (eivät OP-11:n mukaisia; Starterin prerender-putki on jo todennettu GitHub Pagesissa).

**TP-03 Tyylit: CSS-muuttujat (design tokenit) + CSS Modules, ei Tailwindia.**
– Perustelu: kolme teemaa ja sisäkkäiset brändipinnat (TP-11) ratkeavat puhtaimmin CSS-muuttujien kaskadilla; molemmat brändisivustot käyttävät puhdasta CSS:ää, joten brändien tyyli-idiomit siirtyvät luontevasti; nolla ajonaikaista kustannusta; Starterin ydin on tyylitön, joten Tailwind ei ole uudelleenkäytön edellytys. Starterin `base`-tason säännöt (fokus, text-size-adjust, reduced motion) siirretään `base.css`:ään.
– Hylätty: Tailwind 4 (toimisi, mutta teemakohtaiset komponenttitilat ja gradientit veisivät luokkalistat pitkiksi), CSS-in-JS (ajonaikainen kustannus, SSR-monimutkaisuus).

**TP-04 Liike: CSS-siirtymät ja View Transitions API; ei GSAPia eikä WebGL:ää.**
– Perustelu: molemmat brändit käyttävät jo View Transitionsia ja samaa easing-käyrää; konversiopolulla raskas animaatiokirjasto ei tuo myyntiarvoa; pienempi JS-budjetti. Hadesin ember-hehku toteutetaan CSS-gradientteina.
– Seuraus: Starterin S26 (GSAP) ja Hadesin O11 (WebGL) jätetään pois; voidaan lisätä myöhemmin laiskasti ladattuna ilman arkkitehtuurimuutosta.

**TP-05 Jaettu domain-ydin frontendille ja Apps Scriptille.** Hinnasto, valintojen normalisointi ja validointi, hinnoittelu, palaveriajan validointi ja lähetyksen skeema ovat puhdasta TypeScriptiä (`src/domain/`, ei Reactia, ei selain- tai Node-rajapintoja). Sama koodi käännetään Vite-kirjastobuildilla IIFE-tiedostoksi `apps-script/generated/Core.js` (globaali `OkkuvaCore`).
– Perustelu: R-PR5 ja G-T3 – backend laskee hinnan uudelleen *täsmälleen samalla* koodilla; ei kahta toteutusta, joiden pitäisi pysyä synkronissa. Synkronointitesti ajaa generoidun tiedoston Node `vm`-hiekkalaatikossa (Starterin `site-sync.test.ts`-malli) ja vertaa tuloksia TypeScript-moottoriin kaikilla testivektoreilla ([PRICING_ENGINE.md](PRICING_ENGINE.md) §9).
– Hylätty: hinnasto JSON:na + kaksi erillistä laskentatoteutusta (synkronointiriski); backend erillisenä Node-palveluna (OP-11: Apps Script).

**TP-06 Raha kokonaislukusentteinä, prosentit peruspisteinä.** Kaikki summat `number`-kokonaislukuina senteissä; alennus `discountBp = 2000`; alennus lasketaan **kerran alennuskelpoisten kertaluonteisten rivien summasta**, pyöristys lähimpään senttiin (puolikkaat ylöspäin). Näyttö: tasaeurot ilman desimaaleja ("1 640 €"), muuten kaksi desimaalia ("183,33 €"), suomalainen muotoilu.
– Perustelu: ei liukulukuvirheitä; yksi alennusrivi vastaa R-PR3:n esitystapaa; nykyisillä hinnoilla tulos on aina tasaeuroja (testattu).

**TP-07 Tilanhallinta: puhdas reducer + React Context; sessionStorage + URL-peili; yhteystiedot vain muistissa.** Ei ulkoista tilakirjastoa.
– Perustelu: tila on pieni ja hyvin rajattu; domain-logiikka on jo puhdasta TS:ää (TP-05). sessionStorage säilyttää valinnat päivityksen ja takaisin/eteenpäin-navigoinnin yli samassa välilehdessä; URL:n luettava kysely mahdollistaa linkin jakamisen ja palaamisen myöhemmin ilman pysyvää tallennusta. Pysyvä localStorage-tallennus hylättiin, koska sivun päivityksen kestävä tallennus riittää R-X3:een ja välilehden ylittävä säilytys hoituu URL:lla ilman pysyvää selaintallennusta (tietosuoja, G-T2).
– Seuraus: Starterin "ei tallennusta" -testi korvataan testillä "vain sallitut sessionStorage-avaimet, ei henkilötietoja" ([STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) §5, [TESTING.md](TESTING.md) §4.6).

**TP-08 URL-rakenne ja vaiheet reitteinä.** `/`, `/digimarkkinointi`, `/verkkosivut`, `/kunnon-boosti` (indeksoitavat), `/{polku}/valitse`, `/{polku}/yhteenveto`, `/kiitos` (noindex, ei sitemapissa), `/yhteydenotto`, `/tietosuojaseloste`.
– Perustelu: selaimen takaisin/eteenpäin toimii natiivisti; palvelusivut ovat suomenkielisiä hakusanapolkuja; konfiguraattorin tilapäiset tilat eivät synnytä indeksoitavaa sisältöä (kyselyparametrit + noindex + canonical ilman kyselyä).

**TP-09 Lepäävät valinnat ja niistä johdettu ristiinmyynti.** Valintatila on yksi yhtenäinen objekti kaikille poluille. Polku määrää, mitkä osat ovat **aktiivisia** (hinnoitellaan, näytetään yhteenvedossa ja lähetetään) – muut osat **lepäävät** (säilyvät istunnossa, mutta niitä ei koskaan hinnoitella eikä lähetetä).
– Perustelu: R-BU6/R-X6 (bundleen siirtyminen ilman menetyksiä) ja OP-17 (relevanttien valintojen säilyttäminen) toteutuvat ilman kopiointi- tai yhdistämislogiikkaa. Lepäävät valinnat tekevät ristiinmyynnistä konkreettista ja rehellistä: "Sinulla on valittuna 3 UGC-videota – Kunnon boostina säästäisit 450 €" (laskettu samalla moottorilla).
– Suoja: lepäävät valinnat eivät koskaan näy hinnassa; kun ne aktivoituvat polunvaihdossa, käyttöliittymä listaa palautetut valinnat näkyvästi (R-G13).

**TP-10 Kaikki reitit prerenderöidään; 404.html; vanhat URL:t meta refresh -sivuina.** Starterin build/prerender-putki (S3) ottaa reittirekisterin kaikki reitit, myös noindex-vaiheet, jotta suorat URL:t palauttavat HTTP 200 GitHub Pagesissa. Vanhat okkuva.fi-osoitteet: staattinen sivu, välitön meta refresh + canonical + noindex (O8).
– Hylätty: SPA + 404-uudelleenohjaus (huono SEO, väärä tilakoodi); Cloudflare-proxyn 301-säännöt (vaatisi DNS-muutoksen; mahdollinen myöhempi parannus).

### Visuaalinen suunnittelu

**TP-11 Teemajärjestelmä: `data-theme` + sisäkkäinen `data-surface`.** Kolme teemaa: `duo` (etusivu, Kunnon boosti, kiitos, yleissivut), `okkuva`, `hades`. Reittirekisteri määrää teeman, ja prerender kirjoittaa sen `<html>`-elementtiin (ei välähdystä). Kunnon boosti -polussa Hades-osiot renderöidään `data-surface="hades"`- ja Okkuva-osiot `data-surface="okkuva"`-paneeleihin, jolloin komponentit saavat oikeat tokenit automaattisesti.
– Perustelu: R-B1–R-B5; brändejä ei pakoteta samanlaisiksi – vaalea Okkuva ja tumma Hades ovat rinnakkain nimenomaan bundlessa. Sama komponentti toimii kaikissa teemoissa ilman teemakohtaista koodia.

**TP-12 Typografia: yksi käyttöliittymäfontti, brändikohtaiset display-fontit.** **Hanken Grotesk** kaikkeen toiminnalliseen tekstiin (leipäteksti, painikkeet, lomakkeet, hinnat); **Bricolage Grotesque** Okkuvan display-otsikoihin; **Fraunces** Hadesin display-otsikoihin (kursiivi korostuksena). Instrument Sans jää pois.
– Perustelu: yksi UI-fontti tekee kolmesta teemasta yhden käyttöliittymän ja ratkaisee Phase 1:n ristiriidan 4 (display-fontit kilpailevat), koska display-fontit esiintyvät vain omalla brändipinnallaan. Hanken Grotesk on todennettu Hadesin tuotannossa lomakkeissa. Hintojen tasavälinumerot (`tnum`) varmistetaan osavaiheessa 3.2; varalla `font-variant-numeric: tabular-nums` järjestelmäfontilla hintasarakkeissa.

**TP-13 Ensisijainen CTA kaikissa teemoissa: lämmin oranssi gradientti `#ffa53a → #f86b2c`, tumma teksti `#121213`.** Kontrasti vähintään 6,36:1 gradientin tummimmassa kohdassa.
– Perustelu: oranssi on brändejä yhdistävä elementti (BRAND_AUDIT §3.1); valkoinen teksti oranssilla (2,94:1) ei täytä AA:ta. Gradientista jätetään pois `#e8352a`, jonka päällä musta teksti on vain 4,43:1.

**TP-14 Kontrastikorjaukset Phase 1:n havaintoihin.** Okkuvan `--ink-3` `#79766f` (4,43:1 ❌) → `#6e6a63` (5,26:1); oranssi tekstinä ja valintaindikaattorina vaalealla aina `#c2410c` (Okkuva, 5,06:1) tai `#b63c0b` (duo, 5,09:1), ei `#f86b2c` (2,88:1); Hadesin ember-väriä ei käytetä vaalealla pinnalla. Täysi taulukko: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) §2.4.

### Sisältö, media ja referenssit

**TP-15 Referenssit tyypitettynä TypeScript-tietolähteenä, julkaisu- ja oikeusportilla.** `src/content/references/references.ts`; build epäonnistuu, jos julkaistulta referenssiltä puuttuu vahvistettu käyttöoikeus, jos demo-repositorio on merkitty asiakasprojektiksi tai jos tulosluvulta puuttuu todennus. Asiakaspalautteet (testimonials) tuetaan vain todennetulla lähteellä – vanhaa Shady/Okkuva-lainausta ei käytetä (G-R5).
– Hylätty: JSON (ei tyyppitarkistusta muokatessa ilman erillistä skeemaa), CMS (ylimääräinen palvelu).

**TP-16 Videot: optimoidut johdannaiset GitHub Pagesissa, `mediaBaseUrl`-abstraktio.** Jokaisesta videosta poster (AVIF/WebP, 4 leveyttä), lyhyt äänetön esikatselu ja täysi 720p-video (tarvittaessa äänetön versio musiikkioikeuksien vuoksi). Täysi video ladataan vain käyttäjän pyynnöstä. Referenssidata viittaa mediaan avaimilla, jotka ratkaistaan `mediaBaseUrl`-asetuksella → siirto CDN:ään on asetusmuutos.
– Perustelu: kaista-arvio pysyy selvästi alle 100 Gt/kk ([REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §7.6); ei maksullisia palveluita (R-T6).

### Ostopolku ja lomake

**TP-17 Kalenteri: oma saavutettava ruudukko ja siviilipäivälaskenta.** Kuukausiruudukko WAI-ARIA APG:n mukaisella näppäimistömallilla; aikavalinnat natiiveina radiopainikkeina. Päivämäärät käsitellään merkkijonoina `YYYY-MM-DD` ja kellonajat `HH:00` Suomen paikallisaikana; "tänään Helsingissä" annetaan validoinnille parametrina (selain: `Intl.DateTimeFormat`, Apps Script: `Utilities.formatDate`).
– Perustelu: natiivi `<input type="date">` ei osaa estää sunnuntaita; injektoitu "tänään" tekee validoinnista puhtaan, deterministisen ja täsmälleen samana ajettavan molemmissa ympäristöissä (TP-05). Palaverit (8.00–19.30) eivät koskaan osu kesäajan vaihtotunteihin, joten seinäkelloaritmetiikka on turvallista.

**TP-18 Backend-putki ja idempotenssi.** Järjestys: koko- ja muototarkistus → honeypot ja täyttöaika → Turnstile → idempotenssiavaimen tarkistus → nopeusrajoitus → yhteystiedot → valinnat → palaveriaika → hinnan uudelleenlaskenta → kiintiötarkistus → pyyntötunniste → Okkuvan ilmoitus → asiakkaan vahvistus → vastaus. Selaimen `submissionId` (UUID) + CacheService (6 h) + LockService estävät kaksoislähetykset myös aikakatkaisun jälkeisessä uusinnassa.
– Perustelu: Okkuvan ilmoitus on liiketoimintakriittinen, joten se lähetetään ensin; kiintiö tarkistetaan ennen kumpaakaan viestiä, jotta asiakas ei saa vahvistusta pyynnöstä, joka ei tavoittanut Okkuvaa.

**TP-19 Asiakasvahvistuksessa ei mitään asiakkaan kirjoittamaa – ei myöskään nimeä tai yrityksen nimeä.** Vain kiinteä pohja, luettelon arvot (palvelunimet hinnastosta), palvelimen laskemat hinnat, validoitu aika ja pyyntötunniste.
– Perustelu: OP-10 ja G-T5 – nimi- ja yrityskentät ovat vapaata tekstiä, ja niiden kautta vahvistusta voisi käyttää mielivaltaisen viestin toimittamiseen kolmannelle osapuolelle.

**TP-20 Hinnaston versiointi.** Hinnastolla on versio (`2026-12-v1`). Backend hyväksyy nykyisen ja tarvittaessa välittömästi edellisen version siirtymäajan ja laskee hinnan sillä versiolla, jonka asiakas näki; Okkuvan viesti näyttää version. Tuntematon versio → virhe `CATALOG_VERSION`, ja selain lataa sivun uudelleen ja näyttää ilmoituksen.

**TP-21 Analytiikka: taso 0 julkaisussa, taso 1 vasta päätöksellä; ei GA4:ää.** Taso 0: backend liittää Okkuvan ilmoitukseen henkilötiedottoman liidimetadatan (aloitussivu, polku, polunvaihdot, UTM-lähde) – konversiot mitataan ilman selainseurantaa. Taso 1: evästeetön, EU:ssa isännöity työkalu tarjoajariippumattoman `track()`-rajapinnan takana, oletuksena pois päältä ja käynnistyvä suostumuksella (kytkimellä muutettavissa, jos oikeudellinen arvio toteaa suostumuksen tarpeettomaksi). Vertailu ja tapahtumat: [SEO_ANALYTICS.md](SEO_ANALYTICS.md) §8.

**TP-22 Muu yhteydenotto -sivu käyttää samaa backendia.** `/yhteydenotto` (aiheet: räätälöity videotuotanto, videosarjan sponsorointi, muu asia) lähettää `kind: "contact"`-pyynnön samaan Apps Script -käyttöönottoon samoilla suojauksilla ja kiinteällä vastaanottovahvistuksella. Linkki footerissa (OP-21).

**TP-27 Toisen yrityksen palveluiden poisto bundlessa ryhmätoimintona ja kumottavana.** "Poista verkkosivupalvelut" tyhjentää verkkosivuryhmän (tyyppi, lisäpalvelut, maksutavat, ylläpito); Okkuvan palvelut poistuvat poistamalla UGC- ja yhteistyövalinnat. Ilmoituksessa on "Kumoa" (10 s, myös näppäimistöllä). Sen jälkeen OP-17:n mukainen ilmoitus ja siirtymätarjous.

**TP-28 Maksutavat.** Korttimaksu on valittuna oletuksena, kun verkkokauppa valitaan (0 €/kk, ei maksullinen esivalinta), ja sen voi poistaa. Jos yhtään maksutapaa ei ole valittu, näytetään neutraali huomautus "Maksutavat voi tarkentaa palaverissa" – ei estoa (G-N3).

**TP-29 Monikielisyyden tekninen raja 10 lisäkieltä.** Syöterajaus validointia varten, ei liiketoimintasääntö; muutettavissa hinnaston yhdellä arvolla (G-N2).

**TP-30 Etenemispalkki ja vaihesuojat.** Palkki näkyy vaiheissa 2–4 (`<nav aria-label="Ostopolun vaiheet">`, `aria-current="step"`); etusivulla on staattinen nelivaiheinen ohjeviiva. Valmiit vaiheet ovat linkkejä. Vaiheeseen 4 ilman kelvollisia valintoja → ohjaus (replace) vaiheeseen 3 ja virheyhteenveto.

**TP-31 Onnistumiskuitti.** Onnistuneen lähetyksen jälkeen sessionStorageen tallennetaan kuitti (pyyntötunniste, polku, pyydetty aika, kesto, vahvistuksen tila – ei henkilötietoja), ja valinnat tyhjennetään. `/kiitos` ilman kuittia ohjaa etusivulle.

**TP-32 Lomakkeen kenttäsäännöt.** Yritys 2–120 merkkiä, yhteyshenkilö 2–80, sähköposti ≤ 120 (muototarkistus), puhelin 6–30 merkkiä (numerot, välilyönnit, +, -, sulut; vähintään 6 numeroa), nykyinen sivusto ≤ 200 (http(s) tai pelkkä verkkotunnus, normalisoidaan), viesti ≤ 2 000. Samat säännöt backendissä (TP-05).

**TP-33 Etusivun ohjeviiva.** H1:n alla yksirivinen "1 Valitse palvelu · 2 Tutustu · 3 Kokoa paketti · 4 Varaa palaveri", jotta prosessi on ymmärrettävä ilman käyttöohjeita. Ei hero-osio (R-P1.4).

**TP-34 Pyyntötunniste.** Muoto `OKH-YYMMDD-XXXXX` (Helsingin päiväys + 5 merkkiä Crockford base32), muodostetaan backendissa. Ei sisällä henkilötietoja; näytetään asiakkaalle ja molemmissa viesteissä.

### Laatu, julkaisu ja dokumentaatio

**TP-23 Testausvälineet.** Vitest (yksikkö- ja domain-testit, Apps Scriptin `vm`-hiekkalaatikkotestit), Playwright (E2E desktop + mobiili, tuotantoesikatselu), @axe-core/playwright (WCAG 2.2 AA -tarkistukset), Lighthouse CI -mittaus Starterin `speedtest`-mallilla. Starterin testirunko siirretään soveltuvin osin ([TESTING.md](TESTING.md)).

**TP-24 Tietoturvaotsakkeet meta-tageina.** GitHub Pages ei salli vastausotsakkeita → Content-Security-Policy ja Referrer-Policy `<meta http-equiv>`-tageina; `frame-ancestors` ei toimi metana (jäännösriski kirjattu). Repo ei sisällä salaisuuksia; Turnstilen salainen avain vain Apps Scriptin Script Propertiesissa.

**TP-25 Ympäristöt.** Ennen julkaisua esikatselu GitHub Pagesin projektiosoitteessa (`https://samijturunen01.github.io/<repo>/`) `preview`-tilassa: `noindex`, testi-Turnstile/oma widget-hostname, Apps Scriptin testikäyttöönotto. Tuotanto okkuva.fi:ssä GitHub Environments -hyväksynnällä (`production`, vaadittu hyväksyjä). Julkaisun jälkeen esikatselu tehdään paikallisesti tuotantobuildilla (Starterin `serve-dist`) ja CI:n Playwrightilla ([DEPLOYMENT.md](DEPLOYMENT.md) §3).

**TP-26 Apps Script: erilliset testi- ja tuotantoprojektit.** Testiprojekti kehittäjän omalla Google-tilillä (lähettää vain testiosoitteisiin, hyväksyy localhostin ja esikatselun hostnamen). Tuotantoprojekti Okkuvan tilillä; koska web-sovellus ajetaan "käyttöönoton tekijänä", **käyttöönoton luo ja päivittää Okkuvan tili** (Daniel), koodin voi päivittää editori-oikeuksin `clasp`illa ([EMAIL_BACKEND.md](EMAIL_BACKEND.md) §11).

**TP-35 Fontit.** Itse isännöidyt `@fontsource-variable`-paketit, latinalainen osajoukko (sis. å, ä, ö); vain UI-fontin ensisijainen leikkaus esiladataan; display-fontit ladataan vain teemoissa, joissa niitä käytetään (`font-display: swap`).

**TP-36 Dokumenttirakenne.** Kaikki toimeksiannon 16 Phase 2 -dokumenttia luotiin erillisinä, koska omistajat hyväksyvät ne aihealueittain ja Phase 3:n osavaiheet viittaavat niihin suoraan. Päällekkäisyys estetään viittauksilla: liiketoimintasäännöt vain REQUIREMENTS.md:ssä, päätökset vain tässä tiedostossa, laskenta vain PRICING_ENGINE.md:ssä. Videoiden tekninen toteutus on sijoitettu [REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md):hen (videot ovat referenssimediaa); lisäksi luotiin dokumenttikartta [README.md](README.md) ja staattinen visuaalinen näyte [design/design-board.html](design/design-board.html).

### Phase 2 -korjaukset (14.12.2026)

**TP-37 Etusivun palvelukorttien sisäasettelu (OP-30).** Kortit ovat allekkain kaikilla leveyksillä täysleveinä (max 1 240 px, väli 32 px desktop / 20 px mobiili). **≥ 1024 px:** kortin sisällä tekstisarake 5/12 vasemmalla (brändimerkki, otsikko display-fontilla, kuvaus, chipit, hinta tai bundle-ehdot, toimintavihje "Tutustu … →") ja visuaalinen materiaali 7/12 oikealla – **sama järjestys kaikissa kolmessa kortissa**; korttien korkeus n. 440–520 px. **< 1024 px:** sama sisältö pystysuunnassa (merkki → otsikko → kuvaus → chipit → visuaali → hinta → toimintavihje). Visuaali: Okkuva = kolme pystyvideon posteria puhelinkehyksissä; Hades = asiakastyön kuvakaappaus selain- ja mobiilikehyksessä; Kunnon boosti = Okkuvan kermapaneeli ja Hadesin obsidiaanipaneeli rinnakkain "×"-saumalla (rinnakkain myös mobiilissa kahtena puolikkaana).
– Perustelu: tekstin, hinnan ja toimintavihjeen sama paikka jokaisessa kortissa nopeuttaa kolmen vaihtoehdon silmäilyä ja vertailua (Conversion First); DOM-järjestys teksti ensin → ruudunlukija ja mobiili etenevät samassa järjestyksessä; 1024 px on sama raja kuin konfiguraattorin ja yhteenvedon kahden sarakkeen asettelulla. 1440 × 900 -näkymässä ensimmäinen kortti näkyy kokonaan ja toisen kortin yläreuna kertoo, että vaihtoehtoja on lisää.
– Hylätty: vuorotteleva (zig-zag) asettelu – visuaalisesti vaihteleva, mutta hinta ja toimintavihje vaihtaisivat puolta, mikä hidastaa vertailua; visuaali tekstin yläpuolella myös desktopilla – kortit venyisivät korkeiksi ja hinta jäisi kauas otsikosta; kahden sarakkeen ruudukko – OP-30 kieltää.
– Seuraus: referenssit alkavat desktopilla n. 1 900 px:n kohdalta (ennen n. 950 px); hyväksyttävä, koska OP-30 asettaa palvelukokonaisuudet etusivun pääsisällöksi. Wireframe 01 ja design board §1 päivitetty.

**TP-38 TALOS-havainnollistus (OP-31).** Hades-sivun johdannon jälkeen staattinen kolmivaiheinen kaavio (komponentti `TalosExplainer`): 1 julkaisukortti "Yrityksesi · Facebook-julkaisu" → 2 tunnistetut tiedot (kohdeosio "Aukioloajat", rivit *muuttunut* / *ennallaan*) → 3 sivuston aukioloaikaosio taulukkona **ENNEN | NYT** (ma–pe 10–17 → 9–18, la 10–14 → 10–16, su suljettu → suljettu). Esimerkkiaineisto on keksitty (merkki "Havainnollistava esimerkki – ei asiakastapaus" poistettu, OP-36). Julkaisukortti on neutraali (ei Facebookin käyttöliittymän eikä logon jäljitelmä; Facebook-nimi vain tekstinä). Muutos esitetään tekstinä ja taulukkona – ei pelkkänä värinä tai yliviivauksena (WCAG 1.4.1). Rakenne on valmis myöhempään animaatioon kolmena tilana; `prefers-reduced-motion` → staattinen lopputila. Copy ei lupaa aikarajaa ("heti", "minuuteissa") eikä jokaisen julkaisun päivittymistä ("aina").
– Perustelu: OP-31; R-G12/OP-07 (ei keksittyjä asiakasprojekteja); kuvauksen faktapohja TALOSin dokumentaatiosta @ `ab00626` ([UX_FLOW.md](UX_FLOW.md) §3.2.1): aukioloajat ovat TALOSin julkaisulaajuuden R1 `singleton`-toiminto, tiedot luetaan myös kuvista (R1), epävarmat julkaisut ohitetaan, ulkoasua ja markkinointitekstejä ei muuteta, eikä palvelu takaa julkaisua tietyssä ajassa (TALOS-palvelusopimuksen liite §4).
– Hylätty: oikea asiakasesimerkki – TALOS ei ole tuotannossa (G-TA1), ja nykyiset Hades-referenssisivustot eivät ole Starter-pohjaisia (G-TA4), joten niiden käyttö antaisi väärän kuvan; upotusvertailu – OP-31; video- tai Lottie-animaatio nyt – raskas, eikä vielä tarpeen (animaatio on myöhempi tehtävä).
– Seuraus: wireframe 02b (desktop + mobiili) ja design board §2 päivitetty; animaatio voidaan toteuttaa myöhemmin ilman rakenteen muutosta ([DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) §6.14).

### Phase 3 -toteutuspäätökset (16.12.2026)

**TP-39 Nopeusraja kirjataan vasta onnistuneen ilmoituksen jälkeen.** Apps Script kirjaa sähköpostikohtaisen jäähyn ja laskurit vasta, kun Okkuvan ilmoitus on lähtenyt (myös silloin, kun asiakasvahvistus epäonnistuu).
– Perustelu: EMAIL_BACKEND §6.3 – `MAIL_FAILED`-tilanteessa uusinnan on oltava mahdollinen; jos raja kirjattaisiin ennen lähetystä, välitön uusinta saisi `RATE_LIMITED`-vastauksen 120 s ajan.
– Seuraus: kaksi samanaikaista eri tunnisteella tehtyä pyyntöä samasta osoitteesta voivat molemmat läpäistä jäähyn – hyväksytty, koska Turnstile, globaali 20/h-raja ja idempotenssi rajaavat vaikutuksen.

**TP-40 Koeviesti editorista (`sendTestEmail`).** Apps Script -projektissa on editorista ajettava funktio, joka valtuuttaa scopet ja lähettää molemmat palaveripyyntöpohjat P-B01-esimerkkiaineistolla **vain** osoitteeseen `TO_EMAIL` (otsikossa `[KOEVIESTI]`).
– Perustelu: tuotannon käyttöönotto tehdään Okkuvan tilillä (TP-26) – Daniel voi tarkistaa viestien ulkoasun lähettämättä mitään asiakkaille ja ilman lomaketta.

**TP-41 OG-kuvat Playwrightin Chromiumilla.** `npm run og` renderöi neljä 1200 × 630 PNG-kuvaa (duo, okkuva, hades, boost) HTML-pohjasta brändifonteilla (fontsource, data-URI) ja logoilla; tulos versionhallintaan `public/og/`. `check-dist` tarkistaa, että jokainen `og:image` on olemassa ja oikeankokoinen.
– Perustelu: O9 (ei valokuvia eikä tekoälyä); Playwright on jo kehitysriippuvuus – ei uutta työkalua. sharpin SVG-renderöinti ei käytä itse isännöityjä woff2-fontteja.

**TP-42 Analytiikan sallintalista ja tason 1 adapteri.** `track()` (src/core/analytics) puhdistaa ominaisuudet tapahtumakohtaisella sallintalistalla (SEO_ANALYTICS §8.3: avaimet ja luetteloarvot, kokonaisluvut 0–99) – kaikki muu pudotetaan. Tasolla 0 (`provider: 'none'`) mitään ei lähetetä eikä ladata; tasolle 1 lisätään tarjoajan adapteri `ADAPTERS`-tauluun, ja lähetys vaatii tuotantobuildin, adapterin ja suostumuksen (`requireConsent`, oletus true).
– Perustelu: TP-21, §8.4 (sallintalista estää henkilötiedot rakenteellisesti, ei vain kuvioilla).
– Seuraus: tarjoajaa ei ole valittu (G-N10); sen valinta ja oikeudellinen arvio ovat omistajien päätöksiä.

**TP-43 Etusivun palvelukortti: venytetty otsikkolinkki.** Kortin ainoa linkki on otsikossa, ja sen `::after`-pseudoelementti kattaa koko kortin; linkin nimi = otsikko + näkyvä toimintavihje "Tutustu …" (`aria-labelledby`), kuvaus ja hinta `aria-describedby`. Fokusrengas piirretään kortille (`:has(:focus-visible)`), hover luetaan liikkumattomasta `<li>`-kääreestä.
– Perustelu: aiempi koko kortin kattava `<a>` + `aria-labelledby` (vain otsikko) rikkoi WCAG 2.5.3:n (Label in Name, axe `label-content-name-mismatch`): näkyvä teksti ei sisältynyt nimeen. TP-37:n vaatimukset säilyvät – koko kortti on yksi linkki ja yksi sarkainpysähdys, sisällä ei muita interaktiivisia elementtejä.
– Hylätty: nimi koko kortin sisällöstä (n. 200 merkin linkkinimi ruudunlukijan linkkilistassa).

**TP-44 Reitin CSS prerenderöityyn HTML:ään ja mittasovitetut varafontit.** Prerender lukee Viten manifestista sivun lähdetiedoston (`PAGE_FILES`) CSS:n ja staattiset importit ja lisää ne sivun `<head>`iin (`stylesheet` + `modulepreload`); manifest poistetaan dististä. Display-fonteille määritellään varafontit `size-adjust`- ja `ascent/descent-override`-arvoilla, jotka on mitattu selaimessa (Bricolage → esiladattu Hanken Grotesk 101,6 %; Fraunces → Georgia 102,7 % / kursiivi 97 %).
– Perustelu: Lighthouse mobiili (etusivu) CLS 0,58 ja LCP 3,8 s – laiskasti ladatun sivun CSS saapui vasta JS-chunkin mukana, ja fonttien vaihto siirsi kortteja. Korjauksen jälkeen Performance 100, LCP 0,9 s, CLS 0.
– Hylätty: `font-display: optional` (brändifontti jäisi hitaalla yhteydellä kokonaan näkymättä ensikäynnillä); display-fonttien esilataus (lisää ~160 kt kriittiselle polulle).
