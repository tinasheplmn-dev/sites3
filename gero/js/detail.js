/* Gero Auto's — autodetailpagina: galerij, thumbs, lightbox met toetsenbord en swipe */
(function () {
  'use strict';

  var galerij = document.querySelector('.galerij');
  if (!galerij) return;

  var fotos = JSON.parse(galerij.dataset.fotos || '[]');
  var alt = galerij.dataset.alt || '';
  var idx = 0;

  var hoofdImg = galerij.querySelector('.hoofdfoto img');
  var telBadge = galerij.querySelector('.telbadge');
  var duimen = Array.prototype.slice.call(document.querySelectorAll('.duimstrip button'));

  var bak = document.querySelector('.lichtbak');
  var bakImg = bak ? bak.querySelector('img') : null;
  var bakTel = bak ? bak.querySelector('.lb-tel') : null;

  function toon(n, metBak) {
    idx = (n + fotos.length) % fotos.length;
    hoofdImg.src = fotos[idx];
    hoofdImg.alt = alt + ' — foto ' + (idx + 1);
    if (telBadge) telBadge.textContent = (idx + 1) + ' / ' + fotos.length;
    duimen.forEach(function (d, i) { d.classList.toggle('actief', i === idx); });
    var actieveDuim = duimen[idx];
    if (actieveDuim && actieveDuim.scrollIntoView) {
      actieveDuim.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
    if (metBak && bakImg) {
      bakImg.src = fotos[idx];
      bakImg.alt = hoofdImg.alt;
      if (bakTel) bakTel.textContent = (idx + 1) + ' / ' + fotos.length;
    }
  }

  galerij.querySelector('.pijlknop.links').addEventListener('click', function (e) { e.stopPropagation(); toon(idx - 1); });
  galerij.querySelector('.pijlknop.rechts').addEventListener('click', function (e) { e.stopPropagation(); toon(idx + 1); });
  duimen.forEach(function (d, i) { d.addEventListener('click', function () { toon(i); }); });

  /* swipe op hoofdfoto */
  var straatX = null;
  galerij.querySelector('.hoofdfoto').addEventListener('touchstart', function (e) {
    straatX = e.touches[0].clientX;
  }, { passive: true });
  galerij.querySelector('.hoofdfoto').addEventListener('touchend', function (e) {
    if (straatX === null) return;
    var d = e.changedTouches[0].clientX - straatX;
    if (Math.abs(d) > 40) toon(d < 0 ? idx + 1 : idx - 1);
    straatX = null;
  }, { passive: true });

  /* lightbox */
  function bakOpen() {
    if (!bak) return;
    toon(idx, true);
    bak.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function bakDicht() {
    bak.classList.remove('open');
    document.body.style.overflow = '';
  }
  galerij.querySelector('.hoofdfoto').addEventListener('click', bakOpen);
  if (bak) {
    bak.querySelector('.sluit').addEventListener('click', bakDicht);
    bak.querySelector('.lb-pijl.links').addEventListener('click', function () { toon(idx - 1, true); });
    bak.querySelector('.lb-pijl.rechts').addEventListener('click', function () { toon(idx + 1, true); });
    bak.addEventListener('click', function (e) { if (e.target === bak) bakDicht(); });
    var bakStraat = null;
    bak.addEventListener('touchstart', function (e) { bakStraat = e.touches[0].clientX; }, { passive: true });
    bak.addEventListener('touchend', function (e) {
      if (bakStraat === null) return;
      var d = e.changedTouches[0].clientX - bakStraat;
      if (Math.abs(d) > 40) toon(d < 0 ? idx + 1 : idx - 1, true);
      bakStraat = null;
    }, { passive: true });
  }
  document.addEventListener('keydown', function (e) {
    var open = bak && bak.classList.contains('open');
    if (e.key === 'Escape' && open) bakDicht();
    if (e.key === 'ArrowRight') toon(idx + 1, open);
    if (e.key === 'ArrowLeft') toon(idx - 1, open);
  });

  /* volgende foto's alvast laden */
  fotos.slice(1, 4).forEach(function (f) { var im = new Image(); im.src = f; });
})();
