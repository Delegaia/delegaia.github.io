// ===== «Del caos al orden» =====
// La sección mide ~2,5 pantallas; su interior se queda fijo (sticky) y el avance del scroll (p de 0 a 1)
// lleva cada tarea de su sitio «desordenado» a su hueco en la columna que le toca.
(() => {
  const sec = document.getElementById('caos'); if (!sec) return;
  const stage = sec.querySelector('.caos-stage');
  const cards = [...stage.querySelectorAll('.ci')];
  const noise = [...stage.querySelectorAll('.cn')];
  const heads = [...stage.querySelectorAll('.lane-h')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) sec.classList.add('still');

  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  // Aleatorio con semilla: el desorden es siempre el mismo (no salta al girar el móvil)
  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

  let W = 0, H = 0, mobile = false, cw = 300, ch = 58, layout = [];

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; mobile = W < 700;
    const gx = mobile ? 0 : 22, gy = mobile ? 6 : 10, headH = mobile ? 24 : 30, laneGap = mobile ? 12 : 0;
    ch = mobile ? 44 : 58;
    cw = mobile ? Math.min(W - 24, 420) : Math.min(320, (W - 2 * gx - 24) / 3);
    stage.style.setProperty('--cw', cw + 'px'); stage.style.setProperty('--ch', ch + 'px');

    // Orden: 3 columnas en ordenador; en móvil, una columna con las 3 secciones seguidas
    const shown = cards.filter(c => !(mobile && c.dataset.m === '0'));
    const perLane = [0, 1, 2].map(l => shown.filter(c => +c.dataset.l === l));
    let blockH, x0, y0;
    if (!mobile) {
      blockH = headH + Math.max(...perLane.map(a => a.length)) * (ch + gy) - gy;
      x0 = (W - (3 * cw + 2 * gx)) / 2; y0 = Math.max(0, (H - blockH) / 2);
    } else {
      blockH = perLane.reduce((s, a) => s + headH + a.length * (ch + gy), 0) + 2 * laneGap - gy;
      x0 = (W - cw) / 2; y0 = Math.max(0, (H - blockH) / 2);
    }
    const order = new Map(); let yRun = y0;
    perLane.forEach((arr, l) => {
      const hx = mobile ? x0 : x0 + l * (cw + gx), hy = mobile ? yRun : y0;
      heads[l].style.transform = ''; heads[l].style.left = hx + 'px'; heads[l].style.top = (hy + 2) + 'px';
      arr.forEach((c, r) => order.set(c, { x: hx, y: hy + headH + r * (ch + gy) }));
      if (mobile) yRun += headH + arr.length * (ch + gy) + laneGap;
    });

    // Desorden: rejilla irregular que ocupa todo el escenario, con giros y solapes
    const n = cards.length, cols = mobile ? 3 : 4, rows = Math.ceil(n / cols);
    const cellW = W / cols, cellH = H / rows, sc = mobile ? .72 : 1;
    layout = cards.map((c, i) => {
      const cell = (i * 5) % n, cx = cell % cols, cy = Math.floor(cell / cols);
      const ox = (cx + .5) * cellW + (rnd(i, 1) - .5) * cellW * .7 - cw * sc / 2;
      const oy = (cy + .5) * cellH + (rnd(i, 2) - .5) * cellH * .6 - ch / 2;
      const o = order.get(c);
      return { c, chaos: { x: ox, y: oy, r: (rnd(i, 3) - .5) * 30, s: sc * (.9 + rnd(i, 4) * .15) },
        order: o || { x: ox, y: oy }, hide: !o, ph: rnd(i, 5) * 6.28, sp: .6 + rnd(i, 6) * .8,
        d: (+c.dataset.l * 4 + (+c.dataset.r || 0)) * .025 };
    });
    noise.forEach((el, i) => {
      el._x = (.08 + rnd(i + 40, 1) * .84) * W; el._y = (.14 + rnd(i + 40, 2) * .8) * H;
      el._r = (rnd(i + 40, 3) - .5) * 24; el._ph = rnd(i + 40, 4) * 6.28;
    });
  }

  let p = still ? 1 : 0, tp = p, t = 0, last = 0, visible = true, raf = 0;
  function progress() {
    if (still) return 1;
    const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight;
    return clamp(-r.top / Math.max(1, total));
  }

  function draw() {
    const P = clamp((p - .08) / .7);               // 0-8 %: caos quieto · 8-78 %: se ordena · resto: ordenado
    sec.style.setProperty('--p', P.toFixed(3));
    sec.classList.toggle('done', P > .78);
    for (const L of layout) {
      const e = ease(clamp((P - L.d) / .55)), k = 1 - e;
      const dx = still ? 0 : Math.sin(t * .0007 * L.sp + L.ph) * 16 * k;
      const dy = still ? 0 : Math.cos(t * .0006 * L.sp + L.ph) * 11 * k;
      const dr = still ? 0 : Math.sin(t * .0005 * L.sp + L.ph) * 3 * k;
      const x = lerp(L.chaos.x, L.order.x, e) + dx, y = lerp(L.chaos.y, L.order.y, e) + dy;
      const r = lerp(L.chaos.r, 0, e) + dr, s = lerp(L.chaos.s, 1, e);
      L.c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      L.c.style.setProperty('--o', clamp((e - .55) / .45).toFixed(3));
      L.c.style.opacity = L.hide ? (1 - e).toFixed(3) : '';
      L.c.style.zIndex = L.hide ? 0 : Math.round(e * 10) + 1;
    }
    const ne = ease(clamp(P / .45));
    noise.forEach(el => {
      const f = 1 + ne * .6, dx = (el._x - W / 2) * (f - 1), dy = (el._y - H / 2) * (f - 1);
      const w = still ? 0 : Math.sin(t * .001 + el._ph) * 6;
      el.style.transform = `translate3d(${(el._x + dx + w).toFixed(1)}px,${(el._y + dy - w).toFixed(1)}px,0) rotate(${el._r}deg) scale(${(1 - ne * .4).toFixed(3)})`;
      el.style.opacity = (1 - ne).toFixed(3);
    });
  }

  // Suavizado: el dibujo persigue al scroll con inercia, así no va a saltos con la rueda del ratón
  function loop(now) {
    const dt = Math.min(64, now - (last || now)); last = now; t = now;
    p += (tp - p) * (1 - Math.pow(1 - .075, dt / 16.7)); if (Math.abs(tp - p) < .0004) p = tp;
    draw(); if (visible && !still) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
  }
  function onScroll() { tp = progress(); if (!raf) { p = tp; draw(); } }

  measure(); tp = p = progress(); draw();
  if (!still) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(sec);
    addEventListener('scroll', onScroll, { passive: true });
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); onScroll(); }, 120); });
  document.fonts?.ready.then(() => { measure(); draw(); });
})();
