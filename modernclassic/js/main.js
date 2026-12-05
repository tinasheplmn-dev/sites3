/* Modern Classic: site-eigen gedrag bovenop motion.js.
   - de snaren (signatuur): tokkel ze met muis of vinger, ze trillen na en dempen uit
   - formulieren: versturen naar /api/<soort>, terugval naar e-mail
   - carrousels: pijlknoppen bij scroll-snap rijen
   Alles fail-open: zonder dit script staat er gewoon een complete site. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero-video: niet afspelen bij minder beweging of databesparing ---------- */
  var video = document.querySelector('[data-herovideo]');
  if (video) {
    var zuinig = navigator.connection && navigator.connection.saveData;
    if (kalm || zuinig) { video.removeAttribute('autoplay'); video.pause(); video.preload = 'none'; }
    else { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  }

  /* ---------- de snaren ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('[data-snaren]').forEach(function (zone) {
    var klein = zone.classList.contains('snaren-klein');
    var aantal = 6;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('preserveAspectRatio', 'none');
    zone.appendChild(svg);
    var snaren = [];
    var B = 0, H = 0, marge = klein ? 0 : 28;

    for (var i = 0; i < aantal; i++) {
      var pad = document.createElementNS(NS, 'path');
      /* hoge E bovenaan dun en blank, lage E onderaan dik en gewonden */
      var dik = 1 + i * 0.55;
      pad.setAttribute('class', 's ' + (i >= 3 ? 's-gewonden' : 's-blank'));
      pad.setAttribute('stroke-width', dik.toFixed(2));
      svg.appendChild(pad);
      snaren.push({ el: pad, y: 0, amp: 0, x: 0.5, t: 0, freq: 26 - i * 2.2, dik: dik });
    }

    function meet() {
      var r = zone.getBoundingClientRect();
      B = r.width; H = r.height;
      svg.setAttribute('viewBox', '0 0 ' + B + ' ' + H);
      snaren.forEach(function (s, i) {
        var boven = klein ? 12 : 16, onder = klein ? 12 : 16;
        s.y = boven + (H - boven - onder) * (i / (aantal - 1));
      });
      teken(0);
    }

    function teken(nu) {
      var bezig = false;
      snaren.forEach(function (s) {
        var uit = 0;
        if (s.amp > 0.05) {
          var dt = (nu - s.t) / 1000;
          var demp = Math.exp(-dt * 2.6);
          uit = s.amp * demp * Math.sin(dt * s.freq * Math.PI * 2 / 2.2);
          if (s.amp * demp < 0.05) s.amp = 0; else bezig = true;
        }
        var x0 = marge, x1 = B, cx = marge + (B - marge) * s.x;
        /* twee kwadratische krommen: een buik op de plek waar getokkeld is */
        s.el.setAttribute('d', 'M' + x0 + ' ' + s.y + ' Q ' + ((x0 + cx) / 2) + ' ' + (s.y + uit) + ' ' + cx + ' ' + (s.y + uit) + ' Q ' + ((cx + x1) / 2) + ' ' + (s.y + uit) + ' ' + x1 + ' ' + s.y);
      });
      return bezig;
    }

    var loopt = false, laatsteFrame = 0;
    function lus(nu) {
      laatsteFrame = performance.now();
      if (teken(nu)) requestAnimationFrame(lus); else loopt = false;
    }
    function tokkel(s, x, kracht) {
      if (kalm) return;
      s.x = Math.min(0.9, Math.max(0.1, x));
      s.amp = Math.min(klein ? 9 : 16, kracht) * (Math.random() < 0.5 ? -1 : 1);
      s.t = performance.now();
      /* start de lus opnieuw als hij stilstaat, ook als een vorige frame nooit kwam (tab op de achtergrond) */
      if (!loopt || performance.now() - laatsteFrame > 250) { loopt = true; laatsteFrame = performance.now(); requestAnimationFrame(lus); }
    }

    /* muis of vinger die een snaar kruist, tokkelt hem */
    var vorigeY = null, vorigeX = null;
    zone.addEventListener('pointermove', function (e) {
      var r = zone.getBoundingClientRect();
      var y = e.clientY - r.top, x = (e.clientX - r.left - marge) / (B - marge);
      if (vorigeY !== null) {
        var snelheid = Math.abs(y - vorigeY) + Math.abs((x - vorigeX) * B) * 0.2;
        snaren.forEach(function (s) {
          if ((vorigeY - s.y) * (y - s.y) <= 0 && vorigeY !== y) tokkel(s, x, 4 + snelheid * 0.5);
        });
      }
      vorigeY = y; vorigeX = x;
    });
    zone.addEventListener('pointerleave', function () { vorigeY = null; });
    zone.addEventListener('pointerdown', function (e) {
      var r = zone.getBoundingClientRect();
      var y = e.clientY - r.top, x = (e.clientX - r.left - marge) / (B - marge);
      snaren.forEach(function (s, i) { if (Math.abs(s.y - y) < 14) tokkel(s, x, 12); });
    });

    /* een akkoord aanslaan zodra de snaren in beeld komen (ook op telefoons) */
    function akkoord() {
      snaren.forEach(function (s, i) { setTimeout(function () { tokkel(s, 0.32 + i * 0.03, klein ? 6 : 11 - i); }, i * 55); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (items) {
        items.forEach(function (it) { if (it.isIntersecting) { akkoord(); } });
      }, { threshold: 0.9 });
      io.observe(zone);
    }
    window.addEventListener('resize', meet);
    meet();
  });

  /* ---------- carrousels: pijlknoppen ---------- */
  document.querySelectorAll('[data-schuif]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var sectie = knop.closest('section');
      var rij = sectie && sectie.querySelector('[data-carrousel]');
      if (!rij) return;
      var kaart = rij.firstElementChild;
      var stap = kaart ? kaart.getBoundingClientRect().width + 16 : rij.clientWidth * 0.8;
      rij.scrollBy({ left: stap * Number(knop.dataset.schuif), behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- vragen: op mobiel alleen de eerste open ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('.vragen details').forEach(function (d, i) { if (i > 0) d.open = false; });
  }

  /* ---------- formulieren vooraf invullen vanuit de link ---------- */
  var zoek = new URLSearchParams(location.search);
  if (zoek.get('instrument')) {
    var keuze = document.querySelector('input[data-slug="' + zoek.get('instrument') + '"]');
    if (keuze) keuze.checked = true;
  }
  if (zoek.get('onderwerp')) {
    var sel = document.querySelector('select[name="onderwerp"]');
    if (sel) [].forEach.call(sel.options, function (o) { if (o.value === zoek.get('onderwerp')) sel.value = o.value; });
  }

  /* ---------- formulieren versturen ---------- */
  var MAIL = 'admin@modernclassic.nl';
  document.querySelectorAll('form[data-aanvraag]').forEach(function (form) {
    var soort = form.getAttribute('data-aanvraag');
    function fout(veld, tekst) {
      var wrap = veld.closest('.veld');
      wrap.classList.add('ongeldig');
      var p = wrap.querySelector('.fout');
      if (!p) { p = document.createElement('p'); p.className = 'fout'; wrap.appendChild(p); }
      p.textContent = tekst;
    }
    form.addEventListener('input', function (e) {
      var wrap = e.target.closest('.veld');
      if (wrap) { wrap.classList.remove('ongeldig'); var p = wrap.querySelector('.fout'); if (p) p.remove(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (v) {
        if (!v.value.trim()) { fout(v, 'Vul dit veld even in.'); ok = false; }
        else if (v.type === 'email' && !/^\S+@\S+\.\S+$/.test(v.value)) { fout(v, 'Dit lijkt geen geldig e-mailadres.'); ok = false; }
        else if (v.type === 'tel' && v.value.replace(/\D/g, '').length < 10) { fout(v, 'Vul een telefoonnummer van 10 cijfers in.'); ok = false; }
      });
      if (!ok) { var eerste = form.querySelector('.ongeldig input, .ongeldig textarea'); if (eerste) eerste.focus(); return; }
      var knop = form.querySelector('button[type="submit"]');
      knop.disabled = true;
      var data = new FormData(form);
      var heeftBestand = [].some.call(form.querySelectorAll('input[type="file"]'), function (f) { return f.files && f.files.length; });
      var opties = heeftBestand ? { method: 'POST', body: data } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(data)) };
      fetch('/api/' + soort, opties).then(function (r) {
        if (!r.ok) throw new Error('server');
        klaar();
      }).catch(function () {
        /* geen server (statische host): open de mail met alles ingevuld */
        var regels = [];
        data.forEach(function (v, k) { if (typeof v === 'string' && v) regels.push(k + ': ' + v); });
        var onderwerp = { proefles: 'Aanvraag gratis proefles', reparatie: 'Aanvraag reparatie', bericht: 'Vraag via de website' }[soort] || 'Bericht via de website';
        location.href = 'mailto:' + (soort === 'reparatie' ? 'jeroen@modernclassic.nl' : MAIL) + '?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n'));
        klaar();
      });
      function klaar() {
        form.hidden = true;
        var bedankt = form.parentElement.querySelector('.bedankt');
        if (bedankt) { bedankt.hidden = false; bedankt.setAttribute('tabindex', '-1'); bedankt.focus(); }
      }
    });
  });
})();
