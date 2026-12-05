/* Nafaas: contactformulier naar de beheeromgeving (POST /api/aanvraag).
   Fail-open: zonder JavaScript staan het adres en e-mailadres gewoon op de pagina. */
(function () {
  'use strict';
  var form = document.querySelector('[data-contact]');
  if (!form) return;
  var klaar = document.querySelector('[data-contact-klaar]');
  function fout(veld, tekst) {
    var el = form.querySelector('[data-fout="' + veld + '"]');
    if (!el) return;
    el.textContent = tekst || ''; el.hidden = !tekst;
    var invoer = form.querySelector('[name="' + veld + '"]');
    if (invoer) invoer.closest('.veld').classList.toggle('heeft-fout', !!tekst);
  }
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    ['naam', 'contact', 'bericht', 'algemeen'].forEach(function (v) { fout(v, ''); });
    var naam = form.naam.value.trim(), contact = form.contact.value.trim(), bericht = form.bericht.value.trim();
    var ok = true;
    if (!naam) { fout('naam', 'Vul je naam in.'); ok = false; }
    if (!contact) { fout('contact', 'Vul een telefoonnummer of e-mailadres in, anders kunnen we niet antwoorden.'); ok = false; }
    if (!bericht) { fout('bericht', 'Schrijf even wat je wilt vragen.'); ok = false; }
    if (!ok) return;
    var knop = form.querySelector('[data-verstuur]');
    knop.disabled = true; knop.textContent = 'Versturen...';
    try {
      var r = await fetch('/api/aanvraag', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ naam: naam, telefoon: contact, bericht: bericht }) });
      var j = await r.json();
      if (!j.ok) throw new Error(j.fout || '?');
      form.hidden = true;
      if (klaar) { klaar.hidden = false; var nr = klaar.querySelector('[data-contact-nummer]'); if (nr) nr.textContent = 'Bericht ' + j.id; }
    } catch (err) {
      fout('algemeen', 'Versturen lukte niet (' + err.message + '). Probeer het nog eens, of mail naar nafaasre@gmail.com.');
      knop.disabled = false; knop.textContent = 'Verstuur je bericht';
    }
  });
})();
