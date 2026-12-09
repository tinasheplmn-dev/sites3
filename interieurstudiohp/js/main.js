/* Site-eigen gedrag van Interieurstudio HP. Alles fail-open: zonder dit script staat alles gewoon in beeld. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* Hero: projectfoto's lopen rustig in elkaar over (eerste foto staat er altijd, ook zonder script) */
  var dias = [].slice.call(document.querySelectorAll('[data-dia]'));
  if (dias.length > 1 && !kalm) {
    var noot = document.querySelector('[data-dia-noot]'), nootTekst = document.querySelector('[data-dia-tekst]');
    var laad = function (d) { if (d.getAttribute('data-src')) { d.srcset = d.getAttribute('data-srcset'); d.src = d.getAttribute('data-src'); d.removeAttribute('data-src'); } };
    var nu = 0;
    var volgende = function () {
      if (document.hidden) return;
      var n = (nu + 1) % dias.length, d = dias[n];
      laad(d); laad(dias[(n + 1) % dias.length]);
      var toon = function () {
        dias[nu].classList.remove('aan'); d.classList.add('aan'); nu = n;
        if (noot) { noot.href = d.getAttribute('data-href'); }
        if (nootTekst) { nootTekst.textContent = d.getAttribute('data-noot'); }
      };
      if (d.complete && d.naturalWidth) toon(); else d.addEventListener('load', toon, { once: true });
    };
    window.addEventListener('load', function () { laad(dias[1]); setInterval(volgende, 6500); });
  }

  /* De ingreep: de plattegrond verandert per stap terwijl je door de sectie scrolt */
  var ingreep = document.querySelector('[data-ingreep]');
  if (ingreep) {
    var regels = [].slice.call(ingreep.querySelectorAll('[data-stapregel]'));
    var zet = function (n) {
      if (ingreep.getAttribute('data-stap') === String(n)) return;
      ingreep.setAttribute('data-stap', n);
      regels.forEach(function (r) { r.classList.toggle('nu', r.getAttribute('data-stapregel') === String(n)); });
    };
    var meet = function () {
      if (document.documentElement.classList.contains('klaar') || !document.documentElement.classList.contains('js')) { zet(3); return; }
      var r = ingreep.getBoundingClientRect();
      var ruimte = r.height - window.innerHeight;
      if (ruimte <= 0) { zet(3); return; }
      var p = Math.max(0, Math.min(1, -r.top / ruimte));
      zet(Math.min(3, Math.floor(p * 4)));
    };
    var bezig = false;
    var perFrame = function () { if (bezig) return; bezig = true; requestAnimationFrame(function () { bezig = false; meet(); }); };
    window.addEventListener('scroll', perFrame, { passive: true });
    window.addEventListener('resize', perFrame);
    meet();
  }

  /* Diensten: beeld wisselt mee met de regel */
  var lijst = document.querySelector('[data-diensten]');
  if (lijst) {
    var knoppen = [].slice.call(lijst.querySelectorAll('[data-dienst]'));
    var beelden = [].slice.call(document.querySelectorAll('.dienstbeeld img'));
    beelden.forEach(function (b) { b.removeAttribute('loading'); });
    var kies = function (i) {
      knoppen.forEach(function (k, j) { k.classList.toggle('nu', j === i); });
      beelden.forEach(function (b, j) { b.classList.toggle('nu', j === i); });
    };
    knoppen.forEach(function (k, i) {
      k.addEventListener('mouseenter', function () { kies(i); });
      k.addEventListener('focus', function () { kies(i); });
      k.addEventListener('click', function () { kies(i); });
    });
  }

  /* WhatsApp-widget */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var waZet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { waZet(waKaart.hidden); });
    var x = document.querySelector('[data-wa-sluit]');
    if (x) x.addEventListener('click', function () { waZet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') waZet(false); });
  }

  /* Carrousel-pijlen */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var sectie = rij.closest('section'); if (!sectie) return;
    var stap = function (r) { var k = rij.firstElementChild; rij.scrollBy({ left: r * (k ? k.getBoundingClientRect().width + 14 : 300), behavior: kalm ? 'auto' : 'smooth' }); };
    var v = sectie.querySelector('[data-vorige]'), n = sectie.querySelector('[data-volgende]');
    if (v) v.addEventListener('click', function () { stap(-1); });
    if (n) n.addEventListener('click', function () { stap(1); });
  });

  /* Projectfilter */
  var filter = document.querySelector('[data-filter]');
  if (filter) {
    var kaarten = [].slice.call(document.querySelectorAll('[data-projecten] .pk'));
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      kaarten.forEach(function (k) { k.hidden = !(b.dataset.f === 'alles' || k.dataset.soort === b.dataset.f); });
    });
  }

  /* Lichtbak voor foto's: zonder JavaScript opent de link gewoon het beeld */
  var groepen = document.querySelectorAll('[data-lichtdoos]');
  if (groepen.length && window.HTMLDialogElement) {
    var doos = document.createElement('dialog');
    doos.className = 'licht-doos';
    doos.setAttribute('aria-label', 'Foto groot bekijken');
    var pijl = function (d) { return '<svg class="icoon" width="24" height="24" aria-hidden="true"><use href="assets/iconen.svg#' + d + '"/></svg>'; };
    doos.innerHTML = '<img alt=""><button class="sluit" aria-label="Sluiten">' + pijl('i-sluit') + '</button><button class="vorige" aria-label="Vorige foto">' + pijl('i-pijl-l') + '</button><button class="volgende" aria-label="Volgende foto">' + pijl('i-pijl') + '</button>';
    document.body.appendChild(doos);
    var groot = doos.querySelector('img'), links = [], huidig = 0;
    var toon = function (i) { huidig = (i + links.length) % links.length; groot.src = links[huidig].href; groot.alt = (links[huidig].querySelector('img') || {}).alt || ''; };
    groepen.forEach(function (g) {
      var eigen = [].slice.call(g.querySelectorAll('[data-licht]'));
      eigen.forEach(function (a, i) {
        a.addEventListener('click', function (e) { e.preventDefault(); links = eigen; toon(i); doos.showModal(); });
      });
    });
    doos.querySelector('.sluit').addEventListener('click', function () { doos.close(); });
    doos.querySelector('.vorige').addEventListener('click', function () { toon(huidig - 1); });
    doos.querySelector('.volgende').addEventListener('click', function () { toon(huidig + 1); });
    doos.addEventListener('click', function (e) { if (e.target === doos) doos.close(); });
    doos.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') toon(huidig - 1); if (e.key === 'ArrowRight') toon(huidig + 1); });
  }

  /* Contactformulier: bericht klaarzetten in WhatsApp of mail */
  var form = document.querySelector('[data-contactform]');
  if (form) {
    var via = 'wa';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['naam', 'tel'].forEach(function (id) {
        var veld = form.querySelector('#' + id), fout = veld.parentElement.querySelector('.fout'), leeg = !veld.value.trim();
        if (fout) fout.hidden = !leeg; veld.setAttribute('aria-invalid', String(leeg));
        if (leeg && ok) { veld.focus(); ok = false; }
      });
      if (!ok) return;
      var d = new FormData(form);
      var tekst = 'Hoi Hanneke,\n\nOnderwerp: ' + d.get('onderwerp') + '\n' + (String(d.get('bericht') || '').trim() ? d.get('bericht') + '\n' : '') + '\nNaam: ' + d.get('naam') + '\nBereikbaar via: ' + d.get('tel');
      if (via === 'wa') window.open('https://wa.me/31623274503?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
      else location.href = 'mailto:info@interieurstudiohp.nl?subject=' + encodeURIComponent('Vraag via de website: ' + d.get('onderwerp')) + '&body=' + encodeURIComponent(tekst);
      form.hidden = true;
      var bedankt = document.querySelector('[data-bedankt]'); if (bedankt) { bedankt.hidden = false; bedankt.focus(); }
    });
  }
})();
