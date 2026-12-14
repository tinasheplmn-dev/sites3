/* Gastrobar 6: site-eigen gedrag. Motion (reveals, header, menu, parallax) zit in motion.js.
   Hier: de openstatus-chip, de Experience-kiezer, de gangenteller en het mobiele menu sluiten. */
(function () {
  'use strict';

  /* ---------- openingstijden (Europe/Amsterdam) ----------
     Zondag = 0. Sluiting na middernacht hoort bij de dag ervoor. */
  var TIJDEN = {
    0: { open: '14:00', dicht: '24:00' },
    1: { open: '16:00', dicht: '25:00' },
    2: null,
    3: { open: '16:00', dicht: '25:00' },
    4: { open: '16:00', dicht: '25:00' },
    5: { open: '15:00', dicht: '25:00' },
    6: { open: '14:00', dicht: '25:00' },
  };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

  function nuInAmsterdam() {
    try {
      var f = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
      var delen = {};
      f.formatToParts(new Date()).forEach(function (p) { delen[p.type] = p.value; });
      var dag = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'].indexOf(delen.weekday.replace('.', '').slice(0, 2));
      return { dag: dag < 0 ? new Date().getDay() : dag, min: parseInt(delen.hour, 10) * 60 + parseInt(delen.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { dag: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function minuten(t) { var s = t.split(':'); return parseInt(s[0], 10) * 60 + parseInt(s[1], 10); }
  function toon(t) { var m = minuten(t) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); }

  function openStatus() {
    var nu = nuInAmsterdam();
    var vandaag = TIJDEN[nu.dag];
    var gisteren = TIJDEN[(nu.dag + 6) % 7];
    /* nog open van gisteren (na middernacht) */
    if (gisteren && nu.min + 1440 < minuten(gisteren.dicht)) return { open: true, tekst: 'Nu geopend, tot ' + toon(gisteren.dicht) + ' uur' };
    if (vandaag) {
      if (nu.min >= minuten(vandaag.open) && nu.min < minuten(vandaag.dicht)) return { open: true, tekst: 'Nu geopend, tot ' + toon(vandaag.dicht) + ' uur' };
      if (nu.min < minuten(vandaag.open)) return { open: false, tekst: 'Vandaag open vanaf ' + toon(vandaag.open) + ' uur' };
    }
    /* vandaag dicht of al gesloten: zoek de volgende open dag */
    for (var i = 1; i <= 7; i++) {
      var d = (nu.dag + i) % 7;
      if (TIJDEN[d]) return { open: false, tekst: (vandaag ? 'Vandaag gesloten, ' : 'Vandaag gesloten, ') + (i === 1 ? 'morgen' : DAGEN[d]) + ' weer open vanaf ' + toon(TIJDEN[d].open) + ' uur' };
    }
    return null;
  }
  document.querySelectorAll('[data-open-status]').forEach(function (chip) {
    var s = openStatus();
    if (!s) return;
    chip.innerHTML = '<span class="stip' + (s.open ? '' : ' dicht') + '" aria-hidden="true"></span> ' + s.tekst;
  });

  /* ---------- Experience-kiezer ---------- */
  var tabs = document.querySelector('[data-exp-tabs]');
  if (tabs) {
    var gangen = 4, prijs = 59.5, wijn = 5;
    var euro = function (n) { return '€ ' + n.toFixed(2).replace('.', ','); };
    var prijsEl = document.querySelector('[data-exp-prijs]');
    var gangenEl = document.querySelector('[data-exp-gangen]');
    var totaalEl = document.querySelector('[data-exp-totaal]');
    var beelden = document.querySelectorAll('[data-exp-beeld]');
    var wijnWrap = document.querySelector('[data-exp-wijn]');
    var werkBij = function () {
      prijsEl.textContent = euro(prijs);
      prijsEl.classList.remove('pop'); void prijsEl.offsetWidth; prijsEl.classList.add('pop');
      gangenEl.textContent = gangen;
      totaalEl.textContent = euro(prijs + gangen * wijn);
      beelden.forEach(function (img) { img.classList.toggle('actief', img.dataset.expBeeld === String(gangen)); });
    };
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gangen]');
      if (!b) return;
      gangen = parseInt(b.dataset.gangen, 10);
      prijs = parseFloat(b.dataset.prijs);
      tabs.querySelectorAll('.gang-tab').forEach(function (t) { t.setAttribute('aria-pressed', String(t === b)); });
      werkBij();
    });
    if (wijnWrap) wijnWrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-wijn]');
      if (!b) return;
      wijn = parseFloat(b.dataset.wijn);
      wijnWrap.querySelectorAll('.wijn-optie').forEach(function (t) { t.setAttribute('aria-pressed', String(t === b)); });
      werkBij();
    });
    werkBij();
  }

  /* ---------- de avond: het beeld en het cijfer lopen mee met de stap in beeld,
     de gouden lijn vult traploos met het scrollen ---------- */
  var avond = document.querySelector('[data-avond]');
  if (avond) {
    var lijst = avond.querySelector('.avond-stappen');
    var stappen = [].slice.call(avond.querySelectorAll('.stap'));
    var fotos = avond.querySelectorAll('.avond-fotos img');
    var cijfers = avond.querySelectorAll('.avond-cijfer span');
    var huidig = -1;
    var zet = function (i) {
      if (i === huidig) return;
      huidig = i;
      fotos.forEach(function (f, k) { f.classList.toggle('aan', k === i); });
      cijfers.forEach(function (c, k) { c.classList.toggle('aan', k === i); });
      stappen.forEach(function (s, k) { s.classList.toggle('actief', k === i); s.classList.toggle('geweest', k < i); });
    };
    var bezig = false;
    var meet = function () {
      bezig = false;
      /* de lijn loopt tot 62% van de schermhoogte; een stap gaat aan zodra de lijn zijn punt raakt */
      var grens = window.innerHeight * 0.62;
      var r = lijst.getBoundingClientRect();
      var p = r.height ? (grens - r.top) / r.height : 0;
      lijst.style.setProperty('--avond-p', Math.max(0, Math.min(1, p)).toFixed(4));
      var beste = 0;
      stappen.forEach(function (s, k) {
        var punt = s.querySelector('.stap-nr').getBoundingClientRect();
        if (punt.top + punt.height / 2 <= grens) beste = k;
      });
      zet(beste);
    };
    var vraag = function () { if (!bezig) { bezig = true; requestAnimationFrame(meet); } };
    window.addEventListener('scroll', vraag, { passive: true });
    window.addEventListener('resize', vraag, { passive: true });
    window.addEventListener('load', vraag);
    meet();
  }

  /* ---------- mobiel menu: sluitknop ---------- */
  var sluit = document.querySelector('[data-menu-sluit]');
  var menuknop = document.querySelector('[data-menuknop]');
  if (sluit && menuknop) sluit.addEventListener('click', function () { menuknop.click(); });

  /* ---------- reserveren-link in de actiebalk en nav: paneel opent (zie reserveer.js) ---------- */
})();
