/* Jatapasu: site-eigen laag bovenop motion.js. Powered by Mettafel.
   1. Live openstatus (ma dicht, zo t/m do 16.00-22.00, vr en za 16.00-22.30).
   2. Sluitknop in het mobiele menu (motion.js bindt alleen de hoofdknop).
   3. Menukaart: sticky categorienavigatie die meeloopt, en op mobiel alle
      categorieën dicht behalve de eerste.
   4. Contactformulier naar /api/aanvraag, met nette bevestiging.
   Alles fail-open: zonder JavaScript staat er een complete site. */

/* ---------- 1. live openstatus ---------- */
(function () {
  'use strict';
  var els = document.querySelectorAll('[data-open-status]');
  if (!els.length) return;
  var nu = new Date();
  var dag = nu.getDay();               /* 0 = zondag */
  var namen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function tijden(d) {
    if (d === 1) return null;          /* maandag gesloten (m.u.v. feestdagen) */
    return (d === 5 || d === 6) ? { van: 16, tot: 22.5, totTekst: '22.30' } : { van: 16, tot: 22, totTekst: '22.00' };
  }
  var vandaag = tijden(dag);
  var uur = nu.getHours() + nu.getMinutes() / 60;
  var tekst, kleur;
  if (vandaag && uur >= vandaag.van && uur < vandaag.tot) {
    tekst = 'Nu geopend, tot ' + vandaag.totTekst + ' uur'; kleur = 'var(--ok)';
  } else if (vandaag && uur < vandaag.van) {
    tekst = 'Vanavond geopend vanaf 16.00 uur'; kleur = 'var(--ok)';
  } else {
    var volgende = (dag + 1) % 7;
    if (!tijden(volgende)) volgende = (volgende + 1) % 7;
    tekst = (vandaag ? 'Vanavond zijn we dicht' : 'Vandaag gesloten') + ', ' + (volgende === (dag + 1) % 7 ? 'morgen' : namen[volgende]) + ' weer open vanaf 16.00 uur';
    kleur = 'var(--dicht)';
  }
  els.forEach(function (el) {
    el.innerHTML = '<span class="stip" aria-hidden="true" style="background:' + kleur + '"></span> ' + tekst;
  });
})();

/* ---------- 2. sluitknop mobiel menu ---------- */
(function () {
  'use strict';
  var sluit = document.querySelector('[data-menu-sluit]');
  var knop = document.querySelector('[data-menuknop]');
  if (sluit && knop) sluit.addEventListener('click', function () { if (knop.getAttribute('aria-expanded') === 'true') knop.click(); });
})();

/* ---------- 3. menukaart ---------- */
(function () {
  'use strict';
  var nav = document.querySelector('[data-kaart-nav]');
  var cats = document.querySelectorAll('.categorie');
  if (!cats.length) return;
  /* op mobiel: alleen de eerste categorie open, de rest dicht (fail-open: in HTML staan ze open) */
  if (window.matchMedia('(max-width: 860px)').matches) {
    cats.forEach(function (c, i) { if (i > 0) c.removeAttribute('open'); });
  }
  if (!nav) return;
  var links = nav.querySelectorAll('a[href^="#"]');
  links.forEach(function (a) {
    a.addEventListener('click', function () {
      var doel = document.getElementById(a.getAttribute('href').slice(1));
      if (doel && doel.tagName === 'DETAILS') doel.open = true;
    });
  });
  /* welke categorie is in beeld: markeer in de navigatie en scrol de chip in beeld */
  var actief = null;
  function meet() {
    var beste = null, afstand = Infinity;
    cats.forEach(function (c) {
      var r = c.getBoundingClientRect();
      var d = Math.abs(r.top - 140);
      if (r.bottom > 140 && d < afstand) { afstand = d; beste = c; }
    });
    if (!beste || beste === actief) return;
    actief = beste;
    links.forEach(function (a) {
      var aan = a.getAttribute('href') === '#' + beste.id;
      a.classList.toggle('actief', aan);
      if (aan && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
  }
  var bezig = false;
  window.addEventListener('scroll', function () { if (bezig) return; bezig = true; requestAnimationFrame(function () { bezig = false; meet(); }); }, { passive: true });
  meet();
})();

/* ---------- 4. contactformulier ---------- */
(function () {
  'use strict';
  var form = document.querySelector('[data-contactformulier]');
  if (!form) return;
  var klaar = document.querySelector('[data-contact-klaar]');
  function fout(naam, tekst) {
    var el = form.querySelector('[data-fout="' + naam + '"]');
    if (!el) return;
    el.textContent = tekst || ''; el.hidden = !tekst;
  }
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    ['naam', 'telefoon', 'bericht', 'algemeen'].forEach(function (v) { fout(v, ''); });
    var naam = form.naam.value.trim(), telefoon = form.telefoon.value.trim(), email = (form.email && form.email.value.trim()) || '', bericht = form.bericht.value.trim();
    var onderwerp = form.onderwerp ? form.onderwerp.value : '';
    var ok = true;
    if (!naam) { fout('naam', 'Vul je naam in.'); ok = false; }
    if (!/^[\d+][\d\s\-()]{7,}$/.test(telefoon)) { fout('telefoon', 'Vul een telefoonnummer in waarop we je kunnen bereiken.'); ok = false; }
    if (!bericht) { fout('bericht', 'Vertel kort waar het over gaat.'); ok = false; }
    if (!ok) return;
    var knop = form.querySelector('button[type="submit"]');
    knop.disabled = true; knop.textContent = 'Versturen...';
    try {
      var r = await fetch('/api/aanvraag', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ naam: naam, telefoon: telefoon, email: email, onderwerp: onderwerp, bericht: bericht }) });
      var j = await r.json();
      if (!j.ok) throw new Error(j.fout || '?');
      form.hidden = true;
      if (klaar) {
        klaar.hidden = false;
        var nr = klaar.querySelector('[data-nummer]'); if (nr) nr.textContent = 'Bericht ' + j.id;
        klaar.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch (err) {
      fout('algemeen', 'Versturen lukte niet (' + err.message + '). Probeer het zo nog eens, of mail naar info@jatapasu.nl.');
      knop.disabled = false; knop.textContent = 'Verstuur je bericht';
    }
  });
})();
