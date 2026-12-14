/* De proeflesplanner. Alleen de voorkant: het account en de proefles staan in localStorage van
   deze browser, er gaat nog niets naar een server en er gaan geen mails uit. De achterkant
   (opslag, mails, lijst voor de club) sluit later aan op dezelfde gegevens: zie README.

   Alles wat per club verschilt (lessen, tijden, teksten van de mails) staat in
   js/proefles-config.js, in window.PROEFLES. Dit bestand hoef je daarvoor niet aan te raken. */
(function () {
  'use strict';
  var planner = document.querySelector('[data-planner]');
  var C = window.PROEFLES;
  if (!planner || !C) return;

  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var KORT = ['Zo', 'Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var VOORUIT = 2 * 3600 * 1000; /* minstens twee uur vooruit */

  var $ = function (s, el) { return (el || planner).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || planner).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var twee = function (n) { return (n < 10 ? '0' : '') + n; };
  var ik = function (id) { return '<svg class="ic" aria-hidden="true"><use href="assets/iconen.svg#' + id + '"/></svg>'; };
  var mailOk = function (m) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m); };

  /* ---------- opslag ---------- */
  function lees() { try { return JSON.parse(localStorage.getItem(C.sleutel)) || null; } catch (e) { return null; } }
  function bewaar(d) { try { localStorage.setItem(C.sleutel, JSON.stringify(d)); } catch (e) {} }
  var staat = lees() || { account: null, boeking: null };
  var concept = { account: staat.account || {}, les: null, moment: null };

  function lesVan(id) { for (var i = 0; i < C.lessen.length; i++) if (C.lessen[i].id === id) return C.lessen[i]; return null; }
  function lessenVoor(account) {
    var groep = account[C.groepVeld];
    return C.lessen.filter(function (l) { return !l.voor || l.voor.indexOf(groep) !== -1; });
  }

  /* ---------- trainingsmomenten: de komende twee weken, uit het echte rooster van die les ---------- */
  function momenten(lesId) {
    var les = lesVan(lesId), nu = new Date(), lijst = [];
    if (!les) return lijst;
    for (var i = 0; i < 15; i++) {
      var d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + i);
      var iso = d.getFullYear() + '-' + twee(d.getMonth() + 1) + '-' + twee(d.getDate());
      if ((C.gesloten || []).indexOf(iso) !== -1) continue;
      les.slots.forEach(function (s) {
        if (s[0] !== d.getDay()) return;
        var v = s[1].split('.');
        var start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]);
        if (start.getTime() - nu.getTime() < VOORUIT) return;
        lijst.push({ id: iso + ' ' + s[1], iso: iso, van: s[1], tot: s[2], dag: d.getDay(), nr: d.getDate(), maand: d.getMonth(), over: i, start: start.getTime() });
      });
    }
    lijst.sort(function (a, b) { return a.start - b.start; });
    return lijst.slice(0, 14);
  }
  function vanIso(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function datumTekst(m) { var d = vanIso(m.iso); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function opTijd(m, t) { var d = vanIso(m.iso), v = t.split('.'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]); }

  function tekenMomenten(doel, naam, gekozen, lesId) {
    var lijst = momenten(lesId);
    if (!lijst.length) { doel.innerHTML = '<p class="planner-melding">Voor deze les staat de komende twee weken geen training gepland. Bel ' + esc(C.club.tel) + ', dan zoeken we samen een moment.</p>'; return lijst; }
    doel.innerHTML = lijst.map(function (m, i) {
      var wanneer = m.over === 0 ? 'Vandaag' : m.over === 1 ? 'Morgen' : KORT[m.dag];
      var aan = gekozen && gekozen.id === m.id;
      return '<label class="moment"><input type="radio" name="' + naam + '" value="' + i + '"' + (aan ? ' checked' : '') + '>' +
        '<span><span class="moment-dag">' + wanneer + '</span><strong class="moment-nr">' + m.nr + ' ' + MAANDEN[m.maand].slice(0, 3) + '</strong><span class="moment-tijd">' + m.van + ' tot ' + m.tot + '</span></span></label>';
    }).join('');
    return lijst;
  }

  /* één zin die zegt wanneer deze les is */
  function lesUitleg(les) {
    var orde = [1, 2, 3, 4, 5, 6, 0], perTijd = {}, tijden = [];
    var rij = function (a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1] : a[0]; };
    /* per dag de tijden (een dag kan twee trainingen hebben), daarna dagen met dezelfde tijden samen */
    orde.forEach(function (d) {
      var t = les.slots.filter(function (s) { return s[0] === d; }).map(function (s) { return s[1]; }).sort();
      if (!t.length) return;
      var sleutel = rij(t);
      if (!perTijd[sleutel]) { perTijd[sleutel] = []; tijden.push(sleutel); }
      perTijd[sleutel].push(DAGEN[d]);
    });
    var delen = tijden.map(function (t) { return rij(perTijd[t]) + ' om ' + t; });
    return delen.length ? les.naam + ' is op ' + rij(delen) + ' uur.' : '';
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
    if (planner.getBoundingClientRect().top < 0) planner.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  function meld(form, tekst) {
    var m = $('[data-melding]', form);
    if (!m) return;
    m.hidden = !tekst; m.textContent = tekst || '';
  }

  var f1 = $('[data-stap="1"]'), f2 = $('[data-stap="2"]'), f3 = $('[data-stap="3"]');
  var lijst2 = [];

  /* velden die alleen bij een bepaalde keuze horen, zoals de naam van je kind */
  function toonAls() {
    $$('[data-toon-als]', f1).forEach(function (el) {
      var p = el.dataset.toonAls.split('='), r = $('input[name="' + p[0] + '"]:checked', f1);
      el.hidden = !(r && p[1].split('|').indexOf(r.value) !== -1);
    });
  }
  f1.addEventListener('change', toonAls);

  /* stap 1: gegevens, het account ontstaat hier */
  f1.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f1), a = {};
    d.forEach(function (v, k) { a[k] = String(v).trim(); });
    $$('[data-toon-als]', f1).forEach(function (el) { if (el.hidden) $$('input', el).forEach(function (i) { delete a[i.name]; }); });
    if (!a.naam) { meld(f1, C.tekst.geenNaam); $('#p-naam').focus(); return; }
    if (!mailOk(a.mail || '')) { meld(f1, 'Vul een geldig e-mailadres in. Daar sturen we je bevestiging naartoe.'); $('#p-mail').focus(); return; }
    meld(f1, '');
    a.sinds = new Date().toISOString();
    concept.account = a;
    staat.account = a; bewaar(staat); /* het account bestaat nu, ook als iemand hier afhaakt */
    tekenLessen();
    toon(2);
  });

  /* stap 2: de les bepaalt welke trainingen je ziet */
  function tekenLessen() {
    var lijst = lessenVoor(concept.account);
    var voorkeur = concept.les && lijst.some(function (l) { return l.id === concept.les; }) ? concept.les : (C.standaardLes ? C.standaardLes(concept.account) : null);
    if (!lijst.some(function (l) { return l.id === voorkeur; })) voorkeur = lijst[0].id;
    $('[data-lessen]').innerHTML = lijst.map(function (l) {
      return '<label class="keuze"><input type="radio" name="les" value="' + esc(l.id) + '"' + (l.id === voorkeur ? ' checked' : '') + '><span>' + esc(l.naam) + '</span></label>';
    }).join('');
    tekenLes();
  }
  function gekozenLes() { var r = $('input[name="les"]:checked', f2); return r ? r.value : null; }
  function tekenLes() {
    var id = gekozenLes();
    if (concept.les !== id) concept.moment = null; /* een andere les heeft andere trainingen */
    concept.les = id;
    $('[data-lesuitleg]').textContent = lesUitleg(lesVan(id));
    lijst2 = tekenMomenten($('[data-momenten]'), 'moment', concept.moment, id);
    meld(f2, '');
  }
  f2.addEventListener('change', function (e) { if (e.target.name === 'les') tekenLes(); });

  f2.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f2);
    if (d.get('moment') === null || !lijst2[+d.get('moment')]) { meld(f2, 'Kies eerst een training.'); return; }
    meld(f2, '');
    concept.les = String(d.get('les'));
    concept.moment = lijst2[+d.get('moment')];
    var a = concept.account, les = lesVan(concept.les);
    $('[data-samenvatting]').innerHTML = [
      ['Wie', esc(C.wie(a))],
      ['Les', esc(les.naam) + ' (gratis proefles)'],
      ['Wanneer', datumTekst(concept.moment) + ', ' + concept.moment.van + ' tot ' + concept.moment.tot + ' uur'],
      ['Waar', esc(C.club.adres)],
      ['Bevestiging naar', esc(a.mail)]
    ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    toon(3);
  });

  f3.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f3.elements.akkoord.checked) { meld(f3, C.tekst.geenAkkoord); return; }
    meld(f3, '');
    staat.boeking = { les: concept.les, moment: concept.moment, gemaakt: new Date().toISOString(), verplaatst: 0 };
    bewaar(staat);
    tekenKlaar('Gelukt. Je bevestiging is onderweg naar ' + staat.account.mail + '.');
  });

  $$('[data-terug]').forEach(function (k) { k.addEventListener('click', function () { toon(k.dataset.terug); }); });

  /* ---------- inloggen (voor wie al een proefles heeft) ---------- */
  var inlog = $('[data-inlog]');
  $('[data-inlogknop]').addEventListener('click', function () { inlog.hidden = !inlog.hidden; if (!inlog.hidden) $('#p-inlog').focus(); });
  $('[data-inlogstuur]').addEventListener('click', function () {
    var mail = $('#p-inlog').value.trim().toLowerCase(), m = $('[data-inlogmelding]');
    if (!mailOk(mail)) { m.hidden = false; m.textContent = 'Vul het e-mailadres in waarmee je de proefles hebt gepland.'; return; }
    if (staat.account && staat.boeking && staat.account.mail.toLowerCase() === mail) { tekenKlaar('Welkom terug, ' + staat.account.naam + '.'); return; }
    m.hidden = false; m.textContent = 'Staat er een proefles op dit adres, dan krijg je een inloglink in je mail.';
  });

  /* ---------- mijn proefles ---------- */
  function tekenKlaar(melding) {
    var a = staat.account, b = staat.boeking;
    if (!a || !b) { toon(1); return; }
    var m = b.moment, d = vanIso(m.iso), les = lesVan(b.les) || { naam: b.les }, geweest = opTijd(m, m.tot).getTime() < Date.now();
    $('[data-k-weekdag]').textContent = DAGEN[d.getDay()];
    $('[data-k-dagnr]').textContent = d.getDate();
    $('[data-k-maand]').textContent = MAANDEN[d.getMonth()];
    $('[data-k-label]').textContent = geweest ? 'Je proefles is geweest' : 'Je proefles staat vast';
    $('[data-k-titel]').textContent = geweest ? 'Smaakt het naar meer?' : 'Tot ' + DAGEN[d.getDay()] + ', ' + a.naam;
    $('[data-k-tijd]').textContent = m.van + ' tot ' + m.tot + ' uur, ' + les.naam;
    $('[data-k-wie]').textContent = C.wie(a);
    $('[data-k-maillink]').href = 'mailto:' + C.club.mail + '?subject=' + encodeURIComponent('Vraag over mijn proefles op ' + datumTekst(m));
    $('[data-verplaats]').hidden = geweest; $('[data-annuleer]').hidden = geweest; $('[data-agenda]').hidden = geweest;
    $('[data-verplaatspaneel]').hidden = true;
    var km = $('[data-k-melding]');
    if (geweest) melding = C.tekst.geweest;
    km.hidden = !melding; km.textContent = melding || '';
    $('[data-mails]').innerHTML = C.mails(a, { les: les, moment: m, wanneer: datumTekst(m) }, esc).map(function (ml, i) {
      return '<li><details' + (i === 0 ? ' open' : '') + '><summary><span class="mail-moment">' + ml.moment + '</span><span class="mail-onderwerp">' + ml.onderwerp + '</span>' + ik('i-plus') + '</summary><div class="mail-tekst">' + ml.tekst + '</div></details></li>';
    }).join('');
    toon('klaar');
    knopBijwerken();
  }

  /* agenda: een echt .ics-bestand */
  $('[data-agenda]').addEventListener('click', function () {
    var b = staat.boeking; if (!b) return;
    var les = lesVan(b.les) || { naam: b.les };
    var f = function (d) { return d.getFullYear() + twee(d.getMonth() + 1) + twee(d.getDate()) + 'T' + twee(d.getHours()) + twee(d.getMinutes()) + '00'; };
    var schoon = function (t) { return String(t).replace(/([,;])/g, '\\$1'); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//' + C.club.naam + '//Proefles//NL', 'BEGIN:VEVENT',
      'UID:proefles-' + b.moment.iso + '-' + b.moment.van.replace('.', '') + '@' + C.sleutel, 'DTSTAMP:' + f(new Date()),
      'DTSTART:' + f(opTijd(b.moment, b.moment.van)), 'DTEND:' + f(opTijd(b.moment, b.moment.tot)),
      'SUMMARY:' + schoon('Gratis proefles ' + les.naam + ' bij ' + C.club.naam), 'LOCATION:' + schoon(C.club.adres),
      'DESCRIPTION:' + schoon(C.tekst.agenda + ' Vragen: ' + C.club.tel),
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + schoon('Proefles bij ' + C.club.naam), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'proefles-' + C.sleutel.replace('-proefles', '') + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* verplaatsen */
  var paneel = $('[data-verplaatspaneel]'), lijstV = [];
  $('[data-verplaats]').addEventListener('click', function () {
    paneel.hidden = !paneel.hidden;
    if (!paneel.hidden) lijstV = tekenMomenten($('[data-momenten-verplaats]'), 'nieuw', staat.boeking.moment, staat.boeking.les);
  });
  paneel.addEventListener('change', function (e) {
    if (e.target.name !== 'nieuw') return;
    var m = lijstV[+e.target.value];
    if (!m || m.id === staat.boeking.moment.id) return;
    staat.boeking.moment = m; staat.boeking.verplaatst = (staat.boeking.verplaatst || 0) + 1; bewaar(staat);
    tekenKlaar('Verplaatst naar ' + datumTekst(m) + ' om ' + m.van + ' uur. Je krijgt een nieuwe bevestiging per mail.');
  });

  /* annuleren: daarna mag je opnieuw plannen */
  var annuleer = $('[data-annuleer]'), annuleerTekst = annuleer.innerHTML;
  annuleer.addEventListener('click', function () {
    if (annuleer.dataset.zeker !== 'ja') { annuleer.dataset.zeker = 'ja'; annuleer.innerHTML = ik(C.iconen.sluit) + ' Zeker weten? Klik nog eens'; return; }
    annuleer.dataset.zeker = ''; annuleer.innerHTML = annuleerTekst;
    staat.boeking = null; bewaar(staat);
    concept.moment = null;
    vulIn();
    toon(1);
    meld(f1, 'Je proefles is geannuleerd. Je kunt meteen een nieuw moment kiezen.');
    knopBijwerken();
  });

  function knopBijwerken() {
    var heeft = !!(staat.account && staat.boeking);
    document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = heeft ? 'Mijn proefles' : 'Gratis proefles'; });
  }

  /* wat iemand eerder invulde, staat er weer */
  function vulIn() {
    var a = staat.account; if (!a) return;
    Object.keys(a).forEach(function (k) {
      var veld = f1.elements[k]; if (!veld) return;
      if (veld.length && veld[0] && veld[0].type === 'radio') { [].forEach.call(veld, function (r) { r.checked = r.value === a[k]; }); }
      else if (veld.type !== 'radio') veld.value = a[k];
    });
    toonAls();
  }

  /* ---------- start ---------- */
  var demo = $('[data-demo]');
  if (demo) demo.hidden = !C.demo;
  toonAls();
  if (staat.account && staat.boeking) tekenKlaar('');
  else if (staat.account) vulIn();
})();
