/* De Hooghei: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript zijn de reserveerknoppen gewone links naar eet.nu,
   staan alle activiteiten zichtbaar en is de WhatsApp-knop een gewone link. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var WA = '31653360392';

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- openstatus restaurant (wintertijden) ---------- */
  (function () {
    var nu = new Date(), d = nu.getDay(), uur = nu.getHours() + nu.getMinutes() / 60, tekst, open = false;
    var OPEN = { 4: 16.5, 5: 16.5, 6: 11.5, 0: 11.5 };
    var volgende = function () { for (var i = 1; i < 8; i++) { var x = (d + i) % 7; if (OPEN[x] !== undefined) return [['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][x], OPEN[x]]; } };
    var fmt = function (u) { return u === 16.5 ? '16.30' : '11.30'; };
    if (OPEN[d] === undefined) { var v = volgende(); tekst = 'Restaurant vandaag alleen voor groepen, ' + v[0] + ' open vanaf ' + fmt(v[1]); }
    else if (uur < OPEN[d]) tekst = 'Restaurant vandaag open vanaf ' + fmt(OPEN[d]) + ' uur';
    else if (uur < 23) { tekst = 'Restaurant nu geopend'; open = true; }
    else { var w = volgende(); tekst = 'Gesloten, ' + w[0] + ' open vanaf ' + fmt(w[1]); }
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();

  /* ---------- hero: de drie deuren kleuren de achtergrond ---------- */
  var lagen = $$('[data-hero-lagen] .hero-laag');
  if (lagen.length) {
    var zet = function (naam) { lagen.forEach(function (l) { l.classList.toggle('aan', l.getAttribute('data-laag-naam') === naam); }); };
    var timer;
    $$('[data-deur]').forEach(function (deur) {
      var k = deur.getAttribute('data-deur');
      ['pointerenter', 'focus'].forEach(function (ev) { deur.addEventListener(ev, function () { clearTimeout(timer); zet(k); }); });
      ['pointerleave', 'blur'].forEach(function (ev) { deur.addEventListener(ev, function () { timer = setTimeout(function () { zet('start'); }, 350); }); });
    });
  }

  /* ---------- reserveren: eet.nu in een venster, met de gewone link als vangnet ---------- */
  var venster = $('[data-reserveer-venster]'), frame = $('[data-reserveer-frame]');
  if (venster && typeof venster.showModal === 'function') {
    $$('[data-reserveer]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (window.innerWidth < 520) return; /* op een smal scherm gewoon de pagina van eet.nu */
        e.preventDefault();
        if (!frame.firstChild) frame.innerHTML = '<iframe src="https://reserveringen.eet.nu/hungry/restaurants/34927/reservations/new?embed=true&locale=nl&source=self&variant=realtime%2Fboxed#/step_one" title="Reserveer een tafel bij De Hooghei" loading="lazy"></iframe>';
        venster.showModal();
      });
    });
    $('[data-reserveer-sluit]', venster).addEventListener('click', function () { venster.close(); });
    venster.addEventListener('click', function (e) { if (e.target === venster) venster.close(); });
  }

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = $('[data-wa-knop]'), waKaart = $('#wa-kaart');
  if (waKnop && waKaart) {
    var toon = function (aan) { waKaart.hidden = !aan; waKnop.setAttribute('aria-expanded', String(aan)); };
    waKnop.addEventListener('click', function () { toon(waKaart.hidden); });
    $('[data-wa-sluit]', waKaart).addEventListener('click', function () { toon(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) toon(false); });
  }

  /* ---------- filters (arrangementen en activiteiten) ---------- */
  $$('[data-filter]').forEach(function (groep) {
    var naam = groep.getAttribute('data-filter'), doel = $('[data-filter-doel="' + naam + '"]');
    if (!doel) return;
    $$('button', groep).forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        $$('button', groep).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-cat]', doel).forEach(function (k) { k.hidden = f !== 'alles' && k.getAttribute('data-cat') !== f; });
      });
    });
  });

  /* ---------- Friends: verlopen data weg, eerstvolgende bovenaan ---------- */
  var fr = $('[data-friends]');
  if (fr) {
    var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
    var eerste = null;
    $$('[data-datum]', fr).forEach(function (li) {
      var dt = new Date(li.getAttribute('data-datum') + 'T23:00');
      if (dt < vandaag) li.classList.add('voorbij'); else if (!eerste) { eerste = li; li.classList.add('voorbij'); }
    });
    if (eerste) $('[data-friends-volgende]', fr).textContent = 'Zaterdag ' + eerste.textContent;
  }

  /* ---------- aanvraagformulier: via WhatsApp of e-mail ---------- */
  var form = $('[data-aanvraag]');
  if (form) {
    var q = new URLSearchParams(location.search).get('arrangement');
    if (q) {
      $('[data-arrangement]', form).value = q;
      var soort = $('[data-soort]', form), ql = q.toLowerCase();
      if (/kinder/.test(ql)) soort.value = 'Kinderfeestje';
      else if (/school/.test(ql)) soort.value = 'Schooluitje';
      else if (/feest/.test(ql)) soort.value = 'Feest of bruiloft';
    }
    var via = 'wa';
    $$('[data-via]', form).forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var regels = [];
      $$('input, select, textarea', form).forEach(function (el) { var v = (el.value || '').trim(); if (el.name && v) regels.push(el.name + ': ' + v); });
      var tekst = 'Aanvraag via de website\n\n' + regels.join('\n');
      if (via === 'mail') location.href = 'mailto:info@hooghei.nl?subject=' + encodeURIComponent('Aanvraag via de website') + '&body=' + encodeURIComponent(tekst);
      else { var w = window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(tekst), '_blank', 'noopener'); if (!w) location.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(tekst); }
    });
  }

  /* ---------- carrouselpijlen ---------- */
  $$('[data-vorige],[data-volgende]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = document.getElementById(b.getAttribute('data-vorige') || b.getAttribute('data-volgende'));
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: b.hasAttribute('data-vorige') ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- lange kaarten op mobiel dicht, behalve de eerste ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    $$('.vouwen').forEach(function (g) { $$('details.vouw[open]', g).forEach(function (d, i) { if (i > 0) d.removeAttribute('open'); }); });
  }
})();
