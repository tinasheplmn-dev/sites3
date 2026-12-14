# HertogWonen, nieuwe website (powered by Mettafel)

Vernieuwde site voor HertogWonen, verhuurmakelaar aan de De Gruyterpassage 8 in 's-Hertogenbosch, ter vervanging van hertogwonen.nl (concrete5, 2015). Gebouwd 28 september 2026 op basis van de opdracht "oranje, witte achtergrond, lichte zachte rode accenten, reviews in de bijlage, woonaanbod erbij".

## Het concept

**De sleutel.** Alles op de site draait om het moment dat je de sleutel krijgt. Het merkteken van HertogWonen is al een sleutel, dus die is de as: prijzen en statussen hangen aan een oranje sleutellabel (de afgeronde kaart met het geponste gaatje, de signatuur van de site), de hero opent als een oranje deur die openzwaait en de straat erachter laat zien, en de werkwijze loopt in vier stappen van inschrijven naar sleuteloverdracht.

De kernbelofte komt rechtstreeks uit hun eigen voorwaarden: **huren via HertogWonen kost de huurder niets**. Dat staat op het label in de hero, op de aanbodpagina en in de veelgestelde vragen. De reviews uit de bijlage dragen de rest: snel, afspraken nagekomen, goed bereikbaar, "binnen twee weken een prachtig appartement".

Gemaakte keuzes:
- **Kleur** afgeleid van de gemeten huisstijl (`_bouw/dossier.md`, tabel "Huisstijl nu"): het oranje #ff6600 blijft voor vlakken, labels en de deur. Op wit haalt het 2,9:1, dus als tekstkleur op licht is er #8f3600 (dezelfde tint, 7:1) en de knoppen zijn een fractie lichter (#ff8533) zodat de donkere knoptekst 7,3:1 haalt. Het zachte rood dat de opdrachtgever vroeg zit in #f3c9bf en #e0917f: bullets, avatars, omlijning van kaarten. Wit is #fdfbf8, warm gebroken; tweede vlak #fbf1ea.
- **Typografie**: Familjen Grotesk (koppen) en Hanken Grotesk (tekst), allebei nog niet eerder gebruikt in het archief. Zelf gehost in `assets/fonts/`.
- **Google-score bewust niet getoond.** HertogWonen staat op Google op 3,3 uit 53 (sterk gepolariseerd, zie `_bouw/onderzoek-reputatie.md`). De dertien 5-sterrenreviews uit de bijlage staan er wel, zonder cijfer en zonder aantal, met een knop naar het Google-profiel. In de JSON-LD staat geen aggregateRating.
- **Geen belknoppen als hoofdactie.** HertogWonen vraagt op de oude site zelf om mailen boven bellen; de site volgt dat. Het nummer staat als klikbare tekst in topbalk, contact en footer.

## Wat er staat

| Pagina | Inhoud |
|---|---|
| `index.html` | Hero met deur-opening en sleutellabel, drie sleutelkaarten (kost niets, in het centrum, gemeubileerd/expats), aanbod (drie kaarten), vier stappen, verhuurders, negen reviews (uitgelicht plus raster, mobiel carrousel), zes vragen (FAQ-JSON-LD), slotband |
| `woningaanbod.html` | Alle objecten met statuslabel (Beschikbaar/Verhuurd) en filters op status en type |
| `woning-[id].html` | Vijf detailpagina's: galerij, alle foto's, letterlijke omschrijving, kenmerken, en bij een beschikbaar object een bezichtigingsaanvraag |
| `huren.html` | Vier stappen, kosten en spelregels, het ingesloten inschrijfformulier (Vobesoft, met fail-open link), vragen, de volledige voorwaarden voor woningzoekenden (inklapbaar) |
| `verhuren.html` | Verhuren, financieel en technisch beheer, offerteformulier |
| `contact.html` | NAW, openingstijden met live openstatus, kaart, contactformulier, "nieuw in Den Bosch" |
| `english.html` | Route voor expats, met het Engelse Vobesoft-formulier |
| `privacy.html` | Privacyverklaring en colofon (met de vereiste naamsvermelding van het straatbeeld) |

Het woningaanbod komt uit `_bouw/catalogus.json` (uit de Vobesoft-backend van de oude site gehaald). Een object toevoegen, een status wijzigen of een prijs aanpassen: het bestand aanpassen en `node _bouw/genereer.mjs` draaien. Dat hergenereert de aanbodpagina, de detailpagina's, het aanbodblok op de homepage, de losse pagina's uit `_bouw/paginas/` en de sitemap.

## Draaien en uitrollen

Lokaal:

```bash
node server.js
```

Site op http://localhost:8170, beheer op http://localhost:8170/beheer (wachtwoord standaard `mettafel`).

`server.js` is een dependency-vrije Node-server (Mettafel-backend) die de statische site serveert plus `POST /api/aanvraag` voor de bezichtigings-, offerte- en contactformulieren (opslag in `_data/aanvraag.json`) en `/beheer`: één scherm voor de eigenaar met alle aanvragen, status per klik, ververst elke 30 seconden. Zonder JavaScript zijn de formulieren een gewone mailto naar info@hertogwonen.nl.

Uitrollen: een Node-host (Railway, Render, Fly of VPS). Omgevingsvariabelen: `BEHEER_TOKEN` (verplicht in productie), optioneel `MELDING_URL` (webhook bij elke nieuwe aanvraag) en `PORT`. `vercel.json` ligt klaar voor het geval alleen het statische deel op Vercel moet; de formulieren hebben dan een andere ontvanger nodig.

Het inschrijfformulier blijft het bestaande Vobesoft-formulier van HertogWonen (ingesloten, met een knop om het los te openen). Aanpassen daarvan gaat via hun Vobesoft-account.

## Beeld en bronnen

- Logo en favicon: de eigen SVG's van de oude site (vector, vrijstaand). Voor de footer een lichte variant.
- Woningfoto's: de 53 foto's van de vijf objecten van de oude site, lokaal als webp. Ze zijn maximaal 640 pixels breed (bronbeperking van hun CMS), daarom staan ze alleen in kaarten en galerijen, nooit over de volle breedte.
- De eigen kantoor- en gevelfoto's van de oude site zijn 129 tot 400 pixels en dus onbruikbaar voor de hero. Voor de hero en twee sfeerkaarten is vrij beeld van de Vughterstraat en de Binnendieze gebruikt (Wikimedia Commons, CC BY-SA 4.0, naamsvermelding in `privacy.html`; bronnen in `_bouw/stock/bronnen.md`). Eigen foto's van de straat en het kantoor vervangen deze drie bestanden in één keer.
- Reviews: de dertien reviews uit de bijlage, verbatim (`_bouw/reviews.json`).
- Cijfers en teksten: letterlijk van de oude site (`_bouw/oude-site-teksten.md`), herschreven naar jij-vorm en actieve zinnen.

## Keuring en controle

- `keuring.mjs`: 0 fouten. Titels en beschrijvingen ingekort na de eerste ronde.
- Contrast (browser, alle pagina's, 1440 en 375 breed, statische stand): 0 problemen na de fixes (sterren op licht, statuslabel groen, knopkleur, avatars).
- Ontwerpmeting: schoon op alle pagina's. Blijvende meldingen: "3 onzichtbare tekstblokken" (het bewust verborgen mobiele menu en de skiplink), en enkele inline tekstlinks kleiner dan 44 pixels. De melding over letterspatiëring was een vals alarm van de checker (die zag "sans-serif" in de fallback als serif; de fallback is nu `system-ui`).
- Formulieren end-to-end getest tegen de lokale server. Testdata gewist.
- Geen horizontale scroll op 375; hero-bullets passen op één regel op mobiel.

Gerepareerd tijdens de beoordeling: de hero-foto toonde vooral lucht (opnieuw uitgesneden, vierkant), het sleutellabel in de hero werd door een klasse uit motion.css over de hele foto uitgerekt (klasse verwijderd), het verhuurdersbeeld verwees naar een niet-bestaand bestand.

## Feedbackronde 1 (7 december 2026, verwerkt)

- **Hero opnieuw**: de aangeleverde luchtfoto van de binnenstad met de Sint-Jan staat over de volle breedte, tekst links en hoog, kop op twee regels ("Jouw huurwoning in hartje Den Bosch"). Geen animatie over de foto. Op mobiel staat de tekst op donker en de stad eronder volledig in beeld. De oude deur-opening en de Wikimedia-foto van de Vughterstraat zijn van de homepage af.
- **Zo werkt het** is nu een rij van vier fotokaarten met nummer aan één gestippelde "sleutelrail" die bij het scrollen uitrolt en eindigt in een sleutel; op mobiel een carrousel. Dezelfde component staat op `huren.html` met de langere uitleg.
- **Voor verhuurders** is een donkere sectie met een foto van de sleuteloverdracht in een oranje kader, een kaartje "Beheer, deze maand" (illustratie van wat het beheer doet, geen cijfers), en twee gelijke dienstkaarten (Verhuren, Beheer) waarin elke bullet een eigen icoon heeft.
- **Iconen op de sleutelkaarten**: de cirkel is groter (60 px), ligt altijd boven de foto (de foto schoof er bij hover overheen) en het gaatje zit in een lipje van het label in plaats van los op de foto. Op `verhuren.html` heeft elke bullet een eigen icoon.
- Nieuw beeld: zie `_bouw/stock/bronnen.md`. De aangeleverde heldenfoto is 1024 px breed en is opgeschaald; een groter origineel maakt hem scherper (bestanden `assets/img/hero-denbosch-2048.webp` en `-1024.webp` overschrijven).
- Gecontroleerd met animaties aan (stapsgewijs doorgescrold, niets blijft verborgen), contrast 0 problemen op 1280 en 375, geen horizontale scroll, keuring 0 fouten.

## Open punten voor de eigenaar

1. **Google-score.** 3,3 uit 53 op Google, met recente 1-sterrenreviews over bereikbaarheid en afspraken. De site toont bewust geen cijfer. Beter: die reviews beantwoorden en nieuwe tevreden huurders om een review vragen.
2. **"Meer dan twintig jaar ervaring"** staat op de oude site; de B.V. is van 2015. Bevestigen of aanpassen.
3. **KvK-nummer** (64806626 volgens makelaargids.org) bevestigen; het staat nu nergens op de site.
4. **Openingstijden** bevestigen: de site zegt maandag, dinsdag en donderdag; Google toont woensdag gesloten en vrijdag onbekend.
5. **Tarieven verhuren en beheer** ontbreken op de oude site; nu "vrijblijvende offerte".
6. **Inkomenseis** staat nergens; toevoegen op huren.html als die vast is.
7. **Team.** Geen namen of foto's beschikbaar. Reviews noemen Linda en Maarten; een teamsectie met echte foto's maakt de site persoonlijker.
8. **Eigen foto's van straat, kantoor en gevel** (minimaal 1600 pixels breed) vervangen het vrije beeld in de hero en de sfeerkaarten.
9. **Woningaanbod koppelen** aan de Vobesoft-backend (nu statisch uit `_bouw/catalogus.json`).
10. **Privacyverklaring** is samengevat uit de oude; juridisch laten nakijken.
