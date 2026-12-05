/* Maaike Topper: site-eigen gedrag bovenop motion.js.
   Alles fail-open: zonder dit script werkt elke link en staat alle inhoud er. */
(function () {
  'use strict';

  /* ---------- Carrousel-knoppen (reviews op mobiel) ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var sectie = rij.closest('section');
    var knoppen = sectie && sectie.querySelector('.carrousel-knoppen');
    if (!knoppen) return;
    var stap = function (r) {
      var kaart = rij.firstElementChild;
      var breedte = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: r * breedte, behavior: 'smooth' });
    };
    var v = knoppen.querySelector('[data-vorige]');
    var n = knoppen.querySelector('[data-volgende]');
    if (v) v.addEventListener('click', function () { stap(-1); });
    if (n) n.addEventListener('click', function () { stap(1); });
  });

  /* ---------- Lange lijsten op mobiel inklappen ----------
     In de HTML staan alle <details> open; alleen op mobiel klappen we
     alles behalve de eerste dicht. */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('[data-mobiel-dicht]').forEach(function (groep) {
      groep.querySelectorAll('details').forEach(function (d, k) { if (k > 0) d.open = false; });
    });
  }

  /* ---------- Formulieren: kennismaking en zoekprofiel-match ---------- */
  document.querySelectorAll('[data-aanvraag]').forEach(function (form) {
    var MAIL = 'info@maaiketopper.nl';
    var soort = form.getAttribute('data-aanvraag');
    var meld = function (veld, tekst) {
      var wrap = veld && veld.closest('.veld');
      if (!wrap) return;
      var fout = wrap.querySelector('.fout');
      if (!fout) { fout = document.createElement('span'); fout.className = 'fout'; fout.setAttribute('role', 'alert'); wrap.appendChild(fout); }
      fout.textContent = tekst || '';
      fout.hidden = !tekst;
      wrap.classList.toggle('mis', !!tekst);
    };
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var goed = true;
      var naam = form.elements.naam, email = form.elements.email, tel = form.elements.telefoon;
      meld(naam, ''); meld(email, ''); meld(tel, '');
      if (!String(d.get('naam') || '').trim()) { meld(naam, 'Vul je naam in, dan weet Maaike wie ze spreekt.'); goed = false; }
      if (!/^\S+@\S+\.\S+$/.test(String(d.get('email') || ''))) { meld(email, 'Dit e-mailadres lijkt niet te kloppen.'); goed = false; }
      if (String(d.get('telefoon') || '').replace(/\D/g, '').length < 10) { meld(tel, 'Vul een telefoonnummer in van tien cijfers.'); goed = false; }
      if (!goed) { var eerste = form.querySelector('.mis input, .mis textarea'); if (eerste) eerste.focus(); return; }

      var gegevens = {};
      d.forEach(function (w, k) { gegevens[k] = gegevens[k] ? gegevens[k] + ', ' + w : w; });
      var knop = form.querySelector('button[type="submit"]');
      if (knop) { knop.disabled = true; knop.dataset.tekst = knop.innerHTML; knop.textContent = 'Even geduld...'; }

      var klaar = function () {
        form.hidden = true;
        var bev = form.parentElement.querySelector('[data-bevestiging]');
        if (bev) { bev.hidden = false; var n = bev.querySelector('[data-naam]'); if (n) n.textContent = String(gegevens.naam).split(' ')[0]; bev.focus(); }
      };
      var viaMail = function () {
        var regels = Object.keys(gegevens).map(function (k) { return k + ': ' + gegevens[k]; }).join('\n');
        var onderwerp = soort === 'zoekprofiel' ? 'Mijn woning past misschien bij Maaike zoekt' : 'Kennismaking aankoopbegeleiding';
        window.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels);
        klaar();
      };
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gegevens) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
        .then(function (j) { if (j && j.ok) klaar(); else viaMail(); })
        .catch(viaMail)
        .finally(function () { if (knop) { knop.disabled = false; knop.innerHTML = knop.dataset.tekst; } });
    });
  });
})();
