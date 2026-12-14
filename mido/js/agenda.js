/* Agenda van Mido Barbershop: de enige bron voor openingstijden, diensten en beschikbaarheid.
   Dit bestand wordt door de browser (js/boeken.js) én door server.js gebruikt, zodat beide
   exact dezelfde tijden uitrekenen. Pas hier aan, nergens anders. */
(function (root, maak) {
  var a = maak();
  if (typeof module === 'object' && module.exports) module.exports = a; else root.BOEKING = a;
})(this, function () {
  'use strict';
  var cfg = {
    sleutel: 'mido',
    zaak: 'Mido Barbershop',
    kort: 'Mido',
    aanhef: 'Hoi Mido',
    adres: "Orthenstraat 37, 5211 SV 's-Hertogenbosch",
    whatsapp: '31614553965',
    telefoon: '06 14 55 39 65',
    stap: 15,                 /* minuten per tijdslot */
    vooruit: 42,              /* dagen vooruit te boeken */
    minimaalVooraf: 60,       /* minuten: geen boeking binnen een uur vanaf nu */
    stoelen: 1,               /* afspraken die tegelijk kunnen lopen (één barbier) */
    /* 0 = zondag. null = gesloten. Bron: bedrijfsvermelding, te bevestigen (zie README). */
    open: { 0: null, 1: ['10:00', '20:00'], 2: ['10:00', '20:00'], 3: ['10:00', '20:00'], 4: ['10:00', '20:00'], 5: ['10:00', '20:00'], 6: ['10:00', '20:00'] },
    gesloten: [],             /* losse datums 'JJJJ-MM-DD' waarop de zaak dicht is */
    diensten: {
      knippen:         { naam: 'Knippen',                 duur: 30 },
      'knippen-baard': { naam: 'Knippen en baard',        duur: 45 },
      baard:           { naam: 'Baard trimmen en vormen', duur: 20 },
      scheren:         { naam: 'Klassiek scheren',        duur: 30 },
      kind:            { naam: 'Kinderen knippen',        duur: 30 },
      'all-in':        { naam: 'All-in verzorging',       duur: 60 }
    }
  };

  cfg.naarMin = function (t) { var p = String(t).split(':'); return Number(p[0]) * 60 + Number(p[1]); };
  cfg.vanMin = function (n) { return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  cfg.iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* Alle vrije starttijden op een dag voor een behandeling van `duur` minuten.
     bezet: lijst van [startMinuut, eindMinuut] van bestaande afspraken op die dag. */
  cfg.vrijeSlots = function (datum, duur, bezet, nu) {
    nu = nu || new Date(); bezet = bezet || [];
    var d = new Date(datum + 'T12:00:00');
    if (isNaN(d)) return [];
    var vandaag = new Date(nu); vandaag.setHours(0, 0, 0, 0);
    var grens = new Date(vandaag); grens.setDate(grens.getDate() + cfg.vooruit); grens.setHours(23, 59, 59);
    if (d < vandaag || d > grens) return [];
    if (cfg.gesloten.indexOf(datum) > -1) return [];
    var uren = cfg.open[d.getDay()];
    if (!uren) return [];
    var open = cfg.naarMin(uren[0]), dicht = cfg.naarMin(uren[1]);
    var isVandaag = cfg.iso(nu) === datum;
    var vroegst = nu.getHours() * 60 + nu.getMinutes() + cfg.minimaalVooraf;
    var uit = [];
    for (var t = open; t + duur <= dicht; t += cfg.stap) {
      if (isVandaag && t < vroegst) continue;
      var druk = 0;
      for (var i = 0; i < bezet.length; i++) if (t < bezet[i][1] && t + duur > bezet[i][0]) druk++;
      if (druk < cfg.stoelen) uit.push(cfg.vanMin(t));
    }
    return uit;
  };
  return cfg;
});
