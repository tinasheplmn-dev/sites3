/* Helmuth van Heel: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript staat de tracer gewoon getekend, werken de WhatsApp-links
   en verstuurt het formulier als mailto. */
(function () {
  'use strict';
  var WA_NR = '31648082902', MAIL = 'info@helmuthvanheel.nl';

  /* ---------- tracer: lengte van de lijn meten voor de teken-animatie ---------- */
  document.querySelectorAll('.tracer path').forEach(function (p) {
    try { var l = Math.ceil(p.getTotalLength()) + 4; p.style.setProperty('--len', l); } catch (e) { /* tekent dan direct */ }
  });

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = document.querySelector('[data-wa-knop]'), waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zet = function (open) {
      waKaart.hidden = !open;
      waKnop.setAttribute('aria-expanded', String(open));
      waKnop.setAttribute('aria-label', open ? 'WhatsApp-venster sluiten' : 'WhatsApp met Helmuth');
    };
    waKnop.addEventListener('click', function () { zet(waKaart.hidden); });
    waKaart.querySelector('[data-wa-sluit]').addEventListener('click', function () { zet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) zet(false); });
  }

  /* ---------- carrousel-pijlen (reviews op mobiel) ---------- */
  document.querySelectorAll('[data-car-vorige], [data-car-volgende]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var rij = knop.closest('section').querySelector('[data-carrousel]');
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: knop.hasAttribute('data-car-vorige') ? -stap : stap, behavior: 'smooth' });
    });
  });

  /* ---------- contactformulier: kant-en-klaar bericht naar WhatsApp of mail ---------- */
  var form = document.querySelector('[data-contact]');
  if (form) {
    var onderwerp = form.querySelector('[data-onderwerp]');
    var gevraagd = new URLSearchParams(location.search).get('onderwerp');
    if (gevraagd) [].forEach.call(onderwerp.options, function (o) { if (o.text.toLowerCase().indexOf(gevraagd.toLowerCase()) === 0) onderwerp.value = o.value; });
    var via = 'wa';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var naam = form.naam.value.trim();
      if (!naam) { form.naam.focus(); form.naam.setCustomValidity('Vul je naam in, dan weet Helmuth wie het is.'); form.naam.reportValidity(); return; }
      form.naam.setCustomValidity('');
      var tekst = 'Hallo Helmuth,\n\nOnderwerp: ' + onderwerp.value + '\n' + (form.bericht.value.trim() ? '\n' + form.bericht.value.trim() + '\n' : '') +
        '\nGroet, ' + naam + (form.telefoon.value.trim() ? '\nTelefoon: ' + form.telefoon.value.trim() : '');
      if (via === 'mail') location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(onderwerp.value + ', via de website') + '&body=' + encodeURIComponent(tekst);
      else window.open('https://wa.me/' + WA_NR + '?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
      var na = form.querySelector('.na');
      na.textContent = via === 'mail' ? 'Je mail staat klaar. Verstuur hem, dan reageert Helmuth zelf.' : 'Je bericht staat klaar in WhatsApp. Druk daar op verzenden, dan reageert Helmuth zelf.';
      na.style.color = 'var(--inkt)';
    });
  }

  /* ---------- uitklappers op mobiel dicht, behalve de eerste ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('.uitklap[open]').forEach(function (d) {
      if (d.parentElement.querySelector('.uitklap') !== d) d.open = false;
    });
  }

  /* ---------- video: niet afspelen bij databesparing of minder beweging ---------- */
  var v = document.querySelector('[data-hero-video]');
  if (v && ((navigator.connection && navigator.connection.saveData) || window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { v.removeAttribute('autoplay'); v.pause(); }
})();
