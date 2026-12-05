/* JY Studio: site-eigen interactie. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript is alle inhoud er gewoon. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (/[?&]shot=1/.test(location.search)) {
    document.documentElement.classList.add('shot');
  }

  /* ---------- Tabs (aanbod en prijzen) ---------- */
  var kiesTab = {};
  document.querySelectorAll('[data-tabs]').forEach(function (groep) {
    var tabs = [].slice.call(groep.querySelectorAll('[role="tab"]'));
    var kies = function (tab, focus) {
      tabs.forEach(function (t) {
        var aan = t === tab;
        t.setAttribute('aria-selected', String(aan));
        t.tabIndex = aan ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) {
          p.hidden = !aan;
          if (aan) { p.classList.add('in', 'af'); speelVideo(p); }
        }
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      kiesTab[t.getAttribute('aria-controls')] = function () { kies(t); };
      t.addEventListener('click', function () { kies(t); wisDoel(); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') kies(tabs[(i + 1) % tabs.length], true);
        if (e.key === 'ArrowLeft') kies(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
  });

  /* video in het reformerpaneel speelt alleen als hij te zien is */
  function speelVideo(paneel) {
    document.querySelectorAll('video[data-video]').forEach(function (v) {
      if (paneel && paneel.contains(v) && !kalm) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }

  /* ---------- Leskiezer: "Ik wil..." ---------- */
  var doelen = [].slice.call(document.querySelectorAll('[data-doel]'));
  function wisDoel() {
    doelen.forEach(function (d) { d.setAttribute('aria-pressed', 'false'); });
    document.querySelectorAll('.niveau.aanrader').forEach(function (n) { n.classList.remove('aanrader'); });
  }
  doelen.forEach(function (d) {
    d.addEventListener('click', function () {
      var al = d.getAttribute('aria-pressed') === 'true';
      wisDoel();
      if (al) return;
      d.setAttribute('aria-pressed', 'true');
      var paneel = 'p-' + d.dataset.doel;
      if (kiesTab[paneel]) kiesTab[paneel]();
      var niv = document.querySelector('.niveau[data-n="' + d.dataset.niveau + '"]');
      if (niv) {
        niv.classList.add('aanrader');
        var tip = niv.querySelector('.tip');
        if (tip && niv.parentElement.firstElementChild === niv) tip.textContent = 'Jouw start';
        else if (tip) tip.textContent = 'Aanrader';
        if (window.matchMedia('(max-width: 860px)').matches) niv.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });

  /* ---------- Rooster: ingeklapt tot je meer wilt zien ---------- */
  var rooster = document.querySelector('[data-rooster]');
  var meer = document.querySelector('[data-rooster-meer]');
  if (rooster && meer) {
    rooster.classList.add('ingeklapt');
    meer.addEventListener('click', function () {
      var open = rooster.classList.toggle('ingeklapt') === false;
      meer.setAttribute('aria-expanded', String(open));
      meer.querySelector('.tekst').textContent = open ? 'Toon minder' : 'Toon de hele week';
    });
  }

  /* ---------- Carrousel-pijlen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    document.querySelectorAll('[data-schuif="' + rij.id + '"]').forEach(function (k) {
      k.addEventListener('click', function () {
        var kaart = rij.firstElementChild;
        var stap = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: k.dataset.richting === 'terug' ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- Contact: onderwerp vooraf kiezen en mail openen ---------- */
  var form = document.querySelector('[data-mailformulier]');
  document.querySelectorAll('[data-onderwerp]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = form && form.querySelector('#onderwerp');
      if (sel) sel.value = a.dataset.onderwerp;
    });
  });
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var f = new FormData(form);
      var tekst = f.get('bericht') + '\n\n' + f.get('voornaam') + ' ' + (f.get('achternaam') || '') + '\n' + f.get('email');
      location.href = 'mailto:info@jystudio.nl?subject=' + encodeURIComponent(f.get('onderwerp') + ' via de website') + '&body=' + encodeURIComponent(tekst);
    });
  }

  /* ---------- Chatwidget: snelle antwoorden, het gesprek gaat via WhatsApp ---------- */
  var chat = document.querySelector('[data-chat]');
  if (chat) {
    var knop = chat.querySelector('[data-chat-knop]');
    var paneel = chat.querySelector('#chat-paneel');
    var gesprek = chat.querySelector('[data-chat-gesprek]');
    var wa = chat.querySelector('[data-chat-wa]');
    var nummer = '31637609866';
    var antwoorden = {
      proef: { vraag: 'Ik wil een proefles boeken', tekst: 'Leuk! Je start met een proefpakket van 3 lessen: € 24 voor mat, barre of yoga, € 39 voor de reformer. <a href="https://annjoypilates.trainin.app/signup" target="_blank" rel="noopener">Maak hier je account aan</a> en kies je les.', wa: 'Hoi! Ik wil graag een proefpakket boeken.' },
      welke: { vraag: 'Welke les past bij mij?', tekst: 'Nieuw met pilates? Begin met Mat Foundation level 1 of Reformer Foundation. Veel zitten of een stijve rug? Dan is Reformer Back & Posture fijn. <a href="#lessen" data-chat-sluit>Bekijk de leskiezer</a>.', wa: 'Hoi! Ik twijfel welke les bij mij past.' },
      prijs: { vraag: 'Wat kost het?', tekst: 'Een losse matles kost € 15, een reformerles € 28,50. Een abonnement voor mat, barre en yoga begint bij € 44 per maand, reformer bij € 79. <a href="#prijzen" data-chat-sluit>Alle prijzen op een rij</a>.', wa: 'Hoi! Ik heb een vraag over de prijzen.' },
      mee: { vraag: 'Wat neem ik mee?', tekst: 'Een waterfles en eventueel een handdoek. Matten en materialen hebben wij. Voor de reformer zijn gripsokken verplicht, die koop je in de studio.', wa: 'Hoi! Ik heb een vraag over mijn eerste les.' },
      waar: { vraag: 'Waar zitten jullie?', tekst: 'Aan de Industrieweg 23 in Sint-Oedenrode. Kom bij je eerste les 10 minuten eerder, dan maken we even kennis.', wa: 'Hoi! Ik heb een vraag over de studio.' },
    };
    var zet = function (open) {
      paneel.hidden = !open;
      knop.setAttribute('aria-expanded', String(open));
      knop.setAttribute('aria-label', open ? 'Sluit de chat' : 'Open de chat');
      if (open) { var eerste = paneel.querySelector('.chat-keuzes button'); if (eerste) eerste.focus({ preventScroll: true }); }
    };
    knop.addEventListener('click', function () { zet(paneel.hidden); });
    document.querySelectorAll('[data-chat-open]').forEach(function (b) { b.addEventListener('click', function () { zet(true); }); });
    chat.addEventListener('click', function (e) { if (e.target.closest('[data-chat-sluit]')) zet(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !paneel.hidden) { zet(false); knop.focus(); } });
    chat.querySelectorAll('[data-vraag]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = antwoorden[b.dataset.vraag];
        if (!a) return;
        var jij = document.createElement('p'); jij.className = 'bericht jij'; jij.textContent = a.vraag;
        gesprek.appendChild(jij);
        setTimeout(function () {
          var wij = document.createElement('p'); wij.className = 'bericht'; wij.innerHTML = a.tekst;
          gesprek.appendChild(wij);
          gesprek.scrollTop = gesprek.scrollHeight;
        }, kalm ? 0 : 450);
        gesprek.scrollTop = gesprek.scrollHeight;
        wa.href = 'https://wa.me/' + nummer + '?text=' + encodeURIComponent(a.wa);
      });
    });
  }
})();
