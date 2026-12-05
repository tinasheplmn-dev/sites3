/* GCHA: reserveerwidget, zonneboog, baankaart, reviews, openstatus. Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var euro = function (n) { return '€ ' + n.toFixed(2).replace('.', ','); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var DAG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

  /* ---------- Tijd in Hoogland ---------- */
  var tzFmt = null;
  try { tzFmt = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' }); } catch (e) {}
  function ams(d) { // minuten sinds middernacht + weekdag + maand, in Amsterdamse tijd
    if (!tzFmt) return { min: d.getHours() * 60 + d.getMinutes(), wd: d.getDay(), m: d.getMonth() };
    var p = {}; tzFmt.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    var wdMap = { zo: 0, ma: 1, di: 2, wo: 3, do: 4, vr: 5, za: 6 };
    return { min: (+p.hour % 24) * 60 + +p.minute, wd: wdMap[(p.weekday || '').slice(0, 2)] != null ? wdMap[(p.weekday || '').slice(0, 2)] : d.getDay(), m: +p.month - 1 };
  }
  var tijd = function (min) { min = Math.round(min); return pad(Math.floor(min / 60)) + '.' + pad(min % 60); };

  /* Zonsondergang en -opkomst voor Hoogland (52,18 N, 5,37 O) */
  function zon(datum) {
    var rad = Math.PI / 180, dagMs = 864e5, J1970 = 2440588, J2000 = 2451545, J0 = 0.0009, lat = 52.18 * rad, lw = -5.37 * rad;
    var d = new Date(datum); d.setHours(12, 0, 0, 0);
    var dd = d.valueOf() / dagMs - 0.5 + J1970 - J2000;
    var n = Math.round(dd - J0 - lw / (2 * Math.PI)), ds = J0 + lw / (2 * Math.PI) + n;
    var M = rad * (357.5291 + 0.98560028 * ds);
    var C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
    var L = M + C + rad * 102.9372 + Math.PI;
    var dec = Math.asin(Math.sin(L) * Math.sin(rad * 23.4397));
    var Jt = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec)));
    var Jset = J2000 + J0 + (w + lw) / (2 * Math.PI) + n + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var Jrise = Jt - (Jset - Jt);
    var naar = function (j) { return new Date((j + 0.5 - J1970) * dagMs); };
    return { op: ams(naar(Jrise)).min, onder: ams(naar(Jset)).min };
  }

  /* ---------- Regels van de club ---------- */
  var OPEN = [540, 540, 540, 480, 420, 420, 420, 420, 480, 510, 540, 540];     // baan open, per maand
  var TW_WEEK = [null, null, 1020, 1080, 1140, 1200, 1200, 1140, 1080, null, null, null]; // twilight ma tot vr
  var TW_WEEKEND = 900;                                                        // twilight za en zo
  var EB = [false, false, false, true, true, true, true, true, true, false, false, false];
  var PRIJS = { 9: { std: [30.5, 32], tw: [23, 24.5], eb: [23, 24.5] }, 18: { std: [48.5, 52] } };
  function dagInfo(d, wd, m) {
    var z = zon(d), weekend = wd === 0 || wd === 6;
    var dicht = weekend ? Math.min(1080, z.onder) : z.onder;
    var tw = weekend ? TW_WEEKEND : TW_WEEK[m];
    if (tw != null && tw >= dicht - 30) tw = null;
    return { open: OPEN[m], dicht: dicht, zon: z, weekend: weekend, tw: tw, eb: EB[m] ? 540 : null };
  }
  function laatsteZondag(j, maand) { var d = new Date(j, maand + 1, 0); d.setDate(d.getDate() - d.getDay()); return d; }
  function winterperiode(d) { var j = d.getFullYear(); return d >= laatsteZondag(j, 9) || d < laatsteZondag(j, 2); }

  /* ---------- Reserveerwidget ---------- */
  $$('[data-widget]').forEach(function (form) {
    var datum = $('[data-datum]', form), vandaag = new Date(); vandaag.setHours(12, 0, 0, 0);
    datum.min = iso(vandaag);
    var nu = ams(new Date()), info0 = dagInfo(vandaag, vandaag.getDay(), vandaag.getMonth());
    var start = nu.min > info0.dicht - 120 ? new Date(vandaag.getTime() + 864e5) : vandaag;
    datum.value = iso(start);
    var ebIn = $('[data-dagdeel="eb"]', form), twIn = $('[data-dagdeel="tw"]', form);
    function waarde(naam) { var el = form.querySelector('input[name="' + naam + '"]:checked'); return el ? el.value : ''; }
    function reken() {
      var d = datum.value ? new Date(datum.value + 'T12:00:00') : null;
      if (!d || isNaN(d)) return;
      var wd = d.getDay(), m = d.getMonth(), info = dagInfo(d, wd, m), holes = waarde('holes'), sp = +waarde('spelers') || 2;
      var ebKan = holes === '9' && info.eb != null && info.open < 540, twKan = holes === '9' && info.tw != null;
      ebIn.disabled = !ebKan; twIn.disabled = !twKan;
      $('[data-dd-tijd="eb"]', form).textContent = info.eb != null ? 'vóór 09.00' : 'apr tot sep';
      $('[data-dd-tijd="tw"]', form).textContent = info.tw != null ? 'vanaf ' + tijd(info.tw) : (info.weekend ? 'vanaf 15.00' : 'alleen za en zo');
      if ((waarde('dagdeel') === 'eb' && !ebKan) || (waarde('dagdeel') === 'tw' && !twKan)) form.querySelector('input[name="dagdeel"][value="std"]').checked = true;
      var deel = waarde('dagdeel') || 'std', idx = info.weekend ? 1 : 0;
      var pp = holes === '18' ? PRIJS[18].std[idx] : PRIJS[9][deel][idx];
      $('[data-uitleg]', form).textContent = 'Greenfee ' + holes + ' holes, ' + sp + (sp === 1 ? ' speler' : ' spelers');
      $('[data-prijs]', form).textContent = euro(pp * sp);
      $('[data-regel-zon]', form).textContent = DAG[wd] + ' ' + d.getDate() + ' ' + MAAND[m] + ': open van ' + tijd(info.open) + ' tot ' + tijd(info.dicht) + (info.weekend && info.dicht === 1080 ? ' uur.' : ' uur, dan gaat de zon onder.') + ' ' + euro(pp) + ' per persoon.';
      var tekst = 'Handicap 54 en je NGF-pas zijn nodig.';
      if (holes === '18' && winterperiode(d)) tekst = 'In de winterperiode speel je alleen 9 holes. Een tweede ronde regel je op de dag zelf bij het secretariaat.';
      else if (holes === '18') tekst = 'Twilight en earlybird gelden alleen voor 9 holes. Handicap 54 en je NGF-pas zijn nodig.';
      $('[data-regel-info]', form).textContent = tekst;
    }
    form.addEventListener('change', reken); datum.addEventListener('input', reken);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var url = form.getAttribute('action') + '#?date=' + datum.value + '&course_id=21502&nb_holes=' + waarde('holes') + '&nb_players=' + waarde('spelers');
      window.open(url, '_blank', 'noopener');
    });
    reken();
  });

  /* ---------- Zonneboog ---------- */
  var boog = $('[data-zonneboog]');
  if (boog) {
    var svg = $('svg', boog), nuD = new Date(), t = ams(nuD), info = dagInfo(nuD, t.wd, t.m);
    var CX = 320, CY = 250, RX = 260, RY = 210;
    var punt = function (f) { var a = Math.PI * (1 - Math.max(0, Math.min(1, f))); return [CX + RX * Math.cos(a), CY - RY * Math.sin(a)]; };
    var f = function (min) { return (min - info.open) / (info.dicht - info.open); };
    var stuk = function (a, b) { var p = punt(a), q = punt(b); return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' A' + RX + ' ' + RY + ' 0 0 1 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); };
    if (info.eb != null && info.open < 540) $('[data-zone="eb"]', svg).setAttribute('d', stuk(0, f(540)));
    if (info.tw != null) $('[data-zone="tw"]', svg).setAttribute('d', stuk(f(info.tw), 1));
    $('[data-t-open]', svg).textContent = tijd(info.open);
    $('[data-t-dicht]', svg).textContent = tijd(info.dicht) + (info.weekend && info.dicht === 1080 ? '' : ' zon onder');
    var fn = f(t.min), zonEl = $('[data-zon]', svg), gloed = $('[data-zon-gloed]', svg);
    var p = punt(fn);
    zonEl.setAttribute('cx', p[0]); zonEl.setAttribute('cy', p[1]); gloed.setAttribute('cx', p[0]); gloed.setAttribute('cy', p[1]);
    zonEl.setAttribute('opacity', fn >= 0 && fn <= 1 ? 1 : .35); gloed.setAttribute('opacity', fn >= 0 && fn <= 1 ? 1 : 0);
    if (fn > 0) $('[data-gedaan]', svg).setAttribute('d', stuk(0, Math.min(1, fn)));
    $('[data-t-nu]', svg).textContent = 'Nu ' + tijd(t.min);
    if (!kalm) {
      var gedaan = $('[data-gedaan]', svg), len = gedaan.getTotalLength ? gedaan.getTotalLength() : 0;
      if (len) { gedaan.style.strokeDasharray = len; gedaan.style.strokeDashoffset = len; gedaan.style.transition = 'stroke-dashoffset 1.8s cubic-bezier(.22,1,.36,1)'; }
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { gedaan.style.strokeDashoffset = 0; o.disconnect(); } }, { threshold: .4 }).observe(svg);
      else gedaan.style.strokeDashoffset = 0;
      setTimeout(function () { gedaan.style.strokeDashoffset = 0; }, 3000);
    }
    var status, uitleg, tarief, tUitleg, idx = info.weekend ? 1 : 0;
    if (t.min < info.open) { status = 'Opent vandaag om ' + tijd(info.open); }
    else if (t.min < info.dicht) { status = 'Nu open tot ' + tijd(info.dicht); }
    else { status = 'Gesloten, morgen open vanaf ' + tijd(OPEN[(t.wd === 6 ? t.m : t.m)]); }
    uitleg = info.weekend ? 'In het weekend speel je tot 18.00 uur, of tot zonsondergang als die eerder valt.' : 'Doordeweeks speel je tot de zon ondergaat. Vandaag is dat om ' + tijd(info.zon.onder) + '.';
    if (info.eb != null && t.min >= info.open && t.min < 540) { tarief = 'Nu earlybird: 9 holes ' + euro(PRIJS[9].eb[idx]); tUitleg = 'Tot 09.00 uur speel je voordeliger.'; }
    else if (info.tw != null && t.min >= info.tw && t.min < info.dicht) { tarief = 'Nu twilight: 9 holes ' + euro(PRIJS[9].tw[idx]); tUitleg = 'Twilight loopt door tot de baan sluit.'; }
    else {
      tarief = '9 holes ' + euro(PRIJS[9].std[idx]) + ' vandaag';
      tUitleg = info.tw != null ? 'Vanaf ' + tijd(info.tw) + ' uur twilight: ' + euro(PRIJS[9].tw[idx]) + '.' : 'Twilight voor € 24,50 op zaterdag en zondag vanaf 15.00 uur.';
    }
    $('[data-f-status]', boog).textContent = status; $('[data-f-status-uitleg]', boog).textContent = uitleg;
    $('[data-f-tarief]', boog).textContent = tarief; $('[data-f-tarief-uitleg]', boog).textContent = tUitleg;
  }

  /* ---------- Baankaart ---------- */
  $$('[data-baankaart]').forEach(function (kaart) {
    var data; try { data = JSON.parse($('[data-k-data]', kaart).textContent); } catch (e) { return; }
    var pins = $$('[data-pin]', kaart), huidig = 1, TEES = ['geel', 'blauw', 'rood', 'oranje'];
    function toon(n) {
      var h = data[n - 1]; if (!h) return; huidig = n;
      pins.forEach(function (p) { p.setAttribute('aria-pressed', String(+p.dataset.pin === n)); });
      $('[data-k-nr]', kaart).textContent = n;
      $('[data-k-par]', kaart).textContent = 'Par ' + h[1];
      $('[data-k-tees]', kaart).innerHTML = TEES.map(function (t, i) { return '<span class="tee tee-' + t + '"><i></i>' + t + '<b>' + h[4 + i] + ' m</b></span>'; }).join('');
      $('[data-k-si]', kaart).textContent = 'Stroke index ' + h[2] + ' op de eerste negen, ' + h[3] + ' op de tweede. Bij 18 holes is dit hole ' + (n + 9) + '.';
    }
    pins.forEach(function (p) { p.addEventListener('click', function () { toon(+p.dataset.pin); }); });
    $$('[data-k-stap]', kaart).forEach(function (k) { k.addEventListener('click', function () { var n = huidig + (+k.dataset.kStap); toon(n < 1 ? 9 : n > 9 ? 1 : n); }); });
  });

  /* ---------- Dia-stippen in de hero ---------- */
  var stippen = $$('[data-dia-stippen] button'), dias = $$('[data-hero-dia]');
  if (stippen.length && dias.length) {
    var zet = function () { dias.forEach(function (d, i) { if (stippen[i]) stippen[i].setAttribute('aria-current', String(d.classList.contains('aan'))); }); };
    if ('MutationObserver' in window) dias.forEach(function (d) { new MutationObserver(zet).observe(d, { attributes: true, attributeFilter: ['class'] }); });
    stippen.forEach(function (s, i) { s.addEventListener('click', function () { dias.forEach(function (d, j) { d.classList.toggle('aan', j === i); }); zet(); }); });
  }

  /* ---------- Reviews: filter, meer tonen, carrousel ---------- */
  $$('[data-reviews]').forEach(function (lijst) {
    var sectie = lijst.closest('section'), alle = $$('.review', lijst), max = +lijst.dataset.aantal || 9, filter = 'alles', open = false;
    var meer = $('[data-meer]', sectie), mobiel = window.matchMedia('(max-width: 860px)');
    function toon() {
      var n = 0;
      alle.forEach(function (r) { var past = filter === 'alles' || r.dataset.tag === filter; if (past) n++; r.hidden = !past || (!open && !mobiel.matches && n > max) || (mobiel.matches && n > 14); });
      var passend = alle.filter(function (r) { return filter === 'alles' || r.dataset.tag === filter; }).length;
      if (meer) meer.hidden = open || mobiel.matches || passend <= max;
      lijst.scrollLeft = 0;
    }
    $$('[data-filter]', sectie).forEach(function (k) { k.addEventListener('click', function () { filter = k.dataset.filter; open = false; $$('[data-filter]', sectie).forEach(function (x) { x.setAttribute('aria-pressed', String(x === k)); }); toon(); }); });
    if (meer) meer.addEventListener('click', function () { open = true; toon(); });
    $$('[data-schuif]', sectie).forEach(function (k) { k.addEventListener('click', function () { lijst.scrollBy({ left: (+k.dataset.schuif) * lijst.clientWidth * .85, behavior: kalm ? 'auto' : 'smooth' }); }); });
    if (mobiel.addEventListener) mobiel.addEventListener('change', toon);
    toon();
  });

  /* ---------- Openstatus brasserie ---------- */
  $$('[data-open="horeca"]').forEach(function (el) {
    var t = ams(new Date()), dicht = (t.wd === 0 || t.wd === 6) ? 1290 : 1380, tekst;
    if (t.min >= 510 && t.min < dicht) tekst = 'Brasserie nu open tot ' + tijd(dicht);
    else if (t.min < 510) tekst = 'Brasserie opent vandaag om 08.30';
    else tekst = 'Brasserie opent morgen om 08.30';
    el.querySelector('span').textContent = tekst;
    el.classList.toggle('dicht', tekst.indexOf('nu open') === -1);
  });

  /* ---------- Huidige maand in de twilighttabel ---------- */
  var twRijen = $$('#twilight tbody tr');
  if (twRijen.length === 12) { var mm = ams(new Date()).m; twRijen.forEach(function (r, i) { r.classList.toggle('nu', i === mm); }); }

  var sluit = $('[data-menusluit]'), knop = $('[data-menuknop]');
  if (sluit && knop) sluit.addEventListener('click', function () { knop.click(); });
})();
