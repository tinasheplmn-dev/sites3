/* Jatapasu: reserveringswidget, powered by Mettafel.
   Eén widget, twee gedaanten:
   - een compact paneel dat rechtsonder openklapt via de zwevende knop
     (de rest van de site blijft gewoon zichtbaar en bruikbaar)
   - dezelfde widget vast op de pagina, in [data-reserveer-widget]
   Flow: personen -> dag (uitgelichte dagchips of eigen datum) -> tijd
   (live beschikbaarheid, bij bijna vol het aantal resterende plekken)
   -> gegevens -> directe bevestiging met zegel en agenda-bestand.
   De wachtlijst is een keuze van de gast, nooit automatisch.
   Openingstijden: maandag dicht (m.u.v. feestdagen), zo t/m do 16.00-22.00,
   vr en za 16.00-22.30. Laatste aankomsttijd: anderhalf uur voor sluiting. */
(function () {
  'use strict';

  var T = {
    personen: 'Met hoeveel personen?', personenLabel: 'Aantal personen',
    dag: 'Welke dag?', dagLabel: 'Kies een dag', vandaag: 'Vandaag', morgen: 'Morgen', anders: 'Andere datum', andersLabel: 'Andere datum',
    tijd: 'Hoe laat kom je aan?', tijdLabel: 'Beschikbare tijden', kiesDag: 'Kies eerst een dag.', kiesDatum: 'Kies hierboven een datum.',
    dicht: 'Op maandag zijn we gesloten (behalve op feestdagen). Kies een andere dag.',
    buiten: 'Kies een datum binnen de komende twee maanden.',
    laden: 'Beschikbaarheid ophalen...',
    geenTijden: 'Voor vandaag zijn er online geen tijden meer. Kies een andere dag.',
    vol: 'vol', nog: function (n) { return 'nog ' + n; },
    wachtKop: 'Dit tijdstip is vol.',
    wachtTekst: 'Kies een andere tijd, of laat je op de wachtlijst zetten: komt er een tafel vrij, dan bellen we je meteen.',
    wachtVink: 'Zet mij op de wachtlijst voor dit tijdstip',
    naam: 'Je naam', telefoon: 'Telefoonnummer', opmerking: 'Opmerking', optioneel: '(niet verplicht)',
    opmerkingPlaceholder: 'Bijvoorbeeld: kinderstoel, verjaardag, allergie, hoge stoel',
    verstuur: 'Bevestig je reservering', versturen: 'Versturen...',
    groep: 'Voor groepen vanaf 11 personen hebben we aparte ruimtes: stuur ons een bericht via het <a href="contact.html#groepen">contactformulier</a>, dan bevestigen we persoonlijk.',
    groepFout: 'Voor groepen vanaf 11 personen: stuur ons een bericht via het contactformulier, dan bevestigen we persoonlijk.',
    kiesDagFout: 'Kies een dag.', kiesTijdFout: 'Kies een tijd.',
    naamFout: 'Vul je naam in, dan staat de tafel op jouw naam.',
    telFout: 'Vul een telefoonnummer in waarop we je kunnen bereiken.',
    netVol: 'Dit tijdstip is net vol geraakt. Kies een andere tijd, of vink de wachtlijst aan en bevestig opnieuw.',
    misluk: function (m) { return 'Versturen lukte niet (' + m + '). Probeer het zo nog eens.'; },
    klaar: 'Gestempeld',
    wachtlijstTekst: function (datum, tijd, p, tel) { return 'Je staat op de wachtlijst voor ' + datum + ' om ' + tijd + ' met ' + p + (p === 1 ? ' persoon' : ' personen') + '. Komt er een tafel vrij, dan bellen we je meteen op ' + tel + '.'; },
    bevestigd: function (naam, p, datum, tijd) { return 'Bedankt ' + naam + ', je tafel voor ' + p + (p === 1 ? ' persoon' : ' personen') + ' staat vast op ' + datum + ' om ' + tijd + ' uur. Je hoeft niet op de klok te letten: de avond is van jou. Tot dan aan de Grote Kerk 17 in Vlijmen.'; },
    reservering: 'Reservering ', agenda: 'Zet in je agenda',
    titel: 'Reserveer een tafel', zwever: 'Reserveer', sluiten: 'Sluiten', powered: 'Reserveringssysteem powered by',
    icsTitel: 'Onbeperkt eten bij Jatapasu',
  };

  var CAPACITEIT = 24;
  function dicht(d) { return d.getDay() === 1; }                       /* maandag */
  function laat(d) { var g = d.getDay(); return g === 5 || g === 6; }   /* vr, za tot 22.30 */
  function slotsVoor(datumIso) {
    var d = new Date(datumIso + 'T12:00');
    var basis = ['16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'];
    return laat(d) ? basis.concat(['21:00']) : basis;
  }
  var DAGKORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var MAANDKORT = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  function iso(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* de eerstvolgende open dagen, voor de uitgelichte dagchips */
  function dagOpties(aantal) {
    var uit = [];
    var d = new Date();
    for (var i = 0; i < 21 && uit.length < aantal; i++) {
      if (!dicht(d)) {
        var laatste = new Date(d); laatste.setHours(laat(d) ? 20 : 19, 45, 0, 0);
        if (i > 0 || new Date() < laatste) {
          var label = i === 0 ? T.vandaag : i === 1 ? T.morgen : DAGKORT[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDKORT[d.getMonth()];
          uit.push({ iso: iso(d), label: label });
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
    '      <span class="rw-label">' + T.personen + '</span>' +
    '      <div class="slot-raster" data-rw-personen role="group" aria-label="' + T.personenLabel + '">' +
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
      return '<button type="button" class="slot" data-p="' + n + '" aria-pressed="' + (n === 2) + '">' + n + '</button>';
    }).join('') +
    '        <button type="button" class="slot" data-p="11" aria-pressed="false">11+</button>' +
    '      </div>' +
    '      <p class="rw-groep dim" data-rw-groep hidden>' + T.groep + '</p>' +
    '    </div>' +
    '    <div class="veld">' +
    '      <span class="rw-label">' + T.dag + '</span>' +
    '      <div class="slot-raster" data-rw-dagen role="group" aria-label="' + T.dagLabel + '"></div>' +
    '      <input type="date" data-rw-datum hidden aria-label="' + T.andersLabel + '">' +
    '      <p class="fout" data-rw-fout="datum" hidden></p>' +
    '    </div>' +
    '    <div class="veld">' +
    '      <span class="rw-label">' + T.tijd + '</span>' +
    '      <div class="slot-raster" data-rw-tijden role="group" aria-label="' + T.tijdLabel + '" aria-live="polite"><p class="dim rw-tip">' + T.kiesDag + '</p></div>' +
    '      <p class="fout" data-rw-fout="tijd" hidden></p>' +
    '    </div>' +
    '    <div class="wachtlijst-kader" data-rw-wacht hidden>' +
    '      <strong>' + T.wachtKop + '</strong>' +
    '      <p class="rw-tip" style="color:inherit">' + T.wachtTekst + '</p>' +
    '      <label class="rw-vink"><input type="checkbox" data-rw-wachtvink> ' + T.wachtVink + '</label>' +
    '    </div>' +
    '    <div class="veld"><label>' + T.naam + '<input data-rw-naam autocomplete="name" required></label><p class="fout" data-rw-fout="naam" hidden></p></div>' +
    '    <div class="veld"><label>' + T.telefoon + '<input data-rw-telefoon type="tel" autocomplete="tel" inputmode="tel" required></label><p class="fout" data-rw-fout="telefoon" hidden></p></div>' +
    '    <div class="veld"><label>' + T.opmerking + ' <span class="rw-optioneel">' + T.optioneel + '</span><textarea data-rw-opmerking rows="2" placeholder="' + T.opmerkingPlaceholder + '"></textarea></label></div>' +
    '    <button type="button" class="knop knop-vol rw-verstuur" data-rw-verstuur>' + T.verstuur + '</button>' +
    '    <p class="fout" data-rw-fout="algemeen" hidden></p>' +
    '    <p class="mettafel-noot">' + T.powered + ' <a href="https://servemore.nl" rel="noopener" target="_blank">ServeMore.nl</a></p>' +
    '  </div>' +
    '  <div class="bevestiging" data-rw-stap="klaar" hidden>' +
    '    <span class="zegel-groot" aria-hidden="true">味</span>' +
    '    <span class="eyebrow">' + T.klaar + '</span>' +
    '    <p class="nummer" data-rw-nummer></p>' +
    '    <p data-rw-tekst></p>' +
    '    <a class="knop knop-lijn" data-rw-agenda hidden download="jatapasu.ics"><svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#i-kalender"/></svg> ' + T.agenda + '</a>' +
    '  </div>' +
    '</div>';

  function Widget(wortel) {
    var q = function (sel) { return wortel.querySelector(sel); };
    var personen = 2, datum = null, tijd = null, bezet = {}, capaciteit = CAPACITEIT;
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
    }).join('') + '<button type="button" class="slot" data-dag="anders" aria-pressed="false">' + T.anders + '</button>';

    var vandaag = new Date();
    datumVeld.min = iso(vandaag);
    var max = new Date(vandaag); max.setDate(max.getDate() + 60);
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
        if (datum) kiesDatum(datum); else tijdenWrap.innerHTML = '<p class="dim rw-tip">' + T.kiesDatum + '</p>';
        return;
      }
      datumVeld.hidden = true;
      kiesDatum(b.dataset.dag);
    });

    datumVeld.addEventListener('change', function () {
      if (!datumVeld.value) return;
      var d = new Date(datumVeld.value + 'T12:00');
      if (dicht(d)) {
        tijdenWrap.innerHTML = '';
        fout('datum', T.dicht);
        datum = null;
        return;
      }
      if (datumVeld.value < datumVeld.min || datumVeld.value > datumVeld.max) { fout('datum', T.buiten); datum = null; tijdenWrap.innerHTML = ''; return; }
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
      tijdenWrap.innerHTML = '<p class="dim rw-tip">' + T.laden + '</p>';
      bezet = {};
      try {
        var r = await fetch('/api/beschikbaarheid?datum=' + encodeURIComponent(datum));
        var j = await r.json();
        if (j.ok) { bezet = j.bezet || {}; capaciteit = j.capaciteitPerSlot || capaciteit; }
      } catch (e) { /* server onbereikbaar: toon de tijden zonder bezetting */ }
      toonTijden();
    }

    function toonTijden() {
      if (!datum) return;
      var nu = new Date();
      var isVandaag = datum === iso(nu);
      tijdenWrap.innerHTML = slotsVoor(datum).map(function (t) {
        if (isVandaag) {
          var um = t.split(':');
          var slotTijd = new Date(nu); slotTijd.setHours(+um[0], +um[1], 0, 0);
          if (slotTijd.getTime() < nu.getTime() + 45 * 60000) return '';
        }
        var rest = capaciteit - (bezet[t] || 0);
        var vol = rest < personen;
        var extra = vol ? ' · ' + T.vol : (rest <= 8 ? ' · ' + T.nog(rest) : '');
        return '<button type="button" class="slot' + (vol ? ' vol wacht' : '') + '" data-t="' + t + '" data-vol="' + vol + '" aria-pressed="false">' + t + extra + '</button>';
      }).join('');
      if (!tijdenWrap.querySelector('.slot')) {
        tijdenWrap.innerHTML = '<p class="dim rw-tip">' + T.geenTijden + '</p>';
      }
    }

    tijdenWrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      fout('tijd', '');
      tijd = b.dataset.t;
      tijdenWrap.querySelectorAll('.slot').forEach(function (s) { s.setAttribute('aria-pressed', String(s === b)); });
      var vol = b.dataset.vol === 'true';
      wachtKader.hidden = !vol;          /* wachtlijst is een keuze: alleen tonen, nooit aanvinken */
      wachtVink.checked = false;
      b.classList.remove('vol');
    });

    q('[data-rw-personen]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]');
      if (!b) return;
      personen = parseInt(b.dataset.p, 10);
      this.querySelectorAll('.slot').forEach(function (s) { s.setAttribute('aria-pressed', String(s === b)); });
      groepNoot.hidden = personen < 11;
      if (datum) toonTijden();
    });

    q('[data-rw-verstuur]').addEventListener('click', async function () {
      ['datum', 'tijd', 'naam', 'telefoon', 'algemeen'].forEach(function (v) { fout(v, ''); });
      var naam = q('[data-rw-naam]').value.trim();
      var telefoon = q('[data-rw-telefoon]').value.trim();
      var ok = true;
      if (personen >= 11) { fout('algemeen', T.groepFout); ok = false; }
      if (!datum) { fout('datum', T.kiesDagFout); ok = false; }
      if (datum && !tijd) { fout('tijd', T.kiesTijdFout); ok = false; }
      if (!naam) { fout('naam', T.naamFout); ok = false; }
      if (!/^[\d+][\d\s\-()]{7,}$/.test(telefoon)) { fout('telefoon', T.telFout); ok = false; }
      if (!ok) return;

      var knop = this;
      knop.disabled = true; knop.textContent = T.versturen;

      try {
        var r = await fetch('/api/reservering', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            naam: naam, telefoon: telefoon, datum: datum, tijd: tijd, personen: personen,
            opmerking: q('[data-rw-opmerking]').value.trim(),
            wachtlijst: wachtVink.checked,
          }),
        });
        var j = await r.json();
        if (r.status === 409 && j.vol) {
          wachtKader.hidden = false;
          fout('algemeen', T.netVol);
          laadBeschikbaarheid();
          knop.disabled = false; knop.textContent = T.verstuur;
          return;
        }
        if (!j.ok) throw new Error(j.fout || '?');

        var d = new Date(datum + 'T12:00');
        var datumTekst = d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
        q('[data-rw-nummer]').textContent = T.reservering + j.id;
        q('[data-rw-tekst]').textContent = j.status === 'wachtlijst'
          ? T.wachtlijstTekst(datumTekst, tijd, personen, telefoon)
          : T.bevestigd(naam, personen, datumTekst, tijd);

        var agenda = q('[data-rw-agenda]');
        if (agenda && j.status !== 'wachtlijst') {
          var stamp = datum.replace(/-/g, '') + 'T' + tijd.replace(':', '') + '00';
          var eind = new Date(datum + 'T' + tijd + ':00');
          eind.setHours(eind.getHours() + 3);
          var eindStamp = iso(eind).replace(/-/g, '') + 'T' + String(eind.getHours()).padStart(2, '0') + String(eind.getMinutes()).padStart(2, '0') + '00';
          var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ServeMore.nl//Jatapasu//NL', 'BEGIN:VEVENT',
            'UID:' + j.id + '@jatapasu.nl',
            'DTSTART:' + stamp, 'DTEND:' + eindStamp,
            'SUMMARY:' + T.icsTitel + ' (' + j.id + ')',
            'LOCATION:Grote Kerk 17\\, 5251 AA Vlijmen',
            'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
          agenda.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
          agenda.hidden = false;
        }

        q('[data-rw-stap="kies"]').hidden = true;
        q('[data-rw-stap="klaar"]').hidden = false;
      } catch (err) {
        fout('algemeen', T.misluk(err.message));
        knop.disabled = false; knop.textContent = T.verstuur;
      }
    });
  }

  /* ---------- vast op de pagina (reserveren.html) ---------- */
  var inline = document.querySelector('[data-reserveer-widget]');
  if (inline) {
    inline.innerHTML = MARKUP;
    Widget(inline);
  }

  /* ---------- compact paneel rechtsonder, op elke andere pagina ---------- */
  if (!inline) {
    var overlay = document.createElement('div');
    overlay.className = 'rw-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="rw-paneel" role="dialog" aria-modal="true" aria-label="' + T.titel + '">' +
      '  <div class="rw-paneel-kop">' +
      '    <div><span class="eyebrow"><span class="merkteken" aria-hidden="true">味</span> Jatapasu</span><h2>' + T.titel + '</h2></div>' +
      '    <button type="button" class="sluitknop" data-rw-sluit aria-label="' + T.sluiten + '"><svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#i-kruis"/></svg></button>' +
      '  </div>' + MARKUP +
      '</div>';
    document.body.appendChild(overlay);
    Widget(overlay);

    var zwever = document.createElement('button');
    zwever.type = 'button';
    zwever.className = 'knop knop-vol reserveer-zwever';
    zwever.setAttribute('data-reserveer-open', '');
    zwever.innerHTML = '<svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#i-kalender"/></svg> ' + T.zwever;
    document.body.appendChild(zwever);

    function toon(open) {
      overlay.hidden = !open;
      if (open) {
        var menu = document.querySelector('[data-menu].open');
        if (menu) {
          menu.classList.remove('open');
          document.body.classList.remove('menu-open');
          document.body.style.overflow = '';
          var mknop = document.querySelector('[data-menuknop]');
          if (mknop) mknop.setAttribute('aria-expanded', 'false');
        }
        var eerste = overlay.querySelector('.slot[aria-pressed="true"], .slot');
        if (eerste) eerste.focus({ preventScroll: true });
      }
    }
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-rw-sluit]')) { toon(false); return; }
      var opener = e.target.closest('[data-reserveer-open]');
      if (!opener) {
        var link = e.target.closest('a[href="reserveren.html"]');
        if (link && !link.closest('footer') && !link.closest('.mobiel-menu')) opener = link;
      }
      if (!opener) return;
      if (opener.tagName === 'A') e.preventDefault();
      toon(overlay.hidden);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !overlay.hidden) { toon(false); return; }
      if (e.key === 'Tab' && !overlay.hidden) {
        var f = overlay.querySelectorAll('button, [href], input, select, textarea');
        f = [].filter.call(f, function (el) { return !el.hidden && el.offsetParent !== null; });
        if (!f.length) return;
        var eerste = f[0], laatste = f[f.length - 1];
        if (e.shiftKey && document.activeElement === eerste) { e.preventDefault(); laatste.focus(); }
        else if (!e.shiftKey && document.activeElement === laatste) { e.preventDefault(); eerste.focus(); }
        else if (!overlay.contains(document.activeElement)) { e.preventDefault(); eerste.focus(); }
      }
    });
  }
})();
