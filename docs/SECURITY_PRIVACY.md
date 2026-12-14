# Tietoturva ja tietosuoja

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Liittyvät: [EMAIL_BACKEND.md](EMAIL_BACKEND.md) (backendin suojaukset), [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) §5 (selaintallennus), [SEO_ANALYTICS.md](SEO_ANALYTICS.md) §8 (analytiikka).
> Tämä dokumentti ei ole oikeudellinen lausunto. Rekisterinpitäjän määrittely (G-L1) ja tietosuojaselosteen lopullinen teksti hyväksytetään omistajilla ennen julkaisua.

## 1. Suojattavat kohteet

1. Asiakkaiden henkilötiedot palaveripyynnöissä ja yhteydenotoissa.
2. Hinnoittelun eheys (asiakkaalle ja Okkuvalle näkyvä hinta on oikea).
3. Okkuvan Gmail-tilin maine ja lähetyskiintiö (vahvistusviestejä ei voi käyttää roskapostiin).
4. okkuva.fi-domain ja julkaisuketju (GitHub, Cloudflare, Google-tili).
5. Kävijöiden yksityisyys (ei tarpeetonta seurantaa).

## 2. Uhkamalli

| # | Uhka | Vektori | Vaikutus | Hallintakeino | Jäännösriski |
|---|---|---|---|---|---|
| T1 | Hinnan manipulointi | muokattu pyyntö | väärä hinta viestissä | backend laskee hinnan uudelleen jaetulla ytimellä; poikkeama → `PRICE_CHANGED` (TP-05) | ei |
| T2 | Bottien roskapyynnöt | automatisoidut POSTit | Okkuvan postilaatikko täyttyy, kiintiö kuluu | Turnstile (action + hostname), honeypot, täyttöaika, nopeusrajat | pieni |
| T3 | Vahvistusviestin väärinkäyttö | uhrin osoite lomakkeeseen | roskaposti/häirintä Okkuvan nimissä | kiinteä pohja ilman asiakkaan tekstiä (TP-19), 3 / 6 h / osoite, Turnstile, "jos et lähettänyt…" -lause | pieni |
| T4 | Otsakeinjektio | rivinvaihdot kentissä | viestin väärentäminen | MailApp-API (ei raakaotsakkeita), otsikon siivous, `replyTo` vain validoitu osoite | ei |
| T5 | HTML-injektio Okkuvan viestiin | kenttien sisältö | harhaanjohtava viesti Danielille | kaikki dynaaminen sisältö escapetaan, linkit vain tekstinä | ei |
| T6 | Kiintiön tyhjentäminen (DoS) | toistuvat kelvolliset pyynnöt | aidot pyynnöt eivät mene läpi | globaali 20/h, kiintiön esitarkistus, varaviesti sähköpostiosoitteella | pieni |
| T7 | Salaisuuden vuoto | repo, lokit, dokumentaatio | Turnstilen ohitus | salaisuudet vain Script Propertiesissa, `check-secrets` (S14), lokit ilman arvoja | ei |
| T8 | XSS sivustolla | URL-parametrit, referenssidata | istunnon kaappaus ei mahdollinen (ei kirjautumista), mutta sivun väärentäminen | React-escape, ei `dangerouslySetInnerHTML`:ia (lint-sääntö; poikkeus JSON-LD `<`-escapella), tiukka `script-src`, URL-koodekin sallintalista | pieni |
| T9 | Toimitusketju | npm-paketti, GitHub Action | haitallinen koodi buildissa | vähän riippuvuuksia (3 ajonaikaista), `npm ci` lukitusta vasten, `npm audit` CI:ssä, Dependabot, kolmannen osapuolen actionit SHA-kiinnitettyinä | pieni |
| T10 | Tilien kaappaus | GitHub, Google, Cloudflare | sivuston tai postien haltuunotto | 2FA kaikilla tileillä, `main`-haaran suojaus, `production`-ympäristön hyväksyjä, vähimmät oikeudet | pieni |
| T11 | Domainin kaappaus siirrossa | custom domain hetkellisesti vapaana | kolmas osapuoli julkaisee okkuva.fi:hin | okkuva.fi **vahvistetaan GitHub-tilin domainiksi** ennen siirtoa, siirto yhdessä istunnossa ([DEPLOYMENT.md](DEPLOYMENT.md) §5) | erittäin pieni |
| T12 | Clickjacking | sivu kehyksessä | vähäinen (ei kirjautuneita toimintoja) | `frame-ancestors` ei toimi meta-tagina → hyväksytty jäännösriski; korjattavissa Cloudflare-proxylla | pieni |
| T13 | Henkilötiedot analytiikkaan | tapahtumaparametrit, URL | tietosuojaloukkaus | taso 0 oletuksena; tasolla 1 sallintalista ja testit | ei |
| T14 | Henkilötiedot selaimeen | tallennus | tiedot jäävät jaetulle laitteelle | yhteystiedot vain muistissa; tallennustesti | ei |
| T15 | Avoin uudelleenohjaus | vanhat polut | huijauslinkit okkuva.fi:n nimissä | ohjauskohteet staattisia, buildissa kiinteät | ei |
| T16 | Gmail-tilin vuoto | kaappaus | kaikki liidit paljastuvat | 2FA, säilytysaika (G-N4), ei Sheets-kopiota | pieni |
| T17 | Haitalliset linkit asiakkaan viestissä | vapaa viesti | Danielin tietojenkalastelu | viesti näytetään escapettuna tekstinä; ei automaattista linkitystä HTML-versiossa | pieni (Gmailin oma suodatus) |

## 3. Repositorio ja salaisuudet

- Repositorio on **julkinen** (TP-01): kaikki koodi, hinnasto ja Apps Script -lähde ovat nähtävissä. Tämä on hyväksyttävää, koska turvallisuus ei perustu salassapitoon: hinnat ovat julkisia, backend validoi kaiken ja salaisuudet ovat repositorion ulkopuolella.
- Salaisuudet: `TURNSTILE_SECRET` (Apps Script Script Properties), clasp- ja Cloudflare-tunnukset (kehittäjän koneella). GitHub Actions ei tarvitse salaisuuksia buildiin.
- `check-secrets` (S14) ajetaan CI:ssä ja ennen julkaisua repoon ja `dist`iin; `.gitignore` sisältää `.env*`, `.clasprc.json`, `media-src/`.
- Sähköpostiosoite okkuvalle@gmail.com on julkinen yhteystieto (näkyy footerissa ja virheviesteissä).

## 4. Selaimen tietoturva

GitHub Pages ei salli omia vastausotsakkeita → turvakäytännöt `<meta>`-tageina (TP-24):

```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' https://challenges.cloudflare.com;
  frame-src https://challenges.cloudflare.com;
  connect-src 'self' https://script.google.com https://script.googleusercontent.com;
  img-src 'self' data:;
  media-src 'self';
  font-src 'self';
  style-src 'self' 'unsafe-inline';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  upgrade-insecure-requests">
<meta name="referrer" content="strict-origin-when-cross-origin">
```

- `script-src` on tiukka (ei inline-skriptejä; teema tulee prerenderöidystä HTML-attribuutista, ei skriptistä). `style-src 'unsafe-inline'` sallitaan Turnstile-widgetin ja dynaamisten CSS-muuttujien vuoksi – tyyli-injektion riski on vähäinen.
- `MEDIA_BASE_URL` tai tason 1 analytiikka lisää vastaavat lähteet `media-src`/`connect-src`/`script-src`-listoille buildissa (konfiguraatiosta).
- HTTPS pakotetaan GitHub Pagesin "Enforce HTTPS" -asetuksella. HSTS-otsaketta, `X-Frame-Options`ia ja `frame-ancestors`ia ei voi asettaa → jäännösriski (T12); valinnainen myöhempi parannus Cloudflare-proxylla (vaatii DNS-muutoksen ja luvan).
- Ulkoiset linkit `rel="noopener noreferrer"`.

## 5. Selaintallennus

| Mekanismi | Käyttö | Henkilötietoja | Suostumus |
|---|---|---|---|
| sessionStorage `okh:config:v1`, `okh:receipt:v1`, `okh:origin:v1` | valintojen säilytys, kuitti, alkuperämetatieto | ei | ei tarvita – välttämätön käyttäjän pyytämän palvelun (konfiguraattori ja sen jatkuvuus) toteuttamiseksi; kuvataan selosteessa |
| localStorage `okh:consent:v1` | vain tason 1 analytiikan suostumusvalinta (jos käytössä) | ei | valinnan tallentaminen on välttämätöntä |
| Evästeet | **ei sivuston omia evästeitä** | – | – |
| Turnstile | Cloudflaren botintorjunta lomakkeen käytön yhteydessä | Cloudflaren käsittelemät tekniset tiedot | välttämätön tietoturvalle; kuvataan selosteessa (Cloudflare Turnstile Privacy Addendum) |

Yhteystietoja ei tallenneta selaimeen missään muodossa (R-X3).

## 6. Tietosuoja

### 6.1 Henkilötietoinventaario

| Tieto | Tarkoitus | Missä käsitellään | Säilytys |
|---|---|---|---|
| Yrityksen nimi, yhteyshenkilö, sähköposti, puhelin, nykyiset sivut | palaveripyynnön käsittely, yhteydenotto, tarjous | selaimen muisti → Apps Script (vain ajonaikaisesti) → Okkuvan Gmail; asiakkaan oma postilaatikko | Gmailissa omistajien päättämän ajan (**G-N4**, ei vielä määritelty) |
| Vapaa viesti | sama | sama; **ei** asiakasvahvistukseen | sama |
| Palveluvalinnat, hinnat, pyydetty aika | sama | sessionStorage (välilehti), Apps Script, Gmail | sessionStorage: välilehden ajan; Gmail: G-N4 |
| Alkuperämetatieto (aloitussivu, viittaava verkkotunnus, UTM) | markkinoinnin tuloksellisuus (taso 0) | sessionStorage → Gmail | sama |
| Hashattu sähköpostiosoite | nopeusrajoitus | Apps Script CacheService | ≤ 6 h |
| IP-osoite, selaintiedot | palvelun toimitus ja tietoturva | GitHub Pages (lokit), Cloudflare (Turnstile), Google (Apps Script) | palveluntarjoajien käytäntöjen mukaan |

Daniel välittää Hades Designille vain verkkosivu- ja bundle-pyyntöjen käsittelyyn tarvittavat tiedot (OP-09, OP-10) – tämä vastaanottajaryhmä kuvataan selosteessa.

### 6.2 Rekisterinpitäjä (G-L1) – arkkitehtuuri ei riipu valinnasta

Vaihtoehdot: Okkuva (vastaanottaa ja käsittelee kaikki pyynnöt), Hades Design, tai yhteisrekisterinpitäjät (sopimus vastuunjaosta). Rekisterinpitäjän tiedot ovat `site.config.ts`:n `privacy.controller`-asetus, josta tietosuojaseloste, footer ja JSON-LD:n `publisher` generoidaan (Starter S25). Ratkaisu tarvitaan **ennen tuotantojulkaisua ja ennen ensimmäistä oikeaa palaveripyyntöä**; testikäyttö tehdään testiosoitteilla.

### 6.3 Tietosuojaselosteen sisältörunko (`/tietosuojaseloste`)

1. Rekisterinpitäjä ja yhteystiedot (G-L1, G-L2).
2. Mitä tietoja kerätään (6.1) ja mistä.
3. Käsittelyn tarkoitukset ja oikeusperusteet (rekisterinpitäjä päättää; tyypillisesti sopimusta edeltävät toimet rekisteröidyn pyynnöstä ja oikeutettu etu B2B-yhteydenpidossa).
4. Vastaanottajat: Okkuva, Hades Design (välitetyt tiedot), käsittelijät Google (Gmail, Apps Script), Cloudflare (Turnstile), GitHub (hosting).
5. Siirrot EU:n ulkopuolelle ja suojakeinot (palveluntarjoajien sopimusehdot / tietosuojakehykset).
6. Säilytysajat (G-N4).
7. Selaintallennus (§5) – ei evästeitä; sessionStorage-avainten tarkoitus.
8. Analytiikka (taso 0 kuvaus; taso 1 vain jos otetaan käyttöön).
9. Rekisteröidyn oikeudet ja yhteydenotto (okkuvalle@gmail.com), valitusoikeus tietosuojavaltuutetulle.
10. Päivityspäivä ja versio.

Selosteen teksti generoidaan konfiguraatiosta ja buildin todellisista integraatioista (Starter S25), jotta se ei voi jäädä jälkeen esim. analytiikan käyttöönotosta. hadesdesign.fi:n TALOS-seloste on erillinen eikä sitä muuteta (OP-03).

### 6.4 Periaatteet

- **Minimointi:** vain R-M9/R-M10:n kentät; valinnaiset kentät aidosti valinnaisia.
- **Ei profilointia** eikä kolmannen osapuolen markkinointiseurantaa.
- **Läpinäkyvyys:** lomakkeen yhteydessä lyhyt informaatio + linkki selosteeseen (ei suostumusruutua, koska käsittely ei perustu suostumukseen – rekisterinpitäjä vahvistaa).
- **Asiakasvahvistus ei paljasta mitään asiakkaan syöttämää** (TP-19).

## 7. Tilit ja pääsynhallinta

| Tili | Vaatimus |
|---|---|
| GitHub `samijturunen01` | 2FA; okkuva.fi vahvistettu domain; `main`-haaran suojaus (PR + CI pakollinen); `production`-ympäristö: vaadittu hyväksyjä |
| Google: okkuvalle@gmail.com | 2FA; Apps Script -projektin editorit vain Daniel ja kehittäjä; säännöllinen pyyntöviestien poisto (G-N4) |
| Cloudflare (DNS + Turnstile) | 2FA; API-token vain Turnstile-oikeuksin kehittäjän koneella (Starter S11) |

## 8. Ennen julkaisua (tietoturva ja tietosuoja)

- [ ] Rekisterinpitäjä päätetty ja seloste hyväksytty (G-L1, G-L2, G-L3, G-N4)
- [ ] `check-secrets` puhdas repoon ja `dist`iin
- [ ] CSP toimii tuotantobuildissa (ei konsolivirheitä, Turnstile toimii)
- [ ] Tuotannon Turnstile-widget: vain okkuva.fi-hostname; Apps Scriptin `ALLOWED_HOSTNAMES` sama
- [ ] Testi: asiakasvahvistus ei sisällä mitään lomakkeen vapaata tekstiä (EMAIL_BACKEND §14)
- [ ] Testi: selaintallennuksessa ei henkilötietoja, ei evästeitä
- [ ] 2FA kaikilla kolmella tilillä; okkuva.fi vahvistettu GitHub-domainiksi
- [ ] `npm audit` ilman korkean tason haavoittuvuuksia
