#!/usr/bin/env python3
"""Gero Auto's — sitegenerator.

Leest data/voorraad.json (uit scripts/scrape_voorraad.py) en schrijft de
volledige statische site: home, aanbod, 68 detailpagina's, diensten,
over-ons, contact, sitemap.xml en robots.txt.

Voorraad verversen:
    python3 scripts/scrape_voorraad.py   # haalt actuele voorraad + foto's op
    python3 build.py                     # bouwt alle pagina's opnieuw
"""
import html
import json
import pathlib
import re
import shutil
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent
DATA = json.loads((ROOT / "data" / "voorraad.json").read_text(encoding="utf-8"))

BASE_URL = "https://www.geroauto.nl"

SITE = {
    "naam": "Gero Auto's",
    "claim": "Betrouwbare occasions in Den Bosch — sinds 1994",
    "adres": "Zilverenberg 37",
    "postcode": "5234 GL",
    "plaats": "'s-Hertogenbosch",
    "tel_toon": "06 53678901",
    "tel_link": "+31653678901",
    "wa_link": "https://wa.me/31653678901",
    "mail": "info@geroauto.nl",
    "maps": "https://www.google.com/maps/search/?api=1&query=Zilverenberg+37%2C+5234+GL+%27s-Hertogenbosch",
    "score": "4,7",
}

TIJDEN = [
    ("Maandag", "Op afspraak geopend"),
    ("Dinsdag", "09:00 – 18:00"),
    ("Woensdag", "09:00 – 18:00"),
    ("Donderdag", "09:00 – 18:00"),
    ("Vrijdag", "09:00 – 18:00"),
    ("Zaterdag", "10:00 – 14:00"),
    ("Zondag", "Gesloten"),
]
TIJD_NOOT = "Flexibele openingstijden in overleg — ook 's avonds en op zondag. Bel even, dan staat de koffie klaar."

# ---------------------------------------------------------------------------
# Reviews (verbatim aangeleverd)
# ---------------------------------------------------------------------------

REVIEWS = [
    ("Maand geleden een auto hier gekocht. Er waren een paar kleine mankementen, maar deze heeft Ronnie heel netjes en snel afgehandeld. De service en prijs waren top en je merkt dat hij echt achter de auto's staat die hij verkoopt. Met andere woorden: een betrouwbare garage met goede, vriendelijke service.", "Remco Bekkers"),
    ("Auto gekocht bij Ron, prima auto en prima service. Na twee weken bleek de accu onverwacht leeg te zijn, maar deze is zonder enige discussie kosteloos vervangen. Fijn om te merken dat de service ook na de aankoop gewoon doorgaat. Bedankt Ron en tot ziens.", "Corrie Peters"),
    ("Een aantal jaren geleden hier een Ford Focus 1.8 Flexifuel uit 2009 gekocht. Kort na de aanschaf kreeg ik een motorstoring door het gasklephuis, maar dat is netjes opgelost door de eigenaar. Inmiddels heb ik de auto ruim 50.000 kilometer verder gereden zonder grote kosten of problemen. Erg tevreden over zowel de auto als de service.", "Jarno ten Böhmer"),
    ("In mei 2025 een Kia Sportage gekocht bij Gero Cars. Tot op de dag van vandaag rijdt de auto nog steeds uitstekend en ik heb geen verborgen gebreken of onverwachte problemen gehad. Bij de verkoop ben ik heel goed en eerlijk geholpen door Ron. Zeker een aanrader.", "Twan Libregts"),
    ("Vanmiddag een auto gekocht. Wat een service! Alles werd snel geregeld, inclusief een nieuwe APK en afleverbeurt, zodat ik dezelfde middag nog kon rijden. Bedankt Ron voor de goede en snelle service.", "Johnny van Erp"),
    ("Hier mijn eerste autootje gekocht, een Fiat 500, en super tevreden! Er is zelfs nog een extra APK uitgevoerd terwijl die nog ruim zes maanden geldig was. Daarnaast werd mijn versnellingspook kosteloos vervangen. Erg vriendelijk geholpen en met een goed gevoel de deur uit gegaan.", "Kyra van Zeeland"),
    ("Na een week bleek dat de bodemplaat niet goed vastzat. Dit is zelfs op de vrije dag van Ron keurig opgelost. Dat noem ik pas service. Bedankt daarvoor!", "Paul Bonsel"),
    ("Vriendelijke man met goede service. Denkt echt met je mee en zoekt naar een passende oplossing wanneer dat nodig is. Alles werd netjes en snel afgehandeld. Erg tevreden.", "Inge Habraken-Verbakel"),
    ("Netjes ontvangen en vriendelijk geholpen. Omdat we van verder weg kwamen, werd alles zo geregeld dat we de auto dezelfde dag nog mee konden nemen. Superservice en ontzettend blij met onze nieuwe auto.", "Jeanet de Bruin"),
    ("Aardige en eerlijke man. Fijne auto gekocht en alles netjes gedaan wat vooraf was beloofd. De aflevering verliep soepel en ik ben erg tevreden over de service. Zeker een aanrader.", "Petra Linders"),
    ("Via een kennis bij Gero Auto's terechtgekomen en daar heb ik geen moment spijt van gehad. Vanaf het eerste gesprek werd ik eerlijk en vriendelijk geholpen, zonder verkooppraatjes. De auto stond er keurig bij en alles werd rustig uitgelegd. Inmiddels rij ik er alweer een paar maanden probleemloos mee rond.", "Mike"),
    ("Na een lange zoektocht uiteindelijk uitgekomen bij Gero Cars. Wat mij vooral opviel was de persoonlijke benadering en de transparantie tijdens het hele aankoopproces. Geen verrassingen achteraf en alle afspraken zijn netjes nagekomen. Erg blij met mijn nieuwe auto.", "Anita"),
    ("Goede ervaring gehad bij Gero Auto's. Ik kon rustig proefrijden en kreeg eerlijk advies over de auto die het beste bij mijn budget paste. Alles werd snel geregeld waardoor ik dezelfde week nog kon rijden. Topservice.", "Yassin"),
    ("Heel fijn geholpen door Ron. Je voelt je welkom zodra je binnenkomt en hij denkt echt met je mee. De auto werd netjes afgeleverd en zag er perfect uit. Ik zou hier zonder twijfel weer een auto kopen.", "Romy"),
    ("Wat een verschil met sommige andere autobedrijven. Bij Gero Cars krijg je gewoon een eerlijk verhaal en nemen ze de tijd voor je. Ook na de aankoop kon ik nog terecht met een vraag en werd ik direct geholpen. Dat geeft veel vertrouwen.", "Dennis"),
    ("Mijn eerste auto gekocht bij Gero en ik ben ontzettend tevreden. Alles werd rustig uitgelegd en ik kreeg goed advies zonder dat er druk werd uitgeoefend. Inmiddels al veel kilometers gereden zonder problemen. Hele fijne ervaring.", "Nadia"),
    ("Betrouwbaar bedrijf waar afspraak ook echt afspraak is. De aflevering verliep soepel en alles stond netjes klaar zoals beloofd. Ook de communicatie vooraf verliep snel en duidelijk. Erg tevreden.", "Jasper"),
    ("Na de aankoop bleek er een klein puntje te zijn dat aandacht nodig had. Eén telefoontje was voldoende en ik kon direct langskomen. Alles werd zonder discussie netjes opgelost. Dat noem ik pas service.", "Kim"),
    ("Bij Gero Cars merk je dat klanttevredenheid echt voorop staat. Er wordt goed geluisterd naar je wensen en er wordt meegedacht over de beste keuze. Ik ben erg blij met mijn auto en de manier waarop alles is verlopen.", "Bram"),
    ("Super vriendelijk geholpen vanaf het eerste contact. De auto was netjes onderhouden en precies zoals beschreven. Geen verborgen verrassingen en alles transparant uitgelegd. Heel tevreden.", "Ilona"),
    ("Goede prijs, nette auto's en uitstekende service. Ron neemt echt de tijd voor zijn klanten en dat zie je tegenwoordig niet overal meer. Ik ben met een goed gevoel de deur uit gegaan en zou Gero Auto's zeker aanbevelen.", "Timo"),
    ("Ontzettend fijne ervaring gehad bij Gero. Alles werd duidelijk uitgelegd en ik kreeg alle ruimte om rustig een beslissing te nemen. Uiteindelijk met veel vertrouwen mijn auto gekocht. Tot nu toe rijdt hij perfect.", "Melissa"),
    ("Ik zocht vooral een betrouwbare occasion en die heb ik bij Gero Cars gevonden. De communicatie verliep prettig en eerlijk en de auto werd netjes afgeleverd. Je merkt dat kwaliteit belangrijk is.", "Rens"),
    ("Vriendelijke ontvangst en uitstekende service. Er werd meegedacht over de beste oplossing en alles werd snel geregeld. Ik voelde me als klant echt serieus genomen. Absoluut een aanrader.", "Joyce"),
    ("Bij Gero Auto's word je niet behandeld als een nummer. Er wordt echt geluisterd naar wat je zoekt en daar wordt eerlijk advies bij gegeven. De auto voldoet volledig aan mijn verwachtingen en rijdt fantastisch.", "Mitchel"),
    ("Een occasion kopen blijft spannend, maar Ron stelde me meteen op mijn gemak. Hij gaf duidelijke uitleg en nam alle tijd om mijn vragen te beantwoorden. Dat gaf veel vertrouwen tijdens de aankoop.", "Evelien"),
    ("Heel prettig bedrijf om zaken mee te doen. De communicatie was snel, duidelijk en eerlijk. De auto werd netjes afgeleverd en alles was geregeld zoals afgesproken. Dat zie je graag.", "Wesley"),
    ("Ik kan Gero Cars alleen maar aanbevelen. Goede service, eerlijke prijzen en vooral een persoonlijke aanpak. Je merkt dat ze achter hun auto's staan en ook na de aankoop voor je klaarstaan.", "Sam"),
    ("Na meerdere garages bezocht te hebben uiteindelijk voor Gero gekozen. Daar heb ik geen seconde spijt van gehad. De service was uitstekend en ook na de verkoop bleef het contact vriendelijk en behulpzaam.", "Linda"),
    ("Vanaf de proefrit tot de aflevering liep alles soepel. Er werd nergens druk uitgeoefend en ik kreeg eerlijk advies over de verschillende auto's. Uiteindelijk precies gevonden wat ik zocht.", "Dylan"),
    ("Heel blij met mijn aankoop bij Gero Auto's. De auto zag er verzorgd uit en reed direct uitstekend. Ook de afhandeling verliep snel en professioneel. Een garage waar betrouwbaarheid nog centraal staat.", "Esther"),
    ("Ron denkt echt met je mee en kijkt naar wat het beste bij je past. Dat persoonlijke contact maakte voor mij het verschil. Alles werd netjes geregeld en de service was uitstekend.", "Patrick"),
    ("Fijne ervaring van begin tot eind. Heldere communicatie, vriendelijke ontvangst en een nette aflevering van de auto. Inmiddels al veel kilometers gereden en nog steeds ontzettend tevreden.", "Noa"),
    ("Wat mij vooral aansprak bij Gero Cars was de open en eerlijke manier van werken. Geen mooie verkooppraatjes, maar gewoon duidelijkheid en transparantie. Dat gaf direct vertrouwen tijdens de aankoop.", "Erik"),
    ("Heel netjes geholpen door Ron. Alles wat was afgesproken is ook daadwerkelijk uitgevoerd en de auto werd keurig afgeleverd. Je merkt dat klanttevredenheid hier belangrijk is.", "Sandra"),
    ("Topbedrijf met uitstekende service. Er werd echt de tijd genomen om alles uit te leggen en ik kon zonder haast mijn keuze maken. Uiteindelijk met een goed gevoel mijn nieuwe auto meegenomen.", "Roy"),
    ("Ik ben erg tevreden over Gero Auto's. Goede communicatie, eerlijke prijzen en een betrouwbare service. Mocht ik in de toekomst weer een andere auto zoeken, kom ik hier zeker terug.", "Lars"),
]
FEATURED = ["Remco Bekkers", "Jarno ten Böhmer", "Twan Libregts", "Kyra van Zeeland"]

# ---------------------------------------------------------------------------
# Iconenset — één stijl: 24×24, stroke 1.75, ronde uiteinden
# ---------------------------------------------------------------------------

ICONS = {
    "ster": '<path fill="currentColor" stroke="none" d="M12 2.2l3 6.1 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7L2.3 9.3l6.7-1z"/>',
    "pijl": '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
    "chevron": '<path d="M6 9l6 6 6-6"/>',
    "tel": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    "mail": '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3 7l9 6.5L21 7"/>',
    "pin": '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    "klok": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    "whatsapp": '<path fill="currentColor" stroke="none" d="M12.04 2a9.9 9.9 0 0 0-8.5 15L2 22l5.13-1.5A9.93 9.93 0 1 0 12.04 2zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.35-.52.05-1.17.24-3.93-.82-3.32-1.3-5.42-4.7-5.58-4.92-.16-.22-1.33-1.78-1.33-3.4 0-1.6.85-2.4 1.15-2.73.3-.33.65-.41.87-.41h.62c.2 0 .47-.07.73.56.27.65.91 2.24.99 2.4.08.16.13.36.03.58-.11.22-.16.35-.32.54l-.48.57c-.16.16-.33.34-.14.66.19.33.84 1.4 1.8 2.26 1.24 1.11 2.28 1.45 2.6 1.61.33.16.52.14.71-.08.19-.22.81-.95 1.03-1.28.22-.33.44-.27.73-.16.3.11 1.9.9 2.22 1.06.33.16.54.25.62.38.08.14.08.79-.16 1.47z"/>',
    "zoek": '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
    "filter": '<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/>',
    "kruis": '<path d="M6 6l12 12M18 6L6 18"/>',
    "check": '<path d="M4.5 12.5l5 5 10-11"/>',
    "kalender": '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 2.5V7M16 2.5V7"/>',
    "teller": '<path d="M4.6 17.5a8.5 8.5 0 1 1 14.8 0"/><path d="M12 14.5l3.4-4.4"/><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none"/>',
    "pomp": '<path d="M4 21V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15"/><path d="M3 21h12"/><path d="M14 9.5h2.2a1.8 1.8 0 0 1 1.8 1.8v4.7a1.5 1.5 0 0 0 3 0V9.6a2 2 0 0 0-.6-1.4L18.6 6.4"/><path d="M6.6 8h4.8"/>',
    "schakel": '<circle cx="5" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="19" cy="5" r="1.7"/><circle cx="5" cy="19" r="1.7"/><path d="M5 6.7v10.6M12 6.7V12M19 6.7V12"/><path d="M5 12h14"/>',
    "bliksem": '<path d="M13 2.5L4.5 12.8a.4.4 0 0 0 .3.7H11l-1 8 8.5-10.3a.4.4 0 0 0-.3-.7H13z"/>',
    "druppel": '<path d="M12 3s6.5 7 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/>',
    "schild": '<path d="M12 2.5l7.5 2.8v5.9c0 4.8-3.2 8.1-7.5 9.6-4.3-1.5-7.5-4.8-7.5-9.6V5.3z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
    "lint": '<circle cx="12" cy="9" r="5.2"/><path d="M9.2 13.4L7.2 21l4.8-2.4 4.8 2.4-2-7.6"/>',
    "sleutel": '<path d="M14.7 6.3a4.8 4.8 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a4.8 4.8 0 0 0 6.4-6.4l-3.1 3.1-3-3z"/>',
    "tandwiel": '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
    "hal": '<path d="M3 21h18"/><path d="M5 21V8.5L12 4l7 4.5V21"/><path d="M9.5 21v-5.5h5V21"/>',
    "praat": '<path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.6 8.6 0 0 1-3.6-.8L3 21l1.9-5.4A8.4 8.4 0 1 1 21 11.5z"/>',
    "route": '<path d="M3.5 11L21 3.5 13.5 21l-2.6-8z"/>',
    "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>',
}


def sprite() -> str:
    delen = []
    for naam, inhoud in ICONS.items():
        delen.append(f'<symbol id="ic-{naam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">{inhoud}</symbol>')
    return '<svg style="display:none" aria-hidden="true">' + "".join(delen) + "</svg>"


def ic(naam: str) -> str:
    return f'<svg aria-hidden="true"><use href="#ic-{naam}"/></svg>'


def ic_pijl() -> str:
    return '<svg class="pijl" aria-hidden="true"><use href="#ic-pijl"/></svg>'


# ---------------------------------------------------------------------------
# Data voorbereiden
# ---------------------------------------------------------------------------

def e(s):
    return html.escape(str(s or ""), quote=True)


def eur(n):
    return "€ " + f"{n:,}".replace(",", ".") + ",-"


def km_fmt(n):
    return f"{n:,}".replace(",", ".") + " km"


def transmissie_kort(t):
    t = (t or "").lower()
    if "autom" in t:
        return "Automaat"
    if "hand" in t:
        return "Handgeschakeld"
    return t.capitalize() or "—"


def uitvoering_kort(u):
    """Eerste betekenisvolle deel van de uitvoering, zonder optiesommetje."""
    u = (u or "").split(",")[0].strip()
    woorden = u.split()
    return " ".join(woorden[:4])


def maak_slug(a, bezet):
    basis = f"{a['merk']}-{a['model']}-{uitvoering_kort(a['uitvoering']).split(' ')[0]}-{a['bouwjaar']}"
    basis = unicodedata.normalize("NFKD", basis).encode("ascii", "ignore").decode("ascii")
    s = re.sub(r"[^a-z0-9]+", "-", basis.lower()).strip("-")
    s = re.sub(r"-+", "-", s)
    kandidaat, n = s, 2
    while kandidaat in bezet:
        kandidaat = f"{s}-{n}"
        n += 1
    bezet.add(kandidaat)
    return kandidaat


AUTOS = DATA["autos"]
bezet = set()
for i, a in enumerate(AUTOS):
    a["volg"] = i
    a["pad"] = maak_slug(a, bezet)
    a["naam"] = f"{a['merk']} {a['model']}"
    a["naam_vol"] = f"{a['merk']} {a['model']} {uitvoering_kort(a['uitvoering'])}".strip()
    a["alt"] = f"{a['naam_vol']} ({a['bouwjaar']}) — occasion bij Gero Auto's in 's-Hertogenbosch"

MERKEN = sorted({a["merk"] for a in AUTOS})
BRANDSTOFFEN = sorted({a["brandstof"] for a in AUTOS if a["brandstof"]})
AANTAL = len(AUTOS)
UITGELICHT = sorted(AUTOS, key=lambda a: (-(a["bouwjaar"] or 0), -(a["prijs"] or 0)))[:6]
BAND_AUTOS = sorted(AUTOS, key=lambda a: -(a["prijs"] or 0))[:14]

PRIJSKLASSEN = [
    ("", "Alle prijzen"),
    ("-3000", "Tot € 3.000"),
    ("3000-5000", "€ 3.000 – € 5.000"),
    ("5000-7500", "€ 5.000 – € 7.500"),
    ("7500-10000", "€ 7.500 – € 10.000"),
    ("10000-15000", "€ 10.000 – € 15.000"),
    ("15000-", "€ 15.000 en meer"),
]
KMKLASSEN = [
    ("", "Alle km-standen"),
    ("-100000", "Tot 100.000 km"),
    ("100000-150000", "100.000 – 150.000 km"),
    ("150000-200000", "150.000 – 200.000 km"),
    ("200000-", "Meer dan 200.000 km"),
]
JAARKLASSEN = [("", "Alle bouwjaren"), ("2018", "2018 en nieuwer"), ("2015", "2015 en nieuwer"), ("2010", "2010 en nieuwer")]


# ---------------------------------------------------------------------------
# Specificaties opschonen en groeperen
# ---------------------------------------------------------------------------

def schoon_spec(k, v):
    if k == "BTW/Marge":
        return v.split(" ")[0]
    if k == "Wegenbelasting":
        return v.split(" Het exacte")[0].strip()
    return v


SPEC_GROEPEN = [
    ("Algemeen", ["Merk", "Model", "Uitvoering", "Bouwjaar", "Kenteken", "Kleur", "Basiskleur", "Inrichting",
                  "Aantal zitplaatsen", "Aantal deuren", "APK", "Vervaldatum APK", "Garantie", "BTW/Marge"]),
    ("Motor & prestaties", ["Brandstof", "Vermogen motor", "Vermogen", "Cilinderinhoud", "Aantal cilinders", "Turbo",
                            "Transmissie", "Aantal versnellingen", "Wielaandrijving", "Topsnelheid",
                            "Acceleratie 0-100", "Max. koppelkracht", "Toerental max. vermogen",
                            "Toerental max. koppelkracht"]),
    ("Verbruik & milieu", ["Gemiddeld verbruik", "Verbruik stad", "Verbruik snelweg", "CO2-emissie", "Energielabel",
                           "LPG G3 indicatie", "Tankinhoud"]),
    ("Maten & gewichten", ["Afmetingen (l x b x h)", "Wielbasis", "Gewicht (leeg)", "Max. treklast geremd",
                           "Max treklast ongeremd", "Laadvermogen"]),
    ("Fiscaal", ["Wegenbelasting", "Bijtelling percentage"]),
]
SPEC_SKIP = {"VIN nummer", "Km. stand"}


def groepeer_specs(specs):
    groepen, gebruikt = [], set(SPEC_SKIP)
    for titel, keys in SPEC_GROEPEN:
        rijen = [(k, schoon_spec(k, specs[k])) for k in keys if k in specs and specs[k]]
        gebruikt.update(k for k, _ in rijen)
        if rijen:
            groepen.append((titel, rijen))
    rest = [(k, schoon_spec(k, v)) for k, v in specs.items() if k not in gebruikt and v]
    if rest:
        groepen.append(("Overig", rest))
    return groepen


# ---------------------------------------------------------------------------
# Paginaschil
# ---------------------------------------------------------------------------

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,600..900'
         '&family=Instrument+Sans:wght@400..700&family=IBM+Plex+Mono:wght@500;600&display=swap" rel="stylesheet">')


def dealer_jsonld():
    return json.dumps({
        "@context": "https://schema.org",
        "@type": "AutoDealer",
        "name": "Gero Auto's",
        "alternateName": "Gero Cars",
        "url": BASE_URL + "/",
        "logo": BASE_URL + "/assets/img/brand/gero-logo.png",
        "image": BASE_URL + "/assets/img/brand/og-image.jpg",
        "telephone": "+31653678901",
        "email": SITE["mail"],
        "foundingDate": "1994",
        "priceRange": "€€",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "Zilverenberg 37",
            "postalCode": "5234 GL",
            "addressLocality": "'s-Hertogenbosch",
            "addressRegion": "Noord-Brabant",
            "addressCountry": "NL",
        },
        "geo": {"@type": "GeoCoordinates", "latitude": 51.7145, "longitude": 5.3186},
        "openingHoursSpecification": [
            {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Tuesday", "Wednesday", "Thursday", "Friday"],
             "opens": "09:00", "closes": "18:00"},
            {"@type": "OpeningHoursSpecification", "dayOfWeek": "Saturday", "opens": "10:00", "closes": "14:00"},
        ],
        "aggregateRating": {"@type": "AggregateRating", "ratingValue": "4.7", "bestRating": "5",
                            "reviewCount": len(REVIEWS)},
    }, ensure_ascii=False)


def head(titel, beschrijving, pad, og_img=None, extra_jsonld=None):
    og = og_img or "/assets/img/brand/og-image.jpg"
    blokken = [f'<script type="application/ld+json">{dealer_jsonld()}</script>']
    if extra_jsonld:
        blokken.append(f'<script type="application/ld+json">{extra_jsonld}</script>')
    return f"""<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titel)}</title>
<meta name="description" content="{e(beschrijving)}">
<link rel="canonical" href="{BASE_URL}{pad}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Gero Auto's">
<meta property="og:title" content="{e(titel)}">
<meta property="og:description" content="{e(beschrijving)}">
<meta property="og:url" content="{BASE_URL}{pad}">
<meta property="og:image" content="{BASE_URL}{og}">
<meta property="og:locale" content="nl_NL">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/brand/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/img/brand/apple-touch-icon.png">
{FONTS}
<link rel="stylesheet" href="/css/main.css">
{''.join(blokken)}
</head>"""


def header(actief=""):
    def cur(naam):
        return ' aria-current="page"' if naam == actief else ""
    return f"""
<a class="skiplink" href="#inhoud">Direct naar inhoud</a>
<header class="hoofd">
  <div class="kader hoofd-rij">
    <a class="hoofd-logo" href="/" aria-label="Gero Auto's — home">
      <img src="/assets/img/brand/gero-logo.png" alt="Gero Auto's — sinds 1994" width="209" height="60">
    </a>
    <nav class="hoofd-nav" aria-label="Hoofdmenu">
      <a class="item" href="/aanbod/"{cur('aanbod')}>Aanbod</a>
      <a class="item" href="/diensten/"{cur('diensten')}>Diensten</a>
      <a class="item" href="/over-ons/"{cur('over')}>Over ons</a>
      <a class="item" href="/contact/"{cur('contact')}>Contact</a>
      <a class="hoofd-bel" href="tel:{SITE['tel_link']}">{ic('tel')}<span class="tekst">{SITE['tel_toon']}</span></a>
    </nav>
    <button class="menuknop" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button>
  </div>
</header>
<nav class="doek" aria-label="Mobiel menu">
  <a class="groot" href="/aanbod/">Aanbod <span class="nr">{AANTAL} AUTO'S</span></a>
  <a class="groot" href="/diensten/">Diensten <span class="nr">GARAGE</span></a>
  <a class="groot" href="/over-ons/">Over ons <span class="nr">SINDS 1994</span></a>
  <a class="groot" href="/contact/">Contact <span class="nr">DEN BOSCH</span></a>
  <div class="doek-voet">
    <a class="knop knop-rood" href="tel:{SITE['tel_link']}">{ic('tel')} Bel {SITE['tel_toon']}</a>
    <a class="knop knop-kader" href="{SITE['wa_link']}" rel="noopener">{ic('whatsapp')} Stuur een WhatsApp</a>
  </div>
</nav>"""


def footer():
    merken_links = "".join(
        f'<li><a href="/aanbod/?merk={e(m)}">{e(m)} occasions</a></li>'
        for m in ["Volkswagen", "Ford", "Kia", "Fiat", "Mercedes-Benz", "Toyota"]
    )
    return f"""
<footer class="voet">
  <div class="kader">
    <div class="voet-boven">
      <div>
        <a class="voet-logo" href="/"><img src="/assets/img/brand/gero-logo.png" alt="Gero Auto's — sinds 1994" width="181" height="52" loading="lazy"></a>
        <p class="missie">Occasiondealer en garage aan de Zilverenberg in 's-Hertogenbosch. Sinds 1994 hetzelfde verhaal: eerlijke auto's, eerlijke prijzen en service die niet stopt bij de aflevering.</p>
      </div>
      <div>
        <div class="kop">Navigatie</div>
        <ul>
          <li><a href="/aanbod/">Aanbod</a></li>
          <li><a href="/diensten/">Onderhoud &amp; APK</a></li>
          <li><a href="/over-ons/">Over Gero Auto's</a></li>
          <li><a href="/contact/">Contact &amp; route</a></li>
        </ul>
      </div>
      <div>
        <div class="kop">Populaire merken</div>
        <ul>{merken_links}</ul>
      </div>
      <div>
        <div class="kop">Bezoek ons</div>
        <ul>
          <li>Zilverenberg 37</li>
          <li>5234 GL 's-Hertogenbosch</li>
          <li><a href="tel:{SITE['tel_link']}">{SITE['tel_toon']}</a></li>
          <li><a href="mailto:{SITE['mail']}">{SITE['mail']}</a></li>
        </ul>
      </div>
    </div>
    <div class="voet-onder">
      <span>© 2026 Gero Auto's · 's-Hertogenbosch · sinds 1994</span>
      <a class="terugtop" href="#top">Terug naar boven ↑</a>
    </div>
  </div>
</footer>"""


def pagina(bestand, titel, beschrijving, pad, inhoud, actief="", scripts=("/js/main.js",),
           og_img=None, extra_jsonld=None, body_klasse=""):
    js = "".join(f'<script src="{s}" defer></script>' for s in scripts)
    doc = f"""{head(titel, beschrijving, pad, og_img, extra_jsonld)}
<body id="top" class="{body_klasse}">
{sprite()}
{header(actief)}
<main id="inhoud">
{inhoud}
</main>
{footer()}
{js}
</body>
</html>"""
    doel = ROOT / bestand
    doel.parent.mkdir(parents=True, exist_ok=True)
    doel.write_text(doc, encoding="utf-8")


# ---------------------------------------------------------------------------
# Bouwstenen
# ---------------------------------------------------------------------------

def sterren(n=5):
    return '<span class="sterren">' + ic("ster") * n + "</span>"


def scorebadge():
    return f"""<a class="scorebadge" href="/over-ons/#reviews">
      <span class="cijfer">{SITE['score']}</span>
      {sterren()}
      <span class="sub">op Google<br>eerlijk &amp; betrouwbaar</span>
    </a>"""


def wagen_kaart(a, wacht=0, h=3):
    foto1 = "/" + a["fotos"][0]
    foto2 = "/" + a["fotos"][1] if len(a["fotos"]) > 1 else None
    tweede = f'<img class="twee" src="{foto2}" alt="" loading="lazy" decoding="async">' if foto2 else ""
    d = f' data-wacht="{(wacht % 3) + 1}"' if wacht else ""
    kop = f"h{h}"
    return f"""<a class="wagen reveal" href="/aanbod/{a['pad']}/"{d}
   data-merk="{e(a['merk'])}" data-prijs="{a['prijs']}" data-bouwjaar="{a['bouwjaar']}"
   data-brandstof="{e(a['brandstof'])}" data-transmissie="{e(transmissie_kort(a['transmissie']))}"
   data-km="{a['km_stand']}" data-volg="{a['volg']}">
  <div class="foto">
    <img class="een" src="{foto1}" alt="{e(a['alt'])}" loading="lazy" decoding="async" width="800" height="600">
    {tweede}
    <span class="prijslabel">{eur(a['prijs'])}</span>
  </div>
  <div class="romp">
    <div>
      <{kop} class="naam">{e(a['naam'])} <span style="font-variation-settings:normal;font-family:var(--f-tekst);font-weight:600;color:var(--stil)">{e(uitvoering_kort(a['uitvoering']))}</span></{kop}>
      <div class="uitvoering">{e(a['uitvoering'])}</div>
    </div>
    <div class="feiten">
      <span class="feit">{ic('kalender')}{a['bouwjaar']}</span>
      <span class="feit">{ic('teller')}{km_fmt(a['km_stand'])}</span>
      <span class="feit">{ic('pomp')}{e(a['brandstof'])}</span>
      <span class="feit">{ic('schakel')}{e(transmissie_kort(a['transmissie']))}</span>
    </div>
  </div>
</a>"""


def review_kaart(tekst, naam):
    return f"""<article class="review">
  {sterren()}
  <blockquote>“{e(tekst)}”</blockquote>
  <div class="wie">{e(naam)}</div>
</article>"""


def kaart_svg():
    """Gestileerd kaartje: A2 langs bedrijventerrein De Herven, marker op de Zilverenberg."""
    return """<svg class="kaart" viewBox="0 0 760 520" role="img" aria-label="Kaart: Zilverenberg 37, bedrijventerrein De Herven, 's-Hertogenbosch, direct aan de A2">
  <rect width="760" height="520" fill="#eef1f4"/>
  <g fill="#e2e7ec">
    <rect x="40" y="60" width="150" height="90" rx="8"/>
    <rect x="60" y="190" width="120" height="70" rx="8"/>
    <rect x="230" y="330" width="130" height="90" rx="8"/>
    <rect x="420" y="90" width="120" height="80" rx="8"/>
    <rect x="260" y="70" width="120" height="70" rx="8"/>
    <rect x="410" y="330" width="110" height="80" rx="8"/>
    <rect x="90" y="360" width="100" height="80" rx="8"/>
  </g>
  <path d="M620 -20 C 600 140, 640 320, 600 540" stroke="#cdd4dc" stroke-width="46" fill="none"/>
  <path d="M620 -20 C 600 140, 640 320, 600 540" stroke="#fff" stroke-width="38" fill="none"/>
  <path d="M620 -20 C 600 140, 640 320, 600 540" stroke="#f2d24b" stroke-width="3" stroke-dasharray="16 14" fill="none"/>
  <g stroke="#fff" stroke-width="20" fill="none">
    <path d="M-20 280 C 160 270, 380 260, 612 240"/>
    <path d="M210 -20 C 220 120, 215 300, 230 540"/>
    <path d="M395 260 C 400 340, 390 440, 400 540"/>
  </g>
  <g stroke="#dfe4ea" stroke-width="1.5" fill="none">
    <path d="M-20 280 C 160 270, 380 260, 612 240"/>
    <path d="M210 -20 C 220 120, 215 300, 230 540"/>
  </g>
  <path d="M395 262 C 350 258, 300 262, 296 208" stroke="#d0021b" stroke-width="4" fill="none" stroke-dasharray="8 7" stroke-linecap="round"/>
  <rect x="596" y="60" width="48" height="30" rx="6" fill="#c8102e"/>
  <text x="620" y="81" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="16" fill="#fff">A2</text>
  <text x="120" y="490" font-family="IBM Plex Mono, monospace" font-size="13" fill="#8b93a0" letter-spacing="2">DE HERVEN</text>
  <text x="60" y="315" font-family="IBM Plex Mono, monospace" font-size="12" fill="#a3aab4" letter-spacing="2">ZILVERENBERG</text>
  <text x="470" y="500" font-family="IBM Plex Mono, monospace" font-size="12" fill="#a3aab4" letter-spacing="2">← CENTRUM DEN BOSCH</text>
  <g transform="translate(296,178)">
    <circle cx="0" cy="46" r="26" fill="rgba(208,2,27,.14)">
      <animate attributeName="r" values="20;30;20" dur="2.6s" repeatCount="indefinite"/>
    </circle>
    <path d="M0 0 C -15 0 -24 10 -24 23 C -24 38 0 58 0 58 C 0 58 24 38 24 23 C 24 10 15 0 0 0z" fill="#d0021b"/>
    <circle cx="0" cy="22" r="8.5" fill="#fff"/>
  </g>
</svg>"""


def tijden_tabel():
    rijen = "".join(
        f'<tr><td>{d}</td><td class="{"dicht" if "Gesloten" in t else ""}">{t}</td></tr>'
        for d, t in TIJDEN
    )
    return f"""<table class="tijden"><tbody>{rijen}</tbody></table>
<p class="tijd-noot">{ic('info')}<span>{TIJD_NOOT}</span></p>"""


def eind_cta(kop, tekst):
    return f"""<section class="strak">
  <div class="kader">
    <div class="eind-cta reveal">
      <div>
        <h2>{kop}</h2>
        <p>{tekst}</p>
      </div>
      <div class="acties">
        <a class="knop knop-rood" href="tel:{SITE['tel_link']}">{ic('tel')} Bel {SITE['tel_toon']}</a>
        <a class="knop knop-wit" href="/aanbod/">Bekijk het aanbod {ic_pijl()}</a>
      </div>
    </div>
  </div>
</section>"""


# ---------------------------------------------------------------------------
# Home
# ---------------------------------------------------------------------------

def bouw_home():
    merk_opties = "".join(f'<option value="{e(m)}">{e(m)}</option>' for m in MERKEN)
    prijs_opties = "".join(f'<option value="{w}">{l}</option>' for w, l in PRIJSKLASSEN[1:])

    band = "".join(f"""<a class="bandkaart" href="/aanbod/{a['pad']}/" draggable="false">
      <div class="foto"><img src="/{a['fotos'][0]}" alt="{e(a['alt'])}" loading="lazy" decoding="async" draggable="false" width="800" height="600"></div>
      <div class="info"><span class="naam">{e(a['naam'])}</span><span class="prijs">{eur(a['prijs'])}</span></div>
    </a>""" for a in BAND_AUTOS)

    uitgelicht = "".join(wagen_kaart(a, i) for i, a in enumerate(UITGELICHT))

    featured = [r for r in REVIEWS if r[1] in FEATURED]
    rest = [r for r in REVIEWS if r[1] not in FEATURED]
    helft = len(rest) // 2
    band1 = "".join(review_kaart(t, n) for t, n in rest[:helft])
    band2 = "".join(review_kaart(t, n) for t, n in rest[helft:])
    featured_html = "".join(review_kaart(t, n) for t, n in featured)

    inhoud = f"""
<section class="hero">
  <div class="kader hero-grid">
    <p class="kicker reveal zichtbaar">Occasiondealer + eigen garage · 's-Hertogenbosch</p>
    <h1 class="reveal zichtbaar"><span class="sheen nu">Betrouwbare occasions.</span><br>Sinds 1994.</h1>
    <p class="lead reveal zichtbaar" data-wacht="1">Zo'n {AANTAL} auto's op voorraad aan de Zilverenberg in Den Bosch. Eerlijk verhaal, scherpe prijs, en service die niet ophoudt zodra je de sleutel hebt.</p>
    <form class="zoekbalk reveal zichtbaar" data-wacht="2" action="/aanbod/" aria-label="Zoek in het aanbod">
      <div class="veld">
        <label for="z-merk">Merk</label>
        <select id="z-merk" name="merk"><option value="">Alle merken</option>{merk_opties}</select>
      </div>
      <div class="veld">
        <label for="z-prijs">Prijs</label>
        <select id="z-prijs" name="prijs"><option value="">Alle prijzen</option>{prijs_opties}</select>
      </div>
      <button class="knop knop-rood" type="submit">{ic('zoek')} Zoek auto</button>
    </form>
    <div class="hero-onder reveal zichtbaar" data-wacht="3">
      {scorebadge()}
      <a class="knop knop-kader" href="/aanbod/">Alle {AANTAL} auto's {ic_pijl()}</a>
    </div>
  </div>
  <div class="band-wrap" aria-label="Een greep uit de voorraad">
    <div class="band">{band}</div>
  </div>
</section>

<div class="usp-strip">
  <div class="kader">
    <div class="usp-rij">
      <div class="usp"><span class="ikoon">{ic('lint')}</span><div><div class="titel">Sinds 1994</div><div class="sub">Ruim dertig jaar hetzelfde adres, dezelfde aanpak.</div></div></div>
      <div class="usp"><span class="ikoon">{ic('ster')}</span><div><div class="titel">{SITE['score']} op Google</div><div class="sub">Klanten roemen de service en betrouwbaarheid.</div></div></div>
      <div class="usp"><span class="ikoon">{ic('sleutel')}</span><div><div class="titel">Eigen werkplaats</div><div class="sub">Aankoop én onderhoud onder één dak.</div></div></div>
      <div class="usp"><span class="ikoon">{ic('schild')}</span><div><div class="titel">APK &amp; afleverbeurt</div><div class="sub">Elke auto rijklaar en gecontroleerd de deur uit.</div></div></div>
    </div>
  </div>
</div>

<section>
  <div class="kader">
    <div class="sectiekop naast reveal">
      <div>
        <p class="kicker">01 · Uitgelicht aanbod</p>
        <h2 class="sheen">Vers in de showroom</h2>
      </div>
      <a class="knop knop-kader" href="/aanbod/">Volledig aanbod {ic_pijl()}</a>
    </div>
    <div class="wagenraster">{uitgelicht}</div>
  </div>
</section>

<section class="mist">
  <div class="kader">
    <div class="sectiekop reveal">
      <p class="kicker">02 · Waarom Gero Auto's</p>
      <h2 class="sheen">Een occasion kopen zonder onderbuikgevoel</h2>
      <p class="lead">Een tweedehands auto kopen blijft spannend. Daarom werken we al ruim dertig jaar op dezelfde manier: eerlijk over wat je koopt, en bereikbaar als er daarna iets is.</p>
    </div>
    <div class="dienstraster">
      <div class="dienst reveal"><span class="ikoon">{ic('praat')}</span><h3>Eerlijk verhaal, geen verkooppraatjes</h3><p>Je hoort wat een auto wél en niet is. Rustig proefrijden, alle vragen stellen, nergens druk — zo omschrijven klanten het zelf in hun reviews.</p></div>
      <div class="dienst reveal" data-wacht="1"><span class="ikoon">{ic('schild')}</span><h3>Service ook ná de aankoop</h3><p>Lege accu na twee weken? Kosteloos vervangen. Klein mankement? Eén telefoontje en je kunt terecht. Afspraak is afspraak, ook na de aflevering.</p></div>
      <div class="dienst reveal" data-wacht="2"><span class="ikoon">{ic('sleutel')}</span><h3>Eigen werkplaats</h3><p>Elke auto gaat gecontroleerd en met verse APK de deur uit. En voor onderhoud of reparatie kun je daarna gewoon bij ons blijven komen.</p></div>
      <div class="dienst reveal" data-wacht="3"><span class="ikoon">{ic('lint')}</span><h3>Ruim 30 jaar reputatie</h3><p>Sinds 1994 aan de Zilverenberg in Den Bosch. Zo'n reputatie bouw je alleen op door klanten die terugkomen — en anderen doorsturen.</p></div>
    </div>
  </div>
</section>

<section id="reviews">
  <div class="kader">
    <div class="sectiekop reveal">
      <p class="kicker">03 · Wat klanten zeggen</p>
      <h2 class="sheen">Betrouwbaar, zeggen zij — niet wij</h2>
    </div>
    <div class="review-kop reveal">
      <div class="scorekaart">
        <span class="reus"><span data-tel="4.7" data-dec="1">4,7</span></span>
        {sterren()}
        <span class="sub">Gemiddelde beoordeling op Google. De rode draad in de reviews: eerlijk advies, geen verkooppraatjes en service die doorloopt na de aankoop.</span>
      </div>
      <div class="reviewraster">{featured_html}</div>
    </div>
  </div>
  <div class="review-band-wrap reveal" style="margin-top:2.2rem">
    <div class="review-band">{band1}</div>
  </div>
  <div class="review-band-wrap">
    <div class="review-band" data-richting="rechts">{band2}</div>
  </div>
</section>

<section class="mist">
  <div class="kader">
    <div class="bezoek-grid">
      <div class="reveal">
        <p class="kicker">04 · Bezoek de showroom</p>
        <h2 class="sheen">Kom langs op de Zilverenberg</h2>
        <p>Zilverenberg 37, bedrijventerrein De Herven — direct aan de A2, afslag 's-Hertogenbosch-Noord. Loop gerust binnen of bel even vooraf, dan staat de auto van je keuze klaar.</p>
        {tijden_tabel()}
        <div style="display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1.4rem">
          <a class="knop knop-rood" href="tel:{SITE['tel_link']}">{ic('tel')} {SITE['tel_toon']}</a>
          <a class="knop knop-kader" href="{SITE['maps']}" rel="noopener" target="_blank">{ic('route')} Routebeschrijving</a>
        </div>
      </div>
      <div class="kaartvak reveal" data-wacht="1">
        {kaart_svg()}
        <div class="adreskaart">
          <div class="naam">Gero Auto's</div>
          <div class="adres">Zilverenberg 37<br>5234 GL 's-Hertogenbosch</div>
          <a href="{SITE['maps']}" rel="noopener" target="_blank">Open in Google Maps {ic('pijl')}</a>
        </div>
      </div>
    </div>
  </div>
</section>

{eind_cta("Jouw volgende auto staat er misschien al", f"Bekijk de actuele voorraad van {AANTAL} auto's, of bel even — dan denken we mee over wat bij je past.")}
"""
    pagina("index.html",
           "Gero Auto's — Betrouwbare occasions in Den Bosch · sinds 1994",
           f"Occasiondealer en garage in 's-Hertogenbosch, sinds 1994. {AANTAL} auto's op voorraad, {SITE['score']} op Google, eigen werkplaats, APK en afleverbeurt bij aankoop.",
           "/", inhoud, actief="", scripts=("/js/main.js",))


# ---------------------------------------------------------------------------
# Aanbod
# ---------------------------------------------------------------------------

def filter_selects(prefix=""):
    merk = "".join(f'<option value="{e(m)}">{e(m)} ({sum(1 for a in AUTOS if a["merk"] == m)})</option>' for m in MERKEN)
    prijs = "".join(f'<option value="{w}">{l}</option>' for w, l in PRIJSKLASSEN)
    jaar = "".join(f'<option value="{w}">{l}</option>' for w, l in JAARKLASSEN)
    brandstof = "".join(f'<option value="{e(b)}">{e(b)}</option>' for b in BRANDSTOFFEN)
    km = "".join(f'<option value="{w}">{l}</option>' for w, l in KMKLASSEN)
    return {
        "merk": f'<select data-filter="merk" id="{prefix}f-merk"><option value="">Alle merken</option>{merk}</select>',
        "prijs": f'<select data-filter="prijs" id="{prefix}f-prijs">{prijs}</select>',
        "bouwjaar": f'<select data-filter="bouwjaar" id="{prefix}f-jaar">{jaar}</select>',
        "brandstof": f'<select data-filter="brandstof" id="{prefix}f-brandstof"><option value="">Alle brandstoffen</option>{brandstof}</select>',
        "transmissie": f'<select data-filter="transmissie" id="{prefix}f-transmissie"><option value="">Alle transmissies</option><option value="Handgeschakeld">Handgeschakeld</option><option value="Automaat">Automaat</option></select>',
        "km": f'<select data-filter="km" id="{prefix}f-km">{km}</select>',
        "sort": f'<select data-filter="sort" id="{prefix}f-sort"><option value="">Standaard</option><option value="prijs-op">Prijs: laag → hoog</option><option value="prijs-af">Prijs: hoog → laag</option><option value="jaar-af">Bouwjaar: nieuwste eerst</option><option value="km-op">Km-stand: laag → hoog</option></select>',
    }


def bouw_aanbod():
    fd = filter_selects()
    fm = filter_selects("m-")
    kaarten = "".join(wagen_kaart(a, i % 3, h=2) for i, a in enumerate(AUTOS))

    inhoud = f"""
<section class="strak" style="padding-top:120px;padding-bottom:1.5rem">
  <div class="kader">
    <p class="kicker">Actuele voorraad · dagelijks bijgewerkt</p>
    <h1 class="sheen nu" style="font-size:clamp(2.2rem,5vw,3.6rem)">Ons aanbod</h1>
    <p class="lead">{AANTAL} occasions op voorraad in Den Bosch — elke auto gecontroleerd in onze eigen werkplaats en rijklaar afgeleverd met APK en afleverbeurt.</p>
  </div>
</section>

<div class="filterbalk">
  <div class="kader">
    <div class="rij desktop">
      <span class="filterveld"><label for="f-merk">Merk</label>{fd['merk']}</span>
      <span class="filterveld"><label for="f-prijs">Prijs</label>{fd['prijs']}</span>
      <span class="filterveld"><label for="f-jaar">Bouwjaar</label>{fd['bouwjaar']}</span>
      <span class="filterveld"><label for="f-brandstof">Brandstof</label>{fd['brandstof']}</span>
      <span class="filterveld"><label for="f-transmissie">Bak</label>{fd['transmissie']}</span>
      <span class="filterveld"><label for="f-km">Km-stand</label>{fd['km']}</span>
      <button class="filter-reset" type="button">Wis filters</button>
      <span class="filterveld" style="margin-left:auto"><label for="f-sort">Sorteer</label>{fd['sort']}</span>
    </div>
    <div class="rij" style="display:none"></div>
    <button class="m-filterknop" type="button">{ic('filter')} Filter &amp; sorteer <span class="bol" style="display:none">0</span></button>
  </div>
</div>

<section class="strak" style="padding-top:0">
  <div class="kader">
    <div class="teller-rij">
      <span class="aantal" id="aantal"><b>{AANTAL}</b> van {AANTAL} auto's</span>
      <span class="aantal">Niet gevonden wat je zoekt? <a href="/contact/" style="color:var(--rood);font-weight:650">Vertel ons wat je zoekt</a></span>
    </div>
    <div class="wagenraster" id="wagenraster">{kaarten}</div>
    <div class="leeg-melding">
      <h3>Geen auto's binnen deze filters</h3>
      <p style="color:var(--stil)">Probeer een filter te wissen — of bel ons: het aanbod wisselt wekelijks en we zoeken graag met je mee.</p>
      <button class="filter-reset zichtbaar" type="button" style="display:inline-block">Wis alle filters</button>
    </div>
  </div>
</section>

<div class="paneel-schim"></div>
<div class="filterpaneel" role="dialog" aria-label="Filters">
  <div class="kop"><h3>Filter &amp; sorteer</h3><button class="menuknop" style="display:inline-flex" data-paneel-dicht aria-label="Sluiten"><span style="transform:translateY(7px) rotate(45deg)"></span><span style="opacity:0"></span><span style="transform:translateY(-7px) rotate(-45deg)"></span></button></div>
  <div class="groep"><div class="naam">Merk</div>{fm['merk']}</div>
  <div class="groep"><div class="naam">Prijs</div>{fm['prijs']}</div>
  <div class="groep"><div class="naam">Bouwjaar</div>{fm['bouwjaar']}</div>
  <div class="groep"><div class="naam">Brandstof</div>{fm['brandstof']}</div>
  <div class="groep"><div class="naam">Transmissie</div>{fm['transmissie']}</div>
  <div class="groep"><div class="naam">Km-stand</div>{fm['km']}</div>
  <div class="groep"><div class="naam">Sorteren</div>{fm['sort']}</div>
  <div class="acties">
    <button class="knop knop-kader filter-reset zichtbaar" type="button" style="display:inline-flex">Wis filters</button>
    <button class="knop knop-rood" type="button" data-paneel-dicht>Toon resultaten</button>
  </div>
</div>

{eind_cta("Liever even sparren?", "Bel of app ons met je wensen en budget — het aanbod wisselt wekelijks en we kijken graag met je mee.")}
"""
    lijst_jsonld = json.dumps({
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": "Occasions bij Gero Auto's",
        "numberOfItems": AANTAL,
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "url": f"{BASE_URL}/aanbod/{a['pad']}/"}
            for i, a in enumerate(AUTOS)
        ],
    }, ensure_ascii=False)
    pagina("aanbod/index.html",
           f"Occasions in Den Bosch — {AANTAL} auto's op voorraad | Gero Auto's",
           f"Bekijk alle {AANTAL} occasions van Gero Auto's in 's-Hertogenbosch. Filter op merk, prijs, bouwjaar, brandstof en km-stand. Sinds 1994, eigen werkplaats.",
           "/aanbod/", inhoud, actief="aanbod", scripts=("/js/main.js", "/js/aanbod.js"),
           extra_jsonld=lijst_jsonld)


# ---------------------------------------------------------------------------
# Detailpagina's
# ---------------------------------------------------------------------------

def bouw_detail(a):
    fotos = ["/" + f for f in a["fotos"]]
    duimen = "".join(
        f'<button type="button" class="{"actief" if i == 0 else ""}" aria-label="Foto {i+1}">'
        f'<img src="{f}" alt="" loading="lazy" decoding="async" width="96" height="72"></button>'
        for i, f in enumerate(fotos)
    )
    groepen = groepeer_specs(a["specs"])
    spec_html = ""
    for gi, (titel, rijen) in enumerate(groepen):
        rijen_html = "".join(f'<div class="spec-rij"><span class="k">{e(k)}</span><span class="v">{e(v)}</span></div>' for k, v in rijen)
        spec_html += f"""<details class="vouw"{' open' if gi == 0 else ''}>
  <summary>{e(titel)} <svg class="chev"><use href="#ic-chevron"/></svg></summary>
  <div class="spec-tabel">{rijen_html}</div>
</details>"""

    opties_html = ""
    if a["opties"]:
        blokken = "".join(
            f'<div><div class="groepnaam">{e(g)}</div><div class="chips">' +
            "".join(f'<span class="chip">{e(o)}</span>' for o in items) + "</div></div>"
            for g, items in a["opties"].items()
        )
        opties_html = f"""<details class="vouw" open>
  <summary>Opties &amp; uitrusting <svg class="chev"><use href="#ic-chevron"/></svg></summary>
  <div class="optie-groepen">{blokken}</div>
</details>"""

    opmerking_html = ""
    if a["opmerkingen"]:
        opmerking_html = f"""<details class="vouw">
  <summary>Opmerkingen van de verkoper <svg class="chev"><use href="#ic-chevron"/></svg></summary>
  <div class="opmerking-blok">{e(a['opmerkingen'])}</div>
</details>"""

    # gerelateerd: zelfde merk eerst, aanvullen met dichtstbijzijnde prijs
    zelfde = [x for x in AUTOS if x["merk"] == a["merk"] and x["id"] != a["id"]]
    rest = sorted((x for x in AUTOS if x["merk"] != a["merk"]), key=lambda x: abs(x["prijs"] - a["prijs"]))
    verwant = (zelfde + rest)[:3]
    verwant_html = "".join(wagen_kaart(x, i) for i, x in enumerate(verwant))

    kenteken_html = ""
    if a["kenteken"]:
        kenteken_html = f'<span class="kenplaat"><span class="eu">NL</span><span class="nr">{e(a["kenteken"])}</span></span>'
    apk_html = f'<span class="apk-chip">{ic("check")}APK {e(a["apk_tot"])}</span>' if a["apk_tot"] else ""
    garantie_html = '<span class="apk-chip">' + ic("check") + "Garantie mogelijk</span>" if a["specs"].get("Garantie") == "Ja" else ""
    marge = a["specs"].get("BTW/Marge", "")
    marge_html = f'<span class="marge">{e(schoon_spec("BTW/Marge", marge))}-auto · incl. rijklaar maken</span>' if marge else ""

    titel_pagina = f"{a['naam_vol']} ({a['bouwjaar']}) — occasion bij Gero Auto's Den Bosch"
    beschrijving = (f"{a['naam_vol']} uit {a['bouwjaar']} met {km_fmt(a['km_stand'])}, {a['brandstof'].lower()}, "
                    f"{transmissie_kort(a['transmissie']).lower()} voor {eur(a['prijs'])} bij Gero Auto's in 's-Hertogenbosch. "
                    f"Rijklaar met APK en afleverbeurt.")

    auto_jsonld = json.dumps({
        "@context": "https://schema.org",
        "@type": "Car",
        "name": f"{a['naam_vol']} ({a['bouwjaar']})",
        "brand": {"@type": "Brand", "name": a["merk"]},
        "model": a["model"],
        "vehicleModelDate": str(a["bouwjaar"]),
        "mileageFromOdometer": {"@type": "QuantitativeValue", "value": a["km_stand"], "unitCode": "KMT"},
        "fuelType": a["brandstof"],
        "vehicleTransmission": transmissie_kort(a["transmissie"]),
        "color": a["kleur"],
        "image": [BASE_URL + f for f in fotos[:5]],
        "url": f"{BASE_URL}/aanbod/{a['pad']}/",
        "offers": {
            "@type": "Offer",
            "price": a["prijs"],
            "priceCurrency": "EUR",
            "availability": "https://schema.org/InStock",
            "itemCondition": "https://schema.org/UsedCondition",
            "seller": {"@type": "AutoDealer", "name": "Gero Auto's",
                       "telephone": "+31653678901",
                       "address": {"@type": "PostalAddress", "addressLocality": "'s-Hertogenbosch", "addressCountry": "NL"}},
        },
    }, ensure_ascii=False)

    inhoud = f"""
<section class="strak" style="padding-top:104px">
  <div class="kader">
    <nav class="kruimel" aria-label="Kruimelpad">
      <a href="/">Home</a>{ic('chevron')}<a href="/aanbod/">Aanbod</a>{ic('chevron')}<span>{e(a['naam'])} ({a['bouwjaar']})</span>
    </nav>
    <div class="detail-grid">
      <div class="galerij" data-fotos='{json.dumps(fotos)}' data-alt="{e(a['alt'])}">
        <div class="hoofdfoto">
          <img src="{fotos[0]}" alt="{e(a['alt'])}" width="800" height="600" fetchpriority="high">
          <button class="pijlknop links" type="button" aria-label="Vorige foto"><svg style="transform:rotate(180deg)"><use href="#ic-pijl"/></svg></button>
          <button class="pijlknop rechts" type="button" aria-label="Volgende foto"><svg><use href="#ic-pijl"/></svg></button>
          <span class="telbadge">1 / {len(fotos)}</span>
        </div>
        <div class="duimstrip">{duimen}</div>
      </div>
      <div class="koopblok">
        <div>
          <h1>{e(a['naam'])} <span class="rood">{e(uitvoering_kort(a['uitvoering']))}</span></h1>
          <p class="uitvoering">{e(a['uitvoering'])}</p>
        </div>
        <div class="plaatrij">{kenteken_html}{apk_html}{garantie_html}</div>
        <div class="prijsblok"><span class="prijs">{eur(a['prijs'])}</span>{marge_html}</div>
        <div class="kernraster">
          <div class="kern">{ic('kalender')}<div><span class="l">Bouwjaar</span><span class="w">{a['bouwjaar']}</span></div></div>
          <div class="kern">{ic('teller')}<div><span class="l">Km-stand</span><span class="w">{km_fmt(a['km_stand'])}</span></div></div>
          <div class="kern">{ic('pomp')}<div><span class="l">Brandstof</span><span class="w">{e(a['brandstof'])}</span></div></div>
          <div class="kern">{ic('schakel')}<div><span class="l">Transmissie</span><span class="w">{e(transmissie_kort(a['transmissie']))}</span></div></div>
          <div class="kern">{ic('bliksem')}<div><span class="l">Vermogen</span><span class="w">{e(a['vermogen'] or '—')}</span></div></div>
          <div class="kern">{ic('druppel')}<div><span class="l">Kleur</span><span class="w">{e(a['kleur'] or '—')}</span></div></div>
        </div>
        <div class="cta-paneel">
          <a class="knop knop-rood" href="tel:{SITE['tel_link']}">{ic('tel')} Bel over deze auto</a>
          <a class="knop knop-donker" href="/contact/?auto={a['pad']}">{ic('mail')} Stel een vraag</a>
          <a class="knop knop-kader" href="{SITE['wa_link']}?text={e('Hallo, ik heb interesse in de ' + a['naam_vol'] + ' (' + str(a['bouwjaar']) + ') op jullie site.')}" rel="noopener">{ic('whatsapp')} App ons</a>
          <p class="noot">Liever eerst zien? Kom kijken: <a href="/contact/">Zilverenberg 37, Den Bosch</a> — di–vr 9:00–18:00, za 10:00–14:00.</p>
        </div>
      </div>
    </div>

    <div class="spec-sectie">
      <p class="kicker">Alle gegevens</p>
      <h2 class="sheen" style="font-size:clamp(1.6rem,3vw,2.2rem)">Specificaties</h2>
      <div style="margin-top:1.4rem">{spec_html}{opties_html}{opmerking_html}</div>
    </div>
  </div>
</section>

<section class="mist">
  <div class="kader">
    <div class="sectiekop naast reveal">
      <div>
        <p class="kicker">Meer bij Gero Auto's</p>
        <h2 class="sheen" style="font-size:clamp(1.6rem,3vw,2.2rem)">Ook interessant</h2>
      </div>
      <a class="knop knop-kader" href="/aanbod/">Volledig aanbod {ic_pijl()}</a>
    </div>
    <div class="wagenraster">{verwant_html}</div>
  </div>
</section>

<div class="lichtbak" role="dialog" aria-label="Fotogalerij groot">
  <button class="sluit" type="button" aria-label="Sluiten"><svg><use href="#ic-kruis"/></svg></button>
  <button class="lb-pijl links" type="button" aria-label="Vorige"><svg style="transform:rotate(180deg)"><use href="#ic-pijl"/></svg></button>
  <img src="{fotos[0]}" alt="{e(a['alt'])}">
  <button class="lb-pijl rechts" type="button" aria-label="Volgende"><svg><use href="#ic-pijl"/></svg></button>
  <span class="lb-tel">1 / {len(fotos)}</span>
</div>
"""
    pagina(f"aanbod/{a['pad']}/index.html", titel_pagina, beschrijving, f"/aanbod/{a['pad']}/",
           inhoud, actief="aanbod", scripts=("/js/main.js", "/js/detail.js"),
           og_img=fotos[0], extra_jsonld=auto_jsonld)


# ---------------------------------------------------------------------------
# Diensten
# ---------------------------------------------------------------------------

def bouw_diensten():
    inhoud = f"""
<section class="strak" style="padding-top:120px;padding-bottom:2rem">
  <div class="kader">
    <p class="kicker">Garage &amp; werkplaats</p>
    <h1 class="sheen nu" style="font-size:clamp(2.2rem,5vw,3.6rem)">Ook ná de aankoop<br>jouw garage</h1>
    <p class="lead">Gero Auto's is niet alleen occasiondealer maar ook een volwaardige garage. Onderhoud, APK en reparatie — voor auto's die hier gekocht zijn én voor auto's van daarbuiten.</p>
  </div>
</section>

<section class="strak">
  <div class="kader">
    <div class="dienstraster">
      <div class="dienst reveal"><span class="ikoon">{ic('sleutel')}</span><h3>Onderhoud &amp; beurten</h3><p>Kleine en grote beurten volgens voorschrift, met heldere afspraken vooraf. Zo blijft je auto betrouwbaar — en de kosten voorspelbaar.</p></div>
      <div class="dienst reveal" data-wacht="1"><span class="ikoon">{ic('schild')}</span><h3>APK-keuring</h3><p>APK met directe reparatiemogelijkheid onder één dak. Bij aankoop van een occasion krijg je waar nodig een verse APK mee — dat is vaste prik.</p></div>
      <div class="dienst reveal" data-wacht="2"><span class="ikoon">{ic('tandwiel')}</span><h3>Reparatie &amp; storingen</h3><p>Van remmen en distributie tot elektronica en storingen uitlezen. Eerst de diagnose en een eerlijke inschatting, dan pas sleutelen.</p></div>
      <div class="dienst reveal" data-wacht="3"><span class="ikoon">{ic('hal')}</span><h3>Rijklaar bij aflevering</h3><p>Elke verkochte auto gaat door de werkplaats: afleverbeurt, controle en waar nodig nieuwe APK. Je rijdt weg met een auto die er klaar voor is.</p></div>
    </div>
  </div>
</section>

<section class="mist">
  <div class="kader">
    <div class="sectiekop reveal">
      <p class="kicker">Zo werkt het</p>
      <h2 class="sheen">Eerst eerlijkheid, dan de sleutels</h2>
    </div>
    <div class="dienstraster">
      <div class="dienst reveal"><span class="ikoon">{ic('tel')}</span><h3>1 · Bel of kom langs</h3><p>Plan een afspraak of loop binnen. Vertel wat er speelt — of wat je wilt voorkomen.</p></div>
      <div class="dienst reveal" data-wacht="1"><span class="ikoon">{ic('praat')}</span><h3>2 · Eerlijke diagnose</h3><p>Je hoort wat er echt nodig is, wat het kost en wat eventueel nog kan wachten. Geen verrassingen achteraf.</p></div>
      <div class="dienst reveal" data-wacht="2"><span class="ikoon">{ic('sleutel')}</span><h3>3 · Vakwerk in eigen werkplaats</h3><p>We voeren uit wat is afgesproken. Afspraak is afspraak — dat lees je terug in onze reviews.</p></div>
      <div class="dienst reveal" data-wacht="3"><span class="ikoon">{ic('check')}</span><h3>4 · Klaar terwijl jij verder kunt</h3><p>Auto opgehaald, klaar. En is er daarna tóch iets? Eén telefoontje is genoeg.</p></div>
    </div>
  </div>
</section>

{eind_cta("Onderhoud of APK nodig?", "Bel " + SITE['tel_toon'] + " voor een afspraak — meestal kun je snel terecht.")}
"""
    pagina("diensten/index.html",
           "Garage in Den Bosch — onderhoud, APK & reparatie | Gero Auto's",
           "De eigen werkplaats van Gero Auto's in 's-Hertogenbosch: onderhoud, APK-keuring en reparatie. Ook voor auto's die niet bij ons gekocht zijn. Sinds 1994.",
           "/diensten/", inhoud, actief="diensten")


# ---------------------------------------------------------------------------
# Over ons
# ---------------------------------------------------------------------------

def bouw_over():
    r1 = REVIEWS[14]  # Dennis — eerlijk verhaal
    r2 = REVIEWS[1]   # Corrie — service na aankoop
    inhoud = f"""
<section class="strak" style="padding-top:120px;padding-bottom:2.5rem">
  <div class="kader">
    <p class="kicker">Over Gero Auto's</p>
    <h1 class="sheen nu" style="font-size:clamp(2.2rem,5vw,3.6rem)">Ruim dertig jaar<br>een vertrouwd adres</h1>
    <p class="lead">Sinds 1994 gevestigd aan de Zilverenberg in 's-Hertogenbosch. Occasiondealer en garage in één — met een werkwijze die al die jaren hetzelfde is gebleven.</p>
  </div>
</section>

<section class="strak">
  <div class="kader">
    <div class="cijferband reveal">
      <div class="cijfer"><div class="getal"><span data-tel="30">30</span><span class="rood">+</span></div><div class="label">jaar in het vak</div></div>
      <div class="cijfer"><div class="getal"><span data-tel="{AANTAL}">{AANTAL}</span></div><div class="label">auto's op voorraad</div></div>
      <div class="cijfer"><div class="getal"><span data-tel="4.7" data-dec="1">4,7</span></div><div class="label">score op Google</div></div>
      <div class="cijfer"><div class="getal"><span data-tel="{len(MERKEN)}">{len(MERKEN)}</span></div><div class="label">merken in het aanbod</div></div>
    </div>
  </div>
</section>

<section>
  <div class="kader" style="max-width:820px">
    <div class="reveal">
      <p class="kicker">Het verhaal</p>
      <h2 class="sheen">Geen verkooppraatjes.<br>Wel een eerlijk verhaal.</h2>
      <p>Gero Auto's is een vertrouwde naam in de Bossche autobranche. Sinds 1994 verkopen we occasions vanaf de Zilverenberg — ruim dertig jaar op hetzelfde adres, met dezelfde overtuiging: een tweedehands auto kopen moet geen gok zijn.</p>
      <p>Daarom hoor je bij ons precies wat een auto is — én wat hij niet is. Je krijgt de ruimte om rustig te kijken en proef te rijden, zonder dat iemand in je nek hijgt. Elke auto gaat vóór aflevering door onze eigen werkplaats en gaat rijklaar de deur uit, met afleverbeurt en waar nodig een verse APK.</p>
      <p>En daarna? Dan begint het pas. Een occasion blijft techniek, en techniek kan haperen. Het verschil zit erin hoe je dat oplost. Bij ons is één telefoontje genoeg — dat is al dertig jaar zo, en dat lees je terug in vrijwel elke review.</p>
    </div>
    <div class="reviewraster" style="margin-top:2.5rem">
      <div class="review reveal">{sterren()}<blockquote>“{e(r1[0])}”</blockquote><div class="wie">{e(r1[1])}</div></div>
      <div class="review reveal" data-wacht="1">{sterren()}<blockquote>“{e(r2[0])}”</blockquote><div class="wie">{e(r2[1])}</div></div>
    </div>
  </div>
</section>

<section class="mist" id="reviews">
  <div class="kader">
    <div class="sectiekop reveal">
      <p class="kicker">Waar we voor staan</p>
      <h2 class="sheen">Drie beloftes, sinds 1994</h2>
    </div>
    <div class="dienstraster drie">
      <div class="dienst reveal"><span class="ikoon">{ic('praat')}</span><h3>Eerlijk over elke auto</h3><p>Sterke én zwakke punten op tafel. Liever een verkoop minder dan een klant die zich achteraf bekocht voelt.</p></div>
      <div class="dienst reveal" data-wacht="1"><span class="ikoon">{ic('schild')}</span><h3>Service stopt niet bij de deur</h3><p>Vraag of mankement na de koop? Eén telefoontje en we lossen het op. Afspraak is afspraak.</p></div>
      <div class="dienst reveal" data-wacht="2"><span class="ikoon">{ic('sleutel')}</span><h3>Alles onder één dak</h3><p>Verkoop, onderhoud, APK en reparatie in eigen huis. Zo weten we precies wat we verkopen — en wat jij rijdt.</p></div>
    </div>
  </div>
</section>

{eind_cta("Overtuig jezelf", "Kom langs op de Zilverenberg en bekijk het aanbod in het echt — de koffie staat klaar.")}
"""
    pagina("over-ons/index.html",
           "Over Gero Auto's — autobedrijf in 's-Hertogenbosch sinds 1994",
           "Gero Auto's is sinds 1994 occasiondealer en garage aan de Zilverenberg in 's-Hertogenbosch. Eerlijk advies, eigen werkplaats en service die doorloopt na de aankoop.",
           "/over-ons/", inhoud, actief="over")


# ---------------------------------------------------------------------------
# Contact
# ---------------------------------------------------------------------------

def bouw_contact():
    opties = "".join(
        f'<option value="{a["pad"]}">{e(a["naam_vol"])} ({a["bouwjaar"]}) — {eur(a["prijs"])}</option>'
        for a in sorted(AUTOS, key=lambda x: (x["merk"], x["model"]))
    )
    inhoud = f"""
<section class="strak" style="padding-top:120px;padding-bottom:2rem">
  <div class="kader">
    <p class="kicker">Contact &amp; route</p>
    <h1 class="sheen nu" style="font-size:clamp(2.2rem,5vw,3.6rem)">Kom kijken, bel of stel je vraag</h1>
    <p class="lead">Direct aan de A2 bij 's-Hertogenbosch-Noord. Bellen werkt het snelst — mailen of appen kan natuurlijk ook.</p>
  </div>
</section>

<section class="strak">
  <div class="kader">
    <div class="form-grid">
      <div class="reveal">
        <div class="contactlijst">
          <a class="regel" href="tel:{SITE['tel_link']}"><span class="ikoon">{ic('tel')}</span><span><span class="l">Bel direct</span><span class="w">{SITE['tel_toon']}</span></span></a>
          <a class="regel" href="{SITE['wa_link']}" rel="noopener"><span class="ikoon">{ic('whatsapp')}</span><span><span class="l">WhatsApp</span><span class="w">Stuur een appje</span></span></a>
          <a class="regel" href="mailto:{SITE['mail']}"><span class="ikoon">{ic('mail')}</span><span><span class="l">E-mail</span><span class="w">{SITE['mail']}</span></span></a>
          <div class="regel"><span class="ikoon">{ic('pin')}</span><span><span class="l">Showroom</span><span class="w">Zilverenberg 37, 5234 GL 's-Hertogenbosch</span></span></div>
        </div>
        <h3 style="margin-top:2rem">Openingstijden</h3>
        {tijden_tabel()}
      </div>
      <div class="reveal" data-wacht="1">
        <form class="formulier" id="contactform" novalidate>
          <div class="rij2">
            <div class="veldgroep">
              <label for="c-naam">Naam</label>
              <input id="c-naam" name="naam" type="text" autocomplete="name" required>
              <span class="fout">Vul je naam in.</span>
            </div>
            <div class="veldgroep">
              <label for="c-tel">Telefoon</label>
              <input id="c-tel" name="telefoon" type="tel" autocomplete="tel">
              <span class="fout"></span>
            </div>
          </div>
          <div class="veldgroep">
            <label for="c-mail">E-mailadres</label>
            <input id="c-mail" name="email" type="email" autocomplete="email">
            <span class="fout">Vul een e-mailadres of telefoonnummer in.</span>
          </div>
          <div class="veldgroep">
            <label for="c-auto">Interesse in een auto? (optioneel)</label>
            <select id="c-auto" name="auto">
              <option value="">— Algemene vraag —</option>
              {opties}
            </select>
          </div>
          <div class="veldgroep">
            <label for="c-bericht">Je vraag of bericht</label>
            <textarea id="c-bericht" name="bericht" required></textarea>
            <span class="fout">Vertel kort waar we je mee kunnen helpen.</span>
          </div>
          <button class="knop knop-rood" type="submit">{ic('mail')} Verstuur bericht</button>
          <p class="form-noot" id="verzendnoot">Versturen opent je e-mailprogramma met het bericht kant-en-klaar — je zit dus nergens aan vast.</p>
        </form>
      </div>
    </div>
  </div>
</section>

<section class="mist">
  <div class="kader">
    <div class="sectiekop reveal">
      <p class="kicker">Route</p>
      <h2 class="sheen">Direct aan de A2</h2>
      <p class="lead">Afslag 's-Hertogenbosch-Noord (De Herven), na twee minuten sta je voor de deur. Parkeren kan gewoon op het terrein.</p>
    </div>
    <div class="kaartvak reveal" style="min-height:440px">
      {kaart_svg()}
      <div class="adreskaart">
        <div class="naam">Gero Auto's</div>
        <div class="adres">Zilverenberg 37<br>5234 GL 's-Hertogenbosch</div>
        <a href="{SITE['maps']}" rel="noopener" target="_blank">Open in Google Maps {ic('pijl')}</a>
      </div>
    </div>
  </div>
</section>
"""
    pagina("contact/index.html",
           "Contact — Gero Auto's Den Bosch | Zilverenberg 37",
           "Neem contact op met Gero Auto's in 's-Hertogenbosch: bel 06 53678901, app of mail, of kom langs op Zilverenberg 37. Openingstijden en route.",
           "/contact/", inhoud, actief="contact", scripts=("/js/main.js", "/js/contact.js"))


# ---------------------------------------------------------------------------
# Sitemap & robots
# ---------------------------------------------------------------------------

def bouw_sitemap():
    vandaag = DATA["bijgewerkt"]
    urls = ["/", "/aanbod/", "/diensten/", "/over-ons/", "/contact/"] + [f"/aanbod/{a['pad']}/" for a in AUTOS]
    regels = "".join(
        f"<url><loc>{BASE_URL}{u}</loc><lastmod>{vandaag}</lastmod></url>" for u in urls
    )
    (ROOT / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{regels}</urlset>',
        encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE_URL}/sitemap.xml\n", encoding="utf-8")


# ---------------------------------------------------------------------------

def main():
    # oude detailmappen opruimen zodat verdwenen auto's geen wees-pagina's achterlaten
    aanbod_dir = ROOT / "aanbod"
    if aanbod_dir.exists():
        for kind in aanbod_dir.iterdir():
            if kind.is_dir():
                shutil.rmtree(kind)

    bouw_home()
    bouw_aanbod()
    for a in AUTOS:
        bouw_detail(a)
    bouw_diensten()
    bouw_over()
    bouw_contact()
    bouw_sitemap()
    print(f"Klaar: home + aanbod + {AANTAL} detailpagina's + diensten + over-ons + contact + sitemap")


if __name__ == "__main__":
    main()
