/* Kunstgras Maximaal: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Hier: de streekkaart (dorp kiezen = soort tonen), de rekenhulp, de WhatsApp-kaart en de openstatus.
   Fail-open: zonder JavaScript staat Hillegom in het paneel en werkt alles als gewone tekst. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- de collectie: 14 soorten, elk naar een dorp. Prijzen zoals op kunstgrasmaximaal.nl (actieprijs). ---------- */
  var SOORTEN = {
    lisserbroek:     { naam: 'Lisserbroek',     hoogte: 30, was: 21.50, nu: 16.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: 'Budgettopper: rechte sprieten, oogt niet goedkoop', foto: null },
    leiderdorp:      { naam: 'Leiderdorp',      hoogte: 30, was: 28.95, nu: 21.95, garantie: '7 jaar',  breedte: '2, 4 en 5 m', punt: 'Kort en strak, dubbel zoveel garen als Lisserbroek', foto: null },
    noordwijkerhout: { naam: 'Noordwijkerhout', hoogte: 38, was: 27.95, nu: 22.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: '29.000 sprieten per m2, volle look, zacht', foto: 'staal-noordwijkerhout-38' },
    'nieuw-vennep':  { naam: 'Nieuw-Vennep',    hoogte: 35, was: 31.95, nu: 22.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: 'Allround voor tuin en balkon', foto: null },
    oegstgeest:      { naam: 'Oegstgeest',      hoogte: 40, was: 29.95, nu: 24.95, garantie: '8 jaar',  breedte: '2 en 4 m',    punt: 'Net strak gemaaid, de C-shape veert terug', foto: 'staal-oegstgeest-40' },
    hoofddorp:       { naam: 'Hoofddorp',       hoogte: 40, was: 32.95, nu: 24.95, garantie: '10 jaar', breedte: '2, 4 en 5 m', punt: 'Ook 5 meter breed: minder naden', foto: 'staal-hoofddorp-40' },
    katwijk:         { naam: 'Katwijk',         hoogte: 42, was: 34.95, nu: 25.95, garantie: '8 jaar',  breedte: '2 en 4 m',    punt: 'Elke vezel een eigen richting: oogt wild en echt', foto: null },
    noordwijk:       { naam: 'Noordwijk',       hoogte: 45, was: 34.95, nu: 29.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: 'Supersterk: een voetbalelftal erop, het blijft mooi', foto: null },
    bloemendaal:     { naam: 'Bloemendaal',     hoogte: 40, was: 42.95, nu: 29.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: 'Klasse: van elke kant nauwelijks van echt te onderscheiden', foto: null },
    voorhout:        { naam: 'Voorhout',        hoogte: 45, was: 37.95, nu: 31.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: 'Verschillende tinten groen, dicht en zacht', foto: null },
    lisse:           { naam: 'Lisse Deluxe',    hoogte: 45, was: 39.95, nu: 32.95, garantie: '7 jaar',  breedte: '2 en 4 m',    punt: 'Hoge sprieten, superzacht, egaal donkergroen', foto: null },
    rijnsburg:       { naam: 'Rijnsburg',       hoogte: 50, was: 44.95, nu: 32.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: 'Hoogpolig en vol', foto: 'staal-rijnsburg-50' },
    hillegom:        { naam: 'Hillegom',        hoogte: 50, was: 42.95, nu: 34.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: 'De Mercedes: hoogpolig, zacht, supersterk', foto: 'staal-hillegom-50' },
    haarlem:         { naam: 'Haarlem',         hoogte: 55, was: 44.95, nu: 36.95, garantie: '10 jaar', breedte: '2 en 4 m',    punt: 'De hoogste pool van de collectie', foto: null }
  };
  var VOLGORDE = ['lisserbroek', 'leiderdorp', 'noordwijkerhout', 'nieuw-vennep', 'oegstgeest', 'hoofddorp', 'katwijk', 'noordwijk', 'bloemendaal', 'voorhout', 'lisse', 'rijnsburg', 'hillegom', 'haarlem'];
  var euro = function (n, cent) { var s = cent ? n.toFixed(2).replace('.', ',') : Math.round(n).toLocaleString('nl-NL'); return '€ ' + s; };

  var kaart = $('[data-kaart]');
  var lijst = $('[data-soorten-lijst]');
  var huidig = 'hillegom';
  var velden = {
    foto: $('[data-soort-foto]'), volgt: $('[data-soort-volgt]'), hoogte: $('[data-soort-hoogte]'), naam: $('[data-soort-naam]'),
    punt: $('[data-soort-punt]'), garantie: $('[data-soort-garantie]'), breedte: $('[data-soort-breedte]'), prijs: $('[data-soort-prijs]'), was: $('[data-soort-was]'),
    rekenSoort: $('[data-reken-soort]'), rekenM2prijs: $('[data-reken-m2prijs]'), m2: $('[data-m2]'), totaal: $('[data-totaal]'),
    lengte: $('[data-lengte]'), breedteVeld: $('[data-breedte]')
  };

  function reken() {
    var s = SOORTEN[huidig]; if (!s || !velden.totaal) return;
    var l = parseFloat(String(velden.lengte.value).replace(',', '.')) || 0;
    var b = parseFloat(String(velden.breedteVeld.value).replace(',', '.')) || 0;
    var m2 = Math.ceil(l * b);
    velden.m2.textContent = m2;
    velden.rekenSoort.textContent = s.naam;
    velden.rekenM2prijs.textContent = euro(s.nu, true);
    velden.totaal.textContent = euro(m2 * s.nu, false);
  }

  function kies(id, stil) {
    var s = SOORTEN[id]; if (!s) return;
    huidig = id;
    if (velden.naam) {
      velden.naam.textContent = s.naam;
      velden.punt.textContent = s.punt;
      velden.hoogte.textContent = s.hoogte + ' mm';
      velden.garantie.textContent = s.garantie;
      velden.breedte.textContent = s.breedte;
      velden.prijs.textContent = euro(s.nu, true);
      velden.was.textContent = euro(s.was, true);
      if (!stil) { velden.prijs.classList.remove('pop'); void velden.prijs.offsetWidth; velden.prijs.classList.add('pop'); }
      if (s.foto) {
        velden.foto.hidden = false; velden.volgt.hidden = true;
        velden.foto.src = 'assets/img/' + s.foto + '.webp';
        velden.foto.alt = 'Staal kunstgras ' + s.naam + ' ' + s.hoogte;
      } else {
        velden.foto.hidden = true; velden.volgt.hidden = false;
      }
    }
    if (kaart) $$('.dorp', kaart).forEach(function (d) { d.classList.toggle('actief', d.getAttribute('data-soort') === id); });
    if (lijst) $$('button', lijst).forEach(function (k) { k.setAttribute('aria-pressed', String(k.getAttribute('data-soort') === id)); });
    reken();
  }

  if (lijst) {
    VOLGORDE.forEach(function (id) {
      var k = document.createElement('button');
      k.type = 'button'; k.setAttribute('data-soort', id); k.setAttribute('aria-pressed', 'false');
      k.textContent = SOORTEN[id].naam + ' ' + SOORTEN[id].hoogte;
      k.addEventListener('click', function () { kies(id); });
      lijst.appendChild(k);
    });
  }
  if (kaart) {
    $$('.dorp', kaart).forEach(function (d) {
      var id = d.getAttribute('data-soort');
      d.addEventListener('click', function () { kies(id); });
      d.addEventListener('mouseenter', function () { kies(id, true); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kies(id); } });
    });
  }
  if (velden.lengte) { ['input', 'change'].forEach(function (ev) { velden.lengte.addEventListener(ev, reken); velden.breedteVeld.addEventListener(ev, reken); }); }
  kies('hillegom', true);

  /* ---------- WhatsApp-kaartje ---------- */
  var wa = $('[data-wa]'), waKaart = $('[data-wa-kaart]');
  if (wa && waKaart) {
    wa.addEventListener('click', function (e) {
      e.preventDefault();
      var open = waKaart.hidden; waKaart.hidden = !open; wa.setAttribute('aria-expanded', String(open));
    });
    $('[data-wa-sluit]', waKaart).addEventListener('click', function () { waKaart.hidden = true; wa.setAttribute('aria-expanded', 'false'); wa.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) { waKaart.hidden = true; wa.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- openstatus: telefonisch ma-vr 8.00-18.00 ---------- */
  (function () {
    var nu = new Date(), d = nu.getDay(), uur = nu.getHours() + nu.getMinutes() / 60;
    var open = d >= 1 && d <= 5 && uur >= 8 && uur < 18, tekst;
    if (open) tekst = 'Nu telefonisch bereikbaar, tot 18.00 uur';
    else if (d >= 1 && d <= 5 && uur < 8) tekst = 'Vandaag bereikbaar vanaf 8.00 uur';
    else if (d >= 1 && d <= 4) tekst = 'Morgen weer bereikbaar vanaf 8.00 uur';
    else tekst = 'Maandag weer bereikbaar vanaf 8.00 uur, appen kan altijd';
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();
})();
