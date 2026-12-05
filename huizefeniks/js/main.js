/* Huize Feniks: motion-laag (motion.js van de skill, verkort op wat deze pagina gebruikt)
   plus de site-eigen dingen: de studiokiezer in de hero en het WhatsApp-kaartje. Alles fail-open. */
(function () {
  'use strict';

  var html = document.documentElement;
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var foto = /[?&]foto=1/.test(location.search);
  if (!foto) html.classList.add('js');

  function geefOp() { html.classList.add('klaar'); }
  window.addEventListener('error', geefOp);
  window.addEventListener('beforeprint', geefOp);

  function perFrame(fn) {
    var bezig = false;
    return function () {
      if (bezig) return;
      bezig = true;
      requestAnimationFrame(function () { bezig = false; fn(); });
    };
  }

  /* ---------- Header ---------- */
  var balk = document.querySelector('[data-balk]');
  function balkStand() { if (balk) balk.classList.toggle('zweeft', window.scrollY > 10); }
  window.addEventListener('scroll', perFrame(balkStand), { passive: true });
  balkStand();

  /* ---------- Mobiel menu ---------- */
  var knop = document.querySelector('[data-menuknop]');
  var menu = document.querySelector('[data-menu]');
  var sluitKnop = document.querySelector('[data-menusluit]');
  if (knop && menu) {
    var sluit = function () {
      knop.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
      document.body.classList.remove('menu-open');
      document.body.style.overflow = '';
    };
    knop.addEventListener('click', function () {
      var open = knop.getAttribute('aria-expanded') === 'true';
      if (open) { sluit(); return; }
      knop.setAttribute('aria-expanded', 'true');
      menu.classList.add('open');
      document.body.classList.add('menu-open');
      document.body.style.overflow = 'hidden';
    });
    if (sluitKnop) sluitKnop.addEventListener('click', sluit);
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', sluit); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sluit(); });
  }

  /* ---------- Stagger ---------- */
  document.querySelectorAll('[data-stagger]').forEach(function (ouder) {
    [].slice.call(ouder.children).forEach(function (kind, i) { kind.style.setProperty('--i', i); });
  });
  document.querySelectorAll('[data-hero]').forEach(function (hero) {
    hero.querySelectorAll('[data-hero-item]').forEach(function (item, i) {
      if (!item.style.getPropertyValue('--i')) item.style.setProperty('--i', i);
    });
  });

  /* ---------- Reveals, fail-open (vier vangnetten) ---------- */
  var wachtend = [].slice.call(document.querySelectorAll('[data-rev]'));
  function rondAf(el) { setTimeout(function () { el.classList.add('af'); }, 1300); }
  function onthul(el) { el.classList.add('in'); rondAf(el); }
  function inBeeld(el, grens) { var r = el.getBoundingClientRect(); return r.top < grens && r.bottom > -40; }
  function controleer() {
    if (!wachtend.length) return;
    var grens = window.innerHeight * 0.92;
    wachtend = wachtend.filter(function (el) { if (inBeeld(el, grens)) { onthul(el); return false; } return true; });
  }
  if (foto) {
    wachtend.forEach(onthul); wachtend = []; geefOp();
  } else {
    var vraagControle = perFrame(controleer);
    window.addEventListener('scroll', vraagControle, { passive: true });
    window.addEventListener('resize', vraagControle, { passive: true });
    window.addEventListener('load', vraagControle);
    window.addEventListener('pageshow', vraagControle);
    if ('IntersectionObserver' in window) {
      var kijker = new IntersectionObserver(function (items) {
        items.forEach(function (it) {
          if (!it.isIntersecting) return;
          var i = wachtend.indexOf(it.target);
          if (i !== -1) wachtend.splice(i, 1);
          onthul(it.target);
          kijker.unobserve(it.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
      wachtend.forEach(function (el) { kijker.observe(el); });
    }
    controleer();
    var waakhond = setInterval(function () { controleer(); if (!wachtend.length) clearInterval(waakhond); }, 800);
    setTimeout(function () {
      var vast = [].slice.call(document.querySelectorAll('[data-rev]:not(.in)')).some(function (el) { return inBeeld(el, window.innerHeight); });
      if (vast) { document.querySelectorAll('[data-rev]:not(.in)').forEach(onthul); wachtend = []; geefOp(); }
    }, 1200);
  }

  /* ---------- Hero-opening ---------- */
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('in'); }); });
    setTimeout(function () { hero.classList.add('in'); }, 400);
    rondAf(hero);
  }

  /* ---------- Studiokiezer in de hero ----------
     Drie tabs wisselen de hero-foto (crossfade). Zonder klik wisselt hij
     elke vijf seconden zelf; na een klik stopt dat en scrolt de pagina naar
     de gekozen studio. Zonder JavaScript staat de eerste foto en doen de
     tabs niets: de studio's staan gewoon verderop op de pagina. */
  var tabs = [].slice.call(document.querySelectorAll('[data-kies]'));
  var beelden = [].slice.call(document.querySelectorAll('[data-studio-beeld]'));
  var klok = null;
  function kies(naam) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.kies === naam)); });
    beelden.forEach(function (b) { b.classList.toggle('aan', b.dataset.studioBeeld === naam); });
  }
  if (tabs.length && beelden.length) {
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        kies(t.dataset.kies);
        if (klok) { clearInterval(klok); klok = null; }
        var doel = document.querySelector(t.dataset.doel);
        if (doel) doel.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'start' });
      });
    });
    if (!kalm) {
      var i = 0;
      klok = setInterval(function () { i = (i + 1) % tabs.length; kies(tabs[i].dataset.kies); }, 5000);
    }
  }

  /* ---------- Scroll-voortgang: --scroll en --sectie-p ---------- */
  var secties = [].slice.call(document.querySelectorAll('[data-sectie-p]'));
  var balkje = document.querySelector('.scroll-balk');
  if (!kalm && (secties.length || balkje)) {
    var voortgang = function () {
      var vh = window.innerHeight;
      if (balkje) {
        var max = html.scrollHeight - html.clientHeight;
        html.style.setProperty('--scroll', max > 0 ? (html.scrollTop / max).toFixed(4) : 0);
      }
      secties.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        var p = (vh - r.top) / (vh + r.height);
        p = Math.max(0, Math.min(1, p));
        el.style.setProperty('--sectie-p', p.toFixed(4));
      });
    };
    var vraagVoortgang = perFrame(voortgang);
    window.addEventListener('scroll', vraagVoortgang, { passive: true });
    window.addEventListener('resize', vraagVoortgang, { passive: true });
    window.addEventListener('load', vraagVoortgang);
    voortgang();
  }

  /* ---------- Disciplinevideo's: spelen zodra de kaart in beeld is ----------
     De poster staat altijd; de video ligt eroverheen en fadet in zodra hij speelt. */
  var films = [];
  if (films.length && !kalm && 'IntersectionObserver' in window) {
    var filmKijker = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        var v = it.target;
        if (it.isIntersecting) {
          if (!v.src) { v.src = v.getAttribute('data-src'); v.load(); }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
          v.classList.add('speelt');
        } else if (v.src) {
          v.pause();
        }
      });
    }, { rootMargin: '80px 0px', threshold: 0.2 });
    films.forEach(function (v) { filmKijker.observe(v); });
  }

  /* ---------- Vaste actiebalk op mobiel ---------- */
  var actiebalk = document.querySelector('[data-mobielcta]');
  if (actiebalk && hero) {
    var toon = function () {
      var voorbij = hero.getBoundingClientRect().bottom < 0;
      var footer = document.querySelector('footer');
      var bijFooter = footer && footer.getBoundingClientRect().top < window.innerHeight;
      actiebalk.classList.toggle('zichtbaar', voorbij && !bijFooter);
    };
    window.addEventListener('scroll', perFrame(toon), { passive: true });
    window.addEventListener('resize', perFrame(toon), { passive: true });
    toon();
  }

  /* ---------- WhatsApp-kaartje ---------- */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.querySelector('[data-wa-kaart]');
  if (waKnop && waKaart) {
    waKnop.addEventListener('click', function () {
      var open = waKnop.getAttribute('aria-expanded') === 'true';
      waKnop.setAttribute('aria-expanded', String(!open));
      waKaart.hidden = open;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !waKaart.hidden) { waKaart.hidden = true; waKnop.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- Knoppen naar pagina's die nog niet bestaan ----------
     Deze homepage is een voorproefje: de vervolgpagina's komen na akkoord.
     De knoppen laten zien waar ze heen zouden gaan, maar doen nu niets. */
  document.querySelectorAll('a[data-pagina]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });
})();
