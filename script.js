(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '77781866604';
  const TAU = Math.PI * 2;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- Открыто / закрыто (время Алматы, UTC+5) ---------- */
  function openState() {
    const now = new Date();
    const h = (now.getUTCHours() + 5) % 24, m = now.getUTCMinutes();
    const open = h >= 10 && h < 19;
    let text;
    if (open) {
      const left = (19 - h) * 60 - m;
      text = left <= 60 ? `Открыто, закроемся через ${left} мин` : 'Открыто до 19:00';
    } else {
      text = h < 10 ? 'Закрыто, откроемся в 10:00' : 'Закрыто, откроемся завтра в 10:00';
    }
    ['#openState', '#openState2'].forEach(id => {
      const el = $(id); if (!el) return;
      el.textContent = text;
      el.classList.toggle('is-open', open);
      el.classList.toggle('is-closed', !open);
    });
  }
  openState(); setInterval(openState, 60000);

  /* ---------- Видео на первом экране: играет, только пока его видно ---------- */
  const hv = $('#heroVideo');
  if (hv && !calm) {
    const play = () => { const p = hv.play(); if (p && p.catch) p.catch(() => {}); };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { es[0].isIntersecting ? play() : hv.pause(); }, { threshold: .05 }).observe(hv);
    else play();
  }

  /* ---------- Глубиномер ---------- */
  const depthNum = $('#depthNum'), fill = $('#gaugeFill');
  const links = $$('.gauge a');
  const targets = links.map(a => $(a.getAttribute('href')));
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    depthNum.textContent = Math.round(p * 40);
    fill.style.height = (p * 100) + '%';
    let cur = 0;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= innerHeight * 0.45) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Список комплекта ---------- */
  const kitItems = $$('.kit-list li');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        kitItems.forEach((li, i) => setTimeout(() => li.classList.add('lit'), i * 110));
        io.disconnect();
      });
    }, { threshold: 0.4 });
    io.observe($('.kit-list'));
  } else kitItems.forEach(li => li.classList.add('lit'));

  /* ---------- Лента фото ---------- */
  const strip = $('#strip');
  if (strip) {
    const stepBy = d => { const f = $('figure', strip); strip.scrollBy({ left: d * (f.offsetWidth + 18), behavior: calm ? 'auto' : 'smooth' }); };
    $('#stripPrev').addEventListener('click', () => stepBy(-1));
    $('#stripNext').addEventListener('click', () => stepBy(1));
    strip.addEventListener('keydown', e => { if (e.key === 'ArrowRight') stepBy(1); if (e.key === 'ArrowLeft') stepBy(-1); });
  }

  /* ================= Конфигуратор ================= */
  const KITS = [
    { id: '12', l: '12 л', lit: 12, name: 'Комплект 12 л', price: '18 000 ₸', gift: '5 рыбок в подарок', ico: 34, lvl: 16, mix: { neon: 5 } },
    { id: '19', l: '19 л', lit: 19, name: 'Комплект 19 л', price: 'Цена по запросу', gift: 'Рыбки в подарок', ico: 44, lvl: 26, mix: { neon: 4, tern: 2 } },
    { id: '36', l: '36 л', lit: 36, name: 'Комплект 36 л', price: '45 000–52 000 ₸', gift: '15 рыбок в подарок', ico: 58, lvl: 38, mix: { neon: 6, tern: 5 } },
    { id: 'xl', l: 'Больше', lit: 60, name: 'Аквариум под заказ', price: 'Под заказ', gift: 'Большой набор рыбок', ico: 74, lvl: 50, mix: { neon: 10, tern: 6, barb: 3 } }
  ];
  const GRAVEL = [
    { id: 'black', n: 'Чёрный кварц', c: '#1b2327', step: 12, base: '#07090a', tones: ['#1c2226', '#2b3338', '#14191c', '#3b444a', '#0e1214', '#252c30'] },
    { id: 'white', n: 'Белый песок', c: '#e6dfcf', step: 5, base: '#a89f8a', tones: ['#efe9dc', '#e2dccb', '#f8f4ec', '#d6cfbd', '#c9c1ad', '#fffdf6'] },
    { id: 'natural', n: 'Натуральная галька', c: '#a07a4e', step: 13, base: '#33261a', tones: ['#b08a5c', '#8c6a44', '#c9a878', '#6e5236', '#a39683', '#d8c4a0', '#54402c', '#7f7466'] }
  ];
  const BACK = [
    { id: 'black', n: 'Чёрный', c: '#06171c' },
    { id: 'blue', n: 'Синий', c: '#1c8fc0' },
    { id: 'jungle', n: 'Заросли', c: '#2f8a52' }
  ];
  const DECOR = [
    { id: 'wood', n: 'Коряга' }, { id: 'grotto', n: 'Грот' }, { id: 'coral', n: 'Кораллы' }, { id: 'plants', n: 'Растения' }
  ];
  const SPECIES = {
    neon: { n: 'Неон', d: 'стайная, берут от 5', about: 'Маленькая мирная рыбка с синей светящейся полосой. В стае держится вместе и красиво смотрится на тёмном фоне.', facts: [['Размер', '3–4 см'], ['Характер', 'мирная, стайная'], ['Где плавает', 'в середине']], L: 44, load: 1.5, sp: 1.25 },
    tern: { n: 'Тернеция цветная', d: 'жёлтые, розовые, голубые', about: 'Яркая высокая рыбка с пышной «юбкой». Бывает жёлтой, розовой, голубой и красной, в стайке даёт аквариуму цвет.', facts: [['Размер', '4–5 см'], ['Характер', 'мирная, стайная'], ['Где плавает', 'в середине']], L: 54, load: 3, sp: 0.95 },
    ternb: { n: 'Тернеция классическая', d: 'серебристая с чёрной юбкой', about: 'Та же тернеция в природной окраске: серебристое тело, две тёмные полосы и чёрная «юбка». Спокойная и выносливая, хорошо держится стайкой.', facts: [['Размер', '4–5 см'], ['Характер', 'мирная, стайная'], ['Где плавает', 'в середине']], L: 54, load: 3, sp: 0.9 },
    barb: { n: 'Барбус полосатый', d: 'зелёный, очень шустрый', about: 'Подвижная рыбка с тёмными полосами на ярком зелёном или красном теле. Любит компанию своих, носится по всему аквариуму.', facts: [['Размер', '4–5 см'], ['Характер', 'активный, стайный'], ['Где плавает', 'везде']], L: 54, load: 3, sp: 1.5 }
  };
  const state = { kit: '36', gravel: 'black', back: 'black', decor: new Set(['wood', 'plants']), light: true, fish: { neon: 6, tern: 5, ternb: 0, barb: 0 }, touched: false };
  const tank = $('#tank');

  /* ----- рисование рыб (общие функции для аквариума и иконок) ----- */
  const ell = (c, x, y, rx, ry, col) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); };
  const eye = (c, x, y, r) => { ell(c, x, y, r, r, '#061016'); ell(c, x + r * .3, y - r * .3, r * .32, r * .32, '#fff'); };
  const DRAW = {
    tern(c, L, w, v) {
      const dark = v === -1, col = dark ? ['#4b5257', '#dfe4e6'] : [['#ffe24a', '#fff6b0'], ['#ff62a8', '#ffc0dc'], ['#a9d4ff', '#f2f8ff'], ['#ff4f44', '#ffb3a6'], ['#86e04e', '#dcf7b8']][v % 5];
      c.save(); c.translate(-L * .3, 0); c.rotate(w);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-L * .26, -L * .2); c.lineTo(-L * .15, 0); c.lineTo(-L * .26, L * .2); c.closePath(); c.fillStyle = col[0]; c.globalAlpha *= .8; c.fill(); c.globalAlpha /= .8; c.restore();
      c.beginPath(); c.moveTo(L * .12, L * .2); c.quadraticCurveTo(-L * .05, L * .5, -L * .34, L * .4); c.lineTo(-L * .3, L * .04); c.closePath(); c.fillStyle = col[0]; c.globalAlpha *= .75; c.fill(); c.globalAlpha /= .75;
      c.beginPath(); c.moveTo(L * .06, -L * .24); c.lineTo(-L * .12, -L * .46); c.lineTo(-L * .2, -L * .2); c.closePath(); c.fillStyle = col[0]; c.fill();
      const g = c.createLinearGradient(0, -L * .28, 0, L * .28); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
      c.beginPath(); c.moveTo(L * .44, 0); c.quadraticCurveTo(L * .2, -L * .32, -L * .1, -L * .26); c.quadraticCurveTo(-L * .34, -L * .12, -L * .32, 0); c.quadraticCurveTo(-L * .3, L * .16, -L * .02, L * .28); c.quadraticCurveTo(L * .26, L * .26, L * .44, 0); c.closePath(); c.fillStyle = g; c.fill();
      c.strokeStyle = dark ? 'rgba(0,0,0,.7)' : 'rgba(0,0,0,.16)'; c.lineWidth = L * (dark ? .055 : .04); c.beginPath(); c.moveTo(L * .18, -L * .2); c.lineTo(L * .15, L * .2); c.moveTo(L * .06, -L * .24); c.lineTo(L * .03, L * .25); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(L * .1, -L * .12, L * .16, L * .05, -.3, 0, TAU); c.fill();
      eye(c, L * .3, -L * .04, L * .055);
    },
    ternb(c, L, w) { DRAW.tern(c, L, w, -1); },
    barb(c, L, w, v) {
      const col = v % 3 === 2 ? ['#ff7a3a', '#ffd0a8'] : ['#a4dc3c', '#eaf7b0'];
      c.save(); c.translate(-L * .38, 0); c.rotate(w);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-L * .28, -L * .2); c.lineTo(-L * .16, 0); c.lineTo(-L * .28, L * .2); c.closePath(); c.fillStyle = 'rgba(255,120,90,.8)'; c.fill(); c.restore();
      c.beginPath(); c.moveTo(L * .02, -L * .17); c.lineTo(-L * .1, -L * .36); c.lineTo(-L * .2, -L * .15); c.closePath(); c.fillStyle = '#1c2a12'; c.fill();
      c.beginPath(); c.moveTo(L * .0, L * .17); c.lineTo(-L * .12, L * .32); c.lineTo(-L * .2, L * .14); c.closePath(); c.fillStyle = 'rgba(255,120,90,.85)'; c.fill();
      const g = c.createLinearGradient(0, -L * .2, 0, L * .2); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
      ell(c, 0, 0, L * .44, L * .2, g);
      c.save(); c.beginPath(); c.ellipse(0, 0, L * .44, L * .2, 0, 0, TAU); c.clip();
      c.fillStyle = 'rgba(14,26,10,.82)'; [-.3, -.1, .1, .28].forEach(x => c.fillRect(x * L, -L * .22, L * .075, L * .44));
      c.restore();
      eye(c, L * .32, -L * .03, L * .05);
    },
    neon(c, L, w) {
      c.save(); c.translate(-L * .42, 0); c.rotate(w);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-L * .28, -L * .17); c.lineTo(-L * .19, 0); c.lineTo(-L * .28, L * .17); c.closePath();
      c.fillStyle = 'rgba(215,230,236,.72)'; c.fill(); c.restore();
      c.beginPath(); c.moveTo(-L * .05, -L * .14); c.lineTo(-L * .16, -L * .27); c.lineTo(-L * .2, -L * .12); c.fillStyle = 'rgba(220,235,240,.55)'; c.fill();
      const g = c.createLinearGradient(0, -L * .16, 0, L * .16); g.addColorStop(0, '#8097a2'); g.addColorStop(.5, '#e4ecef'); g.addColorStop(1, '#f7f9f9');
      ell(c, 0, 0, L * .48, L * .16, g);
      ell(c, -L * .17, L * .05, L * .24, L * .065, '#ff4458');
      c.save(); c.shadowColor = '#35d0ff'; c.shadowBlur = L * .22; c.strokeStyle = '#35d0ff'; c.lineWidth = L * .07; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-L * .33, -L * .03); c.lineTo(L * .33, -L * .05); c.stroke(); c.restore();
      eye(c, L * .35, -L * .03, L * .05);
    },
    guppy(c, L, w, v) {
      const pal = [['#ff7a1c', '#ffd65a'], ['#2f6bff', '#9fe0ff'], ['#e02848', '#ffb0a0']][v % 3];
      c.save(); c.translate(-L * .16, 0); c.rotate(w * 1.3);
      c.beginPath(); c.moveTo(0, -L * .05); c.quadraticCurveTo(-L * .3, -L * .52, -L * .64, -L * .38);
      c.quadraticCurveTo(-L * .5, 0, -L * .64, L * .38); c.quadraticCurveTo(-L * .3, L * .52, 0, L * .05); c.closePath();
      const tg = c.createRadialGradient(0, 0, L * .05, 0, 0, L * .66); tg.addColorStop(0, pal[0]); tg.addColorStop(1, pal[1]);
      c.fillStyle = tg; c.fill();
      c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = Math.max(.6, L * .012);
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(-L * .05, i * L * .012); c.lineTo(-L * .58, i * L * .1); c.stroke(); }
      [[-.36, -.14], [-.44, .08], [-.28, .2], [-.5, -.24]].forEach(p => ell(c, p[0] * L, p[1] * L, L * .03, L * .03, 'rgba(10,10,20,.55)'));
      c.restore();
      c.beginPath(); c.moveTo(L * .05, -L * .11); c.quadraticCurveTo(-L * .08, -L * .34, -L * .2, -L * .22); c.lineTo(-L * .1, -L * .1); c.fillStyle = pal[0]; c.fill();
      const g = c.createLinearGradient(0, -L * .13, 0, L * .13); g.addColorStop(0, '#6f7f6a'); g.addColorStop(.6, '#c6d0bd'); g.addColorStop(1, '#eef2e8');
      ell(c, L * .1, 0, L * .33, L * .13, g);
      eye(c, L * .32, -L * .02, L * .045);
    },
    danio(c, L, w) {
      c.save(); c.translate(-L * .42, 0); c.rotate(w);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-L * .3, -L * .2); c.lineTo(-L * .16, 0); c.lineTo(-L * .3, L * .2); c.closePath();
      c.fillStyle = 'rgba(235,222,170,.75)'; c.fill(); c.restore();
      c.beginPath(); c.moveTo(-L * .02, -L * .11); c.lineTo(-L * .16, -L * .25); c.lineTo(-L * .2, -L * .1); c.fillStyle = 'rgba(235,222,170,.6)'; c.fill();
      ell(c, 0, 0, L * .48, L * .13, '#efe2b0');
      c.save(); c.beginPath(); c.ellipse(0, 0, L * .48, L * .13, 0, 0, TAU); c.clip();
      c.strokeStyle = '#2748a6'; c.lineWidth = L * .034;
      [-.07, 0, .07].forEach(y => { c.beginPath(); c.moveTo(-L * .5, y * L); c.lineTo(L * .26, y * L * .8); c.stroke(); });
      c.restore();
      eye(c, L * .36, -L * .02, L * .045);
    },
    cory(c, L, w) {
      c.save(); c.translate(-L * .36, L * .04); c.rotate(w * .8);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-L * .26, -L * .2); c.lineTo(-L * .18, 0); c.lineTo(-L * .26, L * .16); c.closePath();
      c.fillStyle = 'rgba(190,165,120,.8)'; c.fill(); c.restore();
      c.beginPath(); c.moveTo(-L * .02, -L * .2); c.lineTo(-L * .12, -L * .44); c.lineTo(-L * .24, -L * .16); c.fillStyle = 'rgba(190,165,120,.85)'; c.fill();
      c.beginPath(); c.moveTo(-L * .4, L * .03); c.quadraticCurveTo(-L * .1, -L * .32, L * .3, -L * .13);
      c.quadraticCurveTo(L * .5, -L * .03, L * .45, L * .12); c.lineTo(-L * .36, L * .15); c.closePath();
      const g = c.createLinearGradient(0, -L * .25, 0, L * .15); g.addColorStop(0, '#6f5a3c'); g.addColorStop(.6, '#b99b6c'); g.addColorStop(1, '#e6d6b4');
      c.fillStyle = g; c.fill();
      for (let i = 0; i < 9; i++) ell(c, (-.3 + i * .07) * L, (-.06 - (i % 3) * .04) * L, L * .022, L * .018, 'rgba(50,36,20,.6)');
      c.strokeStyle = '#8a744f'; c.lineWidth = Math.max(.8, L * .02); c.lineCap = 'round';
      c.beginPath(); c.moveTo(L * .44, L * .1); c.lineTo(L * .5, L * .2); c.moveTo(L * .4, L * .12); c.lineTo(L * .43, L * .22); c.stroke();
      eye(c, L * .31, -L * .04, L * .045);
    },
    betta(c, L, w, v) {
      const pal = [['#7c0f26', '#ff5a6e', '#2a3fae'], ['#0c5d8a', '#4fe0e6', '#1a2f7a'], ['#5a1a8a', '#d59bff', '#2a1c6a']][v % 3];
      const fin = path => { c.beginPath(); path(); c.closePath(); const g = c.createRadialGradient(0, 0, L * .06, 0, 0, L * .8); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); c.fillStyle = g; c.fill(); };
      c.save(); c.translate(-L * .2, 0); c.rotate(w * 1.1);
      fin(() => { c.moveTo(0, -L * .08); c.bezierCurveTo(-L * .3, -L * .62, -L * .78, -L * .5, -L * .72, -L * .1); c.quadraticCurveTo(-L * .84, 0, -L * .72, L * .12); c.bezierCurveTo(-L * .78, L * .52, -L * .3, L * .62, 0, L * .08); });
      c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = Math.max(.6, L * .01);
      for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(-L * .04, i * L * .015); c.lineTo(-L * .7, i * L * .1); c.stroke(); }
      c.restore();
      c.save(); c.rotate(w * .4);
      fin(() => { c.moveTo(L * .16, -L * .1); c.quadraticCurveTo(-L * .05, -L * .56, -L * .46, -L * .4); c.quadraticCurveTo(-L * .3, -L * .22, -L * .24, -L * .08); });
      fin(() => { c.moveTo(L * .12, L * .1); c.quadraticCurveTo(-L * .02, L * .62, -L * .5, L * .44); c.quadraticCurveTo(-L * .34, L * .24, -L * .24, L * .08); });
      c.restore();
      c.strokeStyle = pal[1]; c.lineWidth = Math.max(1, L * .025); c.lineCap = 'round';
      c.beginPath(); c.moveTo(L * .2, L * .1); c.quadraticCurveTo(L * .2, L * .3, L * .08, L * .4); c.stroke();
      const g = c.createLinearGradient(-L * .24, 0, L * .44, 0); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[2]);
      ell(c, L * .1, 0, L * .34, L * .13, g);
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = Math.max(.6, L * .012);
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-L * .1 + i * L * .09, 0, L * .09, -1, 1); c.stroke(); }
      eye(c, L * .34, -L * .03, L * .042);
    }
  };

  /* ----- панель ----- */
  const radio = (name, o, checked, inner) =>
    `<label><input type="radio" name="${name}" value="${o.id}"${checked ? ' checked' : ''}><span${o.c ? ` style="--c:${o.c}"` : ''}>${inner || o.n}</span></label>`;
  const tankIco = w => `<svg viewBox="0 0 ${w} 44" width="${w}" height="44" aria-hidden="true"><rect x="3" y="2" width="${w - 6}" height="4" rx="1.5" fill="#0b1114" stroke="rgba(255,255,255,.35)" stroke-width=".8"/><rect x="1.5" y="7" width="${w - 3}" height="35" rx="2" fill="rgba(57,207,255,.14)" stroke="rgba(232,247,244,.75)" stroke-width="1.4"/><path d="M2.5 13q${(w - 5) / 4} -3 ${(w - 5) / 2} 0t${(w - 5) / 2} 0V41H2.5Z" fill="rgba(57,207,255,.28)"/><path d="M3 41v-4q${(w - 6) / 2} -4 ${w - 6} 0v4Z" fill="rgba(232,247,244,.4)"/><path d="M8 37c-1-6 2-9 0-15M${w - 9} 37c1-5-2-8 0-12" stroke="#4dbd72" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M${w / 2 - 5} 23c3-3.4 8-3.4 11 0-3 3.4-8 3.4-11 0Zm0 0-3-2.6v5.2Z" fill="#ffb648"/></svg>`;
  $('#sizes').innerHTML = KITS.map(k => `<label><input type="radio" name="kit" value="${k.id}"${k.id === state.kit ? ' checked' : ''}><span style="--lvl:${k.lvl}%"><b>${k.l}</b><em>${k.price}</em><small>${k.gift.toLowerCase()}</small>${tankIco(k.ico)}</span></label>`).join('');
  $('#gravel').innerHTML = GRAVEL.map(o => radio('gravel', o, o.id === state.gravel)).join('');
  $('#back').innerHTML = BACK.map(o => radio('back', o, o.id === state.back)).join('');
  const decorBox = $('#decor'); decorBox.classList.add('plain');
  decorBox.innerHTML = DECOR.map(o => `<label><input type="checkbox" value="${o.id}"${state.decor.has(o.id) ? ' checked' : ''}><span>${o.n}</span></label>`).join('');
  const fishBox = $('#fishes');
  let sel = 'neon';
  fishBox.innerHTML = `<div class="atlas-tabs" role="tablist" aria-label="Виды рыбок">` + Object.keys(SPECIES).map(id =>
    `<div class="at-card"><button type="button" class="tab" role="tab" data-tab="${id}" aria-selected="false"><img src="assets/photo/fish-${id}.jpg" alt="" loading="lazy" width="86" height="58"><span>${SPECIES[id].n}</span><output id="n-${id}">0</output></button>
      <div class="ov"><button type="button" class="q q-minus" data-id="${id}" data-d="-1" aria-label="Убрать: ${SPECIES[id].n}">−</button><button type="button" class="q q-plus" data-id="${id}" data-d="1" aria-label="Добавить: ${SPECIES[id].n}">+</button></div></div>`).join('') + `</div>
    <p class="atlas-hint" id="atHint">Нажмите на рыбку, чтобы посмотреть её и добавить в аквариум</p>
    <div class="atlas-wrap" id="atWrap"><div class="atlas-stage">
      <button type="button" class="atlas-photo" id="atPhoto" aria-label="Открыть фото крупно"><img id="atImg" src="" alt="" width="720" height="576"></button>
      <div class="atlas-info">
        <h4 id="atName"></h4>
        <p id="atAbout"></p>
        <dl id="atFacts"></dl>
        <div class="step step-big"><button type="button" id="atMinus" data-d="-1" aria-label="Убрать одну">−</button><output id="atN">0</output><button type="button" id="atPlus" data-d="1" aria-label="Добавить одну">+</button><span>в аквариуме</span></div>
      </div>
    </div></div>`;
  let atOpen = false;
  function showSpecies(id, toggle) {
    if (toggle) atOpen = !(atOpen && sel === id);
    sel = id; const S = SPECIES[id], img = $('#atImg');
    $$('[data-tab]', fishBox).forEach(b => { const on = atOpen && b.dataset.tab === id; b.setAttribute('aria-selected', on); b.setAttribute('aria-expanded', on); });
    $('#atWrap').classList.toggle('open', atOpen); $('#atWrap').inert = !atOpen; $('#atHint').hidden = atOpen;
    if (!atOpen) return;
    img.classList.remove('in'); void img.offsetWidth; img.src = `assets/photo/fish-${id}-big.jpg`; img.alt = S.n; img.classList.add('in');
    $('#atName').textContent = S.n; $('#atAbout').textContent = S.about;
    $('#atFacts').innerHTML = S.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
    $('#atMinus').dataset.id = id; $('#atPlus').dataset.id = id; $('#atN').textContent = state.fish[id];
  }
  const photo = $('#atPhoto');
  photo.addEventListener('pointermove', e => { if (calm) return; const r = photo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; photo.style.transform = `perspective(700px) rotateY(${(x * 14).toFixed(1)}deg) rotateX(${(-y * 12).toFixed(1)}deg) scale(1.02)`; });
  photo.addEventListener('pointerleave', () => { photo.style.transform = ''; });

  /* ----- сцена аквариума: объёмная стеклянная коробка с фото-текстурами ----- */
  let VW = 1000, VH = 625, FLOOR = 552, DEP = 420;
  const SURF = 46, Q = 1.5;
  // у каждого литража своя форма: 12 л почти куб, дальше аквариум вытягивается
  const DIM = { '12': { W: 560, H: 540, D: 360, hs: .62, boost: 1.34 }, '19': { W: 760, H: 560, D: 380, hs: .76, boost: 1.22 }, '36': { W: 1000, H: 625, D: 420, hs: 1, boost: 1.06 }, 'xl': { W: 1300, H: 680, D: 470, hs: 1.12, boost: .86 } };
  const box = $('#box'), t3d = $('#t3d');
  const P = 'assets/tank/';
  const LAY = ['#cvA', '#cvB', '#cvC'].map(id => $(id).getContext('2d'));
  const AR = { 'd-wood.webp': 441 / 620, 'd-grotto.webp': 620 / 420, 'd-coral.webp': 447 / 420, 'd-plants.webp': 502 / 620 };
  const DECO = {
    wood: [{ src: 'd-wood.webp', x: .17, h: 330, z: -40, cross: 1 }],
    grotto: [{ src: 'd-grotto.webp', x: .61, h: 205, z: -90 }],
    coral: [{ src: 'd-coral.webp', x: .47, h: 175, z: 70, cross: 1 }],
    plants: [{ src: 'd-plants.webp', x: .02, h: 370, z: -150, cross: 1, br: .78, sa: .9 }, { src: 'd-plants.webp', x: .8, h: 330, z: -140, flip: 1, cross: 1, br: .82, sa: .9 }, { src: 'd-plants.webp', x: .37, h: 150, z: 120, flip: 1, cross: 1, big: 1 }]
  };
  const layDecor = $('#layDecor');
  let curSize = null;
  function setSize(id) {
    if (curSize === id) return; curSize = id;
    const d = DIM[id]; VW = d.W; VH = d.H; DEP = d.D; FLOOR = VH - 73;
    box.style.setProperty('--W', VW + 'px'); box.style.setProperty('--H', VH + 'px'); box.style.setProperty('--D', DEP + 'px');
    for (const c of LAY) { c.canvas.width = VW * Q; c.canvas.height = VH * Q; c.setTransform(Q, 0, 0, Q, 0, 0); }
    let dhtml = '', shtml = ''; const zs = DEP / 420;
    for (const k in DECO) for (const o of DECO[k]) {
      if (o.big && VW < 700) continue;
      const h = Math.round(o.h * d.hs), w = h * AR[o.src], x = Math.max(8, Math.min(VW - w - 8, o.x * VW)), z = Math.round(o.z * zs);
      const br = o.br || (o.z < -60 ? .86 : 1), st = `left:${x.toFixed(0)}px;height:${h}px;--z:${z}px;--br:${br};--sa:${o.sa || 1}${o.flip ? ';scale:-1 1' : ''}`;
      dhtml += `<img data-d="${k}" src="${P}${o.src}" alt="" draggable="false" style="${st}">`;
      if (o.cross) dhtml += `<img data-d="${k}" src="${P}${o.src}" alt="" draggable="false" style="${st};--a:90deg;--br:${(br * .82).toFixed(2)}">`;
      shtml += `<i data-d="${k}" style="left:${(x + w / 2).toFixed(0)}px;top:${Math.round(DEP / 2 + z)}px;width:${Math.round(w * .95)}px"></i>`;
    }
    layDecor.innerHTML = dhtml; $('#shadows').innerHTML = shtml;
    requestAnimationFrame(() => $$('#layDecor img, #shadows i').forEach(i => i.classList.toggle('on', state.decor.has(i.dataset.d))));
    for (const f of fishList) { f.x = Math.min(VW - 60, Math.max(60, f.x * VW / (f.w0 || VW))); f.y = Math.min(FLOOR - 20, f.y); f.w0 = VW; f.tx = f.x; f.next = 0; }
    for (const m of motes) { m.x = Math.random() * VW; m.y = SURF + Math.random() * (FLOOR - SURF); }
    food.length = 0; fit();
  }
  const SPR = {};
  const sprite = n => { if (!SPR[n]) { SPR[n] = new Image(); SPR[n].src = P + n; } return SPR[n]; };
  const spriteOf = f => sprite(f.id === 'tern' ? ['f-tern-y.webp', 'f-tern-p.webp', 'f-tern-b.webp'][f.v % 3] : 'f-' + f.id + '.webp');
  const WID = { neon: 70, tern: 96, ternb: 96, barb: 98 };

  function paintBack() {
    const fb = $('#fBack');
    fb.style.backgroundImage = state.back === 'blue' ? 'linear-gradient(180deg,#45bdec,#1672b4 55%,#0a3566)'
      : state.back === 'jungle' ? 'linear-gradient(rgba(2,22,26,.35),rgba(2,22,26,.5)),url(assets/photo/hero.jpg)'
      : 'linear-gradient(180deg,#154650,#08232a 50%,#030d10)';
    $$('#layDecor img, #shadows i').forEach(i => i.classList.toggle('on', state.decor.has(i.dataset.d)));
  }
  function paintGravel() {
    const u = `url(${P}gravel-${state.gravel}.jpg)`;
    $$('.gtex', box).forEach(e => { e.style.backgroundImage = e.id === 'fFloor' ? u : `linear-gradient(180deg,rgba(255,240,200,.10),rgba(0,0,0,.3)),${u}`; });
  }

  let fishList = [], food = [], hinted = false;
  const yAt = f => SURF + 46 + f * (FLOOR - 40 - SURF - 46);
  function newFish(id, i) {
    const S = SPECIES[id], x = 70 + Math.random() * (VW - 140);
    return { id, S, v: i, lay: (i + id.length) % 3, w0: VW, x, y: yAt(.1 + Math.random() * .8), vx: (Math.random() - .5) * 2, vy: 0, tx: x, ty: 300, next: 0, fl: Math.random() < .5 ? 1 : -1, dir: 1, ph: Math.random() * 6, k: .88 + Math.random() * .24 };
  }
  function syncFish() {
    for (const id in SPECIES) {
      const want = state.fish[id] || 0, have = fishList.filter(f => f.id === id);
      while (have.length > want) fishList.splice(fishList.indexOf(have.pop()), 1);
      for (let i = have.length; i < want; i++) fishList.push(newFish(id, i));
    }
  }
  function stepFish(f, dt, t) {
    const S = f.S;
    let chase = null, best = 1e9;
    for (const p of food) { const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < best) { best = d; chase = p; } }
    if (chase) { f.tx = chase.x; f.ty = Math.min(chase.y, FLOOR - 20); if (best < 30) food.splice(food.indexOf(chase), 1); }
    else if (t > f.next || Math.hypot(f.tx - f.x, f.ty - f.y) < 40) { f.tx = 70 + Math.random() * (VW - 140); f.ty = yAt(.05 + Math.random() * .9); f.next = t + 2500 + Math.random() * 5000; }
    const ax = f.tx - f.x, ay = f.ty - f.y, d = Math.hypot(ax, ay) || 1, sp = S.sp * f.k * (chase ? 2.3 : 1);
    f.vx += (ax / d * sp - f.vx) * .035 * dt; f.vy += (ay / d * sp * .7 - f.vy) * .035 * dt;
    f.x += f.vx * dt * 1.25; f.y += f.vy * dt * 1.25;
    f.x = Math.max(60, Math.min(VW - 60, f.x)); f.y = Math.max(SURF + 30, Math.min(FLOOR - 18, f.y));
    if (f.vx > .12) f.dir = 1; else if (f.vx < -.12) f.dir = -1;
    f.fl += (f.dir - f.fl) * Math.min(1, .12 * dt);
    f.ph += dt * (.1 + Math.hypot(f.vx, f.vy) * .06);
  }
  function drawFish(c, f) {
    const im = spriteOf(f); if (!im.complete || !im.naturalWidth) return;
    const w = WID[f.id] * f.k * (1 + (f.lay - 1) * .06), h = w * im.naturalHeight / im.naturalWidth, N = 10, sw = im.naturalWidth / N;
    c.save(); c.translate(f.x, f.y); c.scale(Math.abs(f.fl) < .14 ? .14 * (f.fl < 0 ? -1 : 1) : f.fl, 1);
    c.rotate(Math.max(-.4, Math.min(.4, f.vy / (Math.abs(f.vx) + .6) * .45)));
    for (let i = 0; i < N; i++) { const u = 1 - i / N; c.drawImage(im, i * sw, 0, sw, im.naturalHeight, -w / 2 + i * w / N, -h / 2 + Math.sin(f.ph - i * .5) * h * .07 * u * u, w / N + .5, h); }
    c.restore();
  }
  const bubbles = Array.from({ length: 16 }, (_, i) => ({ x: 0, y: 118 - i * 5, r: 1.5 + Math.random() * 3.5, v: .7 + Math.random() * .9, w: Math.random() * 6 }));
  const motes = Array.from({ length: 40 }, () => ({ x: Math.random() * VW, y: SURF + Math.random() * 480, r: .8 + Math.random() * 1.6, v: .04 + Math.random() * .12, w: Math.random() * 6 }));

  const rot = { x: -3, y: -16, user: false };
  function draw(t, dt) {
    if (!rot.user && !calm) box.style.setProperty('--ry', (rot.y + Math.sin(t / 3800) * 6).toFixed(2) + 'deg');
    for (const c of LAY) c.clearRect(0, 0, VW, VH);
    const A = LAY[0], B = LAY[1];
    if (state.light) {
      A.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const x0 = VW * (.11 + i * .195) + Math.sin(t / 2600 + i * 1.7) * 34, sk = Math.sin(t / 3400 + i) * 40;
        const g = A.createLinearGradient(0, SURF, 0, 540); g.addColorStop(0, 'rgba(255,238,196,.13)'); g.addColorStop(1, 'rgba(255,238,196,0)');
        A.fillStyle = g; A.beginPath(); A.moveTo(x0 - 20, SURF); A.lineTo(x0 + 22, SURF); A.lineTo(x0 + 96 + sk, FLOOR); A.lineTo(x0 - 66 + sk, FLOOR); A.closePath(); A.fill();
      }
      A.globalCompositeOperation = 'source-over';
    }
    for (const m of motes) { if (dt) { m.y -= m.v * dt; m.x += Math.sin(t / 2000 + m.w) * .12 * dt; if (m.y < SURF) m.y = FLOOR; } B.fillStyle = 'rgba(230,245,240,.3)'; B.fillRect(m.x, m.y, m.r, m.r); }
    for (const b of bubbles) {
      if (dt) { b.y -= b.v * dt; b.x = VW - 94 - (118 - b.y) * .12 + Math.sin(t / 260 + b.w) * 3; if (b.y < SURF + 2) { b.y = 118; b.r = 1.5 + Math.random() * 3.5; } }
      A.beginPath(); A.arc(b.x, b.y, b.r, 0, TAU); A.strokeStyle = 'rgba(230,248,252,.65)'; A.lineWidth = 1; A.stroke();
    }
    for (let i = food.length - 1; i >= 0; i--) {
      const p = food[i];
      if (p.y < FLOOR - 8) { p.y += .42 * dt; p.x += Math.sin(t / 300 + p.w) * .35 * dt; } else if (!p.rest) p.rest = t;
      if (p.rest && t - p.rest > 6000) { food.splice(i, 1); continue; }
      B.fillStyle = p.c; B.beginPath(); B.ellipse(p.x, p.y, 4, 2.4, p.w + t / 500, 0, TAU); B.fill();
    }
    for (const f of fishList) { if (dt) stepFish(f, dt, t); drawFish(LAY[f.lay], f); }
  }

  let visible = true, last = 0, raf = 0;
  function loop(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = last ? Math.min(2.5, (t - last) / 16.7) : 1; last = t;
    draw(t, dt);
    raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!calm && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
  function still() { if (calm) setTimeout(() => draw(0, 0), 60); }
  let kEff = .5;
  function fit() { const w = t3d.clientWidth; if (!w) return; kEff = w / 1420 * (DIM[curSize] || DIM['36']).boost; box.style.setProperty('--k', kEff.toFixed(4)); }
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(t3d); else addEventListener('resize', fit);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: '100px' }).observe(t3d);
  document.addEventListener('visibilitychange', kick);
  if (calm) addEventListener('load', () => setTimeout(() => draw(0, 0), 300));

  // вращение перетаскиванием, корм по нажатию
  let dragStart = null;
  const setRot = () => { box.style.setProperty('--rx', rot.x.toFixed(1) + 'deg'); box.style.setProperty('--ry', rot.y.toFixed(1) + 'deg'); };
  setRot();
  t3d.addEventListener('pointerdown', e => { dragStart = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y, moved: false, id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!dragStart || e.pointerId !== dragStart.id) return;
    const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
    if (!dragStart.moved && Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
    if (!dragStart.moved && e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) { dragStart = null; return; }
    dragStart.moved = true; rot.user = true; t3d.classList.add('drag');
    rot.y = Math.max(-34, Math.min(34, dragStart.ry + dx * .28)); rot.x = Math.max(-7, Math.min(3, dragStart.rx - dy * .1)); setRot();
  }, { passive: true });
  const endDrag = e => {
    if (!dragStart) return; const d = dragStart; dragStart = null; t3d.classList.remove('drag');
    if (d.moved || !e.clientX) return;
    const r = t3d.getBoundingClientRect(), x = Math.max(60, Math.min(VW - 60, (e.clientX - r.left - r.width / 2) / kEff + VW / 2));
    for (let i = 0; i < 8; i++) food.push({ x: x + (Math.random() - .5) * 80, y: SURF + 4 + Math.random() * 12, w: Math.random() * 6, c: ['#e9a64a', '#c9652e', '#f0c878', '#8fae4a'][i % 4] });
    if (food.length > 60) food.splice(0, food.length - 60);
    if (!hinted) { hinted = true; const h = $('.feed-hint'); if (h) h.textContent = 'Рыбки плывут за кормом'; }
    still();
  };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', () => { dragStart = null; t3d.classList.remove('drag'); });

  /* ----- связь панели и сцены ----- */
  function render(what) {
    const kit = KITS.find(k => k.id === state.kit);
    tank.dataset.size = state.kit; setSize(state.kit);
    tank.dataset.light = state.light ? 'on' : 'off';
    if (what === 'all' || what === 'back') paintBack();
    if (what === 'all' || what === 'gravel') paintGravel();
    syncFish();
    $('#totName').textContent = kit.name;
    $('#totPrice').textContent = kit.price;
    $('#totGift').textContent = kit.gift;
    $('#tankCap').textContent = `${kit.name}: ${kit.gift.toLowerCase()}`;

    let load = 0; const picked = [];
    $('#atN').textContent = state.fish[sel];
    for (const id in SPECIES) { const n = state.fish[id]; const o = $('#n-' + id); o.textContent = n; o.classList.toggle('zero', !n); load += n * SPECIES[id].load; if (n) picked.push(`${SPECIES[id].n.toLowerCase()} ×${n}`); }
    const pct = Math.round(load / kit.lit * 100), box = $('.load');
    $('#loadPct').textContent = pct + '%';
    $('#loadBar').style.width = Math.min(100, pct) + '%';
    box.classList.toggle('warn', pct > 70 && pct <= 100); box.classList.toggle('bad', pct > 100);
    const F = state.fish, notes = [];
    if (pct > 100) notes.push('Тесно: уберите часть рыбок или возьмите аквариум побольше.');
    if (F.neon > 0 && F.neon < 5) notes.push('Неоны стайные: им спокойнее от 5 штук.');
    if (F.tern + F.ternb > 0 && F.tern + F.ternb < 4) notes.push('Тернеции стайные: берите от 4 штук.');
    if (F.barb > 0 && F.barb < 5) notes.push('Барбусы стайные: в группе от 5 они меньше задирают соседей.');
    if (!notes.length) notes.push(pct === 0 ? 'Аквариум пустой. Добавьте рыбок кнопкой «+» или верните готовый набор.' : pct <= 70 ? 'Комфортно: рыбкам просторно.' : 'Плотно, но в пределах нормы.');
    $('#loadNote').textContent = notes.slice(0, 2).join(' ');

    const change = state.kit === 'xl' ? 'четверть объёма' : Math.round(kit.lit * .25) + ' л';
    $('#care').innerHTML = `<div><dt>Подмена воды</dt><dd>${change} раз в неделю</dd></div><div><dt>Свет</dt><dd>около 8 часов в день</dd></div><div><dt>Корм</dt><dd>щепотка 1–2 раза в день</dd></div>`;

    const gravel = GRAVEL.find(o => o.id === state.gravel).n.toLowerCase();
    const back = BACK.find(o => o.id === state.back).n.toLowerCase();
    const decor = DECOR.filter(o => state.decor.has(o.id)).map(o => o.n.toLowerCase());
    const msg = [
      'Здравствуйте! Хочу аквариум с сайта:',
      `• ${kit.name} (${kit.price})`,
      `• грунт: ${gravel}`,
      `• фон: ${back}`,
      `• декор: ${decor.length ? decor.join(', ') : 'без декора'}`,
      `• рыбки (пожелание): ${picked.length ? picked.join(', ') : 'на ваш выбор'}`,
      `• подсветка: ${state.light ? 'да' : 'нет'}`,
      'Подскажите цену и наличие.'
    ].join('\n');
    $('#send').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    still();
  }

  $('#panel').addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'kit') {
      state.kit = t.value;
      if (!state.touched) setMix();
      render();
    } else if (t.name === 'gravel') { state.gravel = t.value; render('gravel'); }
    else if (t.name === 'back') { state.back = t.value; render('back'); }
    else if (t.id === 'light') { state.light = t.checked; render(); }
    else if (t.type === 'checkbox') { t.checked ? state.decor.add(t.value) : state.decor.delete(t.value); render('back'); }
  });
  const card = $('#fishCard'); let cardId = null;
  function openCard(id) {
    const S = SPECIES[id]; cardId = id;
    $('#fcImg').src = `assets/photo/fish-${id}-big.jpg`; $('#fcImg').alt = S.n;
    $('#fcName').textContent = S.n; $('#fcText').textContent = S.about;
    $('#fcFacts').innerHTML = S.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
    if (card.showModal) card.showModal(); else card.setAttribute('open', '');
  }
  const closeCard = () => { if (card.close) card.close(); else card.removeAttribute('open'); };
  $('#fcClose').addEventListener('click', closeCard);
  card.addEventListener('click', e => { if (e.target === card) closeCard(); });
  $('#fcAdd').addEventListener('click', () => { if (cardId) { state.fish[cardId] = Math.min(30, state.fish[cardId] + 1); state.touched = true; render(); } closeCard(); });
  function setMix() { const mix = KITS.find(k => k.id === state.kit).mix; for (const id in state.fish) state.fish[id] = mix[id] || 0; }
  $('#fishClear').addEventListener('click', () => { for (const id in state.fish) state.fish[id] = 0; state.touched = true; render(); });
  $('#fishReset').addEventListener('click', () => { setMix(); state.touched = false; render(); });
  fishBox.addEventListener('click', e => {
    const tab = e.target.closest('button[data-tab]'); if (tab) { showSpecies(tab.dataset.tab, true); return; }
    if (e.target.closest('#atPhoto')) { openCard(sel); return; }
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const id = b.dataset.id; state.fish[id] = Math.max(0, Math.min(30, state.fish[id] + (+b.dataset.d))); state.touched = true; render();
  });
  showSpecies(sel); render('all'); fit(); kick();

  /* ================= Живая вода на фоне: тихая стая и пузырьки ================= */
  const lc = $('#life');
  if (!lc || calm) return;
  const ctx = lc.getContext('2d');
  let W = 0, H = 0;
  const ptr = { x: -9999, y: -9999 };
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    lc.width = W * dpr; lc.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
  addEventListener('pointerleave', () => { ptr.x = ptr.y = -9999; });

  const N = innerWidth < 700 ? 6 : 12;
  const shoal = Array.from({ length: N }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5), ph: Math.random() * 6.28 })).map((f, i) => { const kind = ['neon', 'tern', 'neon', 'tern', 'barb', 'neon', 'ternb', 'tern', 'neon', 'barb', 'tern', 'neon'][i % 12]; return Object.assign(f, { kind, v: i, L: { neon: 15, tern: 19, ternb: 19, barb: 18 }[kind] * (0.9 + Math.random() * 0.3) }); });
  const newBubble = any => ({ x: Math.random() * innerWidth, y: any ? Math.random() * innerHeight : innerHeight + 20, r: 1 + Math.random() * 2.6, v: 0.3 + Math.random() * 0.8, w: Math.random() * 6.28 });
  const bub = Array.from({ length: innerWidth < 700 ? 8 : 16 }, () => newBubble(true));
  const plank = Array.from({ length: innerWidth < 700 ? 30 : 70 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: .8 + Math.random() * 1.6, v: .03 + Math.random() * .1, z: .15 + Math.random() * .5, w: Math.random() * 6 }));
  const glow = new Image(); glow.src = 'assets/photo/glow.webp';
  const sh = { x: innerWidth * .78, y: innerHeight * .45, vx: 0, vy: 0, dir: -1, fl: -1, tx: innerWidth * .7, ty: innerHeight * .4, next: 0, sv: 0, ph: 0, amp: .06, check: 0, busy: 0 };
  const BUSY = 'h1,h2,h3,h4,p,a,button,label,li,dl,figure,img,input,address,footer,.t3d,.atlas-tabs,.atlas-stage,.total,.care,.load,.bar,.gauge';
  const busyAt = (x, y, w, h) => { let n = 0; for (const dx of [-.4, 0, .4]) for (const dy of [-.45, 0, .45]) { const e = document.elementFromPoint(x + dx * w, y + dy * h); if (e && e.closest(BUSY)) n++; } return n; };
  function freeSpot(w, h) {
    let best = null, bs = 99;
    for (let i = 0; i < 14; i++) { const x = w * .55 + Math.random() * (W - w * 1.1), y = H * .14 + Math.random() * H * .72, s = busyAt(x, y, w, h) + Math.hypot(x - sh.x, y - sh.y) / (W + H) * .5; if (s < bs) { bs = s; best = { x, y, s }; } }
    return best;
  }
  const body = document.createElement('canvas'), bctx = body.getContext('2d'); let bw = 0;
  function drawShark(t, dt, dy) {
    if (!glow.complete || !glow.naturalWidth) return;
    const w = Math.round(Math.min(340, Math.max(170, W * .22))), h = Math.round(w * glow.naturalHeight / glow.naturalWidth);
    if (bw !== w) { bw = w; body.width = w; body.height = Math.round(h * 1.5); sh.src = document.createElement('canvas'); sh.src.width = w; sh.src.height = h; sh.src.getContext('2d').drawImage(glow, 0, 0, w, h); }
    if (t > sh.check) {
      sh.check = t + 700; sh.busy = busyAt(sh.x, sh.y, w, h);
      if (sh.busy > 1 && Math.abs(sh.sv) < 1.5 || t > sh.next) { const s = freeSpot(w, h); if (s) { sh.tx = s.x; sh.ty = s.y; sh.hurry = sh.busy > 1; } sh.next = t + 7000 + Math.random() * 6000; }
    }
    sh.sv += (Math.max(-60, Math.min(60, dy)) - sh.sv) * Math.min(1, .05 * dt);
    const dive = Math.max(-1, Math.min(1, sh.sv / 22));
    const ty = sh.ty + dive * H * .25, ax = sh.tx - sh.x, ay = ty - sh.y, d = Math.hypot(ax, ay) || 1, sp = Math.min((sh.hurry ? 3.4 : 1.4) + Math.abs(dive) * 3.5, d * .03);
    sh.vx += (ax / d * sp - sh.vx) * .05 * dt; sh.vy += (ay / d * sp - sh.vy) * .05 * dt;
    sh.x += sh.vx * dt; sh.y += sh.vy * dt;
    if (sh.vx > .2) sh.dir = 1; else if (sh.vx < -.2) sh.dir = -1;
    sh.fl += (sh.dir - sh.fl) * Math.min(1, .06 * dt);
    const speed = Math.hypot(sh.vx, sh.vy);
    sh.ph += dt * (.045 + Math.min(.05, speed * .009)); sh.amp += (.05 + Math.min(.03, speed * .006) - sh.amp) * Math.min(1, .03 * dt);
    sh.tilt = (sh.tilt || 0) + (Math.max(-.5, Math.min(.5, sh.vy / (Math.abs(sh.vx) + 1.5) * .45 + dive * .35)) - (sh.tilt || 0)) * Math.min(1, .05 * dt);
    // тело собирается на отдельном холсте целыми столбцами: без швов и просветов
    bctx.clearRect(0, 0, body.width, body.height);
    const SL = 4, off0 = Math.round(h * .25);
    for (let x = 0; x < w; x += SL) { const u = 1 - x / w; bctx.drawImage(sh.src, x, 0, SL, h, x, off0 + Math.round(Math.sin(sh.ph - x / w * 6.2) * h * sh.amp * u * u), SL, h); }
    sh.al = (sh.al === undefined ? .7 : sh.al) + ((sh.busy > 1 ? .22 : (W < 700 ? .5 : .75)) - sh.al) * Math.min(1, .04 * dt);
    ctx.save(); ctx.translate(sh.x, sh.y); ctx.scale(Math.abs(sh.fl) < .15 ? .15 * Math.sign(sh.fl || 1) : sh.fl, 1); ctx.rotate(sh.tilt);
    ctx.globalAlpha = sh.al; ctx.drawImage(body, -w / 2, -h / 2 - off0);
    ctx.restore();
  }
  let t0 = performance.now(), lastY = scrollY, running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { t0 = performance.now(); requestAnimationFrame(frame); } });

  function frame(t) {
    if (!running) return;
    const dt = Math.min(2, (t - t0) / 16.7); t0 = t;
    const dy = scrollY - lastY; lastY = scrollY;
    ctx.clearRect(0, 0, W, H);
    const cx = W * (0.5 + 0.36 * Math.sin(t / 7300)), cy = H * (0.5 + 0.3 * Math.sin(t / 5100 + 1.3));
    drawShark(t, dt, dy);
    ctx.globalAlpha = W < 700 ? 0.24 : 0.34;
    for (const f of shoal) {
      f.vx += (cx - f.x) * 0.00012 * dt; f.vy += (cy - f.y) * 0.00012 * dt;
      for (const o of shoal) {
        if (o === f) continue;
        const dx = f.x - o.x, dy2 = f.y - o.y, d2 = dx * dx + dy2 * dy2;
        if (d2 < 2500 && d2 > 0.01) { f.vx += dx / d2 * 1.1 * dt; f.vy += dy2 / d2 * 1.1 * dt; }
      }
      const px = f.x - ptr.x, py = f.y - ptr.y, pd = Math.hypot(px, py);
      if (pd < 150) { const k = (150 - pd) / 150 * 0.8; f.vx += px / (pd || 1) * k * dt; f.vy += py / (pd || 1) * k * dt; }
      const qx = f.x - sh.x, qy = f.y - sh.y, qd = Math.hypot(qx, qy);
      if (qd < 200) { const k = (200 - qd) / 200 * 0.9; f.vx += qx / (qd || 1) * k * dt; f.vy += qy / (qd || 1) * k * dt; }
      const sp = Math.hypot(f.vx, f.vy), max = 1.7, min = 0.5;
      if (sp > max) { f.vx *= max / sp; f.vy *= max / sp; }
      if (sp < min) { f.vx *= min / (sp || 1); f.vy *= min / (sp || 1); }
      f.x += f.vx * dt; f.y += f.vy * dt - dy * 0.2;
      if (f.x < -60) f.x = W + 50; if (f.x > W + 60) f.x = -50;
      if (f.y < -60) f.y = H + 50; if (f.y > H + 60) f.y = -50;
      const a = Math.atan2(f.vy, f.vx), left = Math.cos(a) < 0;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(left ? a + Math.PI : a); if (left) ctx.scale(-1, 1);
      DRAW[f.kind](ctx, f.L, Math.sin(t / 110 + f.ph) * 0.35, f.v);
      ctx.restore();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(210,240,236,.22)';
    for (const m of plank) { m.y -= m.v * dt + dy * m.z; m.x += Math.sin(t / 2400 + m.w) * .15; if (m.y < -10) m.y = H + 10; if (m.y > H + 10) m.y = -10; ctx.fillRect(m.x, m.y, m.r, m.r); }
    ctx.lineWidth = 1;
    for (let i = 0; i < bub.length; i++) {
      const b = bub[i];
      b.y -= b.v * dt + dy * 0.5; b.x += Math.sin(t / 700 + b.w) * 0.3;
      if (b.y < -20 || b.y > H + 60) bub[i] = newBubble(false);
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.strokeStyle = 'rgba(220,245,250,.22)'; ctx.stroke();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
