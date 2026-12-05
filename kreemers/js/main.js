/* Stucadoorsbedrijf Kreemers · "De perfecte streek"
   Vanilla JS: interactieve wand, voor/na-vergelijking, reveals, nav. */
(function () {
  'use strict';

  var doc = document.documentElement;
  // Vastleg-modus: geautomatiseerde browsers / verborgen tabs krijgen de eindtoestand
  var vastleggen = navigator.webdriver || document.visibilityState === 'hidden';
  if (vastleggen) {
    doc.classList.add('capture');
    // Achtergrondtab: zodra de bezoeker het tabblad opent, vers booten mét animaties
    if (!navigator.webdriver) {
      document.addEventListener('visibilitychange', function wakker() {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', wakker);
        location.reload();
      });
    }
  }
  var rustig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- helpers ---------- */
  function elk(sel, fn) { document.querySelectorAll(sel).forEach(fn); }

  /* ---------- header ---------- */
  var kop = document.querySelector('.kop');
  var vorigeY = 0;
  function kopUpdate() {
    var y = window.scrollY;
    kop.classList.toggle('is-vast', y > 40);
    kop.classList.toggle('is-weg', y > 320 && y > vorigeY && !document.body.classList.contains('menu-open'));
    vorigeY = y;
  }
  if (kop) { window.addEventListener('scroll', kopUpdate, { passive: true }); kopUpdate(); }

  var menuknop = document.querySelector('.menuknop');
  if (menuknop) {
    menuknop.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      menuknop.setAttribute('aria-expanded', open);
      document.querySelectorAll('.doek nav a').forEach(function (a, i) {
        a.style.transitionDelay = open ? (0.08 + i * 0.05) + 's' : '0s';
      });
    });
    elk('.doek a', function (a) { a.addEventListener('click', function () { document.body.classList.remove('menu-open'); menuknop.setAttribute('aria-expanded', 'false'); }); });
  }

  /* ---------- reveals ---------- */
  if ('IntersectionObserver' in window && !vastleggen) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-zichtbaar'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    elk('.onthul, .onthul--veeg, .heeft-streek', function (el) { io.observe(el); });
    // Vangnet: wat bij laden al in beeld staat mag nooit onzichtbaar blijven
    var vangnet = function () {
      elk('.onthul, .onthul--veeg, .heeft-streek', function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-zichtbaar');
      });
    };
    setTimeout(vangnet, 900);
    window.addEventListener('load', function () { setTimeout(vangnet, 300); });
  } else {
    elk('.onthul, .onthul--veeg, .heeft-streek', function (el) { el.classList.add('is-zichtbaar'); });
  }

  /* ---------- reviewlint: baan verdubbelen voor naadloze loop ---------- */
  elk('.lint-baan', function (baan) { baan.innerHTML += baan.innerHTML; });

  /* ---------- textuur-generator (hero-wand) ---------- */
  function ruis(ctx, w, h, sterkte, korrel) {
    var klein = document.createElement('canvas');
    var kw = Math.max(2, Math.round(w / korrel)), kh = Math.max(2, Math.round(h / korrel));
    klein.width = kw; klein.height = kh;
    var kctx = klein.getContext('2d');
    var beeld = kctx.createImageData(kw, kh);
    for (var i = 0; i < beeld.data.length; i += 4) {
      var v = 128 + (Math.random() - 0.5) * 255;
      beeld.data[i] = beeld.data[i + 1] = beeld.data[i + 2] = v;
      beeld.data[i + 3] = Math.random() * sterkte * 255;
    }
    kctx.putImageData(beeld, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = korrel > 2;
    ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(klein, 0, 0, w, h);
    ctx.restore();
  }
  function troffelsporen(ctx, w, h, n, breed, alpha) {
    for (var i = 0; i < n; i++) {
      var x = Math.random() * w, y = Math.random() * h;
      var lengte = (0.25 + Math.random() * 0.5) * w;
      var hoek = (Math.random() - 0.5) * 0.9 + (Math.random() < 0.5 ? 0 : Math.PI / 2);
      var licht = Math.random() < 0.5;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(hoek);
      var grad = ctx.createLinearGradient(0, -breed, 0, breed);
      var kleur = licht ? '255,255,255' : '112,108,100';
      grad.addColorStop(0, 'rgba(' + kleur + ',0)');
      grad.addColorStop(0.5, 'rgba(' + kleur + ',' + alpha + ')');
      grad.addColorStop(1, 'rgba(' + kleur + ',0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, lengte / 2, breed * (0.5 + Math.random() * 0.6), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  function basisvlak(ctx, w, h, boven, onder) {
    var g = ctx.createLinearGradient(0, 0, w * 0.25, h);
    g.addColorStop(0, boven); g.addColorStop(1, onder);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  function glans(ctx, w, h, alpha) {
    var g = ctx.createLinearGradient(0, 0, w, h * 0.9);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.45, 'rgba(255,255,255,' + alpha + ')');
    g.addColorStop(0.6, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }

  function maakRuw(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    basisvlak(ctx, w, h, '#DCD7CB', '#C6C0B1');
    troffelsporen(ctx, w, h, 38, h * 0.06, 0.1);
    ruis(ctx, w, h, 0.42, 2);
    ruis(ctx, w, h, 0.26, 7);
    return c;
  }
  function maakGlad(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    basisvlak(ctx, w, h, '#FDFCFA', '#F0EEE8');
    troffelsporen(ctx, w, h, 8, h * 0.12, 0.025);
    ruis(ctx, w, h, 0.08, 4);
    glans(ctx, w, h, 0.14);
    return c;
  }

  /* ---------- hero: de wand die je gladstrijkt ---------- */
  var held = document.querySelector('.held');
  var wandCv = document.getElementById('wand');
  if (held && wandCv) {
    var wctx = wandCv.getContext('2d');
    var W, H, ruwLaag, gladLaag, masker, mctx, mengsel, gctx, kwast;
    var vlak = 0.5; // schaal van maskerresolutie
    var laatste = null, vuil = true, klaarGemeld = false;
    var status = document.getElementById('wandStatus');

    function bouwKwast(r) {
      var c = document.createElement('canvas'); c.width = c.height = r * 2;
      var x = c.getContext('2d');
      var g = x.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.65, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2);
      return c;
    }

    function wandMaat() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      W = wandCv.width = Math.round(held.clientWidth * dpr * 0.75);
      H = wandCv.height = Math.round(held.clientHeight * dpr * 0.75);
      wandCv.style.width = '100%'; wandCv.style.height = '100%';
      ruwLaag = maakRuw(W, H);
      gladLaag = maakGlad(W, H);
      masker = document.createElement('canvas');
      masker.width = Math.round(W * vlak); masker.height = Math.round(H * vlak);
      mctx = masker.getContext('2d');
      mengsel = document.createElement('canvas'); mengsel.width = W; mengsel.height = H;
      gctx = mengsel.getContext('2d');
      kwast = bouwKwast(Math.round(H * vlak * 0.16));
      laatste = null;
      if (vastleggen || rustig) {
        // eindtoestand: vrijwel volledig strak
        mctx.fillStyle = '#fff'; mctx.fillRect(0, 0, masker.width, masker.height);
      } else {
        beginStreken();
      }
      vuil = true;
    }

    function teken() {
      if (vuil) {
        gctx.clearRect(0, 0, W, H);
        gctx.drawImage(gladLaag, 0, 0);
        gctx.globalCompositeOperation = 'destination-in';
        gctx.imageSmoothingEnabled = true;
        gctx.drawImage(masker, 0, 0, W, H);
        gctx.globalCompositeOperation = 'source-over';
        wctx.clearRect(0, 0, W, H);
        wctx.drawImage(ruwLaag, 0, 0);
        wctx.drawImage(mengsel, 0, 0);
        vuil = false;
      }
      requestAnimationFrame(teken);
    }

    function streek(x0, y0, x1, y1) {
      var d = Math.hypot(x1 - x0, y1 - y0);
      var stappen = Math.max(1, Math.round(d / (kwast.width * 0.18)));
      for (var i = 0; i <= stappen; i++) {
        var t = i / stappen;
        var x = x0 + (x1 - x0) * t - kwast.width / 2;
        var y = y0 + (y1 - y0) * t - kwast.height / 2;
        mctx.drawImage(kwast, x, y);
      }
      vuil = true;
    }

    // automatische openingsstreken: de spaan zet de eerste banen
    function beginStreken() {
      var mw = masker.width, mh = masker.height;
      var banen = [
        { x0: -0.1 * mw, y0: 0.30 * mh, x1: 1.1 * mw, y1: 0.16 * mh },
        { x0: 1.1 * mw, y0: 0.52 * mh, x1: -0.1 * mw, y1: 0.42 * mh }
      ];
      var start = null;
      function stap(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / 2200);
        var z = p * banen.length;
        banen.forEach(function (b, i) {
          var lokaal = Math.max(0, Math.min(1, z - i));
          if (lokaal > 0 && b.p !== 1) {
            var e = 1 - Math.pow(1 - lokaal, 3);
            var vx = b.x0 + (b.x1 - b.x0) * e, vy = b.y0 + (b.y1 - b.y0) * e;
            if (b.vx !== undefined) streek(b.vx, b.vy, vx, vy);
            b.vx = vx; b.vy = vy; b.p = lokaal;
          }
        });
        if (p < 1) requestAnimationFrame(stap);
      }
      requestAnimationFrame(stap);
    }

    function naarMasker(e) {
      var rect = held.getBoundingClientRect();
      var punt = e.touches ? e.touches[0] : e;
      return {
        x: (punt.clientX - rect.left) / rect.width * masker.width,
        y: (punt.clientY - rect.top) / rect.height * masker.height
      };
    }
    function beweeg(e) {
      var p = naarMasker(e);
      if (laatste) streek(laatste.x, laatste.y, p.x, p.y);
      laatste = p;
    }
    if (!vastleggen && !rustig) {
      held.addEventListener('pointermove', beweeg, { passive: true });
      held.addEventListener('pointerleave', function () { laatste = null; });
      held.addEventListener('touchmove', beweeg, { passive: true });
      held.addEventListener('touchend', function () { laatste = null; });

      // voortgang meten
      setInterval(function () {
        if (!mctx || klaarGemeld) return;
        var d = mctx.getImageData(0, 0, masker.width, masker.height).data;
        var som = 0;
        for (var i = 3; i < d.length; i += 32) som += d[i];
        var pct = Math.round(som / (d.length / 32) / 255 * 100);
        if (status) {
          if (pct >= 90) {
            status.textContent = 'Strak. Precies zoals wij opleveren.';
            held.classList.add('is-strak');
            klaarGemeld = true;
          } else if (pct > 8) {
            status.textContent = 'De wand is ' + pct + '% strak, strijk verder';
          }
        }
      }, 700);
    } else if (status) {
      status.textContent = 'Strak. Precies zoals wij opleveren.';
      held.classList.add('is-strak');
    }

    wandMaat();
    var maatTimer;
    window.addEventListener('resize', function () { clearTimeout(maatTimer); maatTimer = setTimeout(wandMaat, 200); });
    requestAnimationFrame(teken);
  }

  /* ---------- voor/na: sleepbare vergelijking ---------- */
  elk('.voorna', function (vak) {
    var bezig = false;
    function zet(clientX) {
      var r = vak.getBoundingClientRect();
      var p = Math.max(4, Math.min(96, (clientX - r.left) / r.width * 100));
      vak.style.setProperty('--x', p + '%');
    }
    if (vastleggen || rustig) { vak.style.setProperty('--x', '55%'); return; }
    vak.addEventListener('pointerdown', function (e) { bezig = true; vak.setPointerCapture(e.pointerId); zet(e.clientX); });
    vak.addEventListener('pointermove', function (e) { if (bezig) zet(e.clientX); });
    vak.addEventListener('pointerup', function () { bezig = false; });
    vak.addEventListener('pointercancel', function () { bezig = false; });
    // zachte intro-beweging zodra de vergelijking in beeld komt
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          vio.unobserve(vak);
          var start = null;
          function anim(ts) {
            if (!start) start = ts;
            var p = Math.min(1, (ts - start) / 1400);
            var z = 1 - Math.pow(1 - p, 3);
            vak.style.setProperty('--x', (18 + z * 37) + '%');
            if (p < 1 && !bezig) requestAnimationFrame(anim);
          }
          requestAnimationFrame(anim);
        });
      }, { threshold: 0.4 });
      vio.observe(vak);
    }
  });

  /* ---------- projectkaarten: lichte 3D-tilt (alleen fijne aanwijzer) ---------- */
  if (window.matchMedia('(pointer:fine)').matches && !vastleggen && !rustig) {
    elk('.projectkaart', function (kaart) {
      kaart.addEventListener('pointermove', function (e) {
        var r = kaart.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        kaart.style.transform = 'perspective(900px) rotateX(' + (-y * 5) + 'deg) rotateY(' + (x * 6) + 'deg) translateY(-3px)';
      });
      kaart.addEventListener('pointerleave', function () { kaart.style.transform = ''; });
    });
  }

  /* ---------- contactformulier → e-mail ---------- */
  var form = document.getElementById('gesprekForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var rol = d.get('rol') || 'particulier';
      var regels = [
        'Goedendag,', '',
        'Graag vraag ik een vrijblijvend gesprek aan.', '',
        'Naam: ' + (d.get('naam') || ''),
        'Woonplaats: ' + (d.get('plaats') || ''),
        'Telefoon: ' + (d.get('telefoon') || '-'),
        'Ik ben: ' + rol, '',
        'Omschrijving:',
        d.get('omschrijving') || '', '',
        'Met vriendelijke groet,',
        (d.get('naam') || '')
      ];
      var onderwerp = 'Aanvraag vrijblijvend gesprek: ' + (d.get('naam') || '') + ' (' + (d.get('plaats') || '') + ')';
      window.location.href = 'mailto:info@stucadoorsbedrijfkreemers.nl?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n'));
      var hint = form.querySelector('.form-hint');
      if (hint) hint.textContent = 'Uw e-mailprogramma opent met het bericht klaar om te versturen.';
    });
  }

  /* ---------- huidige pagina markeren in nav ---------- */
  var hier = location.pathname.split('/').pop() || 'index.html';
  elk('.nav-lijst a, .doek nav a', function (a) {
    if (a.getAttribute('href') === hier) a.classList.add('is-hier');
  });
})();
