/* Jachtwerf De Poort: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript zijn alle knoppen gewone links (tel:, wa.me, mailto)
   en staat de volledige inhoud zichtbaar. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var WA_VERHUUR = '31634935312', WA_WERF = '31628510495', MAIL = 'scheepswerfdepoort@gmail.com';
  var openWa = function (nr, tekst) {
    var url = 'https://wa.me/' + nr + '?text=' + encodeURIComponent(tekst);
    var w = window.open(url, '_blank', 'noopener'); if (!w) location.href = url;
  };

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- open of dicht (dagelijks 9.00 tot 19.00 volgens Google) ---------- */
  (function () {
    var nu = new Date(), uur = nu.getHours() + nu.getMinutes() / 60, tekst, open = false;
    if (uur < 9) tekst = 'Vandaag open vanaf 9.00';
    else if (uur < 19) { tekst = 'Nu open tot 19.00'; open = true; }
    else tekst = 'Gesloten, morgen open vanaf 9.00';
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();

  /* ---------- waterstand in de hero zakt mee met scrollen ---------- */
  var peil = $('[data-peil]');
  if (peil && !kalm) {
    var zet = function () { var p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * .8))); peil.style.setProperty('--peil', p.toFixed(3)); };
    window.addEventListener('scroll', function () { requestAnimationFrame(zet); }, { passive: true });
    zet();
  }

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = $('[data-wa-knop]'), waKaart = $('#wa-kaart');
  if (waKnop && waKaart) {
    var toon = function (aan) { waKaart.hidden = !aan; waKnop.setAttribute('aria-expanded', String(aan)); };
    waKnop.addEventListener('click', function () { toon(waKaart.hidden); });
    $('[data-wa-sluit]', waKaart).addEventListener('click', function () { toon(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) toon(false); });
  }

  /* ---------- carrouselpijlen ---------- */
  $$('[data-vorige],[data-volgende]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = document.getElementById(b.getAttribute('data-vorige') || b.getAttribute('data-volgende'));
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: b.hasAttribute('data-vorige') ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- veelgestelde vragen op mobiel dicht, behalve de eerste ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    $$('.faq-lijst').forEach(function (g) { $$('details[open]', g).forEach(function (d, i) { if (i > 0) d.removeAttribute('open'); }); });
  }

  var datumTekst = function (v) {
    if (!v) return '';
    var d = new Date(v + 'T12:00');
    return d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };
  var verzamel = function (form) {
    var regels = [];
    $$('input, select, textarea', form).forEach(function (el) {
      if (!el.name || (el.type === 'radio' && !el.checked)) return;
      if (el.closest('[hidden]')) return;
      var v = (el.value || '').trim(); if (!v) return;
      if (el.type === 'date') v = datumTekst(v);
      if (el.name === 'Vaartijd') v = v + (v === '1' ? ' uur' : ' uur');
      regels.push(el.name + ': ' + v);
    });
    return regels;
  };
  var melding = function (form, tekst, goed) {
    var m = $('[data-melding]', form); if (!m) return;
    m.textContent = tekst; m.hidden = false; m.classList.toggle('goed', !!goed);
  };
  var viaKnop = function (form) {
    var via = 'wa';
    $$('[data-via]', form).forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    return function () { return via; };
  };

  /* ---------- vaarplanner ---------- */
  var planner = $('[data-planner]');
  if (planner) {
    var PRIJS = { sloep: { 1: 60, 2: 100, 3: 150 }, ponton: 250, rib: 950, parasail: 1250 };
    var NAAM = { sloep: 'Sloep', ponton: 'Pontonboot', rib: 'RIB-rubberboot', parasail: 'Parasailboot' };
    var duurVeld = $('[data-duur-veld]', planner), duur = $('[data-duur]', planner), pers = $('[data-pers]', planner);
    var datum = $('[data-datum]', planner), prijs = $('[data-prijs]', planner), noot = $('[data-prijs-noot]', planner);
    var vandaag = new Date(); vandaag.setMinutes(vandaag.getMinutes() - vandaag.getTimezoneOffset());
    datum.min = vandaag.toISOString().slice(0, 10);
    var gekozen = function () { var r = $('input[name="Boot"]:checked', planner); return r ? r.getAttribute('data-boot') : 'sloep'; };
    var reken = function () {
      var b = gekozen(), p, t;
      duurVeld.hidden = b !== 'sloep';
      $$('option', pers).forEach(function (o) { var n = +o.value || +o.textContent; o.disabled = b !== 'sloep' && n < 6; });
      if (b !== 'sloep' && +pers.value < 6) pers.value = '6';
      if (b === 'sloep' && +pers.value > 8) pers.value = '8';
      $$('option', pers).forEach(function (o) { if (b === 'sloep' && +o.textContent > 8) o.disabled = true; });
      if (b === 'sloep') { p = PRIJS.sloep[duur.value]; t = 'Sloep, ' + duur.value + ' uur, inclusief btw'; }
      else { p = PRIJS[b]; t = NAAM[b] + (b === 'ponton' ? ', 3 uur inclusief drankjes' : ', inclusief kapitein en brandstof'); }
      prijs.textContent = '€ ' + p.toLocaleString('nl-NL') + ',-';
      noot.textContent = t;
    };
    var q = new URLSearchParams(location.search).get('boot');
    if (q) { var r = $('input[data-boot="' + q + '"]', planner); if (r) r.checked = true; }
    planner.addEventListener('change', reken);
    reken();
    var via = viaKnop(planner);
    planner.addEventListener('submit', function (e) {
      e.preventDefault();
      var leeg = $$('[required]', planner).filter(function (el) { return !el.value.trim(); });
      if (leeg.length) { melding(planner, 'Vul nog even in: ' + leeg.map(function (el) { return el.name.toLowerCase(); }).join(', ') + '.'); leeg[0].focus(); return; }
      var tekst = 'Hallo Jachtwerf De Poort! Ik wil graag een boot huren.\n\n' + verzamel(planner).join('\n') + '\nIndicatie: ' + prijs.textContent;
      if (via() === 'mail') location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Aanvraag vaartocht via de website') + '&body=' + encodeURIComponent(tekst);
      else openWa(WA_VERHUUR, tekst);
      melding(planner, 'Je aanvraag staat klaar in ' + (via() === 'mail' ? 'je mailprogramma' : 'WhatsApp') + '. Verstuur hem daar, dan bevestigen we zo snel mogelijk.', true);
    });
  }

  /* ---------- vraagformulier: verhuur of werf ---------- */
  var vraag = $('[data-vraag]');
  if (vraag) {
    var onderwerp = $('[data-onderwerp]', vraag);
    var qo = new URLSearchParams(location.search).get('onderwerp');
    if (qo) $$('option', onderwerp).forEach(function (o) { if (o.textContent.toLowerCase() === qo.toLowerCase()) onderwerp.value = o.textContent; });
    var via2 = viaKnop(vraag);
    vraag.addEventListener('submit', function (e) {
      e.preventDefault();
      var leeg = $$('[required]', vraag).filter(function (el) { return !el.value.trim(); });
      if (leeg.length) { melding(vraag, 'Vul nog even in: ' + leeg.map(function (el) { return el.name.toLowerCase(); }).join(', ') + '.'); leeg[0].focus(); return; }
      var tekst = 'Hallo Jachtwerf De Poort!\n\n' + verzamel(vraag).join('\n');
      var nr = onderwerp.value === 'Verhuur' ? WA_VERHUUR : WA_WERF;
      if (via2() === 'mail') location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Vraag over ' + onderwerp.value.toLowerCase()) + '&body=' + encodeURIComponent(tekst);
      else openWa(nr, tekst);
      melding(vraag, 'Je bericht staat klaar in ' + (via2() === 'mail' ? 'je mailprogramma' : 'WhatsApp') + '. Verstuur het daar, dan reageren we zo snel mogelijk.', true);
    });
  }
})();
