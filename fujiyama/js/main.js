/* Fujiyama Gym: site-eigen gedrag. motion.js doet reveals, menu, tellers en actiebalk. */
(function () {
  'use strict';
  var nu = new Date();
  var dag = nu.getDay();
  var minuten = nu.getHours() * 60 + nu.getMinutes();
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var naarMin = function (t) { var p = t.split('.'); return +p[0] * 60 + +p[1]; };

  /* vandaag markeren in rooster en openingstijden */
  document.querySelectorAll('.dag[data-dag="' + dag + '"]').forEach(function (el) {
    el.classList.add('vandaag');
    var h = el.querySelector('h3');
    if (h && !h.querySelector('small')) { var s = document.createElement('small'); s.textContent = 'vandaag'; h.appendChild(s); }
  });
  document.querySelectorAll('.tijden li[data-dag="' + dag + '"]').forEach(function (el) { el.classList.add('vandaag'); });

  /* rooster-carrousel op mobiel: begin bij vandaag */
  var week = document.getElementById('week');
  if (week && window.matchMedia('(max-width: 860px)').matches) {
    var vandaag = week.querySelector('.vandaag');
    if (vandaag) week.scrollLeft = vandaag.offsetLeft - week.offsetLeft - 20;
  }

  /* live chip: de eerstvolgende les (fail-open: zonder JS staat er de vaste tekst) */
  var chip = document.querySelector('[data-volgende-les]');
  var R = window.FG_ROOSTER;
  if (chip && R) {
    var gevonden = null;
    for (var i = 0; i < 7 && !gevonden; i++) {
      var d = (dag + i) % 7;
      var lessen = R[d] || [];
      for (var j = 0; j < lessen.length; j++) {
        var start = naarMin(lessen[j][1].split('-')[0]);
        var eind = naarMin(lessen[j][1].split('-')[1]);
        if (i > 0 || eind > minuten) { gevonden = { i: i, d: d, naam: lessen[j][0], start: lessen[j][1].split('-')[0], bezig: i === 0 && start <= minuten }; break; }
      }
    }
    if (gevonden) {
      var wanneer = gevonden.bezig ? 'nu bezig' : gevonden.i === 0 ? 'vandaag ' + gevonden.start : gevonden.i === 1 ? 'morgen ' + gevonden.start : DAGEN[gevonden.d] + ' ' + gevonden.start;
      chip.innerHTML = '<span class="stip" aria-hidden="true"></span><span>Volgende les: <strong>' + gevonden.naam + '</strong>, ' + wanneer + '</span>';
    }
  }

  /* WhatsApp-knop op mobiel pas na de hero (hij zou anders de hero-knoppen raken) */
  var markeer = function () { document.body.classList.toggle('gescrold', window.scrollY > 420); };
  window.addEventListener('scroll', markeer, { passive: true }); markeer();

  /* carrousel-pijlen */
  document.querySelectorAll('[data-schuif]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var rij = document.getElementById(knop.dataset.schuif);
      if (!rij) return;
      var kind = rij.firstElementChild;
      var stap = kind ? kind.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: stap * (+knop.dataset.richting), behavior: 'smooth' });
    });
  });

  /* WhatsApp-widget */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { zet(waKaart.hidden); });
    document.querySelector('[data-wa-sluit]').addEventListener('click', function () { zet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) zet(false); });
  }

  /* proefles: les voorselecteren via ?les= */
  var les = new URLSearchParams(location.search).get('les');
  if (les) {
    var kaart = { kickboksen: 'Kickboksen', boksen: 'Boksen', mma: 'MMA', kapap: 'Kapap', bokszaktraining: 'Bokszaktraining', hiit: 'HIIT', jeugd: 'Kickboksen jeugd' }[les];
    var radio = kaart && document.querySelector('input[name="les"][value="' + kaart + '"]');
    if (radio) radio.checked = true;
  }

  /* formulieren: naar de eigen backend, met WhatsApp als vangnet */
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (veld) {
        var fout = veld.parentElement.querySelector('.fout');
        var leeg = !veld.value.trim();
        if (fout) fout.hidden = !leeg;
        veld.setAttribute('aria-invalid', String(leeg));
        if (leeg && ok) { veld.focus(); ok = false; }
      });
      if (!ok) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var soort = form.dataset.form;
      var knop = form.querySelector('button[type="submit"]');
      knop.disabled = true;
      var klaar = function () { form.hidden = true; var b = document.getElementById(soort + '-klaar'); if (b) { b.hidden = false; b.setAttribute('tabindex', '-1'); b.focus(); } };
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(klaar)
        .catch(function () {
          var tekst = soort === 'proefles'
            ? 'Hoi Fujiyama Gym! Ik wil graag een gratis proefles ' + (data.les || '') + '. Naam: ' + data.naam + ', tel: ' + data.telefoon + (data.meenemen && data.meenemen.indexOf('Ja') === 0 ? ', ik neem mee: ' + data.meenemen.replace('Ja, ', '') : '')
            : 'Hoi Fujiyama Gym! ' + data.bericht + ' (' + data.naam + ', ' + data.contact + ')';
          window.open('https://wa.me/31640937913?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
          klaar();
        });
    });
  });
})();
