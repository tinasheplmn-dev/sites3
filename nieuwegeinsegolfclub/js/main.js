/* motion.js: de motion- en interactielaag. Uitbreiding op reveal.js.
   Kopieer dit naar js/main.js en bouw er de site-eigen dingen omheen.
   Hoort bij assets/motion.css.

   Wat erin zit (alles vanilla, alles fail-open, alles uit bij reduced motion):
   - de vier vangnetten voor reveals uit reveal.js, met een slimmer vierde
   - stagger voor kinderen ([data-stagger], zet --i per kind)
   - scroll-voortgang: --scroll op <html>, --sectie-p per [data-sectie-p]
   - muis-parallax ([data-parallax] met [data-laag]-kinderen), alleen pointer: fine
   - 3D-kantel op hover ([data-kantel]), alleen pointer: fine
   - zwevende lagen ([data-zweef]) met een eigen fase per element
   - hero-opening ([data-hero]) en crossfade ([data-hero-dia])
   - header-schaduw en header die zich terugtrekt, mobiel menu, tellers,
     mobiele actiebalk, accordeon (ongewijzigd uit reveal.js)

   Uitgangspunt: zichtbaarheid hangt nooit van één mechanisme af.
   Gaat JavaScript stuk, dan staat er gewoon een complete, leesbare site. */
(function () {
  'use strict';

  var html = document.documentElement;
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia('(pointer: fine)').matches;

  /* ?foto=1 zet alles statisch neer, handig voor screenshots.
     De js-klasse is de schakelaar: zonder JavaScript blijft alles zichtbaar,
     want de verbergregels in CSS staan achter html.js:not(.klaar). */
  var foto = /[?&]foto=1/.test(location.search);
  if (!foto) html.classList.add('js');

  /* Geeft het script op (fout, of iets dat in beeld hoort te zijn blijft
     verborgen), dan zet .klaar alles zichtbaar. Liever een gemiste animatie
     dan een onzichtbare kop. */
  function geefOp() { html.classList.add('klaar'); }
  window.addEventListener('error', geefOp);
  window.addEventListener('beforeprint', geefOp);

  /* rAF-throttle: één uitvoering per frame, hoe vaak het event ook vuurt */
  function perFrame(fn) {
    var bezig = false;
    return function () {
      if (bezig) return;
      bezig = true;
      requestAnimationFrame(function () { bezig = false; fn(); });
    };
  }

  /* ---------- Header ---------- */
  var balk = document.querySelector('[data-balk]');
  var vorigeY = 0;
  function balkStand() {
    if (!balk) return;
    var y = window.scrollY;
    balk.classList.toggle('zweeft', y > 10);
    /* trekt zich terug bij scrollen omlaag voorbij 700 px, komt terug bij omhoog */
    if (balk.hasAttribute('data-balk-verstopt')) {
      var menuOpen = document.body.classList.contains('menu-open');
      balk.classList.toggle('verstopt', y > 700 && y > vorigeY && !menuOpen);
    }
    vorigeY = y;
  }
  window.addEventListener('scroll', perFrame(balkStand), { passive: true });
  balkStand();

  /* ---------- Mobiel menu ---------- */
  var knop = document.querySelector('[data-menuknop]');
  var menu = document.querySelector('[data-menu]');
  if (knop && menu) {
    var sluit = function () {
      knop.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
      document.body.classList.remove('menu-open');
      document.body.style.overflow = '';
    };
    knop.addEventListener('click', function () {
      var open = knop.getAttribute('aria-expanded') === 'true';
      if (open) { sluit(); return; }
      knop.setAttribute('aria-expanded', 'true');
      menu.classList.add('open');
      document.body.classList.add('menu-open');
      document.body.style.overflow = 'hidden';
    });
    var sluitKnop = menu.querySelector('[data-menusluit]');
    if (sluitKnop) sluitKnop.addEventListener('click', sluit);
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', sluit);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') sluit();
    });
  }

  /* ---------- Tellers ----------
     De eindwaarde staat in de HTML. De animatie telt er alleen naartoe,
     dus draait de animatie niet, dan staat het juiste getal er gewoon. */
  function tel(el) {
    if (el.dataset.geteld) return;
    el.dataset.geteld = '1';
    var doelTekst = el.dataset.tel;
    var doel = parseFloat(doelTekst.replace(',', '.'));
    if (isNaN(doel)) return;
    var komma = doelTekst.indexOf(',') !== -1;
    if (kalm) { el.textContent = doelTekst; return; }
    var start = null;
    var duur = 1600;
    function stapje(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / duur, 1);
      var z = 1 - Math.pow(1 - p, 3);
      var n = doel * z;
      el.textContent = komma ? n.toFixed(1).replace('.', ',') : Math.round(n);
      if (p < 1) requestAnimationFrame(stapje);
      else el.textContent = doelTekst;
    }
    requestAnimationFrame(stapje);
  }

  /* ---------- Stagger: --i per kind ----------
     De CSS vertraagt elk kind met --i keer --stap. Hier alleen nummeren. */
  document.querySelectorAll('[data-stagger]').forEach(function (ouder) {
    [].slice.call(ouder.children).forEach(function (kind, i) {
      kind.style.setProperty('--i', i);
    });
  });
  document.querySelectorAll('[data-hero]').forEach(function (hero) {
    hero.querySelectorAll('[data-hero-item]').forEach(function (item, i) {
      if (!item.style.getPropertyValue('--i')) item.style.setProperty('--i', i);
    });
  });

  /* ---------- Reveals, fail-open ----------
     Vier vangnetten:
     1. controle direct bij laden (alles binnen beeld verschijnt meteen)
     2. controle bij scroll, resize, load en pageshow
     3. IntersectionObserver waar beschikbaar
     4. een waakhond: elke 800 ms een rect-controle (vangt gemiste
        scroll-events), en na 1,2 s de toets of iets dat in beeld hoort te
        zijn nog verborgen is. Zo ja, dan geeft het script op en toont
        .klaar alles.

     Verschil met reveal.js: dat toonde na 1,2 s hoe dan ook ALLES, ook
     onder de vouw, waardoor daar niets meer bewoog bij het scrollen. */
  var wachtend = [].slice.call(document.querySelectorAll('[data-rev]'));

  /* Na de reveal (600 ms plus maximaal 560 ms stagger) zet .af de
     reveal-transitie uit, zodat .lift en [data-kantel] hun eigen korte
     transitie terugkrijgen. */
  function rondAf(el) {
    setTimeout(function () { el.classList.add('af'); }, 1300);
  }

  function onthul(el) {
    el.classList.add('in');
    rondAf(el);
    [].slice.call(el.querySelectorAll('[data-tel]')).forEach(tel);
    if (el.hasAttribute('data-tel')) tel(el);
  }

  function inBeeld(el, grens) {
    var r = el.getBoundingClientRect();
    return r.top < grens && r.bottom > -40;
  }

  function controleer() {
    if (!wachtend.length) return;
    var grens = window.innerHeight * 0.92;
    wachtend = wachtend.filter(function (el) {
      if (inBeeld(el, grens)) { onthul(el); return false; }
      return true;
    });
  }

  /* Bij verminder-beweging draaien de reveals gewoon mee: de CSS maakt er
     dan zachte fades zonder verplaatsing van (de fade-variant). Alleen
     ?foto=1 zet alles direct neer. */
  if (foto) {
    wachtend.forEach(onthul);
    wachtend = [];
    geefOp();
  } else {
    var vraagControle = perFrame(controleer);
    window.addEventListener('scroll', vraagControle, { passive: true });
    window.addEventListener('resize', vraagControle, { passive: true });
    window.addEventListener('load', vraagControle);
    window.addEventListener('pageshow', vraagControle);

    if ('IntersectionObserver' in window) {
      var kijker = new IntersectionObserver(function (items) {
        items.forEach(function (it) {
          if (!it.isIntersecting) return;
          var i = wachtend.indexOf(it.target);
          if (i !== -1) wachtend.splice(i, 1);
          onthul(it.target);
          kijker.unobserve(it.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
      wachtend.forEach(function (el) { kijker.observe(el); });
    }

    controleer();

    /* Vangnet 4a: waakhond */
    var waakhond = setInterval(function () {
      controleer();
      if (!wachtend.length) clearInterval(waakhond);
    }, 800);

    /* Vangnet 4b: na 1,2 s mag niets dat in beeld staat nog verborgen zijn.
       Is dat toch zo, dan is er iets mis en tonen we alles. */
    setTimeout(function () {
      var vast = [].slice.call(document.querySelectorAll('[data-rev]:not(.in)'))
        .some(function (el) { return inBeeld(el, window.innerHeight); });
      if (vast) {
        document.querySelectorAll('[data-rev]:not(.in)').forEach(onthul);
        wachtend = [];
        geefOp();
      }
    }, 1200);
  }

  /* ---------- Hero-opening ----------
     .in binnen twee frames, en hoe dan ook na 400 ms. */
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('in'); });
    });
    setTimeout(function () { hero.classList.add('in'); }, 400);
    rondAf(hero);

    /* crossfade van meerdere hero-beelden: het eerste staat al .aan in de HTML */
    var dias = hero.querySelectorAll('[data-hero-dia]');
    if (dias.length > 1 && !kalm) {
      var huidig = 0;
      dias[0].classList.add('aan');
      setInterval(function () {
        dias[huidig].classList.remove('aan');
        huidig = (huidig + 1) % dias.length;
        dias[huidig].classList.add('aan');
      }, 5000);
    }
  }

  /* ---------- Scroll-voortgang: --scroll en --sectie-p ----------
     --scroll (0 tot 1) op <html>: voor de voortgangsbalk.
     --sectie-p (0 tot 1) per [data-sectie-p]: 0 als de bovenkant net
     onderin beeld komt, 1 als de onderkant net bovenaan verdwijnt.
     Formule uit Bazen: (vh - top) / (vh + hoogte). */
  var secties = [].slice.call(document.querySelectorAll('[data-sectie-p]'));
  var balkje = document.querySelector('.scroll-balk');
  if (!kalm && (secties.length || balkje)) {
    var voortgang = function () {
      var vh = window.innerHeight;
      if (balkje) {
        var max = html.scrollHeight - html.clientHeight;
        html.style.setProperty('--scroll', max > 0 ? (html.scrollTop / max).toFixed(4) : 0);
      }
      secties.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;   /* ver buiten beeld: overslaan */
        var p = (vh - r.top) / (vh + r.height);
        p = Math.max(0, Math.min(1, p));
        el.style.setProperty('--sectie-p', p.toFixed(4));
      });
    };
    var vraagVoortgang = perFrame(voortgang);
    window.addEventListener('scroll', vraagVoortgang, { passive: true });
    window.addEventListener('resize', vraagVoortgang, { passive: true });
    window.addEventListener('load', vraagVoortgang);
    voortgang();
  }

  /* ---------- Muis-parallax (alleen met muis) ----------
     Zet --mx en --my (van -1 tot 1) op de container. De CSS vermenigvuldigt
     per laag met --laag. De waarde loopt met een lerp van 0,08 achter de
     muis aan (Bazen) en de loop stopt zichzelf als hij stilstaat. */
  if (muis && !kalm) {
    document.querySelectorAll('[data-parallax]').forEach(function (zone) {
      var dx = 0, dy = 0, x = 0, y = 0, raf = null;
      var loop = function () {
        x += (dx - x) * 0.08;
        y += (dy - y) * 0.08;
        zone.style.setProperty('--mx', x.toFixed(3));
        zone.style.setProperty('--my', y.toFixed(3));
        if (Math.abs(dx - x) > 0.002 || Math.abs(dy - y) > 0.002) raf = requestAnimationFrame(loop);
        else raf = null;
      };
      var tik = function () { if (!raf) raf = requestAnimationFrame(loop); };
      zone.addEventListener('pointermove', function (e) {
        var r = zone.getBoundingClientRect();
        dx = ((e.clientX - r.left) / r.width) * 2 - 1;
        dy = ((e.clientY - r.top) / r.height) * 2 - 1;
        tik();
      });
      zone.addEventListener('pointerleave', function () { dx = 0; dy = 0; tik(); });
    });
  }

  /* ---------- 3D-kantel op hover (alleen met muis) ----------
     Maximaal --kantel-max graden (standaard 6). Tijdens het volgen staat
     .kantelt aan (korte transition), bij verlaten valt hij zacht terug. */
  if (muis && !kalm) {
    document.querySelectorAll('[data-kantel]').forEach(function (el) {
      var max = parseFloat(el.dataset.kantel) || 6;
      var raf = null, ex = 0, ey = 0;
      var zet = function () {
        raf = null;
        var r = el.getBoundingClientRect();
        var px = (ex - r.left) / r.width;      /* 0 tot 1 */
        var py = (ey - r.top) / r.height;
        el.style.setProperty('--ry', ((px - 0.5) * 2 * max).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - py) * 2 * max).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      };
      el.addEventListener('pointerenter', function () { el.classList.add('kantelt'); });
      el.addEventListener('pointermove', function (e) {
        ex = e.clientX; ey = e.clientY;
        if (!raf) raf = requestAnimationFrame(zet);
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('kantelt');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Zwevende lagen ----------
     Elk [data-zweef] krijgt .zweef plus een eigen fase en duur, zodat
     meerdere zwevers nooit in de maat bewegen. Deterministisch op index,
     dus bij elke lading hetzelfde. */
  if (!kalm) {
    document.querySelectorAll('[data-zweef]').forEach(function (el, i) {
      var afstand = parseFloat(el.dataset.zweef);
      if (!isNaN(afstand)) el.style.setProperty('--zweef-afstand', (-Math.abs(afstand)) + 'px');
      el.style.setProperty('--zweef-fase', (-(i * 1.3) % 6).toFixed(2) + 's');
      el.style.setProperty('--zweef-duur', (5.5 + (i % 3) * 0.8).toFixed(1) + 's');
      el.classList.add('zweef');
    });
  }

  /* ---------- Vaste actiebalk op mobiel ----------
     Verschijnt zodra de hero uit beeld is, verdwijnt bij de footer. */
  var actiebalk = document.querySelector('[data-mobielcta]');
  if (actiebalk && hero) {
    var toon = function () {
      var voorbij = hero.getBoundingClientRect().bottom < 0;
      var footer = document.querySelector('footer');
      var bijFooter = footer && footer.getBoundingClientRect().top < window.innerHeight;
      actiebalk.classList.toggle('zichtbaar', voorbij && !bijFooter);
    };
    window.addEventListener('scroll', perFrame(toon), { passive: true });
    window.addEventListener('resize', perFrame(toon), { passive: true });
    toon();
  }

  /* ---------- Accordeon (veelgestelde vragen) ---------- */
  document.querySelectorAll('[data-vouw]').forEach(function (kop) {
    kop.addEventListener('click', function () {
      var open = kop.getAttribute('aria-expanded') === 'true';
      kop.setAttribute('aria-expanded', String(!open));
      var paneel = document.getElementById(kop.getAttribute('aria-controls'));
      if (paneel) paneel.hidden = open;
    });
  });

  /* ================= Site-eigen: Nieuwegeinse Golfclub ================= */
  var BOEK_URL = 'https://nieuwegeinse.teetime.e-golf4u.nl/app/booking/teetime';
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var DAG_KORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  /* Tijd in Nederland, ook als de bezoeker in een andere tijdzone zit */
  function nuNL() {
    try {
      var d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam' }));
      if (!isNaN(d)) return d;
    } catch (e) {}
    return new Date();
  }
  function plusDagen(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function kortDatum(d) { return DAG_KORT[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function euro(n) { return '€ ' + (Math.round(n * 100) / 100).toFixed(2).replace('.', ',').replace(',00', ''); }
  function isoDatum(d) { var m = d.getMonth() + 1, g = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (g < 10 ? '0' : '') + g; }

  /* ---------- Starttijd-widget ----------
     Zonder JavaScript is het een gewoon formulier dat het boekscherm opent.
     Met JavaScript: datums invullen, spelers tellen, greenfee-indicatie,
     en bij versturen het boekscherm in een nieuw tabblad met een geheugensteun. */
  var TARIEF = { wedstrijd: 42, par3: 19 };   /* greenfee 9 holes, standaard (De Utrechtse) */
  document.querySelectorAll('[data-boek]').forEach(function (form) {
    var vandaag = nuNL();
    var spelers = 2;
    var uit = form.querySelector('[data-spelers]');
    var min = form.querySelector('[data-min]');
    var plus = form.querySelector('[data-plus]');
    var datumVeld = form.querySelector('[data-datum]');
    var melding = form.querySelector('[data-melding]');

    [0, 1, 2].forEach(function (n) {
      var d = plusDagen(vandaag, n);
      var el = form.querySelector('[data-dag-tekst="' + n + '"]');
      if (el) el.textContent = kortDatum(d);
      var naam = form.querySelector('[data-dag-naam="' + n + '"]');
      if (naam && naam.firstChild) naam.firstChild.nodeValue = DAGEN[d.getDay()].charAt(0).toUpperCase() + DAGEN[d.getDay()].slice(1);
    });
    if (datumVeld) {
      datumVeld.min = isoDatum(vandaag);
      datumVeld.value = isoDatum(plusDagen(vandaag, 3));
    }

    function gekozenDatum() {
      var keuze = form.querySelector('input[name="dag"]:checked');
      if (!keuze) return vandaag;
      if (keuze.value === 'kies') {
        var v = datumVeld && datumVeld.value ? new Date(datumVeld.value + 'T12:00:00') : null;
        return v && !isNaN(v) ? v : vandaag;
      }
      return plusDagen(vandaag, parseInt(keuze.value, 10));
    }
    function baan() { var b = form.querySelector('input[name="baan"]:checked'); return b ? b.value : 'wedstrijd'; }

    function werkBij() {
      uit.textContent = spelers;
      min.disabled = spelers <= 1;
      plus.disabled = spelers >= 4;
      var b = baan();
      var tekst = form.querySelector('[data-indicatie-tekst]');
      var bedrag = form.querySelector('[data-indicatie-bedrag]');
      tekst.textContent = 'Greenfee ' + (b === 'par3' ? 'par 3' : '9 holes') + ', ' + spelers + (spelers === 1 ? ' speler' : ' spelers');
      bedrag.textContent = euro(TARIEF[b] * spelers);
      if (datumVeld) datumVeld.hidden = !(form.querySelector('input[name="dag"]:checked') || {}).value || form.querySelector('input[name="dag"]:checked').value !== 'kies';
    }
    min.addEventListener('click', function () { if (spelers > 1) { spelers--; werkBij(); } });
    plus.addEventListener('click', function () { if (spelers < 4) { spelers++; werkBij(); } });
    form.addEventListener('change', werkBij);
    werkBij();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = gekozenDatum();
      var b = baan() === 'par3' ? 'de par 3-baan' : 'de wedstrijdbaan';
      melding.innerHTML = 'Het boekscherm opent in een nieuw tabblad. Kies daar <b>' + kortDatum(d) + '</b>, <b>' + spelers + (spelers === 1 ? ' speler' : ' spelers') + '</b> op <b>' + b + '</b>.';
      melding.classList.add('toon');
      setTimeout(function () { melding.classList.remove('toon'); }, 7000);
      var w = window.open(BOEK_URL, '_blank', 'noopener');
      if (!w) location.href = BOEK_URL;
    });
  });

  /* ---------- Live openstatus van de receptie (wedstrijdbaan 08.30-16.00) ---------- */
  document.querySelectorAll('[data-openstatus]').forEach(function (chip) {
    var nu = nuNL();
    var min = nu.getHours() * 60 + nu.getMinutes();
    var open = 8 * 60 + 30, dicht = 16 * 60;
    var tekst = chip.querySelector('[data-openstatus-tekst]');
    var stip = chip.querySelector('.stip');
    if (min >= open && min < dicht) {
      tekst.textContent = 'Receptie nu open, tot 16.00 uur';
    } else if (min < open) {
      tekst.textContent = 'Receptie opent vandaag om 08.30 uur';
      stip.classList.add('dicht');
    } else {
      tekst.textContent = 'Receptie gesloten, morgen open vanaf 08.30 uur';
      stip.classList.add('dicht');
    }
  });

  /* ---------- Weekritme: vandaag oplichten ---------- */
  var week = document.querySelector('[data-week]');
  if (week) {
    var vandaagNr = nuNL().getDay();
    var dagKaart = week.querySelector('[data-dag="' + vandaagNr + '"]');
    if (dagKaart) {
      dagKaart.classList.add('vandaag');
      dagKaart.setAttribute('aria-current', 'date');
      if (window.matchMedia('(max-width: 860px)').matches) {
        setTimeout(function () { week.scrollLeft = Math.max(0, dagKaart.offsetLeft - 24); }, 300);
      }
    }
  }

  /* ---------- Carrousel-pijlen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var naam = rij.getAttribute('data-carrousel');
    function stap(richting) {
      var kind = rij.firstElementChild;
      var breedte = kind ? kind.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: richting * breedte, behavior: kalm ? 'auto' : 'smooth' });
    }
    var v = document.querySelector('[data-vorige="' + naam + '"]');
    var n = document.querySelector('[data-volgende="' + naam + '"]');
    if (v) v.addEventListener('click', function () { stap(-1); });
    if (n) n.addEventListener('click', function () { stap(1); });
  });

  /* ---------- Lange lijsten op mobiel inklappen (open in de HTML) ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('details[data-mobiel-dicht]').forEach(function (d) { d.open = false; });
  }

  /* ---------- Contactformulier: opent de mail met alles ingevuld ---------- */
  document.querySelectorAll('[data-mailformulier]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fout = form.querySelector('[data-fout]');
      var naam = form.querySelector('[name="naam"]').value.trim();
      var mail = form.querySelector('[name="email"]').value.trim();
      var onderwerp = form.querySelector('[name="onderwerp"]').value;
      var bericht = form.querySelector('[name="bericht"]').value.trim();
      if (!naam || !mail || !bericht) { fout.hidden = false; fout.textContent = 'Vul je naam, e-mailadres en je vraag in, dan kunnen we je antwoorden.'; return; }
      fout.hidden = true;
      var aan = form.getAttribute('data-aan');
      var body = bericht + '\n\n' + naam + '\n' + mail;
      location.href = 'mailto:' + aan + '?subject=' + encodeURIComponent(onderwerp + ' (via de website)') + '&body=' + encodeURIComponent(body);
      var ok = form.parentNode.querySelector('[data-ok]');
      if (ok) { ok.hidden = false; }
    });
  });
})();
