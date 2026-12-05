/* My Pilates: interactie bovenop motion.js. Alles fail-open. */
(function () {
  'use strict';
  var html = document.documentElement;
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kalm) html.classList.add('kalm');
  var WA = '31651242353';

  /* ---------- melding voor knoppen naar pagina's die nog volgen ---------- */
  var melding = document.querySelector('[data-melding]');
  var meldTimer;
  function meld(t) {
    if (!melding) return;
    melding.textContent = t; melding.hidden = false;
    clearTimeout(meldTimer);
    meldTimer = setTimeout(function () { melding.hidden = true; }, 3200);
  }
  document.querySelectorAll('[data-later]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); meld('Deze pagina volgt in het volledige ontwerp.'); });
  });

  /* ---------- hero-film: pauzeerknop, en stil bij minder beweging ---------- */
  var film = document.querySelector('[data-herovideo]');
  var filmKnop = document.querySelector('[data-filmknop]');
  if (film && filmKnop) {
    var zet = function (pauze) {
      filmKnop.setAttribute('aria-pressed', String(pauze));
      filmKnop.setAttribute('aria-label', pauze ? 'Film afspelen' : 'Film pauzeren');
      if (pauze) film.pause(); else { var p = film.play(); if (p && p.catch) p.catch(function () {}); }
    };
    if (kalm) zet(true);
    filmKnop.addEventListener('click', function () { zet(filmKnop.getAttribute('aria-pressed') !== 'true'); });
  }

  /* ---------- de wervelkolom die rechtop komt ---------- */
  var les = document.querySelector('[data-les]');
  var svg = document.querySelector('[data-rug]');
  if (les && svg) {
    var NS = 'http://www.w3.org/2000/svg';
    var groep = svg.querySelector('[data-wervels]');
    var N = 24;
    var wervels = [];
    for (var i = 0; i < N; i++) {
      var r = document.createElementNS(NS, 'rect');
      var t = i / (N - 1);
      var w = 30 + 30 * Math.pow(t, 1.2);
      var h = 9 + 8 * t;
      r.setAttribute('width', w.toFixed(1));
      r.setAttribute('height', h.toFixed(1));
      r.setAttribute('x', (-w / 2).toFixed(1));
      r.setAttribute('y', (-h / 2).toFixed(1));
      r.setAttribute('rx', (h / 2).toFixed(1));
      r.setAttribute('class', 'wervel');
      groep.appendChild(r);
      wervels.push({ el: r, t: t });
    }
    var bekken = document.createElementNS(NS, 'path');
    bekken.setAttribute('d', 'M-38 0 Q0 -14 38 0 L22 46 Q0 62 -22 46 Z');
    bekken.setAttribute('class', 'wervel bekken');
    groep.appendChild(bekken);

    var fases = les.querySelectorAll('[data-fases] li');
    var quote = les.querySelector('[data-rugquote]');
    var kleur = function (t, actief) {
      /* van roze (nek) naar pruim (onderrug); de actieve fase licht magenta op */
      if (actief) return '#e64783';
      var a = [252, 160, 201], b = [103, 48, 101];
      return 'rgb(' + a.map(function (v, k) { return Math.round(v + (b[k] - v) * t); }).join(',') + ')';
    };
    var vorige = -1;
    var teken = function (p) {
      var krom = 1 - p;
      var fase = Math.min(4, Math.floor(p * 5 + 0.0001));
      var punten = wervels.map(function (wv) {
        var t = wv.t;
        var x = 150 + krom * (-62 * Math.sin(Math.PI * t) + 70 * Math.pow(1 - t, 3));
        var y = 50 + krom * 46 + t * 470 * (1 - 0.1 * krom);
        return [x, y];
      });
      wervels.forEach(function (wv, i) {
        var a = punten[Math.max(0, i - 1)], b = punten[Math.min(N - 1, i + 1)];
        var hoek = Math.atan2(b[0] - a[0], b[1] - a[1]) * -180 / Math.PI;
        wv.el.setAttribute('transform', 'translate(' + punten[i][0].toFixed(1) + ' ' + punten[i][1].toFixed(1) + ') rotate(' + hoek.toFixed(1) + ')');
        var actief = Math.floor(wv.t * 4.999) === fase;
        wv.el.setAttribute('fill', kleur(wv.t, actief && p < 0.985));
      });
      var laatste = punten[N - 1];
      bekken.setAttribute('transform', 'translate(' + laatste[0].toFixed(1) + ' ' + (laatste[1] + 22).toFixed(1) + ') rotate(' + (krom * 10).toFixed(1) + ')');
      bekken.setAttribute('fill', '#673065');
      svg.classList.toggle('recht', p > 0.97);
      if (quote) quote.classList.toggle('zichtbaar', p > 0.9);
      if (fase !== vorige) {
        vorige = fase;
        fases.forEach(function (li, i) { li.classList.toggle('actief', i === fase); });
      }
    };

    if (kalm) {
      teken(1);
      fases.forEach(function (li) { li.classList.add('actief'); });
    } else {
      var bezig = false;
      var meet = function () {
        bezig = false;
        var rr = les.getBoundingClientRect();
        var vh = window.innerHeight;
        var p;
        if (rr.height > vh * 1.5) p = -rr.top / (rr.height - vh);          /* vastgepind (desktop) */
        else p = (vh * 0.7 - rr.top) / (rr.height * 0.85);                 /* meescrollend (mobiel) */
        teken(Math.max(0, Math.min(1, p)));
      };
      var vraag = function () { if (!bezig) { bezig = true; requestAnimationFrame(meet); } };
      window.addEventListener('scroll', vraag, { passive: true });
      window.addEventListener('resize', vraag, { passive: true });
      meet();
    }
  }

  /* ---------- rooster: tik op een les vult de proefles-aanvraag ---------- */
  var lesVeld = document.querySelector('[data-lesveld]');
  document.querySelectorAll('[data-les]').forEach(function (chip) {
    if (chip.tagName !== 'BUTTON') return;
    chip.addEventListener('click', function () {
      document.querySelectorAll('.les-chip.gekozen').forEach(function (c) { c.classList.remove('gekozen'); });
      chip.classList.add('gekozen');
      if (lesVeld) lesVeld.value = chip.dataset.les;
      var doel = document.getElementById('proefles');
      if (doel) doel.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth' });
      setTimeout(function () { var n = document.getElementById('pf-naam'); if (n) n.focus({ preventScroll: true }); }, kalm ? 0 : 700);
    });
  });

  /* ---------- proefles-formulier: bericht staat klaar in WhatsApp ---------- */
  var form = document.querySelector('[data-proefform]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var naam = form.naam.value.trim();
      var veld = form.naam.closest('.veld');
      var fout = veld.querySelector('.veld-fout');
      if (!naam) { veld.classList.add('fout'); fout.hidden = false; form.naam.focus(); return; }
      veld.classList.remove('fout'); fout.hidden = true;
      var regels = ['Hoi Marion, ik ben ' + naam + ' en ik wil graag een gratis proefles doen.'];
      regels.push(form.les.value ? 'Mijn voorkeur: ' + form.les.value + '.' : 'Welke les raad je me aan?');
      if (form.noot.value.trim()) regels.push('Goed om te weten: ' + form.noot.value.trim());
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(regels.join('\n')), '_blank', 'noopener');
      meld('Je bericht staat klaar in WhatsApp. Verstuur het daar.');
    });
  }

  /* ---------- video's: YouTube pas laden na een klik ---------- */
  var venster = document.querySelector('[data-videovenster]');
  var kader = document.querySelector('[data-vvkader]');
  if (venster && kader && typeof venster.showModal === 'function') {
    document.querySelectorAll('[data-yt]').forEach(function (k) {
      k.addEventListener('click', function () {
        kader.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + k.dataset.yt + '?autoplay=1&rel=0" title="' + k.textContent.trim() + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
        venster.showModal();
        if (film && !film.paused) film.pause();
      });
    });
    var dicht = function () { venster.close(); };
    document.querySelector('[data-vvsluit]').addEventListener('click', dicht);
    venster.addEventListener('click', function (e) { if (e.target === venster) dicht(); });
    venster.addEventListener('close', function () {
      kader.innerHTML = '';
      if (film && filmKnop && filmKnop.getAttribute('aria-pressed') !== 'true') { var p = film.play(); if (p && p.catch) p.catch(function () {}); }
    });
  } else {
    document.querySelectorAll('[data-yt]').forEach(function (k) {
      k.addEventListener('click', function () { window.open('https://www.youtube.com/watch?v=' + k.dataset.yt, '_blank', 'noopener'); });
    });
  }

  /* ---------- reviews op mobiel: pijlen (alleen als ze zichtbaar zijn) ---------- */
  var rij = document.querySelector('[data-reviewrij]');
  document.querySelectorAll('[data-schuif]').forEach(function (k) {
    k.addEventListener('click', function () {
      if (rij) rij.scrollBy({ left: +k.dataset.schuif * rij.clientWidth * 0.85, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- WhatsApp-widget ---------- */
  var wa = document.querySelector('[data-wa]');
  if (wa) {
    var kaart = wa.querySelector('.wa-kaart');
    var knop = wa.querySelector('[data-waknop]');
    var open = function (o) { kaart.hidden = !o; knop.setAttribute('aria-expanded', String(o)); };
    knop.addEventListener('click', function () { open(kaart.hidden); });
    wa.querySelector('[data-wasluit]').addEventListener('click', function () { open(false); knop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !kaart.hidden) open(false); });
  }
})();
