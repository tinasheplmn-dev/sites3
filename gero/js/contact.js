/* Gero Auto's — contactformulier: validatie + mailto-compose, voorinvulling vanaf detailpagina's */
(function () {
  'use strict';

  var form = document.getElementById('contactform');
  if (!form) return;

  /* ?auto=slug → interesse-select vooraf instellen */
  var p = new URLSearchParams(window.location.search);
  var auto = p.get('auto');
  var sel = form.querySelector('[name="auto"]');
  if (auto && sel) {
    var optie = sel.querySelector('option[value="' + auto + '"]');
    if (optie) sel.value = auto;
  }

  function zetFout(naam, mis) {
    var groep = form.querySelector('[name="' + naam + '"]').closest('.veldgroep');
    if (groep) groep.classList.toggle('mis', mis);
    return !mis;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var naam = form.naam.value.trim();
    var mail = form.email.value.trim();
    var tel = form.telefoon.value.trim();
    var bericht = form.bericht.value.trim();

    var ok = true;
    ok = zetFout('naam', naam.length < 2) && ok;
    ok = zetFout('email', !(mail || tel)) && ok;
    if (mail) ok = zetFout('email', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) && ok;
    ok = zetFout('bericht', bericht.length < 5) && ok;
    if (!ok) return;

    var interesse = sel && sel.value ? sel.options[sel.selectedIndex].textContent : '';
    var onderwerp = interesse
      ? 'Vraag over ' + interesse
      : 'Vraag via geroauto.nl';
    var regels = [
      'Naam: ' + naam,
      mail ? 'E-mail: ' + mail : null,
      tel ? 'Telefoon: ' + tel : null,
      interesse ? 'Interesse in: ' + interesse : null,
      '',
      bericht
    ].filter(Boolean);

    window.location.href = 'mailto:info@geroauto.nl'
      + '?subject=' + encodeURIComponent(onderwerp)
      + '&body=' + encodeURIComponent(regels.join('\n'));

    var noot = document.getElementById('verzendnoot');
    if (noot) noot.textContent = 'Je e-mailprogramma opent met het ingevulde bericht. Verstuur die e-mail om je vraag te verzenden.';
  });
})();
