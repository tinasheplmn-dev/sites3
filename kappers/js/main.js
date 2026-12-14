/* Kappers: openstatus, de steiger, het aanbod, de galerij, de havenkaart,
   het logboek en de formulieren. Alles vanilla en fail-open: zonder
   JavaScript staat alle inhoud gewoon op de pagina. */
(function () {
  'use strict';

  /* ---------- openstatus ----------
     Ma-vr 09.30-17.00, za 10.00-16.30, zo dicht. Zonder JavaScript
     blijft de vaste openingstijdenregel staan. */
  var TIJDEN = { 1: [570, 1020], 2: [570, 1020], 3: [570, 1020], 4: [570, 1020], 5: [570, 1020], 6: [600, 990] };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var uur = function (m) { return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  function status() {
    var nu = new Date(), dag = nu.getDay(), min = nu.getHours() * 60 + nu.getMinutes();
    var t = TIJDEN[dag];
    if (t && min >= t[0] && min < t[1]) return { open: true, tekst: 'Nu open, tot ' + uur(t[1]) + ' uur' };
    if (t && min < t[0]) return { open: false, tekst: 'Vandaag open vanaf ' + uur(t[0]) + ' uur' };
    for (var i = 1; i <= 7; i++) {
      var d = (dag + i) % 7;
      if (TIJDEN[d]) return { open: false, tekst: 'Gesloten, ' + (i === 1 ? 'morgen' : DAGEN[d]) + ' open vanaf ' + uur(TIJDEN[d][0]) };
    }
    return null;
  }
  var s = status();
  if (s) document.querySelectorAll('[data-openstatus]').forEach(function (el) {
    var stip = el.querySelector('.stip'), tekst = el.querySelector('span:last-child');
    if (stip) stip.classList.toggle('dicht', !s.open);
    if (tekst) tekst.textContent = s.tekst;
  });
  var vandaag = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'][new Date().getDay()];
  document.querySelectorAll('[data-tijden] [data-dag="' + vandaag + '"]').forEach(function (el) { el.classList.add('vandaag'); });

  /* ---------- mobiel menu: sluitknop ---------- */
  var sluitMenu = document.querySelector('[data-menuknop-sluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (sluitMenu && menuKnop) sluitMenu.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- herovideo ---------- */
  var video = document.querySelector('[data-herovideo]');
  var vKnop = document.querySelector('[data-videoknop]');
  if (video) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { video.removeAttribute('autoplay'); video.pause(); }
    if (vKnop) {
      var zetKnop = function () {
        var uit = video.paused;
        vKnop.setAttribute('aria-label', uit ? 'Video afspelen' : 'Video pauzeren');
        vKnop.querySelector('use').setAttribute('href', 'assets/iconen.svg#' + (uit ? 'i-speel' : 'i-pauze'));
      };
      vKnop.addEventListener('click', function () { if (video.paused) video.play(); else video.pause(); });
      video.addEventListener('play', zetKnop); video.addEventListener('pause', zetKnop);
      zetKnop();
    }
  }

  /* ---------- filterchips (steiger en aanbod) ---------- */
  document.querySelectorAll('.filterchips').forEach(function (groep) {
    var doel = document.querySelector('[data-ligplaatsen]') || document.querySelector('[data-aanbod]');
    if (!doel) return;
    var geen = document.querySelector('[data-geen]');
    groep.querySelectorAll('[data-filter]').forEach(function (knop) {
      knop.addEventListener('click', function () {
        groep.querySelectorAll('[data-filter]').forEach(function (k) { k.setAttribute('aria-pressed', String(k === knop)); });
        var f = knop.dataset.filter, zichtbaar = 0;
        doel.querySelectorAll('.boot').forEach(function (b) {
          var toon = f === 'alles' || b.dataset.soort === f;
          b.hidden = !toon; if (toon) zichtbaar++;
        });
        if (geen) geen.hidden = zichtbaar > 0;
        if (doel.scrollTo) doel.scrollTo({ left: 0, behavior: 'smooth' });
      });
    });
  });

  /* ---------- steiger: pijlknoppen ---------- */
  var steiger = document.querySelector('[data-ligplaatsen]');
  if (steiger) {
    var stap = function (r) { var k = steiger.querySelector('.boot:not([hidden])'); var w = k ? k.getBoundingClientRect().width + 22 : 340; steiger.scrollBy({ left: r * w, behavior: 'smooth' }); };
    var t = document.querySelector('[data-steiger-terug]'), v = document.querySelector('[data-steiger-verder]');
    if (t) t.addEventListener('click', function () { stap(-1); });
    if (v) v.addEventListener('click', function () { stap(1); });
  }

  /* ---------- aanbod: sorteren ---------- */
  var sorteer = document.querySelector('[data-sorteer]');
  var raster = document.querySelector('[data-aanbod]');
  if (sorteer && raster) {
    sorteer.addEventListener('change', function () {
      var w = sorteer.value.split('-'), sleutel = w[0], richting = w[1] === 'op' ? 1 : -1;
      var kaarten = [].slice.call(raster.querySelectorAll('.boot'));
      kaarten.sort(function (a, b) { return (Number(a.dataset[sleutel]) - Number(b.dataset[sleutel])) * richting; });
      kaarten.forEach(function (k) { raster.appendChild(k); });
    });
  }

  /* ---------- galerij en lichtbak ---------- */
  var galerij = document.querySelector('[data-galerij]');
  if (galerij) {
    var duimen = [].slice.call(galerij.querySelectorAll('[data-foto]'));
    var hoofd = galerij.querySelector('.galerij-hoofd img');
    var nr = galerij.querySelector('[data-nr]');
    var huidig = 0, bak = null;
    var toon = function (i) {
      huidig = (i + duimen.length) % duimen.length;
      var d = duimen[huidig];
      hoofd.removeAttribute('srcset');
      hoofd.src = d.dataset.foto; hoofd.alt = d.dataset.alt;
      duimen.forEach(function (x, j) { x.setAttribute('aria-current', String(j === huidig)); });
      if (nr) nr.textContent = huidig + 1;
      if (bak) { var bi = bak.querySelector('img'); bi.src = d.dataset.foto; bi.alt = d.dataset.alt; }
    };
    duimen.forEach(function (d, i) { d.addEventListener('click', function () { toon(i); }); });
    galerij.querySelector('[data-vorige]').addEventListener('click', function () { toon(huidig - 1); });
    galerij.querySelector('[data-volgende]').addEventListener('click', function () { toon(huidig + 1); });
    var sluitBak = function () { if (!bak) return; bak.remove(); bak = null; document.body.style.overflow = ''; galerij.querySelector('[data-vergroot]').focus(); };
    galerij.querySelector('[data-vergroot]').addEventListener('click', function () {
      bak = document.createElement('div');
      bak.className = 'lichtbak'; bak.setAttribute('role', 'dialog'); bak.setAttribute('aria-modal', 'true'); bak.setAttribute('aria-label', 'Foto groot bekijken');
      bak.innerHTML = '<img alt=""><button class="sluit" aria-label="Sluiten"><svg class="ik" aria-hidden="true"><use href="assets/iconen.svg#i-sluit"/></svg></button>' +
        '<button class="galerij-pijl vorige" aria-label="Vorige foto"><svg class="ik" aria-hidden="true"><use href="assets/iconen.svg#i-pijl-l"/></svg></button>' +
        '<button class="galerij-pijl volgende" aria-label="Volgende foto"><svg class="ik" aria-hidden="true"><use href="assets/iconen.svg#i-pijl"/></svg></button>';
      document.body.appendChild(bak); document.body.style.overflow = 'hidden';
      bak.querySelector('.sluit').addEventListener('click', sluitBak);
      bak.querySelector('.vorige').addEventListener('click', function () { toon(huidig - 1); });
      bak.querySelector('.volgende').addEventListener('click', function () { toon(huidig + 1); });
      bak.addEventListener('click', function (e) { if (e.target === bak) sluitBak(); });
      toon(huidig); bak.querySelector('.sluit').focus();
    });
    document.addEventListener('keydown', function (e) {
      if (!bak) return;
      if (e.key === 'Escape') sluitBak();
      if (e.key === 'ArrowLeft') toon(huidig - 1);
      if (e.key === 'ArrowRight') toon(huidig + 1);
    });
    /* vegen op de hoofdfoto */
    var x0 = null;
    galerij.querySelector('.galerij-hoofd').addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    galerij.querySelector('.galerij-hoofd').addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) toon(huidig + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* ---------- havenkaart: spelden ---------- */
  var spelden = [].slice.call(document.querySelectorAll('.speld'));
  spelden.forEach(function (sp) {
    var b = sp.querySelector('button');
    b.addEventListener('click', function () {
      var open = !sp.classList.contains('open');
      spelden.forEach(function (x) { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
      sp.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.speld')) spelden.forEach(function (x) { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); }); });

  /* ---------- logboek: zoeken, filteren en stapsgewijs tonen ----------
     Alle boten staan in de HTML (zonder JavaScript is de lijst compleet).
     Hier tonen we er eerst 18 en groeit de lijst per klik. */
  var boek = document.querySelector('[data-logboek]');
  if (boek) {
    var regels = [].slice.call(boek.children);
    var zoek = document.querySelector('[data-logboek-zoek]');
    var teller = document.querySelector('[data-logboek-teller]');
    var meer = document.querySelector('[data-lb-meer]');
    var wis = document.querySelector('[data-lb-wis]');
    var keuze = document.querySelector('[data-lb-merkkeuze]');
    var soortKnoppen = [].slice.call(document.querySelectorAll('[data-lb-soort]'));
    var merkKnoppen = [].slice.call(document.querySelectorAll('[data-lb-merk]'));
    var STAP = 18, staat = { q: '', soort: 'alles', merk: '', max: STAP };
    var teksten = regels.map(function (li) { return li.textContent.toLowerCase(); });
    var toon = function () {
      var woorden = staat.q.split(/\s+/).filter(Boolean), raak = 0;
      regels.forEach(function (li, i) {
        var ok = (staat.soort === 'alles' || li.dataset.soort === staat.soort) && (!staat.merk || li.dataset.merk === staat.merk) &&
          woorden.every(function (w) { return teksten[i].indexOf(w) !== -1; });
        if (ok) raak++;
        li.hidden = !ok || raak > staat.max;
      });
      var zichtbaar = Math.min(raak, staat.max);
      teller.textContent = raak === 0 ? 'Geen boten gevonden. Probeer een ander merk of wis de filters.' : zichtbaar + ' van ' + raak.toLocaleString('nl-NL') + (raak === 1 ? ' boot' : ' boten');
      meer.hidden = raak <= staat.max;
      if (!meer.hidden) meer.textContent = 'Toon nog ' + Math.min(36, raak - staat.max) + ' boten';
      wis.hidden = !(staat.q || staat.merk || staat.soort !== 'alles');
      soortKnoppen.forEach(function (k) { k.setAttribute('aria-pressed', String(k.dataset.lbSoort === staat.soort)); });
      merkKnoppen.forEach(function (k) { k.setAttribute('aria-pressed', String(k.dataset.lbMerk === staat.merk)); });
      if (keuze) keuze.value = staat.merk;
    };
    var zet = function (wijziging) { for (var k in wijziging) staat[k] = wijziging[k]; staat.max = STAP; toon(); };
    if (zoek) zoek.addEventListener('input', function () { zet({ q: zoek.value.trim().toLowerCase() }); });
    soortKnoppen.forEach(function (k) { k.addEventListener('click', function () { zet({ soort: k.dataset.lbSoort }); }); });
    merkKnoppen.forEach(function (k) { k.addEventListener('click', function () { zet({ merk: staat.merk === k.dataset.lbMerk ? '' : k.dataset.lbMerk }); }); });
    if (keuze) keuze.addEventListener('change', function () { zet({ merk: keuze.value }); });
    meer.addEventListener('click', function () { staat.max += 36; toon(); });
    wis.addEventListener('click', function () { if (zoek) zoek.value = ''; zet({ q: '', soort: 'alles', merk: '' }); });
    toon();
  }

  /* ---------- contact: onderwerp uit de link ---------- */
  var onderwerp = new URLSearchParams(location.search).get('onderwerp');
  var sel = document.querySelector('[data-formulier="contact"] select[name="onderwerp"]');
  if (onderwerp && sel) [].forEach.call(sel.options, function (o) { if (o.text === onderwerp) sel.value = o.text; });

  /* ---------- formulieren ---------- */
  document.querySelectorAll('[data-formulier]').forEach(function (f) {
    var soort = f.dataset.formulier;
    var bevestiging = f.nextElementSibling && f.nextElementSibling.hasAttribute('data-bevestiging') ? f.nextElementSibling : null;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true, eerste = null;
      f.querySelectorAll('.veld').forEach(function (v) { v.classList.remove('mis'); var o = v.querySelector('.fout'); if (o) o.remove(); });
      f.querySelectorAll('[required]').forEach(function (inp) {
        var leeg = inp.type === 'radio' ? !f.querySelector('input[name="' + inp.name + '"]:checked') : !inp.value.trim();
        var fout = '';
        if (leeg) fout = inp.type === 'radio' ? 'Maak een keuze.' : 'Vul dit veld in.';
        else if (inp.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value)) fout = 'Dit e-mailadres klopt nog niet helemaal.';
        else if (inp.type === 'tel' && inp.value.replace(/\D/g, '').length < 9) fout = 'Vul een telefoonnummer in waarop we je kunnen bereiken.';
        if (fout) {
          goed = false;
          var veld = inp.closest('.veld');
          if (veld && !veld.querySelector('.fout')) { veld.classList.add('mis'); var p = document.createElement('p'); p.className = 'fout'; p.textContent = fout; veld.appendChild(p); }
          if (!eerste) eerste = inp;
        }
      });
      f.querySelectorAll('input[type="email"]:not([required])').forEach(function (inp) {
        if (inp.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value)) { goed = false; var veld = inp.closest('.veld'); veld.classList.add('mis'); var p = document.createElement('p'); p.className = 'fout'; p.textContent = 'Dit e-mailadres klopt nog niet helemaal.'; veld.appendChild(p); if (!eerste) eerste = inp; }
      });
      if (!goed) { eerste.focus(); return; }
      var knop = f.querySelector('button[type="submit"]');
      var oud = knop.innerHTML; knop.disabled = true; knop.textContent = 'Even geduld...';
      var data = { pagina: location.pathname };
      new FormData(f).forEach(function (v, k) { if (typeof v === 'string') data[k] = data[k] ? data[k] + ', ' + v : v; });
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.fout || 'mislukt');
          if (bevestiging) {
            var n = bevestiging.querySelector('[data-nummer]'); if (n && j.id) n.textContent = j.id;
            f.hidden = true; bevestiging.hidden = false; bevestiging.focus();
          }
        })
        .catch(function () {
          knop.disabled = false; knop.innerHTML = oud;
          var p = f.querySelector('.verzendfout') || document.createElement('p');
          p.className = 'verzendfout fout vol'; p.setAttribute('role', 'alert');
          p.innerHTML = 'Versturen lukte niet. Bel ons op <a href="tel:+31168473553">0168-473553</a> of mail <a href="mailto:info@jachtmakelaardijkappers.nl">info@jachtmakelaardijkappers.nl</a>.';
          f.appendChild(p);
        });
    });
  });
})();
