/* Kaylash gedeelde interactie & motion
   Signatuur: vloeiende zijde (canvas), knipoog-opening, tekenende
   wimperwaaiers, zachte reveals. Progressive enhancement: alles
   werkt ook zonder JS; effecten staan uit bij reduced motion en
   in capture-context (webdriver / verborgen tab) zodat SEO en
   screenshots de volledige inhoud zien. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capture = navigator.webdriver || document.visibilityState === 'hidden';
  if (capture) document.body.classList.add('capture');

  /* ---------- zijde-achtergrond ---------- */
  (function zijde() {
    var canvas = document.getElementById('zijde');
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext('2d');
    var W, H, DPRSCHAAL = 0.14; // lage resolutie + CSS-blur = vloeiende zijde, goedkoop
    var muis = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 };
    var mobiel = window.matchMedia('(max-width: 768px)').matches;

    function maat() {
      W = canvas.width = Math.max(120, Math.round(window.innerWidth * DPRSCHAAL));
      H = canvas.height = Math.max(120, Math.round(window.innerHeight * DPRSCHAAL));
    }
    maat();
    window.addEventListener('resize', maat);

    if (!mobiel) {
      window.addEventListener('pointermove', function (e) {
        muis.tx = e.clientX / window.innerWidth;
        muis.ty = e.clientY / window.innerHeight;
      }, { passive: true });
    }

    // zachte plooien: drijvende gradientvelden in merk-tinten
    var velden = [
      { k: '#F2E7D0', r: 0.85, sx: 0.00021, sy: 0.00017, px: 0.2, py: 0.25, a: 0.9 },
      { k: '#EADCBE', r: 0.7, sx: 0.00016, sy: 0.00023, px: 0.85, py: 0.2, a: 0.75 },
      { k: '#EFDFD3', r: 0.75, sx: 0.00019, sy: 0.00014, px: 0.75, py: 0.85, a: 0.7 },  // blush
      { k: '#F6F0E1', r: 0.9, sx: 0.00013, sy: 0.0002, px: 0.15, py: 0.8, a: 0.95 },
      { k: '#E3D2AC', r: 0.5, sx: 0.00024, sy: 0.00019, px: 0.5, py: 0.5, a: 0.55 }     // champagne-hart
    ];

    var laatste = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (t - laatste < 33) return; // ~30 fps is ruim genoeg achter blur
      laatste = t;

      muis.x += (muis.tx - muis.x) * 0.04;
      muis.y += (muis.ty - muis.y) * 0.04;

      ctx.fillStyle = '#FBF8F1';
      ctx.fillRect(0, 0, W, H);

      for (var i = 0; i < velden.length; i++) {
        var v = velden[i];
        var cx = (v.px + Math.sin(t * v.sx + i * 1.7) * 0.22 + (muis.x - 0.5) * 0.1 * (i % 2 ? 1 : -1)) * W;
        var cy = (v.py + Math.cos(t * v.sy + i * 2.3) * 0.2 + (muis.y - 0.5) * 0.08) * H;
        var straal = v.r * Math.max(W, H) * (0.9 + 0.12 * Math.sin(t * 0.0002 + i));
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, straal);
        g.addColorStop(0, v.k);
        g.addColorStop(1, 'rgba(251,248,241,0)');
        ctx.globalAlpha = v.a;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      // sheen-baan die de muis volgt: het satijnglans-accent
      var sx = muis.x * W, sy = muis.y * H;
      var sheen = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * 0.5);
      sheen.addColorStop(0, 'rgba(255,250,232,.85)');
      sheen.addColorStop(0.5, 'rgba(255,250,232,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, W, H);
    }
    requestAnimationFrame(frame);
  })();

  /* ---------- knipoog-opening (1x per sessie) ---------- */
  (function knipoog() {
    var el = document.getElementById('knipoog');
    if (!el) { document.body.classList.add('hero-klaar'); return; }
    var al = false;
    try { al = sessionStorage.getItem('kaylash-knipoog') === '1'; } catch (e) {}
    if (al || reducedMotion || capture) {
      el.remove();
      document.body.classList.add('hero-klaar');
      return;
    }
    try { sessionStorage.setItem('kaylash-knipoog', '1'); } catch (e) {}
    el.classList.add('actief');
    requestAnimationFrame(function () {
      el.classList.add('open');
      setTimeout(function () { document.body.classList.add('hero-klaar'); }, 500);
      setTimeout(function () { el.remove(); }, 1700);
    });
  })();
  if (!document.getElementById('knipoog')) document.body.classList.add('hero-klaar');

  /* ---------- header & mobiel menu ---------- */
  (function navigatie() {
    var balk = document.querySelector('.kop-balk');
    var knop = document.querySelector('.menu-knop');
    function scrolled() {
      if (balk) balk.classList.toggle('vast', window.scrollY > 24);
    }
    scrolled();
    window.addEventListener('scroll', scrolled, { passive: true });
    if (knop) {
      knop.addEventListener('click', function () {
        var open = document.body.classList.toggle('menu-open');
        knop.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.style.overflow = open ? 'hidden' : '';
      });
      document.querySelectorAll('.menu-doek a').forEach(function (a) {
        a.addEventListener('click', function () {
          document.body.classList.remove('menu-open');
          document.body.style.overflow = '';
        });
      });
    }
  })();

  /* ---------- wimperwaaiers genereren ---------- */
  // data-lashes="13" data-spread="70" data-lift="1" → waaier van boogjes
  document.querySelectorAll('[data-lashes]').forEach(function (svg) {
    var n = parseInt(svg.dataset.lashes, 10) || 12;
    var spread = parseFloat(svg.dataset.spread) || 72;
    var lift = parseFloat(svg.dataset.lift) || 1;
    var vb = (svg.getAttribute('viewBox') || '0 0 300 90').split(/\s+/).map(Number);
    var Wv = vb[2], Hv = vb[3];
    var cx = Wv / 2, basisY = Hv - 6;
    var ns = 'http://www.w3.org/2000/svg';
    for (var i = 0; i < n; i++) {
      var t = n === 1 ? 0.5 : i / (n - 1);
      var hoek = (-spread / 2 + t * spread) * Math.PI / 180;
      var mid = 1 - Math.abs(t - 0.5) * 2; // 1 in het midden
      var lengte = (Hv * 0.55 + mid * Hv * 0.34) * lift;
      var x0 = cx + (t - 0.5) * Wv * 0.82;
      var x1 = x0 + Math.sin(hoek) * lengte;
      var y1 = basisY - Math.cos(hoek) * lengte;
      var bx = x0 + Math.sin(hoek) * lengte * 0.45 - Math.cos(hoek) * 7;
      var by = basisY - Math.cos(hoek) * lengte * 0.45 - Math.sin(hoek) * 4;
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'M' + x0.toFixed(1) + ' ' + basisY + ' Q' + bx.toFixed(1) + ' ' + by.toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1));
      svg.appendChild(p);
      var l = p.getTotalLength ? p.getTotalLength() : 100;
      p.style.setProperty('--l', l.toFixed(0));
      p.style.setProperty('--i', i);
    }
  });

  /* ---------- reveals & waaier-tekenen ---------- */
  (function reveals() {
    var doelen = document.querySelectorAll('.reveal, .waaier');
    if (!('IntersectionObserver' in window) || capture || reducedMotion) {
      doelen.forEach(function (el) { el.classList.add('zichtbaar'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('zichtbaar');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
    doelen.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- zachte parallax op hero-beeld ---------- */
  (function parallax() {
    if (reducedMotion || capture) return;
    var beeld = document.querySelector('.hero-beeld');
    if (!beeld || window.matchMedia('(max-width: 960px)').matches) return;
    window.addEventListener('pointermove', function (e) {
      var dx = (e.clientX / window.innerWidth - 0.5);
      var dy = (e.clientY / window.innerHeight - 0.5);
      beeld.style.transform = 'translate(' + (dx * -14) + 'px,' + (dy * -10) + 'px)';
    }, { passive: true });
  })();

  /* ---------- reviews: podium + lint ---------- */
  (function reviews() {
    var slides = document.querySelectorAll('.review-slide');
    if (slides.length) {
      var stippenHouder = document.querySelector('.review-stippen');
      var actief = 0, timer;
      function toon(i) {
        actief = (i + slides.length) % slides.length;
        slides.forEach(function (s, j) { s.classList.toggle('actief', j === actief); });
        if (stippenHouder) {
          stippenHouder.querySelectorAll('button').forEach(function (b, j) {
            b.classList.toggle('actief', j === actief);
          });
        }
      }
      if (stippenHouder) {
        slides.forEach(function (_, i) {
          var b = document.createElement('button');
          b.setAttribute('aria-label', 'Review ' + (i + 1));
          b.addEventListener('click', function () { toon(i); herstart(); });
          stippenHouder.appendChild(b);
        });
      }
      function herstart() {
        clearInterval(timer);
        if (!reducedMotion && !capture) timer = setInterval(function () { toon(actief + 1); }, 6500);
      }
      toon(0);
      herstart();
    }
    // lint dupliceren voor naadloze loop
    var lint = document.querySelector('.review-lint');
    if (lint && !capture) lint.innerHTML += lint.innerHTML;
  })();

  /* ---------- video's pas afspelen als zichtbaar ---------- */
  (function videos() {
    var vids = document.querySelectorAll('video[data-lui]');
    if (!vids.length) return;
    if (!('IntersectionObserver' in window)) {
      vids.forEach(function (v) { v.play && v.play().catch(function () {}); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.play && v.play().catch(function () {}); }
        else { v.pause && v.pause(); }
      });
    }, { threshold: 0.2 });
    vids.forEach(function (v) { io.observe(v); });
  })();
})();
