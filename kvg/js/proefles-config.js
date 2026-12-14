/* KVG: instellingen van de proeflesplanner (js/proefles.js).
   De lessen en tijden komen uit het rooster in _bouw/bouw.mjs (window.KVG_LESSEN in js/rooster-data.js):
   pas je het rooster daar aan, dan klopt de planner vanzelf.
   Een dag waarop de zaal dicht is: zet de datum (jjjj-mm-dd) in 'gesloten'.
   demo: true toont de regel "Voorbeeld" onder de planner. Zet op false zodra de achterkant is aangesloten. */
window.PROEFLES = {
  sleutel: 'kvg-proefles',
  demo: true,
  club: {
    naam: 'KVG Kickboksen',
    adres: "Eekbrouwersweg 2G, 5233 VG 's-Hertogenbosch",
    tel: '06 551 237 02',
    mail: 'info@kickboksendenbosch.nl'
  },
  iconen: { sluit: 'i-kruis' },
  /* 'voor' in elke les verwijst naar het antwoord op "Voor wie plan je de proefles?" */
  groepVeld: 'voor',
  lessen: window.KVG_LESSEN || [],
  standaardLes: function (a) { return { kind46: 'kabouters', kind711: 'kids', jeugd: 'jeugd' }[a.voor] || 'bokszak'; },
  /* sluitingsdagen uit de jaarplanning 2026-2027 */
  gesloten: ['2026-12-24', '2026-12-26', '2026-12-31', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-03-28', '2027-03-29', '2027-04-27', '2027-05-05', '2027-05-06', '2027-05-16', '2027-05-17'],
  wie: function (a) {
    var groep = { kind46: '4-6 jaar', kind711: '7-11 jaar', jeugd: 'jeugd 12-17 jaar' }[a.voor];
    if (a.kind) return 'Voor ' + a.kind + ' (' + groep + '), aangemeld door ' + a.naam;
    return 'Voor ' + a.naam + (groep ? ' (' + groep + ')' : '');
  },
  tekst: {
    geenNaam: 'Vul je voornaam in, dan weet de trainer wie er komt.',
    geenAkkoord: 'Vink aan dat wie komt trainen fit genoeg is om te sporten.',
    geweest: 'Eén gratis proefles per persoon. Verder trainen? Bekijk de prijzen of app ons.',
    agenda: 'Sportkleding is genoeg, materiaal krijg je te leen. Gratis parkeren voor de deur.'
  },
  /* Voorbeeld van de mails die de achterkant straks automatisch verstuurt. */
  mails: function (a, b, esc) {
    var naam = esc(a.naam), m = b.moment, les = esc(b.les.naam), prijs = b.les.prijs || '€39';
    var wie = a.kind ? 'De gratis proefles van ' + esc(a.kind) : 'Je gratis proefles';
    return [
      { moment: 'Direct', onderwerp: 'De proefles staat vast, ' + naam,
        tekst: '<p>Hoi ' + naam + ',</p><p>' + wie + ' (' + les + ') is op <strong>' + b.wanneer + ' om ' + m.van + ' uur</strong>, aan de Eekbrouwersweg 2G in Den Bosch.</p><p>Sportkleding is genoeg: materiaal krijg je te leen. Je parkeert gratis voor de deur.</p><p class="mail-knoppen"><span>Zet in agenda</span><span>Verplaats</span><span>Annuleer</span></p><p>Tot dan. Osu!<br>Koos, KVG Kickboksen</p>' },
      { moment: '24 uur vooraf', onderwerp: 'Morgen train je bij KVG',
        tekst: '<p>Hoi ' + naam + ',</p><p>Morgen om ' + m.van + ' uur is de proefles. We verwachten je.</p><p class="mail-knoppen"><span>Route</span><span>Verplaats</span></p>' },
      { moment: '2 uur vooraf', onderwerp: 'Tot straks, ' + naam,
        tekst: '<p>Over twee uur begint de proefles. Meld je bij binnenkomst bij de trainer, dan helpen we je op weg.</p><p>Kun je toch niet? Laat het even weten.</p><p class="mail-knoppen"><span>App KVG</span></p>' },
      { moment: 'De dag erna', onderwerp: 'Hoe was de eerste training?',
        tekst: '<p>Hoi ' + naam + ',</p><p>Goed dat je er was. Smaakt het naar meer? Trainen kan vanaf <strong>' + prijs + ' per maand</strong>.</p><p class="mail-knoppen"><span>Bekijk de prijzen</span><span>Stel een vraag</span></p>' }
    ];
  }
};
