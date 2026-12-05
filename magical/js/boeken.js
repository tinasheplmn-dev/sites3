/* Magical Hairdesigner · boekingsflow
   Dienst → moment → gegevens → overzicht → bevestigen via WhatsApp.
   De afspraak is pas definitief na bevestiging van Emmanuel; deze flow
   levert de aanvraag kant-en-klaar bij hem af. */
(function () {
  'use strict';

  var flow = document.getElementById('boekflow');
  if (!flow) return;
  flow.hidden = false;

  var WHATSAPP = '31685722098';
  var EMAIL = 'magicalhairdesigner@gmail.com';

  /* openingstijden per weekdag (0 = zondag) */
  var UREN = { 0: null, 1: [12, 18], 2: [10, 18], 3: [10, 18], 4: [12, 18], 5: [10, 18], 6: [10, 18] };

  var DIENSTEN = [
    { id: 'knip', naam: 'Knippen / contouren', prijs: 27.5, duur: 30 },
    { id: 'knip-was', naam: 'Knippen / contouren / wassen', prijs: 28.5, duur: 40 },
    { id: 'knip-dames', naam: 'Knippen / contouren dames', prijs: 27.5, duur: 35 },
    { id: 'knip-kind', naam: 'Knippen kinderen t/m 17', prijs: 25, duur: 30 },
    { id: 'knip-baard', naam: 'Knippen / baard', prijs: 32, duur: 45 },
    { id: 'knip-baard-was', naam: 'Knippen / baard trim / wassen', prijs: 34, duur: 55 },
    { id: 'contouren', naam: 'Fresh contouren / baard', prijs: 15, duur: 20 },
    { id: 'facemask', naam: 'Face mask', prijs: 17.5, duur: 15 },
    { id: 'hottowel', naam: 'Knippen / hot towel', prijs: 35, duur: 50 },
    { id: 'compleet', naam: 'Knippen / baard / face mask', prijs: 40, duur: 60 },
    { id: 'verven', naam: 'Verven', prijs: 20, duur: 30 }
  ];

  var MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var DAGEN_KORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var DAGEN_LANG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

  var keuze = { dienst: null, datum: null, tijd: null, naam: '', tel: '', opmerking: '' };

  /* ------------------------------------------------------------------
     BESCHIKBAARHEID: het koppelpunt.
     Nu: demo-bezetting (deterministisch per dag, zodat de agenda
     realistisch oogt). Later koppel je hier het echte systeem van
     Emmanuel aan: laat deze functie een lijst bezette "HH:MM"-tijden
     teruggeven (bijv. uit een agenda-API of Google Calendar).
     ------------------------------------------------------------------ */
  function beschikbaarheid(datum) {
    var seed = datum.getFullYear() * 10000 + (datum.getMonth() + 1) * 100 + datum.getDate();
    function rnd() { // mulberry32
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var bezet = [];
    var u = UREN[datum.getDay()];
    if (!u) return bezet;
    for (var m = u[0] * 60; m < u[1] * 60; m += 30) {
      if (rnd() < 0.34) bezet.push(minNaarTijd(m));
    }
    return bezet;
  }

  function minNaarTijd(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
  }
  function euro(n) {
    return '€ ' + (n % 1 ? n.toFixed(2).replace('.', ',') : String(n));
  }

  /* ---------- stappen & stepper ---------- */
  var stappen = flow.querySelectorAll('.boekstap');
  var huidig = 1;
  function naarStap(n) {
    huidig = n;
    stappen.forEach(function (s) { s.classList.toggle('actief', Number(s.dataset.stap) === n); });
    flow.querySelectorAll('.punt').forEach(function (p) {
      var i = Number(p.dataset.punt);
      p.classList.toggle('actief', i === n);
      p.classList.toggle('gedaan', i < n);
    });
    flow.querySelectorAll('.draad').forEach(function (d) {
      d.classList.toggle('vol', Number(d.dataset.draad) < n);
    });
    if (n === 4) vulOverzicht();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  flow.querySelectorAll('[data-terug]').forEach(function (b) {
    b.addEventListener('click', function () { naarStap(huidig - 1); });
  });

  function zetKnop(stap, aan) {
    var k = flow.querySelector('.boekstap[data-stap="' + stap + '"] [data-volgende]');
    k.disabled = !aan;
    k.style.opacity = aan ? '' : '.5';
  }

  /* ---------- stap 1: diensten ---------- */
  var dienstGrid = flow.querySelector('.dienst-grid');
  DIENSTEN.forEach(function (d) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dienst-kaart';
    b.setAttribute('role', 'option');
    b.innerHTML = '<span><span class="d-naam">' + d.naam + '</span><span class="d-duur">±' + d.duur + ' min</span></span>' +
      '<span class="d-prijs">' + euro(d.prijs) + '</span>';
    b.addEventListener('click', function () {
      keuze.dienst = d;
      dienstGrid.querySelectorAll('.dienst-kaart').forEach(function (k) { k.classList.remove('gekozen'); });
      b.classList.add('gekozen');
      zetKnop(1, true);
      // andere duur = ander slotaanbod → tijden opnieuw opbouwen
      if (keuze.datum) bouwTijden();
    });
    dienstGrid.appendChild(b);
  });
  flow.querySelector('.boekstap[data-stap="1"] [data-volgende]').addEventListener('click', function () {
    if (keuze.dienst) naarStap(2);
  });

  /* ---------- stap 2: dagen & tijden ---------- */
  var dagenStrip = flow.querySelector('.dagen-strip');
  var tijdenGrid = flow.querySelector('.tijden-grid');
  var vandaag = new Date();
  vandaag.setHours(0, 0, 0, 0);

  for (var i = 0; i < 14; i++) {
    var d = new Date(vandaag);
    d.setDate(d.getDate() + i);
    var open = !!UREN[d.getDay()];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dag-chip';
    b.disabled = !open;
    b.setAttribute('role', 'option');
    b.innerHTML = '<span class="d-week">' + (i === 0 ? 'vandaag' : DAGEN_KORT[d.getDay()]) + '</span>' +
      '<span class="d-num">' + d.getDate() + '</span>' +
      '<span class="d-mnd">' + MAANDEN[d.getMonth()] + '</span>';
    (function (datum, knop) {
      knop.addEventListener('click', function () {
        keuze.datum = datum;
        keuze.tijd = null;
        zetKnop(2, false);
        dagenStrip.querySelectorAll('.dag-chip').forEach(function (k) { k.classList.remove('gekozen'); });
        knop.classList.add('gekozen');
        bouwTijden();
      });
    })(d, b);
    dagenStrip.appendChild(b);
  }

  function bouwTijden() {
    tijdenGrid.innerHTML = '';
    var u = UREN[keuze.datum.getDay()];
    if (!u) return;
    var duur = keuze.dienst ? keuze.dienst.duur : 30;
    var bezet = beschikbaarheid(keuze.datum);
    var nu = new Date();
    var isVandaag = keuze.datum.toDateString() === nu.toDateString();
    var teller = 0;

    for (var m = u[0] * 60; m + duur <= u[1] * 60; m += 30) {
      var tijd = minNaarTijd(m);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tijd-chip';
      b.textContent = tijd;
      b.setAttribute('role', 'option');
      var voorbij = isVandaag && m < (nu.getHours() * 60 + nu.getMinutes() + 60); // 1 uur aanlooptijd
      if (bezet.indexOf(tijd) !== -1 || voorbij) {
        b.disabled = true;
      } else {
        teller++;
        (function (t, knop) {
          knop.addEventListener('click', function () {
            keuze.tijd = t;
            tijdenGrid.querySelectorAll('.tijd-chip').forEach(function (k) { k.classList.remove('gekozen'); });
            knop.classList.add('gekozen');
            zetKnop(2, true);
          });
        })(tijd, b);
      }
      tijdenGrid.appendChild(b);
    }
    if (!teller) {
      var p = document.createElement('p');
      p.className = 'tijden-leeg';
      p.textContent = 'Deze dag zit vol. Kies een andere dag, of app Emmanuel voor een gaatje.';
      tijdenGrid.appendChild(p);
    }
  }
  zetKnop(2, false);
  flow.querySelector('.boekstap[data-stap="2"] [data-volgende]').addEventListener('click', function () {
    if (keuze.datum && keuze.tijd) naarStap(3);
  });

  /* ---------- stap 3: gegevens ---------- */
  var inNaam = document.getElementById('in-naam');
  var inTel = document.getElementById('in-tel');
  var inOpm = document.getElementById('in-opmerking');

  function veldFout(naam, fout) {
    flow.querySelector('[data-veld="' + naam + '"]').classList.toggle('fout', fout);
  }
  flow.querySelector('.boekstap[data-stap="3"] [data-volgende]').addEventListener('click', function () {
    var naamOk = inNaam.value.trim().length >= 2;
    var telOk = (inTel.value.replace(/\D/g, '').length) >= 10;
    veldFout('naam', !naamOk);
    veldFout('tel', !telOk);
    if (!naamOk || !telOk) return;
    keuze.naam = inNaam.value.trim();
    keuze.tel = inTel.value.trim();
    keuze.opmerking = inOpm.value.trim();
    naarStap(4);
  });

  /* ---------- stap 4: overzicht + WhatsApp ---------- */
  function momentTekst() {
    var d = keuze.datum;
    return DAGEN_LANG[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()] + ' om ' + keuze.tijd;
  }
  function vulOverzicht() {
    var z = function (k, v) { flow.querySelector('[data-o="' + k + '"]').textContent = v; };
    z('dienst', keuze.dienst.naam + ' (±' + keuze.dienst.duur + ' min)');
    z('moment', momentTekst());
    z('naam', keuze.naam);
    z('tel', keuze.tel);
    var oRij = flow.querySelector('[data-o-rij="opmerking"]');
    oRij.hidden = !keuze.opmerking;
    if (keuze.opmerking) z('opmerking', keuze.opmerking);
    z('prijs', euro(keuze.dienst.prijs));

    var bericht = 'Hoi Emmanuel! Ik wil graag een afspraak maken:\n' +
      '• Behandeling: ' + keuze.dienst.naam + ' (' + euro(keuze.dienst.prijs).replace(' ', ' ') + ' · ±' + keuze.dienst.duur + ' min)\n' +
      '• Wanneer: ' + momentTekst() + '\n' +
      '• Naam: ' + keuze.naam + '\n' +
      '• Telefoon: ' + keuze.tel +
      (keuze.opmerking ? '\n• Opmerking: ' + keuze.opmerking : '') +
      '\n\nKlopt dit voor jou? Dan zie ik je dan!';

    flow.querySelector('[data-whatsapp]').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(bericht);
    flow.querySelector('[data-mailto]').href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent('Afspraak ' + momentTekst() + ' · ' + keuze.naam) +
      '&body=' + encodeURIComponent(bericht);

    vulAgenda();
  }

  /* ---------- agenda-bestand (.ics), onder voorbehoud van bevestiging ---------- */
  function ics2(n) { return (n < 10 ? '0' : '') + n; }
  function icsStamp(d) {
    return d.getFullYear() + ics2(d.getMonth() + 1) + ics2(d.getDate()) +
      'T' + ics2(d.getHours()) + ics2(d.getMinutes()) + '00';
  }
  function vulAgenda() {
    var knop = flow.querySelector('[data-agenda]');
    if (!knop || !keuze.dienst || !keuze.datum || !keuze.tijd) return;
    var start = new Date(keuze.datum);
    var delen = keuze.tijd.split(':');
    start.setHours(Number(delen[0]), Number(delen[1]), 0, 0);
    var eind = new Date(start.getTime() + keuze.dienst.duur * 60000);
    var regels = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Magical Hairdesigner//Boeking//NL',
      'BEGIN:VEVENT',
      'UID:' + icsStamp(start) + '-' + Math.random().toString(36).slice(2) + '@magicalhairdesigner',
      'DTSTAMP:' + icsStamp(new Date()),
      'DTSTART;TZID=Europe/Amsterdam:' + icsStamp(start),
      'DTEND;TZID=Europe/Amsterdam:' + icsStamp(eind),
      'SUMMARY:Magical Hairdesigner · ' + keuze.dienst.naam,
      'DESCRIPTION:Onder voorbehoud: de afspraak is definitief zodra Emmanuel hem via WhatsApp bevestigt.',
      'LOCATION:Hinthamereinde 18\\, 5211 PN \'s-Hertogenbosch',
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    knop.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(regels.join('\r\n'));
  }

  /* ---------- live samenvatting boven de stappen ---------- */
  var samenvatting = document.querySelector('[data-samenvatting]');
  function esc(t) {
    var d = document.createElement('span');
    d.textContent = t;
    return d.innerHTML;
  }
  function bijwerkSamenvatting() {
    if (!samenvatting) return;
    if (!keuze.dienst && !keuze.datum) {
      samenvatting.innerHTML = '<span class="s-leeg">Je keuze verschijnt hier terwijl je boekt</span>';
      return;
    }
    var delen = [];
    if (keuze.dienst) delen.push('<span class="s-item"><strong>' + esc(keuze.dienst.naam) + '</strong></span>');
    if (keuze.datum) {
      var m = DAGEN_LANG[keuze.datum.getDay()] + ' ' + keuze.datum.getDate() + ' ' + MAANDEN[keuze.datum.getMonth()];
      if (keuze.tijd) m += ' om ' + keuze.tijd;
      delen.push('<span class="s-item">' + esc(m) + '</span>');
    }
    if (keuze.naam) delen.push('<span class="s-item">' + esc(keuze.naam) + '</span>');
    var html = delen.join('<span class="s-scheiding"></span>');
    if (keuze.dienst) html += '<span class="s-prijs">' + euro(keuze.dienst.prijs) + '</span>';
    samenvatting.innerHTML = html;
  }
  flow.addEventListener('click', function () { setTimeout(bijwerkSamenvatting, 0); });
  bijwerkSamenvatting();

  /* ---------- voorselectie vanuit de menukaart (?dienst=...) ---------- */
  (function voorselectie() {
    var gevraagd = null;
    try { gevraagd = new URLSearchParams(location.search).get('dienst'); } catch (e) { return; }
    if (!gevraagd) return;
    var kaarten = dienstGrid.querySelectorAll('.dienst-kaart');
    DIENSTEN.forEach(function (d, i) {
      if (d.id === gevraagd && kaarten[i]) {
        kaarten[i].click();
        naarStap(2);
      }
    });
    bijwerkSamenvatting();
  })();
})();
