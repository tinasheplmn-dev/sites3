/* Hoefnagels: site-eigen gedrag bovenop motion.js. Alles fail-open:
   zonder JavaScript staat alle inhoud er gewoon. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, o) { return (o || document).querySelector(s); };
  var $$ = function (s, o) { return [].slice.call((o || document).querySelectorAll(s)); };

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitMenu = $('[data-menusluit]');
  var menuKnop = $('[data-menuknop]');
  if (sluitMenu && menuKnop) sluitMenu.addEventListener('click', function () { menuKnop.click(); menuKnop.focus(); });

  /* ---------- de film in de hero ---------- */
  var film = $('[data-film]');
  var filmKnop = $('[data-filmknop]');
  if (film) {
    var spaar = navigator.connection && navigator.connection.saveData;
    var zetKnop = function (gepauzeerd) {
      if (!filmKnop) return;
      filmKnop.setAttribute('aria-pressed', gepauzeerd ? 'true' : 'false');
      filmKnop.setAttribute('aria-label', gepauzeerd ? 'Film afspelen' : 'Film pauzeren');
    };
    var speel = function () {
      film.preload = 'auto';
      var p = film.play();
      if (p && p.catch) p.catch(function () { zetKnop(true); });
      zetKnop(false);
    };
    if (!kalm && !spaar) speel(); else zetKnop(true);
    if (filmKnop) filmKnop.addEventListener('click', function () {
      if (film.paused) speel(); else { film.pause(); zetKnop(true); }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && !film.paused) { film.pause(); film.dataset.wacht = '1'; }
      else if (!document.hidden && film.dataset.wacht) { delete film.dataset.wacht; speel(); }
    });
  }

  /* ---------- carrousel-knoppen (reviews op mobiel) ---------- */
  $$('[data-carrousel]').forEach(function (k) {
    var rij = document.getElementById(k.getAttribute('data-carrousel'));
    if (!rij) return;
    var stap = function (r) { var kaart = rij.firstElementChild; rij.scrollBy({ left: r * (kaart ? kaart.getBoundingClientRect().width + 16 : 300), behavior: kalm ? 'auto' : 'smooth' }); };
    $('[data-vorige]', k).addEventListener('click', function () { stap(-1); });
    $('[data-volgende]', k).addEventListener('click', function () { stap(1); });
  });

  /* ---------- lange lijsten op mobiel dichtklappen ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) $$('details[data-mobiel-dicht]').forEach(function (d) { d.open = false; });

  /* ---------- collectie: slimme filters en sorteren ----------
     Model, carrosserie, prijs, bouwjaar, kilometerstand, kleur en
     schakelaars werken samen. Auto's met foto's staan altijd eerst.
     De keuze komt in de adresbalk, zodat je hem kunt delen. */
  var raster = $('[data-raster]');
  var paneel = $('[data-filters]');
  if (raster && paneel) {
    var kaarten = $$('[data-auto]', raster);
    var zoekKaart = $('[data-zoekkaart]', raster);
    var geen = $('[data-geen]', raster);
    var teller = $('[data-teller]');
    var actief = $('[data-fp-actief]');
    var wisKnoppen = $$('[data-fp-wis]');
    var aantalBol = $('[data-fp-aantal]');
    var st = { zoek: '', model: 'alle', carrosserie: '', prijs: '', jaar: '', km: '', kleur: [], foto: false, nieuw: false, btw: false, sort: 'volgorde' };
    var LABEL = { carrosserie: '', prijs: 'Prijs', jaar: 'Bouwjaar', km: 'Km' };
    var n = function (el, k) { var v = el.getAttribute('data-' + k); return v === '' || v == null ? null : Number(v); };
    var inBereik = function (waarde, bereik) {
      if (!bereik) return true;
      if (waarde == null) return false;
      var d = bereik.split('-'), lo = d[0] === '' ? -Infinity : Number(d[0]), hi = d[1] === '' || d[1] == null ? Infinity : Number(d[1]);
      return waarde >= lo && waarde <= hi;
    };
    var past = function (k) {
      if (st.zoek && k.getAttribute('data-zoek').indexOf(st.zoek) === -1) return false;
      if (st.model !== 'alle' && k.getAttribute('data-model') !== st.model) return false;
      if (st.carrosserie && k.getAttribute('data-carrosserie') !== st.carrosserie) return false;
      if (!inBereik(n(k, 'prijs') || null, st.prijs)) return false;
      if (!inBereik(n(k, 'jaar') || null, st.jaar)) return false;
      if (!inBereik(n(k, 'km'), st.km)) return false;
      if (st.kleur.length && st.kleur.indexOf(k.getAttribute('data-kleur')) === -1) return false;
      if (st.foto && n(k, 'foto') !== 1) return false;
      if (st.nieuw && n(k, 'nieuw') !== 1) return false;
      if (st.btw && n(k, 'btw') !== 1) return false;
      return true;
    };
    var selTekst = function (naam) { var s = $('[data-f="' + naam + '"]', paneel); return s ? s.options[s.selectedIndex].text : ''; };
    var x = '<svg aria-hidden="true"><use href="assets/iconen.svg#i-sluit"/></svg>';
    var toepassen = function (schrijfUrl) {
      var lijst = kaarten.slice().sort(function (a, b) {
        var f = (n(b, 'foto') || 0) - (n(a, 'foto') || 0);
        if (f) return f;
        if (st.sort === 'prijs-af') return (n(b, 'prijs') || 0) - (n(a, 'prijs') || 0);
        if (st.sort === 'prijs-op') return (n(a, 'prijs') || 9e9) - (n(b, 'prijs') || 9e9);
        if (st.sort === 'jaar-af') return (n(b, 'jaar') || 0) - (n(a, 'jaar') || 0) || n(a, 'volgorde') - n(b, 'volgorde');
        if (st.sort === 'km-op') { var ka = n(a, 'km'), kb = n(b, 'km'); return (ka == null ? 9e9 : ka) - (kb == null ? 9e9 : kb); }
        return n(a, 'volgorde') - n(b, 'volgorde');
      });
      var zichtbaar = 0;
      lijst.forEach(function (k) { var toon = past(k); k.hidden = !toon; if (toon) zichtbaar++; raster.appendChild(k); });
      if (geen) { geen.hidden = zichtbaar > 0; raster.appendChild(geen); }
      if (zoekKaart) raster.appendChild(zoekKaart);
      teller.textContent = zichtbaar === kaarten.length ? kaarten.length + " auto's" : zichtbaar + ' van ' + kaarten.length + " auto's";
      /* actieve filters als labels die je los kunt weghalen */
      var tags = [];
      if (st.zoek) tags.push(['zoek', '"' + st.zoek + '"']);
      if (st.model !== 'alle') tags.push(['model', st.model]);
      ['carrosserie', 'prijs', 'jaar', 'km'].forEach(function (k) { if (st[k]) tags.push([k, (LABEL[k] ? LABEL[k] + ': ' : '') + selTekst(k)]); });
      st.kleur.forEach(function (c) { tags.push(['kleur:' + c, c]); });
      if (st.foto) tags.push(['foto', "Met foto's"]);
      if (st.nieuw) tags.push(['nieuw', 'Nieuw binnen']);
      if (st.btw) tags.push(['btw', 'BTW-auto']);
      actief.innerHTML = tags.map(function (t) { return '<button type="button" data-weg="' + t[0] + '" aria-label="Filter ' + t[1].replace(/"/g, '') + ' weghalen">' + t[1] + x + '</button>'; }).join('');
      wisKnoppen.forEach(function (w) { if (w.closest('.fp-status')) w.hidden = !tags.length; });
      if (aantalBol) aantalBol.textContent = tags.length ? tags.length : '';
      $$('select[data-f]', paneel).forEach(function (s) { s.classList.toggle('gekozen', !!s.value); });
      if (schrijfUrl && history.replaceState) {
        var q = new URLSearchParams();
        ['zoek', 'carrosserie', 'prijs', 'jaar', 'km'].forEach(function (k) { if (st[k]) q.set(k, st[k]); });
        if (st.model !== 'alle') q.set('model', st.model);
        if (st.kleur.length) q.set('kleur', st.kleur.join(','));
        ['foto', 'nieuw', 'btw'].forEach(function (k) { if (st[k]) q.set(k, '1'); });
        if (st.sort !== 'volgorde') q.set('sort', st.sort);
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
      }
    };
    var zetBediening = function () {
      $$('[data-model-chip]', paneel).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-model-chip') === st.model ? 'true' : 'false'); });
      $$('[data-kleur-chip]', paneel).forEach(function (b) { b.setAttribute('aria-pressed', st.kleur.indexOf(b.getAttribute('data-kleur-chip')) > -1 ? 'true' : 'false'); });
      $$('[data-f]', paneel).forEach(function (el) {
        var k = el.getAttribute('data-f');
        if (el.type === 'checkbox') el.checked = !!st[k]; else el.value = st[k] || '';
      });
      var so = $('[data-sorteer]', paneel); if (so) so.value = st.sort;
    };
    /* startstand uit de adresbalk */
    var q = new URLSearchParams(location.search);
    ['zoek', 'carrosserie', 'prijs', 'jaar', 'km'].forEach(function (k) { if (q.get(k)) st[k] = q.get(k); });
    if (q.get('model')) st.model = q.get('model');
    if (q.get('kleur')) st.kleur = q.get('kleur').split(',');
    ['foto', 'nieuw', 'btw'].forEach(function (k) { st[k] = q.get(k) === '1'; });
    if (q.get('sort')) st.sort = q.get('sort');
    zetBediening();
    toepassen(false);

    $$('[data-model-chip]', paneel).forEach(function (b) { b.addEventListener('click', function () { st.model = b.getAttribute('data-model-chip'); zetBediening(); toepassen(true); }); });
    $$('[data-kleur-chip]', paneel).forEach(function (b) { b.addEventListener('click', function () {
      var c = b.getAttribute('data-kleur-chip'), i = st.kleur.indexOf(c);
      if (i > -1) st.kleur.splice(i, 1); else st.kleur.push(c);
      zetBediening(); toepassen(true);
    }); });
    $$('[data-f]', paneel).forEach(function (el) {
      var k = el.getAttribute('data-f');
      el.addEventListener(el.type === 'search' ? 'input' : 'change', function () {
        st[k] = el.type === 'checkbox' ? el.checked : (k === 'zoek' ? el.value.trim().toLowerCase() : el.value);
        toepassen(true);
      });
    });
    var so = $('[data-sorteer]', paneel);
    if (so) so.addEventListener('change', function () { st.sort = so.value; toepassen(true); });
    actief.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-weg]'); if (!b) return;
      var k = b.getAttribute('data-weg');
      if (k.indexOf('kleur:') === 0) st.kleur.splice(st.kleur.indexOf(k.slice(6)), 1);
      else if (k === 'model') st.model = 'alle';
      else if (k === 'foto' || k === 'nieuw' || k === 'btw') st[k] = false;
      else st[k] = '';
      zetBediening(); toepassen(true);
    });
    wisKnoppen.forEach(function (w) { w.addEventListener('click', function () {
      st = { zoek: '', model: 'alle', carrosserie: '', prijs: '', jaar: '', km: '', kleur: [], foto: false, nieuw: false, btw: false, sort: st.sort };
      zetBediening(); toepassen(true);
    }); });
    var meer = $('[data-fp-meer]', paneel), uit = $('#fp-uitgebreid');
    if (meer && uit) meer.addEventListener('click', function () {
      var open = meer.getAttribute('aria-expanded') !== 'true';
      meer.setAttribute('aria-expanded', open ? 'true' : 'false');
      uit.classList.toggle('open', open);
    });
  }

  /* ---------- galerij op de autopagina ---------- */
  var galerij = $('[data-galerij]');
  if (galerij) {
    var duimen = $$('[data-foto]', galerij);
    var paden = duimen.length ? duimen.map(function (d) { return d.getAttribute('data-foto'); }) : [];
    var hoofd = $('[data-hoofdbeeld]', galerij);
    var fotoTeller = $('[data-fototeller]', galerij);
    var bak = $('[data-lichtbak]');
    var bakImg = bak && $('[data-lichtbak-img]', bak);
    var bakTeller = bak && $('[data-lichtbak-teller]', bak);
    var titel = hoofd ? hoofd.alt.replace(/, foto .*/, '') : '';
    var nu = 0;
    var toon = function (i) {
      if (!paden.length) return;
      nu = (i + paden.length) % paden.length;
      var p = paden[nu];
      hoofd.srcset = p + '-640.webp 640w, ' + p + '-1024.webp 1024w';
      hoofd.src = p + '-1024.webp';
      hoofd.alt = titel + ', foto ' + (nu + 1) + ' van ' + paden.length;
      if (fotoTeller) fotoTeller.textContent = (nu + 1) + ' / ' + paden.length;
      duimen.forEach(function (d, n) { if (n === nu) { d.setAttribute('aria-current', 'true'); d.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: kalm ? 'auto' : 'smooth' }); } else d.removeAttribute('aria-current'); });
      if (bakImg) { bakImg.src = p + '-1024.webp'; bakImg.alt = hoofd.alt; bakTeller.textContent = (nu + 1) + ' / ' + paden.length; }
      // volgende foto alvast laden
      var vooruit = new Image(); vooruit.src = paden[(nu + 1) % paden.length] + '-1024.webp';
    };
    duimen.forEach(function (d, n) { d.addEventListener('click', function () { toon(n); }); });
    $$('[data-stap]', galerij).forEach(function (b) { b.addEventListener('click', function () { toon(nu + Number(b.getAttribute('data-stap'))); }); });
    if (bak) {
      $$('[data-stap]', bak).forEach(function (b) { b.addEventListener('click', function () { toon(nu + Number(b.getAttribute('data-stap'))); }); });
      if (paden.length < 2) $$('.galerij-pijlen', bak).forEach(function (p) { p.hidden = true; });
      var groot = $('[data-groot]', galerij);
      if (groot && bak.showModal) groot.addEventListener('click', function () { bak.showModal(); });
      $('[data-sluit]', bak).addEventListener('click', function () { bak.close(); });
      bak.addEventListener('click', function (ev) { if (ev.target === bak) bak.close(); });
    }
    document.addEventListener('keydown', function (ev) {
      if (!paden.length) return;
      if (ev.target.closest && ev.target.closest('input, textarea, select')) return;
      if (ev.key === 'ArrowRight') toon(nu + 1);
      if (ev.key === 'ArrowLeft') toon(nu - 1);
    });
    // vegen op touch
    var startX = null;
    var vlak = $('.galerij-hoofd', galerij);
    [vlak, bak].forEach(function (el) {
      if (!el) return;
      el.addEventListener('touchstart', function (ev) { startX = ev.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchend', function (ev) {
        if (startX === null) return;
        var dx = ev.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 45) toon(nu + (dx < 0 ? 1 : -1));
        startX = null;
      }, { passive: true });
    });
  }

  /* ---------- knoppen die een keuze in het formulier zetten ---------- */
  $$('[data-kies]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = $('input[name="type"][value="' + a.getAttribute('data-kies') + '"]');
      if (r) r.checked = true;
    });
  });
  if (/#afspraak|#aanvraag/.test(location.hash)) {
    var r0 = $('input[name="type"][value="bezichtiging"]');
    if (r0) r0.checked = true;
  }

  /* ---------- formulieren (powered by Mettafel) ---------- */
  $$('[data-formulier]').forEach(function (form) {
    var soort = form.getAttribute('data-formulier');
    var schakel = $('[data-inruil-schakel]', form);
    var inruil = $('[data-inruil]', form);
    if (schakel && inruil) schakel.addEventListener('change', function () { inruil.hidden = !schakel.checked; });
    var bevestiging = form.parentNode.querySelector('[data-bevestiging]');

    var fout = function (veld, tekst) {
      var wrap = veld.closest('.veld');
      if (!wrap) return;
      wrap.classList.add('mis');
      var m = $('.fout', wrap);
      if (!m) { m = document.createElement('span'); m.className = 'fout'; m.id = veld.id + '-fout'; wrap.appendChild(m); }
      m.textContent = tekst;
      veld.setAttribute('aria-invalid', 'true');
      veld.setAttribute('aria-describedby', m.id);
    };
    var wis = function (veld) {
      var wrap = veld.closest('.veld');
      if (!wrap) return;
      wrap.classList.remove('mis');
      var m = $('.fout', wrap); if (m) m.remove();
      veld.removeAttribute('aria-invalid'); veld.removeAttribute('aria-describedby');
    };
    $$('input, textarea, select', form).forEach(function (v) { v.addEventListener('input', function () { wis(v); }); });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var eerste = null;
      $$('[required]', form).forEach(function (v) {
        wis(v);
        if (!v.value.trim()) { fout(v, v.name === 'telefoon' ? 'Vul je telefoonnummer in, dan kan Roel je bellen.' : v.name === 'naam' ? 'Vul je naam in.' : 'Vul dit veld in.'); eerste = eerste || v; }
      });
      var tel = form.elements.telefoon;
      if (tel && tel.value.trim() && tel.value.replace(/\D/g, '').length < 9) { fout(tel, 'Dit telefoonnummer lijkt niet compleet.'); eerste = eerste || tel; }
      var mail = form.elements.email;
      if (mail && mail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) { fout(mail, 'Dit e-mailadres klopt nog niet helemaal.'); eerste = eerste || mail; }
      if (eerste) { eerste.focus(); return; }

      var data = {};
      new FormData(form).forEach(function (w, k) { if (String(w).trim()) data[k] = String(w).trim(); });
      if (!data.inruil) { delete data.inruil_auto; delete data.inruil_bouwjaar; delete data.inruil_km; }
      data.pagina = data.pagina || location.pathname.split('/').pop() || 'index.html';
      var knop = $('button[type="submit"]', form);
      var knopTekst = $('span', knop);
      var oud = knopTekst.textContent;
      knop.disabled = true; knopTekst.textContent = 'Even geduld...';

      var klaar = function (ref) {
        form.hidden = true;
        if (bevestiging) {
          $('[data-ref]', bevestiging).textContent = ref;
          bevestiging.hidden = false;
          bevestiging.focus();
        }
      };
      // zonder server (bijvoorbeeld een statische host) opent de mail met alles al ingevuld
      var perMail = function () {
        var regels = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
        var onderwerp = (soort === 'zoekopdracht' ? 'Zoekopdracht: ' + (data.gezocht || '') : (data.type || 'Aanvraag') + (data.auto ? ': ' + data.auto : '')).slice(0, 120);
        location.href = 'mailto:info@hoefnagels.nu?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels);
        knop.disabled = false; knopTekst.textContent = oud;
        klaar('via je mailprogramma');
      };
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return { ok: false, geenServer: true }; }).then(function (j) { j.status = r.status; return j; }); })
        .then(function (j) {
          if (j.ok) { klaar(j.id); return; }
          if (j.geenServer || j.status === 404 || j.status === 405) { perMail(); return; }
          knop.disabled = false; knopTekst.textContent = oud;
          alert(j.fout || 'Versturen lukte niet. Bel ons gerust op 06 31 99 19 91.');
        })
        .catch(perMail);
    });
  });

  /* ---------- archief verkochte auto's ---------- */
  var archief = $('[data-archief]');
  if (archief) {
    var items = $$('li', archief);
    var zoek = $('[data-archief-zoek]');
    var aTeller = $('[data-archief-teller]');
    var leeg = $('[data-archief-leeg]');
    var meer = $('[data-archief-meer]');
    var PER = 48;
    var getoond = PER;
    var merk = 'alle';
    var q = '';
    var params = new URLSearchParams(location.search);
    if (params.get('merk')) merk = params.get('merk');
    var filterArchief = function () {
      var treffers = items.filter(function (li) {
        var b = li.firstElementChild;
        return (merk === 'alle' || b.getAttribute('data-merk') === merk) && (!q || b.getAttribute('data-zoek').indexOf(q) !== -1);
      });
      items.forEach(function (li) { li.hidden = true; });
      treffers.forEach(function (li, i) { li.hidden = i >= getoond; });
      aTeller.textContent = treffers.length + (treffers.length === 1 ? ' auto' : " auto's");
      leeg.hidden = treffers.length > 0;
      meer.hidden = treffers.length <= getoond;
      $$('[data-merk]').forEach(function (x) { if (x.tagName === 'BUTTON' && !x.classList.contains('archief-kaart')) x.setAttribute('aria-pressed', x.getAttribute('data-merk') === merk ? 'true' : 'false'); });
    };
    $$('.chips [data-merk]').forEach(function (b) {
      b.addEventListener('click', function () { merk = b.getAttribute('data-merk'); getoond = PER; filterArchief(); });
    });
    var wacht;
    zoek.addEventListener('input', function () { clearTimeout(wacht); wacht = setTimeout(function () { q = zoek.value.trim().toLowerCase(); getoond = PER; filterArchief(); }, 140); });
    meer.addEventListener('click', function () { getoond += PER; filterArchief(); });
    filterArchief();

    // detailvenster
    var venster = $('[data-venster]');
    var detail = null;
    var laadDetail = function () {
      if (detail) return Promise.resolve(detail);
      return fetch('assets/data/verkocht.json').then(function (r) { return r.json(); }).then(function (j) { detail = j; return j; });
    };
    var tekst = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
    var open = function (slug, knop) {
      laadDetail().then(function (d) {
        var c = d[slug];
        if (!c || !venster.showModal) return;
        var vImg = $('[data-venster-img]', venster);
        vImg.parentNode.hidden = !c.f;
        if (c.f) { vImg.src = c.f + '-640.webp'; vImg.alt = c.t; }
        $('[data-venster-titel]', venster).textContent = c.t;
        $('[data-venster-uitvoering]', venster).textContent = c.u;
        $('[data-venster-specs]', venster).innerHTML = c.s.map(function (s) { return '<div><dt>' + tekst(s[0]) + '</dt><dd>' + tekst(s[1]) + '</dd></div>'; }).join('');
        $('[data-venster-tekst]', venster).innerHTML = c.b.alineas.map(function (a) { return '<p>' + tekst(a) + '</p>'; }).join('') + (c.b.punten.length ? '<ul class="lijst-punten">' + c.b.punten.map(function (p) { return '<li>' + tekst(p) + '</li>'; }).join('') + '</ul>' : '');
        var oBlok = $('[data-venster-opties-blok]', venster);
        oBlok.hidden = !c.o.length;
        oBlok.open = false;
        $('[data-venster-opties-kop]', venster).textContent = c.o.length + ' opties';
        $('[data-venster-opties]', venster).innerHTML = c.o.map(function (o) { return '<li>' + tekst(o) + '</li>'; }).join('');
        $('[data-venster-zoek]', venster).href = 'zoekopdracht.html?auto=' + encodeURIComponent(c.t);
        venster.showModal();
        venster.terug = knop;
        $('.venster', venster).scrollTop = 0;
      });
    };
    archief.addEventListener('click', function (ev) {
      var b = ev.target.closest('.archief-kaart');
      if (b) open(b.getAttribute('data-slug'), b);
    });
    $('[data-sluit]', venster).addEventListener('click', function () { venster.close(); });
    venster.addEventListener('click', function (ev) { if (ev.target === venster) venster.close(); });
    venster.addEventListener('close', function () { if (venster.terug) venster.terug.focus(); });
    if (location.hash.length > 1) {
      var slug = decodeURIComponent(location.hash.slice(1));
      var doel = document.getElementById(slug);
      if (doel && doel.classList.contains('archief-kaart')) {
        var li = doel.parentNode; li.hidden = false;
        open(slug, doel);
      }
    }
  }

  /* zoekopdracht vooraf invullen vanuit het archief */
  var gezocht = $('#zk-auto');
  if (gezocht) {
    var a = new URLSearchParams(location.search).get('auto');
    if (a) gezocht.value = a;
  }
})();
