/* Levant: site-eigen gedrag. Alles fail-open: zonder dit script werkt elke link en elk formulier nog. */
(function () {
  'use strict';
  var html = document.documentElement;
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function perFrame(fn) { var b = false; return function () { if (b) return; b = true; requestAnimationFrame(function () { b = false; fn(); }); }; }
  function twee(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- Hero: video trekt samen tot een boogvenster ---------- */
  var hero = document.querySelector('.hero');
  if (hero && !kalm) {
    var groot = window.matchMedia('(min-width: 961px)');
    var stand = function () {
      var r = hero.getBoundingClientRect();
      var ruimte = groot.matches ? (hero.offsetHeight - window.innerHeight) : window.innerHeight * .9;
      var p = Math.min(Math.max(-r.top / Math.max(ruimte, 1), 0), 1);
      if (!groot.matches) p = 0;
      hero.style.setProperty('--hp', p.toFixed(3));
    };
    window.addEventListener('scroll', perFrame(stand), { passive: true });
    window.addEventListener('resize', perFrame(stand), { passive: true });
    stand();
  }
  /* video: op mobiel de lichte versie, bij minder beweging stilstaand */
  var vid = document.querySelector('.hero-media video');
  if (vid) {
    if (kalm) { vid.removeAttribute('autoplay'); vid.pause(); }
    var p = vid.play && vid.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* ---------- Starttijd zoeken: naar Nexxchange met datum en uur ---------- */
  document.querySelectorAll('[data-teetijd]').forEach(function (form) {
    var datum = form.querySelector('input[type="date"]');
    if (datum) {
      var nu = new Date();
      var iso = nu.getFullYear() + '-' + twee(nu.getMonth() + 1) + '-' + twee(nu.getDate());
      if (!datum.value) datum.value = iso;
      datum.min = iso;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var basis = form.getAttribute('action');
      var d = datum && datum.value ? datum.value.split('-') : null;
      var uur = form.querySelector('select[name="hour"]');
      var url = basis + (d ? '?date=' + d[2] + '.' + d[1] + '.' + d[0] : '');
      if (uur && uur.value) url += (d ? '&' : '?') + 'hour=' + uur.value;
      window.open(url, '_blank', 'noopener');
    });
  });

  /* ---------- Holeverkenner ---------- */
  document.querySelectorAll('[data-holes]').forEach(function (blok) {
    var knoppen = [].slice.call(blok.querySelectorAll('[data-hole]'));
    var beelden = [].slice.call(blok.querySelectorAll('.hole-plaat img'));
    var nr = blok.querySelector('.hole-nr');
    var par = blok.querySelector('[data-par]');
    var afst = blok.querySelector('[data-afstand]');
    var noot = blok.querySelector('.hole-noot');
    function kies(i, focus) {
      knoppen.forEach(function (k, j) { k.setAttribute('aria-selected', String(i === j)); k.tabIndex = i === j ? 0 : -1; });
      beelden.forEach(function (b, j) {
        if (j === i && b.dataset.src) { b.src = b.dataset.src; b.removeAttribute('data-src'); }
        b.classList.toggle('aan', j === i);
      });
      var k = knoppen[i];
      if (nr) nr.textContent = k.dataset.hole;
      if (par) par.textContent = 'Par ' + k.dataset.par;
      if (afst) afst.textContent = k.dataset.afstand + ' meter';
      if (noot) noot.textContent = k.dataset.noot || '';
      if (focus) k.focus();
    }
    knoppen.forEach(function (k, i) {
      k.addEventListener('click', function () { kies(i); });
      k.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); kies((i + 1) % knoppen.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); kies((i - 1 + knoppen.length) % knoppen.length, true); }
      });
    });
    /* de volgende plattegrond alvast laden zodra de sectie in beeld komt */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        beelden.forEach(function (b) { if (b.dataset.src) { b.src = b.dataset.src; b.removeAttribute('data-src'); } });
        io.disconnect();
      }, { rootMargin: '300px' });
      io.observe(blok);
    }
  });

  /* ---------- Open-status restaurant (dagelijks 10.00-22.00) ---------- */
  document.querySelectorAll('[data-openstatus]').forEach(function (chip) {
    var nu = new Date();
    var m = nu.getHours() * 60 + nu.getMinutes();
    var tekst = chip.querySelector('.tekst');
    var stip = chip.querySelector('.stip');
    if (m >= 600 && m < 1320) {
      tekst.textContent = 'Restaurant nu open, tot 22.00 uur';
    } else if (m < 600) {
      tekst.textContent = 'Restaurant opent vandaag om 10.00 uur'; stip.classList.add('dicht');
    } else {
      tekst.textContent = 'Restaurant morgen weer open vanaf 10.00 uur'; stip.classList.add('dicht');
    }
  });

  /* ---------- Weer op de baan (Open-Meteo, geen sleutel) en baanstatus ---------- */
  var weerEl = document.querySelector('[data-weer]');
  if (weerEl && window.fetch) {
    var icoon = function (code) {
      if (code === 0 || code === 1) return 'zonweer';
      if (code >= 71 && code <= 77) return 'sneeuw';
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 99)) return 'regen';
      return 'wolk';
    };
    fetch('https://api.open-meteo.com/v1/forecast?latitude=51.585&longitude=5.441&current=temperature_2m,weather_code&timezone=Europe%2FAmsterdam')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.current) return;
        var t = Math.round(d.current.temperature_2m);
        weerEl.querySelector('use').setAttribute('href', 'assets/iconen.svg#i-' + icoon(d.current.weather_code));
        weerEl.querySelector('.tekst').textContent = 'Nu ' + t + '° op de baan';
        weerEl.hidden = false;
      }).catch(function () {});
  }
  var statusEl = document.querySelector('[data-baanstatus]');
  if (statusEl && window.fetch) {
    fetch('assets/baanstatus.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (s) {
      var oud = (Date.now() - new Date(s.bijgewerkt).getTime()) / 36e5;
      if (!(oud >= 0 && oud < 36)) return; /* verouderd: liever niets tonen dan iets onjuists */
      statusEl.querySelector('.tekst').textContent = 'Baan ' + s.baan.toLowerCase() + (s.buggies ? ', buggy’s ' + s.buggies.toLowerCase() : '');
      statusEl.hidden = false;
    }).catch(function () {});
  }

  /* ---------- Menukaart: op mobiel alleen de eerste groep open ---------- */
  if (window.matchMedia('(max-width: 860px)').matches) {
    document.querySelectorAll('[data-inklap]').forEach(function (groep) {
      groep.querySelectorAll('details').forEach(function (d, i) { if (i > 0) d.removeAttribute('open'); });
    });
  }

  /* ---------- Carrousel-pijlen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var id = rij.getAttribute('data-carrousel');
    document.querySelectorAll('[data-carrousel-voor="' + id + '"] button').forEach(function (b, i) {
      b.addEventListener('click', function () {
        var kaart = rij.firstElementChild;
        var stap = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: i === 0 ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- Formulieren: nette e-mail met alles ingevuld ---------- */
  document.querySelectorAll('[data-mailformulier]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var aan = form.getAttribute('data-aan');
      var onderwerp = form.getAttribute('data-onderwerp') || 'Bericht via levant.nl';
      var regels = [];
      [].slice.call(form.elements).forEach(function (el) {
        if (!el.name || el.type === 'submit') return;
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
        if (!el.value) return;
        var lbl = el.getAttribute('data-label') || el.name;
        regels.push(lbl + ': ' + el.value);
      });
      var naam = form.querySelector('[name="naam"]');
      if (naam && naam.value) onderwerp += ' (' + naam.value + ')';
      location.href = 'mailto:' + aan + '?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n') + '\n\n');
      var bev = form.parentElement.querySelector('.bevestiging');
      if (bev) { bev.hidden = false; form.hidden = true; bev.setAttribute('tabindex', '-1'); bev.focus(); }
    });
  });
  /* datumvelden in formulieren: niet in het verleden */
  document.querySelectorAll('.formulier input[type="date"]').forEach(function (d) {
    var nu = new Date(); d.min = nu.getFullYear() + '-' + twee(nu.getMonth() + 1) + '-' + twee(nu.getDate());
  });

  /* ---------- jaartal ---------- */
  document.querySelectorAll('[data-jaar]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
