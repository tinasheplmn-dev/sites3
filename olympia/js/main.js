/* main.js: wat Olympia eigen heeft, bovenop motion.js.
   Alles fail-open: zonder dit script staat er een complete, werkende site. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Live openstatus ----------
     Maandag tot en met vrijdag 07.00 tot 22.00, weekend 07.00 tot 18.00.
     Zonder script staat de vaste regel er. */
  var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function sluit(dag) { return dag === 0 || dag === 6 ? 18 : 22; }
  function status() {
    var nu = new Date();
    var dag = nu.getDay();
    var uur = nu.getHours() + nu.getMinutes() / 60;
    if (uur >= 7 && uur < sluit(dag)) return { open: true, tekst: 'Nu open, tot ' + sluit(dag) + '.00 uur' };
    if (uur < 7) return { open: false, tekst: 'Vandaag open vanaf 07.00 uur' };
    return { open: false, tekst: 'Morgen weer open vanaf 07.00 uur' };
  }
  document.querySelectorAll('[data-openstatus]').forEach(function (el) {
    var s = status();
    var stip = el.querySelector('.stip');
    var tekst = el.querySelector('[data-status-tekst]');
    if (stip) stip.classList.toggle('dicht', !s.open);
    if (tekst) tekst.textContent = s.tekst;
  });
  /* vandaag oplichten in de tijdentabel */
  var vandaag = dagen[new Date().getDay()];
  document.querySelectorAll('[data-dag="' + vandaag + '"]').forEach(function (el) { el.classList.add('vandaag'); });

  /* ---------- Carrousel-pijlen ---------- */
  document.querySelectorAll('[data-pijlen]').forEach(function (groep) {
    var rij = document.getElementById(groep.getAttribute('data-pijlen'));
    if (!rij) return;
    groep.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var kaart = rij.firstElementChild;
        var stap = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: b.dataset.richting === 'terug' ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- Formulieren (gratis dagpas en vragen) ----------
     Versturen naar de eigen backend. Lukt dat niet, dan valt het terug op
     een mail met alles al ingevuld, zodat er nooit een aanvraag verloren gaat. */
  document.querySelectorAll('form[data-aanvraag]').forEach(function (form) {
    var soort = form.getAttribute('data-aanvraag');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (veld) {
        var fout = form.querySelector('[data-fout-voor="' + veld.name + '"]');
        var leeg = !veld.value.trim();
        var slecht = !leeg && veld.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(veld.value);
        if (fout) {
          fout.hidden = !(leeg || slecht);
          fout.textContent = leeg ? 'Vul dit even in.' : 'Dit e-mailadres klopt nog niet helemaal.';
        }
        if (leeg || slecht) { if (ok) veld.focus(); ok = false; }
      });
      if (!ok) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var knop = form.querySelector('button[type="submit"]');
      knop.disabled = true;
      knop.setAttribute('aria-busy', 'true');
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); })
        .then(function () { klaar(form); })
        .catch(function () {
          var regels = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
          var onderwerp = soort === 'proeftraining' ? 'Aanvraag gratis dagpas' : 'Vraag via de website';
          location.href = 'mailto:info@olympiagymdenbosch.nl?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels);
          klaar(form);
        });
    });
  });
  function klaar(form) {
    var bev = document.getElementById(form.getAttribute('data-bevestiging'));
    form.hidden = true;
    if (bev) { bev.hidden = false; bev.setAttribute('tabindex', '-1'); bev.focus(); }
  }
})();
