/* Hermano's Boxing Gym: header, menu, live roosterchip, vandaag-markering,
   proefles-formulier (WhatsApp of mail), actiebalk. Alles fail-open. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var NUMMER = '31652355636';                 /* ter bevestiging, bron S-Port */
  var MAIL = 'trainingdewit@gmail.com';        /* ter bevestiging, bron S-Port */
  var EN = document.documentElement.lang === 'en';   /* Engelse homepage: en/index.html */

  /* ---- header vast na scrollen ---- */
  var kop = $('.kop');
  var zetKop = function () { kop.classList.toggle('vast', window.scrollY > 30); };
  window.addEventListener('scroll', zetKop, { passive: true });
  zetKop();

  /* ---- mobiel menu ---- */
  var menu = $('#mobielMenu');
  var open = $('#menuKnop');
  var sluit = $('#menuSluit');
  function toggleMenu(aan) {
    if (aan) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('open'); }); }
    else { menu.classList.remove('open'); setTimeout(function () { menu.hidden = true; }, 400); }
    open.setAttribute('aria-expanded', aan ? 'true' : 'false');
    open.setAttribute('aria-label', EN ? (aan ? 'Close menu' : 'Open menu') : (aan ? 'Menu sluiten' : 'Menu openen'));
    document.body.style.overflow = aan ? 'hidden' : '';
  }
  open.addEventListener('click', function () { toggleMenu(true); });
  sluit.addEventListener('click', function () { toggleMenu(false); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) toggleMenu(false); });

  /* ---- rooster: vandaag, nu bezig, volgende training ---- */
  var lessen = [
    { dag: 2, van: '18:00', tot: '20:00', naam: 'dames en heren' },
    { dag: 4, van: '17:00', tot: '18:00', naam: 'jeugd' },
    { dag: 4, van: '18:00', tot: '20:00', naam: 'dames en heren' },
    { dag: 6, van: '11:00', tot: '12:30', naam: 'dames en heren' }
  ];
  var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  if (EN) {
    dagen = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    lessen.forEach(function (l) { l.naam = l.naam === 'jeugd' ? 'kids' : 'women and men'; });
  }
  var min = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var punt = function (t) { return EN ? t : t.replace(':', '.'); };
  var nu = new Date();
  var dagNr = nu.getDay();
  var minuten = nu.getHours() * 60 + nu.getMinutes();

  $$('.dag[data-dag="' + dagNr + '"]').forEach(function (d) { d.classList.add('vandaag'); });
  $$('#tijdenTabel tr[data-dag="' + dagNr + '"]').forEach(function (r) { r.classList.add('vandaag'); });
  $$('.dag.vandaag .les').forEach(function (les) {
    if (minuten >= min(les.dataset.van) && minuten < min(les.dataset.tot)) {
      var chip = document.createElement('span'); chip.className = 'nu'; chip.textContent = EN ? 'Now on' : 'Nu bezig';
      les.appendChild(chip);
    }
  });

  var live = $('#liveChip'), liveTekst = $('#liveTekst');
  if (live) {
    var bezig = null, volgende = null;
    for (var i = 0; i < 8 && !volgende; i++) {
      var d = (dagNr + i) % 7;
      for (var j = 0; j < lessen.length; j++) {
        var l = lessen[j];
        if (l.dag !== d) continue;
        if (i === 0 && minuten >= min(l.van) && minuten < min(l.tot)) { bezig = l; break; }
        if (i === 0 && minuten >= min(l.tot)) continue;
        volgende = { les: l, over: i }; break;
      }
      if (bezig) break;
    }
    if (bezig) {
      liveTekst.textContent = EN ? 'Training now: ' + bezig.naam + ', until ' + punt(bezig.tot)
        : 'Nu training bezig: ' + bezig.naam + ', tot ' + punt(bezig.tot) + ' uur';
    } else if (volgende) {
      var wanneer = volgende.over === 0 ? (EN ? 'today' : 'vandaag') : volgende.over === 1 ? (EN ? 'tomorrow' : 'morgen') : dagen[volgende.les.dag];
      liveTekst.textContent = EN ? 'Next training: ' + wanneer + ' ' + punt(volgende.les.van) + ', ' + volgende.les.naam
        : 'Volgende training: ' + wanneer + ' ' + punt(volgende.les.van) + ' uur, ' + volgende.les.naam;
      live.classList.add('dicht');
    }
  }

  /* ---- proefles-formulier ---- */
  var form = $('#proeflesForm');
  if (form) {
    var fout = $('#formFout');
    var v = function (id) { return ($('#' + id).value || '').trim(); };
    function geldig() {
      var ok = true;
      ['fNaam', 'fLeeftijd', 'fContact'].forEach(function (id) {
        var el = $('#' + id);
        var leeg = !el.value.trim();
        el.classList.toggle('mis', leeg);
        if (leeg) ok = false;
      });
      fout.hidden = ok;
      return ok;
    }
    function bericht() {
      if (EN) {
        return 'Hi Hermano’s, I’d like to book a free trial class.\n' +
          'Name: ' + v('fNaam') + '\n' +
          'Age: ' + v('fLeeftijd') + '\n' +
          'Phone: ' + v('fContact') + '\n' +
          'Class: ' + v('fLes');
      }
      return 'Hoi Hermano’s, ik wil graag een gratis proefles.\n' +
        'Naam: ' + v('fNaam') + '\n' +
        'Leeftijd: ' + v('fLeeftijd') + '\n' +
        'Telefoon: ' + v('fContact') + '\n' +
        'Les: ' + v('fLes');
    }
    function klaar() {
      form.hidden = true;
      $('#formKlaar').hidden = false;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!geldig()) return;
      window.open('https://wa.me/' + NUMMER + '?text=' + encodeURIComponent(bericht()), '_blank', 'noopener');
      klaar();
    });
    $('#mailKnop').addEventListener('click', function () {
      if (!geldig()) return;
      window.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(EN ? 'Free trial class' : 'Gratis proefles') + '&body=' + encodeURIComponent(bericht());
      klaar();
    });
  }

  /* ---- vaste actiebalk: na de hero, weg bij de footer ---- */
  var balk = $('#actiebalk'), hero = $('.hero'), voet = $('.voet');
  if (balk && hero) {
    var zetBalk = function () {
      var y = window.scrollY;
      var naHero = y > hero.offsetTop + hero.offsetHeight - 120;
      var bijVoet = voet && (voet.getBoundingClientRect().top < window.innerHeight - 40);
      balk.classList.toggle('zichtbaar', naHero && !bijVoet);
    };
    window.addEventListener('scroll', zetBalk, { passive: true });
    zetBalk();
  }

  /* ---- vragen: op mobiel de eerste dicht laten? nee, eerste blijft open ---- */
  var jaar = $('#jaar'); if (jaar) jaar.textContent = String(nu.getFullYear());
})();
