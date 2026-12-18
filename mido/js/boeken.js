/* Reserveringssysteem, powered by Mettafel.
   Leest de agenda uit js/agenda.js (window.BOEKING). Twee standen:
   - met server (server.js): beschikbaarheid en opslag via api/..., de eigenaar ziet alles in /beheer;
   - zonder server (statische host of demo): dezelfde tijden worden in de browser uitgerekend,
     de afspraak wordt op dit toestel bewaard en met één tik via WhatsApp naar de zaak gestuurd.
   Fail-open: zonder dit script is het een gewoon formulier dat naar api/boeking post. */
(function () {
  'use strict';
  var C = window.BOEKING;
  if (!C) return;

  var DAGEN_KORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var MAANDEN_LANG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var OPSLAG = 'mettafel-' + C.sleutel;
  var AANTAL_DAGEN = 14;

  var dagVan = function (s) { return new Date(s + 'T12:00:00'); };
  var mooieDatum = function (s) { if (!s) return ''; var d = dagVan(s); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN_LANG[d.getMonth()]; };
  var relatief = function (s) {
    var nu = new Date(), m = new Date(); m.setDate(m.getDate() + 1);
    if (s === C.iso(nu)) return 'vandaag'; if (s === C.iso(m)) return 'morgen'; return DAGEN[dagVan(s).getDay()];
  };
  var euro = function (n) { return '€ ' + String(n).replace('.', ','); };
  var lees = function () { try { return JSON.parse(localStorage.getItem(OPSLAG) || '{}'); } catch (e) { return {}; } };
  var bewaar = function (o) { try { localStorage.setItem(OPSLAG, JSON.stringify(o)); } catch (e) {} };

  /* ---------- server of statisch ---------- */
  var metServer = false;
  function haal(pad, opties) {
    return new Promise(function (ok, fout) {
      var klok = setTimeout(function () { fout(new Error('tijd')); }, 3500);
      fetch('api/' + pad, Object.assign({ cache: 'no-store', headers: { Accept: 'application/json' } }, opties || {}))
        .then(function (r) { return r.json().then(function (j) { clearTimeout(klok); ok({ status: r.status, json: j }); }); })
        .catch(function (e) { clearTimeout(klok); fout(e); });
    });
  }
  var klaar = haal('agenda').then(function (r) { metServer = !!(r.json && r.json.ok); }).catch(function () { metServer = false; });

  function lokaalBezet(datum) {
    return (lees().afspraken || []).filter(function (a) { return a.datum === datum; })
      .map(function (a) { var s = C.naarMin(a.tijd); return [s, s + ((C.diensten[a.behandeling] || {}).duur || 30)]; });
  }
  /* vrije tijden op één dag */
  function slots(datum, dienst) {
    var duur = (C.diensten[dienst] || {}).duur || 30;
    return klaar.then(function () {
      if (!metServer) return C.vrijeSlots(datum, duur, lokaalBezet(datum));
      return haal('beschikbaar?datum=' + encodeURIComponent(datum) + '&dienst=' + encodeURIComponent(dienst))
        .then(function (r) { return r.json.ok ? r.json.slots : []; })
        .catch(function () { return C.vrijeSlots(datum, duur, lokaalBezet(datum)); });
    });
  }
  /* aantal vrije tijden per dag, voor de komende twee weken */
  function dagen(dienst) {
    var duur = (C.diensten[dienst] || {}).duur || 30;
    var lokaal = function () {
      var uit = {}, d = new Date();
      for (var i = 0; i < AANTAL_DAGEN; i++) { var s = C.iso(d); uit[s] = C.vrijeSlots(s, duur, lokaalBezet(s)).length; d.setDate(d.getDate() + 1); }
      return uit;
    };
    return klaar.then(function () {
      if (!metServer) return lokaal();
      return haal('dagen?dienst=' + encodeURIComponent(dienst)).then(function (r) { return r.json.ok ? r.json.dagen : lokaal(); }).catch(lokaal);
    });
  }
  window.Mettafel = { klaar: klaar, slots: slots, dagen: dagen, mooieDatum: mooieDatum };

  /* ---------- snelboeken: eerstvolgende vrije tijden (homepage) ---------- */
  document.querySelectorAll('[data-snelboek]').forEach(function (blok) {
    var uit = blok.querySelector('[data-snel-slots]');
    var dagLabel = blok.querySelector('[data-snel-dag]');
    var knoppen = blok.querySelectorAll('[data-snel-dienst]');
    var meer = blok.querySelector('[data-snel-meer]');
    var max = Number(blok.getAttribute('data-snelboek')) || 6;
    function toon(dienst) {
      knoppen.forEach(function (k) { var a = k.getAttribute('data-snel-dienst') === dienst; k.classList.toggle('actief', a); k.setAttribute('aria-pressed', String(a)); });
      if (meer) meer.href = 'afspraak.html?dienst=' + encodeURIComponent(dienst);
      dagen(dienst).then(function (per) {
        var eerste = Object.keys(per).sort().filter(function (s) { return per[s] > 0; })[0];
        if (!eerste) { if (dagLabel) dagLabel.textContent = 'De komende twee weken zit het vol'; uit.innerHTML = ''; return; }
        return slots(eerste, dienst).then(function (lijst) {
          if (dagLabel) dagLabel.textContent = relatief(eerste).charAt(0).toUpperCase() + relatief(eerste).slice(1) + ' ' + dagVan(eerste).getDate() + ' ' + MAANDEN_LANG[dagVan(eerste).getMonth()];
          uit.innerHTML = '';
          lijst.slice(0, max).forEach(function (t) {
            var a = document.createElement('a');
            a.className = 'snel-slot'; a.textContent = t;
            a.href = 'afspraak.html?dienst=' + encodeURIComponent(dienst) + '&datum=' + eerste + '&tijd=' + encodeURIComponent(t);
            a.setAttribute('aria-label', 'Boek ' + (C.diensten[dienst] || {}).naam + ' op ' + mooieDatum(eerste) + ' om ' + t + ' uur');
            uit.appendChild(a);
          });
          blok.classList.add('geladen');
        });
      });
    }
    knoppen.forEach(function (k) { k.addEventListener('click', function () { toon(k.getAttribute('data-snel-dienst')); }); });
    toon(blok.getAttribute('data-dienst') || Object.keys(C.diensten)[0]);
  });

  /* ---------- de boekpagina ---------- */
  var form = document.querySelector('[data-boekformulier]');
  if (!form) return;

  var stap = function (n) { return form.querySelector('[data-stap="' + n + '"]'); };
  var dagenEl = form.querySelector('[data-dagen]');
  var datumInput = form.querySelector('[name="datum"]');
  var slotsEl = form.querySelector('[data-slots]');
  var slotsLeeg = form.querySelector('[data-slots-leeg]');
  var tijdSelect = form.querySelector('[data-tijd-select]');
  var samen = document.querySelector('[data-samenvatting]');
  var verstuur = form.querySelector('[data-verstuur]');
  var verstuurTekst = verstuur ? verstuur.textContent : '';
  var foutbalk = form.querySelector('[data-foutbalk]');
  var bevestiging = document.querySelector('[data-bevestiging]');
  var keuze = { dienst: '', naam: '', duur: 0, prijs: '', datum: '', tijd: '' };
  var wens = {};   /* vooraf gekozen via de link: datum en tijd */

  /* met JavaScript kiezen we uit echte vrije tijden; de keuzelijst is er voor zonder script */
  if (tijdSelect) { tijdSelect.hidden = true; var sel = tijdSelect.querySelector('select'); if (sel) sel.disabled = true; }
  var tijdInput = document.createElement('input'); tijdInput.type = 'hidden'; tijdInput.name = 'tijd'; form.appendChild(tijdInput);

  var zetStap = function (n, aan) { var el = stap(n); if (el) el.classList.toggle('uit', !aan); };

  function toonSamenvatting() {
    if (samen) {
      var z = function (k, v) { var el = samen.querySelector('[data-s="' + k + '"]'); if (el) el.textContent = v || '–'; };
      z('dienst', keuze.naam); z('duur', keuze.duur ? 'circa ' + keuze.duur + ' minuten' : '');
      z('prijs', keuze.prijs ? euro(keuze.prijs) : ''); z('datum', mooieDatum(keuze.datum)); z('tijd', keuze.tijd ? keuze.tijd + ' uur' : '');
      samen.classList.toggle('compleet', !!(keuze.dienst && keuze.datum && keuze.tijd));
    }
    if (verstuur) verstuur.disabled = !(keuze.dienst && keuze.datum && keuze.tijd);
  }

  /* ---------- stap 1: behandeling ---------- */
  var cats = form.querySelectorAll('[data-cat-knop]');
  function toonCat(cat) {
    cats.forEach(function (k) { var a = k.getAttribute('data-cat-knop') === cat; k.classList.toggle('actief', a); k.setAttribute('aria-pressed', String(a)); });
    form.querySelectorAll('.keuze[data-cat]').forEach(function (l) { l.hidden = l.getAttribute('data-cat') !== cat; });
  }
  cats.forEach(function (k) { k.addEventListener('click', function () { toonCat(k.getAttribute('data-cat-knop')); }); });

  function kiesDienst(r) {
    keuze.dienst = r.value;
    keuze.naam = (r.parentElement.querySelector('.titel') || {}).textContent || r.value;
    keuze.duur = Number(r.getAttribute('data-duur')) || (C.diensten[r.value] || {}).duur || 30;
    keuze.prijs = r.getAttribute('data-prijs') || '';
    keuze.tijd = ''; tijdInput.value = '';
    zetStap('dag', true); zetStap('gegevens', false);
    toonSamenvatting();
    tekenDagen().then(function (per) {
      var vrij = Object.keys(per).sort().filter(function (s) { return per[s] > 0; });
      var doel = wens.datum && per[wens.datum] > 0 ? wens.datum : (keuze.datum && per[keuze.datum] > 0 ? keuze.datum : vrij[0]);
      wens.datum = '';
      if (doel) kiesDag(doel); else { zetStap('tijd', true); slotsEl.innerHTML = ''; meldLeeg('De komende twee weken is er geen tijd meer vrij voor deze behandeling. Kies hieronder een latere datum, of app ' + C.kort + '.'); }
    });
  }
  form.querySelectorAll('[name="behandeling"]').forEach(function (r) { r.addEventListener('change', function () { kiesDienst(r); }); });

  /* ---------- stap 2: dag ---------- */
  function tekenDagen() {
    return dagen(keuze.dienst).then(function (per) {
      dagenEl.innerHTML = '';
      Object.keys(per).sort().forEach(function (s, i) {
        var d = dagVan(s), dicht = !C.open[d.getDay()] || C.gesloten.indexOf(s) > -1, vol = !dicht && per[s] === 0;
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'dag' + (dicht ? ' dicht' : vol ? ' vol' : ''); b.setAttribute('data-datum', s);
        b.disabled = dicht || vol;
        b.setAttribute('aria-label', mooieDatum(s) + (dicht ? ', gesloten' : vol ? ', geen tijd meer vrij' : ', ' + per[s] + ' tijden vrij'));
        b.innerHTML = '<span class="wd">' + (i === 0 ? 'vandaag' : i === 1 ? 'morgen' : DAGEN_KORT[d.getDay()]) + '</span><span class="dd">' + d.getDate() + '</span><span class="mm">' + (dicht ? 'dicht' : vol ? 'vol' : MAANDEN[d.getMonth()]) + '</span>';
        if (!b.disabled) b.addEventListener('click', function () { kiesDag(s); });
        dagenEl.appendChild(b);
      });
      return per;
    });
  }
  function kiesDag(s) {
    keuze.datum = s; keuze.tijd = ''; tijdInput.value = '';
    if (datumInput) datumInput.value = s;
    dagenEl.querySelectorAll('.dag').forEach(function (b) { b.classList.toggle('actief', b.getAttribute('data-datum') === s); });
    var actief = dagenEl.querySelector('.dag.actief');
    if (actief) { var links = actief.getBoundingClientRect().left - dagenEl.getBoundingClientRect().left; if (links < 0 || links + actief.offsetWidth > dagenEl.clientWidth) dagenEl.scrollLeft += links - 8; }
    zetStap('gegevens', false);
    laadSlots(); toonSamenvatting();
  }
  if (datumInput) {
    var min = new Date(); datumInput.min = C.iso(min);
    var max = new Date(); max.setDate(max.getDate() + C.vooruit); datumInput.max = C.iso(max);
    datumInput.addEventListener('change', function () { if (datumInput.value && keuze.dienst) kiesDag(datumInput.value); });
  }

  /* ---------- stap 3: tijd ---------- */
  function meldLeeg(t) { if (slotsLeeg) { slotsLeeg.hidden = false; slotsLeeg.textContent = t; } }
  var verzoek = 0;
  function laadSlots() {
    if (!keuze.datum || !keuze.dienst) return;
    zetStap('tijd', true);
    if (slotsLeeg) slotsLeeg.hidden = true;
    var mijn = ++verzoek;
    slots(keuze.datum, keuze.dienst).then(function (lijst) {
      if (mijn !== verzoek) return;
      slotsEl.innerHTML = '';
      if (!lijst.length) { meldLeeg('Op ' + mooieDatum(keuze.datum) + ' is er geen tijd vrij voor deze behandeling. Kies een andere dag.'); return; }
      var delen = [['Ochtend', 0, 720], ['Middag', 720, 1020], ['Avond', 1020, 1440]];
      delen.forEach(function (deel) {
        var hier = lijst.filter(function (t) { var m = C.naarMin(t); return m >= deel[1] && m < deel[2]; });
        if (!hier.length) return;
        var groep = document.createElement('div'); groep.className = 'slotgroep';
        var kop = document.createElement('span'); kop.className = 'slotkop'; kop.textContent = deel[0]; groep.appendChild(kop);
        var rij = document.createElement('div'); rij.className = 'slots';
        hier.forEach(function (t) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'slot'; b.textContent = t; b.setAttribute('data-tijd', t);
          b.addEventListener('click', function () { kiesTijd(t, true); });
          rij.appendChild(b);
        });
        groep.appendChild(rij); slotsEl.appendChild(groep);
      });
      if (wens.tijd && lijst.indexOf(wens.tijd) > -1) kiesTijd(wens.tijd, false);
      wens.tijd = '';
    });
  }
  function kiesTijd(t, scroll) {
    keuze.tijd = t; tijdInput.value = t;
    slotsEl.querySelectorAll('.slot').forEach(function (b) { b.classList.toggle('actief', b.getAttribute('data-tijd') === t); });
    zetStap('gegevens', true); toonSamenvatting();
    if (scroll && window.innerWidth < 1020) stap('gegevens').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- stap 4: gegevens en versturen ---------- */
  var veld = function (n) { return form.querySelector('[name="' + n + '"]'); };
  var onthoud = form.querySelector('[data-onthoud]');
  var bekend = lees().klant;
  if (bekend) { if (veld('naam')) veld('naam').value = bekend.naam || ''; if (veld('telefoon')) veld('telefoon').value = bekend.telefoon || ''; if (veld('email')) veld('email').value = bekend.email || ''; }

  function toonFout(t) { if (foutbalk) { foutbalk.hidden = false; foutbalk.textContent = t; foutbalk.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
  function veldFout(naam, tekst) {
    var v = veld(naam); if (!v) return; var wrap = v.closest('.veld'); if (!wrap) return;
    wrap.classList.toggle('mis', !!tekst);
    var f = wrap.querySelector('.fout');
    if (tekst) { if (!f) { f = document.createElement('span'); f.className = 'fout'; wrap.appendChild(f); } f.textContent = tekst; } else if (f) f.remove();
  }
  var bezig = function (aan) { if (verstuur) { verstuur.disabled = aan; verstuur.textContent = aan ? 'Even geduld…' : verstuurTekst; } };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (foutbalk) foutbalk.hidden = true;
    var naam = (veld('naam').value || '').trim(), tel = (veld('telefoon').value || '').trim(), ok = true;
    if (naam.length < 2) { veldFout('naam', 'Vul je naam in, dan weten we wie er komt.'); ok = false; } else veldFout('naam', '');
    if (!/^[+\d][\d\s\-()]{7,}$/.test(tel)) { veldFout('telefoon', 'Vul een telefoonnummer in waarop we je kunnen bereiken.'); ok = false; } else veldFout('telefoon', '');
    if (!keuze.dienst) return toonFout('Kies eerst een behandeling.');
    if (!keuze.datum || !keuze.tijd) return toonFout('Kies een dag en een tijd.');
    if (!ok) return;
    var data = { naam: naam, telefoon: tel, email: veld('email') ? veld('email').value.trim() : '', behandeling: keuze.dienst, datum: keuze.datum, tijd: keuze.tijd, opmerking: veld('opmerking') ? veld('opmerking').value.trim() : '' };
    var op = lees();
    if (!onthoud || onthoud.checked) op.klant = { naam: naam, telefoon: tel, email: data.email }; else delete op.klant;
    bewaar(op);
    bezig(true);
    var lokaal = function () {
      var vrij = C.vrijeSlots(data.datum, keuze.duur, lokaalBezet(data.datum));
      if (vrij.indexOf(data.tijd) === -1) { bezig(false); toonFout('Dit tijdstip is net vergeven. Kies een andere tijd.'); laadSlots(); return; }
      var o = lees(); o.afspraken = o.afspraken || [];
      var id = 'A-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
      o.afspraken.push({ id: id, behandeling: data.behandeling, datum: data.datum, tijd: data.tijd, naam: data.naam });
      bewaar(o); bezig(false); toonBevestiging(id, data, false);
    };
    klaar.then(function () {
      if (!metServer) return lokaal();
      haal('boeking', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) {
          bezig(false);
          if (!r.json.ok) { toonFout(r.json.fout || 'Dat lukte niet. Probeer het opnieuw.'); if (/tijdstip/i.test(r.json.fout || '')) { tekenDagen(); laadSlots(); } return; }
          toonBevestiging(r.json.id, data, true);
        })
        .catch(lokaal);
    });
  });

  /* ---------- bevestiging ---------- */
  function ics(data) {
    var start = new Date(data.datum + 'T' + data.tijd + ':00'), eind = new Date(start.getTime() + (keuze.duur || 30) * 60000);
    var f = function (d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00'; };
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ServeMore.nl//Afspraak//NL', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@' + C.sleutel, 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(start), 'DTEND:' + f(eind), 'SUMMARY:' + C.zaak + ': ' + keuze.naam, 'LOCATION:' + C.adres.replace(/,/g, '\\,'), 'DESCRIPTION:Verzetten of afzeggen? App ' + C.telefoon + '.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'));
  }
  function toonBevestiging(id, data, viaServer) {
    if (!bevestiging) return;
    form.hidden = true; if (samen) samen.hidden = true;
    var z = function (k, v) { bevestiging.querySelectorAll('[data-b="' + k + '"]').forEach(function (el) { el.textContent = v; }); };
    z('nummer', id); z('naam', data.naam); z('dienst', keuze.naam + ' (circa ' + keuze.duur + ' min)');
    z('datum', mooieDatum(data.datum)); z('tijd', data.tijd + ' uur'); z('prijs', keuze.prijs ? euro(keuze.prijs) : '');
    bevestiging.querySelectorAll('[data-b-prijsrij]').forEach(function (el) { el.hidden = !keuze.prijs; });
    bevestiging.querySelectorAll('[data-b-server]').forEach(function (el) { el.hidden = !viaServer; });
    bevestiging.querySelectorAll('[data-b-statisch]').forEach(function (el) { el.hidden = viaServer; });
    var a = bevestiging.querySelector('[data-ics]'); if (a) { a.href = ics(data); a.download = 'afspraak-' + C.sleutel + '.ics'; }
    var bericht = C.aanhef + ', ik heb online een afspraak ingepland.\n\nNummer: ' + id + '\nNaam: ' + data.naam + '\nBehandeling: ' + keuze.naam + '\nWanneer: ' + mooieDatum(data.datum) + ' om ' + data.tijd + ' uur' + (data.opmerking ? '\nOpmerking: ' + data.opmerking : '') + '\n\nKlopt dat zo?';
    bevestiging.querySelectorAll('[data-wa-afspraak]').forEach(function (el) { el.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(bericht); });
    bevestiging.hidden = false;
    bevestiging.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- start ---------- */
  var q = new URLSearchParams(location.search);
  if (q.get('ok') && bevestiging) {            /* terug na versturen zonder JavaScript-route */
    form.hidden = true; if (samen) samen.hidden = true;
    bevestiging.querySelectorAll('[data-b="nummer"]').forEach(function (el) { el.textContent = q.get('ok'); });
    bevestiging.querySelectorAll('dl, [data-b-statisch], [data-ics]').forEach(function (el) { el.hidden = true; });
    bevestiging.hidden = false;
    return;
  }
  if (q.get('fout')) toonFout(q.get('fout'));
  wens.datum = /^\d{4}-\d{2}-\d{2}$/.test(q.get('datum') || '') ? q.get('datum') : '';
  wens.tijd = /^\d{2}:\d{2}$/.test(q.get('tijd') || '') ? q.get('tijd') : '';

  zetStap('dag', false); zetStap('tijd', false); zetStap('gegevens', false);
  toonSamenvatting();
  var start = q.get('dienst') && form.querySelector('[name="behandeling"][value="' + q.get('dienst').replace(/[^\w\-]/g, '') + '"]');
  var cat = q.get('cat') || (start && start.closest('.keuze') && start.closest('.keuze').getAttribute('data-cat')) || (cats[0] && cats[0].getAttribute('data-cat-knop'));
  if (cats.length && cat) toonCat(String(cat).replace(/[^\w\-]/g, ''));
  if (start) { start.checked = true; kiesDienst(start); }
})();
