/* GolfReede: site-eigen gedrag. motion.js doet reveals, menu, header en actiebalk. */
(function () {
  'use strict';

  /* ---------- tracer: lengte meten zodat de lijn precies tekent ---------- */
  document.querySelectorAll('.tracer path.spoor, .tracer path.spoor-gloed').forEach(function (p) {
    try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  /* ---------- lesvinder: les + personen = prijs ---------- */
  var TARIEF = {
    prive30: { naam: 'Privéles 30 minuten', min: 1, max: 1, prijs: function () { return 30; }, eenheid: 'voor 25 minuten effectieve lestijd' },
    prive60: { naam: 'Privéles 60 minuten', min: 1, max: 5, prijs: function (n) { return [0, 60, 75, 85, 95, 105][n]; }, eenheid: 'totaal, 55 minuten effectieve lestijd' },
    pakket5: { naam: 'Lespakket 5 lessen', min: 2, max: 4, prijs: function (n) { return 162.5 * n; }, eenheid: '€ 162,50 p.p., groepje van 2 tot 4' },
    pakket10: { naam: 'Lespakket 10 lessen', min: 2, max: 4, prijs: function (n) { return 300 * n; }, eenheid: '€ 300 p.p., groepje van 2 tot 4' },
    hcp54: { naam: 'HCP54-cursus, 12 lessen', min: 2, max: 4, prijs: function (n) { return 329 * n; }, eenheid: '€ 329 p.p., incl. regelexamen' },
    hcp54prive: { naam: 'HCP54-privécursus', min: 1, max: 1, prijs: null, eenheid: 'prijs in overleg met Tim' }
  };
  function euro(x) {
    var heel = Math.round(x * 100) / 100;
    var s = heel.toFixed(2).replace('.', ',');
    return '€ ' + s.replace(',00', '');
  }
  document.querySelectorAll('[data-lesvinder]').forEach(function (vinder) {
    var keuze = vinder.querySelector('select');
    var min = vinder.querySelector('[data-min]');
    var plus = vinder.querySelector('[data-plus]');
    var aantal = vinder.querySelector('[data-aantal]');
    var prijs = vinder.querySelector('[data-prijs]');
    var uitleg = vinder.querySelector('[data-uitleg]');
    var n = 1;
    function teken() {
      var t = TARIEF[keuze.value];
      if (!t) return;
      if (n < t.min) n = t.min;
      if (n > t.max) n = t.max;
      aantal.value = aantal.textContent = n;
      min.disabled = n <= t.min;
      plus.disabled = n >= t.max;
      prijs.value = prijs.textContent = t.prijs ? euro(t.prijs(n)) : 'In overleg';
      uitleg.textContent = t.eenheid;
    }
    keuze.addEventListener('change', teken);
    min.addEventListener('click', function () { n--; teken(); });
    plus.addEventListener('click', function () { n++; teken(); });
    teken();
  });

  /* ---------- FlightScope-scherm en slot: tekenen op scroll ---------- */
  var tekenaars = [].slice.call(document.querySelectorAll('[data-teken]'));
  if (tekenaars.length) {
    var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stand = function () {
      var h = window.innerHeight;
      tekenaars.forEach(function (el) {
        if (kalm) { el.style.setProperty('--teken', 1); return; }
        var r = el.getBoundingClientRect();
        /* 0 als de bovenkant onderin binnenkomt, 1 als het midden net boven het midden is */
        var p = (h - r.top) / (h * .5 + r.height * .5);
        el.style.setProperty('--teken', Math.max(0, Math.min(1, p)).toFixed(3));
      });
    };
    var bezig = false;
    window.addEventListener('scroll', function () {
      if (bezig) return; bezig = true;
      requestAnimationFrame(function () { bezig = false; stand(); });
    }, { passive: true });
    window.addEventListener('resize', stand);
    stand();
  }

  /* ---------- carrousel-pijlen (reviews op mobiel) ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (blok) {
    var rij = blok.querySelector('.rij-carrousel');
    blok.querySelectorAll('[data-schuif]').forEach(function (b) {
      b.addEventListener('click', function () {
        var kaart = rij.firstElementChild;
        var stap = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: stap * Number(b.getAttribute('data-schuif')), behavior: 'smooth' });
      });
    });
  });

  /* ---------- WhatsApp-widget ---------- */
  var wa = document.querySelector('[data-wa]');
  if (wa) {
    var knop = wa.querySelector('.wa-knop');
    var kaart = wa.querySelector('.wa-kaart');
    var zet = function (open) {
      kaart.hidden = !open;
      knop.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    knop.addEventListener('click', function () { zet(kaart.hidden); });
    wa.querySelector('.wa-sluit').addEventListener('click', function () { zet(false); knop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !kaart.hidden) zet(false); });
  }
  /* WhatsApp schuift omhoog als de actiebalk in beeld is */
  var actie = document.querySelector('[data-mobielcta]');
  if (actie && 'MutationObserver' in window) {
    new MutationObserver(function () {
      document.body.classList.toggle('actie-aan', actie.classList.contains('zichtbaar'));
    }).observe(actie, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- formulieren die als bericht vertrekken (cadeaubon, intake, contact) ---------- */
  document.querySelectorAll('[data-bericht]').forEach(function (form) {
    var kanaal = 'mail';
    form.querySelectorAll('[data-kanaal]').forEach(function (b) {
      b.addEventListener('click', function () { kanaal = b.getAttribute('data-kanaal'); });
    });
    form.querySelectorAll('input[type="range"]').forEach(function (r) {
      var o = r.parentElement.querySelector('output');
      var z = function () { if (o) o.textContent = r.value; };
      r.addEventListener('input', z); z();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var regels = [form.getAttribute('data-bericht'), ''];
      form.querySelectorAll('input, select, textarea').forEach(function (v) {
        if (!v.name || v.type === 'submit') return;
        if ((v.type === 'radio' || v.type === 'checkbox') && !v.checked) return;
        if (!String(v.value).trim()) return;
        regels.push(v.name + ': ' + v.value);
      });
      var tekst = regels.join('\n');
      var url = kanaal === 'wa'
        ? 'https://wa.me/31625083803?text=' + encodeURIComponent(tekst)
        : 'mailto:info@golfreede.nl?subject=' + encodeURIComponent(form.getAttribute('data-bericht')) + '&body=' + encodeURIComponent(tekst);
      window.open(url, kanaal === 'wa' ? '_blank' : '_self');
      var m = form.querySelector('.form-melding');
      if (m) m.hidden = false;
    });
  });

  /* ---------- lange lijsten op mobiel inklappen (fail-open: open in HTML) ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('[data-mobiel-dicht]').forEach(function (d) { d.removeAttribute('open'); });
  }
})();
