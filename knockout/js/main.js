/* Site-eigen gedrag bovenop motion.js. Alles fail-open: zonder JavaScript
   staat het rooster, de tekst en de poster van elke video er gewoon. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Engelse homepage (en/): zelfde rooster, Engelse woorden */
  var EN = document.documentElement.lang === 'en';
  var dagen = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var LES_EN = { 'Boksen': 'Boxing', 'Boksen no sparring': 'Boxing, no sparring', 'Bokszak': 'Heavy bag', 'Jeugd boksen': 'Youth boxing', 'Ladies boksen': 'Ladies boxing', 'Rox vrij': 'Rox open training', 'Thursday Terror Rox (vrij)': 'Thursday Terror Rox (open training)', 'Wedstrijdteam': 'Competition team' };
  var lesNaam = function (n) { return EN ? (LES_EN[n] || n) : n; };

  /* ---------- volgende groepsles in de hero ---------- */
  var rooster = [];
  try { rooster = JSON.parse(document.body.getAttribute('data-rooster') || '[]'); } catch (e) { rooster = []; }
  function min(t) { var d = t.split(':'); return +d[0] * 60 + +d[1]; }
  var chip = document.querySelector('[data-volgende-les] .tekst');
  if (chip && rooster.length) {
    var nu = new Date(), dag = nu.getDay(), m = nu.getHours() * 60 + nu.getMinutes();
    var beste = null;
    for (var i = 0; i < 8 && !beste; i++) {
      var d = (dag + i) % 7;
      rooster.filter(function (r) { return r.d === d; }).forEach(function (r) {
        if (beste) return;
        if (i === 0 && m >= min(r.e)) return;
        beste = { r: r, i: i, bezig: i === 0 && m >= min(r.s) };
      });
    }
    if (beste) {
      var wanneer = beste.i === 0 ? (EN ? 'today' : 'vandaag') : beste.i === 1 ? (EN ? 'tomorrow' : 'morgen') : dagen[beste.r.d];
      if (EN) chip.textContent = beste.bezig ? 'On now: ' + lesNaam(beste.r.les) + ', until ' + beste.r.e : 'Next class: ' + wanneer + ' ' + beste.r.s + ', ' + lesNaam(beste.r.les);
      else chip.textContent = beste.bezig
        ? 'Nu bezig: ' + beste.r.les + ', tot ' + beste.r.e
        : 'Volgende les: ' + wanneer + ' ' + beste.r.s + ', ' + beste.r.les.toLowerCase();
    }
  }
  document.querySelectorAll('.dag[data-dag="' + new Date().getDay() + '"], tr[data-dag="' + new Date().getDay() + '"]').forEach(function (el) { el.classList.add('vandaag'); });

  /* ---------- hero-video: kleinere versie op smalle schermen ---------- */
  var hv = document.querySelector('.hero video');
  if (hv) {
    if (kalm) { hv.removeAttribute('autoplay'); hv.pause(); }
    else if (window.matchMedia('(max-width: 860px)').matches && hv.dataset.bronKlein) {
      hv.src = hv.dataset.bronKlein; hv.play().catch(function () {});
    }
  }

  /* ---------- collagevideo's spelen alleen in beeld ---------- */
  var vids = document.querySelectorAll('video[data-speel]');
  if (vids.length && 'IntersectionObserver' in window && !kalm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(function () {}); } else { v.pause(); }
      });
    }, { threshold: .2 });
    vids.forEach(function (v) { io.observe(v); });
  }

  /* ---------- manifest: woorden lichten op terwijl je scrolt ---------- */
  var q = document.querySelector('[data-woorden]');
  if (q && !kalm) {
    var woorden = [];
    [].slice.call(q.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { q.insertBefore(document.createTextNode(w), n); return; }
          var s = document.createElement('span'); s.textContent = w; q.insertBefore(s, n); woorden.push(s);
        });
        q.removeChild(n);
      } else if (n.nodeType === 1) {
        var tekst = n.textContent; n.textContent = '';
        tekst.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { n.appendChild(document.createTextNode(w)); return; }
          var s = document.createElement('span'); s.className = 'accent'; s.textContent = w; n.appendChild(s); woorden.push(s);
        });
        n.classList.remove('accent');
      }
    });
    var tik = false;
    var update = function () {
      tik = false;
      var r = q.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .55)));
      var n = Math.round(p * woorden.length);
      woorden.forEach(function (w, i) { w.classList.toggle('aan', i < n); });
    };
    window.addEventListener('scroll', function () { if (!tik) { tik = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  } else if (q) {
    q.querySelectorAll('span').forEach(function (s) { s.classList.add('aan'); });
  }

  /* ---------- reviewcarrousel ---------- */
  var car = document.querySelector('[data-carrousel]');
  if (car) {
    var stap = function (r) { var k = car.firstElementChild; car.scrollBy({ left: r * (k ? k.getBoundingClientRect().width + 16 : 300), behavior: 'smooth' }); };
    var v = document.querySelector('[data-vorige]'), n2 = document.querySelector('[data-volgende]');
    if (v) v.addEventListener('click', function () { stap(-1); });
    if (n2) n2.addEventListener('click', function () { stap(1); });
  }

  /* ---------- proefles-formulier: bericht klaarzetten in WhatsApp of mail ---------- */
  var f = document.querySelector('[data-intake]');
  if (f) {
    var maak = function () {
      var regels = ['Hoi Knockout, ik wil graag een gratis proefles.', ''];
      f.querySelectorAll('input, select, textarea').forEach(function (el) {
        var v = (el.value || '').trim();
        var lab = f.querySelector('label[for="' + el.id + '"]');
        if (v && lab) regels.push(lab.textContent.trim() + ': ' + v);
      });
      return encodeURIComponent(regels.join('\n'));
    };
    var check = function () {
      var ok = true;
      ['naam', 'telefoon'].forEach(function (n) {
        var el = f.elements[n], fout = f.querySelector('[data-fout="' + n + '"]');
        var goed = !!el.value.trim();
        if (fout) fout.hidden = goed;
        el.setAttribute('aria-invalid', goed ? 'false' : 'true');
        if (!goed) ok = false;
      });
      return ok;
    };
    var klaar = function () { f.hidden = true; var b = document.querySelector('[data-bedankt]'); if (b) b.hidden = false; };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!check()) return;
      window.location.href = 'mailto:boxingclubknockout@gmail.com?subject=' + encodeURIComponent('Proefles aanvragen') + '&body=' + maak();
      klaar();
    });
    var wa = f.querySelector('[data-wa]');
    if (wa) wa.addEventListener('click', function () {
      if (!check()) return;
      window.open('https://wa.me/31648755585?text=' + maak(), '_blank', 'noopener');
      klaar();
    });
  }
})();
