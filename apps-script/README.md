# Apps Script -backend – käyttöönotto ja ylläpito

Palaveripyyntöjen ja muiden yhteydenottojen backend: Google Apps Script -web-sovellus, joka
tarkistaa pyynnön uudelleen (Turnstile, honeypot, nopeusrajat, yhteystiedot, valinnat,
palaveriaika, **hinnan uudelleenlaskenta**) ja lähettää kaksi viestiä: ilmoituksen Okkuvalle ja
kiinteän vastaanottovahvistuksen asiakkaalle. Mitään ei tallenneta pysyvästi.

Määrittely: [docs/EMAIL_BACKEND.md](../docs/EMAIL_BACKEND.md). Julkaisu: [docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md) §4.

| Tiedosto | Sisältö |
|---|---|
| `Code.js` | `doPost` (putki §3), `doGet` (terveystarkistus), `sendTestEmail` (koeviesti editorista) |
| `Config.js` | ei-salaiset asetukset ja Script Propertiesin luku |
| `RateLimit.js` | nopeusrajat ja idempotenssi (CacheService + LockService, hashatut avaimet) |
| `Templates.js` | sähköpostipohjat (HTML + teksti), escape |
| `generated/Core.js` | **generoitu** domain-ydin (`npm run build:core`) – älä muokkaa käsin |
| `appsscript.json` | V8, Europe/Helsinki, scopet `script.send_mail` + `script.external_request`, web-sovellus |
| `.claspignore` | `clasp push` vie vain yllä olevat tiedostot |
| `*.test.ts` | Vitest + `node:vm` valeolioilla – `npm test` |

**Ei salaisuuksia repossa.** `TURNSTILE_SECRET` on vain Apps Script -projektin Script
Propertiesissa. clasp-tunnukset (`~/.clasprc.json`) ja Cloudflare-tunnukset ovat vain kehittäjän
koneella; `npm run check:secrets` estää niiden päätymisen repoon.

## 1. Kaksi projektia (TP-26)

| | Testiprojekti | Tuotantoprojekti |
|---|---|---|
| Google-tili | kehittäjän oma | **Okkuvan Gmail-tili** (okkuvalle@gmail.com) |
| Käyttöönoton luo ja päivittää | kehittäjä | **Daniel** (viestit lähtevät käyttöönoton tekijän tililtä) |
| `MODE` | `test` | `production` |
| `TO_EMAIL` | kehittäjän osoite | `okkuvalle@gmail.com` |
| `TEST_REDIRECT_TO` | kehittäjän osoite (ohjaa **kaikki** viestit, myös asiakasvahvistukset) | – (ei asetettu) |
| `ALLOWED_HOSTNAMES` | `localhost,samijturunen01.github.io` | `okkuva.fi,www.okkuva.fi` |
| `TURNSTILE_SECRET` | esikatselun widgetin salainen avain | tuotantowidgetin salainen avain |

Testitilassa viestien otsikoissa on `[TESTI]`.

## 2. Turnstile-widget (Cloudflare, Starter S11)

Widgetin luonti vaatii Cloudflare-tilin API-tunnuksen (oikeus *Account → Turnstile → Edit*) tiedostossa
`~/.hades-design/cloudflare.env` tai ympäristömuuttujina `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`.
Työkalu ajetaan tässä kansiossa Starterista (se lukee `site.config.ts`:n):

```powershell
node C:\VERKKOSIVUT\Starter\scripts\turnstile.mjs status
node C:\VERKKOSIVUT\Starter\scripts\turnstile.mjs create --name okkuva-fi-preview --domains samijturunen01.github.io,localhost
node C:\VERKKOSIVUT\Starter\scripts\turnstile.mjs create --domains okkuva.fi,www.okkuva.fi      # tuotanto (nimi = okkuva-fi)
node C:\VERKKOSIVUT\Starter\scripts\turnstile.mjs show
node C:\VERKKOSIVUT\Starter\scripts\turnstile.mjs rotate                                       # avaimen kierto
```

Työkalu luo **näkymättömän** widgetin, tulostaa julkisen site keyn ja kopioi salaisen avaimen
leikepöydälle (ei koskaan tulosteeseen). Salainen avain → Script Property `TURNSTILE_SECRET`.
Site key → build-muuttuja `TURNSTILE_SITE_KEY` (GitHub-repon muuttuja). Ilman API-tunnusta widgetin
voi luoda Cloudflaren hallintapaneelissa (Turnstile → Add widget, tila *Invisible*).

Hostnamet: `ALLOWED_HOSTNAMES` (Script Property) = widgetin domainit. Backend hylkää tokenin, jonka
`hostname` ei ole listalla (`TURNSTILE_FAILED`).

## 3. Projektin luonti ja koodin vienti

clasp asennetaan kehittäjän koneelle (`npm install -g @google/clasp`, `clasp login`); sitä ei ole
projektin riippuvuuksissa. `.clasp*.json` ovat `.gitignore`ssa – `scriptId` on ympäristökohtainen.

```powershell
npm run build:core                         # Core.js ajan tasalle (testi P-X05 tarkistaa)
npm test                                   # Apps Script -testit mukana
cd apps-script
Copy-Item .clasp.test.json .clasp.json     # tai .clasp.production.json
clasp push                                 # vie Code/Config/RateLimit/Templates/Core + manifest
```

`.clasp.test.json` / `.clasp.production.json` (paikallisia, ei repossa):

```json
{ "scriptId": "<Apps Script -projektin ID: Project Settings → IDs>", "rootDir": "." }
```

Ensimmäisellä kerralla:

1. <https://script.google.com> → *New project* oikealla tilillä (tuotanto: Okkuvan tili; Daniel luo
   ja jakaa kehittäjälle editorioikeuden). *Project Settings*: aikavyöhyke Europe/Helsinki ja
   *Show "appsscript.json"*.
2. `clasp push` (tai kopioi tiedostot käsin: `Code.gs`, `Config.gs`, `RateLimit.gs`, `Templates.gs`,
   `Core.gs` + manifest).
3. *Project Settings → Script properties*: §1:n arvot.
4. Editorissa *Run → `sendTestEmail`*: valtuuttaa scopet ja lähettää kaksi koeviestiä
   (`[KOEVIESTI]`) **vain** osoitteeseen `TO_EMAIL`. Tarkista ulkoasu Gmailissa (myös mobiilissa).
5. *Deploy → New deployment → Web app*: *Execute as* **Me**, *Who has access* **Anyone**. Kopioi URL
   → build-muuttuja `FORM_ENDPOINT`.
6. Avaa `<URL>?health=1`: `{"ok":true,"mode":"…","catalogVersions":["2026-12-v1"],"coreHash":"…"}`.
   `coreHash` = `apps-script/generated/Core.js`:n otsakkeen hash.

Päivitys: `clasp push` → *Deploy → Manage deployments → Edit → Version: New version* (URL säilyy).
Tuotannossa tämän tekee Daniel.

## 4. Savutesti oikeaa projektia vastaan (TESTING §5.3)

Testiprojektia vastaan, esikatselubuildista (`FORM_ENDPOINT` = testikäyttöönotto, oma widget):

- [ ] palaveripyyntö jokaisella polulla (Okkuva, Hades, Kunnon boosti) + yksi muu yhteydenotto
- [ ] molemmat viestit saapuvat (`[TESTI]`, `TEST_REDIRECT_TO`)
- [ ] hinnat = konfiguraattorin yhteenveto; otsikot ja Reply-To oikein
- [ ] asiakasvahvistuksessa ei nimeä, yritystä, puhelinta, sivustoa eikä viestiä
- [ ] sama lähetys kahdesti (esim. "Yritä uudelleen" epävarmassa tilassa) → yksi viestipari
- [ ] toinen pyyntö samalla sähköpostilla < 2 min → "Yritä uudelleen … minuutin kuluttua"
- [ ] väärä hostname (widget ilman domainia) → "Emme voineet varmistaa lähetystä"

## 5. Valvonta

Apps Scriptin *Executions*-näkymä: rakenteiset tapahtumat (`booking_ok`, `rejected` + koodi,
`mail_failed`, `confirmation_failed`, `quota_low`) – ei henkilötietoja. Kiintiövaroitus näkyy myös
Okkuvan ilmoitusviestissä, kun päivän lähetyskiintiötä on jäljellä ≤ 10.
