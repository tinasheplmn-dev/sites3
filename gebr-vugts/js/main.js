/* Gebr. Vugts: site-eigen gedrag. Alles fail-open: zonder dit script staat
   het eerste projectbeeld er, is de wand al glad en zijn alle lagen leesbaar. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Panorama: wisselende projecten ---------- */
  var dias = [].slice.call(document.querySelectorAll('[data-dia]'));
  if (dias.length > 1) {
    var nu = 0, klok = null;
    var link = document.querySelector('[data-dia-link]');
    var titel = document.querySelector('[data-dia-titel]');
    var aantal = document.querySelector('[data-dia-aantal]');
    var toon = function (n) {
      nu = (n + dias.length) % dias.length;
      dias.forEach(function (d, i) { d.classList.toggle('aan', i === nu); });
      var d = dias[nu];
      if (link) link.href = d.getAttribute('data-url');
      if (titel) titel.textContent = d.getAttribute('data-titel') + ', ' + d.getAttribute('data-plaats');
      if (aantal) aantal.textContent = d.getAttribute('data-aantal');
    };
    var start = function () { if (!kalm) { clearInterval(klok); klok = setInterval(function () { toon(nu + 1); }, 6000); } };
    document.querySelectorAll('[data-dia-stap]').forEach(function (k) {
      k.addEventListener('click', function () { toon(nu + Number(k.getAttribute('data-dia-stap'))); start(); });
    });
    start();
  }

  /* ---------- Strijk de wand glad ----------
     --strijk-p loopt van 0 tot 1 terwijl de plakkende sectie in beeld staat.
     De vier lagen worden "klaar" naarmate de spaan verder is. */
  var strijk = document.querySelector('[data-strijk]');
  if (strijk) {
    var lagen = [].slice.call(strijk.querySelectorAll('[data-laag]'));
    var zet = function (p) {
      strijk.style.setProperty('--strijk-p', p.toFixed(4));
      var fase = Math.max(1, Math.min(4, Math.ceil(p * 4)));
      strijk.setAttribute('data-fase', String(Math.max(1, fase)));
      lagen.forEach(function (l, i) { l.classList.toggle('klaar', i < fase); });
    };
    if (kalm) {
      zet(1);
    } else {
      var bezig = false;
      var meet = function () {
        bezig = false;
        var r = strijk.getBoundingClientRect();
        var ruimte = r.height - window.innerHeight;
        var p = ruimte > 0 ? -r.top / ruimte : 1;
        zet(Math.max(0, Math.min(1, p)));
      };
      var vraag = function () { if (!bezig) { bezig = true; requestAnimationFrame(meet); } };
      window.addEventListener('scroll', vraag, { passive: true });
      window.addEventListener('resize', vraag, { passive: true });
      meet();
    }
  }

  /* ---------- Waterpas: de luchtbel komt tot rust als de strook in beeld komt ---------- */
  document.querySelectorAll('.bewijs').forEach(function (b) {
    if (!('IntersectionObserver' in window)) { b.classList.add('in'); return; }
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { b.classList.add('in'); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(b);
  });

  /* ---------- Projectfilter ---------- */
  var filter = document.querySelector('[data-filter]');
  if (filter) {
    var knoppen = [].slice.call(filter.querySelectorAll('button'));
    var kaarten = [].slice.call(document.querySelectorAll('.project[data-plaats]'));
    knoppen.forEach(function (k) {
      k.addEventListener('click', function () {
        var plaats = k.getAttribute('data-plaats');
        knoppen.forEach(function (x) { x.setAttribute('aria-pressed', String(x === k)); });
        kaarten.forEach(function (c) { c.hidden = !!plaats && c.getAttribute('data-plaats').indexOf(plaats) !== 0; });
      });
    });
  }

  /* ---------- Carrousel-pijlen (mobiel) ---------- */
  document.querySelectorAll('[data-schuif]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var rij = knop.closest('section').querySelector('[data-carrousel]');
      if (!rij) return;
      var kaart = rij.querySelector('figure');
      var stap = kaart ? kaart.getBoundingClientRect().width + 16 : rij.clientWidth * 0.8;
      rij.scrollBy({ left: stap * Number(knop.getAttribute('data-schuif')), behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-jaar]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Offerteformulier: bouwt een nette mail op ---------- */
  var form = document.querySelector('[data-offerte]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true;
      ['project', 'naam', 'telefoon'].forEach(function (id) {
        var veld = form.querySelector('#' + id);
        var fout = veld.parentNode.querySelector('.fout');
        var leeg = !veld.value.trim();
        if (fout) fout.hidden = !leeg;
        veld.setAttribute('aria-invalid', leeg ? 'true' : 'false');
        if (leeg && goed) { veld.focus(); goed = false; }
      });
      if (!goed) return;
      var w = function (n) { var v = form.querySelector('[name="' + n + '"]'); return v ? v.value.trim() : ''; };
      var werk = [].slice.call(form.querySelectorAll('[name="werk"]:checked')).map(function (c) { return c.value; });
      var regels = [
        'Beste Gebr. Vugts,', '', 'Graag ontvang ik een offerte voor het volgende project.', '',
        'Project of locatie: ' + w('project'),
        'Verwachte start: ' + (w('start') || 'nog niet bekend'),
        'Werkzaamheden: ' + (werk.length ? werk.join(', ') : 'nog niet ingevuld'),
        'Toelichting: ' + (w('toelichting') || '-'), '',
        'Naam: ' + w('naam'),
        'Bedrijf: ' + (w('bedrijf') || '-'),
        'Telefoon of e-mail: ' + w('telefoon'),
      ];
      window.location.href = 'mailto:info@gebr-vugts.nl?subject=' + encodeURIComponent('Offerteaanvraag: ' + w('project')) + '&body=' + encodeURIComponent(regels.join('\n'));
      var bev = form.querySelector('[data-bevestiging]');
      if (bev) { bev.classList.add('zichtbaar'); bev.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  }
})();
