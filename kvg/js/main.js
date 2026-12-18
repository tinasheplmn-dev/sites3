/* KVG: site-eigen gedrag bovenop motion.js.
   - kompasring draait mee met je scroll (--scroll op de kompassen)
   - rooster: vandaag uitgelicht, live chip met de eerstvolgende les
   - route-kiezer (tabs), fail-open: zonder JS staan alle panelen onder elkaar
   - carrouselknoppen, WhatsApp-widget, contactformulier naar WhatsApp of mail
   Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Kompas draait mee ---------- */
  var kompassen = [].slice.call(document.querySelectorAll('.kompas'));
  if (kompassen.length && !kalm) {
    var bezig = false;
    var zet = function () {
      bezig = false;
      var p = Math.min(1, window.scrollY / (window.innerHeight * 1.4));
      kompassen.forEach(function (k) { k.style.setProperty('--scroll', p.toFixed(4)); });
    };
    window.addEventListener('scroll', function () { if (!bezig) { bezig = true; requestAnimationFrame(zet); } }, { passive: true });
    zet();
  }

  /* ---------- Rooster: vandaag en eerstvolgende les ---------- */
  var R = window.KVG_ROOSTER || [];
  // Engelse homepage (en/): zelfde rooster, Engelse woorden
  var EN = document.documentElement.lang === 'en';
  var DAGEN = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var LES_EN = { 'Kabouters 4-6 jaar': 'Kabouters 4-6 years', 'Kinderen 7-11 jaar': 'Children 7-11 years', 'Jeugd 12-17 jaar': 'Teens 12-17 years', 'Techniek & sparren': 'Technique & sparring', 'Bokszaktraining': 'Heavy bag training', 'Kickboksbootcamp': 'Kickboxing bootcamp', 'Kickboksen outdoor': 'Outdoor kickboxing', 'Ladies only': 'Ladies only' };
  var les = function (n) { return EN ? (LES_EN[n] || n) : n; };
  var nu = new Date(), dag = nu.getDay(), m = nu.getHours() * 60 + nu.getMinutes();
  var min = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var punt = function (t) { return t.replace(':', '.'); };
  document.querySelectorAll('[data-dag="' + dag + '"]').forEach(function (el) { el.classList.add('vandaag'); });

  var chip = document.querySelector('[data-vandaag-chip]');
  if (chip && R.length) {
    var tekst = null;
    var vandaag = R.filter(function (r) { return r[0] === dag; }).sort(function (a, b) { return min(a[1]) - min(b[1]); });
    for (var i = 0; i < vandaag.length; i++) {
      var r = vandaag[i];
      if (m >= min(r[1]) && m < min(r[2])) { tekst = EN ? 'On now: ' + les(r[3]) + ', until ' + r[2] : 'Nu bezig: ' + r[3] + ', tot ' + punt(r[2]); break; }
      if (m < min(r[1])) { tekst = EN ? 'Still today: ' + les(r[3]) + ' at ' + r[1] : 'Vandaag nog: ' + r[3] + ' om ' + punt(r[1]); break; }
    }
    if (!tekst) {
      for (var d = 1; d <= 7; d++) {
        var dd = (dag + d) % 7;
        var lessen = R.filter(function (x) { return x[0] === dd; }).sort(function (a, b) { return min(a[1]) - min(b[1]); });
        if (lessen.length) { tekst = EN ? 'Next class: ' + (d === 1 ? 'tomorrow' : DAGEN[dd]) + ' ' + lessen[0][1] : 'Eerstvolgende les: ' + (d === 1 ? 'morgen' : DAGEN[dd]) + ' ' + punt(lessen[0][1]); break; }
      }
    }
    if (tekst) chip.innerHTML = '<span class="stip" aria-hidden="true"></span>' + tekst;
  }

  /* ---------- Route-kiezer ---------- */
  document.querySelectorAll('[data-kiezer]').forEach(function (kiezer) {
    var tabs = [].slice.call(kiezer.querySelectorAll('[role="tab"]'));
    var panelen = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var kies = function (n, focus) {
      tabs.forEach(function (t, k) {
        var aan = k === n;
        t.setAttribute('aria-selected', String(aan));
        t.tabIndex = aan ? 0 : -1;
        if (panelen[k]) panelen[k].hidden = !aan;
      });
      if (focus) tabs[n].focus();
    };
    tabs.forEach(function (t, n) {
      t.addEventListener('click', function () { kies(n); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); kies((n + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); kies((n - 1 + tabs.length) % tabs.length, true); }
      });
    });
    kies(0);
  });

  /* ---------- Carrousel-knoppen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var ouder = rij.parentElement;
    var breedte = function () { var k = rij.firstElementChild; return k ? k.getBoundingClientRect().width + 16 : 300; };
    var v = ouder.querySelector('[data-carrousel-vorige]'), w = ouder.querySelector('[data-carrousel-volgende]');
    if (v) v.addEventListener('click', function () { rij.scrollBy({ left: -breedte(), behavior: kalm ? 'auto' : 'smooth' }); });
    if (w) w.addEventListener('click', function () { rij.scrollBy({ left: breedte(), behavior: kalm ? 'auto' : 'smooth' }); });
  });

  /* ---------- Lange lijsten op mobiel inklappen (fail-open) ---------- */
  if (window.matchMedia('(max-width: 860px)').matches) {
    document.querySelectorAll('details[data-mobiel-dicht]').forEach(function (d) { d.open = false; });
  }

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zetWa = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { zetWa(waKaart.hidden); });
    var sluit = document.querySelector('[data-wa-sluit]');
    if (sluit) sluit.addEventListener('click', function () { zetWa(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) zetWa(false); });
  }

  /* ---------- Contactformulier: bericht via WhatsApp of mail ---------- */
  var form = document.querySelector('[data-contact]');
  if (form) {
    var meld = function (veld, t) { var f = form.querySelector('[data-fout="' + veld + '"]'); if (f) { f.textContent = t; f.hidden = !t; } };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var naam = (f.get('naam') || '').trim();
      var vraag = (f.get('vraag') || '').trim();
      var voor = f.get('voor') || '';
      var ok = true;
      meld('naam', naam ? '' : 'Vul je naam in, dan weten we wie we spreken.'); if (!naam) ok = false;
      meld('vraag', vraag ? '' : 'Schrijf kort je vraag of wens.'); if (!vraag) ok = false;
      if (!ok) return;
      var tekst = 'Hoi KVG! Ik ben ' + naam + (voor ? ' (' + voor + ')' : '') + '.\n\n' + vraag;
      var kanaal = (e.submitter && e.submitter.value) || 'whatsapp';
      var href = kanaal === 'mail'
        ? 'mailto:info@kickboksendenbosch.nl?subject=' + encodeURIComponent('Vraag via de website: ' + naam) + '&body=' + encodeURIComponent(tekst)
        : 'https://wa.me/31655123702?text=' + encodeURIComponent(tekst);
      if (kanaal === 'mail') window.location.href = href; else window.open(href, '_blank', 'noopener');
      var klaar = document.querySelector('[data-contact-klaar]');
      if (klaar) { klaar.hidden = false; klaar.focus(); }
    });
  }

  /* ---------- Wie al een proefles heeft staan, ziet "Mijn proefles" in het menu ---------- */
  try {
    var pl = JSON.parse(localStorage.getItem('kvg-proefles') || 'null');
    if (pl && pl.account && pl.boeking) {
      document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = document.documentElement.lang === 'en' ? 'My trial class' : 'Mijn proefles'; });
    }
  } catch (e) {}
})();
