/* De vraagbaak van Kings, powered by Mettafel.
   Een klein paneel rechtsonder dat praktische vragen beantwoordt, zodat de
   telefoon minder gaat tijdens het knippen. De antwoorden komen van
   POST /api/assistent (uit de veelgestelde vragen en de instellingen van de zaak).
   Het paneel zegt zelf dat het een digitale assistent is. Lukt een antwoord
   niet, dan verwijst het naar het telefoonnummer. */
(function () {
  'use strict';
  var wortel = document.querySelector('[data-assistent]');
  if (!wortel) return;
  var knop = wortel.querySelector('[data-assistent-knop]');
  var paneel = wortel.querySelector('[data-assistent-paneel]');
  var lijst = wortel.querySelector('[data-assistent-lijst]');
  var form = wortel.querySelector('form');
  var veld = form.querySelector('input');
  var TEL = wortel.dataset.tel, TEL_TEKST = wortel.dataset.telTekst;
  var geschiedenis = [], bezig = false;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function voegToe(rol, tekst, links) {
    var li = document.createElement('li');
    li.className = 'as-bericht as-' + rol;
    li.innerHTML = '<p>' + esc(tekst) + '</p>' + (links && links.length ? '<span class="as-links">' + links.map(function (l) { return '<a href="' + esc(l.href) + '">' + esc(l.tekst) + '</a>'; }).join('') + '</span>' : '');
    lijst.appendChild(li);
    lijst.scrollTop = lijst.scrollHeight;
    return li;
  }
  function open(aan) {
    paneel.hidden = !aan;
    knop.setAttribute('aria-expanded', String(aan));
    wortel.classList.toggle('is-open', aan);
    if (aan) { if (!lijst.children.length) voegToe('assistent', 'Hoi, ik ben de digitale assistent van Kings. Stel je vraag over prijzen, tijden, boeken of de zaak.'); veld.focus(); }
  }
  function vraag(tekst) {
    tekst = tekst.trim();
    if (!tekst || bezig) return;
    bezig = true;
    voegToe('gebruiker', tekst);
    var wacht = voegToe('assistent', 'Even kijken...');
    wacht.classList.add('as-wacht');
    fetch('/api/assistent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ vraag: tekst, geschiedenis: geschiedenis.slice(-6) }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        wacht.remove();
        if (!j.ok) { voegToe('assistent', j.fout || 'Dat lukte niet.', [{ tekst: 'Bel ' + TEL_TEKST, href: 'tel:' + TEL }]); return; }
        voegToe('assistent', j.antwoord, j.links);
        geschiedenis.push({ rol: 'gebruiker', tekst: tekst }, { rol: 'assistent', tekst: j.antwoord });
      })
      .catch(function () { wacht.remove(); voegToe('assistent', 'Ik kan je vraag nu niet beantwoorden. Bel ons even, dan heb je meteen antwoord.', [{ tekst: 'Bel ' + TEL_TEKST, href: 'tel:' + TEL }]); })
      .then(function () { bezig = false; });
  }

  knop.addEventListener('click', function () { open(paneel.hidden); });
  wortel.querySelector('[data-assistent-sluit]').addEventListener('click', function () { open(false); knop.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !paneel.hidden) { open(false); knop.focus(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); vraag(veld.value); veld.value = ''; });
  wortel.addEventListener('click', function (e) {
    var snel = e.target.closest('[data-vraag]');
    if (snel) vraag(snel.dataset.vraag);
  });
})();
