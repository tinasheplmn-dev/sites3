/* Kickfit: site-eigen gedrag bovenop motion.js. Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobiel = window.matchMedia('(max-width: 860px)').matches;
  /* Engelse homepage staat in en/: paden en labels daarop aanpassen */
  var EN = document.documentElement.lang === 'en';
  var BASIS = EN ? '../' : '';

  /* menu sluiten vanuit het menu zelf */
  var sluit = document.querySelector('[data-menusluit]');
  var menuknop = document.querySelector('[data-menuknop]');
  if (sluit && menuknop) sluit.addEventListener('click', function () { if (menuknop.getAttribute('aria-expanded') === 'true') menuknop.click(); menuknop.focus(); });

  /* hero-video: juiste bron per scherm, pauzeknop, stil bij minder beweging */
  var video = document.querySelector('[data-hero-video]');
  var vknop = document.querySelector('[data-video-knop]');
  if (video) {
    var bron = BASIS + (mobiel ? 'assets/video/hero-mobiel.mp4' : (window.innerWidth <= 1400 ? 'assets/video/hero-720.mp4' : 'assets/video/hero-1080.mp4'));
    if (mobiel) video.poster = BASIS + 'assets/img/hero-poster-mobiel.webp';
    video.innerHTML = '';
    video.src = bron;
    var zetKnop = function () {
      if (!vknop) return;
      var loopt = !video.paused;
      vknop.innerHTML = '<svg class="icoon" aria-hidden="true"><use href="' + BASIS + 'assets/iconen.svg#' + (loopt ? 'i-pauze' : 'i-play') + '"/></svg>';
      vknop.setAttribute('aria-label', EN ? (loopt ? 'Pause video' : 'Play video') : (loopt ? 'Video pauzeren' : 'Video afspelen'));
    };
    if (kalm) { video.removeAttribute('autoplay'); video.pause(); }
    else { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    video.addEventListener('play', zetKnop); video.addEventListener('pause', zetKnop);
    if (vknop) vknop.addEventListener('click', function () { if (video.paused) video.play(); else video.pause(); });
    zetKnop();
  }

  /* WhatsApp-widget */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { zet(waKaart.hidden); });
    var x = document.querySelector('[data-wa-sluit]');
    if (x) x.addEventListener('click', function () { zet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zet(false); });
  }

  /* abonnementen: 12 maanden of Flex */
  document.querySelectorAll('[data-schakel]').forEach(function (schakel) {
    var blok = schakel.parentElement;
    schakel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var lt = b.dataset.looptijd;
      schakel.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      blok.querySelectorAll('[data-prijs]').forEach(function (p) { p.textContent = '€' + p.dataset[lt]; });
      blok.querySelectorAll('[data-jaar-link]').forEach(function (a) { a.href = lt === 'jaar' ? a.dataset.jaarLink : a.dataset.flexLink; });
    });
  });

  /* HYROX-klok: telt op zodra hij in beeld komt */
  var klok = document.querySelector('[data-klok]');
  if (klok && !kalm && 'IntersectionObserver' in window) {
    var start = null, timer = null;
    var twee = function (n) { return (n < 10 ? '0' : '') + n; };
    var tik = function () { var s = Math.floor((Date.now() - start) / 1000) + 754; klok.textContent = twee(Math.floor(s / 3600)) + ':' + twee(Math.floor(s / 60) % 60) + ':' + twee(s % 60); };
    new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (e.isIntersecting && !timer) { if (!start) start = Date.now(); tik(); timer = setInterval(tik, 1000); }
      else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
    }); }).observe(klok);
  }

  /* carrousel-pijlen */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var sectie = rij.closest('section'); if (!sectie) return;
    var stap = function (r) { var k = rij.firstElementChild; rij.scrollBy({ left: r * (k ? k.getBoundingClientRect().width + 16 : 300), behavior: kalm ? 'auto' : 'smooth' }); };
    var v = sectie.querySelector('[data-vorige]'), n = sectie.querySelector('[data-volgende]');
    if (v) v.addEventListener('click', function () { stap(-1); });
    if (n) n.addEventListener('click', function () { stap(1); });
  });

  /* vragen: op mobiel alleen de eerste open */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('.vragen').forEach(function (v) { v.querySelectorAll('details').forEach(function (d, i) { if (i) d.open = false; }); });
  }

  /* SportBit-rooster: start de widget zodra het script er is (de knop eronder blijft altijd werken) */
  var sb = document.querySelector('script[data-sportbit]');
  if (sb && document.getElementById('sportbit-rooster')) {
    var init = function () { try { if (window.embed_rooster) window.embed_rooster.init('https://kickfit.sportbitapp.nl/', null); } catch (e) {} };
    if (window.embed_rooster) init(); else sb.addEventListener('load', init);
  }

  /* contactformulier: bericht klaarzetten in WhatsApp of mail */
  var form = document.querySelector('[data-contactform]');
  if (form) {
    var via = 'wa';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['naam', 'tel'].forEach(function (id) {
        var veld = form.querySelector('#' + id), fout = veld.parentElement.querySelector('.fout'), leeg = !veld.value.trim();
        if (fout) fout.hidden = !leeg; veld.setAttribute('aria-invalid', String(leeg));
        if (leeg && ok) { veld.focus(); ok = false; }
      });
      if (!ok) return;
      var d = new FormData(form);
      var tekst = 'Hoi Kickfit!\n\nOnderwerp: ' + d.get('onderwerp') + '\n' + (String(d.get('bericht') || '').trim() ? d.get('bericht') + '\n' : '') + '\nNaam: ' + d.get('naam') + '\nBereikbaar via: ' + d.get('tel');
      var url = via === 'wa' ? 'https://wa.me/31765327601?text=' + encodeURIComponent(tekst) : 'mailto:contact@kickfit.nl?subject=' + encodeURIComponent('Vraag via de website: ' + d.get('onderwerp')) + '&body=' + encodeURIComponent(tekst);
      if (via === 'wa') window.open(url, '_blank', 'noopener'); else location.href = url;
      form.hidden = true;
      var bedankt = document.querySelector('[data-bedankt]'); if (bedankt) { bedankt.hidden = false; bedankt.focus(); }
    });
  }
})();
