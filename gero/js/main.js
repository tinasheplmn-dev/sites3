/* Gero Auto's — sitebrede interactie: header, menu, reveals, voorraadband, tellers */
(function () {
  'use strict';

  var beweegOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- header vast bij scroll --- */
  var hoofd = document.querySelector('.hoofd');
  function zetHeader() {
    if (hoofd) hoofd.classList.toggle('vast', window.scrollY > 8);
  }
  window.addEventListener('scroll', zetHeader, { passive: true });
  zetHeader();

  /* --- mobiel menu --- */
  var knop = document.querySelector('.menuknop');
  var doek = document.querySelector('.doek');
  if (knop && doek) {
    knop.addEventListener('click', function () {
      var open = doek.classList.toggle('open');
      knop.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    doek.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        doek.classList.remove('open');
        knop.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* --- scroll-reveals --- */
  var kijker = new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      if (it.isIntersecting) {
        it.target.classList.add('zichtbaar');
        kijker.unobserve(it.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { kijker.observe(el); });

  /* --- tellers (cijfers lopen op bij zichtbaarheid) --- */
  var telKijker = new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      if (!it.isIntersecting) return;
      telKijker.unobserve(it.target);
      var el = it.target;
      var doel = parseFloat(el.dataset.tel);
      var dec = el.dataset.dec ? parseInt(el.dataset.dec, 10) : 0;
      if (!beweegOk) { el.textContent = doel.toFixed(dec).replace('.', ','); return; }
      var t0 = null;
      function stap(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1400, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = (doel * e).toFixed(dec).replace('.', ',');
        if (p < 1) requestAnimationFrame(stap);
      }
      requestAnimationFrame(stap);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-tel]').forEach(function (el) { telKijker.observe(el); });

  /* --- voorraadband: eindeloze conveyor, sleepbaar met traagheid --- */
  var band = document.querySelector('.band');
  if (band) {
    var inhoud = band.innerHTML;
    band.innerHTML = inhoud + inhoud; // duplicaat voor naadloze lus
    var helft = 0;
    var x = 0, snelheid = beweegOk ? 0.55 : 0, extra = 0;
    var sleep = null, laatsteX = 0, stil = false;

    function meetHelft() { helft = band.scrollWidth / 2; }
    meetHelft();
    window.addEventListener('resize', meetHelft);

    band.addEventListener('mouseenter', function () { stil = true; });
    band.addEventListener('mouseleave', function () { stil = false; });

    band.addEventListener('pointerdown', function (e) {
      sleep = { x: e.clientX, startX: x, bewogen: false };
      laatsteX = e.clientX;
      band.setPointerCapture(e.pointerId);
    });
    band.addEventListener('pointermove', function (e) {
      if (!sleep) return;
      var d = e.clientX - sleep.x;
      if (Math.abs(d) > 6) sleep.bewogen = true;
      x = sleep.startX - d;
      extra = (laatsteX - e.clientX) * 0.9;
      laatsteX = e.clientX;
    });
    function losLaten() { sleep = null; }
    band.addEventListener('pointerup', losLaten);
    band.addEventListener('pointercancel', losLaten);
    // klik onderdrukken na sleep zodat je niet per ongeluk navigeert
    band.addEventListener('click', function (e) {
      if (sleep === null && band.dataset.sleepte === '1') {
        e.preventDefault();
        band.dataset.sleepte = '';
      }
    }, true);
    band.addEventListener('pointerup', function () {
      if (sleep && sleep.bewogen) band.dataset.sleepte = '1';
    }, true);

    (function lus() {
      if (!sleep) {
        x += (stil ? snelheid * 0.25 : snelheid) + extra;
        extra *= 0.94;
        if (Math.abs(extra) < 0.02) extra = 0;
      }
      if (helft > 0) {
        if (x >= helft) x -= helft;
        if (x < 0) x += helft;
      }
      band.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
      requestAnimationFrame(lus);
    })();
  }

  /* --- reviewmarquee: rustige doorlopende band --- */
  document.querySelectorAll('.review-band').forEach(function (rb) {
    rb.innerHTML = rb.innerHTML + rb.innerHTML;
    var rx = 0, rHelft = 0;
    var richting = rb.dataset.richting === 'rechts' ? -1 : 1;
    function meet() { rHelft = rb.scrollWidth / 2; }
    meet();
    window.addEventListener('resize', meet);
    var pauze = false;
    rb.addEventListener('mouseenter', function () { pauze = true; });
    rb.addEventListener('mouseleave', function () { pauze = false; });
    if (!beweegOk) return;
    (function lus() {
      if (!pauze) rx += 0.35 * richting;
      if (rHelft > 0) {
        if (rx >= rHelft) rx -= rHelft;
        if (rx < 0) rx += rHelft;
      }
      rb.style.transform = 'translate3d(' + (-rx) + 'px,0,0)';
      requestAnimationFrame(lus);
    })();
  });

  /* --- zoekbalk op home: bouwt URL met filters en gaat naar /aanbod/ --- */
  var zoek = document.querySelector('.zoekbalk');
  if (zoek) {
    zoek.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = new URLSearchParams();
      var merk = zoek.querySelector('[name="merk"]').value;
      var prijs = zoek.querySelector('[name="prijs"]').value;
      if (merk) p.set('merk', merk);
      if (prijs) p.set('prijs', prijs);
      var q = p.toString();
      window.location.href = '/aanbod/' + (q ? '?' + q : '');
    });
  }
})();
