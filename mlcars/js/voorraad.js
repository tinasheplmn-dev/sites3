/* ML Cars — voorraad laden en als auto-cards renderen.
   Data: data/voorraad.json (één bestand, makkelijk bij te werken). */
(function () {
  "use strict";

  const CAMERA_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
  const PIJL_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';

  function euro(n) {
    return "€ " + Number(n).toLocaleString("nl-NL");
  }

  function badgeVoor(auto) {
    if (auto.apkVerlopen) return '<span class="auto-badge donker">APK verlopen</span>';
    if (/automaat/i.test(auto.transmissie)) return '<span class="auto-badge">Automaat</span>';
    if (auto.carrosserie === "Bedrijfswagen") return '<span class="auto-badge donker">Grijs kenteken</span>';
    if (auto.km < 150000) return '<span class="auto-badge">Lage km-stand · NAP</span>';
    return "";
  }

  function kaart(auto, basis, delay) {
    const foto = auto.fotoPlaceholder
      ? `${basis}assets/img/placeholder-auto.svg`
      : `${basis}assets/img/voorraad/${auto.slug}/thumb.jpg`;
    const link = `${basis}occasions/${auto.slug}.html`;
    return `
<article class="auto-card reveal"${delay ? ` data-delay="${delay}"` : ""}>
  <a class="card-link" href="${link}" aria-label="${auto.titel} ${auto.uitvoering} bekijken"></a>
  <div class="auto-foto">
    ${badgeVoor(auto)}
    <img src="${foto}" alt="${auto.titel} ${auto.uitvoering} (${auto.bouwjaar})" loading="lazy" width="640" height="480">
    <span class="foto-tel">${CAMERA_SVG}${auto.fotos}</span>
  </div>
  <div class="auto-info">
    <div class="auto-titelrij">
      <div>
        <h3>${auto.titel}</h3>
        <span class="uitvoering">${auto.uitvoering}</span>
      </div>
      <span class="plate" aria-label="Kenteken ${auto.kenteken}"><span class="eu">NL</span><span class="nr">${auto.kenteken}</span></span>
    </div>
    <div class="auto-specs">
      <span class="spec-chip">${auto.bouwjaar}</span>
      <span class="spec-chip">${auto.km.toLocaleString("nl-NL")} km</span>
      <span class="spec-chip">${auto.brandstof}</span>
      <span class="spec-chip">${/automaat/i.test(auto.transmissie) ? "Automaat" : "Handgeschakeld"}</span>
    </div>
    <div class="auto-voet">
      <div class="auto-prijs">
        <span class="prijs">${euro(auto.prijs)}</span>
        <small>geen afleveringskosten</small>
      </div>
      <span class="pijl">${PIJL_SVG}</span>
    </div>
  </div>
</article>`;
  }

  window.MLCVoorraad = {
    laad(basis) {
      return fetch(`${basis}data/voorraad.json`).then((r) => r.json());
    },
    kaart,
  };
})();
