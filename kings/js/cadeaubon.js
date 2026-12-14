/* Cadeaubon van Kings, powered by Mettafel.
   Staat online betalen aan (MOLLIE_API_KEY op de server), dan gaat de klant
   na het formulier naar de betaalpagina en krijgt hij de bon met code direct
   op zijn scherm. Staat het uit, dan is het een aanvraag: betalen en ophalen
   in de zaak. Mislukt het versturen, dan opent de mail met alles ingevuld. */
(function () {
  'use strict';
  var form = document.querySelector('[data-cadeaubon]');
  var uit = document.querySelector('[data-bon]');
  if (!form || !uit) return;
  var qs = new URLSearchParams(location.search);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ik(n) { return '<svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#i-' + n + '"/></svg>'; }

  /* terug van de betaalpagina, of de link naar een eerder gekochte bon */
  function toon(id, sleutel, poging) {
    fetch('/api/bon?id=' + encodeURIComponent(id) + '&c=' + encodeURIComponent(sleutel)).then(function (r) { return r.json(); }).then(function (j) {
      form.hidden = true; uit.hidden = false;
      if (!j.ok) { uit.innerHTML = '<h2>Bon niet <span class="goud">gevonden</span></h2><p>Bel ons even, dan zoeken we hem op.</p>'; return; }
      if (j.betaald) {
        uit.innerHTML = '<div class="bon"><span class="bon-kroon">' + ik('kroon') + '</span><p class="bon-zaak">' + esc(j.zaak.naam) + ' · cadeaubon</p>' +
          '<h2>' + esc(j.bon) + '</h2>' + (j.voor ? '<p class="bon-voor">Voor ' + esc(j.voor) + '</p>' : '') +
          (j.boodschap ? '<p class="bon-tekst">' + esc(j.boodschap) + '</p>' : '') + (j.van ? '<p class="bon-van">Van ' + esc(j.van) + '</p>' : '') +
          '<p class="bon-code"><small>Code</small><b>' + esc(j.code) + '</b></p><p class="bon-adres">' + esc(j.zaak.adres) + ' · ' + esc(j.zaak.telefoonTekst) + '</p></div>' +
          '<div class="knoppen mt"><button type="button" class="knop knop-vol" data-print>' + ik('cadeau') + ' Print de bon</button><a class="knop knop-lijn" href="boeken.html">Boek een afspraak</a></div>' +
          '<p class="dim mt">Bewaar deze pagina of print de bon. In de zaak noem je de code.</p>';
      } else if (j.status === 'wacht op betaling') {
        uit.innerHTML = '<h2>Je betaling wordt <span class="goud">verwerkt</span></h2><p>Dit duurt meestal een paar tellen. De bon verschijnt hier vanzelf.</p>';
        if ((poging || 0) < 10) setTimeout(function () { toon(id, sleutel, (poging || 0) + 1); }, 3000);
      } else if (j.status === 'niet betaald') {
        uit.innerHTML = '<h2>De betaling is niet <span class="goud">gelukt</span></h2><p>Er is niets afgeschreven. Probeer het opnieuw, of bel ons.</p><div class="knoppen mt"><a class="knop knop-vol" href="cadeaubon.html">Opnieuw proberen</a></div>';
      } else {
        uit.innerHTML = '<span class="cirkel" aria-hidden="true">' + ik('vink') + '</span><h2>Je aanvraag is <span class="goud">binnen</span></h2><p>We leggen de bon klaar (' + esc(j.bon) + ', € ' + esc(j.bedrag) + ') en bellen of appen je zodra je hem kunt ophalen. Betalen doe je in de zaak.</p>';
      }
      uit.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function () {});
  }
  if (qs.get('bon') && qs.get('c')) toon(qs.get('bon'), qs.get('c'), 0);
  uit.addEventListener('click', function (e) { if (e.target.closest('[data-print]')) window.print(); });

  /* eigen bedrag alleen tonen als dat gekozen is */
  var keuze = form.querySelector('[name="keuze"]'), eigen = form.querySelector('[data-eigen]');
  function wissel() { eigen.hidden = keuze.value !== 'eigen'; }
  keuze.addEventListener('change', wissel); wissel();

  /* met online betalen: andere knoptekst en uitleg */
  fetch('/api/boek-config').then(function (r) { return r.json(); }).then(function (j) {
    if (!j.ok || !j.bonBetalen) return;
    form.querySelector('button[type="submit"]').textContent = 'Betaal en ontvang de bon';
    form.querySelector('[data-uitleg]').textContent = 'Je betaalt veilig online met iDEAL of kaart en krijgt de bon met code direct op je scherm.';
    document.querySelectorAll('[data-bij-betalen]').forEach(function (el) { el.textContent = el.dataset.bijBetalen; });
  }).catch(function () {});

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fout = form.querySelector('[data-fout-algemeen]');
    var data = { keuze: keuze.value, bedrag: form.bedrag.value, naam: form.naam.value.trim(), telefoon: form.telefoon.value.trim(), voor: form.voor.value.trim(), boodschap: form.boodschap.value.trim() };
    if (!data.naam || data.telefoon.replace(/\D/g, '').length < 9) { fout.textContent = 'Vul je naam en telefoonnummer in.'; fout.hidden = false; return; }
    fout.hidden = true;
    var knop = form.querySelector('button[type="submit"]'), label = knop.textContent;
    knop.disabled = true; knop.textContent = 'Even geduld...';
    fetch('/api/cadeaubon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) { knop.disabled = false; knop.textContent = label; fout.textContent = j.fout || 'Dat lukte niet. Bel ons even.'; fout.hidden = false; return; }
        if (j.betaalUrl) { location.href = j.betaalUrl; return; }
        history.replaceState(null, '', 'cadeaubon.html?bon=' + encodeURIComponent(j.id) + '&c=' + encodeURIComponent(j.sleutel));
        toon(j.id, j.sleutel, 0);
      })
      .catch(function () {
        knop.disabled = false; knop.textContent = label;
        location.href = 'mailto:info@kingsbarbers.nl?subject=' + encodeURIComponent('Aanvraag cadeaubon') + '&body=' + encodeURIComponent(Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n'));
      });
  });
})();
