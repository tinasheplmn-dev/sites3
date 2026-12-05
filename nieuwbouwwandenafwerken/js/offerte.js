/* Offerteflow in drie stappen met live indicatie, foto-upload en verzenden
   naar de eigen backend (powered by Mettafel). Ook het korte vraagformulier.
   Zonder JavaScript staan alle stappen onder elkaar en post het formulier gewoon. */
(function () {
  'use strict';
  var geld = function (n) { return '€ ' + Math.round(n).toLocaleString('nl-NL'); };

  function verstuur(form, data, klaar) {
    var fout = form.querySelector('[data-formfout]');
    var knop = form.querySelector('[type="submit"]');
    if (fout) fout.hidden = true;
    knop.disabled = true; knop.dataset.tekst = knop.innerHTML; knop.textContent = 'Versturen...';
    fetch(form.getAttribute('action'), { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.j.ok) throw new Error(res.j.fout || 'Er ging iets mis.');
        klaar(res.j.id);
      })
      .catch(function (e) {
        knop.disabled = false; knop.innerHTML = knop.dataset.tekst;
        if (fout) { fout.hidden = false; fout.textContent = 'Versturen lukte niet (' + e.message + '). Probeer het nog eens, of stuur je vraag via WhatsApp.'; }
      });
  }

  function markeer(veld, tekst) {
    var wrap = veld.closest('.veld');
    if (!wrap) return;
    wrap.classList.add('fout');
    var m = wrap.querySelector('.foutmelding');
    if (!m) { m = document.createElement('span'); m.className = 'foutmelding'; wrap.appendChild(m); }
    m.textContent = tekst;
    veld.addEventListener('input', function () { wrap.classList.remove('fout'); m.textContent = ''; }, { once: true });
  }
  function controleer(velden) {
    var eerste = null;
    velden.forEach(function (v) {
      var leeg = !v.value.trim();
      var mailFout = v.type === 'email' && v.value && !/^\S+@\S+\.\S+$/.test(v.value);
      if ((v.required && leeg) || mailFout) {
        markeer(v, mailFout ? 'Dit e-mailadres klopt niet helemaal.' : 'Vul dit even in.');
        if (!eerste) eerste = v;
      }
    });
    if (eerste) eerste.focus();
    return !eerste;
  }

  /* ---------- offerte ---------- */
  var form = document.getElementById('offerte');
  if (form) {
    var prijzen = JSON.parse(form.dataset.prijzen || '{}');
    var stappen = [].slice.call(form.querySelectorAll('[data-stap]'));
    var balk = [].slice.call(document.querySelectorAll('[data-balkstap]'));
    var huidig = 0;
    var toon = function (n) {
      huidig = n;
      stappen.forEach(function (s, i) { s.hidden = i !== n; });
      balk.forEach(function (b, i) { b.classList.toggle('aan', i <= n); });
      var kop = stappen[n].querySelector('h2');
      var top = form.closest('.formulier-kaart').getBoundingClientRect().top + window.scrollY - 110;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
      if (kop) { kop.setAttribute('tabindex', '-1'); kop.focus({ preventScroll: true }); }
    };
    form.querySelectorAll('[data-volgende]').forEach(function (b) { b.addEventListener('click', function () { toon(Math.min(huidig + 1, stappen.length - 1)); }); });
    form.querySelectorAll('[data-vorige]').forEach(function (b) { b.addEventListener('click', function () { toon(Math.max(huidig - 1, 0)); }); });

    /* voorinvullen vanuit de rekenhulp of een dienstknop */
    var q = new URLSearchParams(location.search);
    if (q.get('afwerking')) { var c = form.querySelector('[data-id="' + q.get('afwerking') + '"]'); if (c) c.checked = true; }
    if (q.get('m2')) form.m2.value = q.get('m2');

    /* live samenvatting */
    var svBedrag = document.querySelector('[data-sv-bedrag]');
    var svRegels = document.querySelector('[data-sv-regels]');
    var svBtw = document.querySelector('[data-sv-btw]');
    var pas = document.querySelector('.samenvatting [data-waterpas]');
    var vorige = '';
    function samenvatting() {
      var m2 = parseInt(form.m2.value, 10) || 0;
      var gekozen = [].slice.call(form.querySelectorAll('[data-id]:checked'));
      var totaal = 0, regels = [];
      gekozen.forEach(function (c) {
        var p = prijzen[c.dataset.id] || 0;
        var naam = c.parentNode.textContent.trim();
        if (p && m2) { totaal += p * m2; regels.push('<li><span>' + naam + '</span><b>' + geld(p * m2) + '</b></li>'); }
        else regels.push('<li><span>' + naam + '</span><b>op maat</b></li>');
      });
      svRegels.innerHTML = regels.length ? regels.join('') : '<li>Kies een afwerking en vul je m² in.</li>';
      svBedrag.textContent = geld(totaal);
      var nieuwbouw = form.ouder_dan_2_jaar.value === 'Nee';
      svBtw.textContent = totaal
        ? (nieuwbouw ? 'Ex. btw. Incl. 21% btw: ' + geld(totaal * 1.21) + '.' : 'Ex. btw. Bij een woning ouder dan 2 jaar geldt voor een deel van het werk 9% btw; dat staat in je offerte.') + ' Een indicatie; je offerte is leidend.'
        : 'Ex. btw. Een indicatie op basis van onze vaste m²-prijzen; je offerte is leidend.';
      var sleutel = totaal + '|' + m2;
      if (pas && totaal && sleutel !== vorige) { pas.classList.remove('in'); void pas.offsetWidth; pas.classList.add('in'); }
      vorige = sleutel;
    }
    form.addEventListener('input', samenvatting);
    form.addEventListener('change', samenvatting);

    /* foto's: voorvertoning, slepen, maximaal 6 */
    var upload = form.querySelector('[data-upload]');
    var bestandVeld = upload.querySelector('input');
    var voor = form.querySelector('[data-voorvertoning]');
    var fotos = [];
    function tekenFotos() {
      voor.innerHTML = '';
      fotos.forEach(function (f) { var im = new Image(); im.alt = f.name; im.src = URL.createObjectURL(f); voor.appendChild(im); });
    }
    function voegToe(lijst) {
      [].slice.call(lijst).forEach(function (f) { if (/^image\//.test(f.type) && fotos.length < 6) fotos.push(f); });
      tekenFotos();
    }
    bestandVeld.addEventListener('change', function () { fotos = []; voegToe(bestandVeld.files); });
    ['dragenter', 'dragover'].forEach(function (t) { upload.addEventListener(t, function (e) { e.preventDefault(); upload.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (t) { upload.addEventListener(t, function (e) { e.preventDefault(); upload.classList.remove('over'); }); });
    upload.addEventListener('drop', function (e) { voegToe(e.dataTransfer.files); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer([form.naam, form.telefoon, form.email, form.woonplaats])) return;
      var data = new FormData();
      var afw = [].slice.call(form.querySelectorAll('[name="afwerking"]:checked')).map(function (c) { return c.value; });
      data.append('naam', form.naam.value); data.append('telefoon', form.telefoon.value); data.append('email', form.email.value);
      data.append('adres', [form.straat.value, form.postcode.value, form.woonplaats.value].filter(Boolean).join(', '));
      data.append('afwerking', afw.join(', ') || 'nog niet gekozen');
      data.append('m2', form.m2.value); data.append('ouder_dan_2_jaar', form.ouder_dan_2_jaar.value);
      data.append('ondergrond', form.ondergrond.value); data.append('startdatum', form.startdatum.value);
      data.append('extra', form.extra.value); data.append('indicatie', svBedrag.textContent + ' ex. btw');
      fotos.forEach(function (f) { data.append('fotos', f, f.name); });
      verstuur(form, data, function (id) {
        form.hidden = true;
        document.querySelector('.stappenbalk').hidden = true;
        var b = document.querySelector('[data-bevestiging]');
        b.querySelector('[data-nummer]').textContent = id;
        b.hidden = false; b.focus();
        var p = b.querySelector('[data-waterpas]'); if (p) p.classList.add('in');
      });
    });

    toon(0);
    samenvatting();
  }

  /* ---------- kort vraagformulier ---------- */
  var vraag = document.getElementById('vraag');
  if (vraag) {
    vraag.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer([vraag.naam, vraag.telefoon, vraag.email, vraag.vraag])) return;
      verstuur(vraag, new FormData(vraag), function (id) {
        [].slice.call(vraag.children).forEach(function (k) { if (!k.hasAttribute('data-bevestiging')) k.hidden = true; });
        var b = vraag.querySelector('[data-bevestiging]');
        b.querySelector('[data-nummer]').textContent = id;
        b.hidden = false; b.focus();
      });
    });
  }
})();
