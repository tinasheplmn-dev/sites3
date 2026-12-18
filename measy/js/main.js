/* M-EASY FIT — filmische interactielaag
   Progressive enhancement: alles hieronder is extra; de pagina werkt zonder JS.
   In capture-modus (webdriver / verborgen tab) blijven reveals zichtbaar. */
(function () {
  'use strict';

  const doc = document.documentElement;
  const verminderd = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (navigator.webdriver || document.visibilityState === 'hidden') doc.classList.add('capture');

  // Engelse homepage staat in en/: paden en teksten daarop aanpassen
  const EN = doc.lang === 'en';
  const BASIS = EN ? '../' : '';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* ── Hero-video: juiste bron per formaat ──
     Desktop draait de volledige film als stille loop; hetzelfde bestand als in
     SC.07, dus de browser downloadt hem maar één keer. */
  const heroVideo = $('#heroVideo');
  const mobiel = matchMedia('(max-width: 760px)');
  function zetHeroBron() {
    const bron = BASIS + (mobiel.matches ? 'assets/video/hero-mobile.mp4' : 'assets/video/film.mp4');
    const poster = BASIS + (mobiel.matches ? 'assets/img/poster-hero-mobile.jpg' : 'assets/img/poster-hero-desktop.jpg');
    if (heroVideo.getAttribute('src') !== bron) {
      heroVideo.setAttribute('poster', poster);
      heroVideo.setAttribute('src', bron);
      heroVideo.play().catch(() => {});
    }
  }
  zetHeroBron();
  mobiel.addEventListener('change', zetHeroBron);
  addEventListener('resize', zetHeroBron, { passive: true });

  /* ── Filmleader-intro (1x per sessie) ── */
  const leader = $('#leader');
  const heroTitel = $('#heroTitel');
  function startHero() {
    doc.classList.add('intro-klaar');
    heroTitel.classList.add('gestart');
  }
  let introGedaan = false;
  try { introGedaan = sessionStorage.getItem('measy-leader') === '1'; } catch (e) {}

  if (introGedaan || verminderd || doc.classList.contains('capture')) {
    startHero();
  } else {
    try { sessionStorage.setItem('measy-leader', '1'); } catch (e) {}
    leader.classList.add('actief');
    document.body.style.overflow = 'hidden';
    const cijfer = $('#leaderCijfer');
    const wipe = $('#leaderWipe');
    const startT = performance.now();
    const DUUR = 2400; // 3 tellen à 800 ms
    let klaar = false;

    function leaderStap(nu) {
      if (klaar) return;
      const t = nu - startT;
      const tel = Math.min(2, Math.floor(t / 800));
      cijfer.textContent = String(3 - tel);
      const frac = (t % 800) / 800;
      const hoek = frac * Math.PI * 2;
      const x = 100 + 100 * Math.sin(hoek), y = 100 - 100 * Math.cos(hoek);
      const groot = frac > .5 ? 1 : 0;
      wipe.setAttribute('d', `M100 100 L100 0 A100 100 0 ${groot} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z`);
      if (t < DUUR) requestAnimationFrame(leaderStap);
      else eindLeader();
    }
    function eindLeader() {
      if (klaar) return;
      klaar = true;
      leader.classList.add('weg');
      document.body.style.overflow = '';
      startHero();
      setTimeout(() => leader.remove(), 700);
    }
    requestAnimationFrame(leaderStap);
    leader.addEventListener('click', eindLeader);
    addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') eindLeader(); }, { once: true });
  }

  /* ── Letterbox-balken: dik op hero, dun daarna ── */
  const balken = $$('.balk');
  const kop = $('#kop');
  let laatsteY = 0;
  function opScroll() {
    laatsteY = scrollY;
    kop.classList.toggle('vast', laatsteY > 40);
    const inHero = laatsteY < innerHeight * .55;
    balken.forEach(b => b.classList.toggle('dicht', false));
    // trage zoom op de hero-video
    if (laatsteY < innerHeight * 1.2) {
      const p = Math.min(1, laatsteY / innerHeight);
      doc.style.setProperty('--herozoom', (1 + p * .12).toFixed(4));
      heroParallax();
    }
    tcBijwerken();
  }
  addEventListener('scroll', opScroll, { passive: true });

  /* ── Hero: muis-parallax op de titel (desktop) ── */
  let muisX = 0, muisY = 0;
  const fijn = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function heroParallax() {
    if (!fijn || verminderd) return;
    const dx = muisX * 14, dy = muisY * 10 - Math.min(scrollY, innerHeight) * 0.12;
    heroTitel.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  }
  if (fijn && !verminderd) {
    addEventListener('mousemove', e => {
      muisX = (e.clientX / innerWidth - .5);
      muisY = (e.clientY / innerHeight - .5);
      heroParallax();
    }, { passive: true });
  }

  /* ── Timecode in de header, gekoppeld aan scrollpositie ── */
  const kopTc = $('#kopTc');
  function tcBijwerken() {
    const totaal = document.body.scrollHeight - innerHeight;
    const sec = totaal > 0 ? (laatsteY / totaal) * 86 : 0; // hele site ≈ 86 s film
    const f = Math.floor((sec % 1) * 24);
    const s = Math.floor(sec) % 60, m = Math.floor(sec / 60);
    kopTc.textContent = `TC 00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
  }

  /* ── Mobiel menu ── */
  const menuKnop = $('#menuKnop');
  const kopNav = $('#kopNav');
  menuKnop.addEventListener('click', () => {
    const open = kopNav.classList.toggle('open');
    menuKnop.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  kopNav.addEventListener('click', e => {
    if (e.target.tagName === 'A' && kopNav.classList.contains('open')) menuKnop.click();
  });

  /* ── Reveals ── */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('zichtbaar'); revealObs.unobserve(e.target); }
    });
  }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .reveal-beeld').forEach(el => revealObs.observe(el));

  /* ── Tellers (palmares) ── */
  const telObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      telObs.unobserve(e.target);
      if (verminderd || doc.classList.contains('capture')) return; // statisch laten staan
      const doel = +e.target.dataset.tel;
      const t0 = performance.now();
      (function stap(nu) {
        const p = Math.min(1, (nu - t0) / 900);
        e.target.textContent = String(Math.round(doel * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(stap);
      })(t0);
    });
  }, { threshold: .6 });
  $$('[data-tel]').forEach(el => telObs.observe(el));

  /* ── SC.03: film-scrub op canvas ── */
  const scrub = $('.scrub');
  const canvas = $('#scrubCanvas');
  const scrubTeller = $('#scrubTeller');
  const beats = $$('.scrub-beat');
  const AANTAL = 78;
  const frames = new Array(AANTAL);
  let geladen = 0, scrubActief = false, laatsteFrame = -1;

  function framePad(i) { return `${BASIS}assets/scrub/frame_${String(i).padStart(3, '0')}.jpg`; }
  function laadFrames() {
    if (geladen) return;
    geladen = 1;
    for (let i = 0; i < AANTAL; i++) {
      const img = new Image();
      img.src = framePad(i);
      img.decoding = 'async';
      frames[i] = img;
    }
  }
  // begin met laden zodra de sectie in de buurt komt
  new IntersectionObserver((e, obs) => {
    if (e[0].isIntersecting) { laadFrames(); obs.disconnect(); }
  }, { rootMargin: '150% 0px' }).observe(scrub);

  const ctx = canvas.getContext('2d');
  function maatCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    laatsteFrame = -1;
    tekenScrub();
  }
  function tekenFrame(img) {
    if (!img || !img.complete || !img.naturalWidth) return false;
    const cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    return true;
  }
  function tekenScrub() {
    const rect = scrub.getBoundingClientRect();
    const speelruimte = rect.height - innerHeight;
    const p = Math.min(1, Math.max(0, -rect.top / speelruimte));
    const i = Math.min(AANTAL - 1, Math.floor(p * AANTAL));
    if (i !== laatsteFrame) {
      // val terug op dichtstbijzijnde geladen frame
      let k = i;
      while (k >= 0 && !(frames[k] && frames[k].complete && frames[k].naturalWidth)) k--;
      if (k >= 0 && tekenFrame(frames[k])) {
        laatsteFrame = i;
        scrubTeller.textContent = `${EN ? 'FRAME' : 'KADER'} ${String(i + 1).padStart(3, '0')}/0${AANTAL}`;
      }
    }
    const beatIndex = Math.min(beats.length - 1, Math.floor(p * beats.length));
    beats.forEach((b, bi) => b.classList.toggle('actief', bi === beatIndex && p > 0.02));
  }
  function scrubLus() {
    if (scrubActief) { tekenScrub(); requestAnimationFrame(scrubLus); }
  }
  new IntersectionObserver(e => {
    const nu = e[0].isIntersecting;
    if (nu && !scrubActief) { scrubActief = true; maatCanvas(); requestAnimationFrame(scrubLus); }
    else if (!nu) scrubActief = false;
  }).observe(scrub);
  addEventListener('resize', () => { if (scrubActief) maatCanvas(); });

  /* ── SC.04: één ronde tegelijk open ── */
  $$('.ronde').forEach(r => r.addEventListener('toggle', () => {
    if (r.open) $$('.ronde[open]').forEach(a => { if (a !== r) a.open = false; });
  }));

  /* ── SC.02: gym-loop — laden en spelen zodra in beeld ── */
  const gymVideo = $('#gymVideo');
  if (gymVideo) {
    new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          if (!gymVideo.dataset.geladen) { gymVideo.dataset.geladen = '1'; gymVideo.load(); }
          gymVideo.play().catch(() => {});
        } else gymVideo.pause();
      });
    }, { rootMargin: '25% 0px' }).observe(gymVideo);
  }

  /* ── SC.05: draaiboek-rail vult zich op scroll ── */
  const uur = $('.uur');
  const uurVoortgang = $('#uurVoortgang');
  if (uur && uurVoortgang) {
    const uurVul = () => {
      const r = uur.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = Math.min(1, Math.max(0, (innerHeight * .9 - r.top) / (r.height * .9)));
      uurVoortgang.style.width = (p * 100).toFixed(2) + '%';
    };
    addEventListener('scroll', uurVul, { passive: true });
    uurVul();
  }

  /* ── SC.07: de film met geluid ── */
  const filmScherm = $('#filmScherm');
  const filmVideo = $('#filmVideo');
  const filmPlay = $('#filmPlay');
  const filmVoortgang = $('#filmBalkje i');
  filmPlay.addEventListener('click', () => {
    filmVideo.muted = false;
    filmVideo.play().catch(() => {});
  });
  filmVideo.addEventListener('play', () => {
    filmScherm.classList.add('speelt');
    filmScherm.classList.remove('gepauzeerd');
    heroVideo.pause();
  });
  filmVideo.addEventListener('pause', () => {
    filmScherm.classList.remove('speelt');
    filmScherm.classList.add('gepauzeerd');
    heroVideo.play().catch(() => {});
  });
  filmVideo.addEventListener('ended', () => {
    filmScherm.classList.remove('speelt', 'gepauzeerd');
    filmVideo.load(); // terug naar poster
  });
  filmVideo.addEventListener('click', () => { filmVideo.paused ? filmVideo.play() : filmVideo.pause(); });
  filmVideo.addEventListener('timeupdate', () => {
    if (filmVideo.duration) filmVoortgang.style.width = (filmVideo.currentTime / filmVideo.duration * 100) + '%';
  });

  /* ── Magnetische knoppen ── */
  if (fijn && !verminderd) {
    $$('[data-magneet]').forEach(k => {
      k.addEventListener('mousemove', e => {
        const r = k.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .18;
        const y = (e.clientY - r.top - r.height / 2) * .3;
        k.style.transform = `translate(${x}px, ${y}px)`;
      });
      k.addEventListener('mouseleave', () => { k.style.transform = ''; });
    });
  }

  /* ── Formulier → mailto ── */
  const formulier = $('#formulier');
  const fout = $('#formulierFout');
  formulier.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(formulier);
    const naam = (d.get('naam') || '').toString().trim();
    const contact = (d.get('contact') || '').toString().trim();
    if (!naam || !contact) { fout.hidden = false; return; }
    fout.hidden = true;
    const regels = EN ? [
      `Hi Mehdi,`, ``,
      `I'd like to book a trial session.`, ``,
      `What I want to do: ${d.get('doel')}`,
      `My experience: ${d.get('ervaring')}`,
      `Training format: ${d.get('vorm')}`,
      `Name: ${naam}`,
      `Contact: ${contact}`,
    ] : [
      `Hoi Mehdi,`, ``,
      `Ik wil graag een proefles boeken.`, ``,
      `Wat ik wil doen: ${d.get('doel')}`,
      `Mijn ervaring: ${d.get('ervaring')}`,
      `Trainingsvorm: ${d.get('vorm')}`,
      `Naam: ${naam}`,
      `Bereikbaar op: ${contact}`,
    ];
    const bericht = (d.get('bericht') || '').toString().trim();
    if (bericht) regels.push(`${EN ? 'My goal' : 'Mijn doel'}: ${bericht}`);
    regels.push(``, EN ? `Kind regards,` : `Groet,`, naam);
    location.href = 'mailto:mehdi@measyfit.nl?subject=' +
      encodeURIComponent(`${EN ? 'Trial session' : 'Proefles'}: ${naam}`) +
      '&body=' + encodeURIComponent(regels.join('\n'));
  });
  // WhatsApp-knop krijgt de gekozen focus mee
  $('#waKnop').addEventListener('click', function () {
    const d = new FormData(formulier);
    const naam = (d.get('naam') || '').toString().trim();
    const tekst = EN
      ? `Hi Mehdi, I'd like to book a trial session ${d.get('doel') ? '(' + d.get('doel').toString().toLowerCase() + ') ' : ''}!${naam ? ' Kind regards, ' + naam : ''}`.replace(' !', '!')
      : `Hoi Mehdi, ik wil graag een proefles ${d.get('doel') ? '(' + d.get('doel').toString().toLowerCase() + ') ' : ''}boeken!${naam ? ' Groet, ' + naam : ''}`;
    this.href = 'https://wa.me/31636191914?text=' + encodeURIComponent(tekst);
  });

  /* ── Ticker verdubbelen voor naadloze lus ── */
  const baan = $('#tickerBaan');
  baan.innerHTML += baan.innerHTML;

  opScroll();
})();
