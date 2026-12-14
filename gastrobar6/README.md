# Gastrobar 6, nieuwe website

Casual fine dining aan de Karrenstraat 6 in 's-Hertogenbosch. Gebouwd op 28 september 2026 met de website-bouwen-skill, op basis van eigen onderzoek (oude site volledig uitgelezen, reputatie op Google, TripAdvisor en TheFork, branche-benchmarks) en de aangeleverde reviews en klantfoto's.

## Het concept

**Zes.** Karrenstraat 6, Gastrobar 6, tot zes gangen, twaalf wijnen. Het cijfer draagt de site: als dun watermerk in de hero, als gangenteller die van 1 naar 6 telt terwijl je door de avond scrolt, als het gouden cijfer in het logo. De site is donker, zoals de zaak 's avonds, met de borden als lichtbron.

- **Kernbelofte:** sterrenchef-eten aan tafel of aan de bar, zonder stijve sfeer, met bij elke gang een wijn die wordt uitgelegd.
- **Bewijs:** 4,6 uit 315 Google-reviews, nummer 2 van 419 restaurants in Den Bosch op TripAdvisor (Travellers' Choice 2026), 8,9 op TheFork, chef Freek Broeders met een Michelinster bij De Fuik (2008) en bij Sense (2011), lid Euro-Toques.
- **Signatuur:** de gangenteller (sectie "Zo verloopt je avond") en de Experience-kiezer (4, 5 of 6 gangen met wijn, prijs rekent live mee).

## Ontwerpkeuzes

| Onderdeel | Keuze | Waarom |
|---|---|---|
| Kleur | Warm gebroken zwart (#14110f), goud (#d2b06a), bordeaux (#7a1f2e) | Goud komt uit de oude huisstijl (#dfc15e), warmer gemaakt zodat het 9:1 haalt op donker. Bordeaux is de kleur van het echte logo. Een donkere site is in het archief nog nauwelijks gemaakt. |
| Typografie | Italiana (koppen, cijfers, prijzen) en Onest (body) | Italiana is dun en hoog, verwant aan de 6 in het logo. Beide nog niet eerder gebruikt in het archief. Zelf gehost in `assets/fonts/`. |
| Vorm | Scherp (radius 2 px), knoppen rechthoekig | Past bij het strakke, donkere beeld. Geen pil, geen 12 px-hoeken. |
| Logo | Nagetekend als inline SVG (`.logo`) | Het origineel is een PNG van 200 px. De SVG staat op één plek per pagina en is in één handeling te vervangen. |
| Reserveren | Eigen systeem, powered by Mettafel | De oude site linkt naar een TheFork-widget (commissie per couvert, opent in een nieuw tabblad). Het eigen paneel klapt rechtsonder open, toont live beschikbaarheid en bevestigt direct. TheFork blijft bruikbaar als terugval: de widget-URL staat in het dossier. |
| Belknoppen | Geen | Horeca-regel uit de skill: de site bestaat om belletjes te schelen. Het nummer staat als tekst in topbalk en footer. |

## Pagina's

- `index.html`: hero, drie redenen, Experience-kiezer, de avond in zes stappen, wijn, reviews met klantfoto's, Freek en Geert, gezelschappen, praktisch, slotband
- `menukaart.html`: Experience, à la carte (inklapbaar per categorie, eerste open), wijnkaart (huiswijnen, champagne, 12 wit, 12 rood)
- `reserveren.html`: het reserveringssysteem vast op de pagina, plus praktische blokken en FAQ
- `gezelschappen.html`: private dining, walking dinner, afhuren, borrel, gin-tonic tasting, kaas- en wijnmasterclass, aanvraagformulier
- `over-ons.html`: het verhaal, tijdlijn, Euro-Toques, sfeerfilm, fotostrook, werken bij
- `contact.html`: gegevens, kaart, contactformulier, zeven veelgestelde vragen (FAQPage)

## Draaien en uitrollen

Lokaal:

```bash
cd websites/gastrobar6-website && node server.js
```

Dan http://localhost:8152. De beheerpagina voor reserveringen en berichten: http://localhost:8152/beheer?token=mettafel. In `.claude/launch.json` staat de site als `gastrobar6-website`.

Uitrollen: de site heeft een Node-host nodig (Railway, Render, Fly of een VPS) omdat het reserveringssysteem in `server.js` zit. Zet deze omgevingsvariabelen:

- `BEHEER_TOKEN`: het wachtwoord van de beheerpagina (verplicht in productie)
- `MELDING_URL`: optioneel, een webhook die bij elke reservering of bericht een JSON-melding krijgt
- `PORT`: door de host gezet

Op een puur statische host (Vercel, `vercel.json` staat klaar) werkt de site ook: `js/demo-api.js` vangt de API-aanroepen dan op in de browser, zodat de flow te proberen is. Reserveringen komen dan niet bij de zaak binnen. Dat is een demostand, geen productie.

Instellingen van het reserveringssysteem staan bovenin `server.js` (`INSTELLINGEN`): capaciteit per tijdslot (nu 16 gasten), online-grens (8 personen), tijdslots per weekdag. Dezelfde tijdslots staan in `js/reserveer.js` en `js/demo-api.js` als terugval; houd ze gelijk.

## Kaart en wijnen bijwerken

De menukaart en wijnkaart staan in `_bouw/catalogus.json`. Na een wijziging:

```bash
node _bouw/genereer-kaart.mjs
```

Dat vult de blokken tussen de markers in `menukaart.html`. Een seizoensmenu (bijvoorbeeld het kerstmenu) zet je in `seizoensmenu` in dat bestand; het verschijnt dan bovenaan de kaart. Nu staat het op `null`.

## Beeld

- 68 originelen van de oude site gedownload, 44 geselecteerd, naar webp gezet (1000 tot 2000 px, alle onder 300 kB).
- 13 klantfoto's uit de bijlage, in de reviewsectie (`assets/img/gast-*.webp`).
- Video van de oude site (480x768, WhatsApp-kwaliteit) geknipt tot 9 seconden, alleen klein in beeld op de over-onspagina.
- OG-beeld gerenderd uit `_bouw/og.html`.

## Keuring

`node ~/.claude/skills/website-bouwen/scripts/keuring.mjs websites/gastrobar6-website websites,~/sites-deploy/repo`: 0 fouten. Gerepareerd na de eerste ronde: twee beelden boven 300 kB gecomprimeerd, drie meta descriptions ingekort, JSON-LD toegevoegd aan menukaart en gezelschappen. In de browser gemeten op 1440 en 390 (contrast en maten), reserveringsflow doorlopen tot en met bevestiging, beheerpagina gecontroleerd, testdata verwijderd.

## Open punten voor de eigenaar

1. **Keukentijden en laatste reservering per dag.** Nu: tafels van 17.30 tot 20.30, vrijdag en zaterdag tot 21.00. Nergens op de oude site gevonden.
2. **Capaciteit per tijdslot** (nu 16 gasten per half uur) en de **online-grens** (nu 8 personen).
3. **Prijzen bevestigen** vóór livegang. Op de oude site stonden twee prijzen voor de charcuteries (€ 12,50 en € 9,75) en de Stolwijker (€ 7,50 en € 6,50); de hoogste is overgenomen. Het kerstmenu 2025 is niet overgenomen.
4. **Welk Instagram-account actief is:** @gastrobar6 of @gastrobar6denbosch. Nu linkt de site naar @gastrobar6.
5. **KvK-nummer** voor de footer.
6. **Grotere portretfoto's** van Freek en Geert (nu 200x300 px, alleen klein gebruikt) en liefst een teamfoto in de zaal.
7. **Cadeaubonnen:** op de nieuwe site als aanvraag via het contactformulier. Bevestigen of dat klopt, of dat er bonnen met vaste bedragen moeten komen.
8. **Parkeren:** geen specifieke garage genoemd. Wil je er een noemen, dan hoort dat in de FAQ op contact.html.
9. **Vacatures:** de tekst van de oude site (bediening, afwas) staat op over-ons.html. Bijwerken als het niet meer klopt.
10. **E-mailmeldingen:** met `MELDING_URL` krijgt de zaak elke reservering direct binnen. Zonder staat alles op de beheerpagina.

## Ronde 9 december 2026: header en "Zo verloopt je avond"

- **Hero full bleed:** eigen foto (`gerecht-dessert.webp`) opnieuw gezet als bord in het donker, met schaduw links voor de tekst. Beelden `assets/img/hero-breed.webp` (2400), `-1400` en `-mobiel`. De TripAdvisor-plek, Travellers' Choice en de Google-score staan als één regel onderaan de hero (`.hero-eer`). Het watermerk-cijfer en het losse fotokader zijn uit de hero.
- **Zo verloopt je avond:** links een staand beeld dat per stap wisselt met het grote cijfer, rechts de zes stappen aan een gouden lijn die traploos meeloopt met het scrollen (`[data-avond]` in `js/main.js`, zet `--avond-p` en `.actief`). Op mobiel staat de foto per stap in de lijst.
