/* 't Caves: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript werken de starttijdlink, de video-links en de formulieren gewoon. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var sluitKnop = document.querySelector('[data-menusluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- starttijdbalk: Nexxchange wil de datum als D.M.JJJJ ---------- */
  var st = document.querySelector('[data-starttijd]');
  if (st) {
    var dIn = st.querySelector('[data-st-datum]'), dUit = st.querySelector('[data-nx-datum]');
    var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    var nu = new Date(); dIn.min = iso(nu); dIn.value = iso(nu);
    var zet = function () { var p = dIn.value.split('-'); dUit.value = p.length === 3 ? (+p[2]) + '.' + (+p[1]) + '.' + p[0] : ''; };
    dIn.addEventListener('change', zet); st.addEventListener('submit', zet); zet();
    var uur = st.querySelector('select[name="hour"]');
    if (uur && nu.getHours() >= 8 && nu.getHours() < 20) uur.value = String(nu.getHours() + 1);
  }

  /* ---------- het park van boven: spelden kiezen een zone ---------- */
  var park = document.querySelector('[data-park]');
  if (park) {
    var spelden = [].slice.call(park.querySelectorAll('[data-zone]'));
    var kies = function (id) {
      spelden.forEach(function (s) { s.setAttribute('aria-pressed', String(s.getAttribute('data-zone') === id)); });
      document.querySelectorAll('.zone').forEach(function (z) { z.classList.toggle('aan', z.id === 'zone-' + id); });
    };
    spelden.forEach(function (s) { s.addEventListener('click', function () { kies(s.getAttribute('data-zone')); }); });
  }

  /* ---------- hole-video's: YouTube pas laden na een klik ---------- */
  document.querySelectorAll('[data-yt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.getAttribute('data-yt') + '?autoplay=1&rel=0&modestbranding=1';
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      f.title = a.getAttribute('aria-label') || 'Vliegvideo van de hole';
      a.innerHTML = ''; a.appendChild(f); a.removeAttribute('href');
    }, { once: true });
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
      if (!f.querySelector('.bedankt')) {
        var dank = document.createElement('p'); dank.className = 'bedankt'; dank.setAttribute('role', 'status');
        dank.textContent = 'Je mailprogramma is geopend. Lukt dat niet? Mail dan naar ' + adres + ' of bel 040-2051805.';
        f.appendChild(dank);
      }
    });
  });

  /* ---------- lange uitklaplijsten op mobiel dicht, behalve de eerste ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    var eerste = {};
    document.querySelectorAll('details.vouw[open]').forEach(function (d) {
      var ouder = d.parentElement, sleutel = ouder.dataset.vouwId || (ouder.dataset.vouwId = String(Math.random()));
      if (eerste[sleutel]) d.removeAttribute('open');
      eerste[sleutel] = true;
    });
  }
})();
