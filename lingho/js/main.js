/* Ling Ho Gym: gedeelde interactie */
(function () {
  'use strict';

  /* Fotomodus voor screenshots/tests: ?foto zet alles direct in eindstaat */
  if (/[?&]foto/.test(location.search)) document.documentElement.classList.add('foto');

  /* ---------- Header ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobiel menu ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    [...links.querySelectorAll('a')].forEach((a, i) => a.style.setProperty('--i', i));
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    links.addEventListener('click', (e) => {
      if (e.target.closest('a') || e.target.closest('.nav-sluit')) {
        links.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---------- Ringlicht: muisvolgende spotlight op donkere secties ---------- */
  const spots = document.querySelectorAll('.dark .spot');
  if (spots.length && matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', (e) => {
      spots.forEach((s) => {
        const r = s.parentElement.getBoundingClientRect();
        if (e.clientY < r.top - 200 || e.clientY > r.bottom + 200) return;
        s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        s.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    }, { passive: true });
  }

  /* ---------- Reveals: de ring instappen ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
    // vangnet: alles zichtbaar maken als IO niets doet (bv. 0x0-viewport)
    setTimeout(() => reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) el.classList.add('in');
    }), 900);
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Hero: fight-night opening ---------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    const woorden = hero.querySelectorAll('h1 .word');
    woorden.forEach((w, i) => w.style.setProperty('--d', (0.55 + i * 0.13) + 's'));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      hero.classList.add('lit');
      const laatste = woorden[woorden.length - 1];
      if (laatste) {
        const tShake = 550 + (woorden.length - 1) * 130 + 320;
        setTimeout(() => {
          hero.classList.add('shake');
          setTimeout(() => hero.classList.remove('shake'), 400);
        }, tShake);
      }
    }));
  }

  /* ---------- Sticky testimonials (desktop) ---------- */
  const famFotos = document.querySelectorAll('.fam-foto-stack img');
  const famVerhalen = document.querySelectorAll('.fam-verhaal');
  const famNaam = document.querySelector('.fam-naam b');
  const famRol = document.querySelector('.fam-naam small');
  if (famFotos.length && famVerhalen.length && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const i = +en.target.dataset.index;
        famFotos.forEach((f, j) => f.classList.toggle('actief', i === j));
        if (famNaam) famNaam.textContent = en.target.dataset.naam || '';
        if (famRol) famRol.textContent = en.target.dataset.rol || '';
      });
    }, { threshold: 0.5 });
    famVerhalen.forEach((v) => io2.observe(v));
  }

  /* ---------- Mobiele testimonial-dots ---------- */
  const track = document.querySelector('.fam-track');
  const dots = document.querySelectorAll('.fam-dots button');
  if (track && dots.length) {
    track.addEventListener('scroll', () => {
      const kaarten = [...track.children];
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = 1e9;
      kaarten.forEach((k, i) => {
        const d = Math.abs(k.offsetLeft + k.offsetWidth / 2 - mid);
        if (d < bd) { bd = d; best = i; }
      });
      dots.forEach((d, i) => d.classList.toggle('actief', i === best));
    }, { passive: true });
    dots.forEach((d, i) => d.addEventListener('click', () => {
      track.children[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }));
  }

  /* ---------- Openingstijden: vandaag markeren + open-nu ---------- */
  const dag = new Date().getDay(); // 0 = zo
  document.querySelectorAll('[data-dag]').forEach((tr) => {
    if (+tr.dataset.dag === dag) tr.classList.add('vandaag');
  });
  const OPEN = {
    1: [[9, 0, 11, 0], [16, 0, 22, 0]],
    2: [[9, 0, 11, 0], [16, 30, 22, 0]],
    3: [[6, 30, 11, 0], [14, 0, 22, 0]],
    4: [[6, 30, 11, 0], [16, 30, 22, 0]],
    5: [[7, 0, 11, 0], [16, 30, 20, 0]],
    6: [[9, 0, 13, 0]],
    0: [[9, 0, 13, 0]],
  };
  const nuEl = document.querySelector('[data-open-nu]');
  if (nuEl) {
    const nu = new Date();
    const m = nu.getHours() * 60 + nu.getMinutes();
    const open = (OPEN[dag] || []).some(([h1, m1, h2, m2]) => m >= h1 * 60 + m1 && m < h2 * 60 + m2);
    const en = document.documentElement.lang === 'en';
    nuEl.textContent = open ? (en ? '● Open now' : '● Nu geopend') : (en ? '● Closed now' : '● Nu gesloten');
    nuEl.style.color = open ? '#3ec97e' : '#e07a5f';
  }

  /* ---------- Tellers ---------- */
  const tellers = document.querySelectorAll('[data-tel]');
  if (tellers.length && 'IntersectionObserver' in window) {
    const io3 = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io3.unobserve(en.target);
        const el = en.target, doel = +el.dataset.tel, suf = el.dataset.suf || '';
        const t0 = performance.now(), dur = 1400;
        const stap = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          el.textContent = Math.round(doel * (1 - Math.pow(1 - p, 3))) + suf;
          if (p < 1) requestAnimationFrame(stap);
        };
        requestAnimationFrame(stap);
      });
    }, { threshold: 0.6 });
    tellers.forEach((el) => io3.observe(el));
  }
})();
