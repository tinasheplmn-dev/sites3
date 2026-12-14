# Helmuth van Heel, golfprofessional: nieuwe website

Vernieuwde site voor PGA-golfprofessional Helmuth van Heel (les op Golfclub De Dorpswaard, Kerkdriel). Acht pagina's, platte HTML, CSS en JavaScript zonder dependencies.

## Bekijken

```bash
node websites/helmuthvanheel-website/server.js
```

Daarna http://localhost:8801. Uitrollen kan op elke statische host; `vercel.json` staat klaar.

## Het concept

**Met vertrouwen de baan op.** Een pro die precies ziet wat je swing nodig heeft, het je op video laat zien, en ervoor zorgt dat je onderweg veel lacht (het woord dat in bijna elke review valt).

- **Palet uit zijn huisstijl.** Navy wordt de grond (een donkere site, de avond op de range), goud is opgehaald naar #d4bc5c zodat het op navy fel genoeg is voor knoppen. Het taupe-bruin van de oude site is vervallen: daar was witte tekst op onleesbaar.
- **Typografie.** Cabinet Grotesk 800 voor koppen (strak en sportief), General Sans voor tekst.
- **Geen lijn over de header.** De gouden balvlucht over de headervideo en de paginakoppen is op verzoek verwijderd (7 december 2026): hij leidde af van de film en de kop. Alleen in het stappenplan verderop tekent zich nog een gouden lijn bij het scrollen.
- **USP's als video-analyseschermen**: een opnamebalk met REC-stip en tijdcode, een still uit de film met gouden swinglijnen en hoekmeter, en de tekst eronder.
- **Afgeschuinde hoeken** op knoppen, beeld en kaarten als vormentaal.
- **Headervideo** uit de Vimeo-film van de oude site (1080p, 56 s) gemonteerd tot een loop van 19 seconden: balcontact, drive, bunker, lesmomenten, video-analyse. Kleur iets opgewarmd. Desktop 1440p (2,9 MB), mobiel 854p (1,9 MB), met poster.
- **WhatsApp-widget** rechtsonder (06 48 08 29 02) met een kort welkomstkaartje; op mobiel neemt de vaste actiebalk (App, Bel, Boek je les) die rol over.

## Pagina's

| Pagina | Doel |
|---|---|
| index.html | Video-hero, analyseschermen, tarieven als readout, stappenplan, aanbod-tegels, reviews, over Helmuth |
| golfles.html | Alle tarieven en pakketten, baanpermissie, werkwijze, lesvormen, afspraken |
| jeugd.html | Jeugdprogramma 2026, alle data, prijs, aanmelden |
| aangepast-golf.html | Les met een fysieke of verstandelijke beperking of Parkinson |
| clinics.html | Clinics, bedrijfsuitjes, themales, Road to the Dorpswaard |
| golfreizen.html | Reizen met les, Griekenland en Spanje 2027 |
| over-helmuth.html | Zijn verhaal, hoogtepunten, partners |
| contact.html | WhatsApp, bellen, lesagenda, lesplek, formulier |

Inhoud bewerken in `_bouw/bouw.mjs`, daarna `node websites/helmuthvanheel-website/_bouw/bouw.mjs`.

## Koppelingen

- **Les boeken** blijft in ProAgenda: https://helmuthvanheelgolf1.proagenda.com/#agenda (link gecontroleerd). Elke "Boek je les"-knop gaat daarheen.
- **Contactformulier** zet een bericht klaar in WhatsApp of in de mail, met naam, telefoon en onderwerp. Geen backend. Knoppen elders op de site vullen het onderwerp alvast in (bijvoorbeeld `contact.html?onderwerp=Clinic`).
- Golfreizen linken naar de reispagina's van Mogu/3D Golfvakanties.

## Keuring en controle (13 november 2026)

- `keuring.mjs`: 0 fouten in techniek, tekst en SEO. "Geen duidelijke knop in de hero" is vals alarm (het script stopt bij de eerste `</div>`; de knoppen staan er wel).
- Variatiecheck meldt dat het goud lijkt op eerdere sites en dat General Sans twee keer eerder is gebruikt. Het goud is Helmuths eigen merkkleur en blijft; het onderscheid zit in de analyseschermen en de schuine vormentaal.
- In de browser gemeten op 1440 en 375/390 (contrast.js en meten.js). Gerepareerd: goud als kleine tekst te licht (nu #4f430e, 7:1), cijfers in de stappen gevuld in plaats van alleen omlijnd, feitentekst op donker, tegels met donkere terugvalkleur, tikdoelen op mobiel naar 44 px, topbalk mobiel op één regel, tweeregelige tussenkoppen ingekort. Resterend vals alarm: de letterspatiëringstoets leest "sans-serif" als serif, en de navigatie boven de video telt als laag contrast omdat het script de video niet ziet.
- Functioneel getest: WhatsApp-widget (openen, sluiten met Escape), voorinvullen van het onderwerp. Geen consolefouten.

## Beeld

Alles is eigen beeld van Helmuth: stills uit de headerfilm en foto's van de oude site (originelen in `_bouw/bron/img/`). Geen stockbeeld. Logo: het witte, vrijstaande woordmerk van de oude site (`assets/logo-wit.png`), favicon gemaakt van het HV-monogram.

## Open punten

1. **Reviewscore**: 5,0 uit 171 komt uit de opdracht. Graag de link naar het Google-profiel, dan wijzen alle reviewknoppen daar direct naartoe (nu naar een Google-zoekopdracht).
2. **Baanpermissie in een dag** en de GVB-cursus: prijs, duur en groepsgrootte ontbreken op de oude site.
3. **Golfreis Spanje februari 2027**: de oude site zegt zowel "gaat niet door" als "boek nu". Nu staat er dat hij bij te weinig inschrijvingen niet doorgaat.
4. **Jeugdprogramma 2027**: alleen 2026 is gepubliceerd.
5. **Tarieven 2026** bevestigen, en of ze inclusief btw zijn.
6. **Clinics op De Dorpswaard** worden via Helmuth.van.heel@dorpswaard.com aangevraagd op de flyer; de site gebruikt info@helmuthvanheel.nl. Welke is leidend?
