/* Fit by Senna: site-eigen gedrag bovenop motion.js. Alles fail-open. */
(function () {
  'use strict';
  var dag = new Date().getDay(); // 0 = zondag
  var namen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var wie = { 1: 'Senna', 2: 'Henni', 3: 'Senna', 4: 'Henni', 5: 'Senna', 6: 'Henni' };
  var EN = document.documentElement.lang === 'en';   /* Engelse homepage: en/index.html */

  /* Vandaag-chip in de hero: wie traint er vandaag? */
  var chip = document.querySelector('[data-vandaag-tekst]');
  if (chip) {
    chip.textContent = EN
      ? (wie[dag] ? 'Group class with ' + wie[dag] + ' today' + (dag === 6 ? ', plus Girls Only' : '') : 'Group class with Senna again tomorrow')
      : wie[dag]
        ? 'Vandaag groepsles met ' + wie[dag] + (dag === 6 ? ' en Girls Only' : '')
        : 'Morgen weer groepsles met Senna';
  }

  /* Weekstok: vandaag oplichten en op mobiel naar vandaag schuiven */
  document.querySelectorAll('[data-weekstok]').forEach(function (stok) {
    var el = stok.querySelector('[data-dag="' + dag + '"]');
    if (!el) return;
    el.classList.add('vandaag');
    el.setAttribute('aria-label', 'Vandaag, ' + namen[dag] + ': ' + (wie[dag] || ''));
    if (window.matchMedia('(max-width: 860px)').matches) stok.scrollLeft = Math.max(0, el.offsetLeft - stok.offsetLeft - 24);
  });

  /* Video's: alleen spelen in beeld, en stil bij minder beweging */
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var videos = [].slice.call(document.querySelectorAll('video[data-video]'));
  if (kalm) videos.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
  else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        var v = it.target;
        if (it.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: '120px' });
    videos.forEach(function (v) { io.observe(v); });
  }

  /* Reviewcarrousel op mobiel */
  document.querySelectorAll('[data-blader]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var muur = document.querySelector('[data-reviews]');
      if (!muur) return;
      var kaart = muur.querySelector('.review');
      var stap = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
      muur.scrollBy({ left: stap * Number(knop.getAttribute('data-blader')), behavior: 'smooth' });
    });
  });

  /* Proefles gepland? Dan heet de knop in het menu "Mijn proefles" */
  try {
    var pl = JSON.parse(localStorage.getItem('fitbysenna-proefles'));
    if (pl && pl.account && pl.boeking) document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = EN ? 'My trial class' : 'Mijn proefles'; });
  } catch (e) {}

  /* Vraagformulier: stelt een WhatsApp- of mailbericht op, er gaat niets naar een server */
  var form = document.querySelector('[data-vraag]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var bericht = 'Hoi Senna, ik heb een vraag over Fit by Senna.\nNaam: ' + (d.get('naam') || '') + '\nVraag: ' + (d.get('vraag') || '');
      var via = e.submitter && e.submitter.getAttribute('data-via');
      if (via === 'mail') location.href = 'mailto:fitbysenna@icloud.com?subject=' + encodeURIComponent('Vraag over Fit by Senna') + '&body=' + encodeURIComponent(bericht);
      else window.open('https://wa.me/31643866188?text=' + encodeURIComponent(bericht), '_blank', 'noopener');
    });
  }
})();
