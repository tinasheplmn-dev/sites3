/* Kaylash · boekingsflow
   Vier stappen: behandeling → moment → gegevens → bevestiging.
   De agenda hieronder is DEMO-beschikbaarheid, gemodelleerd naar
   Kaylee's eigen "Available appointments"-format (wisselende dagen,
   dag- en avondblokken). Bij een echte agenda-koppeling vervang je
   alleen `beschikbaarheid()` door een fetch naar het agenda-systeem;
   de rest van de flow blijft gelijk. */
(function () {
  'use strict';

  var TELEFOON = '31636079270'; // +31 6 36079270 (uit Kaylee's huisregels)
  var AVOND_GRENS = 16 * 60;    // ná 16:00 geldt +€10 avondtoeslag
  var AVOND_TOESLAG = 10;

  /* ---------- behandelingen (prijzen exact van haar prijslijst) ---------- */
  var GROEPEN = [
    {
      label: 'Wimperextensions · nieuwe set',
      items: [
        { id: 'set-light', naam: 'Light Volume · nieuwe set', prijs: 40, duur: '± 2 uur', soort: 'lashes', setNieuw: true },
        { id: 'set-volume', naam: 'Volume · nieuwe set', prijs: 45, duur: '± 2 uur', soort: 'lashes', setNieuw: true },
        { id: 'set-mega', naam: 'Mega Volume · nieuwe set', prijs: 50, duur: '± 2,5 uur', soort: 'lashes', setNieuw: true }
      ]
    },
    {
      label: 'Opvullen · Light Volume',
      items: [
        { id: 'ov-light-1', naam: 'Light Volume · opvullen 1 week', prijs: 25, duur: '± 1 uur', soort: 'lashes' },
        { id: 'ov-light-2', naam: 'Light Volume · opvullen 2 weken', prijs: 30, duur: '± 1 uur', soort: 'lashes' },
        { id: 'ov-light-3', naam: 'Light Volume · opvullen 3 weken', prijs: 35, duur: '± 1,5 uur', soort: 'lashes' }
      ]
    },
    {
      label: 'Opvullen · Volume',
      items: [
        { id: 'ov-vol-1', naam: 'Volume · opvullen 1 week', prijs: 30, duur: '± 1 uur', soort: 'lashes' },
        { id: 'ov-vol-2', naam: 'Volume · opvullen 2 weken', prijs: 35, duur: '± 1 uur', soort: 'lashes' },
        { id: 'ov-vol-3', naam: 'Volume · opvullen 3 weken', prijs: 40, duur: '± 1,5 uur', soort: 'lashes' }
      ]
    },
    {
      label: 'Opvullen · Mega Volume',
      items: [
        { id: 'ov-mega-1', naam: 'Mega Volume · opvullen 1 week', prijs: 35, duur: '± 1 uur', soort: 'lashes' },
        { id: 'ov-mega-2', naam: 'Mega Volume · opvullen 2 weken', prijs: 40, duur: '± 1,5 uur', soort: 'lashes' },
        { id: 'ov-mega-3', naam: 'Mega Volume · opvullen 3 weken', prijs: 45, duur: '± 1,5 uur', soort: 'lashes' }
      ]
    },
    {
      label: 'Spraytan',
      items: [
        { id: 'spraytan', naam: 'Spraytan · volledig lichaam', prijs: 30, duur: '± 25 min', soort: 'spraytan' }
      ]
    },
    {
      label: 'Extra’s',
      items: [
        { id: 'remove', naam: 'Remove (zonder nieuwe set)', prijs: 10, duur: '± 30 min', soort: 'lashes' }
      ]
    }
  ];

  var REMOVE_BIJ_SET = 5; // remove + nieuwe set €5

  /* ---------- demo-agenda, naar haar story-format ---------- */
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

  function hash(n) { // deterministisch "toeval" per datum, zodat de demo echt oogt
    n = (n ^ 61) ^ (n >>> 16);
    n = n + (n << 3);
    n = n ^ (n >>> 4);
    n = Math.imul(n, 0x27d4eb2d);
    n = n ^ (n >>> 15);
    return (n >>> 0) / 4294967295;
  }

  function beschikbaarheid(soort) {
    // → hier later de echte agenda-koppeling inpluggen
    var dagen = [];
    var nu = new Date();
    for (var d = 1; d <= 21 && dagen.length < 6; d++) {
      var datum = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + d);
      var seed = datum.getFullYear() * 1000 + datum.getMonth() * 50 + datum.getDate() + (soort === 'spraytan' ? 7 : 0);
      if (hash(seed) < 0.38) continue; // niet elke dag beschikbaar, net als bij haar
      var slots = [];
      if (soort === 'spraytan') {
        // blokken van 30 min, wisselend ochtend / middag / avond
        var blokken = [
          [9 * 60, 11 * 60], [10 * 60, 12 * 60], [14 * 60 + 30, 16 * 60 + 30], [18 * 60 + 30, 20 * 60]
        ];
        var blok = blokken[Math.floor(hash(seed + 1) * blokken.length)];
        for (var t = blok[0]; t <= blok[1]; t += 30) slots.push(t);
      } else {
        // lashes: blokken van 2 uur, 08:00–16:00, af en toe een avondslot
        var start = hash(seed + 2) > 0.5 ? 8 * 60 : 10 * 60;
        for (var t2 = start; t2 <= 16 * 60; t2 += 120) {
          if (hash(seed + t2) > 0.35) slots.push(t2);
        }
        if (hash(seed + 3) > 0.72) slots.push(18 * 60);
      }
      if (slots.length) dagen.push({ datum: datum, slots: slots });
    }
    return dagen;
  }

  function tijdLabel(min) {
    var u = Math.floor(min / 60), m = min % 60;
    return u + ':' + (m < 10 ? '0' + m : m);
  }
  function datumLabel(d) {
    return d.getDate() + ' ' + MAANDEN[d.getMonth()];
  }

  /* ---------- state & elementen ---------- */
  var stapEls = document.querySelectorAll('.boek-stap');
  var voortgang = document.querySelectorAll('.boek-voortgang .vstap');
  if (!stapEls.length) return;

  var keuze = { item: null, removeErbij: false, datum: null, slot: null, naam: '', tel: '', mail: '', opmerking: '' };

  function toonStap(n) {
    stapEls.forEach(function (s, i) { s.classList.toggle('actief', i === n); });
    voortgang.forEach(function (v, i) {
      v.classList.toggle('actief', i === n);
      v.classList.toggle('klaar', i < n);
    });
    var paneel = document.querySelector('.boek-paneel');
    if (paneel) paneel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- stap 1: behandeling ---------- */
  (function bouwStap1() {
    var houder = document.getElementById('behandeling-lijst');
    GROEPEN.forEach(function (groep) {
      var label = document.createElement('p');
      label.className = 'groep-label';
      label.textContent = groep.label;
      houder.appendChild(label);
      groep.items.forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'keuze-kaart';
        b.innerHTML =
          '<span><span class="k-naam">' + item.naam + '</span><br><span class="k-detail">' + item.duur + '</span></span>' +
          '<span class="k-prijs">' + (item.prijs === null ? 'prijs op aanvraag' : '€' + item.prijs) + '</span>';
        b.addEventListener('click', function () {
          houder.querySelectorAll('.keuze-kaart').forEach(function (k) { k.classList.remove('gekozen'); });
          b.classList.add('gekozen');
          keuze.item = item;
          document.getElementById('remove-optie').style.display = item.setNieuw ? 'flex' : 'none';
          if (!item.setNieuw) { keuze.removeErbij = false; document.getElementById('remove-check').checked = false; }
          document.getElementById('naar-stap-2').removeAttribute('disabled');
        });
        houder.appendChild(b);
      });
    });
    document.getElementById('remove-check').addEventListener('change', function (e) {
      keuze.removeErbij = e.target.checked;
    });
    document.getElementById('naar-stap-2').addEventListener('click', function () {
      bouwAgenda();
      toonStap(1);
    });
  })();

  /* ---------- stap 2: moment ---------- */
  function bouwAgenda() {
    var houder = document.getElementById('agenda-houder');
    var titel = document.getElementById('agenda-soort');
    var soort = keuze.item.soort;
    titel.textContent = soort === 'spraytan' ? 'Spraytan' : 'Wimperextensions';
    houder.innerHTML = '';
    var dagen = beschikbaarheid(soort);
    if (!dagen.length) {
      houder.innerHTML = '<p class="agenda-leeg">Geen sloten deze weken. App Kaylee voor de eerstvolgende plek.</p>';
      return;
    }
    dagen.forEach(function (dag) {
      var rij = document.createElement('div');
      rij.className = 'agenda-dag';
      var dt = document.createElement('div');
      dt.className = 'datum';
      dt.innerHTML = datumLabel(dag.datum) + '<small>' + DAGEN[dag.datum.getDay()] + '</small>';
      var slotsEl = document.createElement('div');
      slotsEl.className = 'agenda-slots';
      dag.slots.forEach(function (min) {
        var s = document.createElement('button');
        s.type = 'button';
        s.className = 'slot';
        s.textContent = tijdLabel(min);
        if (min > AVOND_GRENS) s.innerHTML += '<span class="avond-stip" title="avondtoeslag +€10"></span>';
        s.addEventListener('click', function () {
          houder.querySelectorAll('.slot').forEach(function (x) { x.classList.remove('gekozen'); });
          s.classList.add('gekozen');
          keuze.datum = dag.datum;
          keuze.slot = min;
          document.getElementById('naar-stap-3').removeAttribute('disabled');
        });
        slotsEl.appendChild(s);
      });
      rij.appendChild(dt);
      rij.appendChild(slotsEl);
      houder.appendChild(rij);
    });
  }
  document.getElementById('terug-1').addEventListener('click', function () { toonStap(0); });
  document.getElementById('naar-stap-3').addEventListener('click', function () { toonStap(2); });

  /* ---------- stap 3: gegevens ---------- */
  document.getElementById('terug-2').addEventListener('click', function () { toonStap(1); });
  document.getElementById('gegevens-form').addEventListener('submit', function (e) {
    e.preventDefault();
    keuze.naam = document.getElementById('f-naam').value.trim();
    keuze.tel = document.getElementById('f-tel').value.trim();
    keuze.mail = document.getElementById('f-mail').value.trim();
    keuze.opmerking = document.getElementById('f-opmerking').value.trim();
    bouwOverzicht();
    toonStap(3);
  });

  /* ---------- stap 4: overzicht & versturen ---------- */
  function bouwOverzicht() {
    var avond = keuze.slot > AVOND_GRENS;
    var basis = keuze.item.prijs;
    var rijen = [
      ['Behandeling', keuze.item.naam],
      ['Moment', DAGEN[keuze.datum.getDay()] + ' ' + datumLabel(keuze.datum) + ' · ' + tijdLabel(keuze.slot)],
      ['Duur', keuze.item.duur],
      ['Naam', keuze.naam]
    ];
    if (keuze.removeErbij) rijen.splice(1, 0, ['Extra', 'Remove oude set (+€' + REMOVE_BIJ_SET + ')']);
    var html = rijen.map(function (r) {
      return '<div class="overzicht-rij"><span class="ol">' + r[0] + '</span><span class="ow">' + r[1] + '</span></div>';
    }).join('');
    var totaalTekst;
    if (basis === null) {
      totaalTekst = 'prijs op aanvraag' + (avond ? ' + €' + AVOND_TOESLAG + ' avondtoeslag' : '');
    } else {
      var totaal = basis + (keuze.removeErbij ? REMOVE_BIJ_SET : 0) + (avond ? AVOND_TOESLAG : 0);
      totaalTekst = '€' + totaal + ',−';
    }
    html += '<div class="overzicht-rij totaal"><span class="ol">Richtprijs</span><span class="ow">' + totaalTekst + '</span></div>';
    document.getElementById('overzicht').innerHTML = html;
    document.getElementById('avond-melding').style.display = avond ? 'flex' : 'none';
  }

  document.getElementById('terug-3').addEventListener('click', function () { toonStap(2); });

  document.getElementById('verstuur-wa').addEventListener('click', function () {
    var avond = keuze.slot > AVOND_GRENS;
    var regels = [
      'Hi Kaylee! Ik wil graag een afspraak aanvragen via kaylash.nl ✨',
      '',
      'Behandeling: ' + keuze.item.naam + (keuze.removeErbij ? ' + remove oude set' : ''),
      'Moment: ' + DAGEN[keuze.datum.getDay()] + ' ' + datumLabel(keuze.datum) + ' om ' + tijdLabel(keuze.slot) + (avond ? ' (avond, na 16:00)' : ''),
      'Naam: ' + keuze.naam
    ];
    if (keuze.tel) regels.push('Telefoon: ' + keuze.tel);
    if (keuze.mail) regels.push('E-mail: ' + keuze.mail);
    if (keuze.opmerking) regels.push('Opmerking: ' + keuze.opmerking);
    regels.push('', 'Ik heb de huisregels gelezen.');
    var url = 'https://wa.me/' + TELEFOON + '?text=' + encodeURIComponent(regels.join('\n'));
    window.open(url, '_blank', 'noopener');
    document.getElementById('overzicht-schil').style.display = 'none';
    document.getElementById('bevestiging').style.display = 'block';
  });
})();
