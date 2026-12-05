/* Photo's by Sophia May — gedrag. Progressive enhancement:
   alles werkt zonder JS; met JS komt de lichttafel tot leven. */
(function () {
  'use strict';

  var doc = document.documentElement;

  /* Capture-modus: crawlers, webdriver of verborgen tabs krijgen alles direct zichtbaar */
  if (navigator.webdriver || document.visibilityState === 'hidden') {
    doc.classList.add('capture');
  }
  var capture = doc.classList.contains('capture');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Diafragma-intro (1x per sessie) ---------- */
  var intro = document.getElementById('diafragma');
  var introGehad = false;
  try { introGehad = sessionStorage.getItem('sm-intro') === '1'; } catch (e) {}

  function introKlaar() {
    document.body.classList.add('intro-klaar');
  }

  if (intro && !introGehad && !capture && !reducedMotion) {
    intro.classList.add('actief');
    try { sessionStorage.setItem('sm-intro', '1'); } catch (e) {}
    var introWeg = function () {
      intro.classList.add('dicht');
      introKlaar();
      setTimeout(function () { intro.remove(); }, 750);
    };
    intro.addEventListener('click', introWeg, { once: true });
    setTimeout(introWeg, 1750);
  } else {
    if (intro) intro.remove();
    introKlaar();
  }

  /* ---------- Header ---------- */
  var kop = document.getElementById('kop');
  function kopStand() {
    if (kop) kop.classList.toggle('gescrold', window.scrollY > 24);
  }
  kopStand();
  window.addEventListener('scroll', kopStand, { passive: true });

  var menuknop = document.getElementById('menuknop');
  if (menuknop) {
    menuknop.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      menuknop.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.mobielmenu a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        menuknop.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Reveals ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !capture) {
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (it.isIntersecting) {
          it.target.classList.add('zichtbaar');
          io.unobserve(it.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('zichtbaar'); });
  }

  /* ---------- Scroll-parallax (desktop, fijne pointer) ---------- */
  var fijn = window.matchMedia('(pointer: fine)').matches && window.innerWidth > 920;
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (fijn && parallaxEls.length && !capture && !reducedMotion) {
    var parTick = false;
    var parLoop = function () {
      parTick = false;
      var midden = window.innerHeight / 2;
      parallaxEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
        var afw = (r.top + r.height / 2 - midden) * parseFloat(el.dataset.parallax || '0.08');
        el.style.transform = 'translate3d(0,' + (-afw).toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () {
      if (!parTick) { parTick = true; requestAnimationFrame(parLoop); }
    }, { passive: true });
    parLoop();
  }

  /* ---------- Hero: muis-parallax op de prints ---------- */
  var tafel = document.querySelector('.lichttafel');
  var prints = tafel ? Array.prototype.slice.call(tafel.querySelectorAll('.afdruk-wrap')) : [];
  if (fijn && prints.length && !capture && !reducedMotion) {
    var doelX = 0, doelY = 0, huidX = 0, huidY = 0, bezig = false;
    tafel.addEventListener('mousemove', function (e) {
      var r = tafel.getBoundingClientRect();
      doelX = (e.clientX - r.left) / r.width - 0.5;
      doelY = (e.clientY - r.top) / r.height - 0.5;
      if (!bezig) { bezig = true; requestAnimationFrame(zweef); }
    });
    var zweef = function () {
      huidX += (doelX - huidX) * 0.06;
      huidY += (doelY - huidY) * 0.06;
      prints.forEach(function (p) {
        var d = parseFloat(p.dataset.diepte || '0.5');
        p.style.transform = 'translate3d(' + (huidX * 26 * d).toFixed(2) + 'px,' + (huidY * 20 * d).toFixed(2) + 'px,0)';
      });
      if (Math.abs(doelX - huidX) > 0.001 || Math.abs(doelY - huidY) > 0.001) {
        requestAnimationFrame(zweef);
      } else { bezig = false; }
    };
  }

  /* ---------- Portfolio: filter ---------- */
  var chips = document.querySelectorAll('.filterchip');
  var werken = Array.prototype.slice.call(document.querySelectorAll('.werk'));
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('actief'); });
      chip.classList.add('actief');
      var f = chip.dataset.filter;
      werken.forEach(function (w) {
        var toon = f === 'alles' || w.dataset.cat === f;
        w.classList.toggle('verborgen', !toon);
        w.classList.remove('filter-in');
        if (toon) {
          void w.offsetWidth; /* herstart animatie */
          w.classList.add('filter-in');
        }
      });
    });
  });

  /* ---------- Kijk-bol (custom cursor boven galerij) ---------- */
  var galerij = document.querySelector('.galerij');
  if (galerij && fijn && !capture) {
    var bol = document.createElement('div');
    bol.className = 'kijk-bol';
    bol.textContent = 'bekijk';
    document.body.appendChild(bol);
    galerij.addEventListener('mousemove', function (e) {
      bol.style.left = e.clientX + 'px';
      bol.style.top = e.clientY + 'px';
      bol.classList.toggle('zicht', !!e.target.closest('.werk'));
    });
    galerij.addEventListener('mouseleave', function () { bol.classList.remove('zicht'); });
  }

  /* ---------- Lightbox ---------- */
  var lichtbak = document.getElementById('lichtbak');
  if (lichtbak && werken.length) {
    var lbImg = lichtbak.querySelector('img');
    var lbCaptie = lichtbak.querySelector('.lichtbak-onderschrift');
    var lbTeller = lichtbak.querySelector('.lichtbak-teller');
    var huidig = 0;

    var zichtbareWerken = function () {
      return werken.filter(function (w) { return !w.classList.contains('verborgen'); });
    };

    var toon = function (idx, flits) {
      var lijst = zichtbareWerken();
      if (!lijst.length) return;
      huidig = (idx + lijst.length) % lijst.length;
      var w = lijst[huidig];
      var img = w.querySelector('img');
      lbImg.src = w.dataset.groot || img.src;
      lbImg.alt = img.alt;
      lbCaptie.textContent = w.dataset.captie || '';
      lbTeller.textContent = String(huidig + 1).padStart(2, '0') + ' / ' + String(lijst.length).padStart(2, '0');
      if (flits && !reducedMotion) {
        lichtbak.classList.remove('knippert');
        void lichtbak.offsetWidth;
        lichtbak.classList.add('knippert');
      }
    };

    var open = function (w) {
      var lijst = zichtbareWerken();
      toon(lijst.indexOf(w), true);
      lichtbak.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    var sluit = function () {
      lichtbak.classList.remove('open');
      document.body.style.overflow = '';
    };

    werken.forEach(function (w) {
      w.addEventListener('click', function () { open(w); });
      w.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(w); }
      });
    });

    lichtbak.querySelector('.lichtbak-sluit').addEventListener('click', sluit);
    lichtbak.querySelector('.vorige').addEventListener('click', function (e) { e.stopPropagation(); toon(huidig - 1, true); });
    lichtbak.querySelector('.volgende').addEventListener('click', function (e) { e.stopPropagation(); toon(huidig + 1, true); });
    lichtbak.addEventListener('click', function (e) {
      if (e.target === lichtbak || e.target.classList.contains('lichtbak-beeld')) sluit();
    });

    document.addEventListener('keydown', function (e) {
      if (!lichtbak.classList.contains('open')) return;
      if (e.key === 'Escape') sluit();
      if (e.key === 'ArrowLeft') toon(huidig - 1, true);
      if (e.key === 'ArrowRight') toon(huidig + 1, true);
    });

    /* swipe */
    var startX = null;
    lichtbak.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lichtbak.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 46) toon(huidig + (dx < 0 ? 1 : -1), true);
      startX = null;
    }, { passive: true });
  }

  /* ---------- Contactformulier → mailto ---------- */
  var form = document.getElementById('aanvraagformulier');
  if (form) {
    var gekozenType = '';
    form.querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function (e) {
        e.preventDefault();
        var was = chip.classList.contains('actief');
        form.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('actief'); });
        if (!was) { chip.classList.add('actief'); gekozenType = chip.dataset.type; }
        else { gekozenType = ''; }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (naam) { var el = form.querySelector('[name="' + naam + '"]'); return el ? el.value.trim() : ''; };
      var regels = [];
      regels.push('Hoi Anne,');
      regels.push('');
      regels.push('Ik wil graag een shoot aanvragen.');
      regels.push('');
      if (gekozenType) regels.push('Type shoot: ' + gekozenType);
      regels.push('Naam: ' + v('naam'));
      if (v('email')) regels.push('E-mail: ' + v('email'));
      if (v('telefoon')) regels.push('Telefoon: ' + v('telefoon'));
      if (v('datum')) regels.push('Gewenste datum: ' + v('datum'));
      if (v('omschrijving')) { regels.push(''); regels.push('Over het idee:'); regels.push(v('omschrijving')); }
      regels.push('');
      regels.push('Groetjes,');
      regels.push(v('naam'));
      var onderwerp = 'Shootaanvraag' + (gekozenType ? ' — ' + gekozenType : '') + ' | photosbysophiamay.nl';
      window.location.href = 'mailto:' + (form.dataset.email || 'info@photosbysophiamay.nl') +
        '?subject=' + encodeURIComponent(onderwerp) +
        '&body=' + encodeURIComponent(regels.join('\n'));
    });
  }

  /* ---------- Jaartal ---------- */
  var jaar = document.getElementById('jaar');
  if (jaar) jaar.textContent = new Date().getFullYear();
})();
