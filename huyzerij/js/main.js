/* De Huyzerij: site-eigen gedrag bovenop motion.js.
   - de etalage (signatuur): licht gaat aan en de affiches komen per ruit binnen
   - aanbod filteren, done deals doorzoeken
   - formulieren: versturen naar /api/<soort>, terugval naar e-mail
   Alles fail-open: zonder dit script staat alles gewoon zichtbaar. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- de etalage ---------- */
  var etalages = [].slice.call(document.querySelectorAll('[data-etalage]'));
  function lichtAan(e) { e.classList.add('licht-aan'); }
  if (kalm || !('IntersectionObserver' in window)) etalages.forEach(lichtAan);
  else {
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { lichtAan(it.target); io.unobserve(it.target); } });
    }, { threshold: 0.18 });
    etalages.forEach(function (e) { io.observe(e); });
    /* vangnet: wat al in beeld staat, of na 2,5 s nog niet aan is maar wel in beeld */
    setTimeout(function () {
      etalages.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) lichtAan(e); });
    }, 2500);
  }

  /* ---------- carrousels ---------- */
  document.querySelectorAll('[data-schuif]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var rij = knop.closest('section').querySelector('[data-carrousel]');
      if (!rij) return;
      var kaart = rij.firstElementChild;
      var stap = kaart ? kaart.getBoundingClientRect().width + 16 : rij.clientWidth * 0.8;
      rij.scrollBy({ left: stap * Number(knop.dataset.schuif), behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- aanbod filteren ---------- */
  var aanbod = document.querySelector('[data-aanbod]');
  if (aanbod) {
    var staat = { status: 'beschikbaar', soort: '', prijs: '' };
    var kaarten = [].slice.call(aanbod.children);
    var teller = document.querySelector('[data-aantal]');
    var leeg = document.querySelector('[data-leeg]');
    function pas() {
      var n = 0;
      kaarten.forEach(function (k) {
        var ok = (!staat.status || k.dataset.status === staat.status) &&
          (!staat.soort || k.dataset.soort === staat.soort) &&
          (!staat.prijs || Number(k.dataset.prijs) <= Number(staat.prijs));
        k.hidden = !ok;
        if (ok) n++;
      });
      teller.textContent = n + (n === 1 ? ' woning' : ' woningen');
      leeg.hidden = n > 0;
    }
    document.querySelectorAll('[data-filters] button').forEach(function (b) {
      b.addEventListener('click', function () {
        staat[b.dataset.f] = b.dataset.v;
        b.parentElement.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        pas();
      });
    });
    var sel = document.querySelector('[data-filters] select');
    if (sel) sel.addEventListener('change', function () { staat.prijs = sel.value; pas(); });
    pas();
  }

  /* ---------- done deals zoeken ---------- */
  var zoek = document.querySelector('[data-zoek-deals]');
  if (zoek) {
    var regels = [].slice.call(document.querySelectorAll('[data-deals] li'));
    zoek.addEventListener('input', function () {
      var q = zoek.value.trim().toLowerCase();
      regels.forEach(function (li) { li.hidden = q && li.textContent.toLowerCase().indexOf(q) === -1; });
    });
  }

  /* ---------- vragen: op mobiel alleen de eerste open ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('.vragen details').forEach(function (d, i) { if (i > 0) d.open = false; });
  }

  /* ---------- formulieren ---------- */
  var MAIL = 'info@dehuyzerij.nl';
  var ONDERWERP = { waardebepaling: 'Aanvraag via de website', bezichtiging: 'Aanvraag bezichtiging', zoekopdracht: 'Nieuwe zoekopdracht' };
  document.querySelectorAll('form[data-aanvraag]').forEach(function (form) {
    var soort = form.getAttribute('data-aanvraag');
    function fout(veld, tekst) {
      var wrap = veld.closest('.veld');
      wrap.classList.add('ongeldig');
      var p = wrap.querySelector('.fout');
      if (!p) { p = document.createElement('p'); p.className = 'fout'; wrap.appendChild(p); }
      p.textContent = tekst;
    }
    form.addEventListener('input', function (e) {
      var wrap = e.target.closest('.veld');
      if (wrap) { wrap.classList.remove('ongeldig'); var p = wrap.querySelector('.fout'); if (p) p.remove(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (v) {
        if (!v.value.trim()) { fout(v, 'Vul dit veld even in.'); ok = false; }
        else if (v.type === 'email' && !/^\S+@\S+\.\S+$/.test(v.value)) { fout(v, 'Dit lijkt geen geldig e-mailadres.'); ok = false; }
        else if (v.type === 'tel' && v.value.replace(/\D/g, '').length < 10) { fout(v, 'Vul een telefoonnummer van 10 cijfers in.'); ok = false; }
      });
      if (!ok) { var eerste = form.querySelector('.ongeldig input'); if (eerste) eerste.focus(); return; }
      form.querySelector('button[type="submit"]').disabled = true;
      var data = Object.fromEntries(new FormData(form));
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error('server'); klaar(); })
        .catch(function () {
          var regels = Object.keys(data).filter(function (k) { return data[k]; }).map(function (k) { return k + ': ' + data[k]; });
          location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(ONDERWERP[soort] || 'Bericht via de website') + '&body=' + encodeURIComponent(regels.join('\n'));
          klaar();
        });
      function klaar() {
        form.hidden = true;
        var b = form.parentElement.querySelector('.bedankt');
        if (b) { b.hidden = false; b.setAttribute('tabindex', '-1'); b.focus(); }
      }
    });
  });
})();
