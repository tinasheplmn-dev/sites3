/* Mido Barbershop: openstatus, WhatsApp-kaartje, contactformulier. Fail-open. */
(function () {
  'use strict';
  /* Openingstijden (bron: bedrijfsvermelding, te bevestigen). 0 = zondag. */
  var TIJDEN = { 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 20] };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var uur = function (h) { return String(h).padStart(2, '0') + '.00'; };
  function openStatus() {
    var nu = new Date(), d = nu.getDay(), h = nu.getHours() + nu.getMinutes() / 60, t = TIJDEN[d];
    if (t && h >= t[0] && h < t[1]) return { open: true, tekst: 'Nu geopend, tot ' + uur(t[1]) + ' uur' };
    if (t && h < t[0]) return { open: false, tekst: 'Vandaag geopend vanaf ' + uur(t[0]) + ' uur' };
    for (var i = 1; i <= 7; i++) {
      var dd = (d + i) % 7;
      if (TIJDEN[dd]) return { open: false, tekst: (i === 1 ? 'Morgen' : DAGEN[dd].charAt(0).toUpperCase() + DAGEN[dd].slice(1)) + ' weer open vanaf ' + uur(TIJDEN[dd][0]) + ' uur' };
    }
    return null;
  }
  document.querySelectorAll('[data-openstatus]').forEach(function (el) {
    var s = openStatus(); if (!s) return;
    var stip = el.querySelector('.stip'); var tekst = el.querySelector('[data-openstatus-tekst]') || el;
    if (stip) stip.classList.toggle('dicht', !s.open);
    tekst.textContent = s.tekst;
  });
  var vandaag = new Date().getDay();
  document.querySelectorAll('[data-dag]').forEach(function (li) { if (Number(li.getAttribute('data-dag')) === vandaag) li.classList.add('vandaag'); });

  var waKnop = document.querySelector('[data-wa-knop]'), waKaart = document.querySelector('[data-wa-kaart]');
  if (waKnop && waKaart) {
    waKnop.addEventListener('click', function (e) { e.preventDefault(); var open = !waKaart.hidden; waKaart.hidden = open; waKnop.setAttribute('aria-expanded', String(!open)); });
    document.addEventListener('click', function (e) { if (!waKaart.hidden && !e.target.closest('[data-wa]')) { waKaart.hidden = true; waKnop.setAttribute('aria-expanded', 'false'); } });
  }

  var form = document.querySelector('[data-contactformulier]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return (form.querySelector('[name="' + n + '"]') || {}).value || ''; };
      var regels = ['Hoi Mido,', '', 'Mijn naam is ' + v('naam') + '.'];
      if (v('onderwerp')) regels.push('Het gaat over: ' + v('onderwerp') + '.');
      if (v('bericht')) regels.push('', v('bericht'));
      if (v('telefoon')) regels.push('', 'Je kunt me bereiken op ' + v('telefoon') + '.');
      window.open('https://wa.me/31614553965?text=' + encodeURIComponent(regels.join('\n')), '_blank', 'noopener');
      var klaar = form.querySelector('[data-klaar]'); if (klaar) klaar.hidden = false;
    });
  }
})();
