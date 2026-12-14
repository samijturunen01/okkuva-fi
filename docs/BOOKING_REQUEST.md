# Palaveripyyntö ja kalenteri

> Phase 2 · 14.12.2026 · tila: **ehdotus**. Säännöt: [REQUIREMENTS.md](REQUIREMENTS.md) §8 (OP-18, OP-19, OP-27). Päätökset: TP-17 (kalenteri ja aikamalli), TP-32 (kentät).
> Lähetyksen käsittely ja sähköpostit: [EMAIL_BACKEND.md](EMAIL_BACKEND.md). Näkymät: [WIREFRAMES.md](WIREFRAMES.md) (04).

## 1. Tarkoitus ja rajaus

Kyseessä on **kevyt, kalenterimuotoinen palaveripyyntölomake**, ei ajanvarausjärjestelmä. Asiakas ehdottaa aikaa; Daniel vahvistaa sen lähettämällä Teams-kutsun manuaalisesti.

**Ei rakenneta:** varaustietokantaa, käyttäjätilejä, hallintapaneelia, kalenterisynkronointia, saatavuustarkistusta, päällekkäisyyksien estoa, Teams- tai Outlook-integraatiota, ICS-liitteitä eikä maksuja.

## 2. Säännöt

| Sääntö | Arvo | Lähde |
|---|---|---|
| Viikonpäivät | maanantai–lauantai; **sunnuntai estetty** | R-M1 |
| Pyhäpäivät | arkipyhät ja lauantaipyhät **sallittu** (ei pyhäpäivälogiikkaa) | OP-18 |
| Aikaisin päivä | huominen (ei saman päivän pyyntöjä) | R-M2 |
| Myöhäisin päivä | tänään + 30 kalenteripäivää | OP-19 |
| Aloitusajat | 8.00, 9.00, …, 18.00 (11 kpl) | R-M4 |
| Kesto | Okkuva 30 min · Hades Design 60 min · Kunnon boosti 90 min | R-M6 |
| Aikavyöhyke | Europe/Helsinki; kaikki ajat näytetään ja tallennetaan Suomen aikana | R-M5 |
| Saatavuus | ei tarkisteta; ei estä päällekkäisiä pyyntöjä | R-M8 |

Säännöt ovat domain-ytimessä (`src/domain/booking/rules.ts`) ja siten samat selaimessa ja Apps Scriptissä (TP-05):

```ts
export const BOOKING_RULES = {
  timeZone: 'Europe/Helsinki',
  firstDayOffset: 1,
  lastDayOffset: 30,
  closedWeekdays: [0],            // 0 = sunnuntai
  startHours: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
} as const
```

## 3. Aikamalli (TP-17)

- **Päivämäärä** on siviilipäivä merkkijonona `YYYY-MM-DD`, **aloitusaika** `HH:00`. Ne tarkoittavat aina Suomen paikallista seinäkelloaikaa. Ydin ei muunna niitä UTC-hetkiksi.
- **"Tänään Helsingissä"** annetaan funktioille parametrina:
  - selain: `new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Helsinki' }).format(new Date())` → `'2026-12-14'`
  - Apps Script: `Utilities.formatDate(new Date(), 'Europe/Helsinki', 'yyyy-MM-dd')`
- Päivälaskenta tehdään `Date.UTC(y, m − 1, d + n)`-muodossa ja viikonpäivä `getUTCDay()`:llä → riippumaton laitteen aikavyöhykkeestä ja kesäajasta.
- Suomenkieliset viikonpäivien ja kuukausien nimet ovat ytimessä taulukoina (ei `Intl`-riippuvuutta Apps Scriptissä).

**Kesäaika:** Suomessa kellot siirtyvät maalis- ja lokakuun viimeisenä sunnuntaina klo 3–4. Palaverit sijoittuvat aikavälille 8.00–19.30, eikä sunnuntaita voi valita, joten seinäkelloaritmetiikka (aloitus + kesto) on aina oikein. UTC-siirtymä (UTC+2 talvi / UTC+3 kesä) näkyy vain, jos joku muuntaa ajan – käyttöliittymä ja viestit sanovat aina "Suomen aikaa".

| Esimerkki (todennettu `Intl`-laskennalla) | Paikallinen | Siirtymä |
|---|---|---|
| la 27.3.2027 klo 8.00 | 08:00 | UTC+2 |
| ma 29.3.2027 klo 9.00 | 09:00 | UTC+3 |
| la 30.10.2027 klo 9.00 | 09:00 | UTC+3 |
| ma 1.11.2027 klo 8.00 | 08:00 | UTC+2 |

**Ytimen funktiot:**

| Funktio | Palauttaa |
|---|---|
| `addDays(date, n)` | siviilipäivä |
| `weekday(date)` | 0–6 |
| `bookingWindow(today)` | `{ first, last, dates: Array<{ date, selectable, reason? }> }` |
| `startTimes()` | `['08:00', …, '18:00']` |
| `meetingEnd(time, minutes)` | `'19:30'` |
| `validateSlot(slot, today, path)` | `{ ok } \| { ok:false, code }` |
| `formatSlotShort(slot, minutes)` | `'ke 16.12.2026 klo 10.00–11.30'` |
| `formatSlotLong(slot, minutes)` | `'keskiviikko 16. joulukuuta 2026 klo 10.00–11.30 (Suomen aikaa)'` |

## 4. Käyttöliittymä

Sijainti: vaihe 4, osio "Valitse palaverin ajankohta" palveluyhteenvedon jälkeen ja ennen yhteystietoja.

### 4.1 Päivän valinta – kuukausiruudukko

- Otsikko kuukaudesta ("Joulukuu 2026"), edellinen/seuraava-painikkeet (`aria-label="Edellinen kuukausi"`). Ikkuna kattaa enintään kaksi kalenterikuukautta; navigointi ikkunan ulkopuolelle on estetty.
- Viikko alkaa maanantaista; sarakeotsikot ma–su (`abbr`-täydet nimet ruudunlukijalle).
- Päiväsolut vähintään 44 × 44 px. Tilat ([DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) §6.9): valittavissa · valittu · tänään (ei valittavissa, rengasmerkintä) · sunnuntai (estetty) · ikkunan ulkopuolella (estetty).
- Ensimmäinen avaus: näytetään ensimmäisen valittavan päivän kuukausi; ei esivalittua päivää.
- WAI-ARIA APG -ruudukko: roving tabindex, nuolinäppäimet (päivä/viikko), Home/End (viikon alku/loppu), PageUp/PageDown (kuukausi), Enter/välilyönti valitsee. Estetyt päivät ovat kohdistettavissa mutta eivät valittavissa (`aria-disabled="true"`), ja niiden nimi kertoo syyn: "sunnuntai 20. joulukuuta – ei valittavissa".

### 4.2 Aloitusajan valinta

- `<fieldset>`, legend "Aloitusaika"; 11 natiivia radiopainiketta tyyliteltyinä painikkeiksi, teksti näyttää koko välin: "10.00–11.30" (kesto polun mukaan).
- Ruudukko: mobiilissa 3 saraketta, desktopissa 4. Ennen päivän valintaa ohje "Valitse ensin päivä" ja radiopainikkeet `disabled`.
- Päivän vaihtaminen säilyttää valitun kellonajan (kaikki ajat ovat samat joka päivä).

### 4.3 Yhteenveto ja selitteet

- Kesto-merkki: "Kesto 90 min · Microsoft Teams · maksuton".
- Valinnan yhteenveto (`aria-live="polite"`): "Pyytämäsi aika: keskiviikko 16. joulukuuta 2026 klo 10.00–11.30 (Suomen aikaa)".
- Pysyvä selite: "Ajat ovat Suomen aikaa. Aika ei ole vielä vahvistettu – Daniel vahvistaa sen erikseen Teams-kutsulla." Jos laitteen aikavyöhyke ≠ Europe/Helsinki: lisärivi "Laitteesi on eri aikavyöhykkeellä."

### 4.4 Yhteystiedot (TP-32)

| Kenttä | Pakollinen | Säännöt | `autocomplete` |
|---|:-:|---|---|
| Yrityksen nimi | ✓ | 2–120 merkkiä | `organization` |
| Yhteyshenkilön nimi | ✓ | 2–80 | `name` |
| Sähköposti | ✓ | ≤ 120, muoto | `email` |
| Puhelinnumero | ✓ | 6–30 merkkiä, vähintään 6 numeroa; `+`, välilyönti, `-`, sulut sallittu | `tel` |
| Nykyisten verkkosivujen osoite | – | ≤ 200; `https://…` tai pelkkä verkkotunnus (normalisoidaan `https://`-alkuiseksi) | `url` |
| Viesti | – | ≤ 2 000; laskuri 1 800 merkistä alkaen | – |

Valinnaiset kentät merkitään tekstillä "(valinnainen)"; pakollisia ei merkitä tähdellä yksinään vaan legendalla "Kaikki kentät ovat pakollisia, ellei toisin mainita". Virheet näytetään kentän alla ja lähetyksessä virheyhteenvetona (Starter S8).

### 4.5 Toimintakehote ja vakuutukset

Painike **"Varaa maksuton palaveri"**. Sen yläpuolella kolme lyhyttä vakuutusta: palaveri on maksuton eikä sido ostamaan · pyydetty aika vahvistetaan erikseen Teams-kutsulla · saat vahvistuksen pyynnön vastaanottamisesta sähköpostiisi. Alla tietosuojaviite: "Käsittelemme tietoja palaveripyynnön hoitamiseksi – lue tietosuojaseloste." (informaatio, ei suostumusruutua).

## 5. Validointi

| Vaihe | Missä | Mitä |
|---|---|---|
| Valinnan hetki | selain | vain valittavissa olevat päivät ja ajat ovat valittavissa |
| Palautus tallennuksesta | selain | `validateSlot` → vanhentunut aika poistetaan ilmoituksella |
| Lähetys | selain | `validateSlot` ennen Turnstilea |
| Vastaanotto | Apps Script | `validateSlot(slot, helsinkiToday(), path)` palvelimen kellolla |

| Koodi | Ehto |
|---|---|
| `SLOT_FORMAT` | ei muotoa `YYYY-MM-DD`/`HH:00`, tai päivää ei ole olemassa (esim. 2026-02-30) |
| `SLOT_SUNDAY` | sunnuntai |
| `SLOT_TOO_SOON` | päivä ≤ tänään |
| `SLOT_TOO_LATE` | päivä > tänään + 30 |
| `SLOT_TIME` | aika ei ole 08:00–18:00 tasatunti |

Backend palauttaa `{ ok:false, code:'SLOT_INVALID', reason }`. Käyttöliittymä: "Valitsemasi aika ei ole enää valittavissa. Valitse uusi aika." → kalenteri lasketaan uudelleen, fokus kalenterin otsikkoon, yhteystiedot säilyvät.

**Keskiyön kilpatilanne:** asiakas valitsee huomisen klo 23.59 ja lähettää klo 0.00 jälkeen → palvelimella päivä on "tänään" → `SLOT_TOO_SOON` → uusi valinta. Ikkunan loppupäässä ongelmaa ei synny (ikkuna liikkuu eteenpäin).

**Laitteen väärä kello:** frontendin ikkuna voi siirtyä; backend on aina auktoriteetti.

## 6. Lähetettävä data

```json
"slot": { "date": "2026-12-16", "time": "10:00" }
```

Kestoa ei lähetetä: backend johtaa sen polusta (`meetingMinutes`). Okkuvan viestissä: "Pyydetty aika: ke 16.12.2026 klo 10.00–11.30 (Suomen aikaa), 90 min". Onnistumisnäkymässä ja asiakasvahvistuksessa sama muotoilu ja maininta "pyydetty – ei vielä vahvistettu".

## 7. Testitapaukset

Viikonpäivät ja ikkunat on laskettu ja tarkistettu 14.12.2026. Testit injektoivat "tänään"-arvon (ei riippuvuutta testikoneen kelloon tai aikavyöhykkeeseen).

| ID | Tänään (Helsinki) | Odotettu |
|---|---|---|
| B-01 | ma 14.12.2026 | Ensimmäinen ti 15.12.2026, viimeinen ke 13.1.2027; 26 valittavaa päivää; sunnuntait 20.12., 27.12., 3.1., 10.1. estetty |
| B-02 | ma 14.12.2026 | To 24.12., pe 25.12., la 26.12.2026, pe 1.1.2027 ja ke 6.1.2027 **valittavissa** (OP-18) |
| B-03 | la 19.12.2026 | 20.12. on sunnuntai → ensimmäinen valittava ma 21.12.; viimeinen ma 18.1.2027; 25 päivää |
| B-04 | to 31.12.2026 | Ikkuna pe 1.1.2027 – la 30.1.2027; vuodenvaihde; kalenteri avautuu tammikuuhun 2027, edellinen kuukausi estetty |
| B-05 | la 30.1.2027 | 31.1. sunnuntai → ensimmäinen ma 1.2.; viimeinen ma 1.3.2027; helmikuu 28 pv; 25 päivää |
| B-06 | la 27.2.2027 | Ensimmäinen ma 1.3.; viimeinen ma 29.3.2027; kesäajan alku su 28.3. on estetty; la 27.3. ja ma 29.3. ajat 8.00–18.00 paikallista aikaa |
| B-07 | la 30.10.2027 | Kesäajan loppu su 31.10. estetty; viimeinen ma 29.11.2027 |
| B-08 | ma 28.2.2028 | Karkauspäivä ti 29.2.2028 valittavissa; viimeinen ke 29.3.2028 |
| B-09 | pe 24.12.2027 | Ensimmäinen la 25.12.2027 (joulupäivä, valittavissa); tänään + 30 = su 23.1.2028 estetty → viimeinen valittava la 22.1.2028 |
| B-10 | – | Aloitusajat täsmälleen 08:00…18:00 (11); `07:00`, `19:00`, `08:30`, `8:00` hylätään (`SLOT_TIME`/`SLOT_FORMAT`) |
| B-11 | – | Klo 18.00: okkuva 18.00–18.30, hades 18.00–19.00, boost **18.00–19.30** |
| B-12 | ma 14.12.2026 | 14.12. → `SLOT_TOO_SOON`; 13.12. → `SLOT_TOO_SOON`; 14.1.2027 → `SLOT_TOO_LATE`; 20.12. → `SLOT_SUNDAY`; `2026-13-01`, `2026-02-30`, `16.12.2026` → `SLOT_FORMAT` |
| B-13 | selain 14.12. klo 23.59, palvelin 15.12. klo 0.00 | Valittu 15.12. → backend `SLOT_INVALID/SLOT_TOO_SOON`; UI pyytää uuden ajan, yhteystiedot säilyvät |
| B-14 | laite America/New_York, paikallisesti su 13.12. klo 18 (= ma 14.12. klo 1 Helsingissä) | Ikkuna Helsingin päivästä 14.12.: ensimmäinen 15.12.; aikavyöhykehuomautus näkyy |
| B-15 | laitteen kello +2 pv | Frontend tarjoaa liian myöhäisiä päiviä; backend hylkää ikkunan ulkopuoliset; UI palautuu |
| B-16 | tallennettu aika 15.12., palautus 16.12. | Aika poistetaan ilmoituksella "Aiemmin valitsemasi aika ei ole enää valittavissa" |
| B-17 | – | Näppäimistö: nuolet siirtyvät myös estettyihin päiviin, Enter estetyllä päivällä ei valitse ja ruudunlukija kuulee syyn; PageDown viimeisessä kuukaudessa ei siirry |
| B-18 | – | Generoitu: kaikille päiville 2026–2030 `bookingWindow(today)` sisältää 30 kalenteripäivää, ei yhtään sunnuntaita valittavana, ensimmäinen ≥ tänään + 1 |
