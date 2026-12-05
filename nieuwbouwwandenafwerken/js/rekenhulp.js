/* Rekenhulp op de homepage: afwerking + m² geeft direct een indicatie.
   Zonder JavaScript staat er een voorbeeldberekening en werkt de knop gewoon. */
(function () {
  'use strict';
  var paneel = document.querySelector('[data-reken]');
  if (!paneel) return;
  var schuif = paneel.querySelector('[data-m2-schuif]');
  var getal = paneel.querySelector('[data-m2]');
  var bedrag = document.querySelector('[data-reken-bedrag]');
  var detail = document.querySelector('[data-reken-detail]');
  var noot = document.querySelector('[data-reken-noot]');
  var door = document.querySelector('[data-reken-door]');
  var pas = document.querySelector('.reken-uitkomst [data-waterpas]');
  var geld = function (n) { return '€ ' + Math.round(n).toLocaleString('nl-NL'); };
  var prijs = function (n) { return '€ ' + n.toFixed(2).replace('.', ','); };

  function reken() {
    var keuze = paneel.querySelector('input[name="afwerking"]:checked');
    var m2 = Math.max(0, parseInt(getal.value, 10) || 0);
    var p = parseFloat(keuze.dataset.prijs);
    var naam = keuze.nextElementSibling.firstChild.textContent.trim();
    var ex = m2 * p;
    bedrag.textContent = geld(ex);
    detail.innerHTML = '<b>' + m2 + ' m²</b> ' + naam.toLowerCase() + ' à ' + prijs(p) + ', ex. btw';
    noot.textContent = m2 < 100
      ? 'Onder 100 m² maken we een prijs op maat. Vraag gerust een offerte aan.'
      : 'Incl. 21% btw (nieuwbouw): ' + geld(ex * 1.21);
    door.href = 'offerte.html?afwerking=' + encodeURIComponent(keuze.value) + '&m2=' + m2;
    if (pas) { pas.classList.remove('in'); void pas.offsetWidth; pas.classList.add('in'); }
  }

  schuif.addEventListener('input', function () { getal.value = schuif.value; reken(); });
  getal.addEventListener('input', function () { schuif.value = Math.min(400, Math.max(10, parseInt(getal.value, 10) || 10)); reken(); });
  paneel.querySelectorAll('input[name="afwerking"]').forEach(function (r) { r.addEventListener('change', reken); });
  reken();
})();
