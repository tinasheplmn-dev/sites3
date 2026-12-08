/* De proeflesplanner. Alleen de voorkant: het account en de afspraak staan in localStorage van deze
   browser, er gaat nog niets naar een server en er gaan geen mails uit. De instellingen (lessen met
   hun echte lestijden, teksten, club) komen uit window.PLANNER, dat _bouw/bouw.mjs op de pagina zet.
   De achterkant (account, mails, lijst voor de club) sluit later aan op dezelfde gegevens: zie README. */
(function () {
  'use strict';
  var C = window.PLANNER;
  var planner = document.querySelector('[data-planner]');
  var heeftAfspraak = function () { try { var s = JSON.parse(localStorage.getItem(C.sleutel)); return !!(s && s.account && s.boeking); } catch (e) { return false; } };

  /* de knop in het menu heet "Mijn proefles" zodra er een afspraak staat (op elke pagina) */
  function knopBijwerken() {
    if (!C) return;
    var heeft = heeftAfspraak();
    document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = heeft ? C.knop[1] : C.knop[0]; });
  }
  if (!C) return;
  knopBijwerken();
  if (!planner) return;

  var LESSEN = C.lessen; /* { sleutel: { naam, rooster: { 1: ['19.00-20.30'] }, prijs, kind } } */
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var KORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var club = planner.dataset;

  var $ = function (s, el) { return (el || planner).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || planner).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var twee = function (n) { return (n < 10 ? '0' : '') + n; };
  var ik = function (id) { return '<svg class="icoon" aria-hidden="true"><use href="assets/iconen.svg#' + id + '"/></svg>'; };
  var opsom = function (l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1] : l[0]; };

  /* ---------- opslag ---------- */
  function lees() { try { return JSON.parse(localStorage.getItem(C.sleutel)) || null; } catch (e) { return null; } }
  function bewaar(d) { try { localStorage.setItem(C.sleutel, JSON.stringify(d)); } catch (e) {} }
  var staat = lees() || { account: null, boeking: null };
  var concept = { account: staat.account || {}, les: C.standaard, moment: null, plus1: false };

  /* ---------- lesmomenten van één les: de komende twee weken ---------- */
  function tijdenVan(les, dag) { var t = (LESSEN[les] || {}).rooster || {}; t = t[dag]; return !t ? [] : (t instanceof Array ? t : [t]); }
  function momenten(les) {
    var nu = new Date(), lijst = [];
    for (var i = 0; i < 15 && lijst.length < 16; i++) {
      var d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + i);
      tijdenVan(les, d.getDay()).forEach(function (tijd) {
        var van = tijd.split('-')[0], tot = tijd.split('-')[1], v = van.split('.');
        var start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]);
        if (start.getTime() - nu.getTime() < 2 * 3600 * 1000) return; /* minstens twee uur vooruit */
        if (lijst.length < 16) lijst.push({ iso: d.getFullYear() + '-' + twee(d.getMonth() + 1) + '-' + twee(d.getDate()), van: van, tot: tot, dag: d.getDay(), nr: d.getDate(), maand: d.getMonth(), over: i });
      });
    }
    return lijst;
  }
  function vanIso(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function datumTekst(m) { var d = vanIso(m.iso); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function opTijd(m, t) { var d = vanIso(m.iso), v = t.split('.'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]); }
  function zelfde(a, b) { return a && b && a.iso === b.iso && a.van === b.van; }

  function tekenMomenten(doel, naam, gekozen, les) {
    var lijst = momenten(les);
    if (!lijst.length) { doel.innerHTML = '<p class="planner-melding">Voor deze les staat de komende twee weken geen training gepland. Bel ' + esc(club.tel) + ', dan zoeken we samen een moment.</p>'; return lijst; }
    doel.innerHTML = lijst.map(function (m, i) {
      var wanneer = m.over === 0 ? 'Vandaag' : m.over === 1 ? 'Morgen' : DAGEN[m.dag].charAt(0).toUpperCase() + DAGEN[m.dag].slice(1);
      return '<label class="moment"><input type="radio" name="' + naam + '" value="' + i + '"' + (zelfde(gekozen, m) ? ' checked' : '') + '>' +
        '<span><span class="moment-dag">' + wanneer + '</span><strong class="moment-nr">' + m.nr + ' ' + MAANDEN[m.maand].slice(0, 3) + '</strong><span class="moment-tijd">' + m.van + ' tot ' + m.tot + '</span></span></label>';
    }).join('');
    return lijst;
  }

  /* in één zin: wanneer is deze les */
  function lesUitleg(les) {
    var L = LESSEN[les]; if (!L) return '';
    var perTijd = {}, perDag = [], aantal = 0;
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      var t = tijdenVan(les, d); if (!t.length) return;
      aantal += t.length;
      perDag.push(KORT[d] + ' ' + opsom(t.map(function (x) { return x.split('-')[0]; })));
      t.forEach(function (x) { var v = x.split('-')[0]; (perTijd[v] = perTijd[v] || []).push(DAGEN[d]); });
    });
    var tijden = Object.keys(perTijd);
    if (!aantal) return '';
    if (tijden.length <= 2) return L.naam + ' is op ' + tijden.map(function (v) { return opsom(perTijd[v]) + ' om ' + v + ' uur'; }).join(' en op ') + '.';
    return L.naam + ' is er ' + aantal + ' keer per week: ' + perDag.join(', ') + ' uur.';
  }

  /* ---------- stappen ---------- */
  function toon(stap) {
    $$('[data-stap]').forEach(function (el) { el.hidden = el.dataset.stap !== String(stap); });
    var nr = stap === 'klaar' ? 4 : +stap;
    $$('[data-stapknop]').forEach(function (li) {
      var n = +li.dataset.stapknop;
      li.classList.toggle('actief', n === nr);
      li.classList.toggle('gedaan', n < nr);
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

  /* stap 1: gegevens, het account ontstaat hier */
  f1.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f1);
    var naam = String(d.get('naam') || '').trim(), mail = String(d.get('mail') || '').trim();
    if (!naam) { meld(f1, 'Vul je voornaam in, dan weet de trainer wie er komt.'); $('#p-naam').focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { meld(f1, 'Vul een geldig e-mailadres in. Daar sturen we je bevestiging naartoe.'); $('#p-mail').focus(); return; }
    meld(f1, '');
    concept.account = { naam: naam, mail: mail, tel: String(d.get('tel') || '').trim(), voor: String(d.get('voor')), ervaring: String(d.get('ervaring')), sinds: new Date().toISOString() };
    staat.account = concept.account; bewaar(staat); /* het account bestaat nu, ook als iemand hier afhaakt */
    /* voor een kind staat de kinderles vast klaar */
    if (concept.account.voor === 'mijn kind') {
      var huidige = $('input[name="les"]:checked', f2);
      if (!huidige || !LESSEN[huidige.value].kind) { var eerste = $$('input[name="les"]', f2).filter(function (r) { return LESSEN[r.value].kind; })[0]; if (eerste) eerste.checked = true; }
    }
    tekenLes();
    toon(2);
  });

  /* de gekozen les bepaalt welke momenten je ziet */
  function gekozenLes() { var r = $('input[name="les"]:checked', f2); return r ? r.value : C.standaard; }
  function tekenLes() {
    var les = gekozenLes();
    if (concept.les !== les) concept.moment = null; /* een andere les heeft andere tijden */
    concept.les = les;
    $('[data-lesuitleg]').textContent = lesUitleg(les);
    lijst2 = tekenMomenten($('[data-momenten]'), 'moment', concept.moment, les);
    meld(f2, '');
  }
  $$('input[name="les"]', f2).forEach(function (r) { r.addEventListener('change', tekenLes); });

  f2.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f2);
    if (d.get('moment') === null || !lijst2[+d.get('moment')]) { meld(f2, 'Kies eerst een dag en tijd.'); return; }
    meld(f2, '');
    concept.les = String(d.get('les'));
    concept.moment = lijst2[+d.get('moment')];
    concept.plus1 = d.get('plus1') === 'on';
    var a = concept.account, L = LESSEN[concept.les];
    $('[data-samenvatting]').innerHTML = [
      ['Wie', esc(a.naam) + (a.voor === 'mijn kind' ? ', voor je kind' : '') + (concept.plus1 ? ', met iemand erbij' : '')],
      ['Les', esc(L.naam)],
      ['Wanneer', datumTekst(concept.moment) + ', ' + concept.moment.van + ' tot ' + concept.moment.tot + ' uur'],
      ['Waar', esc(L.waar || club.adres)],
      ['Prijs', esc(L.prijs)],
      ['Bevestiging naar', esc(a.mail)]
    ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    toon(3);
  });

  f3.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f3.elements.akkoord.checked) { meld(f3, 'Vink aan dat je fit genoeg bent om te sporten.'); return; }
    meld(f3, '');
    staat.boeking = { les: concept.les, moment: concept.moment, plus1: concept.plus1, gemaakt: new Date().toISOString(), verplaatst: 0 };
    bewaar(staat);
    tekenKlaar('Gelukt. Je bevestiging is onderweg naar ' + staat.account.mail + '.');
  });

  $$('[data-terug]').forEach(function (k) { k.addEventListener('click', function () { toon(k.dataset.terug); }); });

  /* ---------- inloggen (voor wie al een afspraak heeft) ---------- */
  var inlog = $('[data-inlog]');
  $('[data-inlogknop]').addEventListener('click', function () { inlog.hidden = !inlog.hidden; if (!inlog.hidden) $('#p-inlog').focus(); });
  $('[data-inlogstuur]').addEventListener('click', function () {
    var mail = $('#p-inlog').value.trim().toLowerCase(), m = $('[data-inlogmelding]');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { m.hidden = false; m.textContent = 'Vul het e-mailadres in waarmee je hebt gepland.'; return; }
    if (staat.account && staat.boeking && staat.account.mail.toLowerCase() === mail) { tekenKlaar('Welkom terug, ' + staat.account.naam + '.'); return; }
    m.hidden = false; m.textContent = 'Staat er een afspraak op dit adres, dan krijg je binnen een minuut een inloglink in je mail.';
  });

  /* ---------- mijn proefles ---------- */
  function mails(a, b) {
    var m = b.moment, L = LESSEN[b.les], wanneer = datumTekst(m), naam = esc(a.naam), les = esc(L.naam.toLowerCase());
    return [
      { moment: 'Direct', onderwerp: 'Je ' + C.woord + ' staat vast, ' + naam, tekst: '<p>Hoi ' + naam + ',</p><p>Je ' + C.woord + ' ' + les + ' is op <strong>' + wanneer + ' om ' + m.van + ' uur</strong>. Adres: ' + esc(L.waar || club.adres) + '.</p><p>' + esc(C.meenemenZin) + '</p><p class="mail-knoppen"><span>Zet in agenda</span><span>Verplaats</span><span>Annuleer</span></p><p>Tot dan,<br>' + esc(C.afzender) + '</p>' },
      { moment: '24 uur vooraf', onderwerp: 'Morgen train je bij ' + esc(C.kort), tekst: '<p>Hoi ' + naam + ',</p><p>Morgen om ' + m.van + ' uur is je ' + C.woord + '. We verwachten je.</p><p>Wil je iemand meenemen? Antwoord op deze mail, dan zetten we er een plek bij.</p><p class="mail-knoppen"><span>Route</span><span>Verplaats</span></p>' },
      { moment: '2 uur vooraf', onderwerp: 'Tot straks, ' + naam, tekst: '<p>Over twee uur begint je les. ' + esc(C.bijBinnenkomst) + '</p><p>Kun je toch niet? Laat het even weten, dan geven we je plek aan een ander.</p><p class="mail-knoppen"><span>' + esc(C.contactKnop) + '</span></p>' },
      { moment: 'De dag erna', onderwerp: 'Hoe was je eerste training?', tekst: '<p>Hoi ' + naam + ',</p><p>Goed dat je er was. Smaakt het naar meer? ' + C.naAanbod + '</p><p class="mail-knoppen"><span>Word lid</span><span>Stel een vraag</span></p>' }
    ];
  }

  function tekenKlaar(melding) {
    var a = staat.account, b = staat.boeking;
    if (!a || !b || !LESSEN[b.les]) { staat.boeking = null; toon(1); return; }
    var m = b.moment, L = LESSEN[b.les], d = vanIso(m.iso), geweest = opTijd(m, m.tot).getTime() < Date.now();
    $('[data-k-weekdag]').textContent = DAGEN[d.getDay()];
    $('[data-k-dagnr]').textContent = d.getDate();
    $('[data-k-maand]').textContent = MAANDEN[d.getMonth()];
    $('[data-k-label]').textContent = geweest ? 'Je ' + C.woord + ' is geweest' : 'Je ' + C.woord + ' staat vast';
    $('[data-k-titel]').textContent = geweest ? 'Smaakt het naar meer?' : 'Tot ' + DAGEN[d.getDay()];
    $('[data-k-tijd]').textContent = m.van + ' tot ' + m.tot + ' uur, ' + L.naam.toLowerCase();
    $('[data-k-waar]').textContent = L.waar || club.adres;
    $('[data-k-wie]').textContent = (a.voor === 'mijn kind' ? 'Voor je kind' : 'Voor jou') + (b.plus1 ? ' en je gast' : '') + ', ' + L.prijs.replace(/^Gratis/, 'gratis');
    $('[data-k-maillink]').href = 'mailto:' + club.mail + '?subject=' + encodeURIComponent('Vraag over mijn ' + C.woord + ' op ' + datumTekst(m));
    var betaal = $('[data-k-betaal]');
    if (betaal) betaal.hidden = geweest || !L.betaal;
    $('[data-verplaats]').hidden = geweest; $('[data-annuleer]').hidden = geweest; $('[data-agenda]').hidden = geweest;
    $('[data-verplaatspaneel]').hidden = true;
    var km = $('[data-k-melding]');
    if (geweest) melding = C.eenmalig;
    km.hidden = !melding; km.textContent = melding || '';
    $('[data-mails]').innerHTML = mails(a, b).map(function (ml, i) {
      return '<li><details' + (i === 0 ? ' open' : '') + '><summary><span class="mail-moment">' + ml.moment + '</span><span class="mail-onderwerp">' + ml.onderwerp + '</span></summary><div class="mail-tekst">' + ml.tekst + '</div></details></li>';
    }).join('');
    toon('klaar');
    knopBijwerken();
  }

  /* agenda: een echt .ics-bestand */
  $('[data-agenda]').addEventListener('click', function () {
    var b = staat.boeking; if (!b) return;
    var L = LESSEN[b.les];
    var f = function (d) { return d.getFullYear() + twee(d.getMonth() + 1) + twee(d.getDate()) + 'T' + twee(d.getHours()) + twee(d.getMinutes()) + '00'; };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//' + C.kort + '//Planner//NL', 'BEGIN:VEVENT', 'UID:' + C.sleutel + '-' + b.moment.iso + '-' + b.moment.van.replace('.', ''), 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(opTijd(b.moment, b.moment.van)), 'DTEND:' + f(opTijd(b.moment, b.moment.tot)), 'SUMMARY:' + L.naam + ' bij ' + C.kort, 'LOCATION:' + (L.waar || club.adres).replace(/,/g, '\\,'), 'DESCRIPTION:' + C.meenemenZin.replace(/,/g, '\\,') + ' Vragen: ' + club.tel, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + L.naam + ' bij ' + C.kort, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = C.bestand + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* verplaatsen: binnen dezelfde les */
  var paneel = $('[data-verplaatspaneel]'), lijstV = [];
  $('[data-verplaats]').addEventListener('click', function () {
    paneel.hidden = !paneel.hidden;
    if (!paneel.hidden) lijstV = tekenMomenten($('[data-momenten-verplaats]'), 'nieuw', staat.boeking.moment, staat.boeking.les);
  });
  paneel.addEventListener('change', function (e) {
    if (e.target.name !== 'nieuw') return;
    var m = lijstV[+e.target.value];
    if (zelfde(m, staat.boeking.moment)) return;
    staat.boeking.moment = m; staat.boeking.verplaatst = (staat.boeking.verplaatst || 0) + 1; bewaar(staat);
    tekenKlaar('Verplaatst naar ' + datumTekst(m) + ' om ' + m.van + ' uur. Je krijgt een nieuwe bevestiging per mail.');
  });

  /* annuleren: daarna mag je opnieuw plannen */
  $('[data-annuleer]').addEventListener('click', function () {
    var k = this;
    if (k.dataset.zeker !== 'ja') { k.dataset.zeker = 'ja'; k.innerHTML = ik('i-sluit') + ' Zeker weten? Klik nog eens'; return; }
    k.dataset.zeker = ''; k.innerHTML = ik('i-sluit') + ' Annuleer';
    staat.boeking = null; bewaar(staat);
    concept.moment = null;
    vulIn();
    toon(1);
    meld(f1, 'Je afspraak is geannuleerd. Je kunt meteen een nieuw moment kiezen.');
    knopBijwerken();
  });

  function vulIn() {
    var a = staat.account; if (!a) return;
    $('#p-naam').value = a.naam || ''; $('#p-mail').value = a.mail || ''; $('#p-tel').value = a.tel || '';
    $$('input[name="voor"]', f1).forEach(function (r) { if (r.value === a.voor) r.checked = true; });
    $$('input[name="ervaring"]', f1).forEach(function (r) { if (r.value === a.ervaring) r.checked = true; });
  }

  /* ---------- start ---------- */
  /* een knop elders op de site kan een les of "voor mijn kind" alvast klaarzetten: proefles.html?les=...&voor=kind */
  var q = new URLSearchParams(location.search);
  planner.classList.add('is-actief');
  if (staat.account && staat.boeking) tekenKlaar('');
  else {
    vulIn();
    if (q.get('voor') === 'kind') f1.querySelectorAll('input[name="voor"]').forEach(function (r) { r.checked = r.value === 'mijn kind'; });
    if (q.get('les') && LESSEN[q.get('les')]) f2.querySelectorAll('input[name="les"]').forEach(function (r) { r.checked = r.value === q.get('les'); });
  }
})();
