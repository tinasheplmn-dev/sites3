/* Gastrobar 6: aanvraagformulieren (contact, gezelschappen), powered by Mettafel.
   Stuurt naar /api/aanvraag; lukt dat niet, dan opent de mailclient met alles al ingevuld. */
(function () {
  'use strict';
  document.querySelectorAll('form[data-aanvraag]').forEach(function (form) {
    var knop = form.querySelector('button[type="submit"]');
    var fout = form.querySelector('[data-fout]');
    var klaar = document.getElementById(form.getAttribute('data-klaar'));
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (fout) fout.hidden = true;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });
      data.onderwerp = data.onderwerp || form.getAttribute('data-aanvraag');
      if (!data.naam || !data.email) { if (fout) { fout.textContent = 'Vul minstens je naam en e-mailadres in, dan kunnen we antwoorden.'; fout.hidden = false; } return; }
      var tekst = knop.textContent;
      knop.disabled = true; knop.textContent = 'Versturen...';
      try {
        var r = await fetch('/api/aanvraag', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        var j = await r.json();
        if (!j.ok) throw new Error(j.fout || 'onbekend');
        form.hidden = true;
        if (klaar) {
          var nr = klaar.querySelector('[data-nummer]');
          if (nr) nr.textContent = 'Aanvraag ' + j.id;
          klaar.hidden = false;
          klaar.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } catch (err) {
        /* terugvalroute: de mailclient met alles ingevuld */
        var regels = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
        location.href = 'mailto:info@gastrobar6.nl?subject=' + encodeURIComponent(data.onderwerp) + '&body=' + encodeURIComponent(regels);
        knop.disabled = false; knop.textContent = tekst;
      }
    });
  });
})();
