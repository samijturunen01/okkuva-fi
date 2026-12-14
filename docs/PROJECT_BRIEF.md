# Okkuva × Hades Design – Project Brief

> **Päivitetty Phase 2:ssa 14.12.2026** omistajien päätöksillä (ks. [DECISIONS.md](DECISIONS.md) §1). Alkuperäinen: Phase 1, 14.12.2026.
> Tarkat vaatimukset, hinnat ja säännöt: [REQUIREMENTS.md](REQUIREMENTS.md). Vaiheet: [ROADMAP.md](ROADMAP.md). Dokumenttikartta: [README.md](README.md).

## 1. Tavoite

Rakennetaan kokonaan uusi, premium-tasoinen verkkosivusto, joka yhdistää **Okkuvan digimarkkinointipalvelut** ja **Hades Designin verkkosivupalvelut** domainiin **okkuva.fi**.

Sivusto ei ole perinteinen yrityssivusto vaan **digitaalinen myyjä – ohjattu palvelukonfiguraattori (Guided Selling Platform)**, joka

1. auttaa asiakasta tunnistamaan tarvitsemansa palvelut,
2. esittelee palveluiden hyödyt,
3. rakentaa asiakkaalle palvelukokonaisuuden,
4. näyttää hinnan reaaliaikaisesti ja
5. ohjaa asiakkaan pyytämään **maksutonta, sitoumuksetonta myyntipalaveria** (Microsoft Teams).

**Periaate: Conversion First. Premium Design Always.**

## 2. Liiketoimintakonsepti

| Polku | Brändi | Sisältö | Palaverin kesto |
|---|---|---|---|
| 1. Okkuva – Digimarkkinointi | Okkuva | UGC-markkinointivideot (1/3/5 videota) ja/tai kaupallinen yhteistyö Danielin somekanavilla (yrityshaastattelu, kohde-esittely) | 30 min |
| 2. Hades Design – Verkkosivut | Hades Design | Yksi- tai monisivuiset verkkosivut, lisäpalvelut, verkkokaupan maksutavat, valinnainen ylläpito (sis. hosting ja automaattiset Facebook-päivitykset) | 60 min |
| 3. Kunnon boosti bundle – Okkuva × Hades Design | Molemmat | Hades Designin verkkosivut + vähintään yksi Okkuvan palvelu, −20 % kaikista kertaluonteisista hankinnoista | 90 min |

**Kaikki palvelut ovat normaalisti valittavissa** – ei "tulossa"- tai pilottimerkintöjä. Toimitusvalmiuden riippuvuudet (esim. TALOSin Meta App Review, ajanvarausalusta, verkkokauppa- ja maksuintegraatiot) seurataan sisäisesti julkaisun hyväksymiskriteereinä ([DEPLOYMENT.md](DEPLOYMENT.md) §6). Asiakasprojekteja tai tuotantokäyttöä ei väitetä ilman todennusta.

Asiakas ei maksa sivustolla mitään eikä tee sitovaa tilausta. Sivuston konversiotapahtuma on **palaveripyyntö**: siitä lähtee automaattinen ilmoitus Okkuvan Gmailiin ja vastaanottovahvistus asiakkaalle. Kaikki hinnat ilmoitetaan ilman arvonlisäveroa (B2B).

## 3. Nelivaiheinen ostopolku

1. **Etusivu** – kolme suurta visuaalista palvelukokonaisuutta allekkain kaikilla näyttöleveyksillä (Okkuva → Hades Design → Kunnon boosti; OP-30) ja vasta niiden jälkeen referenssit kategorioittain. Ei header-navigaatiota, ei hero-osiota, ei yritys- tai henkilöesittelyä; minimalistinen footer.
2. **Palveluihin tutustuminen** – polkukohtainen näkymä: mitä palvelu on, kenelle se sopii, hyödyt, mitä asiakas saa, relevantit työnäytteet ja referenssit.
3. **Palvelukonfiguraattori** – valittavat palvelukortit, määrät, lisäpalvelut, ehdolliset valinnat, reaaliaikainen hinta, bundle-alennus, ristiinmyynti.
4. **Yhteenveto ja palaveripyyntö** – hintaerittely, yhteystiedot, päivä ja kellonaika, "Varaa maksuton palaveri"; erillinen onnistumisnäkymä.

Suunnitelma: [UX_FLOW.md](UX_FLOW.md), [WIREFRAMES.md](WIREFRAMES.md).

## 4. Brändilinjaus

- Yhtenäinen Design System kolmella teemalla: **yhteinen** (etusivu, Kunnon boosti), **Okkuva** (vaalea, lämmin) ja **Hades Design** (tumma obsidiaani). Brändejä ei pakoteta samanlaisiksi; yhdistävät elementit ovat lämmin oranssi aksentti ja yhteinen liikekieli. Kunnon boosti -polussa molempien brändien pinnat näkyvät rinnakkain.
- Kieli suomi. Ei tekoälyllä generoituja kuvia. Saavutettavuustavoite WCAG 2.2 AA.
- Toteutus: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Phase 1:n havainnot: [BRAND_AUDIT.md](BRAND_AUDIT.md).

## 5. Domainit ja olemassa olevat sivustot

| Kohde | Päätös |
|---|---|
| **okkuva.fi** | Uusi yhteinen sivusto korvaa nykyisen Danielin henkilöbrändisivuston kokonaan. Vanhat URL:t käsitellään sisältökohtaisesti ([SEO_ANALYTICS.md](SEO_ANALYTICS.md) §4). |
| **hadesdesign.fi** | Säilyy erillisenä sivustona. Ei uudelleenohjausta eikä muutoksia tässä projektissa. Hinnaston yhdenmukaistaminen on erillinen myöhempi tehtävä. |
| TALOSin tietosuoja- ja poisto-ohje-URL:t (hadesdesign.fi) | Säilyvät ennallaan. |
| Danielin henkilöbrändi | Ei henkilöbrändisivua, blogia eikä portfoliota. Daniel näkyy palveluiden toteuttajana, kaupallisten yhteistöiden julkaisijana ja UGC-videoiden esiintyjänä. |

## 6. Toimijat ja vastuut

| Toimija | Rooli | Lähde |
|---|---|---|
| Okkuva (Daniel, perustaja) | Digimarkkinointi, videot, kaupalliset yhteistyöt; okkuva.fi-domainin haltija; **vastaa asiakasviestinnästä**, vastaanottaa kaikki yhteydenotot (okkuvalle@gmail.com) ja **lähettää Teams-kutsut manuaalisesti**; välittää tarvittavat tiedot Hades Designille | `okkuva/src/data/site.js` @ 83e1b82; omistajan päätös 14.12.2026 |
| Hades Design (Sami Turunen, perustaja ja toimitusjohtaja; toiminimi) | Verkkosivut, ylläpito, TALOS; **laskuttaa Kunnon boosti bundlen** | `hadesdesign/src/data/business.ts` @ 61cec99; omistajan päätös 14.12.2026 |

Avoimet (eivät estä suunnittelua tai toteutusta, **estävät tuotantojulkaisun**): rekisterinpitäjän määrittely sekä bundlen sopimusosapuoli ja yritysten välinen laskutusjärjestely ([GAP_ANALYSIS.md](GAP_ANALYSIS.md) G-L1).

## 7. Tekninen lähtökohta

React + Vite + TypeScript, GitHub, GitHub Pages, GitHub Actions, Google Apps Script (Okkuvan nykyinen Gmail-tili), Cloudflare Turnstile. Starteria hyödynnetään teknisenä viitemateriaalina, ei sivupohjana. Arkkitehtuuri pidetään siirrettävänä toiseen staattiseen hostingiin. Kuvaus: [ARCHITECTURE.md](ARCHITECTURE.md).

## 8. Rajaukset

- Uusi sivusto rakennetaan **omana projektinaan**. Vanhojen sivustojen lähdekoodia ei yhdistetä, eikä Starteria muokata.
- `C:\VERKKOSIVUT\Prompt.md` (Master Prompt) **ei** määrittele tämän sivuston rakennetta tai ilmettä.
- Vanhat Hermes-, Apollo- ja Zeus-paketit ja vanhat hinnastot eivät ole voimassa.
- Ei ajanvarausjärjestelmää, varaustietokantaa, käyttäjätilejä, hallintapaneelia, kalenterisynkronointia, Teams/Outlook-integraatiota eikä maksujärjestelmää. Hades Designin asiakkaille myytävää ajanvarausalustaa ei integroida sivustoon.
- Ei Google Sheets -tallennusta eikä maksullista Google Workspacea alkuvaiheessa.
