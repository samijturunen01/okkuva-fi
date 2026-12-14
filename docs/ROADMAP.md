# Roadmap – Okkuva × Hades Design

> Päivitetty Phase 2:ssa 14.12.2026. **Jokainen vaihe alkaa vasta omistajan erillisellä hyväksynnällä.**

## Tila

| Vaihe | Tila |
|---|---|
| Phase 1 – Discovery & Material Audit | **Hyväksytty** (14.12.2026) – [PHASE_1_REPORT.md](PHASE_1_REPORT.md) |
| Phase 2 – Architecture & UX/UI Planning | **Valmis, korjattu omistajan palautteella (OP-30, OP-31), odottaa omistajan hyväksyntää** (14.12.2026) – [PHASE_2_REPORT.md](PHASE_2_REPORT.md) |
| Phase 3 – Implementation, Testing & Deployment | Ei aloitettu – alkaa Phase 2:n hyväksynnällä. Suunnitelma: [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) |

## Phase 1 – Discovery & Material Audit

**Sisältö:** Okkuvan ja Hades Designin repositoriot, brändikartoitus, materiaalit, Starterin uudelleenkäytettävät tekniset ratkaisut, puuttuvat materiaalit ja tiedot, riskit, dokumentaatio.

Definition of Done täyttyi; omistajat hyväksyivät vaiheen ja tekivät Phase 2 -toimeksiannossa päätökset, jotka on kirjattu [DECISIONS.md](DECISIONS.md) §1:een ja päivitetty [REQUIREMENTS.md](REQUIREMENTS.md):hen (v2), [PROJECT_BRIEF.md](PROJECT_BRIEF.md):hen ja [GAP_ANALYSIS.md](GAP_ANALYSIS.md):hen.

## Phase 2 – Architecture & UX/UI Planning

**Hyväksymiskriteerit (toimeksiannon §20) ja toteuma:**

- [x] Phase 1:n dokumentaatio päivitetty uusilla päätöksillä – REQUIREMENTS v2, PROJECT_BRIEF, GAP_ANALYSIS (tilasarake), ROADMAP, TECHNICAL_REUSE_AUDIT (viittaukset)
- [x] Kaikki hyväksytyt hinnoittelusäännöt dokumentoitu – [REQUIREMENTS.md](REQUIREMENTS.md) §4–§7, [PRICING_ENGINE.md](PRICING_ENGINE.md)
- [x] Kaikki kolme ostopolkua suunniteltu – [UX_FLOW.md](UX_FLOW.md)
- [x] Desktop- ja mobiiliwireframet – [WIREFRAMES.md](WIREFRAMES.md), `docs/wireframes/*.svg` (korjattu 14.12.2026: etusivu OP-30, Hades-sivu OP-31)
- [x] Visuaalinen Design System – [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [design/design-board.html](design/design-board.html)
- [x] Palveluvalintojen logiikka – [PRICING_ENGINE.md](PRICING_ENGINE.md) §4, [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) §3–§4
- [x] Hinnoittelumoottorin arkkitehtuuri ja testitapaukset – [PRICING_ENGINE.md](PRICING_ENGINE.md)
- [x] Referenssijärjestelmä – [REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md)
- [x] Tilanhallinta ja reititys – [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md)
- [x] Palaverikalenteri – [BOOKING_REQUEST.md](BOOKING_REQUEST.md)
- [x] Sähköpostijärjestelmä – [EMAIL_BACKEND.md](EMAIL_BACKEND.md)
- [x] SEO ja analytiikka – [SEO_ANALYTICS.md](SEO_ANALYTICS.md)
- [x] Tietosuoja ja tietoturva – [SECURITY_PRIVACY.md](SECURITY_PRIVACY.md)
- [x] Videoiden suorituskykyriskit – [REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §7, [DEPLOYMENT.md](DEPLOYMENT.md) §7
- [x] Phase 3:n toteutusjärjestys ja hyväksymiskriteerit – [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), [TESTING.md](TESTING.md), [DEPLOYMENT.md](DEPLOYMENT.md)
- [x] Julkaisua estävät avoimet asiat eroteltu suunnittelua estävistä – [GAP_ANALYSIS.md](GAP_ANALYSIS.md) §0
- [x] Vanhoihin projekteihin ei tehty muutoksia (Starteria ja muita lähteitä luettiin vain lukien)
- [x] Varsinaista toteutusta ei aloitettu (ei sovelluskoodia, riippuvuuksia, etärepositoriota eikä julkaisuja)

## Phase 3 – Implementation, Testing & Deployment

Osavaiheet (tarkat tavoitteet, riippuvuudet, komponentit, testit ja hyväksymiskriteerit: [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)):

| # | Osavaihe | Omistajan tarkistuspiste |
|---|---|---|
| 3.1 | Projektin tekninen perusta | Lupa uuden GitHub-repositorion luontiin |
| 3.2 | Design System | **Katselmointi:** teemat ja komponentit selaimessa |
| 3.3 | Keskitetyt palvelu- ja hinnastotiedot | – |
| 3.4 | Hinnoittelumoottori ja testit (+ Apps Script -ydinpaketti) | – |
| 3.5 | Tilanhallinta ja ostopolun reititys | – |
| 3.6 | Referenssijärjestelmä ja mediaputki | Materiaalien oikeustilanne |
| 3.7 | Etusivu | – |
| 3.8 | Palveluiden esittelynäkymät | **Sisältöluonnosten hyväksyntä** |
| 3.9 | Palvelukonfiguraattori | **Käytettävyyskatselmointi** |
| 3.10 | Palveluyhteenveto | – |
| 3.11 | Palaverikalenteri | – |
| 3.12 | Apps Script, sähköpostit ja lähetys | Cloudflare-pääsy; testikäyttöönotto |
| 3.13 | SEO, analytiikka ja tietosuojaseloste | Rekisterinpitäjä (G-L1) selosteen tekstiin |
| 3.14 | Kokonaisvaltainen testaus | – |
| 3.15 | Tuotantovalmiuden tarkastus | **Julkaisukriteerien läpikäynti** |
| 3.16 | Julkaisu | **Erillinen julkaisulupa** |

**Hyväksymiskriteerit (tiivistelmä):** kaikki hinnoittelusäännöt testattu ja frontendin hinta = backendin hinta; palaveripyyntö ja vahvistus toimitettu oikeasti (omistajan vahvistama); Turnstile, nopeusrajoitus ja palvelinvalidointi käytössä; WCAG 2.2 AA (automaattinen + manuaalinen); mobiili 360–430 px ilman vaakavieritystä; Lighthouse mobiili ≥ 90; videot eivät lataudu ennen käyttäjän toimintaa; vanhat okkuva.fi-URL:t ohjautuvat; tietosuojaseloste julkaistu; julkaisu vain erillisellä luvalla ja palautuspolku dokumentoitu. Yksityiskohdat: [TESTING.md](TESTING.md) §10, [DEPLOYMENT.md](DEPLOYMENT.md) §6.

## Myöhemmät erilliset tehtävät (eivät kuulu tähän projektiin)

| Tehtävä | Peruste |
|---|---|
| hadesdesign.fi:n hinnaston ja palvelukuvausten yhdenmukaistaminen uuden hinnaston kanssa | OP-02, G-N9 |
| Tason 1 analytiikan käyttöönotto (työkalun valinta, oikeudellinen arvio) | G-N10, [SEO_ANALYTICS.md](SEO_ANALYTICS.md) §8 |
| Vanhan `samijturunen01/okkuva`-repositorion arkistointi ja vanhan reCAPTCHA-backendin alasajo vakiintumisjakson jälkeen | [DEPLOYMENT.md](DEPLOYMENT.md) §5 |
| Mahdollinen videoiden siirto erilliseen media-CDN:ään, jos kaista kasvaa | [REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) §7.6 |
| Mahdollinen Cloudflare-proxy aitoja 301-ohjauksia ja turvaotsakkeita varten (DNS-muutos, vaatii luvan) | TP-10, [SECURITY_PRIVACY.md](SECURITY_PRIVACY.md) §4 |
