/* Home page banner: an animated loss landscape spanning the page width.
   Four illustrative optimizers (SGD, momentum, Adam, Muon) descend the same non-convex surface
   from a shared starting point, then the run fades and restarts from a new one.
   Clicking (or tapping) the map starts a run from that point.
   Respects prefers-reduced-motion (draws the finished paths without animating). */
(function () {
  const canvas = document.getElementById("landscape");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const toggle = document.getElementById("motion-toggle");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  // On narrow screens the landscape is only a pale, still background behind the title (see styles.css)
  const still = matchMedia("(max-width: 979px)");

  /* ---------- the loss surface ----------
     The view always spans y in [-2.2, 2.2] and ends at x = 6 on the right;
     how far it reaches to the left depends on the banner's width. */
  const X1 = 6, Y0 = -2.2, Y1 = 2.2;
  let X0 = -3;
  const G = (dx, dy, s) => Math.exp(-(dx * dx + dy * dy) / s);
  const f = (x, y) =>
    0.045 * (x - 2) ** 2 + 0.14 * y * y                                  // wide bowl
    - 1.3 * G(x - 3.4, y + 0.6, 0.6)                                     // global minimum
    - 0.8 * G(x - 0.9, y - 0.9, 0.5) - 0.65 * G(x - 5.0, y - 1.0, 0.4)  // local minima
    - 0.5 * G(x + 2.2, y + 0.7, 0.7)                                     // a faint one under the text
    + 0.4 * G(x - 2.0, y - 0.15, 0.35) + 0.3 * G(x - 4.3, y + 0.2, 0.3) // ridges
    + 0.06 * Math.sin(1.8 * x) * Math.cos(2.0 * y);                     // small ripples
  const grad = (x, y) => {
    const h = 1e-4;
    return [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)];
  };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const clampX = x => Math.max(X0, Math.min(X1, x)), clampY = y => Math.max(Y0, Math.min(Y1, y));

  /* ---------- optimizers ----------
     All four see the same kind of stochastic gradient: the true gradient plus Gaussian noise. */
  const NOISE = 0.32;
  const sgrad = (x, y) => { const [gx, gy] = grad(x, y); return [gx + NOISE * gauss(), gy + NOISE * gauss()]; };
  const OPTS = [
    { name: "SGD", color: "--o-sgd", init: () => ({}),
      step(s, x, y) { const [gx, gy] = sgrad(x, y); return [x - 0.08 * gx, y - 0.08 * gy]; } },
    { name: "SGD + momentum", color: "--o-mom", init: () => ({ vx: 0, vy: 0 }),
      step(s, x, y) { const [gx, gy] = sgrad(x, y); s.vx = 0.9 * s.vx + gx; s.vy = 0.9 * s.vy + gy; return [x - 0.02 * s.vx, y - 0.02 * s.vy]; } },
    { name: "Adam", color: "--o-adam", init: () => ({ mx: 0, my: 0, vx: 0, vy: 0, t: 0 }),
      step(s, x, y) {
        const [gx, gy] = sgrad(x, y), b1 = 0.9, b2 = 0.999, lr = 0.06;
        s.t++; s.mx = b1 * s.mx + (1 - b1) * gx; s.my = b1 * s.my + (1 - b1) * gy;
        s.vx = b2 * s.vx + (1 - b2) * gx * gx; s.vy = b2 * s.vy + (1 - b2) * gy * gy;
        const c1 = 1 - b1 ** s.t, c2 = 1 - b2 ** s.t;
        return [x - lr * (s.mx / c1) / (Math.sqrt(s.vx / c2) + 1e-8), y - lr * (s.my / c1) / (Math.sqrt(s.vy / c2) + 1e-8)];
      } },
    // Illustrative 1×2 matrix Muon: exact polar factor of Nesterov momentum.
    // The real optimizer orthogonalizes weight matrices, usually with Newton–Schulz.
    // https://github.com/KellerJordan/Muon/blob/f98f1cacc0263b04290753e32be8d498c1efc806/muon.py
    { name: "Muon (1×2)", color: "--o-muon", init: () => ({ mx: 0, my: 0 }),
      step(s, x, y) {
        const [gx, gy] = sgrad(x, y), beta = 0.95;
        s.mx = beta * s.mx + (1 - beta) * gx; s.my = beta * s.my + (1 - beta) * gy;
        const ux = (1 - beta) * gx + beta * s.mx, uy = (1 - beta) * gy + beta * s.my;
        const norm = Math.hypot(ux, uy);
        return norm > 1e-12 ? [x - 0.07 * ux / norm, y - 0.07 * uy / norm] : [x, y];
      } }
  ];
  const STEPS = 170, STEPS_PER_SEC = 40, HOLD = 1.6, FADE = 0.7;

  /* ---------- state ---------- */
  let W = 0, H = 0, dpr = 1, field = null, colors = {}, runs = [], start = null;
  let phase = "run", phaseT = 0, acc = 0, raf = 0, last = 0, visible = true, paused = false;
  const toPx = (x, y) => [(x - X0) / (X1 - X0) * W, (1 - (y - Y0) / (Y1 - Y0)) * H];
  const toWorld = (px, py) => [X0 + px / W * (X1 - X0), Y0 + (1 - py / H) * (Y1 - Y0)];

  // Fixed landmark for this fixed surface, avoiding a 132k-point search on every load.
  const gmin = [3.34, -0.56];

  // Start points: in banner mode, only in the right part of the banner, past the fade
  // behind the title (the fade in styles.css ends at 62% of the width)
  const START_FROM = 0.66;
  function randomStart() {
    const lo = X0 + START_FROM * (X1 - X0);
    for (let k = 0; k < 200; k++) {
      const x = lo + Math.random() * (X1 - 0.3 - lo), y = Y0 + 0.25 + Math.random() * (Y1 - Y0 - 0.5);
      if (f(x, y) > 0.1) return [x, y];
    }
    return [3.2, 1.9];
  }
  function newRun(p) {
    start = p || randomStart();
    runs = OPTS.map(o => ({ o, s: o.init(), pts: [start.slice()] }));
    phase = "run"; phaseT = 0; acc = 0;
  }
  function advance() {
    // A shared cosine learning-rate schedule lets all four paths settle.
    const rate = 0.5 + 0.5 * Math.cos(Math.PI * (runs[0].pts.length - 1) / STEPS);
    runs.forEach(r => {
      const [x, y] = r.pts[r.pts.length - 1], [nx, ny] = r.o.step(r.s, x, y);
      r.pts.push([clampX(x + rate * (nx - x)), clampY(y + rate * (ny - y))]);
    });
  }

  /* ---------- colors from the site theme ---------- */
  const hex = v => { v = v.trim().replace("#", ""); if (v.length === 3) v = [...v].map(c => c + c).join(""); const n = parseInt(v, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  function readColors() {
    const cs = getComputedStyle(document.documentElement), get = n => cs.getPropertyValue(n).trim();
    colors = { surface: hex(get("--surface")), sea: hex(get("--sea")), line: get("--sea"), ink: get("--ink"), muted: get("--muted") };
    OPTS.forEach(o => { colors[o.color] = get(o.color); });
  }

  /* ---------- background: shaded field + contour lines (cached) ---------- */
  function buildField() {
    const cell = 5, cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
    const vals = new Float64Array(cols * rows);
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const [x, y] = toWorld(i * cell, j * cell), v = f(x, y);
      vals[j * cols + i] = v; if (v < lo) lo = v; if (v > hi) hi = v;
    }
    hi = Math.min(hi, lo + 2.6);                                  // far-away walls don't flatten the detail
    const norm = v => Math.pow(Math.min(1, (v - lo) / (hi - lo)), 0.55);   // more detail near the minima
    // shaded field: surface color tinted with the accent toward low loss
    const img = new ImageData(cols, rows), [sr, sg, sb] = colors.surface, [ar, ag, ab] = colors.sea;
    for (let k = 0; k < cols * rows; k++) {
      const t = norm(vals[k]);
      vals[k] = t;
      const band = Math.floor(t * 10) / 10, a = 0.42 * (1 - (0.7 * t + 0.3 * band));
      img.data[4 * k] = sr + (ar - sr) * a; img.data[4 * k + 1] = sg + (ag - sg) * a; img.data[4 * k + 2] = sb + (ab - sb) * a; img.data[4 * k + 3] = 255;
    }
    const small = document.createElement("canvas"); small.width = cols; small.height = rows;
    small.getContext("2d").putImageData(img, 0, 0);
    field = document.createElement("canvas"); field.width = W * dpr; field.height = H * dpr;
    const g = field.getContext("2d");
    g.scale(dpr, dpr); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.drawImage(small, 0, 0, (cols - 1) * cell + cell, (rows - 1) * cell + cell);
    // contour lines (marching squares on the same grid)
    g.strokeStyle = colors.line; g.lineWidth = 1;
    const LEVELS = 16, P = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let L = 1; L < LEVELS; L++) {
      const lv = L / LEVELS; g.globalAlpha = 0.12 + 0.28 * (1 - lv); g.beginPath();
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const k = j * cols + i;
        const a0 = vals[k], a1 = vals[k + 1], a2 = vals[k + cols + 1], a3 = vals[k + cols];
        // Most cells do not intersect this contour. Skip them before allocating points.
        if (lv <= Math.min(a0, a1, a2, a3) || lv > Math.max(a0, a1, a2, a3)) continue;
        const c = [a0, a1, a2, a3], hits = [];
        for (let e = 0; e < 4; e++) {
          const a = c[e], b = c[(e + 1) % 4];
          if ((a < lv) !== (b < lv)) { const t = (lv - a) / (b - a), pa = P[e], pb = P[(e + 1) % 4]; hits.push([(i + pa[0] + (pb[0] - pa[0]) * t) * cell, (j + pa[1] + (pb[1] - pa[1]) * t) * cell]); }
        }
        for (let h = 0; h + 1 < hits.length; h += 2) { g.moveTo(hits[h][0], hits[h][1]); g.lineTo(hits[h + 1][0], hits[h + 1][1]); }
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  /* ---------- drawing ---------- */
  function draw(alpha) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (field) ctx.drawImage(field, 0, 0, W, H);
    if (still.matches) return;   // background only: contours, no optimizers
    // global minimum marker
    const [mx, my] = toPx(gmin[0], gmin[1]);
    ctx.strokeStyle = colors.muted; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(mx - 6, my); ctx.lineTo(mx + 6, my); ctx.moveTo(mx, my - 6); ctx.lineTo(mx, my + 6); ctx.stroke();
    ctx.globalAlpha = alpha;
    // start point
    const [sx, sy] = toPx(start[0], start[1]);
    ctx.lineWidth = 2; ctx.strokeStyle = colors.ink; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 2 * Math.PI); ctx.stroke();
    // paths
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    runs.forEach(r => {
      const col = colors[r.o.color];
      ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath();
      r.pts.forEach((p, k) => { const [px, py] = toPx(p[0], p[1]); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.stroke();
      const [hx, hy] = toPx(...r.pts[r.pts.length - 1]);
      ctx.fillStyle = col; ctx.globalAlpha = alpha * 0.15;
      ctx.beginPath(); ctx.arc(hx, hy, 12, 0, 2 * Math.PI); ctx.fill();
      ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(hx, hy, 5, 0, 2 * Math.PI); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = `rgb(${colors.surface.join(",")})`; ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- animation loop ---------- */
  function finishInstantly() { while (runs[0].pts.length <= STEPS) advance(); phase = "done"; draw(1); }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 0); last = now;
    if (phase === "run") {
      acc += dt * STEPS_PER_SEC;
      while (acc >= 1 && runs[0].pts.length <= STEPS) { advance(); acc -= 1; }
      if (runs[0].pts.length > STEPS) { phase = "hold"; phaseT = 0; }
      draw(1);
    } else if (phase === "hold") {
      phaseT += dt; if (phaseT > HOLD) { phase = "fade"; phaseT = 0; }
    } else if (phase === "fade") {
      phaseT += dt; draw(Math.max(0, 1 - phaseT / FADE)); if (phaseT > FADE) newRun();
    }
    schedule();
  }
  function schedule() {
    if (!raf && visible && !document.hidden && !paused && !reduceMotion.matches && !still.matches && phase !== "done") raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; }
  function controls() {
    if (!toggle) return;
    toggle.hidden = still.matches || reduceMotion.matches;
    toggle.textContent = paused ? "Play animation" : "Pause animation";
    toggle.setAttribute("aria-pressed", String(paused));
  }
  if (toggle) toggle.addEventListener("click", () => { paused = !paused; controls(); if (paused) stop(); else schedule(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else schedule(); });

  /* ---------- setup, resize, theme ---------- */
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    if (field && W === r.width && H === r.height && dpr === scale) return;
    dpr = scale; W = r.width; H = r.height;
    X0 = X1 - (Y1 - Y0) * W / H;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    readColors(); buildField();
    if (reduceMotion.matches && !still.matches) finishInstantly(); else draw(1);
  }
  canvas.addEventListener("click", e => {
    if (still.matches) return;
    const r = canvas.getBoundingClientRect();
    newRun(toWorld(e.clientX - r.left, e.clientY - r.top).map((v, k) => k ? clampY(v) : clampX(v)));
    if (reduceMotion.matches) finishInstantly(); else if (paused) draw(1); else schedule();
  });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) schedule(); else stop(); }).observe(canvas);
  const retheme = () => { if (!W) return; readColors(); buildField(); draw(1); };
  new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", retheme);
  still.addEventListener("change", () => { controls(); if (still.matches) { stop(); draw(1); } else { newRun(); resize(); schedule(); } });
  reduceMotion.addEventListener("change", () => { controls(); if (reduceMotion.matches) { stop(); finishInstantly(); } else { newRun(); schedule(); } });

  // Start on the ridge, then explore random starts on subsequent runs.
  newRun([3.7, 1.9]);
  resize();
  controls();
  schedule();
})();
