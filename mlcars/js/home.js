/* Home: drie uitgelichte auto's uit de voorraad. */
(function () {
  "use strict";
  const doel = document.getElementById("uitgelicht");
  if (!doel) return;
  window.MLCVoorraad.laad("").then((data) => {
    const uitgelicht = data.autos.filter((a) => a.uitgelicht).slice(0, 3);
    doel.innerHTML = uitgelicht.map((a, i) => window.MLCVoorraad.kaart(a, "", i)).join("");
    window.MLC.activeer(doel);
  });
})();
