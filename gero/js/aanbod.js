/* Gero Auto's — aanbodpagina: filters, sortering, URL-sync.
   De kaarten staan volledig in de HTML (SEO); dit script toont/verbergt en sorteert alleen. */
(function () {
  'use strict';

  var raster = document.getElementById('wagenraster');
  if (!raster) return;
  var kaarten = Array.prototype.slice.call(raster.querySelectorAll('.wagen'));
  var leeg = document.querySelector('.leeg-melding');
  var aantalEl = document.getElementById('aantal');
  var resets = document.querySelectorAll('.filter-reset');

  /* prijs- en km-klassen: waarde = "min-max" (lege max = oneindig) */
  function inKlasse(waarde, klasse) {
    if (!klasse) return true;
    var d = klasse.split('-');
    var min = d[0] ? parseInt(d[0], 10) : 0;
    var max = d[1] ? parseInt(d[1], 10) : Infinity;
    return waarde >= min && waarde <= max;
  }

  var velden = {
    merk: '', prijs: '', bouwjaar: '', brandstof: '', transmissie: '', km: '', sort: ''
  };

  /* alle selects (desktop + mobiel paneel) met data-filter */
  var selects = document.querySelectorAll('select[data-filter]');

  function leesURL() {
    var p = new URLSearchParams(window.location.search);
    Object.keys(velden).forEach(function (k) {
      velden[k] = p.get(k) || '';
    });
    selects.forEach(function (s) { s.value = velden[s.dataset.filter] || ''; });
  }

  function schrijfURL() {
    var p = new URLSearchParams();
    Object.keys(velden).forEach(function (k) {
      if (velden[k]) p.set(k, velden[k]);
    });
    var q = p.toString();
    history.replaceState(null, '', window.location.pathname + (q ? '?' + q : ''));
  }

  function actief() {
    return Object.keys(velden).some(function (k) { return k !== 'sort' && velden[k]; });
  }

  function pas() {
    var zicht = 0;
    kaarten.forEach(function (k) {
      var ok =
        (!velden.merk || k.dataset.merk === velden.merk) &&
        inKlasse(parseInt(k.dataset.prijs, 10), velden.prijs) &&
        (!velden.bouwjaar || parseInt(k.dataset.bouwjaar, 10) >= parseInt(velden.bouwjaar, 10)) &&
        (!velden.brandstof || k.dataset.brandstof === velden.brandstof) &&
        (!velden.transmissie || k.dataset.transmissie === velden.transmissie) &&
        inKlasse(parseInt(k.dataset.km, 10), velden.km);
      k.style.display = ok ? '' : 'none';
      if (ok) zicht++;
    });

    /* sorteren */
    var volg = kaarten.slice();
    var s = velden.sort;
    if (s) {
      volg.sort(function (a, b) {
        if (s === 'prijs-op') return a.dataset.prijs - b.dataset.prijs;
        if (s === 'prijs-af') return b.dataset.prijs - a.dataset.prijs;
        if (s === 'jaar-af') return b.dataset.bouwjaar - a.dataset.bouwjaar;
        if (s === 'km-op') return a.dataset.km - b.dataset.km;
        return 0;
      });
    } else {
      volg.sort(function (a, b) { return a.dataset.volg - b.dataset.volg; });
    }
    volg.forEach(function (k) { raster.appendChild(k); });

    if (aantalEl) aantalEl.innerHTML = '<b>' + zicht + '</b> van ' + kaarten.length + " auto's";
    if (leeg) leeg.classList.toggle('zichtbaar', zicht === 0);
    resets.forEach(function (r) { r.classList.toggle('zichtbaar', actief()); });

    /* actieve stijl op filtervelden */
    selects.forEach(function (s2) {
      var vak = s2.closest('.filterveld');
      if (vak) vak.classList.toggle('actief', !!s2.value && s2.dataset.filter !== 'sort');
    });

    /* mobiele telbol */
    var bol = document.querySelector('.m-filterknop .bol');
    if (bol) {
      var n = Object.keys(velden).filter(function (k) { return k !== 'sort' && velden[k]; }).length;
      bol.textContent = n;
      bol.style.display = n ? 'grid' : 'none';
    }
  }

  selects.forEach(function (s) {
    s.addEventListener('change', function () {
      velden[s.dataset.filter] = s.value;
      /* spiegel dezelfde filter in het andere paneel (desktop <-> mobiel) */
      selects.forEach(function (s2) {
        if (s2 !== s && s2.dataset.filter === s.dataset.filter) s2.value = s.value;
      });
      schrijfURL();
      pas();
    });
  });

  resets.forEach(function (r) {
    r.addEventListener('click', function () {
      Object.keys(velden).forEach(function (k) { if (k !== 'sort') velden[k] = ''; });
      selects.forEach(function (s) { if (s.dataset.filter !== 'sort') s.value = ''; });
      schrijfURL();
      pas();
    });
  });

  /* mobiel filterpaneel */
  var paneel = document.querySelector('.filterpaneel');
  var schim = document.querySelector('.paneel-schim');
  var openKnop = document.querySelector('.m-filterknop');
  function paneelZet(open) {
    if (!paneel) return;
    paneel.classList.toggle('open', open);
    schim.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (openKnop) openKnop.addEventListener('click', function () { paneelZet(true); });
  if (schim) schim.addEventListener('click', function () { paneelZet(false); });
  document.querySelectorAll('[data-paneel-dicht]').forEach(function (b) {
    b.addEventListener('click', function () { paneelZet(false); });
  });

  leesURL();
  pas();
})();
