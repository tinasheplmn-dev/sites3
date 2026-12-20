/* Ling Ho Gym: de proeflesplanner van proefles.html. Alleen in de browser: de gegevens en de proefles staan
   in localStorage van dit apparaat. Geen fetch, geen server, er gaan geen mails uit.
   De lessen staan in window.PLANNER (proefles.html); de tijden komen uit het weekrooster van js/rooster.js,
   op de lesnaam. Een wijziging in het rooster komt dus vanzelf in de planner. */
(function () {
  'use strict';
  var planner = document.querySelector('[data-planner]');
  var C = window.PLANNER || {};
  var ROOSTER = (window.LINGHO_ROOSTER || {}).R;
  if (!planner || !C.lessen || !ROOSTER) return;

  var SLEUTEL = C.sleutel || 'proefles';
  function lees() { try { return JSON.parse(localStorage.getItem(SLEUTEL)) || null; } catch (e) { return null; } }
  function bewaar(d) { try { localStorage.setItem(SLEUTEL, JSON.stringify(d)); } catch (e) {} }
  var staat = lees() || { wie: null, boeking: null };

  /* de tijden per les uit het rooster: [weekdag (0 = zo), van, tot] */
  var DAGNR = { zo: 0, ma: 1, di: 2, wo: 3, do: 4, vr: 5, za: 6 };
  var LES = {};
  Object.keys(C.lessen).forEach(function (k) {
    var l = C.lessen[k], tijden = [];
    Object.keys(ROOSTER).forEach(function (dag) {
      ROOSTER[dag].forEach(function (r) { if (l.rooster.indexOf(r[2]) > -1) tijden.push([DAGNR[dag], r[0], r[1]]); });
    });
    LES[k] = { naam: l.naam, uitleg: l.uitleg, tijden: tijden };
  });

  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var KORT = ['Zo', 'Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var club = planner.dataset;

  var $ = function (s, el) { return (el || planner).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || planner).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var twee = function (n) { return (n < 10 ? '0' : '') + n; };

  var concept = { les: C.standaard, moment: null };

  /* ---------- momenten: de komende twee weken, minstens twee uur vooruit ---------- */
  function momenten(les) {
    var nu = new Date(), lijst = [], tijden = (LES[les] || {}).tijden || [];
    for (var i = 0; i < 15 && lijst.length < 12; i++) {
      var d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + i);
      tijden.filter(function (t) { return t[0] === d.getDay(); })
        .sort(function (a, b) { return a[1] < b[1] ? -1 : 1; })
        .forEach(function (t) {
          var v = t[1].split(':');
          var start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]);
          if (start.getTime() - nu.getTime() < 2 * 3600 * 1000 || lijst.length >= 12) return;
          lijst.push({ iso: d.getFullYear() + '-' + twee(d.getMonth() + 1) + '-' + twee(d.getDate()), van: t[1], tot: t[2], dag: d.getDay(), nr: d.getDate(), maand: d.getMonth(), over: i });
        });
    }
    return lijst;
  }
  function vanIso(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function datumTekst(m) { var d = vanIso(m.iso); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function tijdVan(m, veld) { var d = vanIso(m.iso), v = m[veld].split(':'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]); }
  function zelfde(a, b) { return a && b && a.iso === b.iso && a.van === b.van; }

  function tekenMomenten(doel, naam, gekozen, les) {
    var lijst = momenten(les);
    if (!lijst.length) {
      doel.innerHTML = '<p class="planner-melding">Deze les staat de komende twee weken niet op het rooster. Kies een andere les, of bel of app ' + esc(club.telnr) + '.</p>';
      return lijst;
    }
    doel.innerHTML = lijst.map(function (m, i) {
      var wanneer = m.over === 0 ? 'Vandaag' : m.over === 1 ? 'Morgen' : KORT[m.dag];
      return '<label class="moment"><input type="radio" name="' + naam + '" value="' + i + '"' + (zelfde(gekozen, m) ? ' checked' : '') + '>' +
        '<span><span class="moment-dag">' + wanneer + '</span><strong class="moment-nr">' + m.nr + ' ' + MAANDEN[m.maand].slice(0, 3) + '</strong>' +
        '<span class="moment-tijd">' + m.van + '–' + m.tot + '</span></span></label>';
    }).join('');
    return lijst;
  }

  /* ---------- stappen ---------- */
  function toon(stap) {
    $$('[data-stap]').forEach(function (el) { el.hidden = el.dataset.stap !== String(stap); });
    var nr = stap === 'klaar' ? 4 : +stap;
    $$('[data-stapknop]').forEach(function (li) {
      var n = +li.dataset.stapknop;
      li.classList.toggle('actief', n === nr);
      li.classList.toggle('gedaan', n < nr);
      if (n === nr) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    planner.classList.toggle('is-klaar', stap === 'klaar');
    if (planner.getBoundingClientRect().top < 0) planner.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function meld(form, tekst) {
    var m = $('[data-melding]', form);
    if (!m) return;
    m.hidden = !tekst; m.textContent = tekst || '';
  }

  var f1 = $('[data-stap="1"]'), f2 = $('[data-stap="2"]'), f3 = $('[data-stap="3"]');
  var lijst2 = [];

  /* stap 1: wie komt er */
  f1.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f1);
    var naam = String(d.get('naam') || '').trim(), mail = String(d.get('mail') || '').trim();
    if (!naam) { meld(f1, 'Vul je voornaam in, dan weet de trainer wie er komt.'); $('#p-naam').focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { meld(f1, 'Vul een geldig e-mailadres in. Daar komt je bevestiging naartoe.'); $('#p-mail').focus(); return; }
    meld(f1, '');
    staat.wie = { naam: naam, mail: mail, ervaring: String(d.get('ervaring') || '') };
    bewaar(staat);
    tekenLes();
    toon(2);
  });

  /* stap 2: de gekozen les bepaalt welke momenten je ziet */
  function gekozenLes() { var r = $('input[name="les"]:checked', f2); return r ? r.value : C.standaard; }
  function tekenLes() {
    var les = gekozenLes();
    if (concept.les !== les) concept.moment = null;
    concept.les = les;
    $('[data-lesuitleg]').textContent = (LES[les] || {}).uitleg || '';
    lijst2 = tekenMomenten($('[data-momenten]'), 'moment', concept.moment, les);
    meld(f2, '');
  }
  $$('input[name="les"]', f2).forEach(function (r) { r.addEventListener('change', tekenLes); });

  f2.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f2);
    if (d.get('moment') === null || !lijst2[+d.get('moment')]) { meld(f2, 'Kies eerst een moment.'); return; }
    meld(f2, '');
    concept.les = gekozenLes();
    concept.moment = lijst2[+d.get('moment')];
    var w = staat.wie, l = LES[concept.les];
    $('[data-samenvatting]').innerHTML = [
      ['Wie', esc(w.naam) + (w.ervaring ? ', ' + esc(w.ervaring.toLowerCase()) : '')],
      ['Les', esc(l.naam) + ', gratis proefles'],
      ['Wanneer', datumTekst(concept.moment) + ', ' + concept.moment.van + ' tot ' + concept.moment.tot + ' uur'],
      ['Waar', esc(club.adres)],
      ['Bevestiging naar', esc(w.mail)]
    ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    toon(3);
  });

  /* stap 3: bevestigen */
  f3.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f3.elements.akkoord.checked) { meld(f3, 'Vink aan dat je gezond genoeg bent om te sporten.'); return; }
    meld(f3, '');
    staat.boeking = { les: concept.les, moment: concept.moment, gemaakt: new Date().toISOString() };
    bewaar(staat);
    tekenKlaar('Gelukt. Je bevestiging is onderweg naar ' + staat.wie.mail + '.');
  });

  $$('[data-terug]').forEach(function (k) { k.addEventListener('click', function () { toon(k.dataset.terug); }); });

  /* ---------- de eindkaart ---------- */
  function mails(w, b) {
    var m = b.moment, l = LES[b.les], naam = esc(w.naam);
    return [
      { moment: 'Direct', onderwerp: 'Je proefles staat, ' + naam, tekst: '<p>Hoi ' + naam + ',</p><p>Je gratis proefles (' + esc(l.naam) + ') is op <strong>' + datumTekst(m) + ' om ' + m.van + ' uur</strong>, aan de Helftheuvelweg 11 in Den Bosch: de Jamfabriek, loods D0.05.</p><p>Parkeer aan de Helftheuvelweg, direct voor de poort. Wij zitten in de 4e loods aan de rechterkant. Neem sportkleding en een bidon mee, en kom tien minuten eerder.</p><p class="mail-knoppen"><span>Zet in agenda</span><span>Verplaats</span></p><p>Tot op de mat,<br>Ling Ho Gym</p>' },
      { moment: 'Dag ervoor', onderwerp: 'Morgen sta je op de mat', tekst: '<p>Hoi ' + naam + ',</p><p>Morgen om ' + m.van + ' uur is je proefles ' + esc(l.naam) + '. Ieder niveau is welkom; de trainer kijkt waar je staat.</p><p class="mail-knoppen"><span>Route</span><span>Verplaats</span></p>' },
      { moment: 'De dag erna', onderwerp: 'Smaakt het naar meer?', tekst: '<p>Hoi ' + naam + ',</p><p>Goed dat je er was. Wil je verder? Kies een abonnement: maandelijks opzegbaar en zonder inschrijfgeld. Je lessen boek je daarna in de Ling Ho Gym-app.</p><p class="mail-knoppen"><span>Bekijk de prijzen</span><span>Stel een vraag</span></p>' }
    ];
  }

  function tekenKlaar(melding) {
    var w = staat.wie, b = staat.boeking;
    if (!w || !b) { toon(1); return; }
    var m = b.moment, l = LES[b.les] || {}, d = vanIso(m.iso), geweest = tijdVan(m, 'tot').getTime() < Date.now();
    $('[data-k-weekdag]').textContent = DAGEN[d.getDay()];
    $('[data-k-dagnr]').textContent = d.getDate();
    $('[data-k-maand]').textContent = MAANDEN[d.getMonth()];
    $('[data-k-label]').textContent = geweest ? 'Je proefles is geweest' : 'Je gratis proefles staat';
    $('[data-k-titel]').textContent = geweest ? 'Smaakt het naar meer?' : 'Tot ' + DAGEN[d.getDay()] + ', ' + w.naam;
    $('[data-k-tijd]').textContent = m.van + ' tot ' + m.tot + ' uur, ' + (l.naam || '');
    $('[data-k-wie]').textContent = 'Voor ' + w.naam + (w.ervaring ? ', ' + w.ervaring.toLowerCase() : '');
    $('[data-k-maillink]').href = 'mailto:' + club.mail + '?subject=' + encodeURIComponent('Vraag over mijn proefles op ' + datumTekst(m));
    $('[data-verplaats]').hidden = geweest; $('[data-agenda]').hidden = geweest;
    var ann = $('[data-annuleer]'); ann.dataset.zeker = ''; ann.dataset.geweest = geweest ? 'ja' : ''; ann.lastChild.textContent = geweest ? 'Plan een nieuwe proefles' : 'Annuleer';
    $('[data-verplaatspaneel]').hidden = true;
    if (geweest) melding = 'Je proefles is geweest. Verder trainen? Kies een abonnement, of plan een nieuwe proefles.';
    var km = $('[data-k-melding]');
    km.hidden = !melding; km.textContent = melding || '';
    $('[data-mails]').innerHTML = mails(w, b).map(function (ml, i) {
      return '<li><details' + (i === 0 ? ' open' : '') + '><summary><span class="mail-moment">' + ml.moment + '</span><span class="mail-onderwerp">' + ml.onderwerp + '</span></summary><div class="mail-tekst">' + ml.tekst + '</div></details></li>';
    }).join('');
    toon('klaar');
  }

  /* agenda: een echt .ics-bestand, in de browser gemaakt */
  $('[data-agenda]').addEventListener('click', function () {
    var b = staat.boeking; if (!b) return;
    var f = function (d) { return d.getFullYear() + twee(d.getMonth() + 1) + twee(d.getDate()) + 'T' + twee(d.getHours()) + twee(d.getMinutes()) + '00'; };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//' + C.club + '//Proefles//NL', 'BEGIN:VEVENT',
      'UID:proefles-' + b.moment.iso + '-' + b.moment.van.replace(':', '') + '@' + SLEUTEL, 'DTSTAMP:' + f(new Date()),
      'DTSTART:' + f(tijdVan(b.moment, 'van')), 'DTEND:' + f(tijdVan(b.moment, 'tot')),
      'SUMMARY:Proefles ' + (LES[b.les] || {}).naam + ' bij ' + C.club, 'LOCATION:' + club.adres.replace(/,/g, '\\,'),
      'DESCRIPTION:Jamfabriek loods D0.05. Neem sportkleding en een bidon mee. Kom tien minuten eerder. Vragen: ' + club.telnr,
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Proefles bij ' + C.club, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'proefles-ling-ho-gym.ics';
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* verplaatsen: naar een ander moment van dezelfde les */
  var paneel = $('[data-verplaatspaneel]'), lijstV = [];
  $('[data-verplaats]').addEventListener('click', function () {
    paneel.hidden = !paneel.hidden;
    if (!paneel.hidden) lijstV = tekenMomenten($('[data-momenten-verplaats]'), 'nieuw', staat.boeking.moment, staat.boeking.les);
  });
  paneel.addEventListener('change', function (e) {
    if (e.target.name !== 'nieuw') return;
    var m = lijstV[+e.target.value];
    if (!m || zelfde(m, staat.boeking.moment)) return;
    staat.boeking.moment = m; bewaar(staat);
    tekenKlaar('Verplaatst naar ' + datumTekst(m) + ' om ' + m.van + ' uur. Je krijgt een nieuwe bevestiging per mail.');
  });

  /* annuleren: daarna kun je meteen opnieuw plannen */
  $('[data-annuleer]').addEventListener('click', function () {
    var k = this, tekst = k.lastChild, geweest = k.dataset.geweest === 'ja';
    if (!geweest && k.dataset.zeker !== 'ja') { k.dataset.zeker = 'ja'; tekst.textContent = 'Zeker weten? Klik nog eens'; return; }
    k.dataset.zeker = ''; tekst.textContent = 'Annuleer';
    staat.boeking = null; bewaar(staat);
    concept.moment = null;
    vulIn();
    toon(1);
    meld(f1, geweest ? '' : 'Je proefles is geannuleerd. Je kunt meteen een nieuw moment kiezen.');
  });

  function vulIn() {
    if (!staat.wie) return;
    $('#p-naam').value = staat.wie.naam || ''; $('#p-mail').value = staat.wie.mail || '';
    var r = $('input[name="ervaring"][value="' + (staat.wie.ervaring || '').replace(/"/g, '') + '"]', f1);
    if (r) r.checked = true;
  }

  /* ---------- start ---------- */
  if (staat.wie && staat.boeking) tekenKlaar('');
  else vulIn();
})();
