# okkuva.fi – julkaisulista

> Tilanne 29.12.2026. Tämä lista kokoaa kaiken, mitä tarvitaan ennen kuin uusi sivusto siirtyy osoitteeseen **okkuva.fi** ja **hadesdesign.fi** ohjataan sinne. Tarkemmat taustat: [DEPLOYMENT.md](DEPLOYMENT.md) ja [apps-script/README.md](../apps-script/README.md).
>
> **Roolit:** *Sami* = Hades Design, *Daniel* = Okkuva (okkuvalle@gmail.com), *Claude* = tekninen toteutus tällä koneella. Kirjautumiset Googleen ja Cloudflareen tekee aina Sami tai Daniel itse – salasanoja tai salaisia avaimia ei lähetetä chattiin.

## Valmiina

- [x] Sivusto valmis ja testattu (213 yksikkötestiä, 179 selaintestiä vihreänä 29.12.2026)
- [x] Esikatselu: <https://samijturunen01.github.io/okkuva-fi/>
- [x] Referenssien käyttöoikeudet vahvistettu, kaikki 11 näkyvät tuotannossa (J13)
- [x] DNS valmiina: okkuva.fi ja www.okkuva.fi osoittavat jo GitHub Pagesiin – DNS-muutoksia ei tarvita okkuva.fi:lle

## 1. Ajanvarauslomake toimintaan

Lomake ei vielä lähetä mitään. Tarvitaan roskapostisuoja (Cloudflare Turnstile) ja lähetyspalvelu (Google Apps Script Okkuvan tilillä).

### 1A. Cloudflare-avain (Sami, n. 5 min)

Tällä yhdellä avaimella Claude luo Turnstile-suojauksen ja tekee hadesdesign.fi-ohjauksen (kohta 4).

1. Cloudflare → oikea yläkulma → **My Profile → API Tokens → Create Token → Create Custom Token**.
2. Nimi: `okkuva-fi-julkaisu`. Oikeudet (Permissions):
   - **Account · Turnstile · Edit**
   - **Zone · DNS · Edit**
   - **Zone · Single Redirect · Edit** (vanhemmissa näkymissä *Dynamic Redirect*)
3. Zone Resources: **Include · Specific zone · hadesdesign.fi**. Voimassaolo esim. 31.1.2027 asti.
4. **Create Token** → kopioi avain.
5. Account ID: Cloudflaren etusivu → hadesdesign.fi → oikean reunan *API*-laatikko → **Account ID**.
6. Tallenna Muistiolla tiedosto `C:\Users\samit\.hades-design\cloudflare.env` (ei projektikansioon):
   ```
   CLOUDFLARE_API_TOKEN=avain-tähän
   CLOUDFLARE_ACCOUNT_ID=tili-id-tähän
   ```
7. Kerro Claudelle "avain tallennettu" – älä liitä avainta chattiin.

Claude luo tämän jälkeen näkymättömän Turnstile-widgetin (domainit okkuva.fi, www.okkuva.fi, samijturunen01.github.io). **Salainen avain** kopioituu leikepöydälle – Sami välittää sen Danielille kohtaan 1B.5 (esim. puhelimella, ei sähköpostilla).

### 1B. Lähetyspalvelu (Daniel okkuvalle@gmail.com -tilillä, n. 15 min)

1. <https://script.google.com> → **Uusi projekti** → nimeksi `okkuva-fi lomake`.
2. **Projektin asetukset** (rataskuvake): aikavyöhyke *(GMT+02:00) Helsinki*, ruksi *Näytä appsscript.json-manifestitiedosto*.
3. **Koodin vienti** – valitse toinen:
   - **Helpompi:** Daniel jakaa projektin Samille muokkaajaksi (*Jaa*-painike). Sami kirjautuu tällä koneella clasp-työkaluun omalla Google-tilillään, ja Claude vie koodin projektiin.
   - **Käsin:** kopioi `apps-script`-kansion tiedostot `Code.js`, `Config.js`, `RateLimit.js`, `Templates.js`, `generated/Core.js` ja `appsscript.json` editoriin (Claude antaa ne valmiina).
4. Kopioi projektin **Skriptin tunnus** (Projektin asetukset → Tunnukset) Claudelle – se ei ole salainen.
5. **Projektin asetukset → Skriptin ominaisuudet → Lisää:**

   | Ominaisuus | Arvo |
   |---|---|
   | `MODE` | `production` |
   | `TO_EMAIL` | `okkuvalle@gmail.com` |
   | `ALLOWED_HOSTNAMES` | `okkuva.fi,www.okkuva.fi,samijturunen01.github.io` |
   | `TURNSTILE_SECRET` | Turnstilen salainen avain (kohta 1A) |

6. Editorissa valitse funktio **`sendTestEmail`** → **Suorita** → hyväksy käyttöoikeudet. Kaksi koeviestiä saapuu osoitteeseen okkuvalle@gmail.com – tarkista, että ne näyttävät hyviltä.
7. **Ota käyttöön → Uusi käyttöönotto → Verkkosovellus**: *Suorita käyttäjänä:* **Minä**, *Käyttöoikeus:* **Kuka tahansa** → **Ota käyttöön**.
8. Lähetä **verkkosovelluksen URL** Claudelle (päättyy `/exec`).

### 1C. Kytkentä ja testi (Claude + Sami)

- [ ] Claude tarkistaa `URL?health=1` (hinnastoversio ja koodin tunniste vastaavat sivustoa)
- [ ] Claude asettaa GitHubiin `FORM_ENDPOINT` ja `TURNSTILE_SITE_KEY` → esikatselu päivittyy
- [ ] Sami tekee esikatselussa **yhden oikean palaveripyynnön** omalla sähköpostillaan
- [ ] Daniel saa pyynnön osoitteeseen okkuvalle@gmail.com; Sami saa vastaanottovahvistuksen
- [ ] Hinnat viestissä = sivuston yhteenveto

## 2. Omistajien päätökset (julkaisukriteerit)

Sivusto ei mene tuotantoon, ennen kuin jokainen kova kriteeri on kuitattu **ok** tai tietoisesti **ohitettu** (kirjataan nimellä ja päivämäärällä `release-checklist.json`-tiedostoon). Vastaa Claudelle esimerkiksi "J4 ok, J12 ohitetaan".

| # | Mitä päätetään | Nyt | Mitä tarvitaan | Vastaa |
|---|---|---|---|---|
| J1 | Kuka on palaveripyyntöjen rekisterinpitäjä; kuka laskuttaa Kunnon boosti -kaupat | avoin | Okkuva, Hades Design vai molemmat | Sami + Daniel |
| J2 | Tietosuojaseloste hyväksytty; kuinka kauan pyyntöviestejä säilytetään | luonnos valmis | säilytysaika (esim. 12 kk) ja hyväksyntä | Sami + Daniel |
| J3 | Okkuvan virallinen nimi alatunnisteeseen | "Okkuva", Y-tunnus 3457728-9 | onko tämä virallinen nimi (esim. toiminimi) | Daniel |
| J4 | GitHub Pagesin käyttöehtojen riski yrityssivustolle hyväksytty | avoin | ok / ohitetaan | Sami |
| J5 | Palvelukuvausten tekstit hyväksytty | tekstit tarkistettu esikatselussa | ok | Sami + Daniel |
| J6 | Danielin somekanavat | Instagram asetettu | **Facebook- ja TikTok-osoitteet** | Daniel |
| J7 | Jokainen myytävä palvelu voidaan toimittaa (Facebook-automaatio, ajanvaraus, verkkokauppa, maksut) | avoin | vahvistus | Sami |
| J8 | Peruste "Suosittu"-merkinnälle (Monisivuiset) | avoin | yksi lause, esim. "valituin vaihtoehto asiakkaillamme" | Sami |
| J9 | Danielin Teams-tili voi kutsua ulkopuolisia osallistujia | avoin | Daniel kokeilee kutsua ulkopuolista osoitetta | Daniel |
| J10 | Okkuvan Google-tilillä kaksivaiheinen tunnistus; Apps Script käyttöönotettu | avoin | 2FA päällä + kohta 1B | Daniel |
| J11 | Turnstile-suojaus tuotannossa | avoin | kohta 1A | Sami / Claude |
| J12 | Okkuvan logo riittävän laadukas (nyt jäljitetty versio) | avoin | ok / ohitetaan | Daniel |
| J13 | Referenssien oikeudet | **ok 29.12.2026** | – | – |
| J14 | Testit, Lighthouse ja saavutettavuus vihreänä | testit vihreänä 29.12. | Claude ajaa uudelleen julkaisupäivänä | Claude |
| J15 | Googlen lähetyskiintiöt ja GitHub Pagesin rajat tarkistettu julkaisuviikolla | avoin | Claude tarkistaa julkaisupäivänä | Claude |

## 3. Julkaisupäivä

Ajankohta: arkiaamu, kun liikennettä on vähän. Koko siirto vie noin tunnin, josta HTTPS-varmenteen odottelu on suurin osa.

1. [ ] Kohdat 1 ja 2 valmiina; Sami antaa kirjallisen julkaisuluvan (päivä ja kellonaika).
2. [ ] Claude: testit, Lighthouse ja saavutettavuus vielä kerran (J14), kiintiöt (J15).
3. [ ] Claude: vanhasta repositoriosta `samijturunen01/okkuva` poistetaan okkuva.fi-osoite (vanha sivusto ja sen lomake säilyvät palautusta varten).
4. [ ] Claude: uuden repositorion asetukset tuotantoon (`SITE_MODE=production`, `SITE_URL=https://okkuva.fi/`, `BASE_PATH=/`) ja okkuva.fi liitetään uuteen repositorioon.
5. [ ] Odotetaan HTTPS-varmennetta (yleensä minuutteja, enintään noin tunti) → **Enforce HTTPS** päälle.
6. [ ] Claude julkaisee tuotantoversion; Sami hyväksyy julkaisun GitHubissa, jos se kysyy hyväksyntää.
7. [ ] Tarkistus: etusivu, /digimarkkinointi, /verkkosivut, /kunnon-boosti; www.okkuva.fi → okkuva.fi; vanhat osoitteet ohjautuvat; sitemap.xml ja robots.txt.
8. [ ] **Yksi oikea palaveripyyntö** okkuva.fi:ssä → Daniel saa pyynnön, lähettäjä saa vahvistuksen.
9. [ ] `ALLOWED_HOSTNAMES` (Daniel): poistetaan `samijturunen01.github.io` → `okkuva.fi,www.okkuva.fi`.
10. [ ] Kohta 4: hadesdesign.fi-ohjaus.
11. [ ] Google Search Console: uusi sitemap ja etusivun URL-tarkistus (Sami tai Daniel, jos okkuva.fi on Search Consolessa).

Huom: julkaisun jälkeen esikatseluosoite github.io/okkuva-fi ohjautuu okkuva.fi:hin – erillistä julkista esikatselua ei enää ole.

## 4. hadesdesign.fi → okkuva.fi

Tehdään vasta, kun okkuva.fi näyttää uuden sivuston (muuten ohjaus veisi vanhalle sivustolle). Claude tekee tämän Cloudflare-avaimella (kohta 1A):

1. [ ] hadesdesign.fi ja www.hadesdesign.fi välityspalvelimen kautta (Cloudflaren *Proxied*, oranssi pilvi).
2. [ ] Pysyvä ohjaus (301): kaikki hadesdesign.fi- ja www.hadesdesign.fi-osoitteet → `https://okkuva.fi/verkkosivut`.
3. [ ] Tarkistus: <https://hadesdesign.fi>, <https://www.hadesdesign.fi> ja jokin vanha alasivu ohjautuvat okkuva.fi/verkkosivut-sivulle.
4. [ ] Sivuston alatunnisteen ja hakukonetietojen hadesdesign.fi-linkki korvataan (ei kehää).
5. [ ] Vanha `hadesdesign`-repositorio jätetään paikalleen 4 viikoksi palautusta varten.

## 5. Ensimmäinen viikko

- [ ] Daniel: tulevatko pyynnöt perille (Gmail + Apps Scriptin *Suoritukset*-näkymä)
- [ ] Search Console: 404-virheet ja indeksointi
- [ ] 4 viikon jälkeen: vanhat repositoriot `okkuva` ja `hadesdesign` arkistoidaan (erillisellä luvalla)

## 6. Jos jotain menee pieleen

- **Sivusto rikki:** okkuva.fi siirretään takaisin vanhaan repositorioon (minuutteja) – vanha sivusto ja sen lomake ovat ennallaan.
- **Lomake ei toimi:** Apps Scriptin *Hallinnoi käyttöönottoja* → edellinen versio, tai sivusto näyttää virheen yhteydessä sähköpostiosoitteen.
- **hadesdesign.fi-ohjaus väärin:** Cloudflaren ohjaussääntö pois päältä ja DNS-tietueet takaisin harmaalle pilvelle.
