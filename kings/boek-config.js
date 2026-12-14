'use strict';
/* Instellingen van het boekingssysteem van Kings Barbers. Dit bestand is de
   ene bron voor behandelingen, prijzen en duur: de prijslijst op de site, de
   boekpagina en de beheerpagina lezen allemaal hieruit.
   Namen, prijzen en duur: overgenomen van de Bjootify-pagina van Kings
   (gezien op 7 december 2026). De werkdagen per barber zijn een aanname en
   moeten door Kings worden bevestigd. */
module.exports = {
  zaak: { naam: 'Kings Barbers', adres: "Kruisstraat 22, 5211 DV 's-Hertogenbosch", telefoon: '+31737851089', telefoonTekst: '073 785 1089', domein: 'kingsbarbers.nl' },
  /* 0 = zondag ... 6 = zaterdag; [open, sluit] in uren */
  tijden: { 2: [9, 19], 3: [9, 19], 4: [9, 20], 5: [9, 19], 6: [9, 17] },
  dicht: [],                 /* losse dichte dagen, bijvoorbeeld '2026-12-25' */
  stap: 15,                  /* om de hoeveel minuten een afspraak kan beginnen */
  minVooraf: 30,             /* minuten vooraf dat vandaag nog te boeken is */
  vooruit: 42,               /* aantal dagen vooruit */
  wachtlijst: true,          /* last-minute lijst bij volle dagen */
  email: true,
  woorden: { wie: 'barber', afspraak: 'afspraak' },
  boekPagina: 'boeken.html',
  prijsPagina: 'behandelingen.html',
  herhaal: true,             /* vaste afspraak: om de zoveel weken, zelfde tijd en barber */
  reeksAantal: 6,            /* zoveel afspraken zet een reeks in totaal vast */
  productVraag: true,        /* klant kan een product laten klaarleggen */
  producten: [],             /* vul aan met { naam, prijs } zodra Kings de lijst aanlevert; leeg = vrij tekstveld */
  reviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJ4QPljrzlxkcRWLYMJh3MrBA',
  assistent: true,           /* de vraagbaak op de site */
  assistentIntro: 'een men-only barbershop in het centrum van Den Bosch',
  cadeaubon: true,
  beheerKleur: '#8a6200',
  behandelingen: [
    { id: 'knippen', groep: 'Knippen en scheren', naam: 'Heer knippen', oms: 'Advies, knippen en finishen', prijs: 49, duur: 30, icoon: 'schaar' },
    { id: 'fade', groep: 'Knippen en scheren', naam: 'Fade met scheermes', oms: 'Zijkanten en achterkant strak met het mes', prijs: 57, duur: 45, icoon: 'mes', zoek: 'razorfade' },
    { id: 'tondeuse', groep: 'Knippen en scheren', naam: 'Tondeusecoupe', oms: 'De kortste cut, helemaal met de tondeuse', prijs: 27, duur: 15, icoon: 'tondeuse' },
    { id: 'beardtrim', groep: 'Knippen en scheren', naam: 'Beard trim & Contour shave', oms: 'Baard in model, contouren strak geschoren', prijs: 46, duur: 30, icoon: 'mes', zoek: 'baard baardtrim' },
    { id: 'scheren', groep: 'Knippen en scheren', naam: 'Klassiek scheren met warme handdoek', oms: 'Je gezicht gladgeschoren met het mes', prijs: 48, duur: 30, icoon: 'handdoek', zoek: 'shave gezicht' },
    { id: 'hoofd', groep: 'Knippen en scheren', naam: 'Hoofd gladscheren met warme handdoek', oms: 'Je hoofd helemaal glad', prijs: 45, duur: 30, icoon: 'handdoek' },
    { id: 'knippen-beard', groep: 'Combinaties', naam: 'Knippen + Beard trim & Contour shave', oms: 'Haar en baard in één afspraak', prijs: 78, duur: 60, icoon: 'schaar' },
    { id: 'tondeuse-beard', groep: 'Combinaties', naam: 'Tondeusecoupe + Beard trim & Contour shave', oms: 'Tondeuse en baard in één afspraak', prijs: 60, duur: 45, icoon: 'tondeuse' },
    { id: 'knippen-trim', groep: 'Combinaties', naam: 'Knippen + Beard trim', oms: 'Zonder contour shave', prijs: 60, duur: 45, icoon: 'schaar' },
    { id: 'kingsdeal', groep: 'Combinaties', naam: 'Kingsdeal (All-Inn)', oms: 'De volledige behandeling', prijs: 83, duur: 60, icoon: 'kroon' },
  ],
  /* dagen: op welke weekdagen iemand werkt (2 = dinsdag ... 6 = zaterdag) */
  mensen: [
    { id: 'pascal', naam: 'Pascal', rol: 'Barber en eigenaar', foto: 'assets/img/pascal.webp', dagen: [2, 3, 4, 5, 6] },
    { id: 'loran', naam: 'Loran', rol: 'Barber en eigenaar', foto: 'assets/img/loran.webp', dagen: [2, 3, 4, 5, 6] },
    { id: 'jonathan', naam: 'Jonathan', rol: 'Barber', foto: 'assets/img/jonathan.webp', dagen: [2, 3, 4, 5, 6] },
    { id: 'wiebe', naam: 'Wiebe', rol: 'Barber', foto: 'assets/img/wiebe.webp', dagen: [2, 3, 4, 5, 6] },
    { id: 'lloyd', naam: 'Lloyd', rol: 'Barber', foto: 'assets/img/lloyd.webp', dagen: [2, 3, 4, 5, 6] },
  ],
};
