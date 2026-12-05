/* Bakkerij Loeffen: site-eigen gedrag. motion.js regelt reveals, header, menu en actiebalk. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia('(pointer: fine)').matches;

  /* ---------- Melding voor pagina's die in het volledige ontwerp komen ---------- */
  var melding = document.querySelector('[data-melding]');
  var meldTekst = document.querySelector('[data-melding-tekst]');
  var meldTimer;
  document.querySelectorAll('[data-komt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (!melding) return;
      meldTekst.textContent = a.getAttribute('data-komt') + ' volgt in het volledige ontwerp.';
      melding.classList.add('toon');
      clearTimeout(meldTimer);
      meldTimer = setTimeout(function () { melding.classList.remove('toon'); }, 2800);
    });
  });

  /* ---------- Menu sluitknop ---------- */
  var sluit = document.querySelector('[data-menusluit]');
  var menuknop = document.querySelector('[data-menuknop]');
  if (sluit && menuknop) sluit.addEventListener('click', function () { menuknop.click(); });

  /* ---------- Live openstatus (fail-open: zonder JS staan de vaste tijden er) ---------- */
  var uren = { 1: [480, 870], 2: [480, 1050], 3: [480, 1050], 4: [480, 1050], 5: [480, 1050], 6: [480, 960] };
  var dagNaam = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function tijd(m) { var u = Math.floor(m / 60), mm = m % 60; return u + '.' + (mm < 10 ? '0' : '') + mm; }
  function status() {
    var nu = new Date(), d = nu.getDay(), m = nu.getHours() * 60 + nu.getMinutes(), u = uren[d];
    if (u && m >= u[0] && m < u[1]) return { open: true, tekst: 'Nu open, tot ' + tijd(u[1]) + ' uur' };
    if (u && m < u[0]) return { open: false, tekst: 'Vandaag open vanaf ' + tijd(u[0]) + ' uur' };
    for (var i = 1; i <= 7; i++) {
      var nd = (d + i) % 7;
      if (uren[nd]) return { open: false, tekst: 'Nu gesloten, ' + (i === 1 ? 'morgen' : dagNaam[nd]) + ' open vanaf ' + tijd(uren[nd][0]) };
    }
  }
  var st = status();
  document.querySelectorAll('[data-open]').forEach(function (el) {
    el.querySelector('[data-open-tekst]').textContent = st.tekst;
    var stip = el.querySelector('.stip');
    if (stip) stip.classList.toggle('dicht', !st.open);
  });
  var vandaag = new Date().getDay();
  var dagRij = document.querySelector('[data-uren] [data-dag="' + (vandaag >= 2 && vandaag <= 5 ? 2 : vandaag) + '"]');
  if (dagRij) dagRij.classList.add('vandaag');

  /* ---------- Hero: lampgloed op de echte lampen in de foto ---------- */
  var hero = document.querySelector('.hero');
  var heroImg = hero && hero.querySelector('.hero-beeld img');
  function plaatsGloed() {
    if (!heroImg) return;
    var cw = hero.clientWidth, ch = hero.clientHeight, iw = 1672, ih = 941;
    var schaal = Math.max(cw / iw, ch / ih) * 1.02;
    var bw = iw * schaal, bh = ih * schaal;
    var ox = (cw - bw) * 0.58, oy = (ch - bh) * 0.5;
    hero.querySelectorAll('[data-gloed]').forEach(function (g) {
      var p = g.getAttribute('data-gloed').split(',');
      g.style.left = (ox + bw * parseFloat(p[0])) + 'px';
      g.style.top = (oy + bh * parseFloat(p[1])) + 'px';
    });
  }
  plaatsGloed();
  window.addEventListener('resize', plaatsGloed, { passive: true });

  /* ---------- Hero: meelstof dat in het lamplicht zweeft ---------- */
  var doek = document.querySelector('[data-meelstof]');
  if (doek && !kalm && doek.getContext) {
    var ctx = doek.getContext('2d'), stof = [], w, h, dpr = Math.min(window.devicePixelRatio || 1, 2), loopt = true;
    var aantal = window.innerWidth < 700 ? 34 : 80;
    function maat() { w = doek.clientWidth; h = doek.clientHeight; doek.width = w * dpr; doek.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function nieuw(start) {
      return { x: Math.random() * w, y: start ? Math.random() * h : h + 10, r: Math.random() * 1.6 + .4, vy: -(Math.random() * .25 + .06), vx: (Math.random() - .5) * .18, a: Math.random() * .5 + .15, f: Math.random() * Math.PI * 2 };
    }
    maat();
    for (var i = 0; i < aantal; i++) stof.push(nieuw(true));
    window.addEventListener('resize', maat, { passive: true });
    var zicht = new IntersectionObserver(function (e) { loopt = e[0].isIntersecting; if (loopt) requestAnimationFrame(teken); });
    zicht.observe(doek);
    function teken() {
      if (!loopt) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stof.length; i++) {
        var s = stof[i];
        s.f += .012; s.x += s.vx + Math.sin(s.f) * .12; s.y += s.vy;
        if (s.y < -10) stof[i] = s = nieuw(false);
        var licht = Math.max(0, 1 - Math.abs(s.x / w - .62) * 1.6);
        ctx.globalAlpha = s.a * (.35 + licht * .9);
        ctx.fillStyle = '#ffe9c4';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(teken);
    }
    requestAnimationFrame(teken);
  }

  /* ---------- Reviewcarrousel op mobiel ---------- */
  var rij = document.querySelector('[data-carrousel]');
  function schuif(richting) {
    var kaart = rij.firstElementChild;
    rij.scrollBy({ left: richting * (kaart.getBoundingClientRect().width + 16), behavior: kalm ? 'auto' : 'smooth' });
  }
  var vorige = document.querySelector('[data-vorige]'), volgende = document.querySelector('[data-volgende]');
  if (rij && vorige) vorige.addEventListener('click', function () { schuif(-1); });
  if (rij && volgende) volgende.addEventListener('click', function () { schuif(1); });

  /* ---------- Header: licht op de hero, papier zodra je scrolt ---------- */
  var balk = document.querySelector('[data-balk]');
  if (balk) {
    var check = function () { balk.classList.toggle('op-hero', window.scrollY < 10); };
    window.addEventListener('scroll', check, { passive: true });
    check();
  }
})();
