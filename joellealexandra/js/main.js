/* Joëlle Alexandra Interiors: site-eigen gedrag. Alles fail-open: zonder dit script staat er een complete pagina. */
(function () {
  'use strict';
  var kalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = matchMedia('(pointer: fine)').matches;

  /* Warme lichtplek in de hero die de muis volgt */
  var hero = document.querySelector('.hero-open');
  if (hero && muis && !kalm) {
    var tx = 70, ty = 40, x = 70, y = 40, raf = null;
    var loop = function () {
      x += (tx - x) * .08; y += (ty - y) * .08;
      hero.style.setProperty('--lx', x.toFixed(2) + '%');
      hero.style.setProperty('--ly', y.toFixed(2) + '%');
      raf = (Math.abs(tx - x) > .1 || Math.abs(ty - y) > .1) ? requestAnimationFrame(loop) : null;
    };
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }

  /* De dimmer: gaat bij binnenkomst vanzelf naar de avond, daarna is hij van de bezoeker */
  var dimmer = document.querySelector('[data-dimmer]');
  var schuif = document.querySelector('[data-schuif]');
  var regel = document.querySelector('[data-dimmer-regel]');
  if (dimmer && schuif) {
    var aangeraakt = false;
    var zet = function (w) {
      dimmer.style.setProperty('--t', (w / 100).toFixed(3));
      schuif.setAttribute('aria-valuetext', w < 34 ? 'Daglicht' : w < 70 ? 'Schemering' : 'Avond');
      if (regel) regel.textContent = w < 34 ? 'Overdag draait het om materiaal en ruimte: daglicht brengt de steen en het stucwerk tot leven.' : w < 70 ? 'Bij schemering nemen de hanglampen het over. De ruimte wordt kleiner en intiemer.' : 'In de avond dragen de lampen, de nissen en het licht onder de bar de hele sfeer.';
    };
    var stop = function () { aangeraakt = true; };
    schuif.addEventListener('input', function () { stop(); zet(+schuif.value); });
    schuif.addEventListener('pointerdown', stop);
    schuif.addEventListener('keydown', stop);
    zet(+schuif.value);
    if (!kalm && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        io.disconnect();
        var start = performance.now(), van = 0, naar = 88, duur = 3200;
        var stap = function (nu) {
          if (aangeraakt) return;
          var p = Math.min(1, (nu - start) / duur), e = p * p * (3 - 2 * p), w = van + (naar - van) * e;
          schuif.value = Math.round(w); zet(w);
          if (p < 1) requestAnimationFrame(stap);
        };
        requestAnimationFrame(stap);
      }, { threshold: .55 });
      schuif.value = 0; zet(0);
      io.observe(dimmer);
    }
  }

  /* Reviews: pijlen op mobiel */
  document.querySelectorAll('[data-pijlen]').forEach(function (p) {
    var rij = document.querySelector(p.getAttribute('data-pijlen'));
    if (!rij) return;
    p.querySelectorAll('button').forEach(function (b, i) {
      b.addEventListener('click', function () { rij.scrollBy({ left: (i ? 1 : -1) * rij.clientWidth * .86, behavior: kalm ? 'auto' : 'smooth' }); });
    });
  });

  /* Projecten filteren */
  var filter = document.querySelector('[data-filter]');
  if (filter) {
    var kaarten = [].slice.call(document.querySelectorAll('[data-soort]'));
    filter.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        filter.querySelectorAll('button').forEach(function (a) { a.setAttribute('aria-pressed', a === b ? 'true' : 'false'); });
        kaarten.forEach(function (k) { k.hidden = b.dataset.f !== 'alles' && k.dataset.soort !== b.dataset.f; });
      });
    });
  }

  /* Lichtbak voor de projectfoto's */
  var bak = document.querySelector('[data-lichtbak]');
  if (bak && bak.showModal) {
    var knoppen = [].slice.call(document.querySelectorAll('[data-foto]'));
    var beeld = bak.querySelector('img'), nu = 0;
    var toon = function (i) {
      nu = (i + knoppen.length) % knoppen.length;
      beeld.src = knoppen[nu].dataset.foto;
      beeld.alt = knoppen[nu].querySelector('img').alt;
    };
    knoppen.forEach(function (k, i) { k.addEventListener('click', function () { toon(i); bak.showModal(); }); });
    bak.querySelector('.lb-sluit').addEventListener('click', function () { bak.close(); });
    bak.querySelector('.lb-vorig').addEventListener('click', function () { toon(nu - 1); });
    bak.querySelector('.lb-volgend').addEventListener('click', function () { toon(nu + 1); });
    bak.addEventListener('click', function (e) { if (e.target === bak || e.target.classList.contains('lichtbak-binnen')) bak.close(); });
    bak.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') toon(nu - 1); if (e.key === 'ArrowRight') toon(nu + 1); });
  }

  /* Op mobiel verschijnt de WhatsApp-knop pas na de hero, zodat hij geen knop afdekt */
  var kijk = function () { document.body.classList.toggle('voorbij-hero', scrollY > innerHeight * .55); };
  addEventListener('scroll', kijk, { passive: true }); kijk();

  /* WhatsApp-kaartje */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var waZet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    waKnop.addEventListener('click', function () { waZet(waKaart.hidden); });
    var dicht = document.querySelector('[data-wa-sluit]');
    if (dicht) dicht.addEventListener('click', function () { waZet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') waZet(false); });
  }

  /* Formulieren: bouwen een net bericht en openen de mailclient of WhatsApp */
  document.querySelectorAll('[data-form]').forEach(function (form) {
    var param = new URLSearchParams(location.search).get('onderwerp');
    if (param && form.onderwerp) [].forEach.call(form.onderwerp.options, function (o) { if (o.value === param) form.onderwerp.value = param; });
    var via = 'mail';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true;
      form.querySelectorAll('[required]').forEach(function (v) {
        var fout = v.parentElement.querySelector('.fout');
        var leeg = !v.value.trim();
        if (fout) fout.hidden = !leeg;
        v.setAttribute('aria-invalid', leeg ? 'true' : 'false');
        if (leeg && goed) { v.focus(); goed = false; }
      });
      if (!goed) return;
      var regels = [form.dataset.intro, ''], gezien = {};
      [].forEach.call(form.elements, function (v) {
        if (!v.name || v.type === 'submit' || gezien[v.name]) return;
        var w = '';
        if (v.type === 'checkbox' || v.type === 'radio') {
          gezien[v.name] = 1;
          w = [].filter.call(form.querySelectorAll('[name="' + v.name + '"]'), function (x) { return x.checked; }).map(function (x) { return x.value; }).join(', ');
        } else { w = v.value.trim(); }
        if (w) regels.push((v.dataset.kop || v.name) + ': ' + w);
      });
      var t = regels.join('\n');
      if (via === 'whatsapp') window.open('https://wa.me/31624959000?text=' + encodeURIComponent(t), '_blank', 'noopener');
      else location.href = 'mailto:info@joellealexandra.nl?subject=' + encodeURIComponent(form.dataset.onderwerp) + '&body=' + encodeURIComponent(t);
      var b = form.querySelector('.bevestiging');
      if (b) b.hidden = false;
    });
  });
})();
