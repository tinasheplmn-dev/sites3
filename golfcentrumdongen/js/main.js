/* Golfcentrum Dongen: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript werken de boekbalk (gewoon formulier), de links en de formulieren. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = document.querySelector('[data-menusluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- openstatus ---------- */
  var UREN = { 0: [7.5, 17.5], 1: [7.5, 18], 2: [7.5, 18], 3: [7.5, 21], 4: [7.5, 18], 5: [7.5, 18], 6: [7.5, 17.5] };
  var tijd = function (u) { var h = Math.floor(u), m = Math.round((u - h) * 60); return (h < 10 ? '0' : '') + h + '.' + (m < 10 ? '0' : '') + m; };
  (function () {
    var nu = new Date(), dag = nu.getDay(), uur = nu.getHours() + nu.getMinutes() / 60, u = UREN[dag], tekst, open = false;
    if (uur < u[0]) tekst = 'Vandaag open vanaf ' + tijd(u[0]) + ' uur';
    else if (uur < u[1]) { tekst = 'Nu geopend, tot ' + tijd(u[1]) + ' uur'; open = true; }
    else tekst = 'Gesloten, morgen open vanaf ' + tijd(UREN[(dag + 1) % 7][0]);
    document.querySelectorAll('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    document.querySelectorAll('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
    var rij = document.querySelector('[data-tijden] tr[data-dag="' + dag + '"]');
    if (rij) rij.classList.add('vandaag');
  })();

  /* ---------- headervideo: pauzeerknop en niet spelen bij minder beweging ---------- */
  var video = document.querySelector('[data-hero-video]');
  var vKnop = document.querySelector('[data-video-knop]');
  if (video && vKnop) {
    var zet = function () {
      vKnop.innerHTML = '<svg class="ico" aria-hidden="true"><use href="assets/iconen.svg#' + (video.paused ? 'i-speel' : 'i-pauze') + '"/></svg>';
      vKnop.setAttribute('aria-label', video.paused ? 'Video afspelen' : 'Video pauzeren');
    };
    if (kalm) video.pause();
    vKnop.addEventListener('click', function () { if (video.paused) video.play().catch(function () {}); else video.pause(); });
    video.addEventListener('play', zet); video.addEventListener('pause', zet); zet();
  }

  /* ---------- boekbalk: datum vanaf vandaag, spelers 1 tot 4 ---------- */
  var boek = document.querySelector('[data-boek]');
  if (boek) {
    var datum = boek.querySelector('[data-boek-datum]');
    var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    var nu = new Date();
    datum.min = iso(nu);
    if (!datum.value) datum.value = iso(nu);
    var max = new Date(); max.setDate(max.getDate() + 60); datum.max = iso(max);
    var aantal = 2, out = boek.querySelector('[data-aantal]'), veld = boek.querySelector('[data-groep]');
    var min = boek.querySelector('[data-min]'), plus = boek.querySelector('[data-plus]');
    var tel = function () { out.textContent = aantal; veld.value = aantal; min.disabled = aantal <= 1; plus.disabled = aantal >= 4; };
    min.addEventListener('click', function () { if (aantal > 1) { aantal--; tel(); } });
    plus.addEventListener('click', function () { if (aantal < 4) { aantal++; tel(); } });
    tel();
  }

  /* ---------- de baan: hole kiezen op de scorekaart ---------- */
  var podium = document.querySelector('[data-holes]');
  if (podium) {
    var tekeningen = [].slice.call(podium.querySelectorAll('[data-hole]'));
    var kaart = document.querySelector('[data-scorekaart]');
    var uitleg = document.querySelector('[data-hole-tekst]');
    var huidig = 0;
    var kies = function (i) {
      huidig = (i + tekeningen.length) % tekeningen.length;
      tekeningen.forEach(function (t, n) { t.classList.toggle('aan', n === huidig); });
      if (kaart) {
        kaart.querySelectorAll('[data-kol]').forEach(function (c) { c.classList.toggle('kol-aan', +c.getAttribute('data-kol') === huidig); });
        kaart.querySelectorAll('[data-kies]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-kies') === huidig)); });
      }
      if (uitleg) uitleg.textContent = tekeningen[huidig].getAttribute('data-tekst') || '';
    };
    if (kaart) kaart.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kies]'); if (b) kies(+b.getAttribute('data-kies'));
    });
    var v = document.querySelector('[data-hole-vorige]'), w = document.querySelector('[data-hole-volgende]');
    if (v) v.addEventListener('click', function () { kies(huidig - 1); });
    if (w) w.addEventListener('click', function () { kies(huidig + 1); });
    var start = /^#hole-(\d)$/.exec(location.hash);
    kies(start ? +start[1] - 1 : 0);
  }

  /* ---------- clubfilm: Vimeo pas laden na een klik ---------- */
  document.querySelectorAll('[data-film-start]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://player.vimeo.com/video/' + a.getAttribute('data-film-start') + '?autoplay=1&dnt=1&title=0&byline=0&portrait=0';
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      f.title = 'Clubfilm Golfcentrum Dongen';
      a.parentNode.appendChild(f);
      a.remove();
    });
  });

  /* ---------- WhatsApp-widget ---------- */
  var wa = document.querySelector('[data-wa]');
  if (wa) {
    var waKnop = wa.querySelector('[data-wa-knop]'), waKaart = wa.querySelector('#wa-kaart');
    var waZet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { waZet(waKaart.hidden); });
    wa.querySelector('[data-wa-sluit]').addEventListener('click', function () { waZet(false); waKnop.focus(); });
    document.querySelectorAll('[data-wa-open]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); waZet(true); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) waZet(false); });
  }

  /* ---------- carrouselpijlen ---------- */
  document.querySelectorAll('[data-vorige],[data-volgende]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = document.getElementById(b.getAttribute('data-vorige') || b.getAttribute('data-volgende'));
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: b.hasAttribute('data-vorige') ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- formulieren: netjes opgemaakte mail ---------- */
  document.querySelectorAll('[data-mailform]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      if (!f.checkValidity()) return;
      e.preventDefault();
      var regels = [];
      [].slice.call(f.elements).forEach(function (el) { if (el.name && el.value) regels.push(el.name + ': ' + el.value); });
      var adres = (f.getAttribute('action') || '').replace('mailto:', '');
      location.href = 'mailto:' + adres + '?subject=' + encodeURIComponent(f.getAttribute('data-onderwerp') || 'Bericht via de website') + '&body=' + encodeURIComponent(regels.join('\n'));
      var dank = document.createElement('p');
      dank.className = 'bedankt'; dank.setAttribute('role', 'status');
      dank.textContent = 'Je mailprogramma is geopend. Lukt dat niet? Mail dan naar ' + adres + ' of bel 0162 320 783.';
      if (!f.querySelector('.bedankt')) f.appendChild(dank);
    });
  });

  /* ---------- lange uitklaplijsten op mobiel dicht, behalve de eerste ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    var eerste = {};
    document.querySelectorAll('details.vouw[open]').forEach(function (d) {
      var ouder = d.parentElement;
      var sleutel = ouder.dataset.vouwId || (ouder.dataset.vouwId = String(Math.random()));
      if (eerste[sleutel]) d.removeAttribute('open');
      eerste[sleutel] = true;
    });
  }
})();
