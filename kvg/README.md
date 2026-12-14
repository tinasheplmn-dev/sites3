# KVG Kickboksen & Weerbaarheid, website

Nieuwe site voor KVG Kickboksen & Weerbaarheid, Eekbrouwersweg 2G in Den Bosch. Gebouwd op 4 en 5 november 2026 met de skill `website-bouwen`.

## Concept

**Sterk in je lijf. Sterk in je hoofd.** KVG is niet alleen een kickboksschool, maar ook een weerbaarheidsschool: Koos heeft zijn eigen methode, Het Kompas. Dat kompas is de signatuur van de hele site:

- In de hero tekent een grote kompasring zich in en draait mee als je scrolt (inline SVG, opgebouwd in `_bouw/bouw.mjs`).
- De bewijsstrook staat in vier windstreken (N, O, Z, W).
- De bulleticonen staan in kleine kompasringen met een noordstreepje.
- De weerbaarheidssectie zet de zes thema's van Het Kompas letterlijk rond een ring.
- Het logo is een kompas-woordmerk (zie open punten).

Kleur: zwart dominant (#090c0c), donker turquoise als merkvlak (#0a5c59, wit erop 7,8:1), licht turquoise als accent op zwart (#3cc7bb, 9,4:1). Op een turquoise vlak wordt het accent iets lichter (#8fe6dc), zodat ook kleine tekst 7:1 haalt.
Beeldbehandeling: alle foto's zwart-wit met een turquoise toon; bij hover komt de kleur terug.
Typografie: Unbounded (breed en sterk, maar vriendelijk genoeg voor Kabouters en Ladies only) voor koppen, Rethink Sans voor tekst. Beide zelf gehost.

## Pagina's

| Pagina | Doel |
|---|---|
| `index.html` | Overtuigen en naar de proefles: hero, windstreken, drie pijlers, route-kiezer (wie stapt er binnen?), Het Kompas, Koos, weekrooster, reviews, drie stappen |
| `lessen.html` | Alle trainingsvormen: Kabouters, kinderen, jeugd, techniek & sparren, bokszak, bootcamp, outdoor, Ladies only, personal training, wedstrijdvechten, workshops |
| `weerbaarheid.html` | Het Kompas: thema's, drie manieren om het te volgen, ouders aan het woord |
| `rooster.html` | Volledig weekrooster plus de jaarplanning (weerbaarheidsweken, kijkweken, sluitingsdagen) |
| `prijzen.html` | Alle abonnementen met directe inschrijflinks naar trainin.app, plus het kleine lettertje |
| `team.html` | Koos, de vijf trainers met portret, erkend leerbedrijf |
| `proefles.html` | De eigen proeflesplanner (zie hieronder), plus veelgestelde vragen |
| `contact.html` | WhatsApp, bellen, mail, route, formulier dat een bericht in WhatsApp of mail klaarzet, FAQ |

## Techniek

Platte HTML, CSS en JavaScript, geen dependencies.

- Pagina's worden gebouwd met `node _bouw/bouw.mjs` uit `_bouw/paginas/*.html`. Header, footer, rooster, prijzen en het kompas staan op één plek in `bouw.mjs`.
- **Rooster aanpassen:** de array `ROOSTER` bovenin `_bouw/bouw.mjs`. Draai daarna `node _bouw/bouw.mjs`; het weekrooster, de tijden per les, de openingstijden in de footer, de JSON-LD en `js/rooster-data.js` (voor de live "vandaag"-chip) worden er allemaal uit opgebouwd.
- **Prijzen aanpassen:** de array `PRIJZEN` in hetzelfde bestand.
- Motion: `css/motion.css` en `js/motion.js` (fail-open reveals), plus `js/main.js` voor het kompas, de route-kiezer, de vandaag-chip, de WhatsApp-widget en het contactformulier.

### Lokaal bekijken

```bash
node websites/kvg-website/server.js
```

Daarna http://localhost:8450 (staat ook in `.claude/launch.json` als `kvg-website`).

### Uitrollen

Upload de map naar een statische host (Vercel, Netlify, Cloudflare Pages). `vercel.json` zet nette URL's aan; `.vercelignore` houdt `_bouw/` (met 322 MB bronfoto's) buiten de upload.

## Proeflesplanner (toegevoegd op 8 december 2026)

Op `proefles.html` staat een eigen planner volgens de vaste opzet uit de skill:

1. **Gegevens eerst**: voornaam, e-mail, mobiel (niet verplicht) en voor wie de proefles is (mezelf, kind 4-6, kind 7-11, jeugd 12-17; bij een kind ook de voornaam van het kind). Het account ontstaat hier, zonder wachtwoord.
2. **Les, dan tijd**: de bezoeker kiest een les en ziet alleen de trainingen van die les, met in één zin wanneer die les is. Wisselt hij van les, dan wisselen de tijden mee.
3. **Bevestigen**: samenvatting en één vinkje.
4. **Mijn proefles**: een kaart met de datum in een kompasring, knoppen voor agenda (echt `.ics`-bestand), route, verplaatsen en annuleren, de lijst "dit neem je mee" en een voorbeeld van de vier automatische mails (direct, 24 uur vooraf, 2 uur vooraf, de dag erna met het aanbod om lid te worden).

Regels die erin zitten: de momenten komen uit het echte rooster, voor de komende twee weken en minstens twee uur vooruit, en de sluitingsdagen uit de jaarplanning (24, 26 en 31 december, carnaval, Pasen, Koningsdag, 5 mei, Hemelvaart, Pinksteren) worden overgeslagen; een gratis proefles plan je één keer (wie er een heeft, kan alleen verplaatsen of annuleren en ziet "Mijn proefles" in het menu); zonder JavaScript staat er het telefoonnummer.

**Dit is alleen de voorkant.** Account en proefles staan in `localStorage` van de browser van de bezoeker; er gaat niets naar een server en er gaan geen mails uit. Onder de planner staat daarom de regel "Voorbeeld". Die verdwijnt met `demo: false` in `js/proefles-config.js`.

Om hem echt te maken is nodig: opslag van de aanmeldingen, het versturen van de vier mails, een lijst voor de club met wie er komt, en opvolging als iemand niet komt opdagen. Dat sluit aan op `assets/mettafel-backend.js` uit de skill en vraagt een Node-host in plaats van een statische host.

Bestanden: `js/proefles.js` (de kern, op beide sites gelijk), `js/proefles-config.js` (lessen, sluitingsdagen en mailteksten van deze club).

De lessen en tijden van de planner komen uit hetzelfde `ROOSTER` in `_bouw/bouw.mjs` als de rest van de site: één keer aanpassen en opnieuw bouwen is genoeg. Welke les bij welke groep hoort staat in `PLANNER_VOOR` in dat bestand.

## Bestaande systemen overgenomen

- **trainin.app** voor inschrijven en voor leden die hun les reserveren. De inschrijfknoppen op `prijzen.html` gaan direct naar de checkout-pagina's in trainin.app. De proefles loopt sinds 8 december via de eigen planner; het ingesloten trainin-rooster is van de proeflespagina gehaald en staat er nog als link voor leden.
- **WhatsApp** 06 551 237 02 (het nummer achter de knop op de oude site).

## Beeld

Alle foto's komen van de huidige site, gemaakt door Boos fotografie (boosfotos.nl). Originelen staan in `_bouw/bron/`, de webp-versies in `assets/img/`.
- Hero: `2026-03_kvg_14_april_klein-235.jpg` (6000 px, bokszak).
- Teamportretten: de bestanden met naam in de bestandsnaam (Koos, Rick, Marissa, Daphne, Gijs, Hanneke).
- Geen stockfoto's en geen AI-beeld gebruikt.

## Wat de keuring meldde en wat ik herstelde

- Keuring (techniek, tekst, SEO): 0 fouten. Waarschuwing "geen duidelijke knop in de hero" is vals alarm: de hero heeft twee knoppen.
- Variatie (`--streng`): het turquoise lijkt op enkele eerdere sites in andere branches. Het is de opgelegde merkkleur van KVG, dus bewust zo gelaten; het onderscheid zit in het kompasconcept, Unbounded en de zwart-turquoise beeldbehandeling. Binnen Den Bosch is de andere kickboksschool-site (Kickboxing University) zwart met goud, dus geen verwarring.
- Contrastmeting in de browser, 8 pagina's op 1440 en 375: hersteld waren turquoise tekst op lichte vlakken, turquoise eyebrows op het turquoise vlak (nu #8fe6dc), een witte knop op een wit paneel en de kopjes van de prijskaarten. Nu 0 meldingen, behalve de bewust uitgeholde letters in de decoratieve loopband (aria-hidden).
- Ontwerpmeting: tekst onder 16 px opgehoogd, tikdoelen in topbalk, footer en prijslijst naar 44 px, letterspatiëring van de koppen naar 0.
- Mobiel: de hero-kop paste niet op twee regels; nu geschaald zodat "Sterk in je hoofd." op één regel blijft.

## Open punten voor de eigenaar

1. **Prijzen bevestigen** (€39 / €49 / €55 volwassenen, €34 / €39 / €44 kinderen, €29 Kabouters, rittenkaarten, losse les €13). Overgenomen van de huidige prijzenpagina en trainin.app; in de oude site staan nog oudere prijzen in verborgen blokken.
2. **Rooster** is het vaste weekpatroon uit trainin.app (nov 2026). Bij wijzigingen de array in `bouw.mjs` aanpassen.
3. **Logo:** er is alleen een PNG van 225 px met witte achtergrond. Ik heb een kompas-woordmerk gemaakt als één component in `bouw.mjs` (functie `logo`). Lever een vectorlogo aan, dan wissel ik het in één keer.
4. **Google-reviews:** score en aantal niet kunnen uitlezen. Op de site staat daarom "vijf sterren van leden en ouders" zonder getal en zonder link. Graag de Google-link en de actuele score, dan zet ik de score met knop "Bekijk alle reviews" erbij.
5. **KvK:** op de oude site staan drie verschillende nummers (96944757, 76862909, 51407744). Niet op de nieuwe site gezet; graag het juiste nummer.
6. **Lonneke** wordt in reviews als mede-eigenaar genoemd, maar staat niet in het team. Wil je haar erbij?
7. **Rebecka, Anouk en de assistenten:** geen bevestigd portret. Minderjarige teamleden heb ik bewust niet met naam en foto getoond.
8. **Webshop:** de WooCommerce-shop (/kvg-shop/) zit niet in deze statische site. Blijft de shop bestaan, dan zet ik een link in menu en footer.
9. **Beginnerscursus:** de laatste stond gepland in mei 2026 (verlopen). Bij een nieuwe cursus maak ik er een blok voor.
10. **Proefles: eigen planner of trainin.app?** De planner is nu alleen de voorkant. Als hij echt wordt, komen proeflessen niet meer vanzelf in trainin.app terecht. Kies: de planner aansluiten op een eigen achterkant, of de bevestigknop laten doorgaan naar de gratis proefles in trainin.app.
11. Lidmaatschapsvoorwaarden: de PDF op de oude site geeft een 404. Lever de actuele voorwaarden aan voor een eigen pagina.
