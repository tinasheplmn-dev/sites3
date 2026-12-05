/* Mido Barbershop: reserveringssysteem, powered by Mettafel.
   Stappen: dienst, dag, tijd, gegevens, bevestiging. Alles op één pagina.
   Fail-open: zonder dit script is het een gewoon formulier dat naar /api/boeking post
   en terugkomt met ?ok= of ?fout= in de URL. */
(function () {
  'use strict';
  var form = document.querySelector('[data-boekformulier]');
  if (!form) return;

  var DAGEN_KORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var MAANDEN_LANG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

  var stapDienst = form.querySelector('[data-stap="dienst"]');
  var stapDag = form.querySelector('[data-stap="dag"]');
  var stapTijd = form.querySelector('[data-stap="tijd"]');
  var stapGegevens = form.querySelector('[data-stap="gegevens"]');
  var dagenEl = form.querySelector('[data-dagen]');
  var datumInput = form.querySelector('[name="datum"]');
  var slotsEl = form.querySelector('[data-slots]');
  var slotsLeeg = form.querySelector('[data-slots-leeg]');
  var tijdInput = form.querySelector('[name="tijd"]');
  var tijdSelect = form.querySelector('[data-tijd-select]');
  var samen = document.querySelector('[data-samenvatting]');
  var verstuur = form.querySelector('[data-verstuur]');
  var foutbalk = form.querySelector('[data-foutbalk]');
  var bevestiging = document.querySelector('[data-bevestiging]');

  var agenda = null;   /* van /api/agenda */
  var keuze = { dienst: '', dienstNaam: '', duur: 0, datum: '', tijd: '' };

  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var mooieDatum = function (s) { if (!s) return ''; var d = new Date(s + 'T12:00:00'); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN_LANG[d.getMonth()]; };
  var zetStap = function (el, aan) { if (el) el.classList.toggle('uit', !aan); };

  /* ---------- samenvatting ---------- */
  function toonSamenvatting() {
    if (!samen) return;
    var z = function (k, v) { var el = samen.querySelector('[data-s="' + k + '"]'); if (el) el.textContent = v || '–'; };
    z('dienst', keuze.dienstNaam);
    z('duur', keuze.duur ? keuze.duur + ' minuten' : '');
    z('datum', mooieDatum(keuze.datum));
    z('tijd', keuze.tijd ? keuze.tijd + ' uur' : '');
    var klaar = keuze.dienst && keuze.datum && keuze.tijd;
    if (verstuur) verstuur.disabled = !klaar;
  }

  /* ---------- stap 1: dienst ---------- */
  form.querySelectorAll('[name="behandeling"]').forEach(function (r) {
    r.addEventListener('change', function () {
      keuze.dienst = r.value;
      var vlak = r.parentElement;
      keuze.dienstNaam = (vlak.querySelector('.titel') || {}).textContent || r.value;
      keuze.duur = Number(r.getAttribute('data-duur')) || 30;
      keuze.tijd = ''; if (tijdInput) tijdInput.value = '';
      zetStap(stapDag, true);
      if (keuze.datum) laadSlots(); else zetStap(stapTijd, false);
      toonSamenvatting();
    });
  });

  /* ---------- stap 2: dag ---------- */
  function bouwDagen() {
    if (!dagenEl) return;
    dagenEl.innerHTML = '';
    var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
    for (var i = 0; i < 14; i++) {
      var d = new Date(vandaag); d.setDate(d.getDate() + i);
      var s = iso(d);
      var open = agenda ? !!agenda.open[d.getDay()] && agenda.gesloten.indexOf(s) === -1 : d.getDay() !== 0;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'dag' + (open ? '' : ' dicht'); b.setAttribute('data-datum', s);
      b.setAttribute('aria-label', DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN_LANG[d.getMonth()] + (open ? '' : ', gesloten'));
      b.innerHTML = '<span class="wd">' + (i === 0 ? 'vandaag' : i === 1 ? 'morgen' : DAGEN_KORT[d.getDay()]) + '</span><span class="dd">' + d.getDate() + '</span><span class="mm">' + MAANDEN[d.getMonth()] + '</span>';
      if (open) b.addEventListener('click', function () { kiesDag(this.getAttribute('data-datum')); });
      else b.disabled = true;
      dagenEl.appendChild(b);
    }
  }
  function kiesDag(s) {
    keuze.datum = s; keuze.tijd = '';
    if (datumInput) datumInput.value = s;
    if (tijdInput) tijdInput.value = '';
    dagenEl.querySelectorAll('.dag').forEach(function (b) { b.classList.toggle('actief', b.getAttribute('data-datum') === s); });
    laadSlots();
    toonSamenvatting();
  }
  if (datumInput) {
    datumInput.addEventListener('change', function () { if (datumInput.value) kiesDag(datumInput.value); });
    var min = new Date(); datumInput.min = iso(min);
    var max = new Date(); max.setDate(max.getDate() + 42); datumInput.max = iso(max);
  }

  /* ---------- stap 3: tijd ---------- */
  var slotVerzoek = 0;
  function laadSlots() {
    if (!keuze.datum || !keuze.dienst) return;
    zetStap(stapTijd, true);
    slotsEl.innerHTML = '<p class="hint">Vrije tijden ophalen…</p>';
    if (slotsLeeg) slotsLeeg.hidden = true;
    var mijn = ++slotVerzoek;
    fetch('/api/beschikbaar?datum=' + encodeURIComponent(keuze.datum) + '&dienst=' + encodeURIComponent(keuze.dienst), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (mijn !== slotVerzoek) return;
        slotsEl.innerHTML = '';
        if (!j.ok || !j.slots.length) {
          if (slotsLeeg) { slotsLeeg.hidden = false; slotsLeeg.textContent = j.ok ? 'Op ' + mooieDatum(keuze.datum) + ' is er geen tijd meer vrij voor deze behandeling. Kies een andere dag, of app Mido voor een plekje ertussen.' : (j.fout || 'Er ging iets mis. Probeer het opnieuw.'); }
          return;
        }
        j.slots.forEach(function (t) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'slot'; b.textContent = t; b.setAttribute('data-tijd', t);
          b.addEventListener('click', function () { kiesTijd(t); });
          slotsEl.appendChild(b);
        });
      })
      .catch(function () {
        slotsEl.innerHTML = '';
        if (slotsLeeg) { slotsLeeg.hidden = false; slotsLeeg.textContent = 'De agenda is even niet bereikbaar. Probeer het opnieuw, of app Mido je gewenste tijd.'; }
      });
  }
  function kiesTijd(t) {
    keuze.tijd = t;
    if (tijdInput) tijdInput.value = t;
    slotsEl.querySelectorAll('.slot').forEach(function (b) { b.classList.toggle('actief', b.getAttribute('data-tijd') === t); });
    zetStap(stapGegevens, true);
    toonSamenvatting();
    var naam = form.querySelector('[name="naam"]');
    if (naam && window.innerWidth < 1020) stapGegevens.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- stap 4: versturen ---------- */
  function toonFout(t) { if (foutbalk) { foutbalk.hidden = false; foutbalk.textContent = t; foutbalk.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
  function veldFout(naam, tekst) {
    var veld = form.querySelector('[name="' + naam + '"]'); if (!veld) return;
    var wrap = veld.closest('.veld'); if (!wrap) return;
    wrap.classList.toggle('mis', !!tekst);
    var f = wrap.querySelector('.fout');
    if (!f && tekst) { f = document.createElement('span'); f.className = 'fout'; wrap.appendChild(f); }
    if (f) { f.textContent = tekst || ''; if (!tekst) f.remove(); }
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (foutbalk) foutbalk.hidden = true;
    var naam = (form.querySelector('[name="naam"]').value || '').trim();
    var tel = (form.querySelector('[name="telefoon"]').value || '').trim();
    var ok = true;
    if (naam.length < 2) { veldFout('naam', 'Vul je naam in, dan weet Mido wie er komt.'); ok = false; } else veldFout('naam', '');
    if (!/^[+\d][\d\s\-()]{7,}$/.test(tel)) { veldFout('telefoon', 'Vul een telefoonnummer in waarop we je kunnen bereiken.'); ok = false; } else veldFout('telefoon', '');
    if (!keuze.dienst) { toonFout('Kies eerst een behandeling.'); return; }
    if (!keuze.datum || !keuze.tijd) { toonFout('Kies een dag en een tijd.'); return; }
    if (!ok) return;
    var data = {
      naam: naam, telefoon: tel,
      email: (form.querySelector('[name="email"]') || {}).value || '',
      behandeling: keuze.dienst, datum: keuze.datum, tijd: keuze.tijd,
      opmerking: (form.querySelector('[name="opmerking"]') || {}).value || '',
    };
    verstuur.disabled = true; verstuur.textContent = 'Even geduld…';
    fetch('/api/boeking', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        verstuur.disabled = false; verstuur.textContent = 'Bevestig je afspraak';
        if (!j.ok) { toonFout(j.fout || 'Dat lukte niet. Probeer het opnieuw.'); if (/tijdstip/i.test(j.fout || '')) laadSlots(); return; }
        toonBevestiging(j.id, data);
      })
      .catch(function () { verstuur.disabled = false; verstuur.textContent = 'Bevestig je afspraak'; toonFout('De verbinding viel weg. Probeer het opnieuw, of app Mido je gewenste tijd.'); });
  });

  /* ---------- bevestiging ---------- */
  function icsBestand(data) {
    var start = new Date(data.datum + 'T' + data.tijd + ':00');
    var eind = new Date(start.getTime() + (keuze.duur || 30) * 60000);
    var f = function (d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00'; };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mido Barbershop//Afspraak//NL', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@midobarbershop', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(start), 'DTEND:' + f(eind), 'SUMMARY:Mido Barbershop: ' + keuze.dienstNaam, 'LOCATION:Orthenstraat 37\\, 5211 SV \'s-Hertogenbosch', 'DESCRIPTION:Verzetten of afzeggen? App 06 14 55 39 65.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }
  function toonBevestiging(id, data) {
    if (!bevestiging) return;
    form.hidden = true;
    if (samen) samen.hidden = true;
    var z = function (k, v) { var el = bevestiging.querySelector('[data-b="' + k + '"]'); if (el) el.textContent = v; };
    z('nummer', 'Afspraak ' + id);
    z('naam', data.naam);
    z('dienst', keuze.dienstNaam + ' (' + keuze.duur + ' min)');
    z('datum', mooieDatum(data.datum));
    z('tijd', data.tijd + ' uur');
    var ics = bevestiging.querySelector('[data-ics]'); if (ics) { ics.href = icsBestand(data); ics.download = 'mido-afspraak.ics'; }
    var wa = bevestiging.querySelector('[data-wa-verzet]');
    if (wa) wa.href = 'https://wa.me/31614553965?text=' + encodeURIComponent('Hoi Mido, ik heb afspraak ' + id + ' op ' + mooieDatum(data.datum) + ' om ' + data.tijd + ' uur (' + keuze.dienstNaam + ').');
    bevestiging.hidden = false;
    bevestiging.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- start ---------- */
  var q = new URLSearchParams(location.search);
  if (q.get('ok') && bevestiging) {
    /* terug na een post zonder JavaScript: alleen het nummer is bekend */
    form.hidden = true; if (samen) samen.hidden = true;
    var z2 = function (k, v) { var el = bevestiging.querySelector('[data-b="' + k + '"]'); if (el) el.textContent = v; };
    z2('nummer', 'Afspraak ' + q.get('ok'));
    bevestiging.querySelectorAll('dl').forEach(function (dl) { dl.hidden = true; });
    bevestiging.hidden = false;
  } else if (q.get('fout')) {
    toonFout(q.get('fout'));
  }
  if (q.get('dienst')) { var r0 = form.querySelector('[name="behandeling"][value="' + q.get('dienst') + '"]'); if (r0) { r0.checked = true; r0.dispatchEvent(new Event('change')); } }

  zetStap(stapDag, !!keuze.dienst); zetStap(stapTijd, false); zetStap(stapGegevens, false);
  if (tijdSelect) tijdSelect.hidden = true;   /* met JavaScript kiezen we uit echte vrije slots */
  toonSamenvatting();
  bouwDagen();
  fetch('/api/agenda', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { if (j.ok) { agenda = j; bouwDagen(); if (keuze.datum) kiesDag(keuze.datum); } }).catch(function () {});
})();
