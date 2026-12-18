/* Honey Badgers: site-eigen interacties bovenop motion.js.
   - bandbalk: de vier stripes lichten op bij elk kwart van de pagina
   - openstatus-chip in de hero (fail-open: vaste tekst staat al in de HTML)
   - rooster: tabs op mobiel, "vandaag" op de homepage
   - proefles-formulier (op proefles.html) */
(function () {
  'use strict';
  var html = document.documentElement;

  /* ---- bandbalk: stripes ---- */
  var stripes = document.querySelectorAll('.bandbalk b');
  function stripesBijwerken() {
    var p = parseFloat(getComputedStyle(html).getPropertyValue('--scroll')) || 0;
    var h = html.scrollHeight - html.clientHeight;
    if (!p && h > 0) p = html.scrollTop / h;
    var drempels = [0.25, 0.5, 0.75, 0.985];
    stripes.forEach(function (b, i) {
      if (i === 0) return;
      b.classList.toggle('aan', p >= drempels[i - 1]);
    });
  }
  window.addEventListener('scroll', stripesBijwerken, { passive: true });
  window.addEventListener('load', stripesBijwerken);
  stripesBijwerken();

  /* ---- rooster-data ---- */
  var dataEl = document.getElementById('rooster-data');
  var lessen = [];
  if (dataEl) { try { lessen = JSON.parse(dataEl.textContent); } catch (e) { lessen = []; } }
  var dagNamen = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
  var EN = document.documentElement.lang === 'en';   /* Engelse homepage: en/index.html */
  if (EN) dagNamen = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var nu = new Date();
  var dagIndex = (nu.getDay() + 6) % 7; /* 0 = maandag */

  /* ---- openstatus-chip ---- */
  var chip = document.querySelector('[data-openstatus]');
  if (chip && lessen.length) {
    var tekst = chip.querySelector('span:last-child');
    var stip = chip.querySelector('.stip');
    var minuten = nu.getHours() * 60 + nu.getMinutes();
    var naarMin = function (t) { var d = t.split(':'); return +d[0] * 60 + +d[1]; };
    var vandaag = lessen.filter(function (l) { return l.dag === dagIndex; }).sort(function (a, b) { return a.van.localeCompare(b.van); });
    var bezig = vandaag.filter(function (l) { return naarMin(l.van) <= minuten && naarMin(l.tot) > minuten; })[0];
    var volgende = vandaag.filter(function (l) { return naarMin(l.van) > minuten; })[0];
    if (bezig) { tekst.textContent = (EN ? 'On now: ' + bezig.les + ' until ' : 'Nu bezig: ' + bezig.les + ' tot ') + bezig.tot; }
    else if (volgende) { tekst.textContent = (EN ? 'Class today at ' : 'Vandaag les om ') + volgende.van + ': ' + volgende.les; }
    else {
      var d = dagIndex, n = 0, eerste = null;
      while (n < 7 && !eerste) { d = (d + 1) % 7; n++; eerste = lessen.filter(function (l) { return l.dag === d; }).sort(function (a, b) { return a.van.localeCompare(b.van); })[0]; }
      if (eerste) {
        tekst.textContent = EN ? 'Next class ' + (n === 1 ? 'tomorrow' : 'on ' + dagNamen[d]) + ', from ' + eerste.van
          : (n === 1 ? 'Morgen' : dagNamen[d].charAt(0).toUpperCase() + dagNamen[d].slice(1)) + ' weer les, vanaf ' + eerste.van;
        stip.classList.add('dicht');
      }
    }
  }

  /* ---- rooster vandaag (homepage) ---- */
  var vandaagVak = document.querySelector('[data-rooster-vandaag]');
  if (vandaagVak && lessen.length) {
    var kop = document.querySelector('[data-rooster-kop]');
    var toonDag = dagIndex;
    var lijst = lessen.filter(function (l) { return l.dag === toonDag; });
    if (!lijst.length) {
      var n2 = 0; while (n2 < 7 && !lijst.length) { toonDag = (toonDag + 1) % 7; n2++; lijst = lessen.filter(function (l) { return l.dag === toonDag; }); }
      if (kop) kop.textContent = EN ? 'On the mat ' + (n2 === 1 ? 'tomorrow' : 'on ' + dagNamen[toonDag])
        : (n2 === 1 ? 'Morgen' : dagNamen[toonDag].charAt(0).toUpperCase() + dagNamen[toonDag].slice(1)) + ' staat dit op de mat';
    }
    lijst.sort(function (a, b) { return a.van.localeCompare(b.van); });
    vandaagVak.innerHTML = lijst.map(function (l) {
      var kl = 'les' + (l.groep === 'jeugd' ? ' jeugd' : '') + (l.van < '12:00' && l.groep !== 'jeugd' ? ' ochtend' : '');
      return '<div class="' + kl + '"><span class="tijd">' + l.van + '–' + l.tot + '</span><span class="naam">' + l.les + '</span><span class="niveau">' + l.niveau + (l.trainer ? ' · ' + l.trainer : '') + '</span></div>';
    }).join('');
    [].slice.call(vandaagVak.children).forEach(function (kind, i) { kind.style.setProperty('--i', i); });
  }

  /* ---- rooster-tabs (lessenpagina, mobiel) ---- */
  var tabs = document.querySelectorAll('.roostertabs [data-tab]');
  if (tabs.length) {
    var dagen = document.querySelectorAll('.rooster .dag');
    var kies = function (d) {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(+t.dataset.tab === d)); });
      dagen.forEach(function (el) { el.classList.toggle('actief', +el.dataset.dag === d); });
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { kies(+t.dataset.tab); }); });
    if (dagIndex < 6) kies(dagIndex);
  }

  /* ---- proefles-formulier ---- */
  var form = document.querySelector('[data-proefles]');
  if (form) {
    var bevestiging = document.querySelector('[data-bevestiging]');
    var zetFout = function (veld, tekst) {
      var wrap = veld.closest('.veld');
      if (!wrap) return;
      wrap.classList.toggle('ongeldig', !!tekst);
      var f = wrap.querySelector('.fout');
      if (!f) { f = document.createElement('div'); f.className = 'fout'; wrap.appendChild(f); }
      f.textContent = tekst || '';
      f.hidden = !tekst;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var naam = form.elements.naam, tel = form.elements.telefoon, mail = form.elements.email;
      if (!naam.value.trim()) { zetFout(naam, 'Vul je naam in, dan weten we wie we bellen.'); ok = false; } else zetFout(naam, '');
      if (!/^[+\d][\d\s\-()]{7,}$/.test(tel.value.trim())) { zetFout(tel, 'Dit nummer lijkt niet te kloppen. We bellen je op dit nummer.'); ok = false; } else zetFout(tel, '');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { zetFout(mail, 'Vul een e-mailadres in waarop we de bevestiging kunnen sturen.'); ok = false; } else zetFout(mail, '');
      if (!ok) return;
      var knop = form.querySelector('button[type="submit"]');
      knop.disabled = true; knop.textContent = 'Versturen...';
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      fetch('/api/proefles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.fout || 'mislukt');
          form.hidden = true;
          if (bevestiging) {
            bevestiging.hidden = false;
            var nr = bevestiging.querySelector('[data-nummer]'); if (nr) nr.textContent = j.id;
            var vn = bevestiging.querySelector('[data-voornaam]'); if (vn) vn.textContent = naam.value.trim().split(' ')[0];
            bevestiging.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        })
        .catch(function () {
          knop.disabled = false; knop.textContent = 'Bevestig je aanvraag';
          var f = form.querySelector('[data-formfout]'); if (f) { f.hidden = false; }
        });
    });
  }
})();
