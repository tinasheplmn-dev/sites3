/* De Hoge Kleij: site-eigen interactie. motion.js doet reveals, menu, header en actiebalk. */
(function () {
  'use strict';
  /* ?foto=1: alles direct laden, voor schermafdrukken */
  if (/[?&]foto=1/.test(location.search)) document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL = '033 - 461 69 44';
  var TEL_LINK = 'tel:+31334616944';
  var MAIL = 'caddiemaster@hogekleij.nl';
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- hero-slideshow met voortgang ---------- */
  var dias = document.querySelector('[data-dias]');
  if (dias) {
    var beelden = [].slice.call(dias.querySelectorAll('img'));
    var streepjes = [].slice.call(document.querySelectorAll('[data-dia-streepjes] button'));
    var teller = document.querySelector('[data-dia-teller]');
    var pauzeKnop = document.querySelector('[data-dia-pauze]');
    var DUUR = 7000, nu = 0, klok = null, gepauzeerd = kalm;
    document.documentElement.style.setProperty('--dia-duur', DUUR + 'ms');
    var toon = function (i) {
      beelden[nu].classList.remove('aan');
      nu = (i + beelden.length) % beelden.length;
      beelden[nu].classList.add('aan');
      streepjes.forEach(function (s, j) {
        s.classList.remove('aan');
        s.classList.toggle('voorbij', j < nu);
        void s.offsetWidth;
        if (j === nu) s.classList.add('aan');
      });
      if (teller) teller.textContent = pad2(nu + 1) + ' / ' + pad2(beelden.length);
    };
    var start = function () { clearInterval(klok); if (!gepauzeerd) klok = setInterval(function () { toon(nu + 1); }, DUUR); };
    streepjes.forEach(function (s, j) { s.addEventListener('click', function () { toon(j); start(); }); });
    if (pauzeKnop) {
      var zetPauze = function () {
        pauzeKnop.innerHTML = '<svg class="ico" aria-hidden="true"><use href="assets/iconen.svg#' + (gepauzeerd ? 'i-speel' : 'i-pauze') + '"/></svg>';
        pauzeKnop.setAttribute('aria-label', gepauzeerd ? 'Speel de foto’s af' : 'Pauzeer de foto’s');
        document.querySelector('[data-dia-streepjes]').classList.toggle('pauze', gepauzeerd);
      };
      pauzeKnop.addEventListener('click', function () { gepauzeerd = !gepauzeerd; zetPauze(); start(); });
      zetPauze();
    }
    /* de volgende dia's pas laden als de eerste staat */
    window.addEventListener('load', function () { beelden.forEach(function (b) { b.loading = 'eager'; }); });
    start();
  }

  /* ---------- caddiemaster: nu bereikbaar? ---------- */
  function caddiemasterTijden(d) {
    var m = d.getMonth() + 1, weekend = d.getDay() === 0 || d.getDay() === 6;
    if (weekend) return (m >= 5 && m <= 9) ? [8.5, 14] : [9, 13];
    if (m >= 5 && m <= 9) return [8.5, 17];
    if (m === 3 || m === 4 || m === 10) return [9, 16];
    return [9, 15];
  }
  var tijd = function (u) { return pad2(Math.floor(u)) + '.' + pad2(Math.round((u % 1) * 60)); };
  var chip = document.querySelector('[data-open-chip]');
  if (chip) {
    var d = new Date(), uur = d.getHours() + d.getMinutes() / 60, t = caddiemasterTijden(d), stip = '<span class="stip"></span>';
    if (uur >= t[0] && uur < t[1]) chip.innerHTML = stip + 'Caddiemaster nu bereikbaar, tot ' + tijd(t[1]) + ' uur';
    else {
      var morgen = new Date(d); if (uur >= t[1]) morgen.setDate(d.getDate() + 1);
      var tm = caddiemasterTijden(morgen);
      chip.innerHTML = '<span class="stip dicht"></span>Caddiemaster ' + (uur < t[0] ? 'vandaag' : 'morgen') + ' weer vanaf ' + tijd(tm[0]) + ' uur';
    }
  }

  /* ---------- starttijdzoeker ----------
     Regels van de club: greenfee op ma, di en do de hele dag; za en zo na 15.00 uur;
     wo en vr alleen leden en hun gasten. Max. 8 spelers, max. hcp 28. */
  document.querySelectorAll('[data-starttijd]').forEach(function (form) {
    var datum = form.querySelector('[name="datum"]');
    var uitslag = form.querySelector('[data-uitslag]');
    var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
    var iso = function (x) { return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate()); };
    var magSpelen = function (dag, deel) {
      if (dag === 1 || dag === 2 || dag === 4) return true;
      if (dag === 0 || dag === 6) return deel === 'laat';
      return false;
    };
    var volgende = function (vanaf, deel) {
      var x = new Date(vanaf);
      for (var i = 1; i < 10; i++) { x.setDate(x.getDate() + 1); if (magSpelen(x.getDay(), deel) || magSpelen(x.getDay(), 'ochtend')) return new Date(x); }
      return null;
    };
    var eerste = new Date(vandaag); eerste.setDate(eerste.getDate() + 1);
    while (!magSpelen(eerste.getDay(), 'ochtend')) eerste.setDate(eerste.getDate() + 1);
    datum.min = iso(vandaag); datum.value = iso(eerste);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var waarde = datum.value ? new Date(datum.value + 'T12:00:00') : null;
      var spelers = parseInt(form.querySelector('[name="spelers"]').value, 10);
      var deel = (form.querySelector('[name="dagdeel"]:checked') || {}).value || 'ochtend';
      var holes = form.querySelector('[name="holes"]').value;
      var prijs = holes === '9' ? 85 : 135;
      var deelTekst = { ochtend: 'ochtend', middag: 'middag', laat: 'na 15.00 uur' }[deel];
      uitslag.hidden = false;
      if (!waarde) { uitslag.className = 'uitslag nee'; uitslag.innerHTML = '<strong>Kies eerst een datum</strong>'; datum.focus(); return; }
      var dag = waarde.getDay();
      var datumTekst = DAGEN[dag] + ' ' + waarde.getDate() + ' ' + MAANDEN[waarde.getMonth()];
      if (waarde < vandaag) { uitslag.className = 'uitslag nee'; uitslag.innerHTML = '<strong>Die datum is al geweest</strong>Kies een dag vanaf vandaag.'; return; }
      if (magSpelen(dag, deel)) {
        var onderwerp = 'Starttijd ' + datumTekst + ', ' + deelTekst + ', ' + spelers + ' ' + (spelers === 1 ? 'speler' : 'spelers');
        var tekst = 'Beste caddiemaster,\n\nGraag reserveer ik een starttijd op De Hoge Kleij.\n\nDatum: ' + datumTekst + '\nDagdeel: ' + deelTekst + '\nSpelers: ' + spelers + '\nRonde: ' + holes + ' holes\n\nNaam:\nTelefoon:\nHomecourse en handicap per speler:\n\nMet vriendelijke groet,';
        uitslag.className = 'uitslag';
        uitslag.innerHTML = '<strong>Je bent welkom op ' + datumTekst + '</strong>' + spelers + ' x € ' + prijs + ',- = <b>€ ' + (spelers * prijs) + ',-</b> voor ' + holes + ' holes. Handicap 28 of lager. Reserveer bij de caddiemaster:' +
          '<div class="knoppen"><a class="knop" href="' + TEL_LINK + '">Bel ' + TEL + '</a><a class="knop lijn" href="mailto:' + MAIL + '?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(tekst) + '">Mail je aanvraag</a></div>';
      } else {
        var reden = (dag === 0 || dag === 6) ? 'In het weekend zijn greenfeespelers welkom na 15.00 uur.' : 'Op ' + DAGEN[dag] + ' speelt de baan alleen voor leden en hun gasten.';
        var alt = (dag === 0 || dag === 6) ? null : volgende(waarde, deel);
        uitslag.className = 'uitslag nee';
        uitslag.innerHTML = '<strong>' + datumTekst.charAt(0).toUpperCase() + datumTekst.slice(1) + ' lukt niet als greenfeespeler</strong>' + reden +
          '<div class="knoppen">' + ((dag === 0 || dag === 6) ? '<button class="knop" type="button" data-zet-laat>Kies na 15.00 uur</button>' : '') +
          (alt ? '<button class="knop lijn" type="button" data-zet-datum="' + iso(alt) + '">Probeer ' + DAGEN[alt.getDay()] + ' ' + alt.getDate() + ' ' + MAANDEN[alt.getMonth()] + '</button>' : '') + '</div>';
      }
    });
    uitslag.addEventListener('click', function (e) {
      var zet = e.target.closest('[data-zet-datum]'), laat = e.target.closest('[data-zet-laat]');
      if (zet) { datum.value = zet.getAttribute('data-zet-datum'); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
      if (laat) { form.querySelector('[name="dagdeel"][value="laat"]').checked = true; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
    });
  });

  /* ---------- greenlezer: hole kiezen ---------- */
  var lezer = document.querySelector('[data-greenlezer]');
  var bron = document.getElementById('holes-data');
  if (lezer && bron) {
    var holes = JSON.parse(bron.textContent), TEES = ['40', '51', '54', '59', '63'];
    var tabs = [].slice.call(lezer.querySelectorAll('[data-hole]'));
    var foto = lezer.querySelector('[data-hole-foto]'), plaat = lezer.querySelector('[data-hole-img]');
    var zet = function (i, focus) {
      var h = holes[i];
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; });
      if (focus) tabs[i].focus();
      foto.classList.add('wissel');
      var nieuw = new Image(); nieuw.src = h.img;
      var klaar = function () {
        plaat.src = h.img; plaat.removeAttribute('srcset'); plaat.alt = 'Hole ' + h.n + ' van De Hoge Kleij';
        requestAnimationFrame(function () { foto.classList.remove('wissel'); });
      };
      nieuw.decode ? nieuw.decode().then(klaar, klaar) : (nieuw.onload = klaar);
      lezer.querySelector('[data-hole-nr]').textContent = h.n;
      lezer.querySelector('[data-hole-titel]').textContent = 'Hole ' + h.n + ' · ' + h.titel;
      lezer.querySelector('[data-hole-par]').textContent = h.par;
      lezer.querySelector('[data-hole-si]').textContent = h.si;
      lezer.querySelector('[data-hole-lang]').textContent = h.t[4];
      lezer.querySelector('[data-hole-tees]').innerHTML = h.t.map(function (m, j) { return '<span><i>' + TEES[j] + '</i>' + m + ' m</span>'; }).join('');
      lezer.querySelector('[data-hole-tekst]').textContent = h.d;
    };
    tabs.forEach(function (t, i) {
      t.tabIndex = i === 0 ? 0 : -1;
      t.addEventListener('click', function (e) { e.preventDefault(); zet(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); zet((i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length, true); }
      });
    });
  }

  /* ---------- carrousel-pijlen (reviews op mobiel) ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (s) {
    var rij = s.querySelector('.review-raster');
    s.querySelectorAll('[data-schuif]').forEach(function (k) {
      k.addEventListener('click', function () {
        var kaart = rij.firstElementChild; var stap = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: stap * parseInt(k.getAttribute('data-schuif'), 10), behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- lange lijsten op mobiel inklappen (fail-open: in de HTML staan ze open) ---------- */
  if (window.matchMedia('(max-width: 860px)').matches) {
    document.querySelectorAll('details[data-mobiel-dicht]:not([data-mobiel-dicht="nee"])').forEach(function (d) { d.open = false; });
  }
})();
