/* KBA Tilburg: site-eigen gedrag. motion.js doet reveals, menu, tellers en actiebalk. Alles fail-open. */
(function () {
  'use strict';
  var nu = new Date();
  var dag = nu.getDay();
  var minuten = nu.getHours() * 60 + nu.getMinutes();
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  /* Engelse homepage (en/index.html): dagen, lesnamen en statussen in het Engels */
  var EN = document.documentElement.lang === 'en';
  if (EN) DAGEN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var lesNaam = function (n) {
    if (!EN) return n;
    return n.replace(/^Jeugd /, 'Youth ').replace(/^Mini's /, 'Minis ').replace(/^Volwassenen recreanten$/, 'Adults recreational')
      .replace(/^Volwassenen gevorderd$/, 'Adults advanced').replace(/^Volwassenen /, 'Adults ').replace(' t/m ', ' to ').replace(/ jaar$/, ' years');
  };
  var naarMin = function (t) { var p = t.split('.'); return +p[0] * 60 + +p[1]; };
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var R = window.KBA_ROOSTER || {};

  /* wie al een proefles heeft gepland, ziet in het menu "Mijn proefles" */
  try {
    var pl = JSON.parse(localStorage.getItem('kba-proefles'));
    if (pl && pl.account && pl.boeking) document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = EN ? 'My trial class' : 'Mijn proefles'; });
  } catch (e) {}

  /* menu sluiten met het kruisje */
  var sluit = document.querySelector('[data-menusluit]');
  if (sluit) sluit.addEventListener('click', function () { var k = document.querySelector('[data-menuknop]'); if (k) k.click(); });

  /* headervideo: pas laden na de eerste weergave, kleine versie op mobiel.
     Zonder video (of bij verminderde beweging) blijft de stilstaande foto staan. */
  var video = document.querySelector('[data-video]');
  if (video && !kalm && !(navigator.connection && navigator.connection.saveData)) {
    var bron = window.matchMedia('(max-width: 640px)').matches ? video.dataset.srcKlein : video.dataset.srcGroot;
    var start = function () {
      video.src = bron;
      video.addEventListener('playing', function () { video.classList.add('speelt'); }, { once: true });
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* autoplay geweigerd: foto blijft */ });
    };
    if (document.readyState === 'complete') setTimeout(start, 150); else window.addEventListener('load', function () { setTimeout(start, 150); });
  }

  /* de eerstvolgende les in de chip */
  var chips = document.querySelectorAll('[data-volgende-les]');
  if (chips.length) {
    var gevonden = null;
    for (var i = 0; i < 7 && !gevonden; i++) {
      var d = (dag + i) % 7;
      var lessen = R[d] || [];
      for (var j = 0; j < lessen.length; j++) {
        var s = naarMin(lessen[j][0]), e = naarMin(lessen[j][1]);
        if (i > 0 || e > minuten) { gevonden = { i: i, d: d, naam: lesNaam(lessen[j][2]), start: lessen[j][0], bezig: i === 0 && s <= minuten }; break; }
      }
    }
    if (gevonden) {
      var tijd = EN ? gevonden.start.replace('.', ':') : gevonden.start;
      var wanneer = gevonden.bezig ? (EN ? 'on now' : 'nu bezig') : gevonden.i === 0 ? (EN ? 'today ' : 'vandaag ') + tijd : gevonden.i === 1 ? (EN ? 'tomorrow ' : 'morgen ') + tijd : DAGEN[gevonden.d] + ' ' + tijd;
      chips.forEach(function (c) { c.innerHTML = '<span class="stip" aria-hidden="true"></span><span>' + (EN ? 'Next class: ' : 'Volgende les: ') + '<strong>' + gevonden.naam + '</strong>, ' + wanneer + '</span>'; });
    }
  }

  /* vandaag in de zaal: toon de dag van vandaag (of de eerstvolgende lesdag) met live status */
  var lijsten = document.querySelectorAll('.vandaag-dag');
  if (lijsten.length) {
    var toonDag = dag, label = (EN ? 'Today, ' : 'Vandaag, ') + DAGEN[dag];
    var klaar = (R[dag] || []).every(function (l) { return naarMin(l[1]) <= minuten; });
    if (!(R[dag] || []).length || klaar) {
      for (var k = 1; k < 7; k++) { var dd = (dag + k) % 7; if ((R[dd] || []).length) { toonDag = dd; label = (k === 1 ? (EN ? 'Tomorrow, ' : 'Morgen, ') : (EN ? 'Next class day: ' : 'Eerstvolgende lesdag: ')) + DAGEN[dd]; break; } }
    }
    lijsten.forEach(function (l) { l.classList.toggle('toon', +l.dataset.dag === toonDag); });
    var lab = document.querySelector('[data-vandaag-label]');
    if (lab) lab.textContent = label;
    if (toonDag === dag) {
      document.querySelectorAll('.vandaag-dag.toon li').forEach(function (li) {
        var s2 = naarMin(li.dataset.start), e2 = naarMin(li.dataset.eind), st = li.querySelector('.les-status');
        if (e2 <= minuten) li.classList.add('voorbij');
        else if (s2 <= minuten) { st.textContent = EN ? 'On now' : 'Nu bezig'; st.className = 'les-status bezig'; }
        else if (s2 - minuten <= 120) { st.textContent = EN ? 'Coming up' : 'Straks'; st.className = 'les-status straks'; }
      });
    }
  }

  /* weekrooster: vandaag markeren en op mobiel daar beginnen */
  document.querySelectorAll('.dag[data-dag="' + dag + '"]').forEach(function (el) {
    el.classList.add('vandaag');
    var h = el.querySelector('h3');
    if (h && !h.querySelector('small')) { var sm = document.createElement('small'); sm.textContent = EN ? 'today' : 'vandaag'; h.appendChild(sm); }
  });
  var week = document.getElementById('week');
  if (week && window.matchMedia('(max-width: 860px)').matches) {
    var vd = week.querySelector('.vandaag');
    if (vd) week.scrollLeft = vd.offsetLeft - week.offsetLeft - 20;
  }

  /* roosterfilter */
  var filter = document.querySelector('[data-filter]');
  if (filter) {
    filter.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var g = b.dataset.groep;
      document.querySelectorAll('.week .les').forEach(function (les) { les.classList.toggle('verborgen', g !== 'alle' && les.dataset.soort !== g); });
    });
  }

  /* tarieven: looptijd kiezen */
  var looptijd = document.querySelector('[data-looptijd]');
  if (looptijd) {
    var zetPeriode = function (p) {
      looptijd.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.periode === p)); });
      document.querySelectorAll('[data-prijs]').forEach(function (el) { el.textContent = JSON.parse(el.dataset.prijs)[p]; });
      document.querySelectorAll('.prijs-alle').forEach(function (ul) {
        var idx = { '13': 0, '6': 1, '1': 2 }[p];
        ul.querySelectorAll('li').forEach(function (li, n) { li.classList.toggle('actief', n === idx); });
      });
    };
    looptijd.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) zetPeriode(b.dataset.periode); });
    zetPeriode('13');
  }

  /* formulier: versturen via WhatsApp of mail, met de ingevulde gegevens */
  var form = document.querySelector('[data-formulier]');
  if (form) {
    var via = 'wa';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = new FormData(form);
      var regels = ['Hoi KBA! Ik wil graag een gratis proefles doen.', '', 'Naam: ' + f.get('naam'), 'Geboortedatum: ' + f.get('geboortedatum'), 'Telefoon: ' + f.get('telefoon'), 'E-mail: ' + f.get('email'), 'Voorkeursles: ' + f.get('les')];
      if (f.get('opmerking')) regels.push('Opmerking: ' + f.get('opmerking'));
      var tekst = regels.join('\n');
      if (via === 'mail') location.href = 'mailto:info@kbatilburg.nl?subject=' + encodeURIComponent('Proefles aanvragen: ' + f.get('naam')) + '&body=' + encodeURIComponent(tekst);
      else window.open('https://wa.me/31683386247?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
    });
  }

  /* WhatsApp-knop op mobiel pas na de hero */
  var markeer = function () { document.body.classList.toggle('gescrold', window.scrollY > 480); };
  window.addEventListener('scroll', markeer, { passive: true }); markeer();

  /* carrousel-pijlen */
  document.querySelectorAll('[data-schuif]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var rij = document.getElementById(knop.dataset.schuif);
      if (!rij) return;
      var kind = rij.children[1] || rij.firstElementChild;
      var stap = kind ? kind.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: stap * (+knop.dataset.richting), behavior: kalm ? 'auto' : 'smooth' });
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
})();
