/* Healthclub Enjoy: site-eigen interactie. Alles fail-open: zonder JS staat de inhoud er gewoon. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bron = document.getElementById('clubdata');
  var club = bron ? JSON.parse(bron.textContent) : { open: {}, rooster: {}, lessen: [] };
  var lesInfo = {};
  club.lessen.forEach(function (l) { lesInfo[l.id] = l; });
  var DAG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

  function minuten(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function punt(t) { return t.replace(':', '.'); }
  function nuMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function euro(cent) {
    var e = cent / 100;
    return '€' + (e % 1 ? e.toFixed(2).replace('.', ',') : String(e));
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- live openstatus ---------- */
  function openStatus() {
    var nu = new Date(), d = nu.getDay(), m = nuMin();
    var vandaag = club.open[d];
    if (vandaag && m >= minuten(vandaag[0]) && m < minuten(vandaag[1])) {
      return { open: true, tekst: 'Nu open, tot ' + punt(vandaag[1]) + ' uur' };
    }
    if (vandaag && m < minuten(vandaag[0])) return { open: false, tekst: 'Vandaag open vanaf ' + punt(vandaag[0]) + ' uur' };
    for (var i = 1; i <= 7; i++) {
      var dd = (d + i) % 7;
      if (club.open[dd]) return { open: false, tekst: 'Gesloten, ' + (i === 1 ? 'morgen' : DAG[dd]) + ' open vanaf ' + punt(club.open[dd][0]) };
    }
    return { open: false, tekst: 'Bekijk de openingstijden' };
  }
  function zetOpen() {
    var s = openStatus();
    document.querySelectorAll('[data-open]').forEach(function (el) {
      var stip = el.querySelector('.stip');
      if (stip) { stip.classList.toggle('open', s.open); stip.classList.toggle('dicht', !s.open); }
      var t = el.querySelector('[data-open-tekst]');
      if (t) t.textContent = s.tekst;
    });
  }
  zetOpen();
  setInterval(zetOpen, 60000);
  var vandaagNr = new Date().getDay();
  document.querySelectorAll('[data-tijden] [data-dag="' + vandaagNr + '"]').forEach(function (el) { el.classList.add('vandaag'); });

  /* ---------- vandaag in de club ---------- */
  var tijdlijn = document.querySelector('[data-tijdlijn]');
  var kiezer = document.querySelector('[data-dagkiezer]');
  var statusKaart = document.querySelector('[data-les-status]');
  function volgendeDagMetLes(vanaf) {
    for (var i = 1; i <= 7; i++) { var dd = (vanaf + i) % 7; if ((club.rooster[dd] || []).length) return { dag: dd, les: club.rooster[dd][0], offset: i }; }
    return null;
  }
  function tekenDag(dag) {
    if (!tijdlijn) return;
    var lessen = club.rooster[dag] || [];
    var isVandaag = dag === vandaagNr, m = nuMin();
    if (!lessen.length) { tijdlijn.innerHTML = '<li class="geen-les">Geen groepslessen op ' + DAG[dag] + '. De club is wel open om zelf te trainen.</li>'; return; }
    tijdlijn.innerHTML = lessen.map(function (r) {
      var l = lesInfo[r[0]] || { naam: r[0], focus: '' };
      var van = minuten(r[1]), tot = minuten(r[2]);
      var klas = '', label = (tot - van) + ' min';
      if (isVandaag && m >= van && m < tot) { klas = ' nu'; label = 'Nu bezig'; }
      else if (isVandaag && m >= tot) { klas = ' voorbij'; label = 'Geweest'; }
      else if (isVandaag && van - m <= 120 && van > m) { klas = ' straks'; label = 'Over ' + (van - m) + ' min'; }
      return '<li class="les-rij' + klas + '"><time>' + punt(r[1]) + '-' + punt(r[2]) + '</time><span><strong>' + esc(l.naam) + '</strong><span class="focus">' + esc(l.focus) + '</span></span><span class="label">' + label + '</span></li>';
    }).join('');
  }
  function tekenStatus() {
    if (!statusKaart) return;
    var lessen = club.rooster[vandaagNr] || [], m = nuMin(), html = '', p = 0;
    var bezig = lessen.filter(function (r) { return m >= minuten(r[1]) && m < minuten(r[2]); })[0];
    var volgende = lessen.filter(function (r) { return minuten(r[1]) > m; })[0];
    if (bezig) {
      p = Math.round(100 * (m - minuten(bezig[1])) / (minuten(bezig[2]) - minuten(bezig[1])));
      html = '<small>Nu bezig</small><strong>' + esc(lesInfo[bezig[0]].naam) + ', tot ' + punt(bezig[2]) + '</strong><p>' + (volgende ? 'Daarna: ' + esc(lesInfo[volgende[0]].naam) + ' om ' + punt(volgende[1]) + '.' : 'Dit is de laatste les van vandaag.') + '</p>';
    } else if (volgende) {
      var over = minuten(volgende[1]) - m;
      html = '<small>Volgende les vandaag</small><strong>' + esc(lesInfo[volgende[0]].naam) + ' om ' + punt(volgende[1]) + '</strong><p>' + (over < 90 ? 'Over ' + over + ' minuten. Nog net tijd om je tas te pakken.' : esc(lesInfo[volgende[0]].focus) + ', 60 minuten met een docent.') + '</p>';
    } else {
      var v = volgendeDagMetLes(vandaagNr);
      if (v) html = '<small>' + (lessen.length ? 'De lessen van vandaag zitten erop' : 'Vandaag geen groepslessen') + '</small><strong>' + (v.offset === 1 ? 'Morgen' : DAG[v.dag].charAt(0).toUpperCase() + DAG[v.dag].slice(1)) + ': ' + esc(lesInfo[v.les[0]].naam) + ' om ' + punt(v.les[1]) + '</strong><p>Zelf trainen kan tijdens alle openingstijden.</p>';
    }
    if (html) { statusKaart.innerHTML = html; statusKaart.style.setProperty('--voortgang', p + '%'); }
  }
  if (kiezer) {
    kiezer.querySelectorAll('button').forEach(function (b) {
      var d = +b.dataset.dag;
      b.setAttribute('aria-pressed', String(d === vandaagNr));
      if (d === vandaagNr) { b.classList.add('vandaag-dag'); b.setAttribute('aria-label', b.textContent + ', vandaag'); }
      b.addEventListener('click', function () {
        kiezer.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        tekenDag(d);
      });
    });
    tekenDag(vandaagNr);
    tekenStatus();
    setInterval(function () { tekenStatus(); var gekozen = kiezer.querySelector('[aria-pressed="true"]'); if (gekozen) tekenDag(+gekozen.dataset.dag); }, 60000);
  }

  /* ---------- zones ---------- */
  var zoneSectie = document.querySelector('[data-zones]');
  if (zoneSectie) {
    var knoppen = [].slice.call(zoneSectie.querySelectorAll('[data-zone]'));
    var figuren = [].slice.call(zoneSectie.querySelectorAll('.zone-podium figure'));
    var huidig = 0, auto = null, zichtbaar = false;
    var kies = function (i, focus) {
      if (i === huidig) return;
      figuren.forEach(function (f) { f.classList.remove('weg'); });
      figuren[huidig].classList.remove('aan');
      figuren[huidig].classList.add('weg');
      figuren[i].classList.add('aan');
      knoppen.forEach(function (k, j) { k.setAttribute('aria-selected', String(j === i)); k.tabIndex = j === i ? 0 : -1; });
      figuren.forEach(function (f, j) { f.setAttribute('aria-hidden', String(j !== i)); });
      if (focus) knoppen[i].focus();
      var rij = knoppen[i].parentNode;
      if (rij.scrollWidth > rij.clientWidth) rij.scrollTo({ left: knoppen[i].offsetLeft - 20, behavior: kalm ? 'auto' : 'smooth' });
      huidig = i;
    };
    figuren.forEach(function (f, j) { if (j) f.setAttribute('aria-hidden', 'true'); });
    knoppen.forEach(function (k, i) {
      k.tabIndex = i === 0 ? 0 : -1;
      k.addEventListener('click', function () { stopAuto(); kies(i); });
      k.addEventListener('keydown', function (e) {
        var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!n) return;
        e.preventDefault(); stopAuto();
        kies((huidig + n + knoppen.length) % knoppen.length, true);
      });
    });
    function stopAuto() { if (auto) { clearInterval(auto); auto = null; } }
    if (!kalm && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (items) {
        zichtbaar = items[0].isIntersecting;
        if (zichtbaar && !auto && auto !== false) auto = setInterval(function () { if (zichtbaar) kies((huidig + 1) % knoppen.length); }, 4500);
      }, { threshold: .45 }).observe(zoneSectie);
      zoneSectie.addEventListener('pointerdown', function () { stopAuto(); auto = false; });
    }
  }

  /* ---------- pijlknoppen voor carrousels ---------- */
  document.querySelectorAll('[data-schuif]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.getElementById(b.dataset.schuif);
      if (!t || !t.firstElementChild) return;
      var stap = t.firstElementChild.getBoundingClientRect().width + 18;
      t.scrollBy({ left: stap * +b.dataset.richting, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- lessenpagina: filter en vandaag ---------- */
  document.querySelectorAll('[data-weekdag="' + vandaagNr + '"]').forEach(function (el) { el.classList.add('is-vandaag'); });
  var filter = document.querySelector('[data-filter]');
  if (filter) {
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var id = b.dataset.les;
      document.querySelectorAll('.week-les').forEach(function (w) {
        w.classList.toggle('gedimd', id !== 'alle' && w.dataset.les !== id);
        w.classList.toggle('licht', id !== 'alle' && w.dataset.les === id);
      });
    });
  }

  /* ---------- formulieren: hulpjes ---------- */
  function veldFout(input, tekst) {
    var veld = input.closest('.veld') || input.parentNode;
    veld.classList.toggle('fout', !!tekst);
    var m = veld.querySelector('.foutmelding');
    if (tekst) {
      if (!m) { m = document.createElement('p'); m.className = 'foutmelding'; veld.appendChild(m); }
      m.textContent = tekst;
      input.setAttribute('aria-invalid', 'true');
    } else {
      if (m) m.remove();
      input.removeAttribute('aria-invalid');
    }
  }
  function controleerVeld(input) {
    var v = (input.value || '').trim();
    if (input.type === 'checkbox') return input.checked ? '' : 'Vink dit aan om door te gaan.';
    if (input.required && !v) return 'Vul dit veld in.';
    if (v && input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Dit e-mailadres klopt nog niet.';
    if (v && input.type === 'tel' && v.replace(/\D/g, '').length < 10) return 'Vul een telefoonnummer van 10 cijfers in.';
    if (v && input.name === 'postcode' && !/^\d{4}\s?[a-zA-Z]{2}$/.test(v)) return 'Een postcode ziet eruit als 5245 NL.';
    return '';
  }
  function controleerSet(scope) {
    var eerste = null;
    scope.querySelectorAll('input[required], textarea[required], input[type="email"], input[type="tel"]').forEach(function (i) {
      var f = controleerVeld(i); veldFout(i, f);
      if (f && !eerste) eerste = i;
    });
    if (eerste) eerste.focus();
    return !eerste;
  }
  function verstuur(soort, gegevens) {
    return fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gegevens) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.fout || 'Mislukt'); return j; }); });
  }

  /* ---------- inschrijven ---------- */
  var form = document.querySelector('[data-inschrijf]');
  if (form) {
    var ABO = {
      jaar: ['Jaarabonnement', '€34,95 per maand'], halfjaar: ['Halfjaarabonnement', '€39,95 per maand'],
      kwartaal: ['Kwartaalabonnement', '€127,50 per kwartaal'], rittenkaart: ['10-rittenkaart', '€100 eenmalig'],
    };
    var stap = 1;
    var sets = form.querySelectorAll('[data-stap]');
    var labels = form.querySelectorAll('[data-stap-label]');
    var verder = form.querySelector('[data-verder]'), terug = form.querySelector('[data-terug]'), knopVerstuur = form.querySelector('[data-verstuur]');
    var start = form.querySelector('#start');
    var vandaagIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    start.min = vandaagIso; start.value = vandaagIso;
    var gevraagd = new URLSearchParams(location.search).get('abo');
    if (gevraagd && ABO[gevraagd]) { var r = form.querySelector('input[name="abonnement"][value="' + gevraagd + '"]'); if (r) r.checked = true; }
    var abo = function () { var c = form.querySelector('input[name="abonnement"]:checked'); return c ? c.value : 'jaar'; };
    var pasNaam = document.querySelector('[data-pas-naam]'), pasAbo = document.querySelector('[data-pas-abo]'), pasPrijs = document.querySelector('[data-pas-prijs]');
    var werkPas = function () {
      var n = (form.voornaam.value + ' ' + form.achternaam.value).trim();
      if (pasNaam) pasNaam.textContent = n || 'Jouw naam';
      if (pasAbo) pasAbo.textContent = ABO[abo()][0];
      if (pasPrijs) pasPrijs.textContent = ABO[abo()][1];
    };
    form.addEventListener('input', werkPas);
    form.addEventListener('change', werkPas);
    werkPas();
    form.addEventListener('focusout', function (e) { if (e.target.matches('input, textarea') && e.target.value) veldFout(e.target, controleerVeld(e.target)); });

    var toon = function (n) {
      stap = n;
      sets.forEach(function (s) { s.hidden = +s.dataset.stap !== n; });
      labels.forEach(function (l) { var i = +l.dataset.stapLabel; l.classList.toggle('actief', i === n); l.classList.toggle('klaar', i < n); });
      terug.hidden = n === 1; verder.hidden = n === 3; knopVerstuur.hidden = n !== 3;
      if (n === 3) {
        var rij = function (k, v) { return '<div><span class="dim">' + k + '</span><strong>' + esc(v) + '</strong></div>'; };
        form.querySelector('[data-controle]').innerHTML =
          rij('Pasje', ABO[abo()][0]) + rij('Prijs', ABO[abo()][1]) + rij('Start', new Date(start.value).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })) +
          rij('Naam', form.voornaam.value + ' ' + form.achternaam.value) + rij('E-mail', form.email.value) + rij('Telefoon', form.telefoon.value) +
          rij('Adres', form.adres.value + ', ' + form.postcode.value.toUpperCase() + ' ' + form.plaats.value);
      }
      var kop = form.querySelector('[data-stap="' + n + '"] h3');
      if (kop) { kop.tabIndex = -1; kop.focus({ preventScroll: true }); }
      form.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'start' });
    };
    verder.addEventListener('click', function () {
      if (!controleerSet(form.querySelector('[data-stap="' + stap + '"]'))) return;
      toon(stap + 1);
    });
    terug.addEventListener('click', function () { toon(stap - 1); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (stap !== 3) { verder.click(); return; }
      if (!controleerSet(form.querySelector('[data-stap="3"]'))) return;
      var fout = form.querySelector('[data-formfout]');
      fout.hidden = true;
      knopVerstuur.disabled = true; knopVerstuur.textContent = 'Even geduld...';
      var g = {
        abonnement: ABO[abo()][0], prijs: ABO[abo()][1], start: start.value,
        naam: form.voornaam.value.trim() + ' ' + form.achternaam.value.trim(), geboortedatum: form.geboortedatum.value,
        telefoon: form.telefoon.value.trim(), email: form.email.value.trim(),
        adres: form.adres.value.trim() + ', ' + form.postcode.value.trim().toUpperCase() + ' ' + form.plaats.value.trim(),
        opmerking: form.opmerking.value.trim(),
      };
      verstuur('inschrijving', g).then(function (j) {
        sets.forEach(function (s) { s.hidden = true; });
        form.querySelector('.form-acties').hidden = true;
        form.querySelector('.stappen').hidden = true;
        var k = form.querySelector('[data-klaar]');
        k.hidden = false;
        k.querySelector('[data-klaar-tekst]').textContent = 'Je inschrijving voor het ' + g.abonnement.toLowerCase() + ' is binnen (nummer ' + j.id + '). We nemen contact met je op via ' + g.telefoon + ' of ' + g.email + ' om alles af te ronden, en daarna zien we je in de club.';
      }).catch(function () {
        knopVerstuur.disabled = false; knopVerstuur.textContent = 'Schrijf me in';
        fout.hidden = false;
        fout.innerHTML = 'Het versturen lukte niet. Bel ons op <a class="tekstlink" href="tel:+31735211756">073-52 11 756</a> of <a class="tekstlink" href="mailto:info@healthclubenjoy.nl?subject=' + encodeURIComponent('Inschrijving ' + g.abonnement) + '&body=' + encodeURIComponent(Object.keys(g).map(function (k) { return k + ': ' + g[k]; }).join('\n')) + '">mail je inschrijving</a>.';
      });
    });
  }

  /* ---------- vraagformulier ---------- */
  var vraag = document.querySelector('[data-vraag]');
  if (vraag) {
    vraag.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleerSet(vraag)) return;
      var knop = vraag.querySelector('[type="submit"]'), fout = vraag.querySelector('[data-formfout]');
      knop.disabled = true;
      var g = { naam: vraag.naam.value.trim(), telefoon: vraag.telefoon.value.trim(), email: vraag.email.value.trim(), bericht: vraag.bericht.value.trim() };
      verstuur('vraag', g).then(function () {
        vraag.querySelectorAll('.velden, .form-acties, .dim').forEach(function (x) { x.hidden = true; });
        vraag.querySelector('[data-klaar]').hidden = false;
      }).catch(function () {
        knop.disabled = false; fout.hidden = false;
        fout.innerHTML = 'Versturen lukte niet. <a class="tekstlink" href="mailto:info@healthclubenjoy.nl?subject=Vraag&body=' + encodeURIComponent(g.bericht) + '">Mail je vraag</a> of bel 073-52 11 756.';
      });
    });
  }

  /* ---------- shop ---------- */
  var shopBron = document.getElementById('shopdata');
  if (shopBron) {
    var shop = JSON.parse(shopBron.textContent);
    var items = {};
    shop.producten.forEach(function (p) {
      if (p.varianten) p.varianten.forEach(function (v) { items[v.id] = { naam: v.naam, cent: v.cent }; });
      else items[p.id] = { naam: p.naam, cent: p.cent, eenheid: p.eenheid };
    });
    var opslag = { lees: function () { try { return JSON.parse(localStorage.getItem('enjoy-tas') || '[]'); } catch (e) { return []; } }, schrijf: function (t) { try { localStorage.setItem('enjoy-tas', JSON.stringify(t)); } catch (e) {} } };
    var tas = opslag.lees().filter(function (r) { return items[r.id]; });
    var zonBlok = 2, bonId = 'bon-50';
    var zonOut = document.querySelector('[data-zon-blok]'), zonPrijs = document.querySelector('[data-zon-prijs]'), zonMin = document.querySelector('[data-zon-min]');
    var werkZon = function () { zonOut.textContent = zonBlok + ' x 4'; zonPrijs.textContent = euro(zonBlok * 200); zonMin.textContent = (zonBlok * 4) + ' min'; };
    document.querySelectorAll('[data-zon]').forEach(function (b) { b.addEventListener('click', function () { zonBlok = Math.max(1, Math.min(30, zonBlok + +b.dataset.zon)); werkZon(); }); });
    werkZon();
    document.querySelectorAll('[data-bon]').forEach(function (b) {
      b.addEventListener('click', function () {
        bonId = b.dataset.bon;
        document.querySelectorAll('[data-bon]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        document.querySelector('[data-bon-bedrag]').textContent = euro(items[bonId].cent);
      });
    });
    var openKnop = document.querySelector('[data-mandje-open]'), lade = document.querySelector('[data-lade]'), waas = document.querySelector('[data-waas]');
    var regelsEl = document.querySelector('[data-mandregels]'), totaalEl = document.querySelector('[data-mandje-totaal]'), aantalEl = document.querySelector('[data-mandje-aantal]');
    var afrekenForm = document.querySelector('[data-afrekenen]'), naarAfrekenen = document.querySelector('[data-naar-afrekenen]'), bestel = document.querySelector('[data-bestel]');
    var shopFout = document.querySelector('[data-shop-fout]');
    var totaal = function () { return tas.reduce(function (t, r) { return t + items[r.id].cent * r.aantal; }, 0); };
    var tekenTas = function () {
      opslag.schrijf(tas);
      var n = tas.reduce(function (t, r) { return t + (r.id === 'zonnebank' ? 1 : r.aantal); }, 0);
      aantalEl.textContent = n;
      openKnop.hidden = n === 0 && !lade.classList.contains('open');
      totaalEl.textContent = euro(totaal());
      regelsEl.innerHTML = tas.length ? tas.map(function (r, i) {
        var it = items[r.id];
        var oms = r.id === 'zonnebank' ? (r.aantal * 4) + ' minuten zonnebank' : (r.aantal > 1 ? r.aantal + 'x ' : '') + it.naam;
        return '<div class="mandregel"><span><strong>' + esc(oms) + '</strong><small>' + (r.id === 'zonnebank' ? '€2 per 4 minuten' : euro(it.cent) + ' per stuk') + '</small></span><strong>' + euro(it.cent * r.aantal) + '</strong><button class="weg-knop" data-weg="' + i + '" aria-label="Verwijder ' + esc(oms) + '"><svg aria-hidden="true"><use href="assets/iconen.svg#i-x"/></svg></button></div>';
      }).join('') : '<p class="dim">Je tas is nog leeg.</p>';
      naarAfrekenen.disabled = !tas.length;
    };
    var open = function () { lade.classList.add('open'); waas.classList.add('open'); lade.setAttribute('aria-hidden', 'false'); openKnop.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; lade.querySelector('[data-mandje-sluit]').focus(); };
    var sluit = function () { lade.classList.remove('open'); waas.classList.remove('open'); lade.setAttribute('aria-hidden', 'true'); openKnop.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; tekenTas(); };
    document.querySelectorAll('[data-voeg-toe]').forEach(function (b) {
      b.addEventListener('click', function () {
        var soort = b.dataset.voegToe;
        var id = soort === 'cadeaubon' ? bonId : soort;
        var plus = soort === 'zonnebank' ? zonBlok : 1;
        var bestaand = tas.filter(function (r) { return r.id === id; })[0];
        if (bestaand) bestaand.aantal = Math.min(soort === 'zonnebank' ? 30 : 10, bestaand.aantal + plus); else tas.push({ id: id, aantal: plus });
        tekenTas();
        openKnop.classList.remove('pop'); void openKnop.offsetWidth; openKnop.classList.add('pop');
        var oud = b.innerHTML; b.innerHTML = '<svg aria-hidden="true"><use href="assets/iconen.svg#i-vink"/></svg> In je tas';
        setTimeout(function () { b.innerHTML = oud; }, 1400);
      });
    });
    regelsEl.addEventListener('click', function (e) { var w = e.target.closest('[data-weg]'); if (!w) return; tas.splice(+w.dataset.weg, 1); tekenTas(); if (!tas.length) { afrekenForm.hidden = true; bestel.hidden = true; naarAfrekenen.hidden = false; } });
    openKnop.addEventListener('click', open);
    waas.addEventListener('click', sluit);
    lade.querySelector('[data-mandje-sluit]').addEventListener('click', sluit);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lade.classList.contains('open')) sluit(); });
    var onlineOptie = document.querySelector('[data-online-optie]');
    fetch('/api/shopinfo').then(function (r) { return r.json(); }).then(function (j) { if (!j.online) onlineOptie.closest('label').hidden = true; }).catch(function () { onlineOptie.closest('label').hidden = true; });
    naarAfrekenen.addEventListener('click', function () { afrekenForm.hidden = false; naarAfrekenen.hidden = true; bestel.hidden = false; afrekenForm.querySelector('input').focus(); });
    bestel.addEventListener('click', function () {
      if (!controleerSet(afrekenForm)) return;
      shopFout.hidden = true; bestel.disabled = true; bestel.textContent = 'Even geduld...';
      var betalen = (afrekenForm.querySelector('input[name="betalen"]:checked') || {}).value || 'balie';
      var g = { naam: afrekenForm.naam.value.trim(), email: afrekenForm.email.value.trim(), telefoon: afrekenForm.telefoon.value.trim(), betalen: betalen, regels: tas };
      verstuur('bestelling', g).then(function (j) {
        if (j.betaalUrl) { tas = []; opslag.schrijf(tas); location.href = j.betaalUrl; return; }
        tas = []; tekenTas();
        afrekenForm.hidden = true; document.querySelector('[data-lade-voet]').hidden = true; regelsEl.hidden = true;
        var k = document.querySelector('[data-shop-klaar]'); k.hidden = false;
        k.querySelector('[data-shop-klaar-tekst]').textContent = 'Bestelling ' + j.id + ' (' + euro(j.totaalCent) + ') is binnen. We zetten hem klaar aan de receptie, daar betaal je bij het ophalen. Noem je bestelnummer of je naam.';
      }).catch(function (err) {
        bestel.disabled = false; bestel.textContent = 'Bestelling plaatsen';
        shopFout.hidden = false;
        shopFout.innerHTML = 'Bestellen lukte niet (' + esc(err.message) + '). Bel 073-52 11 756, dan zetten we het voor je klaar.';
      });
    });
    var terugVan = new URLSearchParams(location.search).get('bestelling');
    if (terugVan) {
      tas = []; opslag.schrijf(tas);
      fetch('/api/betaalstatus?id=' + encodeURIComponent(terugVan)).then(function (r) { return r.json(); }).then(function (j) {
        regelsEl.hidden = true; document.querySelector('[data-lade-voet]').hidden = true;
        var k = document.querySelector('[data-shop-klaar]'); k.hidden = false;
        k.querySelector('h3').textContent = j.betaald ? 'Betaald, dank je wel!' : 'We wachten nog op je betaling';
        k.querySelector('[data-shop-klaar-tekst]').textContent = j.betaald ? 'Bestelling ' + terugVan + ' is betaald en staat klaar aan de receptie.' : 'Bestelling ' + terugVan + ' is opgeslagen. Lukte de betaling niet? Dan reken je af aan de receptie.';
        open();
      }).catch(function () {});
    }
    tekenTas();
  }
})();
