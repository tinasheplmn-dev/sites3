/* Occasions: filterbaar aanbod-grid. */
(function () {
  "use strict";
  const grid = document.getElementById("aanbod");
  if (!grid) return;

  const selBrandstof = document.getElementById("f-brandstof");
  const selTransmissie = document.getElementById("f-transmissie");
  const selPrijs = document.getElementById("f-prijs");
  const selBouwjaar = document.getElementById("f-bouwjaar");
  const selSorteer = document.getElementById("f-sorteer");
  const teller = document.getElementById("f-teller");
  const reset = document.getElementById("f-reset");

  let autos = [];

  function pas() {
    let lijst = [...autos];
    if (selBrandstof.value) lijst = lijst.filter((a) => a.brandstof === selBrandstof.value);
    if (selTransmissie.value === "Automaat") lijst = lijst.filter((a) => /automaat/i.test(a.transmissie));
    if (selTransmissie.value === "Handgeschakeld") lijst = lijst.filter((a) => !/automaat/i.test(a.transmissie));
    if (selPrijs.value) {
      const [min, max] = selPrijs.value.split("-").map(Number);
      lijst = lijst.filter((a) => a.prijs >= min && a.prijs <= max);
    }
    if (selBouwjaar.value) lijst = lijst.filter((a) => a.bouwjaar >= Number(selBouwjaar.value));

    const s = selSorteer.value;
    if (s === "prijs-op") lijst.sort((a, b) => a.prijs - b.prijs);
    if (s === "prijs-neer") lijst.sort((a, b) => b.prijs - a.prijs);
    if (s === "km") lijst.sort((a, b) => a.km - b.km);
    if (s === "bouwjaar") lijst.sort((a, b) => b.bouwjaar - a.bouwjaar);

    teller.textContent = lijst.length === 1 ? "1 auto" : `${lijst.length} auto's`;
    if (!lijst.length) {
      grid.innerHTML = `<div class="geen-resultaat" style="grid-column:1/-1;">
        <p style="margin:0 0 6px;font-weight:600;color:var(--wit);">Geen auto's binnen deze filters.</p>
        <p style="margin:0;">Onze voorraad wisselt snel — bel <a href="tel:0648628559" style="color:var(--rood-fel);">06 48628559</a>, misschien komt er net iets binnen.</p>
      </div>`;
      return;
    }
    grid.innerHTML = lijst.map((a, i) => window.MLCVoorraad.kaart(a, "", i % 3)).join("");
    window.MLC.activeer(grid);
  }

  [selBrandstof, selTransmissie, selPrijs, selBouwjaar, selSorteer].forEach((el) =>
    el.addEventListener("change", pas)
  );
  reset.addEventListener("click", () => {
    [selBrandstof, selTransmissie, selPrijs, selBouwjaar].forEach((el) => (el.value = ""));
    selSorteer.value = "prijs-op";
    pas();
  });

  window.MLCVoorraad.laad("").then((data) => {
    autos = data.autos;
    // bouwjaar-opties op basis van de voorraad
    const jaren = [...new Set(autos.map((a) => a.bouwjaar))].sort((a, b) => a - b);
    selBouwjaar.innerHTML =
      '<option value="">Bouwjaar (alle)</option>' +
      jaren.map((j) => `<option value="${j}">${j} of nieuwer</option>`).join("");
    selSorteer.value = "prijs-op";
    pas();
  });
})();
