/* De proeflesplanner. Alleen de voorkant: het account en de proefles staan in localStorage van deze
   browser, er gaat nog niets naar een server en er gaan geen mails uit. De achterkant (opslag, mails,
   een lijst voor de club) sluit later aan op dezelfde gegevens: zie README.
   De instellingen per club staan in window.PROEFLES (gezet in proefles.html vanuit _bouw/bouw.mjs):
   { sleutel, club, afzender, adres, plaats, tel, tellink, mail, aanbod,
     lessen: [{ id, naam, rooster: { 1: ['19.30-20.30', ...] }, alleenVoor: ['zelf'] }],
     duur: { mannen: 60, vrouwen: 50 }   (alleen als het rooster starttijden zonder eindtijd heeft) } */
(function () {
  'use strict';
  var planner = document.querySelector('[data-planner]');
  var C = window.PROEFLES;
  if (!planner || !C) return;

  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var KORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

  var $ = function (s, el) { return (el || planner).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || planner).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var twee = function (n) { return (n < 10 ? '0' : '') + n; };
  var ik = function (id) { return '<svg class="ic" aria-hidden="true"><use href="assets/iconen.svg#i-' + id + '"/></svg>'; };
  var lesVan = function (id) { return C.lessen.filter(function (l) { return l.id === id; })[0] || C.lessen[0]; };

  /* ---------- opslag ---------- */
  function lees() { try { return JSON.parse(localStorage.getItem(C.sleutel)) || null; } catch (e) { return null; } }
  function bewaar(d) { try { localStorage.setItem(C.sleutel, JSON.stringify(d)); } catch (e) {} }
  var staat = lees() || { account: null, boeking: null };
  var concept = { account: staat.account || {}, les: C.lessen[0].id, moment: null, plus1: false };

  /* ---------- tijden ---------- */
  function plusMinuten(van, min) {
    var p = van.split('.'), t = +p[0] * 60 + +p[1] + min;
    return twee(Math.floor(t / 60)) + '.' + twee(t % 60);
  }
  function tijdvak(tekst) {
    var d = tekst.split('-'), van = d[0];
    var duur = (C.duur && C.duur[(concept.account || {}).voor]) || 60;
    return { van: van, tot: d[1] || plusMinuten(van, duur) };
  }

  /* de trainingen van één les in de komende twee weken, minstens twee uur vooruit */
  function momenten(lesId) {
    var nu = new Date(), lijst = [], rooster = lesVan(lesId).rooster || {};
    for (var i = 0; i < 15 && lijst.length < 16; i++) {
      var d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + i);
      (rooster[d.getDay()] || []).forEach(function (tekst) {
        var v = tijdvak(tekst), p = v.van.split('.');
        var start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +p[0], +p[1]);
        if (start.getTime() - nu.getTime() < 2 * 3600 * 1000) return;
        lijst.push({ iso: d.getFullYear() + '-' + twee(d.getMonth() + 1) + '-' + twee(d.getDate()), van: v.van, tot: v.tot, dag: d.getDay(), nr: d.getDate(), maand: d.getMonth(), over: i });
      });
    }
    return lijst;
  }
  function vanIso(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function datumTekst(m) { var d = vanIso(m.iso); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function opTijd(m, veld) { var d = vanIso(m.iso), v = m[veld].split('.'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]); }
  function zelfde(a, b) { return a && b && a.iso === b.iso && a.van === b.van; }

  function tekenMomenten(doel, naam, gekozen, lesId) {
    var lijst = momenten(lesId);
    if (!lijst.length) {
      doel.innerHTML = '<p class="planner-melding">Voor deze les staat de komende twee weken geen training in de planner. Bel ' + esc(C.tel) + ', dan zoeken we samen een moment.</p>';
      return lijst;
    }
    doel.innerHTML = lijst.map(function (m, i) {
      var wanneer = m.over === 0 ? 'Vandaag' : m.over === 1 ? 'Morgen' : KORT[m.dag].charAt(0).toUpperCase() + KORT[m.dag].slice(1);
      return '<label class="moment"><input type="radio" name="' + naam + '" value="' + i + '"' + (zelfde(gekozen, m) ? ' checked' : '') + '>' +
        '<span><span class="moment-dag">' + wanneer + '</span><strong class="moment-nr">' + m.nr + ' ' + MAANDEN[m.maand].slice(0, 3) + '</strong><span class="moment-tijd">' + m.van + '-' + m.tot + '</span></span></label>';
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
    });
    planner.classList.toggle('is-klaar', stap === 'klaar');
    if (planner.getBoundingClientRect().top < 0) planner.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function meld(form, tekst) {
    var m = $('[data-melding]', form);
    if (!m) return;
    m.hidden = !tekst; m.textContent = tekst || '';
  }

  /* stap 1: gegevens, het account ontstaat hier */
  var f1 = $('[data-stap="1"]'), f2 = $('[data-stap="2"]'), f3 = $('[data-stap="3"]');
  var lijst2 = [];
  f1.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f1);
    var naam = String(d.get('naam') || '').trim(), mail = String(d.get('mail') || '').trim();
    if (!naam) { meld(f1, 'Vul je voornaam in, dan weet de trainer wie er komt.'); $('#p-naam').focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { meld(f1, 'Vul een geldig e-mailadres in. Daar sturen we je bevestiging naartoe.'); $('#p-mail').focus(); return; }
    meld(f1, '');
    concept.account = { naam: naam, mail: mail, tel: String(d.get('tel') || '').trim(), voor: String(d.get('voor')), ervaring: String(d.get('ervaring')), sinds: new Date().toISOString() };
    staat.account = concept.account; bewaar(staat); /* het account bestaat nu, ook als iemand hier afhaakt */
    lessenFilteren();
    tekenLes();
    toon(2);
  });

  /* alleen de lessen tonen die passen bij voor wie de proefles is */
  function lessenFilteren() {
    var voor = concept.account.voor, eerste = null, gekozenZichtbaar = false;
    $$('input[name="les"]', f2).forEach(function (r) {
      var les = lesVan(r.value);
      var past = !les.alleenVoor || les.alleenVoor.indexOf(voor) !== -1;
      r.closest('label').hidden = !past;
      r.disabled = !past;
      if (past && !eerste) eerste = r;
      if (past && r.checked) gekozenZichtbaar = true;
    });
    if (!gekozenZichtbaar && eerste) eerste.checked = true;
  }

  /* de gekozen les bepaalt welke trainingen je ziet */
  function gekozenLes() { var r = $('input[name="les"]:checked', f2); return r ? r.value : C.lessen[0].id; }
  function lesUitleg(lesId) {
    var les = lesVan(lesId), rooster = les.rooster || {}, perTijd = {}, volgorde = [];
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      (rooster[d] || []).forEach(function (tekst) {
        var v = tekst.split('-')[0];
        if (!perTijd[v]) { perTijd[v] = []; volgorde.push(v); }
        perTijd[v].push(DAGEN[d]);
      });
    });
    /* tijden met dezelfde dagen samen: "maandag tot en met vrijdag om 19.30 en 20.30 uur" */
    var perDagen = {}, dagVolgorde = [];
    volgorde.sort().forEach(function (v) {
      var dagen = perTijd[v];
      var tekst = dagen.length === 5 && dagen[0] === 'maandag' && dagen[4] === 'vrijdag' ? 'maandag tot en met vrijdag' : dagen.length > 1 ? dagen.slice(0, -1).join(', ') + ' en ' + dagen[dagen.length - 1] : dagen[0];
      if (!perDagen[tekst]) { perDagen[tekst] = []; dagVolgorde.push(tekst); }
      perDagen[tekst].push(v);
    });
    var delen = dagVolgorde.map(function (tekst) {
      var t = perDagen[tekst];
      return tekst + ' om ' + (t.length > 1 ? t.slice(0, -1).join(', ') + ' en ' + t[t.length - 1] : t[0]) + ' uur';
    });
    return delen.length ? les.naam + ' is op ' + delen.join(', en op ') + '.' : '';
  }
  function tekenLes() {
    var les = gekozenLes();
    if (concept.les !== les) concept.moment = null; /* een andere les heeft andere trainingen */
    concept.les = les;
    $('[data-lesuitleg]').textContent = lesUitleg(les);
    lijst2 = tekenMomenten($('[data-momenten]'), 'moment', concept.moment, les);
    meld(f2, '');
  }
  $$('input[name="les"]', f2).forEach(function (r) { r.addEventListener('change', tekenLes); });

  f2.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f2);
    if (d.get('moment') === null || !lijst2[+d.get('moment')]) { meld(f2, 'Kies eerst een training.'); return; }
    meld(f2, '');
    concept.les = String(d.get('les'));
    concept.moment = lijst2[+d.get('moment')];
    concept.plus1 = d.get('plus1') === 'on';
    var a = concept.account;
    $('[data-samenvatting]').innerHTML = [
      ['Wie', esc(a.naam) + (concept.plus1 ? ', met iemand erbij' : '')],
      ['Les', esc(lesVan(concept.les).naam) + ' (gratis proefles)'],
      ['Wanneer', datumTekst(concept.moment) + ', ' + concept.moment.van + ' tot ' + concept.moment.tot + ' uur'],
      ['Waar', esc(C.adres)],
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

  /* ---------- inloggen (voor wie al een proefles heeft) ---------- */
  var inlog = $('[data-inlog]');
  $('[data-inlogknop]').addEventListener('click', function () { inlog.hidden = !inlog.hidden; if (!inlog.hidden) $('#p-inlog').focus(); });
  $('[data-inlogstuur]').addEventListener('click', function () {
    var mail = $('#p-inlog').value.trim().toLowerCase(), m = $('[data-inlogmelding]');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { m.hidden = false; m.textContent = 'Vul het e-mailadres in waarmee je de proefles hebt gepland.'; return; }
    if (staat.account && staat.boeking && staat.account.mail.toLowerCase() === mail) { tekenKlaar('Welkom terug, ' + staat.account.naam + '.'); return; }
    m.hidden = false; m.textContent = 'Staat er een proefles op dit adres, dan krijg je binnen een minuut een inloglink in je mail.';
  });

  /* ---------- mijn proefles ---------- */
  function mails(a, b) {
    var m = b.moment, wanneer = datumTekst(m), naam = esc(a.naam), les = esc(lesVan(b.les).naam.toLowerCase());
    return [
      { moment: 'Direct', onderwerp: 'Je proefles staat vast, ' + naam, tekst: '<p>Hoi ' + naam + ',</p><p>Je gratis proefles ' + les + ' is op <strong>' + wanneer + ' om ' + m.van + ' uur</strong>, aan de ' + esc(C.adres) + '.</p><p>Neem sportkleding, water en een handdoek mee, en kom tien minuten eerder.</p><p class="mail-knoppen"><span>Zet in agenda</span><span>Verplaats</span><span>Annuleer</span></p><p>Tot dan,<br>' + esc(C.afzender) + '</p>' },
      { moment: '24 uur vooraf', onderwerp: 'Morgen train je bij ' + esc(C.club), tekst: '<p>Hoi ' + naam + ',</p><p>Morgen om ' + m.van + ' uur is je proefles. We verwachten je.</p><p class="mail-knoppen"><span>Route</span><span>Verplaats</span></p>' },
      { moment: '2 uur vooraf', onderwerp: 'Tot straks, ' + naam, tekst: '<p>Over twee uur begint je proefles. Meld je bij binnenkomst bij de trainer, dan helpen we je op weg.</p><p>Kun je toch niet? Laat het even weten.</p><p class="mail-knoppen"><span>Bel ' + esc(C.club) + '</span></p>' },
      { moment: 'De dag erna', onderwerp: 'Hoe was je eerste training?', tekst: '<p>Hoi ' + naam + ',</p><p>Goed dat je er was. Smaakt het naar meer? ' + C.aanbod + '</p><p class="mail-knoppen"><span>Bekijk de prijzen</span><span>Stel een vraag</span></p>' }
    ];
  }

  function tekenKlaar(melding) {
    var a = staat.account, b = staat.boeking;
    if (!a || !b) { toon(1); return; }
    var m = b.moment, d = vanIso(m.iso), geweest = opTijd(m, 'tot').getTime() < Date.now();
    $('[data-k-weekdag]').textContent = DAGEN[d.getDay()];
    $('[data-k-dagnr]').textContent = d.getDate();
    $('[data-k-maand]').textContent = MAANDEN[d.getMonth()];
    $('[data-k-label]').textContent = geweest ? 'Je proefles is geweest' : 'Je proefles staat vast';
    $('[data-k-titel]').textContent = geweest ? 'Smaakt het naar meer?' : 'Tot ' + DAGEN[d.getDay()] + ', ' + a.naam;
    $('[data-k-tijd]').textContent = m.van + ' tot ' + m.tot + ' uur, ' + lesVan(b.les).naam.toLowerCase();
    $('[data-k-wie]').textContent = b.plus1 ? 'Voor jou en je gast' : 'Voor jou, ' + a.ervaring.toLowerCase();
    $('[data-k-maillink]').href = 'mailto:' + C.mail + '?subject=' + encodeURIComponent('Vraag over mijn proefles op ' + datumTekst(m));
    $('[data-verplaats]').hidden = geweest; $('[data-annuleer]').hidden = geweest; $('[data-agenda]').hidden = geweest;
    $('[data-verplaatspaneel]').hidden = true;
    var km = $('[data-k-melding]');
    if (geweest) melding = 'Eén gratis proefles per persoon. Verder trainen? Bekijk de prijzen of neem contact op.';
    km.hidden = !melding; km.textContent = melding || '';
    $('[data-mails]').innerHTML = mails(a, b).map(function (ml, i) {
      return '<li><details' + (i === 0 ? ' open' : '') + '><summary><span class="mail-moment">' + ml.moment + '</span><span class="mail-onderwerp">' + ml.onderwerp + '</span>' + ik('plus') + '</summary><div class="mail-tekst">' + ml.tekst + '</div></details></li>';
    }).join('');
    toon('klaar');
    knopBijwerken();
  }

  /* agenda: een echt .ics-bestand */
  $('[data-agenda]').addEventListener('click', function () {
    var b = staat.boeking; if (!b) return;
    var f = function (d) { return d.getFullYear() + twee(d.getMonth() + 1) + twee(d.getDate()) + 'T' + twee(d.getHours()) + twee(d.getMinutes()) + '00'; };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//' + C.club + '//Proefles//NL', 'BEGIN:VEVENT', 'UID:proefles-' + b.moment.iso + '-' + b.moment.van + '@' + C.sleutel, 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(opTijd(b.moment, 'van')), 'DTEND:' + f(opTijd(b.moment, 'tot')), 'SUMMARY:Gratis proefles ' + lesVan(b.les).naam.toLowerCase() + ' bij ' + C.club, 'LOCATION:' + C.adres.replace(/,/g, '\\,'), 'DESCRIPTION:Neem sportkleding\\, water en een handdoek mee. Kom tien minuten eerder. Vragen: ' + C.tel, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Proefles bij ' + C.club, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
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
    if (zelfde(m, staat.boeking.moment)) return;
    staat.boeking.moment = m; staat.boeking.verplaatst = (staat.boeking.verplaatst || 0) + 1; bewaar(staat);
    tekenKlaar('Verplaatst naar ' + datumTekst(m) + ' om ' + m.van + ' uur. Je krijgt een nieuwe bevestiging per mail.');
  });

  /* annuleren: daarna mag je opnieuw plannen */
  $('[data-annuleer]').addEventListener('click', function () {
    var k = this;
    if (k.dataset.zeker !== 'ja') { k.dataset.zeker = 'ja'; k.innerHTML = ik('sluit') + ' Zeker weten? Klik nog eens'; return; }
    k.dataset.zeker = ''; k.innerHTML = ik('sluit') + ' Annuleer';
    staat.boeking = null; bewaar(staat);
    concept.moment = null;
    vulAccount();
    toon(1);
    meld(f1, 'Je proefles is geannuleerd. Je kunt meteen een nieuw moment kiezen.');
    knopBijwerken();
  });

  function vulAccount() {
    var a = staat.account; if (!a) return;
    $('#p-naam').value = a.naam || ''; $('#p-mail').value = a.mail || ''; $('#p-tel').value = a.tel || '';
    ['voor', 'ervaring'].forEach(function (veld) {
      $$('input[name="' + veld + '"]', f1).forEach(function (r) { if (r.value === a[veld]) r.checked = true; });
    });
  }

  function knopBijwerken() {
    var heeft = !!(staat.account && staat.boeking);
    document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = heeft ? 'Mijn proefles' : 'Gratis proefles'; });
  }

  /* ---------- start ---------- */
  if (staat.account && staat.boeking) tekenKlaar('');
  else if (staat.account) vulAccount();
})();
