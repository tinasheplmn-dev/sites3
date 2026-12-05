/* HertogWonen: site-eigen scripts. motion.js doet de reveals, het menu en de actiebalk. */
(function () {
  'use strict';

  /* ---------- live openstatus-chip ----------
     Kantoor open op maandag, dinsdag en donderdag 09.00-17.00 (contactpagina oude site).
     Zonder JavaScript staat er de vaste regel. */
  var UREN = { 1: [9, 17], 2: [9, 17], 4: [9, 17] };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function openStatus() {
    var nu = new Date();
    var d = nu.getDay();
    var u = nu.getHours() + nu.getMinutes() / 60;
    var vandaag = UREN[d];
    if (vandaag && u >= vandaag[0] && u < vandaag[1]) return { open: true, tekst: 'Nu open, tot 17.00 uur' };
    if (vandaag && u < vandaag[0]) return { open: false, tekst: 'Vandaag open vanaf 09.00 uur' };
    for (var i = 1; i <= 7; i++) {
      var v = (d + i) % 7;
      if (UREN[v]) return { open: false, tekst: 'Gesloten, ' + (i === 1 ? 'morgen' : DAGEN[v]) + ' open om 09.00' };
    }
    return { open: false, tekst: 'Open op maandag, dinsdag en donderdag 09.00-17.00' };
  }
  document.querySelectorAll('[data-open-status]').forEach(function (chip) {
    var s = openStatus();
    chip.textContent = s.tekst;
    chip.classList.add(s.open ? 'open' : 'dicht');
  });

  /* ---------- filters op de aanbodpagina ---------- */
  var filterBalk = document.querySelector('[data-filters]');
  if (filterBalk) {
    var kaarten = [].slice.call(document.querySelectorAll('[data-woning]'));
    var leeg = document.querySelector('[data-leeg]');
    var actief = { status: 'alle', type: 'alle' };
    filterBalk.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      var groep = b.dataset.filter, waarde = b.dataset.waarde;
      actief[groep] = waarde;
      filterBalk.querySelectorAll('button[data-filter="' + groep + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var n = 0;
      kaarten.forEach(function (k) {
        var toon = (actief.status === 'alle' || k.dataset.status === actief.status) && (actief.type === 'alle' || k.dataset.type === actief.type);
        k.hidden = !toon;
        if (toon) n++;
      });
      if (leeg) leeg.hidden = n > 0;
    });
  }

  /* ---------- Mettafel-formulieren: bezichtiging, offerte, contact ----------
     Fail-open: zonder JavaScript is het formulier een gewone mailto-link. */
  document.querySelectorAll('form[data-mettafel]').forEach(function (form) {
    var soort = form.dataset.mettafel;
    var fout = form.querySelector('[data-fout]');
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (fout) { fout.hidden = true; fout.textContent = ''; }
      var velden = {};
      new FormData(form).forEach(function (v, k) { velden[k] = String(v).trim(); });
      velden.soort = soort;
      var knop = form.querySelector('button[type="submit"]');
      var label = knop ? knop.textContent : '';
      if (!velden.naam) return toon('Vul je naam in.');
      if (!velden.email && !velden.telefoon) return toon('Vul een e-mailadres of telefoonnummer in, anders kunnen we je niet bereiken.');
      if (velden.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(velden.email)) return toon('Controleer je e-mailadres.');
      if (knop) { knop.disabled = true; knop.textContent = 'Versturen...'; }
      try {
        var r = await fetch('/api/aanvraag', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(velden) });
        var j = await r.json();
        if (!j.ok) throw new Error(j.fout || 'onbekend');
        var bevestiging = form.parentElement.querySelector('[data-bevestiging]');
        if (bevestiging) {
          var nummer = bevestiging.querySelector('[data-nummer]');
          if (nummer) nummer.textContent = 'Aanvraag ' + j.id;
          form.hidden = true;
          bevestiging.hidden = false;
          bevestiging.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } catch (err) {
        toon('Versturen lukte niet (' + err.message + '). Mail ons dan op info@hertogwonen.nl.');
        if (knop) { knop.disabled = false; knop.textContent = label; }
      }
      function toon(t) { if (fout) { fout.textContent = t; fout.hidden = false; } if (knop) { knop.disabled = false; knop.textContent = label; } }
    });
  });

  /* ---------- lange lijsten op mobiel dichtklappen (fail-open) ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('[data-mobiel-dicht] details[open]').forEach(function (d, i) { if (i > 0) d.removeAttribute('open'); });
  }
})();

/* actieve pagina in de navigatie markeren */
(function () {
  var pad = location.pathname.split('/').pop() || 'index.html';
  if (/^woning-/.test(pad)) pad = 'woningaanbod.html';
  document.querySelectorAll('.hoofdnav a:not(.knop), .mobiel-menu nav a').forEach(function (a) {
    if (a.getAttribute('href') === pad) a.setAttribute('aria-current', 'page');
  });
})();
