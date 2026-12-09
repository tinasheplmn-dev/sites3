/* Fit-Bokx: site-eigen gedrag bovenop motion.js. Alles fail-open: zonder JS staat er gewoon een complete pagina. */
(function () {
  'use strict';
  var nu = new Date();
  var dag = nu.getDay();               // 0 = zondag
  var minuut = nu.getHours() * 60 + nu.getMinutes();

  /* Live status-chip: wanneer is de eerstvolgende avond-boksles? (doordeweeks 19.30-21.30) */
  var status = document.querySelector('[data-status-tekst]');
  if (status) {
    var stip = document.querySelector('[data-status] .status-stip');
    var werkdag = dag >= 1 && dag <= 5;
    var tekst;
    if (werkdag && minuut >= 1170 && minuut < 1290) tekst = 'Nu boksles in de hal, tot 21.30';
    else if (werkdag && minuut < 1170) tekst = 'Vanavond boksles, 19.30-21.30';
    else if (dag === 5 || dag === 6) tekst = dag === 5 ? 'Morgenochtend boksles, kijk in de app' : 'Maandagavond weer boksles, 19.30';
    else if (dag === 0) tekst = 'Morgenavond boksles, 19.30-21.30';
    else tekst = 'Morgenavond weer boksles, 19.30';
    status.textContent = tekst;
    if (stip && !(werkdag && minuut < 1290)) stip.classList.add('uit');
  }

  /* Weekbord: vandaag oplichten, en op mobiel naar vandaag schuiven */
  document.querySelectorAll('[data-weekbord]').forEach(function (bord) {
    var vandaag = bord.querySelector('[data-dag="' + dag + '"]');
    if (!vandaag) return;
    vandaag.classList.add('vandaag');
    if (window.matchMedia('(max-width: 860px)').matches) {
      bord.scrollLeft = Math.max(0, vandaag.offsetLeft - bord.offsetLeft - 20);
    }
  });

  /* Reviewcarrousel op mobiel: twee pijlknoppen */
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
    var pl = JSON.parse(localStorage.getItem('fitbokx-proefles'));
    if (pl && pl.account && pl.boeking) document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = 'Mijn proefles'; });
  } catch (e) {}

  /* Vraagformulier: stelt een WhatsApp- of mailbericht op, er gaat niets naar een server */
  var form = document.querySelector('[data-vraag]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var bericht = 'Hoi Werner, ik heb een vraag over Fit-Bokx.\nNaam: ' + (d.get('naam') || '') + '\nVraag: ' + (d.get('vraag') || '');
      var via = e.submitter && e.submitter.getAttribute('data-via');
      if (via === 'mail') location.href = 'mailto:info@fit-bokx.nl?subject=' + encodeURIComponent('Vraag over Fit-Bokx') + '&body=' + encodeURIComponent(bericht);
      else window.open('https://wa.me/31652534253?text=' + encodeURIComponent(bericht), '_blank', 'noopener');
    });
  }
})();
