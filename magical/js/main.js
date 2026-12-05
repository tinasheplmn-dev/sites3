/* Magical Hairdesigner · gedeelde interactie & motion
   Signatuur: de schrijvende vonk (opening), stofgoud-canvas,
   spiegellijsten met muisvolgende glans, glans-sweeps, reveals.
   Progressive enhancement: alles werkt zonder JS; effecten staan
   uit bij reduced motion en in capture-context (webdriver /
   verborgen tab) zodat SEO en screenshots alles zien. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capture = (navigator.webdriver || document.visibilityState === 'hidden') && location.hash !== '#opening';
  if (capture) document.body.classList.add('capture');

  /* ---------- opening: de schrijvende vonk (1x per sessie) ---------- */
  (function opening() {
    var el = document.getElementById('opening');
    if (!el) return;
    var al = false;
    try { al = sessionStorage.getItem('magical_opening') === '1'; } catch (e) {}
    if (location.hash === '#opening') al = false; // demo: altijd tonen
    if (al || capture || reducedMotion) { el.remove(); return; }
    try { sessionStorage.setItem('magical_opening', '1'); } catch (e) {}

    document.body.classList.add('opening-actief');
    var script = el.querySelector('.op-script');
    var vonk = el.querySelector('.op-vonk');
    var klaar = false;

    function sluit() {
      if (klaar) return;
      klaar = true;
      el.classList.add('dicht');
      document.body.classList.remove('opening-actief');
      setTimeout(function () { el.remove(); }, 800);
    }
    el.addEventListener('click', sluit);
    setTimeout(sluit, 4200); // vangnet

    // het woord schrijft zich: clip-path opent van links naar rechts,
    // de vonk reist mee over een golvende schrijfbaan
    var DUUR = 1500;
    var start = null;
    function ease(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
    function frame(t) {
      if (klaar) return;
      if (!start) start = t;
      var p = Math.min(1, (t - start) / DUUR);
      var e = ease(p);
      script.style.clipPath = 'inset(-20% ' + ((1 - e) * 100) + '% -20% 0)';
      var r = script.getBoundingClientRect();
      var base = el.querySelector('.op-binnen').getBoundingClientRect();
      // schrijfbaan: baseline met lussen omhoog/omlaag
      var golf = Math.sin(e * Math.PI * 3.2) * r.height * 0.16;
      vonk.style.opacity = p < .04 ? String(p / .04) : (p > .96 ? String((1 - p) / .04) : '1');
      vonk.style.transform = 'translate(' + (r.left - base.left + e * r.width - 14) + 'px, '
        + (r.top - base.top + r.height * 0.52 + golf - 14) + 'px) rotate(' + (e * 260) + 'deg) scale(' + (0.7 + 0.5 * Math.sin(e * Math.PI)) + ')';
      if (p < 1) requestAnimationFrame(frame);
      else {
        el.classList.add('caps-aan');
        setTimeout(sluit, 1250);
      }
    }
    requestAnimationFrame(frame);
  })();

  /* ---------- stofgoud-canvas ---------- */
  function initStof(canvas) {
    if (!canvas || reducedMotion || capture) return;
    var ctx = canvas.getContext('2d');
    var W, H, deeltjes = [];
    var mobiel = window.matchMedia('(max-width: 768px)').matches;
    var AANTAL = mobiel ? 34 : 70;
    var muis = { x: -999, y: -999 };

    function maat() {
      var r = canvas.parentElement.getBoundingClientRect();
      W = canvas.width = Math.round(r.width);
      H = canvas.height = Math.round(r.height);
    }
    maat();
    window.addEventListener('resize', maat);

    if (!mobiel) {
      canvas.parentElement.addEventListener('pointermove', function (e) {
        var r = canvas.getBoundingClientRect();
        muis.x = e.clientX - r.left;
        muis.y = e.clientY - r.top;
      }, { passive: true });
      canvas.parentElement.addEventListener('pointerleave', function () { muis.x = muis.y = -999; });
    }

    function nieuw(i) {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.6 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -(0.06 + Math.random() * 0.22),
        tw: Math.random() * Math.PI * 2,
        tws: 0.008 + Math.random() * 0.02,
        vonk: i % 9 === 0 // af en toe een echte vierpuntsvonk
      };
    }
    for (var i = 0; i < AANTAL; i++) deeltjes.push(nieuw(i));

    var laatste = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (document.visibilityState === 'hidden') return;
      if (t - laatste < 33) return; // ~30 fps is genoeg
      laatste = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < deeltjes.length; i++) {
        var d = deeltjes[i];
        d.tw += d.tws * 33;
        d.x += d.vx * 2 + Math.sin(t * 0.0004 + i) * 0.15;
        d.y += d.vy * 2;
        // zachte afstoting rond de muis: het stof wijkt
        var dx = d.x - muis.x, dy = d.y - muis.y, afst = dx * dx + dy * dy;
        if (afst < 10000) {
          var f = (10000 - afst) / 10000;
          d.x += (dx / Math.sqrt(afst + 1)) * f * 1.6;
          d.y += (dy / Math.sqrt(afst + 1)) * f * 1.6;
        }
        if (d.y < -10 || d.x < -10 || d.x > W + 10) { deeltjes[i] = nieuw(i); deeltjes[i].y = H + 8; continue; }
        var a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(d.tw));
        if (d.vonk) {
          var s = d.r * 4 * (0.6 + 0.4 * Math.sin(d.tw));
          ctx.globalAlpha = a;
          ctx.fillStyle = '#ffe9c2';
          ctx.beginPath();
          ctx.moveTo(d.x, d.y - s);
          ctx.quadraticCurveTo(d.x + s * 0.18, d.y - s * 0.18, d.x + s, d.y);
          ctx.quadraticCurveTo(d.x + s * 0.18, d.y + s * 0.18, d.x, d.y + s);
          ctx.quadraticCurveTo(d.x - s * 0.18, d.y + s * 0.18, d.x - s, d.y);
          ctx.quadraticCurveTo(d.x - s * 0.18, d.y - s * 0.18, d.x, d.y - s);
          ctx.fill();
        } else {
          ctx.globalAlpha = a * 0.8;
          ctx.fillStyle = i % 2 ? '#e7b87b' : '#c98e4f';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }
  initStof(document.getElementById('stof'));
  initStof(document.getElementById('stof2'));
  initStof(document.getElementById('stofboek'));

  /* ---------- header ---------- */
  var hoofd = document.getElementById('hoofd');
  function headerStand() {
    if (!hoofd || hoofd.classList.contains('vast') && document.body.classList.contains('boekbody')) return;
    hoofd.classList.toggle('vast', window.scrollY > 30);
  }
  if (!document.body.classList.contains('boekbody')) {
    headerStand();
    window.addEventListener('scroll', headerStand, { passive: true });
  }

  /* ---------- mobiel menu ---------- */
  var menuknop = document.getElementById('menuknop');
  var doek = document.getElementById('doek');
  if (menuknop && doek) {
    menuknop.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      menuknop.setAttribute('aria-expanded', String(open));
      doek.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    doek.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        menuknop.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- reveals + sweeps + galerij-opwarming ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in-view');
      en.target.querySelectorAll('.sweep').forEach(function (s) { s.classList.add('aan'); });
      if (en.target.classList.contains('sweep')) en.target.classList.add('aan');
      if (en.target.classList.contains('werk-item')) {
        setTimeout(function () { en.target.classList.add('warm'); }, 600);
      }
      io.unobserve(en.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -5% 0px' }) : null;

  document.querySelectorAll('.reveal, .sweep').forEach(function (el) {
    if (capture || !io) {
      el.classList.add('in-view', 'aan');
      if (el.classList.contains('werk-item')) el.classList.add('warm');
    } else io.observe(el);
  });

  /* ---------- spiegel: glans volgt de muis + zachte tilt ---------- */
  document.querySelectorAll('[data-spiegel]').forEach(function (sp) {
    var glas = sp.querySelector('.glas');
    sp.addEventListener('pointermove', function (e) {
      var r = sp.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      glas.style.setProperty('--sx', (px * 100) + '%');
      glas.style.setProperty('--sy', (py * 100) + '%');
      if (!reducedMotion && sp.closest('#hero')) {
        sp.style.transform = 'perspective(900px) rotateY(' + ((px - 0.5) * 5) + 'deg) rotateX(' + ((0.5 - py) * 4) + 'deg)';
      }
    });
    sp.addEventListener('pointerleave', function () {
      glas.style.setProperty('--sx', '30%');
      glas.style.setProperty('--sy', '20%');
      sp.style.transform = '';
    });
  });

  /* ---------- vandaag open tot … ---------- */
  var UREN = { 0: null, 1: [12, 18], 2: [10, 18], 3: [10, 18], 4: [12, 18], 5: [10, 18], 6: [10, 18] };
  (function openStatus() {
    var chips = document.querySelectorAll('[data-open-status]');
    if (!chips.length) return;
    var nu = new Date();
    var dag = nu.getDay();
    var u = UREN[dag];
    var uur = nu.getHours() + nu.getMinutes() / 60;
    var tekst, dicht = false;
    if (u && uur >= u[0] && uur < u[1]) {
      tekst = 'Vandaag open tot ' + u[1] + ':00. Loop binnen of boek online';
    } else if (u && uur < u[0]) {
      tekst = 'Vandaag open vanaf ' + u[0] + ':00';
    } else {
      dicht = true;
      var d = dag;
      for (var i = 1; i <= 7; i++) {
        var v = (d + i) % 7;
        if (UREN[v]) {
          var naam = i === 1 ? 'morgen' : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][v];
          tekst = 'Nu gesloten. ' + naam + ' weer open vanaf ' + UREN[v][0] + ':00';
          break;
        }
      }
    }
    chips.forEach(function (c) {
      c.querySelector('.tekst').textContent = tekst;
      c.classList.toggle('dicht', dicht);
    });
    // vandaag markeren in de urentabel
    document.querySelectorAll('.uren tr[data-dag="' + dag + '"]').forEach(function (tr) {
      tr.classList.add('vandaag');
    });
  })();

  /* ---------- reviewmuur: kolommen verdubbelen voor naadloze verticale loop ---------- */
  (function muur() {
    var m = document.querySelector('[data-muur]');
    if (!m || reducedMotion || capture) return;
    // op smalle schermen wordt de muur een horizontale swipe-rij; dan geen loop
    if (window.matchMedia('(max-width: 640px)').matches) return;
    m.querySelectorAll('.muur-kolom').forEach(function (kolom) {
      Array.prototype.slice.call(kolom.children).forEach(function (kaart) {
        var kloon = kaart.cloneNode(true);
        kloon.classList.add('kloon');
        kloon.setAttribute('aria-hidden', 'true');
        kolom.appendChild(kloon);
      });
      kolom.classList.add('loop');
    });
  })();

  /* ---------- hero: fotowissel in de spiegel ---------- */
  (function wissel() {
    var w = document.querySelector('[data-wissel]');
    if (!w) return;
    var fotos = w.querySelectorAll('img');
    if (fotos.length < 2 || reducedMotion || capture) return;
    var idx = 0;
    setInterval(function () {
      idx = (idx + 1) % fotos.length;
      fotos.forEach(function (f, i) { f.classList.toggle('actief', i === idx); });
    }, 5200);
  })();

  /* ---------- scrollspy: actieve sectie in het hoofdmenu ---------- */
  (function spion() {
    var links = document.querySelectorAll('#hoofd nav.desktop a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var perSectie = {};
    links.forEach(function (a) { perSectie[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = perSectie[en.target.id];
        if (!a) return;
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('actueel'); });
          a.classList.add('actueel');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(perSectie).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  })();

  /* ---------- review-lint: baan verdubbelen voor naadloze loop ---------- */
  (function lint() {
    var baan = document.querySelector('.lint .baan');
    if (!baan) return;
    baan.innerHTML += baan.innerHTML;
  })();

  /* ---------- lightbox ---------- */
  (function lichtbak() {
    var lb = document.getElementById('lichtbak');
    if (!lb) return;
    var items = Array.prototype.slice.call(document.querySelectorAll('.werk-item'));
    if (!items.length) return;
    var img = lb.querySelector('img');
    var cap = lb.querySelector('.lb-caption');
    var idx = 0;

    function open(n) {
      idx = (n + items.length) % items.length;
      var bron = items[idx].querySelector('img');
      img.src = bron.src;
      img.alt = bron.alt;
      cap.textContent = items[idx].querySelector('figcaption').textContent;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function dicht() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }
    items.forEach(function (it, i) {
      it.addEventListener('click', function () { open(i); });
    });
    lb.querySelector('.lb-dicht').addEventListener('click', dicht);
    lb.querySelector('.lb-vorig').addEventListener('click', function (e) { e.stopPropagation(); open(idx - 1); });
    lb.querySelector('.lb-volgend').addEventListener('click', function (e) { e.stopPropagation(); open(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) dicht(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') dicht();
      if (e.key === 'ArrowLeft') open(idx - 1);
      if (e.key === 'ArrowRight') open(idx + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 42) open(idx + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  })();
})();

/* ============================================================
   Uitbreidingen: voor/na-schuif, scroll-vonk, reviews-cijfers
   ============================================================ */
(function () {
  'use strict';
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capture = document.body.classList.contains('capture');

  /* ---------- voor/na op elke werkfoto ----------
     De cursor (of je vinger) is de scheidslijn: links sfeerbeeld,
     rechts kleur. Zonder aanraking gewoon de kleurenfoto. */
  document.querySelectorAll('.werk-item .lijst').forEach(function (lijst) {
    var basis = lijst.querySelector('img');
    if (!basis) return;
    var laag = document.createElement('span');
    laag.className = 'vglaag';
    laag.setAttribute('aria-hidden', 'true');
    var kopie = basis.cloneNode(false);
    kopie.alt = '';
    kopie.loading = 'lazy';
    kopie.removeAttribute('fetchpriority');
    laag.appendChild(kopie);
    var lijn = document.createElement('span');
    lijn.className = 'vglijn';
    lijn.setAttribute('aria-hidden', 'true');
    var lblVoor = document.createElement('span');
    lblVoor.className = 'vglabel vg-voor';
    lblVoor.textContent = 'sfeer';
    var lblNa = document.createElement('span');
    lblNa.className = 'vglabel vg-na';
    lblNa.textContent = 'kleur';
    lijst.appendChild(laag);
    lijst.appendChild(lijn);
    lijst.appendChild(lblVoor);
    lijst.appendChild(lblNa);

    function zet(x) {
      var r = lijst.getBoundingClientRect();
      var p = Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100));
      lijst.style.setProperty('--vp', p.toFixed(2) + '%');
    }
    lijst.addEventListener('pointerenter', function (e) {
      lijst.classList.add('vg-actief');
      zet(e.clientX);
    });
    lijst.addEventListener('pointermove', function (e) { zet(e.clientX); });
    lijst.addEventListener('pointerleave', function () {
      lijst.classList.remove('vg-actief');
      lijst.style.setProperty('--vp', '0%');
    });
  });

  /* ---------- scroll-vonk: lijn groeit mee met de pagina ---------- */
  (function scrollVonk() {
    if (document.body.classList.contains('boekbody') || capture || reducedMotion) return;
    var el = document.createElement('div');
    el.id = 'scrollvonk';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="sv-lijn"></span>' +
      '<svg class="sv-vonk" viewBox="0 0 16 16"><path d="M8 0C8.6 4.6 11.4 7.4 16 8 11.4 8.6 8.6 11.4 8 16 7.4 11.4 4.6 8.6 0 8 4.6 7.4 7.4 4.6 8 0Z"/></svg>';
    document.body.appendChild(el);
    var bezig = false;
    function meet() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      el.style.setProperty('--voortgang', p.toFixed(4));
      bezig = false;
    }
    window.addEventListener('scroll', function () {
      if (!bezig) { bezig = true; requestAnimationFrame(meet); }
    }, { passive: true });
    meet();
  })();

  /* ---------- reviews: cijfers uit assets/reviews.json ----------
     De teksten staan in de HTML; score, aantal en de Google-link
     komen uit het json-bestand zodat ze zonder code-wijziging
     bijgewerkt kunnen worden (zie tools/ververs-reviews.mjs). */
  (function reviewsData() {
    var sectie = document.getElementById('reviews');
    if (!sectie || !window.fetch) return;
    fetch('assets/reviews.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
      if (!data || !data.rating || !data.count) return;
      var cijfer = sectie.querySelector('.score-rij .cijfer');
      var toel = sectie.querySelector('.score-rij p');
      var knop = sectie.querySelector('.reviews-voet a');
      var ratingTekst = String(data.rating).replace('.', ',');
      if (cijfer) cijfer.textContent = ratingTekst;
      if (toel) toel.textContent = 'Gemiddelde van ' + data.count + ' Google-reviews';
      if (knop) {
        knop.textContent = 'Bekijk alle ' + data.count + ' reviews op Google';
        if (data.url) knop.href = data.url;
      }
    }).catch(function () { /* stil: HTML-fallback blijft staan */ });
  })();
})();
