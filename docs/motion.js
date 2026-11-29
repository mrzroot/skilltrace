// Hero motion for skilltrace: lines of an agent instruction file read by a lint cursor; arcs link duplicated lines and a red X marks a contradiction. Pointer links a line to its twin, a click lints and strips the repeats.
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'site-motion';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
  hero.style.position = 'relative';
  hero.style.isolation = 'isolate';
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.5, inside: false };
  let w = 0, h = 0, raf = 0, visible = true, t = 0;
  const color = (name, fb) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  // --- subject-specific state and drawing ---
  const N = 14, G = 4, LINT = 70; // G pairs: 3 duplicated lines + 1 contradicting pair (the last group)
  let lines = [], pairs = [], lint = 0, regen = 0;
  function make() {
    lines = Array.from({ length: N }, () => ({ w: 0.3 + Math.random() * 0.6, g: -1, a: 0, gone: false, dup: false }));
    const idx = [...Array(N).keys()].sort(() => Math.random() - 0.5);
    pairs = Array.from({ length: G }, (_, g) => [idx[2 * g], idx[2 * g + 1]].sort((a, b) => a - b));
    pairs.forEach(([i, j], g) => { lines[i].g = lines[j].g = g; lines[j].w = lines[i].w; lines[j].dup = true; });
  }
  make(); lines.forEach(l => { l.a = 1; }); // first file is shown at once (also the reduced-motion frame)

  function draw() {
    const accent = color('--accent', '#f2b84b'), alt = color('--accent2', '#d9822b'), bad = color('--bad', '#f87171'), muted = color('--muted', '#b6a897');
    ctx.clearRect(0, 0, w, h);
    if (lint > 0 && --lint === 0) { lines.forEach(l => { if (l.dup) l.gone = true; }); regen = 220; }
    if (regen > 0 && --regen === 0) make();
    const lh = Math.min(h / (N + 1), 16), x0 = w * 0.62, lw = w * 0.34, y0 = (h - lh * N) / 2;
    const hover = pointer.inside ? Math.floor((pointer.y * h - y0) / lh) : -1, cur = Math.floor(t / 18) % N;
    const shown = new Set([lines[hover]?.g, lines[cur]?.g]);
    lines.forEach((l, i) => {
      l.a += ((l.gone ? 0 : 1) - l.a) * 0.08;
      const flag = l.g >= 0 && (lint || shown.has(l.g)), bad2 = l.g === G - 1;
      ctx.globalAlpha = l.a * (flag ? 0.45 : i === cur ? 0.28 : 0.15);
      ctx.fillStyle = flag ? (bad2 ? bad : alt) : i === cur ? accent : muted;
      ctx.fillRect(x0, y0 + i * lh + lh * 0.3, lw * l.w, lh * 0.4);
    });
    ctx.lineWidth = 1.5;
    pairs.forEach(([i, j], g) => {
      if (!(lint || shown.has(g)) || lines[j].a < 0.05) return;
      const yi = y0 + i * lh + lh / 2, yj = y0 + j * lh + lh / 2, bx = x0 - 8 - (j - i) * lh * 0.35, my = (yi + yj) / 2;
      ctx.strokeStyle = g === G - 1 ? bad : alt; ctx.globalAlpha = 0.4 * lines[j].a;
      ctx.beginPath(); ctx.moveTo(x0 - 4, yi); ctx.quadraticCurveTo(bx, my, x0 - 4, yj); ctx.stroke();
      if (g === G - 1) { // contradiction: X at the arc's apex
        const cx = (x0 - 4 + bx) / 2, r = 4;
        ctx.beginPath(); ctx.moveTo(cx - r, my - r); ctx.lineTo(cx + r, my + r); ctx.moveTo(cx + r, my - r); ctx.lineTo(cx - r, my + r); ctx.stroke();
      }
    });
    const budget = lines.reduce((s, l) => s + l.w * l.a, 0) / (N * 0.6); // token budget meter shrinks as repeats are stripped
    ctx.globalAlpha = 0.25; ctx.fillStyle = budget > 0.9 ? bad : accent;
    ctx.fillRect(w - 10, y0 + lh * N * (1 - Math.min(budget, 1)), 3, lh * N * Math.min(budget, 1));
    ctx.globalAlpha = 1;
  }

  function loop() {
    raf = 0;
    if (!visible || document.hidden || reduced.matches) return;
    t++; draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  hero.addEventListener('pointermove', e => {
    const b = hero.getBoundingClientRect();
    pointer.x = (e.clientX - b.left) / b.width; pointer.y = (e.clientY - b.top) / b.height; pointer.inside = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.inside = false; });
  hero.addEventListener('pointerdown', () => { if (!lint && !regen) lint = LINT; if (reduced.matches) draw(); });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => { draw(); start(); });
  resize(); start();
})();
