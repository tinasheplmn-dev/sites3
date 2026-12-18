/* Gastrobar 6: reserveringswidget, powered by Mettafel.
   Eén widget, twee gedaanten:
   - een compact paneel dat rechtsonder openklapt via de zwevende knop (de site blijft bruikbaar)
   - dezelfde widget vast op reserveren.html, in [data-reserveer-widget]
   Flow: personen -> dag (uitgelichte dagchips of eigen datum) -> tijd (live beschikbaarheid,
   bij bijna vol het aantal resterende plekken) -> gegevens -> directe bevestiging met agenda-bestand.
   De wachtlijst is een keuze van de gast, nooit automatisch. Fail-open: zonder script is de knop een
   gewone link naar reserveren.html. */
(function () {
  'use strict';

  var CAPACITEIT = 16;
  var MAX_ONLINE = 8;
  /* tijdslots per weekdag (0 = zondag); zelfde tabel als server.js */
  var SLOTS = {
    0: ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'],
    1: ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'],
    2: [],
    3: ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'],
    4: ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'],
    5: ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'],
    6: ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'],
  };
  var DAGKORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var MAANDKORT = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function slotsVoor(datumIso) { var d = new Date(datumIso + 'T12:00'); return SLOTS[d.getDay()] || []; }
  function openDag(d) { return (SLOTS[d.getDay()] || []).length > 0; }

  function dagOpties(aantal) {
    var uit = [];
    var d = new Date();
    for (var i = 0; i < 21 && uit.length < aantal; i++) {
      if (openDag(d)) {
        var slots = SLOTS[d.getDay()];
        var laatste = slots[slots.length - 1].split(':');
        var eind = new Date(d); eind.setHours(+laatste[0], +laatste[1], 0, 0);
        if (i > 0 || new Date() < eind) {
          uit.push({ iso: iso(d), label: i === 0 ? 'Vandaag' : i === 1 ? 'Morgen' : DAGKORT[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDKORT[d.getMonth()] });
        }
      }
      d = new Date(d); d.setDate(d.getDate() + 1);
    }
    return uit;
  }

  var MARKUP = '' +
    '<div class="rw" data-rw>' +
    '  <div class="rw-stap" data-rw-stap="kies">' +
    '    <div class="veld">' +
    '      <span class="rw-label">Met hoeveel personen?</span>' +
    '      <div class="slot-raster" data-rw-personen role="group" aria-label="Aantal personen">' +
    [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<button type="button" class="slot" data-p="' + n + '" aria-pressed="' + (n === 2) + '">' + n + '</button>'; }).join('') +
    '        <button type="button" class="slot" data-p="9" aria-pressed="false">9+</button>' +
    '      </div>' +
    '      <p class="rw-groep dim" data-rw-groep hidden>Vanaf 9 personen (tot 30 in de gewelfkelder) regelen we het persoonlijk: <a href="gezelschappen.html#aanvraag" style="font-weight:700">vraag het aan</a>, je hoort binnen één werkdag van Geert.</p>' +
    '    </div>' +
    '    <div class="veld">' +
    '      <span class="rw-label">Welke dag?</span>' +
    '      <div class="slot-raster" data-rw-dagen role="group" aria-label="Kies een dag"></div>' +
    '      <input type="date" data-rw-datum hidden aria-label="Andere datum">' +
    '      <p class="fout" data-rw-fout="datum" hidden></p>' +
    '    </div>' +
    '    <div class="veld">' +
    '      <span class="rw-label">Hoe laat?</span>' +
    '      <div class="slot-raster" data-rw-tijden role="group" aria-label="Beschikbare tijden" aria-live="polite"><p class="rw-tip">Kies eerst een dag.</p></div>' +
    '      <p class="fout" data-rw-fout="tijd" hidden></p>' +
    '    </div>' +
    '    <div class="wachtlijst-kader" data-rw-wacht hidden>' +
    '      <strong>Dit tijdstip is vol.</strong>' +
    '      <p class="rw-tip" style="color:inherit">Kies een andere tijd, of laat je op de wachtlijst zetten: komt er een tafel vrij, dan bellen we je meteen.</p>' +
    '      <label class="rw-vink"><input type="checkbox" data-rw-wachtvink> Zet mij op de wachtlijst voor dit tijdstip</label>' +
    '    </div>' +
    '    <div class="veld"><label>Je naam<input data-rw-naam autocomplete="name" required></label><p class="fout" data-rw-fout="naam" hidden></p></div>' +
    '    <div class="veld"><label>Telefoonnummer<input data-rw-telefoon type="tel" autocomplete="tel" inputmode="tel" required></label><p class="fout" data-rw-fout="telefoon" hidden></p></div>' +
    '    <div class="veld"><label>Wensen of allergieën <span class="rw-optioneel">(niet verplicht)</span><textarea data-rw-opmerking rows="2" placeholder="Bijvoorbeeld: vegetarisch, notenallergie, verjaardag, Experience of à la carte"></textarea></label></div>' +
    '    <button type="button" class="knop knop-vol rw-verstuur" data-rw-verstuur>Bevestig reservering</button>' +
    '    <p class="fout" data-rw-fout="algemeen" hidden></p>' +
    '    <p class="rw-tip">Je krijgt direct een bevestiging met reserveringsnummer. Verhinderd? Laat het ons weten via 073 888 9092, dan maken we iemand anders blij met je tafel.</p>' +
    '    <p class="mettafel-noot">Reserveringssysteem powered by <a href="https://servemore.nl" rel="noopener" target="_blank">ServeMore.nl</a></p>' +
    '  </div>' +
    '  <div class="bevestiging" data-rw-stap="klaar" hidden>' +
    '    <span class="eyebrow">Tot snel aan de Karrenstraat</span>' +
    '    <p class="nummer" data-rw-nummer></p>' +
    '    <p data-rw-tekst></p>' +
    '    <a class="knop knop-lijn" data-rw-agenda hidden download="gastrobar-6.ics"><svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#i-kalender"/></svg> Zet in je agenda</a>' +
    '  </div>' +
    '</div>';

  function Widget(wortel) {
    var q = function (sel) { return wortel.querySelector(sel); };
    var personen = 2, datum = null, tijd = null, bezet = {}, capaciteit = CAPACITEIT, slotsVanServer = null;
    var dagenWrap = q('[data-rw-dagen]');
    var datumVeld = q('[data-rw-datum]');
    var tijdenWrap = q('[data-rw-tijden]');
    var wachtKader = q('[data-rw-wacht]');
    var wachtVink = q('[data-rw-wachtvink]');
    var groepNoot = q('[data-rw-groep]');

    function fout(veld, tekst) {
      var el = q('[data-rw-fout="' + veld + '"]');
      if (!el) return;
      el.textContent = tekst || '';
      el.hidden = !tekst;
    }

    var opties = dagOpties(4);
    dagenWrap.innerHTML = opties.map(function (o) {
      return '<button type="button" class="slot" data-dag="' + o.iso + '" aria-pressed="false">' + o.label + '</button>';
    }).join('') + '<button type="button" class="slot" data-dag="anders" aria-pressed="false">Andere datum</button>';

    var vandaag = new Date();
    datumVeld.min = iso(vandaag);
    var max = new Date(vandaag); max.setDate(max.getDate() + 90);
    datumVeld.max = iso(max);

    dagenWrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dag]');
      if (!b) return;
      fout('datum', '');
      dagenWrap.querySelectorAll('.slot').forEach(function (s) { s.setAttribute('aria-pressed', String(s === b)); });
      if (b.dataset.dag === 'anders') {
        datumVeld.hidden = false;
        datumVeld.focus();
        datum = datumVeld.value || null;
        if (datum) kiesDatum(datum); else tijdenWrap.innerHTML = '<p class="rw-tip">Kies hierboven een datum.</p>';
        return;
      }
      datumVeld.hidden = true;
      kiesDatum(b.dataset.dag);
    });

    datumVeld.addEventListener('change', function () {
      if (!datumVeld.value) return;
      var d = new Date(datumVeld.value + 'T12:00');
      if (!openDag(d)) {
        tijdenWrap.innerHTML = '';
        fout('datum', d.getDay() === 2 ? 'Op dinsdag zijn we gesloten. Kies een andere dag.' : 'Kies een datum binnen de komende drie maanden.');
        datum = null;
        return;
      }
      fout('datum', '');
      kiesDatum(datumVeld.value);
    });

    function kiesDatum(nieuwe) {
      datum = nieuwe;
      tijd = null;
      wachtKader.hidden = true;
      laadBeschikbaarheid();
    }

    async function laadBeschikbaarheid() {
      tijdenWrap.innerHTML = '<p class="rw-tip">Beschikbaarheid ophalen...</p>';
      bezet = {}; slotsVanServer = null;
      try {
        var r = await fetch('/api/beschikbaarheid?datum=' + encodeURIComponent(datum));
        var j = await r.json();
        if (j.ok) { bezet = j.bezet || {}; capaciteit = j.capaciteitPerSlot || capaciteit; if (Array.isArray(j.slots)) slotsVanServer = j.slots; }
      } catch (e) { /* server onbereikbaar: toon de tijden zonder bezetting */ }
      toonTijden();
    }

    function toonTijden() {
      if (!datum) return;
      var nu = new Date();
      var isVandaag = datum === iso(nu);
      var slots = slotsVanServer || slotsVoor(datum);
      tijdenWrap.innerHTML = slots.map(function (t) {
        if (isVandaag) {
          var um = t.split(':');
          var slotTijd = new Date(nu); slotTijd.setHours(+um[0], +um[1], 0, 0);
          if (slotTijd.getTime() < nu.getTime() + 60 * 60000) return '';
        }
        var rest = capaciteit - (bezet[t] || 0);
        var vol = rest < personen;
        var extra = vol ? ' · vol' : (rest <= 6 ? ' · nog ' + rest : '');
        return '<button type="button" class="slot' + (vol ? ' vol' : '') + '" data-t="' + t + '" data-vol="' + vol + '" aria-pressed="false">' + t + extra + '</button>';
      }).join('');
      if (!tijdenWrap.querySelector('.slot')) {
        tijdenWrap.innerHTML = '<p class="rw-tip">Voor vandaag zijn er online geen tijden meer. Kies een andere dag.</p>';
      }
    }

    tijdenWrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      fout('tijd', '');
      tijd = b.dataset.t;
      tijdenWrap.querySelectorAll('.slot').forEach(function (s) { s.setAttribute('aria-pressed', String(s === b)); });
      var vol = b.dataset.vol === 'true';
      wachtKader.hidden = !vol;
      wachtVink.checked = false;
    });

    q('[data-rw-personen]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]');
      if (!b) return;
      personen = parseInt(b.dataset.p, 10);
      this.querySelectorAll('.slot').forEach(function (s) { s.setAttribute('aria-pressed', String(s === b)); });
      groepNoot.hidden = personen <= MAX_ONLINE;
      if (datum) toonTijden();
    });

    q('[data-rw-verstuur]').addEventListener('click', async function () {
      ['datum', 'tijd', 'naam', 'telefoon', 'algemeen'].forEach(function (v) { fout(v, ''); });
      var naam = q('[data-rw-naam]').value.trim();
      var telefoon = q('[data-rw-telefoon]').value.trim();
      var ok = true;
      if (personen > MAX_ONLINE) { fout('algemeen', 'Vanaf 9 personen: vraag het aan via de pagina Gezelschappen, dan bevestigen we persoonlijk.'); ok = false; }
      if (!datum) { fout('datum', 'Kies een dag.'); ok = false; }
      if (datum && !tijd) { fout('tijd', 'Kies een tijd.'); ok = false; }
      if (!naam) { fout('naam', 'Vul je naam in, dan staat de tafel op jouw naam.'); ok = false; }
      if (!/^[\d+][\d\s\-()]{7,}$/.test(telefoon)) { fout('telefoon', 'Vul een telefoonnummer in waarop we je kunnen bereiken.'); ok = false; }
      if (!ok) return;

      var knop = this;
      knop.disabled = true; knop.textContent = 'Versturen...';

      try {
        var r = await fetch('/api/reservering', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ naam: naam, telefoon: telefoon, datum: datum, tijd: tijd, personen: personen, opmerking: q('[data-rw-opmerking]').value.trim(), wachtlijst: wachtVink.checked }),
        });
        var j = await r.json();
        if (r.status === 409 && j.vol) {
          wachtKader.hidden = false;
          fout('algemeen', 'Dit tijdstip is net vol geraakt. Kies een andere tijd, of vink de wachtlijst aan en bevestig opnieuw.');
          laadBeschikbaarheid();
          knop.disabled = false; knop.textContent = 'Bevestig reservering';
          return;
        }
        if (!j.ok) throw new Error(j.fout || '?');

        var d = new Date(datum + 'T12:00');
        var datumTekst = d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
        var pers = personen + (personen === 1 ? ' persoon' : ' personen');
        q('[data-rw-nummer]').textContent = 'Reservering ' + j.id;
        q('[data-rw-tekst]').textContent = j.status === 'wachtlijst'
          ? 'Je staat op de wachtlijst voor ' + datumTekst + ' om ' + tijd + ' uur met ' + pers + '. Komt er een tafel vrij, dan bellen we je meteen op ' + telefoon + '.'
          : 'Dank je wel, ' + naam + '. Je tafel voor ' + pers + ' staat vast op ' + datumTekst + ' om ' + tijd + ' uur. Tot dan, aan de Karrenstraat 6.';

        var agenda = q('[data-rw-agenda]');
        if (agenda && j.status !== 'wachtlijst') {
          var stamp = datum.replace(/-/g, '') + 'T' + tijd.replace(':', '') + '00';
          var eind = new Date(datum + 'T' + tijd + ':00'); eind.setHours(eind.getHours() + 3);
          var eindStamp = iso(eind).replace(/-/g, '') + 'T' + String(eind.getHours()).padStart(2, '0') + String(eind.getMinutes()).padStart(2, '0') + '00';
          var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ServeMore.nl//Gastrobar 6//NL', 'BEGIN:VEVENT',
            'UID:' + j.id + '@gastrobar6.nl', 'DTSTART:' + stamp, 'DTEND:' + eindStamp,
            'SUMMARY:Diner bij Gastrobar 6 (' + j.id + ')', 'LOCATION:Karrenstraat 6\\, 5211 EH \'s-Hertogenbosch',
            'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
          agenda.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
          agenda.hidden = false;
        }
        q('[data-rw-stap="kies"]').hidden = true;
        q('[data-rw-stap="klaar"]').hidden = false;
      } catch (err) {
        fout('algemeen', 'Versturen lukte niet (' + err.message + '). Probeer het zo nog eens.');
        knop.disabled = false; knop.textContent = 'Bevestig reservering';
      }
    });
  }

  /* ---------- vast op de pagina (reserveren.html) ---------- */
  var inline = document.querySelector('[data-reserveer-widget]');
  if (inline) { inline.innerHTML = MARKUP; Widget(inline); }

  /* ---------- compact paneel rechtsonder, op elke andere pagina ---------- */
  if (!inline) {
    var overlay = document.createElement('div');
    overlay.className = 'rw-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="rw-paneel" role="dialog" aria-modal="true" aria-label="Reserveer een tafel">' +
      '  <div class="rw-paneel-kop"><div><span class="eyebrow">Gastrobar 6</span><h2>Reserveer een tafel</h2></div>' +
      '    <button type="button" class="rw-sluit" data-rw-sluit aria-label="Sluiten"><svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#i-kruis"/></svg></button></div>' + MARKUP + '</div>';
    document.body.appendChild(overlay);
    Widget(overlay);

    var zwever = document.createElement('button');
    zwever.type = 'button';
    zwever.className = 'knop knop-vol reserveer-zwever';
    zwever.setAttribute('data-reserveer-open', '');
    zwever.innerHTML = '<svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#i-kalender"/></svg> Reserveer';
    document.body.appendChild(zwever);

    function toon(open) {
      overlay.hidden = !open;
      if (open) {
        var menu = document.querySelector('[data-menu].open');
        if (menu) {
          menu.classList.remove('open'); document.body.classList.remove('menu-open'); document.body.style.overflow = '';
          var mknop = document.querySelector('[data-menuknop]'); if (mknop) mknop.setAttribute('aria-expanded', 'false');
        }
        var eerste = overlay.querySelector('.slot[aria-pressed="true"], .slot');
        if (eerste) eerste.focus({ preventScroll: true });
      }
    }
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-rw-sluit]')) { toon(false); return; }
      var opener = e.target.closest('[data-reserveer-open]');
      if (!opener) return;
      if (opener.tagName === 'A') e.preventDefault();
      toon(overlay.hidden);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !overlay.hidden) { toon(false); return; }
      if (e.key === 'Tab' && !overlay.hidden) {
        var f = [].filter.call(overlay.querySelectorAll('button, [href], input, select, textarea'), function (el) { return !el.hidden && el.offsetParent !== null; });
        if (!f.length) return;
        var eerste = f[0], laatste = f[f.length - 1];
        if (e.shiftKey && document.activeElement === eerste) { e.preventDefault(); laatste.focus(); }
        else if (!e.shiftKey && document.activeElement === laatste) { e.preventDefault(); eerste.focus(); }
        else if (!overlay.contains(document.activeElement)) { e.preventDefault(); eerste.focus(); }
      }
    });
  }
})();
