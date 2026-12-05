/* Nippen Restobar: paginalogica naast de motion-laag.
   - live openstatus-chip (fail-open: zonder JS staat de vaste tijdenregel er al)
   - menukaart-categorieën op mobiel dichtklappen (details blijven fail-open)
   - contactformulier zonder backend-mail: nette bevestiging via de eigen server */
(function () {
  'use strict';

  /* ---------- Live openstatus ----------
     ma gesloten; di t/m do vanaf 16:00; vr t/m zo vanaf 11:00.
     Sluittijden staan nergens gepubliceerd, dus die noemen we niet. */
  var OPEN = { 0: 11, 1: null, 2: 16, 3: 16, 4: 16, 5: 11, 6: 11 };
  var DAGNAAM = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

  function openStatus() {
    var nu = new Date();
    var dag = nu.getDay();
    var uur = nu.getHours() + nu.getMinutes() / 60;
    var vanaf = OPEN[dag];
    if (vanaf !== null && uur >= vanaf && uur < 24) {
      return { open: true, tekst: 'Nu geopend' };
    }
    if (vanaf !== null && uur < vanaf) {
      var label = vanaf === 11 ? 'Vandaag geopend vanaf 11.00 uur' : 'Vanavond geopend vanaf 16.00 uur';
      return { open: false, tekst: label, straks: true };
    }
    /* dicht: zoek de eerstvolgende open dag */
    for (var i = 1; i <= 7; i++) {
      var d = (dag + i) % 7;
      if (OPEN[d] !== null) {
        var wanneer = i === 1 ? 'morgen' : DAGNAAM[d];
        return { open: false, tekst: 'Vandaag gesloten, ' + wanneer + ' weer open' };
      }
    }
    return null;
  }

  document.querySelectorAll('[data-openstatus]').forEach(function (chip) {
    var s = openStatus();
    if (!s) return;
    var stip = chip.querySelector('.stip');
    var tekst = chip.querySelector('[data-openstatus-tekst]');
    if (stip) stip.classList.toggle('dicht', !s.open && !s.straks);
    if (tekst) tekst.textContent = s.tekst;
  });

  /* ---------- Menukaart: categorieën op mobiel dichtklappen ----------
     In de HTML staan alle details open (fail-open, doorzoekbaar). Op een
     smal scherm klappen we alles behalve de eerste dicht. */
  if (window.matchMedia('(max-width: 860px)').matches) {
    document.querySelectorAll('[data-kaart-groep]').forEach(function (groep) {
      groep.querySelectorAll('details.categorie').forEach(function (d, i) {
        if (i > 0) d.removeAttribute('open');
      });
    });
  }

  /* ---------- Contactformulier ---------- */
  var formulier = document.querySelector('[data-contactformulier]');
  if (formulier) {
    formulier.addEventListener('submit', async function (e) {
      e.preventDefault();
      var fout = formulier.querySelector('[data-formulier-fout]');
      var naam = formulier.querySelector('#veld-naam').value.trim();
      var mail = formulier.querySelector('#veld-mail').value.trim();
      var bericht = formulier.querySelector('#veld-bericht').value.trim();
      fout.hidden = true;
      if (!naam || !bericht || !/.+@.+\..+/.test(mail)) {
        fout.textContent = !naam ? 'Vul je naam in, dan weten we wie we terugmailen.'
          : !/.+@.+\..+/.test(mail) ? 'Vul een e-mailadres in waarop we je kunnen bereiken.'
          : 'Vertel kort waar je bericht over gaat.';
        fout.hidden = false;
        return;
      }
      var knop = formulier.querySelector('button[type="submit"]');
      knop.disabled = true; knop.textContent = 'Versturen...';
      try {
        var r = await fetch('/api/aanvraag', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            naam: naam, email: mail,
            onderwerp: formulier.querySelector('#veld-onderwerp').value.trim(),
            bericht: bericht,
          }),
        });
        var j = await r.json();
        if (!j.ok) throw new Error(j.fout || '?');
        formulier.hidden = true;
        var melding = document.querySelector('[data-formulier-klaar]');
        melding.hidden = false;
        melding.querySelector('strong').textContent = 'Dank je, ' + naam + '!';
      } catch (err) {
        fout.textContent = 'Versturen lukte niet (' + err.message + '). Mail ons gerust op info@nippen.nl.';
        fout.hidden = false;
        knop.disabled = false; knop.textContent = 'Verstuur bericht';
      }
    });
  }

  /* ---------- Jaartal in de footer ---------- */
  document.querySelectorAll('[data-jaar]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
