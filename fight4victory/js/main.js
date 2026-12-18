/* Fight 4 Victory: site-eigen gedrag bovenop motion.js. Alles fail-open: zonder JS staat er een complete pagina. */
(function () {
  'use strict';
  var R = window.F4V_ROOSTER || {};
  var S = window.F4V_SOORTEN || {};
  var EN = document.documentElement.lang === 'en';
  var DAGEN = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  /* Engelse homepage: lesnamen en tijden uit rooster.js vertalen, de Nederlandse pagina blijft ongewijzigd */
  var NAAM_EN = {
    'Combo boxing volwassenen': 'Combo boxing adults', 'Kickboksen kids, gemixte groep': 'Kickboxing kids, mixed group',
    'Thai- en kickboksen volwassenen': 'Muay Thai and kickboxing adults', 'Pads- en kickbokstraining': 'Pads and kickboxing training',
    'Thai- en kickboksen kinderen 7 t/m 14 jaar, gevorderd en wedstrijd': 'Muay Thai and kickboxing kids 7 to 14, advanced and competition',
    'Thai- en kickboksen kinderen 7 t/m 14 jaar': 'Muay Thai and kickboxing kids 7 to 14',
    'Thai- en kickboksen': 'Muay Thai and kickboxing', 'Pads training': 'Pads training', 'Kids': 'Kids', 'Combo boxing': 'Combo boxing'
  };
  var nm = function (t) { return EN && NAAM_EN[t] ? NAAM_EN[t] : t; };
  var td = function (t) { return EN ? t.replace('.', ':') : t; };
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nu = new Date();
  var dag = nu.getDay();
  var minuten = nu.getHours() * 60 + nu.getMinutes();
  function min(t) { var p = t.split('.'); return +p[0] * 60 + +p[1]; }
  function lessen(d) { return (R[d] || []).slice().sort(function (a, b) { return a[0].localeCompare(b[0]); }); }
  function volgendeLesdag(vanaf) { for (var i = 1; i <= 7; i++) { var d = (vanaf + i) % 7; if ((R[d] || []).length) return d; } return 1; }

  /* menu sluiten vanuit het menu zelf */
  var sluit = document.querySelector('[data-menusluit]');
  var menuknop = document.querySelector('[data-menuknop]');
  if (sluit && menuknop) sluit.addEventListener('click', function () { if (menuknop.getAttribute('aria-expanded') === 'true') menuknop.click(); menuknop.focus(); });

  /* live status in de hero */
  var status = document.querySelector('[data-status-tekst]');
  if (status) {
    var vandaag = lessen(dag);
    var bezig = vandaag.filter(function (l) { return minuten >= min(l[0]) && minuten < min(l[1]); });
    var straks = vandaag.filter(function (l) { return min(l[0]) > minuten; });
    var stip = document.querySelector('[data-status] .stip');
    if (bezig.length) status.textContent = (EN ? 'On the mat now: ' : 'Nu op de mat: ') + nm(bezig[0][2]).split(',')[0];
    else if (straks.length) status.textContent = EN ? 'More classes today, from ' + td(straks[0][0]) : 'Vandaag nog les, vanaf ' + straks[0][0] + ' uur';
    else {
      var vd = volgendeLesdag(dag);
      status.textContent = EN ? 'Next class: ' + (vd === (dag + 1) % 7 ? 'tomorrow' : DAGEN[vd]) + ' ' + td(lessen(vd)[0][0]) : 'Volgende les: ' + (vd === (dag + 1) % 7 ? 'morgen' : DAGEN[vd]) + ' ' + lessen(vd)[0][0] + ' uur';
      if (stip) stip.classList.add('uit');
    }
  }

  /* vandaag op de mat (home) */
  var lijst = document.querySelector('[data-vandaag]');
  if (lijst) {
    var toon = dag;
    var restVandaag = lessen(dag).filter(function (l) { return min(l[1]) > minuten; });
    if (!restVandaag.length) toon = volgendeLesdag(dag);
    var kop = document.querySelector('[data-vandaag-kop]');
    if (kop) kop.textContent = toon === dag ? (EN ? 'Today, ' : 'Vandaag, ') + DAGEN[dag] : (toon === (dag + 1) % 7 ? (EN ? 'Tomorrow, ' : 'Morgen, ') : (EN ? 'Next class day: ' : 'Eerstvolgende lesdag: ')) + DAGEN[toon];
    lijst.innerHTML = lessen(toon).map(function (l) {
      var kl = '';
      if (toon === dag && minuten >= min(l[0]) && minuten < min(l[1])) kl = ' nu';
      else if (toon === dag && minuten >= min(l[1])) kl = ' voorbij';
      return '<div class="les-rij' + kl + '"><span class="tijd">' + td(l[0]) + '-' + td(l[1]) + '</span><span class="naam">' + nm(l[2]) + '</span><span class="soort">' + (kl === ' nu' ? (EN ? 'On now' : 'Nu bezig') : nm(S[l[3]])) + '</span></div>';
    }).join('');
  }

  /* rooster: vandaag markeren en filteren */
  var dagkol = document.querySelector('.dag[data-dag="' + dag + '"]');
  if (dagkol) {
    dagkol.classList.add('vandaag-dag');
    var h = dagkol.querySelector('h3');
    if (h) h.insertAdjacentHTML('beforeend', EN ? '<small>Today</small>' : '<small>Vandaag</small>');
  }
  var filter = document.querySelector('[data-filter]');
  if (filter) {
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var s = b.dataset.soort;
      document.querySelectorAll('.blok').forEach(function (bl) { bl.classList.toggle('weg', s !== 'alle' && bl.dataset.soort !== s); });
    });
  }

  /* gala-blok verdwijnt na de datum */
  document.querySelectorAll('[data-tot]').forEach(function (el) {
    if (el.classList.contains('blok')) return;
    if (new Date(el.dataset.tot + 'T00:00:00') < nu) el.hidden = true;
  });

  /* VICTORY vult zich met neon terwijl je scrolt */
  var victory = document.querySelector('[data-victory]');
  var woord = victory && victory.querySelector('.victory-woord');
  if (woord && !kalm) {
    var zet = function () {
      var r = woord.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.9 - r.top) / (vh * 0.6);
      p = Math.max(0, Math.min(1, p));
      woord.style.setProperty('--vul', (p * 100).toFixed(1) + '%');
    };
    var bezigF = false;
    window.addEventListener('scroll', function () { if (bezigF) return; bezigF = true; requestAnimationFrame(function () { bezigF = false; zet(); }); }, { passive: true });
    zet();
  }

  /* carrousel-pijlen (mobiel) */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var sectie = rij.closest('section');
    if (!sectie) return;
    var stap = function (r) { var k = rij.firstElementChild; rij.scrollBy({ left: r * (k ? k.getBoundingClientRect().width + 16 : 300), behavior: kalm ? 'auto' : 'smooth' }); };
    var v = sectie.querySelector('[data-vorige]'), n = sectie.querySelector('[data-volgende]');
    if (v) v.addEventListener('click', function () { stap(-1); });
    if (n) n.addEventListener('click', function () { stap(1); });
  });

  /* vragen: op mobiel alleen de eerste open */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('.vragen').forEach(function (v) { v.querySelectorAll('details').forEach(function (d, i) { if (i) d.open = false; }); });
  }

  /* proefles-formulier: bouwt een nette mail op */
  var form = document.querySelector('[data-proefform]');
  if (form) {
    var q = new URLSearchParams(location.search);
    if (q.get('voor') === 'kind') { var r2 = form.querySelector('input[value="mijn kind"]'); if (r2) r2.checked = true; }
    var les = q.get('les');
    if (les) {
      var sel = form.querySelector('#les');
      var zoek = { kickboksen: 'Thai- en kickboksen volwassenen', thaiboksen: 'Thai- en kickboksen volwassenen', comboboxing: 'Combo boxing', pads: 'Pads' }[les];
      if (sel && zoek) for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value.indexOf(zoek) !== -1) { sel.selectedIndex = i; break; }
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['naam', 'tel'].forEach(function (id) {
        var veld = form.querySelector('#' + id);
        var fout = veld.parentElement.querySelector('.fout');
        var leeg = !veld.value.trim();
        if (fout) fout.hidden = !leeg;
        veld.setAttribute('aria-invalid', String(leeg));
        if (leeg && ok) { veld.focus(); ok = false; }
      });
      if (!ok) return;
      var d = new FormData(form);
      var tekst = 'Hoi Fight 4 Victory,\n\nIk wil graag een gratis proefles plannen.\n\n' +
        'Voor: ' + d.get('voor') + '\n' +
        'Les: ' + d.get('les') + '\n' +
        'Naam: ' + d.get('naam') + '\n' +
        'Telefoon: ' + d.get('tel') + '\n' +
        (String(d.get('bericht') || '').trim() ? '\n' + d.get('bericht') + '\n' : '') +
        '\nGroet,\n' + d.get('naam');
      location.href = 'mailto:info@fight4victory.nl?subject=' + encodeURIComponent('Gratis proefles: ' + d.get('naam')) + '&body=' + encodeURIComponent(tekst);
      form.hidden = true;
      var bedankt = document.querySelector('[data-bedankt]');
      if (bedankt) { bedankt.hidden = false; bedankt.focus(); }
    });
  }
})();
