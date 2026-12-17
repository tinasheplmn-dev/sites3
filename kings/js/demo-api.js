/* Demomodus voor statische hosting (bijv. GitHub Pages).
   Draait de site zonder server.js, dan beantwoordt dit script de api-aanroepen zelf,
   met dezelfde regels en antwoorden als server.js, zodat boeken, de cadeaubon, de formulieren en de assistent
   toch te proberen zijn. Gegevens blijven dan alleen in deze browser (localStorage) en
   worden nergens heen gestuurd. Met server.js erbij gaat alles gewoon naar de echte backend.
   Behandelingen, prijzen en tijden: gelijk houden met boek-config.js. */
(function () {
  'use strict';
  if (typeof window.fetch !== 'function') return;
  var echt = window.fetch.bind(window);
  var OPSLAG = 'kings-demo-';

  /* ---------- gegevens van de zaak, uit boek-config.js ---------- */
  var CFG = {
    zaak: { naam: 'Kings Barbers', adres: 'Kruisstraat 22, 5211 DV \'s-Hertogenbosch', telefoon: '+31737851089', telefoonTekst: '073 785 1089', domein: 'kingsbarbers.nl' },
    tijden: { 2: [9, 19], 3: [9, 19], 4: [9, 20], 5: [9, 19], 6: [9, 17] },
    dicht: [],
    stap: 15,
    minVooraf: 30,
    vooruit: 42,
    wachtlijst: true,
    email: true,
    woorden: { wie: 'barber', afspraak: 'afspraak' },
    boekPagina: 'boeken.html',
    prijsPagina: 'behandelingen.html',
    herhaal: true,
    reeksAantal: 6,
    productVraag: true,
    producten: [],
    reviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJ4QPljrzlxkcRWLYMJh3MrBA',
    behandelingen: [
      { id: 'knippen', groep: 'Knippen en scheren', naam: 'Heer knippen', oms: 'Advies, knippen en finishen', prijs: 49, duur: 30 },
      { id: 'fade', groep: 'Knippen en scheren', naam: 'Fade met scheermes', oms: 'Zijkanten en achterkant strak met het mes', prijs: 57, duur: 45, zoek: 'razorfade' },
      { id: 'tondeuse', groep: 'Knippen en scheren', naam: 'Tondeusecoupe', oms: 'De kortste cut, helemaal met de tondeuse', prijs: 27, duur: 15 },
      { id: 'beardtrim', groep: 'Knippen en scheren', naam: 'Beard trim & Contour shave', oms: 'Baard in model, contouren strak geschoren', prijs: 46, duur: 30, zoek: 'baard baardtrim' },
      { id: 'scheren', groep: 'Knippen en scheren', naam: 'Klassiek scheren met warme handdoek', oms: 'Je gezicht gladgeschoren met het mes', prijs: 48, duur: 30, zoek: 'shave gezicht' },
      { id: 'hoofd', groep: 'Knippen en scheren', naam: 'Hoofd gladscheren met warme handdoek', oms: 'Je hoofd helemaal glad', prijs: 45, duur: 30 },
      { id: 'knippen-beard', groep: 'Combinaties', naam: 'Knippen + Beard trim & Contour shave', oms: 'Haar en baard in \u00e9\u00e9n afspraak', prijs: 78, duur: 60 },
      { id: 'tondeuse-beard', groep: 'Combinaties', naam: 'Tondeusecoupe + Beard trim & Contour shave', oms: 'Tondeuse en baard in \u00e9\u00e9n afspraak', prijs: 60, duur: 45 },
      { id: 'knippen-trim', groep: 'Combinaties', naam: 'Knippen + Beard trim', oms: 'Zonder contour shave', prijs: 60, duur: 45 },
      { id: 'kingsdeal', groep: 'Combinaties', naam: 'Kingsdeal (All-Inn)', oms: 'De volledige behandeling', prijs: 83, duur: 60 }
    ],
    mensen: [
      { id: 'pascal', naam: 'Pascal', rol: 'Barber en eigenaar', foto: 'assets/img/pascal.webp', dagen: [2, 3, 4, 5, 6] },
      { id: 'loran', naam: 'Loran', rol: 'Barber en eigenaar', foto: 'assets/img/loran.webp', dagen: [2, 3, 4, 5, 6] },
      { id: 'jonathan', naam: 'Jonathan', rol: 'Barber', foto: 'assets/img/jonathan.webp', dagen: [2, 3, 4, 5, 6] },
      { id: 'wiebe', naam: 'Wiebe', rol: 'Barber', foto: 'assets/img/wiebe.webp', dagen: [2, 3, 4, 5, 6] },
      { id: 'lloyd', naam: 'Lloyd', rol: 'Barber', foto: 'assets/img/lloyd.webp', dagen: [2, 3, 4, 5, 6] }
    ]
  };
  var SOORTEN = {
    boeking: { prefix: 'K', verplicht: ['naam', 'telefoon', 'behandeling', 'datum', 'tijd'] },
    wachtlijst: { prefix: 'W', verplicht: ['naam', 'telefoon', 'datum'] },
    cadeaubon: { prefix: 'C', verplicht: ['naam', 'telefoon', 'bon'] },
    sollicitatie: { prefix: 'S', verplicht: ['naam', 'telefoon'] },
    aanvraag: { prefix: 'V', verplicht: ['naam', 'telefoon'] }
  };

  /* ---------- opslag en hulpjes ---------- */
  var geheugen = {};   /* alleen als localStorage niet mag, bijvoorbeeld in een privevenster */
  function lees(soort) {
    if (geheugen[soort]) return JSON.parse(geheugen[soort]);
    try { return JSON.parse(localStorage.getItem(OPSLAG + soort)) || []; } catch (e) { return []; }
  }
  function schrijf(soort, lijst) {
    var tekst = JSON.stringify(lijst);
    try { localStorage.setItem(OPSLAG + soort, tekst); } catch (e) { geheugen[soort] = tekst; }
  }
  function antwoord(status, data) {
    data.demo = true;
    return new Response(JSON.stringify(data), { status: status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  }
  function fout(status, tekst) { return antwoord(status, { ok: false, fout: tekst }); }
  function twee(n) { return String(n).padStart(2, '0'); }
  function minuten(t) { var p = String(t).split(':'); return Number(p[0]) * 60 + Number(p[1]); }
  function ontsmet(s) { return String(s || '').replace(/[<>]/g, '').trim().slice(0, 2000); }
  function cijfers(s) { return String(s || '').replace(/\D/g, '').slice(-8); }
  function nieuweCode() { var s = ''; while (s.length < 12) s += Math.random().toString(36).slice(2); return s.slice(0, 12); }
  function nieuwNummer(soort, lijst) {
    var jaar = new Date().getFullYear();
    var n = lijst.filter(function (x) { return x.id && x.id.indexOf('-' + jaar + '-') !== -1; }).length + 1;
    return SOORTEN[soort].prefix + '-' + jaar + '-' + String(n).padStart(4, '0');
  }

  /* ---------- boekingsmotor, zelfde regels als boekingen.js; alle tijden in Europe/Amsterdam ---------- */
  function naarTijd(m) { return twee(Math.floor(m / 60)) + ':' + twee(m % 60); }
  function dagVanWeek(datum) { return new Date(datum + 'T12:00:00Z').getUTCDay(); }
  function plusDagen(datum, n) { var d = new Date(datum + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function nu() {
    var d = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { d[p.type] = p.value; });
    return { datum: d.year + '-' + d.month + '-' + d.day, min: Number(d.hour) * 60 + Number(d.minute) };
  }
  function behandeling(id) { return CFG.behandelingen.find(function (b) { return b.id === id; }); }
  function sluitingen() { return (CFG.dicht || []).map(function (d) { return typeof d === 'string' ? { datum: d, reden: '' } : d; }); }
  function uren(datum) { return sluitingen().some(function (d) { return d.datum === datum; }) ? null : CFG.tijden[dagVanWeek(datum)] || null; }
  function opDag(lijst, datum) { return lijst.filter(function (x) { return x.datum === datum && x.status !== 'geannuleerd'; }); }

  function vrijOpDag(lijst, datum, b, wie, moment) {
    var u = uren(datum), uit = [];
    if (!u) return uit;
    var dag = opDag(lijst, datum), dow = dagVanWeek(datum);
    var mensen = CFG.mensen.filter(function (m) { return (!wie || wie === 'geen' || m.id === wie) && (!m.dagen || m.dagen.indexOf(dow) !== -1); });
    for (var s = u[0] * 60; s + b.duur <= u[1] * 60; s += CFG.stap) {
      if (datum === moment.datum && s < moment.min + CFG.minVooraf) continue;
      var vrij = vrijeMensen(mensen, dag, s, s + b.duur);
      if (vrij.length) uit.push({ tijd: naarTijd(s), wie: vrij });
    }
    return uit;
  }
  function vrijeMensen(mensen, dag, van, tot) {
    return mensen.filter(function (m) {
      return !dag.some(function (x) { return x.wie === m.id && minuten(x.tijd) < tot && minuten(x.eind) > van; });
    }).map(function (m) { return m.id; });
  }
  function overzicht(behId, wie, aantal) {
    var b = behandeling(behId);
    if (!b) return null;
    var lijst = lees('boeking'), moment = nu(), dagen = [], eerste = null;
    var max = Math.min(Number(aantal) || CFG.vooruit, CFG.vooruit);
    for (var i = 0; i <= max; i++) {
      var datum = plusDagen(moment.datum, i);
      if (!uren(datum)) continue;
      var slots = vrijOpDag(lijst, datum, b, wie, moment).map(function (s) { return s.tijd; });
      if (!eerste && slots.length) eerste = { datum: datum, tijd: slots[0] };
      dagen.push({ datum: datum, slots: slots });
    }
    return { ok: true, vandaag: moment.datum, dagen: dagen, eerste: eerste };
  }
  function instellingen() {
    var moment = nu(), tot = plusDagen(moment.datum, 30);
    return { ok: true, zaak: CFG.zaak, stap: CFG.stap, vooruit: CFG.vooruit, standaard: CFG.standaard || '', wachtlijst: !!CFG.wachtlijst, email: !!CFG.email,
      woorden: CFG.woorden || {}, herhaal: !!CFG.herhaal, reeksAantal: CFG.reeksAantal || 6,
      productVraag: !!CFG.productVraag, producten: CFG.producten || [], reviewUrl: CFG.reviewUrl || '',
      berichten: false, bonBetalen: false, drukte: !!CFG.drukte,
      dicht: sluitingen().filter(function (d) { return d.datum >= moment.datum && d.datum <= tot; }).sort(function (a, c) { return a.datum.localeCompare(c.datum); }),
      behandelingen: CFG.behandelingen.map(function (b) { return { id: b.id, naam: b.naam, oms: b.oms, prijs: b.prijs, duur: b.duur, groep: b.groep }; }),
      mensen: CFG.mensen.map(function (m) { return { id: m.id, naam: m.naam, rol: m.rol, foto: m.foto }; }) };
  }

  /* ---------- boeken, wachtlijst en formulieren ---------- */
  function nieuw(soort, velden) {
    var item = { id: null, soort: soort, status: 'nieuw', ontvangen: new Date().toISOString() };
    Object.keys(velden).forEach(function (k) { item[k] = typeof velden[k] === 'string' ? ontsmet(velden[k]) : velden[k]; });
    var mist = SOORTEN[soort].verplicht.filter(function (v) { return !item[v] || (Array.isArray(item[v]) && !item[v].length); });
    if (mist.length) return antwoord(400, { ok: false, fout: 'Ontbrekend: ' + mist.join(', '), mist: mist });
    var lijst = lees(soort), klaar = {};
    if (soort === 'boeking') {
      var mis = zetBoeking(item, lijst);
      if (mis) return mis;
    }
    item.id = nieuwNummer(soort, lijst);
    lijst.unshift(item);
    if (soort === 'boeking') {
      zetReeks(item, lijst);
      klaar = { wie: item.wieNaam, datum: item.datum, tijd: item.tijd, eind: item.eind, behandeling: item.behandeling, prijs: item.prijs, code: item.code, reeks: item.reeksDatums || [], overgeslagen: item.reeksOvergeslagen || [] };
    }
    schrijf(soort, lijst);
    klaar.ok = true; klaar.id = item.id; klaar.status = item.status;
    return antwoord(201, klaar);
  }
  /* controle vlak voor het opslaan; vult het item aan of geeft het foutantwoord terug */
  function zetBoeking(item, lijst) {
    var b = behandeling(item.behandeling), moment = nu();
    if (!b) return fout(400, 'Kies eerst een behandeling.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.datum) || !/^\d{2}:\d{2}$/.test(item.tijd)) return fout(400, 'Kies een dag en een tijd.');
    if (cijfers(item.telefoon).length < 8) return fout(400, 'Vul een geldig telefoonnummer in.');
    if (item.datum < moment.datum || item.datum > plusDagen(moment.datum, CFG.vooruit)) return fout(400, 'Deze dag is niet te boeken.');
    var wens = item.wie || 'geen';
    var slot = vrijOpDag(lijst, item.datum, b, wens, moment).find(function (s) { return s.tijd === item.tijd; });
    if (!slot) return antwoord(409, { ok: false, fout: 'Deze tijd is net bezet. Kies een andere tijd.', bezet: true });
    /* geen voorkeur: de rustigste van die dag */
    var dag = opDag(lijst, item.datum);
    function druk(id) { return dag.filter(function (x) { return x.wie === id; }).length; }
    var gekozen = wens !== 'geen' ? wens : slot.wie.slice().sort(function (a, c) { return druk(a) - druk(c); })[0];
    var mens = CFG.mensen.find(function (m) { return m.id === gekozen; });
    item.behandelingId = b.id; item.behandeling = b.naam; item.prijs = b.prijs; item.duur = b.duur;
    item.wie = mens.id; item.wieNaam = mens.naam; item.voorkeur = wens !== 'geen' ? 'ja' : 'nee';
    item.eind = naarTijd(minuten(item.tijd) + b.duur);
    item.herhaal = CFG.herhaal && [3, 4, 5, 6, 8].indexOf(Number(item.herhaal)) !== -1 ? Number(item.herhaal) : 0;
    item.berichten = item.berichten === 'nee' || item.berichten === false ? 'nee' : 'ja';
    item.code = nieuweCode();
    return null;
  }
  /* vaste afspraak: de volgende afspraken van de reeks, zelfde persoon en tijd */
  function zetReeks(item, lijst) {
    if (!item.herhaal) return;
    var b = behandeling(item.behandelingId), moment = nu(), laatste = plusDagen(moment.datum, CFG.reeksVooruit || 260);
    item.reeks = item.id; item.reeksDatums = []; item.reeksOvergeslagen = [];
    for (var k = 1; k < (CFG.reeksAantal || 6); k++) {
      var datum = plusDagen(item.datum, 7 * item.herhaal * k);
      if (datum > laatste) break;
      var vrij = vrijOpDag(lijst, datum, b, item.wie, moment).some(function (s) { return s.tijd === item.tijd; });
      if (!vrij) { item.reeksOvergeslagen.push(datum); continue; }
      var kopie = Object.assign({}, item, { id: nieuwNummer('boeking', lijst), datum: datum, code: nieuweCode(), status: 'nieuw' });
      delete kopie.product; delete kopie.opmerking; delete kopie.reeksDatums; delete kopie.reeksOvergeslagen;
      lijst.unshift(kopie);
      item.reeksDatums.push(datum);
    }
  }
  function annuleer(v) {
    var lijst = lees('boeking'), moment = nu(), item = lijst.find(function (x) { return x.id === v.id; });
    var mag = item && ((v.code && item.code === v.code) || (v.telefoon && cijfers(item.telefoon) === cijfers(v.telefoon)));
    if (!mag) return fout(404, 'We vinden deze afspraak niet. Bel ons even.');
    function voorbij(x) { return x.datum < moment.datum || (x.datum === moment.datum && minuten(x.tijd) <= moment.min); }
    if (!v.reeks && item.status === 'geannuleerd') return antwoord(200, { ok: true, aantal: 0 });
    if (!v.reeks && voorbij(item)) return fout(400, 'Deze afspraak is al geweest.');
    var doel = v.reeks && item.reeks
      ? lijst.filter(function (x) { return x.reeks === item.reeks && x.status !== 'geannuleerd' && !voorbij(x); })
      : [item];
    doel.forEach(function (x) { x.status = 'geannuleerd'; x.bijgewerkt = new Date().toISOString(); });
    schrijf('boeking', lijst);
    return antwoord(200, { ok: true, aantal: doel.length });
  }
  function voornaam(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
  function afspraak(q) {
    var b = lees('boeking').find(function (x) { return x.id === q.get('id') && x.code && x.code === q.get('c'); });
    if (!b) return fout(404, 'Afspraak niet gevonden.');
    return antwoord(200, { ok: true, id: b.id, code: b.code, status: b.status, datum: b.datum, tijd: b.tijd, eind: b.eind, behandeling: b.behandeling, wie: b.wieNaam, prijs: b.prijs, naam: voornaam(b.naam), reeks: !!b.reeks });
  }

  /* ---------- cadeaubon: zonder online betalen is het een aanvraag, net als op de server ---------- */
  function bonNieuw(v) {
    function schoon(s, n) { return String(s || '').replace(/[<>]/g, '').trim().slice(0, n); }
    var naam = schoon(v.naam, 80), telefoon = schoon(v.telefoon, 30), bon, bedrag;
    if (!naam || cijfers(telefoon).length < 8) return fout(400, 'Vul je naam en telefoonnummer in.');
    var b = behandeling(String(v.keuze || ''));
    if (b) { bon = b.naam; bedrag = b.prijs; }
    else {
      bedrag = Math.round(Number(String(v.bedrag || '').replace(',', '.')));
      if (!(bedrag >= 10 && bedrag <= 250)) return fout(400, 'Kies een bedrag tussen \u20ac 10 en \u20ac 250.');
      bon = 'Tegoed van \u20ac ' + bedrag;
    }
    var lijst = lees('cadeaubon');
    var item = { id: nieuwNummer('cadeaubon', lijst), soort: 'cadeaubon', status: 'nieuw', ontvangen: new Date().toISOString(), naam: naam, telefoon: telefoon, bon: bon, bedrag: bedrag, voor: schoon(v.voor, 60), boodschap: schoon(v.boodschap, 240), sleutel: nieuweCode() };
    lijst.unshift(item); schrijf('cadeaubon', lijst);
    return antwoord(201, { ok: true, id: item.id, sleutel: item.sleutel, betaalUrl: '' });
  }
  function bonToon(q) {
    var item = lees('cadeaubon').find(function (x) { return x.id === q.get('id') && x.sleutel === q.get('c'); });
    if (!item) return fout(404, 'Cadeaubon niet gevonden.');
    return antwoord(200, { ok: true, id: item.id, status: item.status, betaald: false, bon: item.bon, bedrag: item.bedrag, voor: item.voor, boodschap: item.boodschap, van: voornaam(item.naam), code: '', zaak: CFG.zaak });
  }

  /* ---------- assistent: het best passende antwoord uit kennis.json en de instellingen, op trefwoord ---------- */
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var STOP = 'de het een en of ik je jij u we wij is zijn kan kunnen ook bij voor van op in te met dat die er wat hoe mag moet wil naar om aan als dan nog al mijn jullie hebben heb ben doen doet laten alleen echt iets krijg komen kom graag even'.split(' ');
  var kennis = null;
  function haalKennis() {
    if (!kennis) kennis = echt('kennis.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
    return kennis;
  }
  function mooi(datum) { var d = new Date(datum + 'T12:00:00Z'); return DAGEN[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MAANDEN[d.getUTCMonth()]; }
  function uur(t) { return t.replace(':', '.'); }
  function woorden(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
      .filter(function (w) { return w.length > 2 && STOP.indexOf(w) === -1; });
  }
  function opTrefwoord(vraag, vragen) {
    var v = woorden(vraag), tekst = ' ' + v.join(' ') + ' ', BOEK = CFG.boekPagina;
    function heeft() { return [].some.call(arguments, function (w) { return tekst.indexOf(w) !== -1; }); }
    if (heeft('vrij', 'plek', 'terecht', 'vandaag nog', 'eerstvolgende')) {
      var eerste = overzicht(CFG.behandelingen[0].id, 'geen', 14).eerste;
      return { antwoord: eerste ? 'De eerste vrije plek is ' + mooi(eerste.datum) + ' om ' + uur(eerste.tijd) + ' uur. Je boekt hem op de boekpagina.' : 'Online staat de komende twee weken alles vol. Bel ' + CFG.zaak.telefoonTekst + ', dan kijken we wat er kan.', links: [{ tekst: 'Naar de boekpagina', href: BOEK }] };
    }
    if (heeft('prijs', 'kost', 'tarief', 'euro', 'duur', 'lang')) {
      var b = CFG.behandelingen.find(function (x) { return woorden(x.naam + ' ' + (x.zoek || '')).some(function (w) { return w.length > 3 && v.indexOf(w) !== -1; }); });
      if (b) return { antwoord: b.naam + ' kost \u20ac ' + b.prijs + ' en duurt ongeveer ' + b.duur + ' minuten.', links: [{ tekst: 'Boek deze behandeling', href: BOEK + '?behandeling=' + b.id }] };
    }
    var beste = null, score = 0;
    vragen.forEach(function (k) {
      var doel = woorden(k.v + ' ' + (k.trefwoorden || ''));
      var raak = v.filter(function (w) {
        return doel.indexOf(w) !== -1 || doel.some(function (d) { return d.length > 4 && w.length > 4 && (d.indexOf(w) === 0 || w.indexOf(d) === 0); });
      }).length;
      var s = raak ? raak / v.length + raak / 100 : 0;
      if (s > score) { score = s; beste = k; }
    });
    if (beste && score >= 0.34) return { antwoord: beste.a, links: beste.link ? [beste.link] : [] };
    if (heeft('prijs', 'kost', 'tarief', 'euro', 'duur', 'betalen')) return { antwoord: CFG.behandelingen.slice(0, 3).map(function (x) { return x.naam + ' kost \u20ac ' + x.prijs; }).join(', ') + '. De hele prijslijst staat op de site.', links: CFG.prijsPagina ? [{ tekst: 'Bekijk alle prijzen', href: CFG.prijsPagina }] : [] };
    if (heeft('open', 'dicht', 'gesloten', 'tijden', 'laat', 'zondag', 'maandag', 'zaterdag')) {
      var dicht = instellingen().dicht;
      return { antwoord: 'We zijn open op ' + [2, 3, 4, 5, 6, 0, 1].filter(function (d) { return CFG.tijden[d]; }).map(function (d) { return DAGEN[d].slice(0, 2) + ' ' + uur(naarTijd(CFG.tijden[d][0] * 60)) + '-' + uur(naarTijd(CFG.tijden[d][1] * 60)); }).join(', ') + '.' + (dicht.length ? ' Let op: extra gesloten op ' + dicht.map(function (d) { return mooi(d.datum); }).join(' en ') + '.' : ''), links: [] };
    }
    if (heeft('adres', 'waar', 'route', 'zitten', 'straat')) return { antwoord: 'Je vindt ons op ' + CFG.zaak.adres + '.', links: [] };
    if (heeft('boek', 'afspraak', 'reserve', 'annule', 'verzet')) return { antwoord: 'Boeken, wijzigen en annuleren doe je op de boekpagina. Dat duurt een halve minuut.', links: [{ tekst: 'Naar de boekpagina', href: BOEK }] };
    return { antwoord: 'Dat weet ik niet zeker. Bel ' + CFG.zaak.telefoonTekst + ', dan heb je meteen antwoord.', links: [{ tekst: 'Bel ' + CFG.zaak.telefoonTekst, href: 'tel:' + CFG.zaak.telefoon }] };
  }
  function assistent(v) {
    var vraag = String(v.vraag || '').replace(/\s+/g, ' ').trim().slice(0, 400);
    if (vraag.length < 2) return fout(400, 'Stel een vraag.');
    return haalKennis().then(function (vragen) { return antwoord(200, Object.assign({ ok: true, bron: 'faq' }, opTrefwoord(vraag, vragen))); });
  }

  function nep(pad, methode, q, velden) {
    if (methode === 'GET') {
      if (pad === 'boek-config') return antwoord(200, instellingen());
      if (pad === 'vrij') { var o = overzicht(q.get('behandeling') || '', q.get('wie') || 'geen', q.get('dagen')); return o ? antwoord(200, o) : fout(400, 'Onbekende behandeling.'); }
      if (pad === 'afspraak') return afspraak(q);
      if (pad === 'bon') return bonToon(q);
    }
    if (methode === 'POST') {
      if (pad === 'annuleer') return annuleer(velden);
      if (pad === 'cadeaubon') return bonNieuw(velden);
      if (pad === 'assistent') return assistent(velden);
      if (SOORTEN[pad]) return nieuw(pad, velden);
    }
    return antwoord(404, { ok: false, fout: 'Onbekende soort' });
  }

  /* ---------- fetch: alleen /api/ opvangen, en alleen als er geen server antwoordt ---------- */
  window.fetch = function (invoer, opties) {
    var url = typeof invoer === 'string' ? invoer : (invoer && (invoer.url || invoer.href)) || '';
    if (!/^\/?api\//.test(url.replace(location.origin, ''))) return echt(invoer, opties);
    function demo() {
      var u = new URL(url, location.href), velden = {};
      try { velden = JSON.parse((opties && opties.body) || '{}') || {}; } catch (e) { velden = {}; }
      return nep(u.pathname.replace(/^.*?\/api\//, ''), ((opties && opties.method) || 'GET').toUpperCase(), u.searchParams, velden);
    }
    return echt(invoer, opties).then(function (r) {
      var type = r.headers.get('content-type') || '';
      return type.indexOf('application/json') === -1 ? demo() : r;
    }, demo);
  };
})();
