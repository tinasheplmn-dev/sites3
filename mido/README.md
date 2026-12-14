# Mido Barbershop, Den Bosch

Nieuwe site voor de barbershop aan de Orthenstraat 37, met een eigen reserveringssysteem (powered by Mettafel). Vier pagina's, platte HTML/CSS/JS plus één Node-bestand als server. Gebouwd 28 september 2026 met de website-bouwen-skill.

## Let op: er was geen site

De opgegeven pagina (barbershop.ivof.com/mido-barbershop) is een automatisch gegenereerde directorypagina met een placeholder-mailadres, geen eigen site. Er is dus geen huisstijl, prijslijst of beeld van de zaak overgenomen. De inhoud komt uit de 13 Google-reviews in de bijlage en de opgave van de eigenaar (4,9 uit 115 reviews). Zie `_bouw/dossier.md`.

## Het concept

**Kernbelofte:** geknipt zoals jij het bedoelt. Boek online of app Mido, vaak zit je dezelfde dag nog in de stoel. Elke claim komt uit de reviews: "precies gedaan wat ik bedoelde", "kon meteen terecht", "afspreken via WhatsApp", "voor volwassenen en kinderen", "betaalbare prijs".

**Het ene idee: de kapperspaal.** Rood, wit en blauw als één draaiende streep die door de hele site loopt: als scrollmeter langs de linkerrand (`.scrollpaal`, draait mee met `--scroll`), als lint bovenop elke kaart, als rand om elk beeld, als draaiend paaltje in het logo. Verder is de site stil: donker navy, koel gebroken wit, condensed hoofdletters, scherpe hoeken.

**Typografie:** Big Shoulders Display 800/900 (koppen) en Karla (body), zelf gehost. Beide nog niet in het archief; blauw als hoofdkleur was nog vrij.

**Kleur (css/style.css):** inkt #0a1730, inkt-2 #10214a, papier #f3f4f7, papier-2 #e9ebf1, blauw #1d4ed8 (de paal) en #163a9e (tekst), blauw-licht #8fb0ff (op donker), rood #c8102e (paal en knop), #ff5c73 (rood accentwoord op donker, 6:1).

## Pagina's

- `index.html`: donkere hero met paal-omlijst beeld en zwevende scorekaart, drie afspraakkaartjes (USP's), het bord (diensten), reviews als nummerkaartjes, over Mido, zo werkt boeken, praktisch, slotband.
- `afspraak.html`: het reserveringssysteem, vier stappen op één pagina.
- `diensten.html`: zes diensten, inklapbaar, elk met boekknop.
- `contact.html`: adres, tijden, WhatsApp-formulier, kaart, FAQ (FAQPage-JSON-LD).

`_bouw/genereer.py` bouwt de drie subpagina's uit `index.html` (header en footer). Header aangepast? Draai `python3 _bouw/genereer.py`.

## Het reserveringssysteem

Vier stappen op één pagina: behandeling, dag, tijd, naam en nummer. Daarna een bevestiging met afspraaknummer en een agenda-bestand.

- **Eén bron:** `js/agenda.js` bevat openingstijden, gesloten datums, aantal stoelen, diensten, duur en de slotberekening. Browser en server gebruiken hetzelfde bestand; pas alleen daar aan.
- **Met server** (`node server.js`): `api/agenda`, `api/dagen`, `api/beschikbaar` en `api/boeking`. Dubbele boekingen worden geweigerd (409). Opslag in `_data/boeking.json`. Mido ziet alles op `/beheer?token=...`: nieuwste bovenaan, status per afspraak.
- **Zonder server** (statische host of demo-link): dezelfde tijden worden in de browser uitgerekend, de afspraak wordt op het toestel bewaard en de klant stuurt hem met één tik via WhatsApp naar Mido.
- Dagen zonder vrije tijd (na sluitingstijd, zondag, vol) zijn doorgestreept; de eerste vrije dag wordt vanzelf gekozen.
- Op de homepage toont de afsprakenkaart live de eerstvolgende vrije tijden; een tik opent de boekpagina met alles ingevuld.

**Waarom het eerder "niet werkte":** 's avonds bleef vandaag aanklikbaar terwijl er geen tijden meer waren, en zonder draaiende Node-server viel de agenda helemaal weg. Beide zijn opgelost.

In productie: zet `BEHEER_TOKEN` (wachtwoord van de beheerpagina) en eventueel `MELDING_URL` (webhook die bij elke nieuwe afspraak een bericht krijgt).

## Ronde 2 (7 december 2026)

- Header-kop gegarandeerd op twee regels (de letter schaalt met de kolom), bullets met elk een eigen pictogram in een rondje met de paal als rand.
- Alle sectiekoppen op één regel, ook op mobiel ("Waarom klanten terugkomen").
- "In een minuut geboekt" opnieuw ontworpen: een tijdlijn van 0:00 tot 1:00 langs de paal, naast een live afsprakenkaart.
- Per sectie een upgrade: redenen met een review als bewijs, het bord met klikbare diensten, een scorebord naast de uitgelichte review, een Google-icoon per review, een citaat op de foto bij Over Mido, tijden en adres naast de kaart.
- De header is bewust niet omgebouwd naar een foto over de volle breedte, omdat daar niet om gevraagd is. Dat kan alsnog.

## Beeld

Alleen stock (Unsplash en Pexels, bronnen in `_bouw/stock/bronnen.md`), ingezet als sfeer: barbier aan het werk, gereedschap, scheren, een jongen in de stoel. Nergens gepresenteerd als "dit is Mido" en nooit bij een review. Favicon en OG-beeld zijn een getekende paal in navy.

## Draaien en uitrollen

```bash
node websites/mido-website/server.js
```
Dan http://localhost:8181 (beheer: http://localhost:8181/beheer?token=mido). Geregistreerd in `.claude/launch.json` als `mido`.

Uitrollen: een Node-host (Railway, Render, Fly of een VPS), want de API en de opslag draaien in `server.js`. Zet `PORT`, `BEHEER_TOKEN` en eventueel `MELDING_URL`. Zorg dat `_data/` blijft bestaan tussen deploys (volume) of vervang de JSON-opslag door een database als het drukker wordt. Op een puur statische host werkt de site ook; boeken loopt dan via de WhatsApp-bevestiging en de beheerpagina ontbreekt.

## Keuring

`keuring.mjs`: 0 fouten. Ronde 2 is met animaties aan gecontroleerd op 1024, 1440 en 375: koppen op één regel (header twee), niets blijft onzichtbaar, geen horizontale scroll. Boeken getest met echte klikken tot en met de bevestiging, met en zonder server. Waarschuwingen die bewust blijven: de hero-knopcheck van het script herkent de knop niet (hij staat er), en de afspraak- en dienstenpagina hebben geen eigen JSON-LD (de HairSalon-data staat op de homepage). In de browser gemeten op 1440 en 390: geen horizontale scroll, contrast boven de lat na het lichter maken van het rode accentwoord op navy en het donker maken van de sterren.

## Open punten voor de eigenaar

1. **Prijzen.** Nergens gevonden. Op de site staat "prijs volgt" bij elke dienst. Geef de prijslijst door; hij hoort op index.html (het bord), diensten.html en afspraak.html.
2. **Duur per dienst.** Nu een inschatting (knippen 30, knippen en baard 45, baard 20, scheren 30, kind 30, all-in 60 minuten). Aanpassen in `js/agenda.js` en in de HTML.
3. **Score en aantal reviews.** 4,9 uit 115 komt van de eigenaar en kon niet onafhankelijk worden bevestigd. Ook de Google-link is een zoeklink; de echte profiel-link graag doorgeven.
4. **Adres en openingstijden.** Orthenstraat 37 en ma t/m za 10.00-20.00 komen van directorypagina's; bevestigen. Salonized noemt andere tijden voor een gelijknamige zaak in Apeldoorn (niet gebruikt).
5. **Foto's van Mido, de zaak en het werk.** Alles is nu stock. Zes tot tien eigen foto's (Mido aan het werk, de stoel, de gevel, drie kapsels) vervangen ze een voor een.
6. **Instagram.** @mido.barbershop is aangenomen; controleren of dat zijn account is.
7. **Meldingen.** Wil Mido een appje of mail bij elke nieuwe afspraak? Dan `MELDING_URL` koppelen (bijvoorbeeld via een WhatsApp- of mail-webhook).
8. **Domein.** midobarbershop.nl is aangenomen voor de canonical-links; aanpassen zodra het echte domein bekend is (zoek-en-vervang in de vier HTML-bestanden en sitemap.xml).
