/* HVD Aqua: site-eigen interactie. Fail-open: zonder JS is de scan één lang formulier en werken alle links. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL = '06 13 83 60 01';

  /* menu sluiten */
  var sluitMenu = document.querySelector('[data-menusluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (sluitMenu && menuKnop) sluitMenu.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- hulpjes voor velden ---------- */
  function fout(input, tekst) {
    var v = input.closest('.veld'); if (!v) return;
    v.classList.toggle('fout', !!tekst);
    var m = v.querySelector('.foutmelding');
    if (tekst) { if (!m) { m = document.createElement('p'); m.className = 'foutmelding'; v.appendChild(m); } m.textContent = tekst; input.setAttribute('aria-invalid', 'true'); }
    else { if (m) m.remove(); input.removeAttribute('aria-invalid'); }
  }
  function toets(i) {
    var w = (i.value || '').trim();
    if (i.required && !w) {
      if (i.tagName === 'SELECT') return 'Maak een keuze.';
      return { postcode: 'Vul je postcode in.', huisnummer: 'Vul je huisnummer in.', naam: 'Vul je naam in.', email: 'Vul je e-mailadres in.', telefoon: 'Vul je telefoonnummer in.' }[i.name] || 'Vul dit veld in.';
    }
    if (w && i.name === 'postcode' && !/^\d{4}\s?[a-zA-Z]{2}$/.test(w) && !/^\d{4}$/.test(w)) return 'Een postcode is 4 cijfers en 2 letters.';
    if (w && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w)) return 'Dit e-mailadres klopt nog niet.';
    if (w && i.type === 'tel' && w.replace(/\D/g, '').length < 10) return 'Vul een telefoonnummer van 10 cijfers in.';
    return '';
  }
  function verstuur(soort, gegevens) {
    return fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gegevens) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(); return j; }); });
  }

  /* ---------- de scan: vier stappen, water stijgt mee ---------- */
  document.querySelectorAll('[data-scan]').forEach(function (form) {
    var stappen = [].slice.call(form.querySelectorAll('[data-stap]'));
    var balkjes = [].slice.call(form.querySelectorAll('.voortgang i'));
    var teller = form.querySelector('[data-teller]');
    var water = form.querySelector('[data-water]');
    var knopV = form.querySelector('[data-volgende]');
    var knopT = form.querySelector('[data-terug]');
    var knopS = form.querySelector('[data-verstuur]');
    var huidig = 0;
    var niveaus = [16, 38, 60, 80, 100];
    var zet = function (n, focus) {
      huidig = n;
      stappen.forEach(function (s, i) { s.classList.toggle('actief', i === n); });
      balkjes.forEach(function (b, i) { b.classList.toggle('aan', i <= n); });
      teller.textContent = 'Stap ' + (n + 1) + ' van ' + stappen.length;
      water.style.setProperty('--niveau', niveaus[n]);
      knopT.hidden = n === 0;
      knopV.hidden = n === stappen.length - 1;
      knopS.hidden = n !== stappen.length - 1;
      if (focus) { var eerste = stappen[n].querySelector('input, select, textarea'); if (eerste) eerste.focus({ preventScroll: true }); }
    };
    var geldig = function (n) {
      var stap = stappen[n], ok = true, eerste = null;
      if (n === 0) {
        var gekozen = stap.querySelectorAll('input[name="wens"]:checked').length > 0;
        stap.querySelector('[data-fout-wens]').hidden = gekozen;
        if (!gekozen) return false;
      }
      stap.querySelectorAll('input[required]:not([type="checkbox"]), select[required], input[type="email"], input[type="tel"]').forEach(function (i) {
        var t = toets(i); fout(i, t); if (t) { ok = false; if (!eerste) eerste = i; }
      });
      if (n === stappen.length - 1) {
        var ak = stap.querySelector('input[name="akkoord"]');
        stap.querySelector('[data-fout-akkoord]').hidden = ak.checked;
        if (!ak.checked) { ok = false; if (!eerste) eerste = ak; }
      }
      if (eerste) eerste.focus();
      return ok;
    };
    zet(0);
    knopV.addEventListener('click', function () { if (geldig(huidig)) zet(huidig + 1, true); });
    knopT.addEventListener('click', function () { zet(huidig - 1, true); });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'wens') stappen[0].querySelector('[data-fout-wens]').hidden = true;
    });
    form.addEventListener('focusout', function (e) { if (e.target.matches('input, select') && e.target.value) fout(e.target, toets(e.target)); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.matches('input') && huidig < stappen.length - 1) { e.preventDefault(); knopV.click(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      for (var i = 0; i < stappen.length; i++) { if (!geldig(i)) { zet(i, false); return; } }
      var meld = form.querySelector('[data-formfout]');
      knopS.disabled = true; meld.hidden = true;
      var wensen = [].slice.call(form.querySelectorAll('input[name="wens"]:checked')).map(function (x) { return x.value; });
      var waar = form.querySelector('input[name="wanneer"]:checked');
      var g = {
        soort: 'Gratis scan', wensen: wensen.join(', '),
        postcode: form.postcode.value.trim(), huisnummer: form.huisnummer.value.trim() + (form.toevoeging.value.trim() ? ' ' + form.toevoeging.value.trim() : ''),
        eigenaar: form.eigenaar.value, opmerkingen: form.opmerkingen.value.trim(), wanneer: waar ? waar.value : '',
        naam: form.naam.value.trim(), email: form.email.value.trim(), telefoon: form.telefoon.value.trim(), pagina: location.pathname,
      };
      verstuur('aanvraag', g).then(function (j) {
        stappen.forEach(function (s) { s.classList.remove('actief'); s.hidden = true; });
        form.querySelector('.scan-acties').hidden = true;
        form.querySelector('.voortgang').hidden = true;
        form.querySelector('[data-scan-voet]').hidden = true;
        teller.textContent = 'Klaar';
        water.style.setProperty('--niveau', 100);
        var k = form.querySelector('[data-klaar]'); k.hidden = false;
        k.querySelector('[data-klaar-tekst]').textContent = 'Bedankt ' + g.naam.split(' ')[0] + '. Je scan (' + j.id + ') is binnen. We nemen binnen twee werkdagen contact met je op voor een gratis consult.';
      }).catch(function () {
        knopS.disabled = false; meld.hidden = false;
        var tekst = 'Hallo HVD Aqua, ik wil graag een gratis scan. ' + g.naam + ', ' + g.telefoon + ', ' + g.postcode + ' ' + g.huisnummer + '. Wens: ' + g.wensen + '. ' + g.opmerkingen;
        meld.innerHTML = 'Versturen lukte niet. <a class="tekstlink" style="color:#fff" href="https://wa.me/31613836001?text=' + encodeURIComponent(tekst) + '">Stuur je scan via WhatsApp</a> of bel ' + TEL + '.';
      });
    });
  });

  /* ---------- terugbelverzoek ---------- */
  var tb = document.querySelector('[data-terugbel]');
  if (tb) {
    tb.addEventListener('submit', function (e) {
      e.preventDefault();
      var eerste = null;
      [tb.naam, tb.telefoon].forEach(function (i) { var t = toets(i); fout(i, t); if (t && !eerste) eerste = i; });
      if (eerste) { eerste.focus(); return; }
      var knop = tb.querySelector('[type="submit"]'), meld = tb.querySelector('[data-formfout]');
      knop.disabled = true; meld.hidden = true;
      verstuur('terugbel', { naam: tb.naam.value.trim(), telefoon: tb.telefoon.value.trim() })
        .then(function () { tb.querySelectorAll('.rij, [type="submit"]').forEach(function (x) { x.hidden = true; }); tb.querySelector('[data-klaar]').hidden = false; })
        .catch(function () { knop.disabled = false; meld.hidden = false; meld.textContent = 'Versturen lukte niet. Bel of app ons gerust op ' + TEL + '.'; });
    });
  }

  /* ---------- bouwverhaal: beeld wisselt mee met de stap ---------- */
  var verhaal = document.querySelector('[data-verhaal]');
  if (verhaal && 'IntersectionObserver' in window) {
    var beelden = [].slice.call(verhaal.querySelectorAll('.verhaal-beeld img'));
    var stapEls = [].slice.call(verhaal.querySelectorAll('[data-vstap]'));
    var meter = verhaal.querySelector('.verhaal-meter');
    var nr = verhaal.querySelector('[data-meter-nr]');
    var actief = function (i) {
      beelden.forEach(function (b, j) { b.classList.toggle('aan', j === i); });
      stapEls.forEach(function (s, j) { s.classList.toggle('aan', j === i); });
      meter.style.setProperty('--stap', i + 1);
      nr.textContent = 'Stap ' + (i + 1);
    };
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) actief(+it.target.dataset.vstap); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    stapEls.forEach(function (s) { io.observe(s); });
  }

  /* ---------- carrousel-pijlen ---------- */
  document.querySelectorAll('[data-car]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = b.closest('.wrap').querySelector('[data-carrousel]');
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: stap * +b.dataset.car, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- na de hero: widget op mobiel tonen ---------- */
  var heroEl = document.querySelector('.hero, .paginakop');
  if (heroEl) {
    var naHero = function () { document.documentElement.classList.toggle('na-hero', heroEl.getBoundingClientRect().bottom < 80); };
    window.addEventListener('scroll', naHero, { passive: true }); naHero();
  } else document.documentElement.classList.add('na-hero');

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zetWa = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { zetWa(waKaart.hidden); });
    document.querySelector('[data-wa-sluit]').addEventListener('click', function () { zetWa(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) zetWa(false); });
  }

  /* ---------- galerij: filter en lichtbak ---------- */
  var galerij = document.querySelector('[data-galerij]');
  if (galerij) {
    var figs = [].slice.call(galerij.querySelectorAll('figure'));
    var zichtbaar = function () { return figs.filter(function (f) { return f.style.display !== 'none'; }); };
    document.querySelectorAll('[data-filter] button').forEach(function (b, _, alle) {
      b.addEventListener('click', function () {
        alle.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        figs.forEach(function (f) { f.style.display = b.dataset.f === 'alle' || f.dataset.cat.split(' ').indexOf(b.dataset.f) !== -1 ? '' : 'none'; });
      });
    });
    var bak, beeld, huidig = 0, lijst = figs;
    var toon = function (i) { huidig = (i + lijst.length) % lijst.length; beeld.src = lijst[huidig].dataset.groot; beeld.alt = lijst[huidig].querySelector('img').alt; };
    var sluit = function () { if (bak) { bak.remove(); bak = null; document.body.style.overflow = ''; } };
    figs.forEach(function (f) {
      f.tabIndex = 0; f.setAttribute('role', 'button');
      var open = function () {
        lijst = zichtbaar();
        bak = document.createElement('div'); bak.className = 'lichtbak'; bak.setAttribute('role', 'dialog'); bak.setAttribute('aria-label', 'Foto vergroot');
        bak.innerHTML = '<img alt=""><button class="lb-sluit" aria-label="Sluiten"><svg class="icoon"><use href="assets/iconen.svg#i-sluit"/></svg></button><button class="lb-vorige" aria-label="Vorige foto"><svg class="icoon"><use href="assets/iconen.svg#i-pijl-l"/></svg></button><button class="lb-volgende" aria-label="Volgende foto"><svg class="icoon"><use href="assets/iconen.svg#i-pijl"/></svg></button>';
        document.body.appendChild(bak); document.body.style.overflow = 'hidden';
        beeld = bak.querySelector('img'); toon(lijst.indexOf(f));
        bak.querySelector('.lb-sluit').addEventListener('click', sluit);
        bak.querySelector('.lb-vorige').addEventListener('click', function () { toon(huidig - 1); });
        bak.querySelector('.lb-volgende').addEventListener('click', function () { toon(huidig + 1); });
        bak.addEventListener('click', function (e) { if (e.target === bak) sluit(); });
        bak.querySelector('.lb-sluit').focus();
      };
      f.addEventListener('click', open);
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(); });
    });
    document.addEventListener('keydown', function (e) {
      if (!bak) return;
      if (e.key === 'Escape') sluit();
      if (e.key === 'ArrowRight') toon(huidig + 1);
      if (e.key === 'ArrowLeft') toon(huidig - 1);
    });
  }

  /* FAQ op mobiel dichtklappen behalve de eerste */
  if (window.innerWidth < 640) document.querySelectorAll('.faq details').forEach(function (d, i) { if (i) d.open = false; });
})();
