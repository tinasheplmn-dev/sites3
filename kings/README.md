# Kings Barbers, Den Bosch

Nieuwe site voor Kings Barbers, Kruisstraat 22, 's-Hertogenbosch. Zwart-wit fotografie als hoofdrolspeler, goud als het enige licht. Met een eigen boekingssysteem, dat met één schakelaar terug kan naar Bjootify.

## Concept

- **Kop:** "Bij Kings ben je koning." (gekozen door de opdrachtgever). De tekst staat links en hoog in de foto.
- **Het ene idee:** de gouden lichtbundel. In de hero volgt een warm gouden licht de muis over de zwart-witfoto van het team, alsof je met een lamp door de zaak loopt; zonder muis zwerft hij langzaam rond. Verder keert het goud terug als dunne lichtlijnen, gouden verloop-omlijning op de kaarten en een zeshoekig kroonzegel.
- **Grondtoon:** donker (#141311), omdat 19 van de 20 foto's zwart-wit zijn en zo op hun mooist staan. Eén lichte sectie (het verhaal van Pascal) als ritmebreker.
- **Kleur:** goud #f4ab00 op donker (9,4:1), op de lichte sectie diep goud #6b4900 (7,3:1). Het oude goud van de site is dus behouden, alleen nooit meer als tekst op wit.
- **Typografie:** Big Shoulders Display (hoge, smalle letters als een oud barbiersbord) met Source Sans 3. Zelf gehost in `assets/fonts/`.
- **Iconen:** eigen SVG-sprite in `assets/iconen.svg` (kroon, schaar, mes, tondeuse, handdoek, glas, koffie, medaille).

## Pagina's

Alle pagina's worden gegenereerd door `_bouw/bouw.mjs` (één header, één footer, inhoud per pagina). Aanpassen doe je daar, daarna:

```bash
node _bouw/bouw.mjs
```

- `index.html`: hero met lichtbundel, drie kaarten, de film van de zaak, drie uitgelichte behandelingen, het verhaal van Pascal, de vijf barbers, acht reviews, fotoraster, cadeaubon en last-minute lijst, openingstijden en adres, slotband.
- `boeken.html`: het eigen boekingssysteem (zie hieronder).
- `behandelingen.html`: alle tien behandelingen in twee inklapbare groepen, elk met prijs, duur en een boekknop die de behandeling al voorkiest.
- `barbers.html`: de vijf barbers met hun eigen tekst en een knop "Boek bij ..." die de barber al voorkiest.
- `cadeaubon.html`: cadeaubon aanvragen (behandeling of eigen bedrag), ophalen en betalen in de zaak.
- `werken-bij.html`: de wervingspagina. `review.html`: review schrijven op Google of Bjootify.
- `impressie.html`, `contact.html` (FAQ met tien vragen).

## Eén bron voor prijzen: `boek-config.js`

Behandelingen, prijzen, duur, openingstijden en barbers staan in `boek-config.js`. De prijslijst, de homepage, de FAQ, de cadeaubon en het boekingssysteem lezen daaruit. Een prijs aanpassen is dus één regel wijzigen en `node _bouw/bouw.mjs` draaien.

De lijst is op 7 december 2026 overgenomen van de Bjootify-pagina van Kings: tien behandelingen met naam, prijs en duur. Let op: hun eigen nieuwe site (kingsbarbers.nl) toont nog oude namen en prijzen (Haircut & finish € 46, Kings deal € 80), terwijl Bjootify € 49 en € 83 rekent.

## Boeken: eigen systeem, met een schakelaar terug naar Bjootify

Bovenin `_bouw/bouw.mjs` staat `BOEKSYSTEEM`:

- `'eigen'` (nu): alle boekknoppen gaan naar `boeken.html`.
- `'bjootify'`: alle boekknoppen openen de Bjootify-pagina, de rest van de site blijft gelijk.

De reviews linken in beide gevallen naar Bjootify (4,9 uit 2148, gezien op 7 december 2026).

Het eigen systeem (`boekingen.js` op de server, `js/boeken.js` in de pagina, powered by Mettafel):

- Vier stappen die vanzelf doorschuiven: behandeling, barber (of geen voorkeur), dag en tijd, gegevens. Elke afgeronde stap toont de keuze met een knop Wijzig.
- Eén knop voor de eerste vrije plek; dagen tonen het aantal vrije tijden; tijden staan per dagdeel.
- De duur per behandeling bepaalt welke tijden vrij zijn. Bij "geen voorkeur" krijgt de klant de rustigste barber van die dag.
- Dubbel boeken kan niet: de server controleert vlak voor het opslaan en stuurt de klant terug naar de tijdkeuze als iemand net voor was.
- Last-minute lijst: bij een volle dag (of via de link onder de tijden) laat de klant naam en nummer achter. Annuleert iemand, dan krijgt die inschrijving op de beheerpagina de status "plek vrij" met de vrijgekomen tijd.
- De klant annuleert zelf, op dezelfde pagina. Bevestiging met nummer en agendabestand.
- Terugkerende klant: gegevens staan al ingevuld, en "hetzelfde als vorige keer" (behandeling plus barber) is één tik.
- Geen aanbetaling: betalen in de zaak. Wil Kings een aanbetaling tegen no-shows, dan is dat een vervolgstap (betaalprovider).

## Film

De film (38 seconden, het huidige team) komt van hun eigen site en staat als volle band op de homepage. Hij laadt pas als de sectie in beeld komt, speelt zonder geluid en heeft een pauzeknop. Bestand: `assets/video/kings-film.mp4` (1120 px breed, 2,9 MB), origineel in `_bouw/video/clip-a.mp4`. De tweede video van hun site (`clip-b.mp4`, vierkant, ouder beeld met barbers die niet in het huidige team staan) is niet gebruikt. De achtergrondvideo op Vimeo was niet op te halen.

## Draaien en uitrollen

```bash
node server.js
```

Draait op http://localhost:8145 (of `PORT`). Ook via `.claude/launch.json` als `kings-website`.

`server.js` is de Mettafel-backend: de boekingen, de last-minute lijst, cadeaubonnen, vragen en sollicitaties. Beheer op `/beheer?token=...` met een tabblad per soort; afspraken staan op dag en tijd. Zet in productie `BEHEER_TOKEN` (standaard `kings`) en optioneel `MELDING_URL` (webhook bij elke nieuwe boeking of annulering). De site heeft een Node-host nodig (Railway, Render, Fly of een VPS). Met `BOEKSYSTEEM = 'bjootify'` kan de site ook statisch; de formulieren vallen dan terug op e-mail.

## Beeld

20 zwart-witfoto's en 5 teamportretten van kingsbarbers.nl (juli 2026), lokaal in `_bouw/origineel/` en als webp in `assets/img/`. Logo: `assets/img/logo-goud.png`.

## Keuring (7 december 2026)

- `scripts/keuring.mjs`: 0 fouten, 0 waarschuwingen. Onderweg opgelost: de video was 5 MB en is teruggebracht naar 2,9 MB.
- Alle acht pagina's gecontroleerd met animaties aan, op 1440 en 375 breed: elke sectie verschijnt bij scrollen, 0 contrastmeldingen, geen horizontale scroll, alle paginatitels op één regel, tussenkoppen op één regel.
- Boekflow getest tot en met bevestiging en annulering. Server getest op dubbel boeken, geen voorkeur, last-minute lijst en cadeaubon. Testdata verwijderd.
- De video wordt in stukken geserveerd (Range), anders speelt hij niet op iPhone.
- Het browserpaneel stond niet in beeld; de schermafdrukken zijn daarom met een losse headless Chrome gemaakt.

## Wat de site de zaak oplevert (8 december 2026)

Alles hieronder zit in `extra.js` (server) en draait naast het boekingssysteem. Upsell bij het boeken is bewust niet gebouwd: klanten verwachten dat alles inbegrepen is.

| Onderdeel | Wat het doet | Aanzetten |
|---|---|---|
| Wervingspagina | `werken-bij.html`: film, wat Kings biedt, het team in eigen woorden, solliciteren met alleen naam en nummer, voorkeursdag om mee te lopen | staat aan |
| Vaste afspraak | Bij het boeken kiezen voor elke 3, 4, 5 of 6 weken. De volgende vijf afspraken staan meteen vast, zelfde tijd en barber. Per keer of in één keer af te zeggen | `herhaal` in `boek-config.js` |
| Product klaarleggen | Veld bij het boeken; het product staat op het dagoverzicht bij de afspraak | `productVraag`; vul `producten` voor een keuzelijst |
| Cadeaubon | Behandeling of eigen bedrag (€ 10 tot € 250). Met betaalprovider: online betalen en de bon met code direct op het scherm, te printen. Zonder: aanvraag, betalen in de zaak | `MOLLIE_API_KEY` |
| Reviews naar Google | Na het bezoek een bericht met de Google-reviewlink (hooguit eens per 90 dagen per klant), een reviewkaart op de boekpagina voor terugkerende klanten, en `review.html` voor een kaartje op de balie | `reviewUrl` in `boek-config.js` |
| Herinnering | Een dag vooraf een bericht met een link om af te zeggen | `BERICHT_WEBHOOK` |
| Last-minute lijst | Bij een annulering krijgt iedereen op de lijst van die dag een bericht met een boeklink; wie het eerst boekt, heeft de plek | `BERICHT_WEBHOOK` |
| Assistent | Paneel rechtsonder op elke pagina dat vragen beantwoordt uit de veelgestelde vragen, de prijslijst, de openingstijden en de eerste vrije plek. Zegt zelf dat het een digitale assistent is | `ANTHROPIC_API_KEY` voor Claude; zonder sleutel antwoordt hij op trefwoord |
| Dagoverzicht | `/dagoverzicht?token=...`: afspraken per barber met vrije gaten, bezetting en geboekte omzet per week, de last-minute lijst, klaarstaande berichten | staat aan |
| Sluitingsdagen | Toevoegen op het dagoverzicht. De boekpagina sluit de dag, de site toont een melding bovenaan, en je ziet welke klanten je moet bellen | staat aan |

### Omgevingsvariabelen

| Naam | Waarvoor |
|---|---|
| `BEHEER_TOKEN` | Wachtwoord voor `/beheer` en `/dagoverzicht` (standaard `kings`, alleen lokaal) |
| `SITE_URL` | Het adres van de site, voor links in berichten en de terugkeer na betalen |
| `BERICHT_WEBHOOK` | Adres dat elk bericht ontvangt als JSON (`naar`, `tekst`, `soort`). Bedoeld voor n8n, dat het als WhatsApp of sms verstuurt. Zonder webhook staan de berichten klaar op het dagoverzicht met een WhatsApp-link |
| `MOLLIE_API_KEY` | Online betalen van cadeaubonnen |
| `ANTHROPIC_API_KEY` | De assistent via Claude. `ASSISTENT_MODEL` (standaard `claude-haiku-5-5`) en `ASSISTENT_MAX_PER_DAG` (standaard 300) zijn optioneel |

De assistent gebruikt de Messages API rechtstreeks, zonder SDK, omdat deze sites geen dependencies hebben. De systeemprompt is vast en heeft `cache_control`; alles wat per vraag verandert staat in de gebruikersbeurt. Is de prompt korter dan de ondergrens van het model, dan wordt hij niet gecachet. Dat kost niets extra. Het gebruik per dag staat in `_data/assistent.json`.

### Hoe dit is getest

- Vaste afspraak, product, afzeggen per keer en in één keer, de afzeglink, de assistent, de cadeaubonaanvraag en de sollicitatie: in de browser op 375 breed, tot en met de bevestiging.
- Herinnering en reviewverzoek: met een nagebootste klok. Opt-out, net geboekte afspraken en de 90-dagengrens werken.
- Berichten, betalen en de Claude API: tegen nagebootste diensten. De verzoeken hebben de juiste vorm, maar er is nog niets tegen de echte diensten gedraaid. Test na het zetten van de sleutels één betaling, één bericht en één vraag.
- Alle negen pagina's met animaties aan op 375 breed: elke sectie verschijnt, 0 contrastmeldingen, geen horizontale scroll, koppen op één regel. Keuring: 0 fouten, 0 waarschuwingen.

## Open punten

1. **Werkdagen per barber.** In `boek-config.js` werkt nu iedereen alle open dagen. Jonathan en Wiebe werken vier dagen per week: welke?
2. **Omschrijvingen bij de behandelingen.** Naam, prijs en duur komen van Bjootify; de korte omschrijving heb ik zelf uit de naam afgeleid, omdat Bjootify die achter een klik verbergt. Laat Kings ze nalopen.
3. **Cadeaubon.** Dat Kings cadeaubonnen heeft blijkt uit een review; de werkwijze op de pagina (online aanvragen, betalen en ophalen in de zaak) is een voorstel.
4. **Aanbetaling.** Bjootify vraagt een aanbetaling, het eigen systeem niet.
5. **KvK-nummer.** Op hun site staat 868841511, geen geldig nummer. Weggelaten.
6. **Vacature.** Staat die nog open?
7. **Google-score.** 4,7 uit 227 is door de opdrachtgever opgegeven; even nakijken bij livegang.
8. **OG-beeld** `assets/img/og.jpg` (1200x630) nog maken.
9. **Berichten en toestemming.** Een herinnering hoort bij de afspraak. Een reviewverzoek is reclame-achtig: laat Kings beslissen of dat standaard aan staat.
10. **Meeloopdag.** De derde stap op de wervingspagina is een voorstel.
11. **Productenlijst.** `producten` in `boek-config.js` is leeg; nu is het een vrij tekstveld.
12. **Geldigheid van de cadeaubon.** Staat nergens; Kings bepaalt de voorwaarden.
13. **Pitch.** Zie `_bouw/pitch.md`.
