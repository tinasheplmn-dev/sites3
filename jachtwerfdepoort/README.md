# Jachtwerf De Poort, nieuwe website

Gebouwd op 14 november 2026 met de website-bouwen skill. Platte HTML, CSS en JavaScript, geen dependencies.

## Bekijken en bouwen

```bash
node websites/jachtwerfdepoort-website/server.js
```

Daarna open je http://localhost:8830. De pagina's komen uit `_bouw/bouw.mjs` (alle teksten, prijzen en reviews staan daar). Na een wijziging:

```bash
node websites/jachtwerfdepoort-website/_bouw/bouw.mjs
```

Beelden opnieuw verwerken: `python3 -P _bouw/beeld.py` (bron in `_bouw/bron`, stock in `_bouw/stock`).

Uitrollen: de map zoals hij is naar Vercel of een andere statische host. `vercel.json` staat klaar. Interne links gebruiken `.html`, dus het werkt ook zonder die instelling.

## Concept

**Kernbelofte:** zelf varen in Den Bosch zonder vaarbewijs, vanaf € 60 per uur. En je eigen boot in goede handen op dezelfde werf.

**Het idee: de werf en het water.** Kraangeel is de actiekleur, onder elke kop golft een waterlijn en op de bootkaarten staan diepgangsmerken, zoals op een romp. Het gele kraanframe rond de koppen uit de eerste versie is na feedback geschrapt (te druk): de hero is nu een schone foto met de belofte, drie bullets en twee duidelijke knoppen.

**Twee bezoekers, één werf.** Huurders zien in de hero direct de belofte, de prijs en de vaarplanner. Booteigenaren krijgen in de hero een eigen chip ("Eigen boot? Naar de werf") en een donkere werfsectie met een mozaïek van fototegels: de bootlift groot, de zes diensten ernaast.

**Huisstijl:** het logoblauw (#0f70b7) blijft, met diep navy (#0b1f3a) als drager en het geel van de kraan (#f5b700) als actiekleur. Lettertypen: Sofia Sans Extra Condensed (koppen, zoals de belettering op het huidige logo) en Hanken Grotesk (tekst). Eigen iconenset met ronde lijnen: stuurwiel, reddingsboei, sloep, portaalkraan, loods, teakdek en meer.

## Pagina's

| Pagina | Doel |
|---|---|
| `index.html` | Belofte, drie werfbordjes (USP), vloot met prijzen, zo werkt huren, werf, LYNCH Marine, reviews, vragen |
| `varen.html` | Sloep met tarieftabel, grote boten, vaarplanner met live prijs, vaargebied met kaart, reviews van huurders, alle vragen |
| `werf.html` | Zes diensten met foto, bootlift (24 ton), winterstalling (tot 10 m), verkoop, LYNCH Marine, reviews van booteigenaren |
| `contact.html` | Verhuur en werf apart, adres en openingstijden, vraagformulier dat naar de juiste persoon gaat, kaart |

## Functies

- **Vaarplanner** (`varen.html#planner`): kies boot, datum, tijd, vaartijd en personen, zie direct de prijs, verstuur via WhatsApp naar de verhuur of per e-mail. Grote boten zetten automatisch minimaal 6 personen. Geen backend nodig.
- **Vraagformulier** (`contact.html#vraag`): het onderwerp bepaalt het WhatsApp-nummer. Verhuur gaat naar 06 34 93 53 12, al het andere naar de werf op 06 28 51 04 95. Links op de site kunnen het onderwerp vooraf invullen (`?onderwerp=Winterstalling`).
- **WhatsApp-widget** met twee keuzes: boot huren of werf en onderhoud.
- Live openstatus in de hero op basis van de Google-tijden (dagelijks 9.00–19.00).
- Mobiele actiebalk (bellen, WhatsApp, plannen).

## Beeld

- Bijna alles is eigen beeld van de werf uit de mediabibliotheek van de huidige site: de pontonboot, sloep, RIB, parasailboot, de portaalkraan en de loods. Licht en kleur zijn gelijkgetrokken ("helder zomerlicht aan de Maas").
- Zes stockfoto's van Unsplash voor de dienstkaarten (romp in onderhoud, coating, teak, motor, gele kikker, kielzog). Bron per foto in `_bouw/stock/bronnen.md`.
- Logo: het blauwe woordmerk van de huidige site, vrijstaand gemaakt en ook in wit. Favicon: het anker van de huidige site, wit op navy.

## Bronnen en cijfers

- Inhoud: volledige uitlezing van de 7 pagina's van jachtwerfdepoort.nl, zie `_bouw/onderzoek-site.md`.
- Google: 4,5 uit 48 reviews, categorie Marina, dagelijks 9.00–19.00 (gezien op 14 november 2026).
- Reviews: verbatim uit de aangeleverde bijlage, licht gepolijst, strekking ongewijzigd.

## Keuring

- `keuring.mjs`: 0 fouten. Waarschuwingen: geen README (nu opgelost), drie kraanfoto's net boven 300 kB (opnieuw gecomprimeerd, één staat op 304 kB), og.jpg zonder webp (bewust, voor social media), "geen duidelijke knop in de hero" (vals alarm: er staan twee grote knoppen).
- Browsermetingen op 1440 en 375: geen horizontale scroll, bullets op één regel, contrast in orde. Resterende meldingen zijn tekst op foto's met een donkere overlay (het script ziet de foto niet) en decoratieve cijfers.
- Gerepareerd na de controle: kop van vier naar twee regels, zwevende badges die uitrekten over de foto, telefoonnummers die afbraken in de topbalk, bullets die op mobiel naar twee regels liepen.
- Ronde 2 (7 december 2026), na feedback: geel frame weg uit alle koppen en secties, telefoonknop in de hero wit en gevuld, werfsectie op de homepage opnieuw ingedeeld, minder witruimte tussen secties, witte bullettekst op witte bootkaarten hersteld, de drie voordelen bij winterstalling bleven onzichtbaar (fout in de scroll-animatie) en staan er nu, iconen Safari-proof gemaakt (niet in Safari zelf nagekeken).

## Open punten

1. **Prijzen bevestigen.** Overgenomen van de huidige site: sloep € 60 / € 100 / € 150, pontonboot € 250 (3 uur, inclusief drankjes), RIB € 950, parasailboot € 1.250. Op de huidige site staat bij de RIB-tegel "vanaf € 250", in de prijslijst € 950. Wij tonen € 950. Klopt dat?
2. **Pontonboot:** vaart die met of zonder kapitein? De huidige site zegt het niet. Nu staat er "3 uur, inclusief drankjes".
3. **Sleepboot en limousine.** Reviews noemen een gehuurde sleepboot en kinderen die in "de limousine" mochten zitten. Die staan niet op de huidige site en dus ook niet op de nieuwe. Willen jullie ze erbij?
4. **Openingstijden.** De site toont de Google-tijden (dagelijks 9.00–19.00). Kloppen die, ook buiten het seizoen?
5. **Huisnummer.** De site zegt Gemaalweg 5a, Google zegt Gemaalweg 5. Graag gelijktrekken in het Google-profiel.
6. **Winterstalling, bootlift, onderhoud:** geen prijzen bekend. Een richtprijs per meter zou helpen.
7. **Verkoop:** er is geen aanbod met foto's. Een lijstje van wat er nu te koop staat maakt de pagina sterker.
8. **Ligplaatsen:** het huidige formulier noemt "Ligplaats", maar er staat verder niets over. Bieden jullie ligplaatsen aan?
9. **Team.** Namen uit de reviews (Wim, Twan, Carolien) zijn niet gebruikt als teamsectie, omdat foto's en rollen ontbreken. Een foto van Wim aan het werk zou de werfpagina veel persoonlijker maken.
10. **Socials.** Er zijn geen socials gevonden. Bestaan die wel, dan voegen we ze toe in de footer.
11. **Hero-foto.** De hero gebruikt een staande WhatsApp-foto die liggend is bijgesneden. Een liggende foto of een korte drone-video van de pontonboot op de Maas zou de opening nog sterker maken.
