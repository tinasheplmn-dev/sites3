/* Detailpagina: fotogalerij + "meer uit de voorraad". */
(function () {
  "use strict";

  /* ---------- Galerij ---------- */
  const galerij = document.querySelector(".galerij");
  if (galerij) {
    const beeld = document.getElementById("galerij-beeld");
    const nr = document.getElementById("galerij-nr");
    const thumbs = [...galerij.querySelectorAll(".galerij-thumbs button")];
    const srcs = thumbs.length ? thumbs.map((t) => t.dataset.src) : [beeld.src];
    const totaal = srcs.length;
    let i = 0;

    function toon(n) {
      i = (n + totaal) % totaal;
      beeld.src = srcs[i];
      beeld.alt = beeld.alt.replace(/foto \d+/, `foto ${i + 1}`);
      if (nr) nr.textContent = i + 1;
      thumbs.forEach((t, ti) => t.classList.toggle("actief", ti === i));
      const actieveThumb = thumbs[i];
      if (actieveThumb) actieveThumb.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    }

    galerij.querySelector(".vorige")?.addEventListener("click", () => toon(i - 1));
    galerij.querySelector(".volgende")?.addEventListener("click", () => toon(i + 1));
    thumbs.forEach((t) => t.addEventListener("click", () => toon(Number(t.dataset.i))));

    document.addEventListener("keydown", (e) => {
      if (totaal < 2) return;
      if (e.key === "ArrowLeft") toon(i - 1);
      if (e.key === "ArrowRight") toon(i + 1);
    });

    // swipe op mobiel
    let startX = null;
    const hoofd = galerij.querySelector(".galerij-hoofd");
    hoofd.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
    hoofd.addEventListener(
      "touchend",
      (e) => {
        if (startX === null || totaal < 2) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 45) toon(dx > 0 ? i - 1 : i + 1);
        startX = null;
      },
      { passive: true }
    );
  }

  /* ---------- Meer uit de voorraad ---------- */
  const anderen = document.getElementById("anderen");
  if (anderen) {
    window.MLCVoorraad.laad("../").then((data) => {
      const huidig = anderen.dataset.huidig;
      const rest = data.autos.filter((a) => a.slug !== huidig).slice(0, 3);
      anderen.innerHTML = rest.map((a, ix) => window.MLCVoorraad.kaart(a, "../", ix)).join("");
      window.MLC.activeer(anderen);
    });
  }
})();
