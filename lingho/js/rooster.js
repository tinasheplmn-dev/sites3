/* Ling Ho Gym: weekrooster (overgenomen van het actuele Virtuagym-rooster)
   Categorieën: kickboksen · boksen · mma · kids · girls · kracht · fightteam */
(function () {
  'use strict';

  const R = {
    ma: [
      ['09:00', '10:00', 'Padstraining Kickboksen', 'Menno van Roosmalen', 'kickboksen'],
      ['17:00', '17:45', 'Kickboksen Kids 4–7 jr', 'Yosef Aglah', 'kids'],
      ['17:00', '18:00', 'Kickboksen', 'Menno van Roosmalen', 'kickboksen'],
      ['18:10', '19:10', 'Boksen', 'Max van den Biggelaar', 'boksen'],
      ['18:10', '19:10', 'Jeugd 8–17 jr', 'Yosef Aglah', 'kids'],
      ['19:20', '20:20', 'Kickboksen Advanced', 'Menno van Roosmalen', 'kickboksen'],
      ['19:20', '20:20', 'Padstraining Kickboksen', 'Max van den Biggelaar', 'kickboksen'],
      ['19:20', '20:20', 'Power WOD', 'Marlot Hoevenaars', 'kracht'],
      ['20:30', '21:30', 'Girls Only Kickboksen', 'Marlot Hoevenaars', 'girls'],
      ['20:30', '21:45', 'Fight Team Training', 'Nadirah de Ling', 'fightteam'],
    ],
    di: [
      ['09:00', '10:00', 'Kickboksen', 'Jano Hattu', 'kickboksen'],
      ['17:20', '18:20', 'Padstraining Boksen', 'Mehdi Ben Merieme', 'boksen'],
      ['18:20', '19:20', 'Kickboksen', 'Jano Hattu', 'kickboksen'],
      ['18:20', '19:20', 'MMA', 'Mehdi Ben Merieme', 'mma'],
      ['18:20', '19:20', 'Power WOD', 'Ize Rodijnen', 'kracht'],
      ['19:20', '20:20', 'Kickboksen', 'Jano Hattu', 'kickboksen'],
      ['19:20', '20:20', 'Padstraining Kickboksen', 'Mehdi Ben Merieme', 'kickboksen'],
      ['20:30', '21:15', 'Sparren', 'Menno van Roosmalen', 'fightteam'],
    ],
    wo: [
      ['06:30', '07:30', 'Padstraining Kickboksen', 'Menno van Roosmalen', 'kickboksen'],
      ['09:00', '10:00', 'Kickboksen', 'Menno van Roosmalen', 'kickboksen'],
      ['16:00', '16:45', 'Padstraining Kickboksen', 'Yosef Aglah', 'kickboksen'],
      ['16:00', '16:45', 'Worstelen Kids 3–7 jr', 'Daan Duijs', 'kids'],
      ['17:00', '18:00', 'Kickboksen', 'Jano Hattu', 'kickboksen'],
      ['17:00', '18:00', 'Jeugd 8–17 jr', 'Yosef Aglah', 'kids'],
      ['18:10', '19:10', 'Boksen', 'Menno van Roosmalen', 'boksen'],
      ['18:10', '19:10', 'Kickboksen Advanced', 'Nadirah de Ling', 'kickboksen'],
      ['19:20', '20:20', 'Padstraining Kickboksen', 'Daniël Sidabutar', 'kickboksen'],
      ['19:20', '20:20', 'Power WOD', 'Marlot Hoevenaars', 'kracht'],
      ['19:20', '20:20', 'Fight Team Training', 'Menno van Roosmalen', 'fightteam'],
      ['20:30', '21:00', 'Mobiliteit Training', 'Doortje Soontiens', 'kracht'],
      ['20:30', '21:30', 'MMA Sparring', 'Menno van Roosmalen', 'mma'],
      ['20:30', '21:30', 'Sharktank', 'Nadirah de Ling', 'fightteam'],
    ],
    do: [
      ['09:00', '10:00', 'Kickboksen Advanced', 'Nadirah de Ling', 'kickboksen'],
      ['16:00', '16:45', 'Kickboksen Kids 4–7 jr', 'Yosef Aglah', 'kids'],
      ['17:00', '18:00', 'Kickboksen', 'Daniël Sidabutar', 'kickboksen'],
      ['17:00', '18:00', 'Padstraining Kickboksen', 'Yosef Aglah', 'kickboksen'],
      ['18:10', '19:10', 'Kickboksen', 'Daniël Sidabutar', 'kickboksen'],
      ['18:10', '19:10', 'Jeugd 8–17 jr', 'Yosef Aglah', 'kids'],
      ['19:20', '20:20', 'Padstraining Kickboksen', 'Marlot Hoevenaars', 'kickboksen'],
      ['19:20', '20:20', 'Fight Team Training', 'Nadirah de Ling', 'fightteam'],
      ['20:30', '21:30', 'MMA', 'Nick van Linder', 'mma'],
      ['20:30', '21:30', 'Sharktank', 'Jim van Zandwijk', 'fightteam'],
    ],
    vr: [
      ['07:45', '08:45', 'Padstraining Kickboksen', 'Menno van Roosmalen', 'kickboksen'],
      ['08:45', '09:45', 'Kickboksen', 'Menno van Roosmalen', 'kickboksen'],
      ['09:45', '10:30', 'Sparren', 'Menno van Roosmalen', 'fightteam'],
      ['17:30', '18:30', 'Boksen', 'Mehdi Ben Merieme', 'boksen'],
      ['17:30', '18:30', 'Padstraining Kickboksen', 'Jim van Zandwijk', 'kickboksen'],
      ['18:30', '19:30', 'Kickboksen', 'Mehdi Ben Merieme', 'kickboksen'],
      ['18:30', '19:30', 'Jeugd 8–17 jr', 'Yosef Aglah', 'kids'],
    ],
    za: [
      ['09:20', '10:20', 'Bokszaktraining Conditie', 'Marlot Hoevenaars', 'kracht'],
      ['09:20', '10:20', 'Power WOD', 'Daniël Sidabutar', 'kracht'],
      ['09:30', '10:30', 'Sharktank', 'Nadirah de Ling', 'fightteam'],
      ['10:30', '11:30', 'Kickboksen Advanced', 'Daniël Sidabutar', 'kickboksen'],
      ['10:30', '11:30', 'Padstraining Kickboksen', 'Menno van Roosmalen', 'kickboksen'],
      ['11:40', '12:40', 'Grappling Sparring', 'Mehdi Ben Merieme', 'mma'],
      ['11:40', '12:40', 'Bazen Sharktank', 'Jordy Kapteijns', 'fightteam'],
    ],
    zo: [
      ['09:20', '10:20', 'Bokszaktraining Conditie', 'Senna van de Veerdonk', 'kracht'],
      ['09:20', '10:20', 'Kickboksen', 'Daan Duijs', 'kickboksen'],
      ['10:30', '11:30', 'Kickboksen', 'Jano Hattu', 'kickboksen'],
      ['10:30', '11:30', 'Padstraining Kickboksen', 'Daan Duijs', 'kickboksen'],
      ['10:30', '11:30', 'Power WOD', 'Senna van de Veerdonk', 'kracht'],
      ['11:30', '12:30', 'Sparren', 'Jano Hattu', 'fightteam'],
      ['11:40', '12:40', 'MMA', 'Daan Duijs', 'mma'],
    ],
  };

  const CAT_NAAM = {
    kickboksen: 'Kickboksen', boksen: 'Boksen', mma: 'MMA', kids: 'Kids & Jeugd',
    girls: 'Girls Only', kracht: 'Kracht & Conditie', fightteam: 'Sparren & Fight Team',
  };
  const DAG_NAAM = { ma: 'Maandag', di: 'Dinsdag', wo: 'Woensdag', do: 'Donderdag', vr: 'Vrijdag', za: 'Zaterdag', zo: 'Zondag' };

  window.LINGHO_ROOSTER = { R, CAT_NAAM, DAG_NAAM };

  /* ---- Volledig rooster (lesrooster.html) ---- */
  const houder = document.querySelector('[data-rooster-vol]');
  if (houder) {
    const dagTabs = document.querySelectorAll('[data-dag-tab]');
    const catTabs = document.querySelectorAll('[data-cat-tab]');
    let dagF = 'alle', catF = 'alle';

    const rijHtml = (r) => `<div class="rooster-rij"><div class="rooster-tijd">${r[0]}–${r[1]}</div><div class="rooster-les">${r[2]}<small>met ${r[3]}</small></div><div class="rooster-cat">${CAT_NAAM[r[4]]}</div></div>`;

    const render = () => {
      let html = '';
      if (dagF === 'alle') {
        // hele week: uitklapbaar menu per dag
        const kaart = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
        const vandaag = kaart[new Date().getDay()];
        Object.keys(R).forEach((d) => {
          const rijen = R[d].filter((r) => catF === 'alle' || r[4] === catF);
          if (!rijen.length) return;
          const open = d === vandaag ? ' open' : '';
          html += `<details class="rooster-acc"${open}><summary><h3>${DAG_NAAM[d]}<span>${rijen.length} lessen${d === vandaag ? ' · vandaag' : ''}</span></h3><span class="acc-pijl">▾</span></summary><div class="rooster-lijst">`;
          rijen.forEach((r) => { html += rijHtml(r); });
          html += '</div></details>';
        });
      } else {
        const rijen = R[dagF].filter((r) => catF === 'alle' || r[4] === catF);
        if (rijen.length) {
          html += `<div class="rooster-dag reveal in"><h3 class="rooster-dag-kop">${DAG_NAAM[dagF]}<span> · ${rijen.length} lessen</span></h3><div class="rooster-lijst">`;
          rijen.forEach((r) => { html += rijHtml(r); });
          html += '</div></div>';
        }
      }
      houder.innerHTML = html || '<p class="rooster-leeg">Geen lessen gevonden voor deze combinatie. Kies een andere dag of les.</p>';
    };

    dagTabs.forEach((t) => t.addEventListener('click', () => {
      dagF = t.dataset.dagTab;
      dagTabs.forEach((x) => x.classList.toggle('actief', x === t));
      render();
    }));
    catTabs.forEach((t) => t.addEventListener('click', () => {
      catF = t.dataset.catTab;
      catTabs.forEach((x) => x.classList.toggle('actief', x === t));
      render();
    }));
    render();
  }

  /* ---- Rooster-preview vandaag (home) ---- */
  const preview = document.querySelector('[data-rooster-vandaag]');
  if (preview) {
    const kaart = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
    let d = kaart[new Date().getDay()];
    // Engelse homepage (en/): dezelfde data, Engelse labels
    const EN = document.documentElement.lang === 'en';
    const DAG = EN ? { ma: 'Monday', di: 'Tuesday', wo: 'Wednesday', do: 'Thursday', vr: 'Friday', za: 'Saturday', zo: 'Sunday' } : DAG_NAAM;
    const CAT = EN ? { kickboksen: 'Kickboxing', boksen: 'Boxing', mma: 'MMA', kids: 'Kids & Youth', girls: 'Girls Only', kracht: 'Strength & Conditioning', fightteam: 'Sparring & Fight Team' } : CAT_NAAM;
    const les = (n) => !EN ? n : n.replace('Mobiliteit Training', 'Mobility training').replace('Padstraining', 'Pad training').replace('Bokszaktraining Conditie', 'Heavy bag conditioning').replace('Kickboksen', 'Kickboxing').replace('Boksen', 'Boxing').replace('Jeugd', 'Youth').replace('Worstelen', 'Wrestling').replace('Sparren', 'Sparring').replace(/ jr\b/, ' yrs');
    let titel = EN ? 'Today' : 'Vandaag';
    if (!R[d] || !R[d].length) { d = 'ma'; titel = DAG.ma; }
    const kop = document.querySelector('[data-rooster-vandaag-kop]');
    if (kop) kop.textContent = `${titel} · ${DAG[d]}`;
    preview.innerHTML = R[d].map((r) =>
      `<div class="rooster-rij"><div class="rooster-tijd">${r[0]}–${r[1]}</div><div class="rooster-les">${les(r[2])}<small>${EN ? 'with' : 'met'} ${r[3]}</small></div><div class="rooster-cat">${CAT[r[4]]}</div></div>`
    ).join('');
  }
})();
