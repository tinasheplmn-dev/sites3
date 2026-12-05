#!/usr/bin/env node
/* Genereert occasions/<slug>.html uit data/voorraad.json.
   Voorraad bijwerken:
     1. pas data/voorraad.json aan (en zet foto's in assets/img/voorraad/<slug>/)
     2. node scripts/build-occasions.js
*/
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "voorraad.json"), "utf8"));
const uitDir = path.join(ROOT, "occasions");
fs.mkdirSync(uitDir, { recursive: true });

const euro = (n) => "€ " + Number(n).toLocaleString("nl-NL");
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const HEADER = `
<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="../index.html" aria-label="ML Cars home">
      <img src="../assets/img/logo-360.png" alt="ML Cars logo" width="46" height="46">
      <span class="brand-naam">ML<em>·</em>CARS</span>
    </a>
    <nav class="nav-links" aria-label="Hoofdnavigatie">
      <a href="../occasions.html">Occasions</a>
      <a href="../verkopen.html">Auto verkopen</a>
      <a href="../diensten.html">Diensten</a>
      <a href="../over-ons.html">Over ML Cars</a>
      <a href="../contact.html">Contact</a>
      <a class="nav-cta" href="tel:0648628559">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        06 48628559
      </a>
    </nav>
    <button class="nav-toggle" aria-expanded="false" aria-label="Menu openen"><span></span><span></span><span></span></button>
  </div>
</header>`;

const FOOTER = `
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-merk">
        <a class="brand" href="../index.html">
          <img src="../assets/img/logo-360.png" alt="ML Cars logo" width="46" height="46">
          <span class="brand-naam">ML<em>·</em>CARS</span>
        </a>
        <p>Eerlijke occasions in elke prijsklasse. In- en verkoop van alle merken, inkoop aan huis en APK &amp; onderhoud in 's-Hertogenbosch.</p>
      </div>
      <div>
        <h4>Menu</h4>
        <ul>
          <li><a href="../occasions.html">Occasions</a></li>
          <li><a href="../verkopen.html">Auto verkopen</a></li>
          <li><a href="../diensten.html">Diensten</a></li>
          <li><a href="../over-ons.html">Over ML Cars</a></li>
          <li><a href="../contact.html">Contact</a></li>
        </ul>
      </div>
      <div>
        <h4>Diensten</h4>
        <ul>
          <li><a href="../diensten.html#apk">APK &amp; onderhoud</a></li>
          <li><a href="../diensten.html#financiering">Financiering</a></li>
          <li><a href="../diensten.html#verzekering">Verzekering</a></li>
          <li><a href="../diensten.html#dekra">DEKRA-keuring</a></li>
        </ul>
      </div>
      <div>
        <h4>Contact</h4>
        <ul>
          <li><a href="tel:0648628559">06 48628559</a></li>
          <li><a href="https://wa.me/31648628559" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a href="mailto:info@ml-cars.nl">info@ml-cars.nl</a></li>
          <li><a href="https://maps.google.com/?q=Havendwarsstraat+5,+5211+VA+%27s-Hertogenbosch" target="_blank" rel="noopener">Havendwarsstraat 5, 's-Hertogenbosch</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-onder">
      <span>© 2026 ML Cars · 's-Hertogenbosch</span>
      <span>KvK-gegevens op aanvraag · Alle auto's worden verkocht zoals omschreven</span>
    </div>
  </div>
</footer>`;

function specsRij(label, waarde) {
  if (!waarde) return "";
  return `<div class="rij"><dt>${esc(label)}</dt><dd>${esc(waarde)}</dd></div>`;
}

function pagina(auto, alle) {
  const jpgs = Array.from({ length: auto.fotos }, (_, i) =>
    `../assets/img/voorraad/${auto.slug}/${String(i + 1).padStart(2, "0")}.jpg`
  );
  // Zonder bruikbare hoofdfoto: branded placeholder vooraan in de galerij
  const srcs = auto.fotoPlaceholder ? ["../assets/img/placeholder-auto.svg", ...jpgs] : jpgs;
  const fotoPad = (n) => `../assets/img/voorraad/${auto.slug}/${n}.jpg`;
  const waTekst = encodeURIComponent(
    `Hoi ML Cars, ik wil graag een proefrit aanvragen voor de ${auto.titel} ${auto.uitvoering} (${auto.kenteken}).`
  );
  const mailOnderwerp = encodeURIComponent(`Interesse in ${auto.titel} ${auto.uitvoering} (${auto.kenteken})`);

  const anderen = alle.filter((a) => a.slug !== auto.slug).slice(0, 3);

  const eerlijkBlok = auto.eerlijk
    ? `<div class="eerlijk-blok">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>
        <div><b>Eerlijk verhaal</b>${esc(auto.eerlijk)}</div>
      </div>`
    : "";

  const optiesBlok = auto.opties && auto.opties.length
    ? `<div class="specs-cluster reveal">
        <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>Uitrusting &amp; opties</h3>
        <div class="opties-chips">${auto.opties.map((o) => `<span class="spec-chip">${esc(o)}</span>`).join("")}</div>
      </div>`
    : "";

  const afmetingenRijen = Object.entries(auto.afmetingen || {})
    .map(([k, v]) => specsRij(k, v))
    .join("");

  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(auto.titel)} ${esc(auto.uitvoering)} · ${euro(auto.prijs)} · ML Cars</title>
  <meta name="description" content="${esc(auto.titel)} ${esc(auto.uitvoering)}, bouwjaar ${auto.bouwjaar}, ${auto.km.toLocaleString("nl-NL")} km, ${esc(auto.brandstof)}. ${euro(auto.prijs)} bij ML Cars in 's-Hertogenbosch — geen afleveringskosten.">
  <meta property="og:title" content="${esc(auto.titel)} ${esc(auto.uitvoering)} · ${euro(auto.prijs)}">
  <meta property="og:description" content="Bouwjaar ${auto.bouwjaar} · ${auto.km.toLocaleString("nl-NL")} km · ${esc(auto.brandstof)} · ML Cars 's-Hertogenbosch">
  <meta property="og:image" content="${fotoPad("01")}">
  <meta property="og:type" content="website">
  <link rel="icon" type="image/png" href="../assets/img/favicon.png">
  <link rel="preconnect" href="https://api.fontshare.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=switzer@400,500,600&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
${HEADER}
<main>
  <section class="pagina-kop" style="padding-bottom: clamp(26px, 4vw, 44px);">
    <div class="wrap">
      <nav class="kruimel" aria-label="Kruimelpad">
        <a href="../index.html">Home</a> <i>›</i> <a href="../occasions.html">Occasions</a> <i>›</i> <span>${esc(auto.titel)}</span>
      </nav>
      <h1 style="font-size:clamp(32px,4.6vw,58px);">${esc(auto.titel)} <span class="chrome">${esc(auto.uitvoering)}</span></h1>
    </div>
  </section>

  <section style="padding-bottom: clamp(72px, 10vw, 120px);">
    <div class="wrap detail-grid">
      <div>
        <div class="galerij" data-slug="${auto.slug}">
          <div class="galerij-hoofd">
            <img id="galerij-beeld" src="${srcs[0]}" alt="${esc(auto.titel)} ${esc(auto.uitvoering)} — foto 1" width="1100" height="825">
            ${srcs.length > 1 ? `
            <button class="galerij-knop vorige" type="button" aria-label="Vorige foto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
            <button class="galerij-knop volgende" type="button" aria-label="Volgende foto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
            <span class="galerij-teller"><span id="galerij-nr">1</span> / ${srcs.length}</span>` : ""}
          </div>
          ${srcs.length > 1 ? `
          <div class="galerij-thumbs" role="tablist" aria-label="Foto's">
            ${srcs.map((src, i) => `<button type="button" class="${i === 0 ? "actief" : ""}" data-i="${i}" data-src="${src}" aria-label="Foto ${i + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join("")}
          </div>` : ""}
        </div>

        <div style="margin-top:28px;display:flex;flex-direction:column;gap:0;">
          <div class="specs-cluster reveal">
            <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v6"/></svg>Algemeen</h3>
            <dl class="specs-tabel" style="margin:0;">
              ${specsRij("Kenteken", auto.kenteken)}
              ${specsRij("Bouwjaar", auto.bouwjaar)}
              ${specsRij("Kilometerstand", auto.km.toLocaleString("nl-NL") + " km")}
              ${specsRij("APK geldig tot", auto.apkVerlopen ? "APK verlopen" : auto.apk)}
              ${specsRij("Carrosserie", auto.carrosserie)}
              ${specsRij("Kleur", auto.kleur)}
              ${specsRij("Interieur", auto.interieur)}
              ${specsRij("Deuren / plaatsen", `${auto.deuren} deuren · ${auto.plaatsen} plaatsen`)}
              ${specsRij("Eerste toelating", auto.toelating)}
              ${specsRij("BTW/marge", "Marge-auto")}
            </dl>
          </div>
          <div class="specs-cluster reveal" style="margin-top:20px;">
            <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 12l4-3"/></svg>Motor &amp; rijden</h3>
            <dl class="specs-tabel" style="margin:0;">
              ${specsRij("Brandstof", auto.brandstof)}
              ${specsRij("Transmissie", auto.transmissie)}
              ${specsRij("Vermogen", auto.vermogen)}
              ${specsRij("Motorinhoud", auto.motorinhoud)}
              ${specsRij("Aandrijving", auto.aandrijving)}
              ${specsRij("Wegenbelasting", auto.wegenbelasting)}
            </dl>
          </div>
          ${afmetingenRijen ? `
          <div class="specs-cluster reveal" style="margin-top:20px;">
            <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 3 21M21 3h-8m8 0v8"/></svg>Maten &amp; gewichten</h3>
            <dl class="specs-tabel" style="margin:0;">${afmetingenRijen}</dl>
          </div>` : ""}
          ${optiesBlok}
        </div>
      </div>

      <aside class="detail-zij">
        <div class="koop-kaart">
          <div>
            <span class="plate" aria-label="Kenteken ${auto.kenteken}"><span class="eu">NL</span><span class="nr">${auto.kenteken}</span></span>
          </div>
          <div class="prijsregel">
            <span class="prijs">${euro(auto.prijs)}<small>geen afleveringskosten · rijklaar mee</small></span>
          </div>
          <p style="margin:0;color:var(--muted);font-size:15px;">${esc(auto.pitch)}</p>
          ${eerlijkBlok}
          <div class="auto-specs">
            ${auto.highlights.map((h) => `<span class="spec-chip">${esc(h)}</span>`).join("")}
          </div>
          <div class="koop-cta">
            <a class="btn btn-rood" href="tel:0648628559">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              Bel over deze auto
            </a>
            <a class="btn btn-wit" href="https://wa.me/31648628559?text=${waTekst}" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07a8.18 8.18 0 0 1-2.4-1.49 9.05 9.05 0 0 1-1.66-2.07c-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.76-.72 2-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.56.93.95-3.47-.22-.36a9.42 9.42 0 1 1 7.98 4.42zM12.05 1A11.4 11.4 0 0 0 2.2 18.1L.6 24l6.03-1.58A11.4 11.4 0 1 0 12.05 1z"/></svg>
              Proefrit aanvragen via WhatsApp
            </a>
            <a class="btn btn-ghost" href="mailto:info@ml-cars.nl?subject=${mailOnderwerp}">Mail over deze auto</a>
          </div>
          <ul class="zeker-mini">
            <li><span class="led"></span>Documentatie compleet</li>
            <li><span class="led"></span>DEKRA-keuring mogelijk op aanvraag</li>
            <li><span class="led"></span>RDW-tenaamstelling ter plaatse geregeld</li>
            <li><span class="led"></span>Inruil bespreekbaar — <a href="../verkopen.html" style="color:var(--rood-fel);">vraag een bod</a></li>
          </ul>
        </div>
      </aside>
    </div>
  </section>

  <section style="padding-bottom: clamp(72px, 10vw, 130px);">
    <div class="wrap">
      <div class="sectie-kop">
        <span class="kicker">Meer uit de voorraad
          <svg class="swoosh" viewBox="0 0 220 10" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8 C 60 -2, 160 -2, 218 6"/></svg>
        </span>
        <h2 style="font-size:clamp(28px,4vw,46px);">Ook op het <span class="chrome">terrein</span></h2>
      </div>
      <div class="auto-grid" id="anderen" data-huidig="${auto.slug}"><!-- gevuld door detail.js --></div>
    </div>
  </section>
</main>
${FOOTER}
<script src="../js/main.js"></script>
<script src="../js/voorraad.js"></script>
<script src="../js/detail.js"></script>
</body>
</html>`;
}

for (const auto of data.autos) {
  const html = pagina(auto, data.autos);
  fs.writeFileSync(path.join(uitDir, `${auto.slug}.html`), html);
  console.log(`✓ occasions/${auto.slug}.html`);
}
console.log(`\n${data.autos.length} detailpagina's gebouwd.`);
