/* Proeflesplanner. Powered by Mettafel.
   De bezoeker kiest een les, daarna een echt moment uit het lesrooster, en vult zijn gegevens in.
   De aanvraag gaat naar /api/proefles (server.js). Draait de site zonder server, dan opent
   WhatsApp of het mailprogramma met de aanvraag al ingevuld: hij komt hoe dan ook aan.

   De instellingen staan in window.PLANNER (gezet door _bouw/bouw.mjs):
     lessen      { id: { naam, sessies: [[dag 0-6, 'start', 'eind', 'extra'], ...], overleg: 'tekst' } }
     dicht       ['jjjj-mm-dd', ...] dagen zonder les
     dagenVooruit hoeveel dagen vooruit er momenten getoond worden
     maxMomenten hoeveel momenten maximaal
     plek        adres voor het agendabestand
     terugval    { soort: 'whatsapp' | 'mail', naar: nummer of adres, aanhef: 'Hoi ...' } */
(function () {
  'use strict';
  var C = window.PLANNER;
  var form = document.querySelector('[data-planner]');
  if (!C || !form) return;

  var DAGEN = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var DAGEN_LANG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var MAANDEN_LANG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

  var momentenEl = form.querySelector('[data-pl-momenten]');
  var foutMoment = form.querySelector('[data-pl-fout-moment]');
  var samLes = form.querySelector('[data-pl-sam-les]');
  var samMoment = form.querySelector('[data-pl-sam-moment]');
  var klaar = document.querySelector('[data-pl-klaar]');

  var gekozen = null;   /* { datum: Date, start, eind, extra } */
  var lesId = null;

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function minuten(t) { var p = t.split('.'); return +p[0] * 60 + +p[1]; }
  function lang(m) { return DAGEN_LANG[m.datum.getDay()] + ' ' + m.datum.getDate() + ' ' + MAANDEN_LANG[m.datum.getMonth()] + ', ' + m.start + ' tot ' + m.eind + ' uur'; }

  /* de eerstvolgende momenten van een les, uit het vaste weekrooster */
  function momenten(les) {
    var uit = [];
    var nu = new Date();
    var nuMin = nu.getHours() * 60 + nu.getMinutes();
    for (var i = 0; i < C.dagenVooruit && uit.length < C.maxMomenten; i++) {
      var d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + i);
      if (C.dicht.indexOf(iso(d)) !== -1) continue;
      les.sessies.forEach(function (s) {
        if (s[0] !== d.getDay()) return;
        if (i === 0 && minuten(s[1]) <= nuMin + 30) return;   /* vandaag: minstens een half uur van tevoren */
        if (uit.length < C.maxMomenten) uit.push({ datum: d, start: s[1], eind: s[2], extra: s[3] || '', i: i });
      });
    }
    return uit;
  }

  function toonMomenten() {
    var les = C.lessen[lesId];
    gekozen = null;
    momentenEl.innerHTML = '';
    foutMoment.hidden = true;
    if (!les.sessies.length) {
      var p = document.createElement('p');
      p.className = 'pl-overleg';
      p.textContent = les.overleg || 'We spreken een moment met je af.';
      momentenEl.appendChild(p);
      vat();
      return;
    }
    var lijst = momenten(les);
    lijst.forEach(function (m) {
      var knop = document.createElement('button');
      knop.type = 'button';
      knop.className = 'pl-moment';
      knop.setAttribute('aria-pressed', 'false');
      var wanneer = m.i === 0 ? 'vandaag' : m.i === 1 ? 'morgen' : DAGEN_LANG[m.datum.getDay()];
      knop.setAttribute('aria-label', lang(m));
      knop.innerHTML = '<span class="pl-dag">' + wanneer + '</span><b>' + m.datum.getDate() + ' ' + MAANDEN[m.datum.getMonth()] + '</b><span class="pl-tijd">' + m.start + ' - ' + m.eind + '</span>' + (m.extra ? '<em>' + m.extra + '</em>' : '');
      knop.addEventListener('click', function () {
        momentenEl.querySelectorAll('.pl-moment').forEach(function (k) { k.setAttribute('aria-pressed', 'false'); });
        knop.setAttribute('aria-pressed', 'true');
        gekozen = m;
        foutMoment.hidden = true;
        vat();
      });
      momentenEl.appendChild(knop);
    });
    vat();
  }

  /* de samenvatting op de kaart */
  function vat() {
    var les = C.lessen[lesId];
    if (samLes) samLes.textContent = les.naam;
    if (samMoment) samMoment.textContent = gekozen ? lang(gekozen) : (les.sessies.length ? 'Kies hiernaast een moment' : 'In overleg');
    form.classList.toggle('pl-compleet', !!gekozen || !les.sessies.length);
  }

  form.querySelectorAll('input[name="les"]').forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) { lesId = r.dataset.les; toonMomenten(); } });
  });
  var vooraf = new URLSearchParams(location.search).get('les');
  var start = (vooraf && form.querySelector('input[name="les"][data-les="' + vooraf.replace(/[^a-z-]/g, '') + '"]')) || form.querySelector('input[name="les"]:checked') || form.querySelector('input[name="les"]');
  start.checked = true;
  lesId = start.dataset.les;
  toonMomenten();

  function ics(les, m) {
    var dag = iso(m.datum).replace(/-/g, '');
    var t = function (x) { return x.replace('.', '') + '00'; };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ServeMore.nl//Proefles//NL', 'BEGIN:VEVENT',
      'UID:proefles-' + dag + t(m.start) + '@' + location.hostname,
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART:' + dag + 'T' + t(m.start), 'DTEND:' + dag + 'T' + t(m.eind),
      'SUMMARY:Proefles ' + les.naam + ' bij ' + C.naam, 'LOCATION:' + C.plek.replace(/,/g, '\\,'),
      'DESCRIPTION:Neem sportkleding en een flesje water mee.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var les = C.lessen[lesId];
    var ok = true;
    var eerste = null;
    if (les.sessies.length && !gekozen) { foutMoment.hidden = false; ok = false; eerste = momentenEl.querySelector('.pl-moment'); }
    form.querySelectorAll('[required]').forEach(function (veld) {
      var fout = veld.parentElement.querySelector('.fout');
      var leeg = !veld.value.trim();
      if (fout) fout.hidden = !leeg;
      veld.setAttribute('aria-invalid', String(leeg));
      if (leeg) { ok = false; if (!eerste) eerste = veld; }
    });
    if (!ok) { if (eerste) eerste.focus(); return; }

    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    data.les = les.naam;
    if (gekozen) { data.datum = iso(gekozen.datum); data.tijd = gekozen.start; data.moment = lang(gekozen); }
    else data.moment = 'in overleg';

    var knop = form.querySelector('button[type="submit"]');
    knop.disabled = true;
    var moment = gekozen;
    var toonKlaar = function () {
      form.hidden = true;
      if (!klaar) return;
      var wat = klaar.querySelector('[data-pl-klaar-wat]');
      if (wat) wat.textContent = les.naam + (moment ? ', ' + lang(moment) : ', moment in overleg');
      var agenda = klaar.querySelector('[data-pl-agenda]');
      if (agenda) {
        if (moment) { agenda.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics(les, moment)); agenda.download = 'proefles.ics'; }
        else agenda.hidden = true;
      }
      klaar.hidden = false;
      klaar.setAttribute('tabindex', '-1');
      klaar.focus();
      klaar.scrollIntoView({ block: 'center' });
    };
    fetch('/api/proefles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(toonKlaar)
      .catch(function () {
        var tekst = C.terugval.aanhef + ' Ik wil graag een proefles ' + les.naam + ' (' + data.moment + '). Naam: ' + data.naam + ', telefoon: ' + data.telefoon + '.' +
          (data.meenemen && data.meenemen.indexOf('Ja') === 0 ? ' Ik neem mee: ' + data.meenemen.replace('Ja, ', '') + '.' : '') + (data.bericht ? ' ' + data.bericht : '');
        if (C.terugval.soort === 'whatsapp') window.open('https://wa.me/' + C.terugval.naar + '?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
        else location.href = 'mailto:' + C.terugval.naar + '?subject=' + encodeURIComponent('Proefles ' + les.naam) + '&body=' + encodeURIComponent(tekst);
        toonKlaar();
      });
  });
})();
