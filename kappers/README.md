# Jachtmakelaardij Kappers, nieuwe website

Vernieuwde site voor jachtmakelaardijkappers.nl (Willemstad). Statische HTML, CSS en JavaScript, gegenereerd door `_bouw/bouw.mjs`, met een eigen aanvraag-backend (`server.js`, Mettafel).

## Concept: de steiger

Het verschil met elke andere makelaar is hun eigen verkoophaven aan de Volkeraksluis. De site is daarom ingericht als een steiger:

- **Hero:** eigen drone-beelden van de verkoophaven (uit hun promovideo "Welkom op het water"), kop "Je volgende boot ligt al aan de steiger", met een golvende waterlijn onder de video.
- **USP's als emaille havenborden** (Ligplaats 01, 02, 03) met schroefjes, teak-naar-turquoise omlijning en echte foto's.
- **Het aanbod hangt aan een teakhouten loopplank:** elke boot is een ligplaats met twee meerlijnen, filterbaar op zeil en motor.
- **Het verkoopproces in zes stappen**, als boeien in een vaargeul die zich tekent tijdens het scrollen.
- **"658 boten gingen je voor":** rustige social-proof-sectie op de home met de verdeling zeil/motor, vijf onlangs verkochte boten en een citaat van een verkoper.
- **Het logboek:** alle 658 verkochte boten van hun eigen site, met zoekveld, filter op soort, de tien meest verkochte merken als knoppen en een keuzelijst met alle 204 merken. Er staan eerst 18 boten, "Toon meer" laadt er steeds 36 bij.
- **Reviews als brieven** van kopers en verkopers (hun eigen klantervaringen) naast Google-reviews uit de bijlage.

Huisstijl: hun eigen navy, turquoise (#0095B5) en zand (#D5AE82, gelezen als teak). Typografie Zilla Slab (een slab zoals hun Roboto Slab, maar met karakter) en Gantari. Accentwoorden in koppen alleen in kleur, niet cursief. Bijna scherpe hoeken (2 px), als havenborden.

## Pagina's

`index`, `aanbod` (23 boten, filter en sortering), 23 bootpagina's (`boot-*.html`, galerij met lichtbak, alle specificaties, bezichtigingsformulier), `verkopen` (proces, thuishaven, inruil, waardebepaling), `kopen` (koopproces, keuring, zoekopdracht), `taxatie` (tarieven, aanvraag, boottransport, deeltraject, jachtservices), `verkocht` (logboek), `over-ons`, `contact`, `privacy`, `404`.

## Draaien en uitrollen

```bash
node server.js            # http://localhost:8960
node _bouw/bouw.mjs       # pagina's opnieuw genereren na een wijziging in de data of teksten
```

Formulieren (bezichtiging, waardebepaling, taxatie, zoekopdracht, contact) komen binnen in `_data/*.json`. Beheer: `/beheer?token=...` (zet `BEHEER_TOKEN` in productie). Meldingen per webhook via `MELDING_URL`. Op een statische host zonder Node werken de formulieren niet: dan `server.js` op een Node-host draaien (Railway, Render) of de formulieren koppelen aan een formulierdienst.

## Beeld

- Bootfoto's: hun eigen YachtFocus-fotografie (cdn.openbms-images.com), lokaal als webp, 14 per boot.
- Hero-video, teamfoto's (Niels van Duuren, Okke Kooijman) en kantoorbeelden: stills en fragmenten uit hun eigen YouTube-video.
- Haven, steiger, borden: hun eigen site. Eén sfeerfoto (zeilen-lach) komt ook van hun site en is vermoedelijk stock.
- Keurmerklogo's: hun eigen site.

## Open punten voor de eigenaar

1. **Geen 06-nummer gevonden** op de site, dus geen WhatsApp-widget gebouwd. Is er een mobiel nummer voor WhatsApp, dan is de widget zo toegevoegd.
2. **Google-score:** de site zei alleen "GOED, 87 recensies". De exacte score staat nergens; we tonen daarom het aantal en de sterren per review. Score aanleveren, dan komt hij in de topbalk en structured data.
3. **Rol van Niels van Duuren** (in de video alleen "Jachtmakelaardij Kappers") en van Johanna van Dragt bevestigen. Een portret van Johanna ontbreekt.
4. **Tarieven taxatie** (€ 450 onder 12 m, € 650 voor 12 tot 15 m, incl. btw, excl. reiskosten) overgenomen van de oude site: bevestigen vóór livegang.
5. **Voorraad** is een momentopname van 14 november 2026. Koppelen aan de YachtFocus-feed is de logische volgende stap, zodat het aanbod automatisch bijblijft.
6. **"Ruim vijftig boten aan de steiger"** en "tienduizenden passanten" komen van hun eigen site. Online staan 23 boten te koop: bevestig dat de haven inderdaad meer boten heeft.
7. **Oprichtingsjaar:** de site noemt 2009 en ook "meer dan 20 jaar ervaring". We noemen alleen de 20 jaar.
8. Navi-Sell (België) wordt genoemd, zonder link. URL aanleveren als die erbij moet.
9. EN- en DE-versies van de oude site zijn niet nagebouwd. Bij veel Duitse kopers is een Duitse versie het overwegen waard.
10. Geen KvK-nummer gevonden voor de footer.

## Keuring

`keuring.mjs`: 0 fouten. Contrast gemeten in de browser op alle hoofdpagina's (1440 en 390): alles 7:1 of hoger. Geen horizontale scroll op 375. Formulieren getest tot en met bevestiging; testdata verwijderd.

## Ronde 2 (7 december 2026), na feedback

- **Secties die niet laadden:** de kaartrijen wachtten op een signaal van hun ouder-element dat ontbrak. Hersteld op alle pagina's en nagelopen met animaties aan.
- Sectie "De etalage van watersportend Nederland" van de home gehaald. Openingstijden staan in de footer, op de contactpagina en in het slotblok.
- Logboekpagina ingekort (zie boven) en "Onlangs verkocht" is een rij om opzij te scrollen.
- Specificatiemenu's op bootpagina's staan standaard dicht.
- Koppen letterlijker gemaakt ("Deze boten liggen nu te koop", "Je boot verkopen in zes stappen", "Dit zeggen kopers en verkopers").
