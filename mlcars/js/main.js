/* ML Cars — gedeelde interactie
   Signatuur: rollende odometercijfers, toerenteller-hero, reveals, swoosh. */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header ---------- */
  const header = document.querySelector(".site-header");
  const onScrollHeader = () => header && header.classList.toggle("is-scrolled", window.scrollY > 10);
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* ---------- Mobiel menu ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      })
    );
  }

  /* ---------- Actieve navigatie ---------- */
  const pad = location.pathname.replace(/index\.html$/, "");
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href");
    if (!href || href.startsWith("tel:") || href.startsWith("https:")) return;
    const doel = new URL(href, location.href).pathname.replace(/index\.html$/, "");
    if (doel === pad || (doel.includes("occasions") && pad.includes("occasions"))) {
      a.classList.add("actief");
    }
  });

  /* ---------- Odometer: rollende cijfers ----------
     <span class="odo" data-waarde="209027" data-suffix=" km"></span>
     Bouwt per cijfer een verticale strip 0–9 die naar het doelcijfer rolt. */
  function bouwOdo(el) {
    if (el.dataset.gebouwd) return;
    el.dataset.gebouwd = "1";
    const raw = el.dataset.waarde || el.textContent.trim();
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const str = Number(raw).toLocaleString("nl-NL");
    el.textContent = "";
    if (prefix) {
      const p = document.createElement("span");
      p.className = "odo-sep";
      p.textContent = prefix;
      el.appendChild(p);
    }
    for (const ch of str) {
      if (/\d/.test(ch)) {
        const d = document.createElement("span");
        d.className = "odo-d";
        const strip = document.createElement("span");
        strip.textContent = "0\n1\n2\n3\n4\n5\n6\n7\n8\n9".replace(/\n/g, "");
        // aparte regels per cijfer:
        strip.textContent = "";
        for (let i = 0; i <= 9; i++) {
          const r = document.createElement("span");
          r.style.display = "block";
          r.textContent = String(i);
          strip.appendChild(r);
        }
        strip.dataset.doel = ch;
        d.appendChild(strip);
        el.appendChild(d);
      } else {
        const s = document.createElement("span");
        s.className = "odo-sep";
        s.textContent = ch;
        el.appendChild(s);
      }
    }
    if (suffix) {
      const s = document.createElement("span");
      s.className = "odo-sep";
      s.textContent = suffix;
      el.appendChild(s);
    }
  }

  function rolOdo(el) {
    if (el.dataset.gerold) return;
    el.dataset.gerold = "1";
    const strips = el.querySelectorAll(".odo-d > span");
    strips.forEach((strip, i) => {
      const doel = Number(strip.dataset.doel);
      if (prefersReduced) {
        strip.style.transition = "none";
        strip.style.transform = `translateY(-${doel}em)`;
        return;
      }
      strip.style.transitionDelay = `${i * 0.07}s`;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          strip.style.transform = `translateY(-${doel}em)`;
        })
      );
    });
  }

  document.querySelectorAll(".odo").forEach(bouwOdo);

  /* ---------- Reveals + odometers + swoosh via IntersectionObserver ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        e.target.querySelectorAll(".odo").forEach(rolOdo);
        if (e.target.classList.contains("odo")) rolOdo(e.target);
        io.unobserve(e.target);
      }
    },
    { threshold: 0.25, rootMargin: "0px 0px -8% 0px" }
  );
  document.querySelectorAll(".reveal, .kicker, .odo, .stap").forEach((el) => io.observe(el));

  /* ---------- Ticker: verdubbel de set voor een naadloze loop ---------- */
  document.querySelectorAll(".ticker-baan").forEach((baan) => {
    baan.appendChild(baan.querySelector(".ticker-set").cloneNode(true));
  });

  /* ---------- Card-tilt (alleen fijne pointers) ---------- */
  if (window.matchMedia("(pointer: fine)").matches && !prefersReduced) {
    document.querySelectorAll(".auto-card").forEach((card) => {
      card.addEventListener("pointermove", (ev) => {
        const r = card.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 3.5).toFixed(2)}deg) rotateY(${(x * 3.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Toerenteller in de hero ----------
     Naald slaat aan bij laden (contact-moment) en volgt daarna de
     scrollpositie van de pagina — de site als rit. */
  const naald = document.querySelector(".dial-naald");
  const hero = document.querySelector(".hero");
  if (naald && hero) {
    const RUST = -132; // graden (0 op de teller)
    const MAX = 132;   // rode gebied, einde schaal
    let doel = RUST;
    let stand = RUST;

    // contact aan: sweep naar max en terug
    const start = () => {
      hero.classList.add("is-gestart");
      if (prefersReduced) return;
      naald.style.transition = "transform 0.75s cubic-bezier(0.5, 0, 0.3, 1)";
      naald.style.transform = `rotate(${MAX}deg)`;
      setTimeout(() => {
        naald.style.transform = `rotate(${RUST}deg)`;
      }, 800);
      setTimeout(() => {
        naald.style.transition = "";
        volgScroll();
      }, 1700);
    };

    // daarna: toeren = scrollvoortgang van de hele pagina
    let actief = false;
    function volgScroll() {
      actief = true;
      const tik = () => {
        const maxScroll = document.documentElement.scrollHeight - innerHeight;
        const p = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0;
        doel = RUST + p * (MAX - RUST);
        stand += (doel - stand) * 0.12;
        naald.style.transform = `rotate(${stand.toFixed(2)}deg)`;
        if (actief) requestAnimationFrame(tik);
      };
      requestAnimationFrame(tik);
    }

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  } else if (hero) {
    hero.classList.add("is-gestart");
  }

  /* ---------- Vandaag markeren in openingstijden ---------- */
  const dag = new Date().getDay(); // 0 = zondag
  document.querySelectorAll(".uur[data-dag]").forEach((rij) => {
    if (Number(rij.dataset.dag) === dag) rij.classList.add("vandaag");
  });

  /* ---------- Hook voor dynamisch gerenderde content (voorraad.js) ---------- */
  function bindTilt(scope) {
    if (!window.matchMedia("(pointer: fine)").matches || prefersReduced) return;
    scope.querySelectorAll(".auto-card").forEach((card) => {
      if (card.dataset.tilt) return;
      card.dataset.tilt = "1";
      card.addEventListener("pointermove", (ev) => {
        const r = card.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 3.5).toFixed(2)}deg) rotateY(${(x * 3.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  window.MLC = {
    activeer(scope) {
      scope.querySelectorAll(".odo").forEach(bouwOdo);
      scope.querySelectorAll(".reveal, .odo").forEach((el) => io.observe(el));
      bindTilt(scope);
    },
  };
})();
