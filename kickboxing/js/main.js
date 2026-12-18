/* ============================================================
   ASKU "Fight Night" — motion-engine
   count-in · arena-spotlights · impact-typografie · rooster
   ============================================================ */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const mobile = matchMedia('(max-width: 860px)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header ---------- */
  const header = $('.site-header');
  const onScrollHead = () => header && header.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScrollHead, { passive: true });
  onScrollHead();

  /* ---------- mobiel menu ---------- */
  const menuBtn = $('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      menuBtn.setAttribute('aria-expanded', open);
      $$('.mobile-nav a').forEach((a, i) => a.style.transitionDelay = open ? `${.06 + i * .05}s` : '0s');
    });
    $$('.mobile-nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
  }

  /* ---------- rooster-data (bron: rooster ASKU) ---------- */
  const DAGEN = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
  const NIVEAU = { b: 'Beginners', g: 'Gevorderden', a: 'Alle niveau’s' };
  // d: 0=ma … 6=zo · lv: b/g/a · grp: jeugd/volw/dames/ochtend
  const ROOSTER = [
    { d: 0, van: '18:00', tot: '19:00', les: 'Kickboksen 12–15 jr', lv: 'b', grp: 'jeugd' },
    { d: 0, van: '19:00', tot: '20:00', les: 'Kickboksen 16+', lv: 'b', grp: 'volw' },
    { d: 0, van: '20:15', tot: '21:15', les: 'Kickboksen 16+', lv: 'g', grp: 'volw' },
    { d: 1, van: '16:00', tot: '16:45', les: 'Kids Kata 7–11 jr', lv: 'b', grp: 'jeugd' },
    { d: 1, van: '18:00', tot: '19:00', les: 'Kickboksen 16+', lv: 'g', grp: 'volw' },
    { d: 1, van: '19:15', tot: '20:00', les: 'Zaktraining 16+', lv: 'a', grp: 'volw' },
    { d: 1, van: '20:15', tot: '21:15', les: 'Ladies Only', lv: 'a', grp: 'dames' },
    { d: 2, van: '09:30', tot: '10:30', les: 'Pads-training', lv: 'a', grp: 'ochtend' },
    { d: 2, van: '18:00', tot: '19:00', les: 'Kickboksen 12–15 jr', lv: 'b', grp: 'jeugd' },
    { d: 2, van: '19:00', tot: '20:00', les: 'Kickboksen 16+', lv: 'b', grp: 'volw' },
    { d: 2, van: '20:15', tot: '21:15', les: 'Kickboksen 16+', lv: 'g', grp: 'volw' },
    { d: 3, van: '16:00', tot: '16:45', les: 'Kids Kata 7–11 jr', lv: 'b', grp: 'jeugd' },
    { d: 3, van: '18:00', tot: '19:00', les: 'Kickboksen 16+', lv: 'g', grp: 'volw' },
    { d: 3, van: '19:15', tot: '20:00', les: 'Zaktraining 16+', lv: 'a', grp: 'volw' },
    { d: 3, van: '20:15', tot: '21:15', les: 'Ladies Only', lv: 'a', grp: 'dames' },
    { d: 4, van: '09:30', tot: '10:30', les: 'Kracht & uithouding', lv: 'a', grp: 'ochtend' },
    { d: 4, van: '18:30', tot: '19:30', les: 'Kickboksen 12+', lv: 'a', grp: 'volw' },
    { d: 5, van: '10:00', tot: '11:00', les: 'Sparren', lv: 'g', grp: 'volw' },
    { d: 6, van: '09:30', tot: '10:30', les: 'Hardlopen Drunense Duinen', lv: 'a', grp: 'ochtend' },
  ];
  const vandaagIdx = (new Date().getDay() + 6) % 7; // 0 = maandag
  // Engelse homepage (en/index.html): dagen, niveaus en lesnamen in het Engels
  const EN = document.documentElement.lang === 'en';
  const DAGEN_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const NIVEAU_EN = { b: 'Beginners', g: 'Advanced', a: 'All levels' };
  const LES_EN = {
    'Kickboksen 12–15 jr': 'Kickboxing 12–15 yrs', 'Kickboksen 16+': 'Kickboxing 16+', 'Kickboksen 12+': 'Kickboxing 12+',
    'Kids Kata 7–11 jr': 'Kids Kata 7–11 yrs', 'Zaktraining 16+': 'Bag training 16+', 'Pads-training': 'Pad training',
    'Kracht & uithouding': 'Strength & endurance', 'Sparren': 'Sparring', 'Hardlopen Drunense Duinen': 'Running in the Drunense Duinen',
  };

  /* ---------- count-in + hero-inslag ---------- */
  const countEl = $('.count-in');
  const hero = $('.hero');
  const heroSpans = $$('.hero h1 .impact-line > span');

  function slaHeroIn() {
    if (hero) hero.classList.add('lit');
    heroSpans.forEach((sp, i) => {
      setTimeout(() => {
        sp.classList.add('landed');
        const line = sp.closest('.impact-line');
        if (line) { line.classList.add('landed'); }
        if (!reduced) {
          document.body.classList.remove('shake');
          void document.body.offsetWidth;
          document.body.classList.add('shake');
        }
      }, 180 + i * 340);
    });
    setTimeout(() => $$('.hero .rv').forEach(el => el.classList.add('landed')), 180 + heroSpans.length * 340);
  }

  if (countEl && !reduced && !sessionStorage.getItem('asku-countin')) {
    sessionStorage.setItem('asku-countin', '1');
    const nums = $$('span', countEl);
    const badge = $('.ku-badge', countEl);
    let t = 0;
    nums.forEach((n) => {
      setTimeout(() => {
        n.animate(
          [{ opacity: 0, transform: 'scale(1.9)', filter: 'blur(8px)' },
           { opacity: 1, transform: 'scale(1)', filter: 'blur(0)', offset: .3 },
           { opacity: 1, transform: 'scale(.96)', offset: .8 },
           { opacity: 0, transform: 'scale(.9)' }],
          { duration: 330, easing: 'cubic-bezier(.22,1.2,.32,1)', fill: 'forwards' }
        );
      }, t);
      t += 330;
    });
    setTimeout(() => {
      if (badge) badge.animate(
        [{ opacity: 0, transform: 'scale(2.4)' }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 260, easing: 'cubic-bezier(.22,1.4,.32,1)', fill: 'forwards' }
      );
    }, t);
    setTimeout(() => { countEl.classList.add('done'); slaHeroIn(); }, t + 620);
  } else {
    if (countEl) countEl.classList.add('done');
    slaHeroIn();
  }

  /* ---------- arena-canvas: spotlights + stof in het licht ---------- */
  const cv = $('#arena');
  if (cv && !reduced) {
    const ctx = cv.getContext('2d');
    let W, H, mx = .5, my = .4, tmx = .5, tmy = .4;
    const DUST = mobile ? 46 : 120;
    const dots = Array.from({ length: DUST }, () => ({
      x: Math.random(), y: Math.random(),
      r: .6 + Math.random() * 1.7,
      vx: (Math.random() - .5) * .00022, vy: -.00008 - Math.random() * .00022,
      tw: Math.random() * Math.PI * 2,
    }));
    const size = () => { W = cv.width = cv.offsetWidth * devicePixelRatio; H = cv.height = cv.offsetHeight * devicePixelRatio; };
    size(); addEventListener('resize', size);
    if (!mobile) addEventListener('pointermove', e => { tmx = e.clientX / innerWidth; tmy = e.clientY / innerHeight; }, { passive: true });

    // lichtbundel vanaf boven
    function beam(x, ang, spread, alpha) {
      const len = H * 1.35;
      ctx.save();
      ctx.translate(x, -H * .08);
      ctx.rotate(ang);
      const g = ctx.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, `rgba(245, 220, 168, ${alpha})`);
      g.addColorStop(.55, `rgba(232, 163, 59, ${alpha * .35})`);
      g.addColorStop(1, 'rgba(232,163,59,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-len * spread, len);
      ctx.lineTo(len * spread, len);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    let frame = 0, visible = true;
    new IntersectionObserver(en => visible = en[0].isIntersecting).observe(cv);
    (function tick(ts) {
      requestAnimationFrame(tick);
      if (!visible) return;
      frame++;
      mx += (tmx - mx) * .04; my += (tmy - my) * .04;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      const sway = Math.sin(ts * .00028) * .05;
      beam(W * .2 + (mx - .5) * W * .06, sway + (mx - .5) * .16, .30, .075);
      beam(W * .62 + (mx - .5) * W * .1, -sway * 1.4 + (mx - .5) * .22, .22, .06);
      if (!mobile) beam(W * .86, sway * .8 + (mx - .5) * .1, .34, .04);
      // stof
      for (const d of dots) {
        d.x += d.vx + (mx - .5) * .0004; d.y += d.vy;
        if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); }
        if (d.x < -.02) d.x = 1.02; if (d.x > 1.02) d.x = -.02;
        const tw = .35 + Math.sin(frame * .02 + d.tw) * .3;
        ctx.beginPath();
        ctx.arc(d.x * W, d.y * H, d.r * devicePixelRatio, 0, 7);
        ctx.fillStyle = `rgba(245, 220, 168, ${.16 * tw})`;
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    })(0);
  }

  /* ---------- scroll-reveals + impact-koppen ---------- */
  const io = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add('landed');
      if (en.target.classList.contains('shockwave') && !reduced) {
        document.body.classList.remove('shake');
        void document.body.offsetWidth;
        document.body.classList.add('shake');
      }
      io.unobserve(en.target);
    }
  }, { threshold: .25, rootMargin: '0px 0px -8% 0px' });
  $$('.rv, .impact-line, .shockwave, .tl-item').forEach(el => io.observe(el));

  /* ---------- parallax in fotoframes ---------- */
  const plx = $$('.plx img');
  if (plx.length && !reduced) {
    const move = () => {
      for (const img of plx) {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = `translateY(${p * -7}%)`;
      }
    };
    addEventListener('scroll', () => requestAnimationFrame(move), { passive: true });
    move();
  }

  /* ---------- tellers ---------- */
  const cio = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target, doel = +el.dataset.count, dur = 1500;
      const t0 = performance.now();
      (function step(t) {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.firstChild.textContent = Math.round(doel * e).toLocaleString('nl-NL');
        if (p < 1) requestAnimationFrame(step);
      })(t0);
      cio.unobserve(el);
    }
  }, { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- magnetische knoppen (desktop) ---------- */
  if (!mobile && !reduced) {
    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .14}px, ${(e.clientY - r.top - r.height / 2) * .22}px)`;
      });
      b.addEventListener('pointerleave', () => b.style.transform = '');
    });
  }

  /* ---------- lesaanbod: zwevende foto-reveal ---------- */
  const peek = $('#les-peek');
  if (peek && !mobile) {
    const pimg = $('img', peek);
    $$('.les-row[data-img]').forEach(row => {
      row.addEventListener('pointerenter', () => { pimg.src = row.dataset.img; peek.classList.add('show'); });
      row.addEventListener('pointerleave', () => peek.classList.remove('show'));
      row.addEventListener('pointermove', e => {
        peek.style.left = Math.min(e.clientX + 30, innerWidth - 320) + 'px';
        peek.style.top = (e.clientY - 200) + 'px';
      });
    });
  }

  /* ---------- rooster: volledige pagina ---------- */
  const rgrid = $('#rooster-grid');
  if (rgrid) {
    let filter = 'alles', mobDay = vandaagIdx;
    const render = () => {
      rgrid.innerHTML = DAGEN.map((dag, di) => {
        const items = ROOSTER.filter(k => k.d === di);
        const rows = items.map(k => {
          const dim = filter !== 'alles' && k.grp !== filter ? ' dim' : '';
          return `<div class="klas lv-${k.lv === 'b' ? 'beginners' : k.lv === 'g' ? 'gevorderden' : 'alle'}${dim}">
            <div class="tijd">${k.van} – ${k.tot}</div>
            <div class="naam">${k.les}</div>
            <div class="niveau">${NIVEAU[k.lv]}</div>
          </div>`;
        }).join('') || '<div class="klas lv-alle" style="opacity:.4"><div class="naam" style="font-size:15px">Rustdag</div></div>';
        return `<div class="day-col${di === vandaagIdx ? ' today' : ''}${di === mobDay ? ' mob-on' : ''}">
          <div class="day-head"><span>${dag}</span>${di === vandaagIdx ? '<span class="today-tag">Vandaag</span>' : ''}</div>${rows}
        </div>`;
      }).join('');
    };
    render();
    $$('.filter-bar button').forEach(b => b.addEventListener('click', () => {
      $$('.filter-bar button').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); filter = b.dataset.f; render();
    }));
    const tabs = $('.day-tabs');
    if (tabs) {
      tabs.innerHTML = DAGEN.map((d, i) =>
        `<button class="${i === mobDay ? 'on' : ''}" data-d="${i}">${d.slice(0, 2)}${i === vandaagIdx ? ' •' : ''}</button>`).join('');
      $$('button', tabs).forEach(b => b.addEventListener('click', () => {
        $$('button', tabs).forEach(x => x.classList.remove('on'));
        b.classList.add('on'); mobDay = +b.dataset.d; render();
      }));
    }
  }

  /* ---------- rooster-preview op home: vandaag ---------- */
  const prev = $('#vandaag-list');
  if (prev) {
    const items = ROOSTER.filter(k => k.d === vandaagIdx);
    $('#vandaag-dag').textContent = (EN ? DAGEN_EN : DAGEN)[vandaagIdx];
    prev.innerHTML = items.length ? items.map(k =>
      `<div class="klas lv-${k.lv === 'b' ? 'beginners' : k.lv === 'g' ? 'gevorderden' : 'alle'}">
        <div class="tijd">${k.van} – ${k.tot}</div>
        <div class="naam">${EN ? (LES_EN[k.les] || k.les) : k.les}</div>
        <div class="niveau">${(EN ? NIVEAU_EN : NIVEAU)[k.lv]}</div>
      </div>`).join('')
      : (EN ? '<p class="lede">No group classes today — rest day. The mat is ready again tomorrow.</p>'
            : '<p class="lede">Vandaag geen groepslessen — rustdag. Morgen staat de mat weer klaar.</p>');
  }

  /* ---------- proefles-formulier → mail ---------- */
  const form = $('#proefles-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const rgl = [
      `Naam: ${f.get('naam')}`,
      `Leeftijd: ${f.get('leeftijd')}`,
      `Telefoon: ${f.get('tel')}`,
      `E-mail: ${f.get('email')}`,
      `Gewenste les: ${f.get('les')}`,
      '', f.get('bericht') || '',
    ].join('\n');
    location.href = `mailto:info@kickboxinguniversity.nl?subject=${encodeURIComponent('Proefles aanvragen — ' + f.get('naam'))}&body=${encodeURIComponent(rgl)}`;
    const ok = $('#form-ok');
    if (ok) ok.hidden = false;
  });
})();
