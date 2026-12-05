/* Le Bateau: header, mobiel menu, live openstatus. */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';

  /* header krijgt een schaduw zodra er gescrold is */
  var balk = document.querySelector('header.balk');
  function scrollBalk() { if (balk) balk.classList.toggle('vast', window.scrollY > 12); }
  window.addEventListener('scroll', scrollBalk, { passive: true });
  scrollBalk();

  /* mobiel menu */
  var menuKnop = document.querySelector('[data-menu-open]');
  var menu = document.querySelector('.mobiel-menu');
  if (menuKnop && menu) {
    function toon(open) {
      menu.classList.toggle('open', open);
      menuKnop.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    menuKnop.addEventListener('click', function () { toon(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('[data-menu-sluit]') || e.target.closest('a')) toon(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) toon(false);
    });
  }

  /* live openstatus: wo/do/zo 17.00-23.00, vr/za 17.00-24.00, ma/di dicht.
     Fail-open: zonder JavaScript staat de vaste openingstijdenregel er al. */
  var TIJDEN = { 0: [17, 23], 3: [17, 23], 4: [17, 23], 5: [17, 24], 6: [17, 24] };
  var DAGEN = EN
    ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function uurTekst(u) { return (u === 24 ? '00' : String(u).padStart(2, '0')) + '.00'; }
  function status() {
    var nu = new Date();
    var dag = nu.getDay();
    var uur = nu.getHours() + nu.getMinutes() / 60;
    var vandaag = TIJDEN[dag];
    if (vandaag && uur >= vandaag[0] && uur < vandaag[1]) {
      return { open: true, tekst: EN ? 'Open now until ' + uurTekst(vandaag[1]) : 'Nu geopend tot ' + uurTekst(vandaag[1]) + ' uur' };
    }
    if (vandaag && uur < vandaag[0]) {
      return { open: false, tekst: EN ? 'Opens today at ' + uurTekst(vandaag[0]) : 'Vanavond geopend vanaf ' + uurTekst(vandaag[0]) + ' uur' };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (dag + i) % 7;
      if (TIJDEN[d]) {
        var wanneer = i === 1 ? (EN ? 'tomorrow' : 'morgen') : DAGEN[d];
        return { open: false, tekst: EN ? 'Closed today, open again ' + wanneer + ' from ' + uurTekst(TIJDEN[d][0]) : 'Vandaag gesloten, ' + wanneer + ' weer open vanaf ' + uurTekst(TIJDEN[d][0]) + ' uur' };
      }
    }
    return null;
  }
  document.querySelectorAll('[data-openstatus]').forEach(function (el) {
    var s = status();
    if (!s) return;
    var stip = el.querySelector('.stip');
    var tekst = el.querySelector('[data-openstatus-tekst]');
    if (stip) stip.classList.toggle('dicht', !s.open);
    if (tekst) tekst.textContent = s.tekst;
  });

  /* jaartal in de footer */
  document.querySelectorAll('[data-jaar]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* contactformulier: aanvraag naar de Mettafel-backend */
  var form = document.querySelector('[data-contactform]');
  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var foutEl = form.querySelector('[data-cf-fout]');
      foutEl.hidden = true;
      var velden = {
        naam: form.naam.value.trim(),
        telefoon: form.telefoon.value.trim(),
        email: form.email.value.trim(),
        bericht: form.bericht.value.trim(),
      };
      if (!velden.telefoon && !velden.email) {
        foutEl.textContent = EN ? 'Leave a phone number or email address, so we can reach you.' : 'Vul een telefoonnummer of e-mailadres in, dan kunnen we je bereiken.';
        foutEl.hidden = false;
        return;
      }
      var knop = form.querySelector('[type="submit"]');
      knop.disabled = true;
      try {
        var r = await fetch('/api/aanvraag', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(velden),
        });
        var j = await r.json();
        if (!j.ok) throw new Error(j.fout || '?');
        form.hidden = true;
        var klaar = document.querySelector('[data-cf-klaar]');
        klaar.hidden = false;
        klaar.querySelector('[data-cf-nummer]').textContent = (EN ? 'Request ' : 'Aanvraag ') + j.id;
      } catch (err) {
        foutEl.textContent = (EN ? 'Sending failed (' + err.message + '). Please try again, or email us at restaurantlebateau@gmail.com.' : 'Versturen lukte niet (' + err.message + '). Probeer het zo nog eens, of mail naar restaurantlebateau@gmail.com.');
        foutEl.hidden = false;
        knop.disabled = false;
      }
    });
  }

  /* vandaag markeren in de openingstijdentabel */
  var dagNu = new Date().getDay();
  document.querySelectorAll('[data-dagrij]').forEach(function (rij) {
    if (Number(rij.dataset.dagrij) === dagNu) rij.classList.add('nu');
  });
})();

/* Koppen op een vast aantal regels: meet de breedste regel met canvas en
   schaal de lettergrootte zodat hij past, nooit groter dan de CSS-maat.
   Zonder JavaScript geldt gewoon de CSS-maat. */
(function () {
  'use strict';
  var koppen = [].slice.call(document.querySelectorAll('[data-kop-vast]'));
  if (!koppen.length) return;
  var ctx = document.createElement('canvas').getContext('2d');
  function zet() {
    koppen.forEach(function (k) {
      var regels = k.querySelectorAll('.kopregel');
      if (!regels.length) return;
      k.style.fontSize = '';
      var s = getComputedStyle(k);
      var maat = parseFloat(s.fontSize);
      var lsEm = (parseFloat(s.letterSpacing) || 0) / maat;
      ctx.font = s.fontStyle + ' ' + s.fontWeight + ' 100px ' + s.fontFamily;
      var breedste = 0;
      regels.forEach(function (r) {
        var tekst = r.textContent;
        if (s.textTransform === 'uppercase') tekst = tekst.toUpperCase();
        var w = ctx.measureText(tekst).width + tekst.length * lsEm * 100;
        if (w > breedste) breedste = w;
      });
      var ruimte = k.clientWidth;
      if (!breedste || !ruimte) return;
      var past = ruimte / (breedste / 100) * 0.985;
      /* nooit onder de leesbare ondergrens: dan mag de regel liever omlopen */
      if (past < maat) k.style.fontSize = Math.max(past, 30).toFixed(1) + 'px';
    });
  }
  var klaar = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  klaar.then(zet);
  zet();
  var wacht;
  window.addEventListener('resize', function () { clearTimeout(wacht); wacht = setTimeout(zet, 120); });
})();
