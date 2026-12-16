# Dokumentaatio – Okkuva × Hades Design (okkuva.fi)

> Dokumenttikartta · päivitetty Phase 3:ssa 16.12.2026.

## Tietolähteiden hierarkia

Kun dokumentit näyttävät olevan ristiriidassa, ratkaisee tämä järjestys:

1. **[REQUIREMENTS.md](REQUIREMENTS.md)** – liiketoiminnalliset vaatimukset, hinnat ja säännöt (ensisijainen).
2. **[DECISIONS.md](DECISIONS.md)** – hyväksytyt päätökset perusteluineen (omistajan OP-xx, tekniset TP-xx).
3. Aihekohtaiset suunnitteludokumentit (alla) – kuvaavat, *miten* vaatimukset ja päätökset toteutetaan; eivät luo uusia sääntöjä.
4. Phase 1:n kartoitusdokumentit – todennetut lähtötiedot sellaisina kuin ne olivat 14.12.2026.

## Phase 1 – Discovery & Material Audit (hyväksytty)

| Dokumentti | Sisältö | Phase 2 -päivitys |
|---|---|---|
| [PROJECT_BRIEF.md](PROJECT_BRIEF.md) | Tavoite, konsepti, toimijat, rajaukset | päivitetty |
| [REQUIREMENTS.md](REQUIREMENTS.md) | Vaatimukset ja hinnasto (v2) | päivitetty |
| [ROADMAP.md](ROADMAP.md) | Vaiheet ja hyväksymiskriteerit | päivitetty |
| [GAP_ANALYSIS.md](GAP_ANALYSIS.md) | Avoimet asiat, riskit, tila per kohta | päivitetty (tilasarake, uudet G-N) |
| [BRAND_AUDIT.md](BRAND_AUDIT.md) | Brändikartoitus | ennallaan |
| [ASSET_INVENTORY.md](ASSET_INVENTORY.md) | Materiaalit | ennallaan |
| [CONTENT_AUDIT.md](CONTENT_AUDIT.md) | Sisällöt ja referenssit | ennallaan |
| [TECHNICAL_REUSE_AUDIT.md](TECHNICAL_REUSE_AUDIT.md) | Starterin ja vanhojen projektien arvio | viittaukset päivitetty |
| [PHASE_1_REPORT.md](PHASE_1_REPORT.md) | Phase 1 -raportti | ennallaan |

## Phase 3 – Toteutus

| Dokumentti | Sisältö |
|---|---|
| [PHASE_3_REPORT.md](PHASE_3_REPORT.md) | **Aloita tästä:** toteutuksen loppuraportti omistajille (osavaiheet, tarkistuspisteet, viat, avoimet asiat, tuotantovalmius) |
| [TEST_REPORT.md](TEST_REPORT.md) | Testiraportti: portit, sarjat, kattavuus, Lighthouse, mitä ei automatisoitu |
| [qa/](qa/) | Tarkistuspisteiden kuvakaappaukset (desktop + mobiili) |
| [../apps-script/README.md](../apps-script/README.md) | Apps Script -backendin käyttöönotto (testi ja tuotanto), Turnstile, savutesti |
| [../release-checklist.json](../release-checklist.json) | Julkaisukriteerit J1–J15 omistajien kuitattaviksi (`npm run verify:deploy`) |

## Phase 2 – Architecture & UX/UI Planning

| Dokumentti | Sisältö |
|---|---|
| [PHASE_2_REPORT.md](PHASE_2_REPORT.md) | **Aloita tästä:** raportti omistajille (sis. korjaukset OP-30 ja OP-31, 14.12.2026) |
| [DECISIONS.md](DECISIONS.md) | Päätösloki |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Kokonaisarkkitehtuuri, moduulit, tietovirrat, Starterin hyödyntäminen |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Teemat, tokenit, typografia, komponentit, liike, saavutettavuus |
| [design/design-board.html](design/design-board.html) | Staattinen visuaalinen näyte (avaa selaimessa) |
| [UX_FLOW.md](UX_FLOW.md) | Kolme ostopolkua, vaiheiden sisältö, ristiinmyynti, virhetilat |
| [WIREFRAMES.md](WIREFRAMES.md) | Wireframet (desktop + mobiili) merkintöineen → `wireframes/*.svg` |
| [PRICING_ENGINE.md](PRICING_ENGINE.md) | Hinnasto koneellisessa muodossa, laskenta, testitapaukset |
| [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) | Tila, säilytys, URL:t, reititys ja historia |
| [REFERENCE_SYSTEM.md](REFERENCE_SYSTEM.md) | Referenssien tietomalli, suodatus, oikeusportti, **videoiden tekninen toteutus** |
| [BOOKING_REQUEST.md](BOOKING_REQUEST.md) | Palaverikalenteri, aikamalli, validointi |
| [EMAIL_BACKEND.md](EMAIL_BACKEND.md) | Apps Script -putki, sähköpostipohjat, kiintiöt |
| [SEO_ANALYTICS.md](SEO_ANALYTICS.md) | SEO, vanhat URL:t, hadesdesign.fi-päällekkäisyys, analytiikka |
| [SECURITY_PRIVACY.md](SECURITY_PRIVACY.md) | Uhkamalli, tietosuoja, selaintallennus, CSP |
| [TESTING.md](TESTING.md) | Testausstrategia ja E2E-skenaariot |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Ympäristöt, CI/CD, go-live, palautus, julkaisukriteerit, GitHub Pagesin ehdot |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Phase 3:n 16 osavaihetta |

**Rakenneperuste (TP-36):** kaikki toimeksiannon dokumentit ovat erillisinä, koska omistajat hyväksyvät ne aihealueittain ja Phase 3:n osavaiheet viittaavat niihin suoraan. Päällekkäisyys estetään viittauksilla. Videoiden tekninen toteutus on REFERENCE_SYSTEM.md:ssä (videot ovat referenssimediaa).

## Wireframejen uudelleengenerointi

`node docs/wireframes/tools/build-wireframes.mjs` – riippuvuukseton dokumentaatiotyökalu, joka kirjoittaa `docs/wireframes/*.svg` ja `index.json`in. Ei osa sivustoa.
