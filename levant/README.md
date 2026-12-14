# Levant Golf & Dining: nieuwe website

Vernieuwde site voor Levant (Golf & Country Course De Schoot B.V.), Schootsedijk 18, Sint-Oedenrode. Zeven pagina's, platte HTML, CSS en JavaScript, zonder dependencies.

## Bekijken

```
node server.js
```
Daarna http://localhost:8780. In de Claude-app staat hij in `.claude/launch.json` als `levant-website`.

Pagina's aanpassen: alles wordt gebouwd uit `_bouw/bouw.mjs` (teksten, prijzen, reviews, holes) en `_bouw/menukaart.json` (de complete menukaart). Na een wijziging: `node _bouw/bouw.mjs`.

Uitrollen: map uploaden naar Vercel (of elke statische host). `vercel.json` zet nette URL's aan; interne links werken ook zonder.

## Het concept

Levant betekent het oosten, waar de zon opkomt: een plek waar werelden samenkomen. De site maakt daar een poort van. **De Levantijnse boog** is het venster waardoor je de baan en de tafel ziet.

- **Wow-moment:** de headervideo trekt bij het scrollen samen tot een boogvenster met een messing lijn eromheen, met daarin "Waar de zon opkomt". Op telefoons staat de video gewoon vol in beeld.
- **Holeverkenner:** alle negen getekende plattegronden van de huidige site, met par, afstand en wat er op die hole speelt (uit de local rules).
- **Teetime-balk in de hero:** datum, aantal spelers, voorkeurstijd en "Zoek starttijd". De huidige site had geen widget, alleen een knop. Deze stuurt datum en uur door naar Nexxchange (`/search/teetimes/levant?date=DD.MM.YYYY&hour=HH`, getest). Het aantal spelers kiest de gast daar zelf: Nexxchange neemt dat niet via de link over.
- **Live info:** het weer op de baan (Open-Meteo, gratis, geen sleutel), de baanstatus uit `assets/baanstatus.json` en of het restaurant nu open is.
- Palet uit hun eigen huisstijl en het restaurant: espresso #241a17, crème #f6f1eb, messing #c6a26f, fluweelrood #6e2320 als dining-accent. Letters: Tenor Sans voor koppen (strak en high-end, zonder cursieve accentwoorden) en Red Hat Text (in plaats van het betaalde Azo Sans). Bullets krijgen elk een eigen lijnicoon (vlag, munt, bord, klok, polo, golftas) in een boogje met messing rand; kaarten zijn boogvensters met een messing verloop als rand. Reviews staan als gastenboek: een ingelijste donkere kaart met dubbele messing lijn, de score in een medaillon en monogramkaartjes.

## Pagina's

| Pagina | Doel |
|---|---|
| index.html | Starttijd zoeken, de drie redenen, holes, dining, verhaal, academy-route, reviews, events, praktisch |
| golfbaan.html | Holes, scorekaart, Short Course, oefenen, greenkeeping, local rules, downloads (pdf's lokaal) |
| tarieven.html | Greenfees, Short Course, oefenen, summer season, all-in lidmaatschap, aanvraagformulier |
| academy.html | Lessen met prijzen, winterpakket, vier clinics, The First Swing, baanpermissie, aanvraag |
| dining.html | Verhaal, complete menukaart (keuken en dranken, inklapbaar), sfeer, tafel aanvragen, vragen |
| zakelijk.html | Events, Business at Levant, partners, vrijblijvende aanvraag |
| contact.html | Gegevens, openingstijden, route, contactformulier, veelgestelde vragen |

Formulieren openen het mailprogramma met alles ingevuld (reception@ of events@levant.nl). Er is geen backend nodig.

## Beeld

Alles is eigen beeld van levant.nl en levantdining.nl, lokaal in `assets/img` (webp). De headervideo komt van hun Vimeo (alleen 720p beschikbaar). Ik heb hem opgeschaald met lanczos, licht verscherpt, warm gegradeerd zodat hij bij het palet past, en er een naadloze lus van 15 seconden van gemaakt: 2,6 MB voor desktop en 1,1 MB voor mobiel, met een poster.

## Keuring

- `keuring.mjs`: 0 fouten. Eerder gevonden en opgelost: video te zwaar (13,8 MB, nu 2,6 MB), partnerlogo's zonder breedte en hoogte, een te zwaar beeld.
- Contrastmeting in de browser: messingkleurige labels haalden 6,1 tot 6,8:1, nu donkerder (#5c4022, boven 7:1). Accentwoorden en de kop van de slotband stonden donker op donker, nu licht. Overige meldingen gaan over tekst op de video en op de foto's; de meter ziet het beeld eronder niet.
- Mobiel (375 breed): de hero liep boven het scherm uit door de teetime-balk. Nu heeft de hero een natuurlijke hoogte en staat het formulier in twee kolommen. Geen horizontale scroll; knoppen, links en de spelerskeuze zijn minstens 44 pixels.
- Bewust laten staan: `range-matten.webp` is 318 kB (net boven de 300) omdat het een volle hero-foto is. Dining.html heeft 1.239 DOM-elementen omdat de hele menukaart erin staat; die moet vindbaar zijn.

## Ronde 2 (feedback 7 december)

- Koptekst is nu "Golfen en dineren in Sint-Oedenrode"; de regel over Nexxchange onder de teetime-balk is weg.
- Nieuw koplettertype (Tenor Sans in plaats van EB Garamond), geen cursieve accentwoorden meer.
- Bullets: per punt een eigen icoon in een messing boogje.
- "Van de green aan tafel" heet nu "Eten en drinken na je ronde"; de restaurantkop op de homepage is "Lunch, borrel en diner in ons restaurant".
- De sectie met de Arabische tekst is van de homepage af; de uitleg van de naam staat (zonder Arabisch) bij Ons verhaal op dining.html, met de foto van de gedekte tafel.
- Aangeleverde verscherpte dinerzaal-foto vervangt de oude (dining-hero en eventband).
- Reviewsectie opnieuw ontworpen, zonder de bruine boogvorm.
- Menukaart: alleen de eerste groep staat open, de rest is dichtgeklapt (ook bij de dranken).
- The First Swing: foto van de ballenmand op de range.

## Open punten

1. **Score en reviews:** 4,0 uit 170 Google-reviews (opgave). De reviews in de bijlage staan op naam van Golfbaan De Schoot. Zet de link "Bekijk alle reviews" op de echte profiel-URL van Levant als die er is (nu een zoeklink).
2. **Headervideo:** de video toont palmbomen, het is dus stockmateriaal en niet de eigen baan. Een drone-opname van Levant zelf (1080p of hoger) maakt de opening echt.
3. **Baanstatus:** de receptie werkt `assets/baanstatus.json` bij. Is het bestand ouder dan 36 uur, dan toont de site de status niet. Komt de status uit Nexxchange of een plugin, dan kan dat later automatisch.
4. **Restaurant reserveren:** levantdining.nl/reserveren gaf een 404 en er is geen reserveringssysteem gevonden. Nu gaat een aanvraag per mail naar reception@levant.nl. Een echt reserveringssysteem (eigen systeem of TheFork/Zenchef) is de logische volgende stap.
5. **Prijzen bevestigen** voor livegang: greenfees, Short Course, oefenfaciliteiten, summer season, lessen, clinics, winterpakket en de menukaart.
6. **Jaarlidmaatschap:** staat "op aanvraag", net als op de huidige site. Het inschrijfformulier noemt andere leeftijdsgrenzen (28-39, 18-27) dan de tarieventabel (26-39, 19-25); ik heb de tabel aangehouden.
7. **Wijnkaart:** zit niet in de tekst van de menu-pdf. Aanleveren als die er is.
8. **Teamleden:** geen namen van pro's, chef of management gevonden. Met namen en foto's wordt de Academy-pagina sterker.
9. **Facebook en LinkedIn:** de iconen op de huidige site hebben geen link. Alleen Instagram is opgenomen.
10. **Domein:** canonicals en sitemap gaan uit van https://www.levant.nl. De restaurantsite levantdining.nl kan doorverwijzen naar /dining.html.
11. **Engelse versie:** de huidige site is tweetalig. Deze versie is alleen Nederlands; een volledige Engelse versie is een vervolgstap. Een half vertaalde site oogt slordig.
