/* Nafaas: site-eigen laag bovenop motion.js.
   1. Live openstatus (fail-open: zonder JavaScript staat de vaste tijdenregel)
   2. De mezze-tafel: het signatuur-blok op de homepage
   3. Footer-vouwen op mobiel */

/* ---------- 1. openstatus ---------- */
/* Bron: Google-profiel (28-09-2026): ma gesloten, di 15.30-21.30, wo t/m zo 15.00-21.30 */
(function () {
  'use strict';
  var els = document.querySelectorAll('[data-open-status]');
  if (!els.length) return;
  var TIJDEN = { 0: [15, 21.5], 1: null, 2: [15.5, 21.5], 3: [15, 21.5], 4: [15, 21.5], 5: [15, 21.5], 6: [15, 21.5] };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function uurTekst(u) { var h = Math.floor(u), m = Math.round((u - h) * 60); return h + '.' + (m < 10 ? '0' + m : m); }
  var nu = new Date();
  var dag = nu.getDay();
  var uur = nu.getHours() + nu.getMinutes() / 60;
  var vandaag = TIJDEN[dag];
  var tekst, kleur;
  if (vandaag && uur >= vandaag[0] && uur < vandaag[1]) {
    tekst = 'Nu geopend, tot ' + uurTekst(vandaag[1]) + ' uur'; kleur = '#4fbf6e';
  } else if (vandaag && uur < vandaag[0]) {
    tekst = 'Vandaag geopend vanaf ' + uurTekst(vandaag[0]) + ' uur'; kleur = '#4fbf6e';
  } else {
    var d = new Date(nu); d.setDate(d.getDate() + 1);
    while (!TIJDEN[d.getDay()]) d.setDate(d.getDate() + 1);
    var morgen = new Date(nu); morgen.setDate(morgen.getDate() + 1);
    var wanneer = d.toDateString() === morgen.toDateString() ? 'morgen' : DAGEN[d.getDay()];
    tekst = 'Vandaag gesloten, ' + wanneer + ' open vanaf ' + uurTekst(TIJDEN[d.getDay()][0]);
    kleur = '#e07a6a';
  }
  els.forEach(function (el) {
    el.innerHTML = '<span class="stip" aria-hidden="true" style="background:' + kleur + '"></span> ' + tekst;
  });
})();

/* ---------- 2. de mezze-tafel ---------- */
(function () {
  'use strict';
  var wrap = document.querySelector('[data-mezze]');
  if (!wrap) return;
  var knoppen = wrap.querySelectorAll('[data-mezze-item]');
  var tafel = wrap.querySelector('[data-tafel]');
  var leeg = wrap.querySelector('[data-tafel-leeg]');
  var totaalEl = wrap.querySelector('[data-tafel-totaal]');
  var bestelKnop = wrap.querySelector('[data-mezze-bestel]');
  var teller = wrap.querySelector('[data-mezze-teller]');
  var MAX = 6;
  var gekozen = [];
  var euro = function (n) { return '€ ' + n.toFixed(2).replace('.', ','); };

  /* zes vaste plekken op het ronde tafelblad, in procenten */
  var PLEKKEN = [[50, 28], [72, 42], [66, 70], [36, 72], [28, 44], [50, 52]];

  function teken() {
    tafel.querySelectorAll('.schaaltje').forEach(function (s) {
      if (gekozen.indexOf(s.dataset.id) === -1) { s.classList.remove('op'); setTimeout(function () { s.remove(); }, 400); }
    });
    gekozen.forEach(function (id, i) {
      var s = tafel.querySelector('.schaaltje[data-id="' + id + '"]');
      var knop = wrap.querySelector('[data-mezze-item="' + id + '"]');
      if (!s) {
        s = document.createElement('div');
        s.className = 'schaaltje'; s.dataset.id = id;
        s.innerHTML = '<svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#' + (knop.dataset.ikoon || 'i-bord') + '"/></svg>' +
          '<span class="naam">' + knop.dataset.naam + '</span><span class="prijs">' + euro(parseFloat(knop.dataset.prijs)) + '</span>';
        tafel.appendChild(s);
        requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.add('op'); }); });
      }
      s.style.left = PLEKKEN[i][0] + '%'; s.style.top = PLEKKEN[i][1] + '%';
    });
    var som = gekozen.reduce(function (t, id) { return t + parseFloat(wrap.querySelector('[data-mezze-item="' + id + '"]').dataset.prijs); }, 0);
    leeg.hidden = gekozen.length > 0;
    totaalEl.hidden = gekozen.length === 0;
    totaalEl.textContent = gekozen.length + (gekozen.length === 1 ? ' schaaltje · ' : ' schaaltjes · ') + euro(som);
    totaalEl.classList.remove('pop'); void totaalEl.offsetWidth; totaalEl.classList.add('pop');
    if (teller) teller.textContent = gekozen.length + ' van ' + MAX;
    bestelKnop.disabled = gekozen.length === 0;
    bestelKnop.textContent = gekozen.length ? 'Zet deze ' + gekozen.length + ' op je bestelling' : 'Zet ze op je bestelling';
  }

  knoppen.forEach(function (k) {
    k.addEventListener('click', function () {
      var id = k.dataset.mezzeItem;
      var i = gekozen.indexOf(id);
      if (i > -1) { gekozen.splice(i, 1); k.setAttribute('aria-pressed', 'false'); }
      else {
        if (gekozen.length >= MAX) { k.classList.add('schud'); setTimeout(function () { k.classList.remove('schud'); }, 400); return; }
        gekozen.push(id); k.setAttribute('aria-pressed', 'true');
      }
      teken();
    });
  });

  bestelKnop.addEventListener('click', function () {
    if (!gekozen.length) return;
    /* in het mandje van het bestelsysteem zetten (zelfde toestel), dan naar de bestelpagina */
    var mand = {};
    try { mand = JSON.parse(localStorage.getItem('nafaas-mand') || '{}'); } catch (e) { mand = {}; }
    gekozen.forEach(function (id) { mand[id] = Math.min(20, (mand[id] || 0) + 1); });
    try { localStorage.setItem('nafaas-mand', JSON.stringify(mand)); } catch (e) {}
    location.href = 'bestellen.html#mandje';
  });
  teken();
})();

/* ---------- 3. footer-vouwen op mobiel ---------- */
(function () {
  'use strict';
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('footer .voet-vouw').forEach(function (d) { d.open = false; });
  }
})();
