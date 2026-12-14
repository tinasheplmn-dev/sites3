# Fujiyama Gym, nieuwe website

Vechtsportschool in Den Bosch (boksen, kickboksen, MMA, kapap, bokszaktraining, HIIT, jeugd en personal training). Gebouwd op 4 november 2026 met de skill website-bouwen, zonder vragenronde (de opdrachtgever sliep en liet de keuzes aan mij).

## Bekijken

```bash
cd websites/fujiyama-website && node server.js
```

Daarna http://localhost:8440. In de app: preview `fujiyama-website` uit `.claude/launch.json`.

## Concept: de zaal zelf

De foto van de zaal doet het werk. Zwart, donkerrood en wit, zoals de muren, de kussens en de vloer.

- **Hero:** de aangeleverde headerfoto over de volle breedte, zo open mogelijk. Alleen een zachte schaduw achter de tekst en onder het menu; de rest van de foto is vrij. (Ronde 2, 8 dec 2026: de bergkam, de rode zon en het Japanse schrift zijn weggehaald op verzoek.)
- **Cijferbalk:** hangt over de onderrand van de header: 4,9 uit 5, sinds 2002, 7 sporten, €0 inschrijfgeld, elk met een eigen icoon.
- **Drie troefkaarten** (01, 02, 03): hoge fotokaarten met rode verloop-omlijning, een eigen icoon, één zin en een feit onderaan. Ernaast een korte review.
- **Hangende lessen:** de acht lessen hangen als bokszakken aan kettinkjes en zwaaien zacht bij hover.
- **Proeflesplanner** (proefles.html): kies je les, kies een echt moment uit het rooster (de komende drie weken), vul je gegevens in. Rechts een "toegangskaartje" dat live meeloopt. Na bevestigen: samenvatting, agendabestand (.ics) en routeknop.
- Verder: live chip met de eerstvolgende les, weekrooster dat vandaag markeert, Instagram-collage met echte posts, WhatsApp-widget, mobiele actiebalk.

**Kleur:** zwart (#0e0c0d), donkerrood (#a8121c), diep rood (#7c0d15), gebroken wit (#f4f1ee). Rood als tekst op zwart alleen groot (#f04a54). Alles haalt 7:1 voor gewone tekst.
**Letters:** Kanit (koppen) en Chivo (tekst), zelf gehost.
**Logo:** de bestaande rode F en witte G opnieuw getekend als vector (`logoSvg` in `_bouw/bouw.mjs`), omdat het origineel alleen als kleine jpg bestaat.

## Pagina's

index, lessen, rooster (rooster en prijzen), personal-training, de-gym, reviews, proefles, contact.

## Aanpassen

Alle teksten, het rooster, de prijzen, openingstijden en reviews staan bovenin `_bouw/bouw.mjs`. Pas daar aan en draai:

```bash
node _bouw/bouw.mjs
```

CSS staat in `_bouw/site.css` (wordt met `_bouw/motion.css` samengevoegd tot `css/style.css`). Beeld: regels in `_bouw/beeld.txt`, omzetten met `zsh _bouw/beeld.sh`.

## Proeflesplanner en vragen (powered by Mettafel)

De planner (`js/planner.js`) haalt de momenten uit het rooster in `_bouw/bouw.mjs` (`ROOSTER`): pas je het rooster aan, dan klopt de planner vanzelf. In `PLANNER` staat hoeveel dagen vooruit (21), hoeveel momenten (8) en de dagen zonder les (`dicht`, nu Kerst en nieuwjaarsdag). Lessen zijn vrije inloop, dus er is geen maximum per les.

De aanvraag gaat naar de eigen backend in `server.js` (`/api/proefles`, met les, datum en tijd). De eigenaar ziet alles op `/beheer?token=...` met statussen (nieuw, gebeld, ingepland, lid geworden). Lukt versturen niet (statische hosting), dan opent WhatsApp met de aanvraag al ingevuld. Het vraagformulier op de contactpagina werkt hetzelfde (`/api/vraag`).

## Uitrollen

- Met formulieren: een Node-host (Railway, Render, Fly). Zet `BEHEER_TOKEN` (verplicht) en optioneel `MELDING_URL` (webhook voor een melding per aanvraag).
- Alleen statisch (Vercel): `vercel.json` staat klaar; de formulieren vallen dan terug op WhatsApp.

## Beeld

Eigen beeld: headerfoto van de opdrachtgever, foto's van de huidige site (groepsfoto's 2025, zwart-witfoto van de ring door JPSpictures, MMA, kapap) en 14 Instagram-posts. Vijf stockfoto's (Pexels) waar eigen beeld te klein of te korrelig was, zie `_bouw/stock/bronnen.md`.

## Keuring

- `keuring.mjs`: techniek, tekst en SEO zonder fouten. Overgebleven waarschuwing "geen duidelijke knop in de hero" is een vals alarm (de hero heeft twee knoppen; het script knipt de hero af bij de bergkam-SVG).
- Variatie (`--streng`): de accentkleur rood lijkt op 28 eerdere sites. Bewust: zwart, donkerrood en wit zijn opgelegd door de opdrachtgever. Het onderscheid zit in het concept (zon, berg, kussenvormen, hangende kaarten) en de letters. Olympia Gym (ook Den Bosch, ook zwart-rood) is scherp en hoekig met een halterschijf; deze site is rond en Japans.
- Browser, op 1440 en 390 op alle acht pagina's: contrast 0 problemen, geen horizontale scroll. Gerepareerd: rood iets donkerder gezet (wit erop van 6,9 naar 7,6:1), naam in de uitgelichte review op licht vlak, tekstlink in het formulier, tikdoelen in topbalk, footer en kruimelpad, hero-bullets ingekort tot één regel, WhatsApp-knop op mobiel pas na de hero zodat hij de knoppen niet raakt.
- `meten.js` meldt nog "letterspatiëring kop": vals alarm, het script ziet "sans-serif" in de fontstack als serif. En "onzichtbare inhoud": dat zijn het dichte mobiele menu, de WhatsApp-kaart en de hover-bijschriften van de collage.

## Ronde 2 (8 december 2026)

Berg, zon en katakana uit de header, minder schaduw over de headerfoto, nieuwe USP-sectie (cijferbalk en troefkaarten), drie extra stockfoto's en de proeflesplanner. Getest met animaties aan (scrolltest op alle acht pagina's op 1440, home en planner op 390): alles komt in beeld, geen horizontale scroll, keuring 0 fouten. Planner van begin tot eind getest, testdata verwijderd.

## Open punten

0. **Planner:** vakanties en andere dagen zonder les staan nog niet in `dicht` (alleen Kerst en nieuwjaarsdag). Geef de sluitingsdagen door.

1. **Prijzen bevestigen.** Overgenomen van /membership (bijgewerkt 29-01-2026). De FAQ van de oude site noemt voor de combi €45 en elders €47; de site toont €47. Personal training: pagina zegt €70, de oude metatekst €60.
2. **Rooster:** overgenomen van /rooster (27-10-2026). Kickboksen (volwassenen) staat alleen op woensdag terwijl het abonnement "2 trainingen per week" noemt. HIIT staat 4 keer in het rooster, het abonnement noemt 5. Graag checken.
3. **TRX en Ladies Only** komen voor in reviews (en TRX op het oude formulier), maar staan niet in het rooster. Daarom niet als les op de site gezet. Bestaan ze nog, dan voegen we ze toe.
4. **Reviewscore:** 4,9 uit 75 is overgenomen van de opdrachtgever; de oude site had in de code 4,8 uit 150. Even naast het Google-profiel leggen.
5. **Trainers:** er zijn geen trainersfoto's. Savana en Rick staan als initialen; een portret per coach maakt de PT-pagina veel sterker. Namen in reviews (Emiel, René, Gino, Anton) staan niet op een teampagina; wil je een teamsectie, lever dan namen, rollen en foto's aan.
6. **Opgericht 2002:** de oude site zegt ook "al 30 jaar". Ik heb 2002 gebruikt (staat letterlijk op over-ons) en "ruim 20 jaar".
7. **KvK:** footer 17161783, privacyverklaring 1716178. Ik gebruik 17161783.
8. **Review Geoffry Beuving** (weer lopen na dwarslaesie) staat uitgelicht. Het is een sterke maar persoonlijke gezondheidsclaim; even checken of hij het goed vindt.
9. **Jeugdfonds:** de link naar het Jeugdfonds Sport 's-Hertogenbosch ontbreekt nog (de oude site linkt nergens heen).
10. **Logo:** lever het originele FG-logo als vector aan als dat bestaat.
11. Foto van kinderen (jeugdles) staat al op hun eigen Instagram; check of dat ook voor de site akkoord is.
