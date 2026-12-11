/* Nathalie geeft bijles: site-eigen gedrag bovenop motion.js.
   Alles fail-open: zonder dit script werkt elke link en staat alle inhoud er. */
(function () {
  'use strict';

  /* ---------- Carrousel-knoppen (reviews op mobiel) ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var knoppen = rij.parentElement.querySelector('.carrousel-knoppen');
    if (!knoppen) return;
    var stap = function (r) {
      var kaart = rij.firstElementChild;
      rij.scrollBy({ left: r * (kaart ? kaart.getBoundingClientRect().width + 16 : 300), behavior: 'smooth' });
    };
    knoppen.querySelector('[data-vorige]').addEventListener('click', function () { stap(-1); });
    knoppen.querySelector('[data-volgende]').addEventListener('click', function () { stap(1); });
  });

  /* ---------- Filter op de ervaringenpagina ---------- */
  var filter = document.querySelector('[data-filter]');
  if (filter) {
    var kaarten = [].slice.call(document.querySelectorAll('[data-vakken]'));
    var teller = document.querySelector('[data-teller]');
    filter.addEventListener('click', function (e) {
      var knop = e.target.closest('button');
      if (!knop) return;
      var keuze = knop.dataset.keuze;
      filter.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === knop)); });
      var zichtbaar = 0;
      kaarten.forEach(function (k) {
        var past = keuze === 'alle' || k.dataset.vakken.split(' ').indexOf(keuze) !== -1;
        k.hidden = !past;
        if (past) zichtbaar++;
      });
      if (teller) teller.textContent = zichtbaar;
    });
  }

  /* ---------- Online agenda van onlineafspraken.nl ----------
     Het script van de leverancier laadt pas als de agenda bijna in beeld is,
     zodat het de rest van de pagina niet vertraagt. De knop eronder is een
     gewone link naar dezelfde agenda: werkt het script niet, dan boek je daar. */
  var agenda = document.querySelector('[data-agenda]');
  /* Op een telefoon en in een smal venster (onder ongeveer 700 px, getest in
     december 2026) stuurt het script van onlineafspraken.nl de hele pagina weg
     naar hun boekingssite zodra de agenda in beeld komt. Daar laden we het dus
     niet: de knop "Open de agenda" opent dezelfde agenda in een nieuw tabblad. */
  var telefoon = /Mobi|iPhone|iPod|Android.+Mobile|Windows Phone/i.test(navigator.userAgent);
  var breedGenoeg = window.matchMedia('(min-width: 720px)').matches;
  if (agenda && !telefoon && breedGenoeg) {
    /* De widget hangt zichzelf onderaan de body; wij zetten hem in de agendakaart. */
    var verhuis = function () {
      var w = document.getElementById('oa_widget');
      if (w && w.parentElement !== agenda) {
        agenda.insertBefore(w, agenda.firstChild);
        agenda.classList.add('met-widget');
        return true;
      }
      return false;
    };
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function () { if (verhuis()) mo.disconnect(); });
      mo.observe(document.body, { childList: true });
    }
    var laad = function () {
      if (agenda.dataset.geladen) return;
      agenda.dataset.geladen = '1';
      var s = document.createElement('script');
      s.async = true;
      s.src = agenda.dataset.agenda;
      s.onerror = function () { agenda.classList.add('mislukt'); };
      agenda.appendChild(s);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (items) {
        if (items.some(function (it) { return it.isIntersecting; })) { laad(); io.disconnect(); }
      }, { rootMargin: '400px 0px' });
      io.observe(agenda);
    } else { laad(); }
  }

  /* ---------- Terugbelformulier ---------- */
  var form = document.querySelector('[data-aanvraag]');
  if (form) {
    var MAIL = 'info@nathaliegeeftbijles.nl';
    var meld = function (veld, tekst) {
      var wrap = veld.closest('.veld');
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
      ['naam', 'email', 'telefoon'].forEach(function (n) { meld(form.elements[n], ''); });
      if (!String(d.get('naam') || '').trim()) { meld(form.elements.naam, 'Vul je naam in, dan weet ik wie ik bel.'); goed = false; }
      if (!/^\S+@\S+\.\S+$/.test(String(d.get('email') || ''))) { meld(form.elements.email, 'Dit e-mailadres lijkt niet te kloppen.'); goed = false; }
      if (String(d.get('telefoon') || '').replace(/\D/g, '').length < 10) { meld(form.elements.telefoon, 'Vul een telefoonnummer in van tien cijfers, dan kan ik je bellen.'); goed = false; }
      var vakFout = form.querySelector('[data-vak-fout]');
      var vakken = d.getAll('vak');
      if (!vakken.length) { vakFout.hidden = false; goed = false; } else { vakFout.hidden = true; }
      if (!goed) { var eerste = form.querySelector('.mis input'); if (eerste) eerste.focus(); return; }

      var gegevens = { naam: d.get('naam'), email: d.get('email'), telefoon: d.get('telefoon'), vak: vakken.join(', '), niveau: d.get('niveau') || 'onbekend', bericht: d.get('bericht') || '' };
      var knop = form.querySelector('button[type="submit"]');
      if (knop) { knop.disabled = true; knop.dataset.tekst = knop.innerHTML; knop.textContent = 'Even geduld...'; }
      var klaar = function () {
        form.hidden = true;
        var bev = document.querySelector('[data-bevestiging]');
        if (bev) { bev.hidden = false; bev.querySelector('[data-naam]').textContent = String(gegevens.naam).split(' ')[0]; bev.focus(); }
      };
      var viaMail = function () {
        var tekst = 'Naam: ' + gegevens.naam + '\nE-mail: ' + gegevens.email + '\nTelefoon: ' + gegevens.telefoon + '\nVak: ' + gegevens.vak + '\nNiveau: ' + gegevens.niveau + '\n\n' + gegevens.bericht;
        window.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Bel me terug: ' + gegevens.vak) + '&body=' + encodeURIComponent(tekst);
        klaar();
      };
      fetch('/api/kennismaking', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gegevens) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
        .then(function (j) { if (j && j.ok) klaar(); else viaMail(); })
        .catch(viaMail)
        .finally(function () { if (knop) { knop.disabled = false; knop.innerHTML = knop.dataset.tekst; } });
    });
  }
})();
