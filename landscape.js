/* Optimizers descend the Basel terrain. Heights from swissALTIRegio, June 2026.
   See terrain.txt for credits and tools/terrain.py for the sampling grid. */
(async () => {
  const area = {
    starts: [[100.875,61.75],[102,33.75],[90.75,60.25]],
    // Official address EGAID 101008163, LV95 (2611176.6, 1267728.5).
    omls: [74.7064, 37.086],
    // Simplified swissBOUNDARIES3D municipality 2701, © swisstopo.
    basel: [
      [65.31,44.14],[66.17,40.58],[66.92,40.86],[67.92,38.49],[64.93,35.24],[65.72,34.94],
      [66.33,33.0],[65.6,31.63],[68.48,29.32],[73.95,30.26],[74.27,26.45],[75.26,23.86],
      [80.01,26.06],[80.04,29.2],[82.54,29.07],[84.33,29.64],[85.95,28.5],[86.7,29.42],
      [84.83,31.18],[85.19,32.38],[85.66,33.18],[86.09,32.72],[87.08,34.28],[88.01,33.6],
      [88.86,34.66],[88.4,36.46],[86.82,36.46],[83.89,37.74],[83.94,39.67],[85.48,41.61],
      [85.32,46.14],[84.07,45.68],[82.69,46.43],[77.05,55.26],[75.68,55.04],[75.45,51.43],
      [74.36,50.83],[74.3,49.92],[73.42,49.63],[74.77,45.21],[73.02,44.36],[67.99,43.54]
    ],
    // Generalised Rhine centreline through the valley, in grid coordinates.
    river: [
      [67.6,0.0],[69.88,8.0],[71.6,11.2],[72.28,19.2],[73.08,24.0],[74.6,25.6],
      [74.0,28.8],[74.0,33.6],[74.4,35.2],[75.2,36.8],[76.4,38.12],[78.0,38.92],
      [79.6,38.92],[81.2,38.6],[84.4,37.6],[89.2,37.6],[90.8,38.32],[92.4,40.72],
      [94.0,43.2],[95.6,43.8],[97.2,45.2],[98.8,47.8],[102.0,49.12],[105.2,49.4],
      [106.8,49.32],[108.4,48.8],[110.0,47.8],[111.6,47.6],[113.2,45.92],[116.4,45.2],
      [121.2,44.8],[126.0,42.8],[127.6,41.32],[129.2,41.52],[132.4,39.8],[134.0,40.32],
      [137.2,38.32],[140.4,34.32],[144.0,32.6]
    ]
  };
  // Map coordinates are 250 m east/south of LV95 (2592500, 1277000).
  // Convert to source cells (10 m), then to the retained samples in tools/terrain.py.
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const index = (cell, start, lo, hi) => (cell - start + 2 * clamp(cell - lo, 0, hi - lo)) / 3;
  const cols = 1202, rows = 1183;
  const west = 37.1, east = 129.22, north = 12.18, south = 88.42;

  function elevation(x, y) {
    const col = clamp(index(25 * x - 250.5, 677, 1340, 1990), 0, cols - 1);
    const row = clamp(index(25 * y - 300.5, 4, 280, 1100), 0, rows - 1);
    const i = Math.min(cols - 2, Math.floor(col)), j = Math.min(rows - 2, Math.floor(row));
    const k = j * cols + i, u = col - i, v = row - j;
    return ((1 - v) * ((1 - u) * heights[k] + u * heights[k + 1])
          + v * ((1 - u) * heights[k + cols] + u * heights[k + cols + 1])) / 100;
  }

  const STEPS = 180;
  let seed, radius;
  // Fixed seed for repeatable runs. Central differences of the full elevation grid,
  // with light Gaussian noise and gradient clipping on steep slopes.
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function sgrad(x, y) {
    // A weighted slope across neighbouring heights avoids one-cell spikes.
    const nw = elevation(x - radius, y - radius), ne = elevation(x + radius, y - radius);
    const sw = elevation(x - radius, y + radius), se = elevation(x + radius, y + radius);
    const gx = (ne + se - nw - sw + 2 * (elevation(x + radius, y) - elevation(x - radius, y))) / 4;
    const gy = (se + sw - ne - nw + 2 * (elevation(x, y + radius) - elevation(x, y - radius))) / 4;
    const scale = Math.max(19 * radius, Math.hypot(gx, gy) / 2);
    const r = 0.10 * Math.sqrt(-2 * Math.log(1 - random())), t = 2 * Math.PI * random();
    return [gx / scale + r * Math.cos(t), gy / scale + r * Math.sin(t)];
  }
  const OPTS = [
    { name: "SGD", color: "--o-sgd", init: () => ({}),
      step(s, x, y) { const [gx, gy] = sgrad(x, y); return [x - 0.14 * gx, y - 0.14 * gy]; } },
    { name: "SGD + momentum", color: "--o-mom", init: () => ({ vx: 0, vy: 0 }),
      step(s, x, y) { const [gx, gy] = sgrad(x, y); s.vx = 0.9 * s.vx + gx; s.vy = 0.9 * s.vy + gy; return [x - 0.13 * s.vx, y - 0.13 * s.vy]; } },
    { name: "Adam", color: "--o-adam", init: () => ({ mx: 0, my: 0, vx: 0, vy: 0, t: 0 }),
      step(s, x, y) {
        const [gx, gy] = sgrad(x, y), b1 = 0.9, b2 = 0.999, lr = .53;
        s.t++; s.mx = b1 * s.mx + (1 - b1) * gx; s.my = b1 * s.my + (1 - b1) * gy;
        s.vx = b2 * s.vx + (1 - b2) * gx * gx; s.vy = b2 * s.vy + (1 - b2) * gy * gy;
        const c1 = 1 - b1 ** s.t, c2 = 1 - b2 ** s.t;
        return [x - lr * (s.mx / c1) / (Math.sqrt(s.vx / c2) + 1e-8), y - lr * (s.my / c1) / (Math.sqrt(s.vy / c2) + 1e-8)];
      } }
  ];
  function descend(start) {
    seed = 735;
    const paths = OPTS.map(o => ({o, state:o.init(), pts:[start]}));
    for (let k = 0; k < STEPS; k++) {
      const rate = 0.5 + 0.5 * Math.cos(Math.PI * k / STEPS);
      // Match the slope estimate to the shrinking steps, down to 10 m.
      radius = .04 + .56 * rate;
      for (const {o, state, pts} of paths) {
        const [x, y] = pts[k], [a, b] = o.step(state, x, y);
        pts.push([clamp(x + rate * (a - x), west, east), clamp(y + rate * (b - y), north, south)]);
      }
    }
    return paths;
  }
  const canvas = document.getElementById("landscape");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;
  const toggle = document.getElementById("motion-toggle");
  // Two grayscale planes in one lossless PNG, high then low byte.
  const image = document.getElementById("basel-heights");
  const heights = new Uint32Array(cols * rows);
  try {
    await image.decode();
    if (image.naturalWidth !== 2 * cols || image.naturalHeight !== rows) throw Error("Unexpected grid dimensions");
    const tile = document.createElement("canvas");
    tile.width = 2 * cols; tile.height = rows;
    const g = tile.getContext("2d");
    g.drawImage(image, 0, 0);
    const bytes = g.getImageData(0, 0, tile.width, tile.height).data;
    for (let j = 0, k = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++, k++) {
        const pos = 4 * (2 * j * cols + i);
        heights[k] = 23000 + 256 * bytes[pos] + bytes[pos + 4 * cols];
      }
    }
  } catch (error) {
    canvas.hidden = true;
    canvas.closest(".hero-banner").querySelector(".hero-legend").hidden = true;
    console.warn("Basel terrain unavailable", error);
    return;
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let w, h, dpr, scale, cx, cy, field, ink, sea, paper, dark;
  let paths, run = 0, frame = 0, last = 0, elapsed = 0, visible = true, paused = reduce.matches;
  const project = (x, y) => [cx + scale * (x - 86), cy + scale * (y - 48)];
  const unproject = (x, y) => [(x - cx) / scale + 86, (y - cy) / scale + 48];
  function dot(g, x, y, r, fill, stroke, width) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = fill; g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }
  function terrain(g) {
    // Smooth only the backdrop. The optimizers still sample the original heights.
    const cell = 3, cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1;
    const z = new Float32Array(cols * rows), tmp = new Float32Array(z.length);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      z[j * cols + i] = elevation(...unproject(i * cell, j * cell));
    }
    // Gaussian smoothing at map scale (one unit is 250 m).
    const sigma = scale / cell, reach = Math.ceil(3 * sigma);
    const kernel = Array.from({length: 2 * reach + 1}, (_, i) => Math.exp(-0.5 * ((i - reach) / sigma) ** 2));
    const sum = kernel.reduce((a, b) => a + b);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      let value = 0;
      for (let d = -reach; d <= reach; d++) value += kernel[d + reach] * z[j * cols + clamp(i + d, 0, cols - 1)];
      tmp[j * cols + i] = value / sum;
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      let value = 0;
      for (let d = -reach; d <= reach; d++) value += kernel[d + reach] * tmp[clamp(j + d, 0, rows - 1) * cols + i];
      z[j * cols + i] = value / sum;
    }
    const tile = document.createElement("canvas");
    tile.width = cols; tile.height = rows;
    const dest = tile.getContext("2d"), pixels = dest.createImageData(cols, rows);
    const low = dark ? [14,71,77] : [179,226,220], high = dark ? [7,24,33] : [247,251,242];
    const interval = 25;
    for (let k = 0; k < z.length; k++) {
      const shade = Math.sqrt(clamp((z[k] - 230) / 555, 0, 1));
      for (let c = 0; c < 3; c++) pixels.data[k * 4 + c] = low[c] + (high[c] - low[c]) * shade;
      pixels.data[k * 4 + 3] = 255;
    }
    dest.putImageData(pixels, 0, 0);
    g.drawImage(tile, -cell / 2, -cell / 2, cols * cell, rows * cell);
    g.strokeStyle = dark ? sea : "#128572";
    const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const contours = new Map();
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const k = j * cols + i, v = [z[k], z[k+1], z[k+cols+1], z[k+cols]];
      const upper = Math.max(...v);
      for (let lv = (Math.floor(Math.min(...v) / interval) + 1) * interval; lv <= upper; lv += interval) {
        if (!contours.has(lv)) contours.set(lv, new Path2D());
        const path = contours.get(lv);
        let pen = false;
        for (let a = 0; a < 4; a++) {
          const b = (a + 1) % 4;
          if ((v[a] < lv) === (v[b] < lv)) continue;
          const t = (lv - v[a]) / (v[b] - v[a]);
          const px = cell * (i + corners[a][0] * (1 - t) + corners[b][0] * t);
          const py = cell * (j + corners[a][1] * (1 - t) + corners[b][1] * t);
          if (pen) path.lineTo(px, py); else path.moveTo(px, py);
          pen = !pen;
        }
      }
    }
    for (const [level, path] of contours) {
      const major = level % 100 === 0;
      g.globalAlpha = major ? .44 : .24;
      g.lineWidth = major ? 1.15 : .85;
      g.stroke(path);
    }
    g.globalAlpha = 1;
  }
  function city(g) {
    g.save();
    g.beginPath();
    for (const p of area.basel) g.lineTo(...project(...p));
    g.closePath();
    g.fillStyle = dark ? "rgba(87,209,193,.14)" : "rgba(23,126,120,.13)";
    g.fill();
    g.strokeStyle = dark ? "rgba(140,236,224,.55)" : "rgba(16,98,100,.43)";
    g.lineWidth = 1; g.setLineDash([3,3]); g.stroke();
    g.restore();
  }
  function rhine(g) {
    const river = area.river.map(p => project(...p));
    g.beginPath(); g.moveTo(...river[0]);
    for (let i = 1; i < river.length - 1; i++) {
      const [x,y] = river[i], [a,b] = river[i+1];
      g.quadraticCurveTo(x, y, (x+a)/2, (y+b)/2);
    }
    g.lineTo(...river.at(-1));
    g.strokeStyle = dark ? "#0e3946" : "#efffff"; g.lineWidth = scale * 0.63 + 2; g.stroke();
    g.strokeStyle = dark ? "#4197b6" : "#69b3cb"; g.lineWidth = scale * 0.63; g.stroke();
    g.save();
    g.translate(...project(115, 49)); g.rotate(-.25);
    g.fillStyle = dark ? "#81c9e5" : "#367890";
    g.font = "italic 12px system-ui"; g.textAlign = "center"; g.fillText("Rhein",0,0);
    g.restore();
  }
  function labels(g) {
    g.save(); g.lineJoin = "round";
    g.textBaseline = "middle";
    const small = w < 540;
    const [x,y] = project(...area.omls);
    // Label the whole municipality, keeping the only point marker for the group.
    g.fillStyle = ink;
    g.globalAlpha = .7;
    g.textAlign = "center";
    g.font = "600 " + (small ? 11 : 14) + "px system-ui";
    g.fillText("B A S E L", ...project(72.6, 41.8));
    g.globalAlpha = 1;
    const dx = small ? 16 : w < 840 ? 19 : 27, dy = small ? 18 : 25;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x-dx, y-dy); g.lineTo(x-dx-6, y-dy);
    g.strokeStyle = ink; g.lineWidth = 1.15; g.stroke();
    g.textAlign = "right";
    const right = x - dx - 11;
    for (const [text, font, offset] of [
      ["OMLS", small ? "700 14px" : "700 18px", -8],
      ["Spiegelgasse 1", small ? "500 10.5px" : "500 12.5px", 9]
    ]) {
      g.font = font + " system-ui";
      g.strokeStyle = paper; g.lineWidth = 3.5;
      g.globalAlpha = .67; g.strokeText(text, right, y - dy + offset);
      g.globalAlpha = 1; g.fillText(text, right, y - dy + offset);
    }
    const red = dark ? "#ff8179" : "#d72e3f";
    dot(g,x,y,7.4,paper,red,1.7);
    dot(g,x,y,4.3,red);
    // Scale in the flat, north-up map.
    const km = 2, len = km * scale / area.step;
    g.globalAlpha = .76;
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 1.2;
    const x0 = Math.min(w - 24, cx + 38 * scale) - len;
    g.beginPath(); g.moveTo(x0, 32); g.lineTo(x0, 36);
    g.lineTo(x0 + len, 36); g.lineTo(x0 + len, 32); g.stroke();
    g.textAlign = "center"; g.font = "11px ui-monospace, monospace";
    g.fillText(km + " km", x0 + len/2, 23);
    g.restore();
  }
  function buildField() {
    const css = getComputedStyle(document.documentElement);
    const get = key => css.getPropertyValue(key).trim();
    ink = get("--ink"); paper = get("--surface"); sea = get("--sea"); dark = css.colorScheme === "dark";
    for (const o of OPTS) o.paint = get(o.color);
    field = document.createElement("canvas"); field.width = canvas.width; field.height = canvas.height;
    const g = field.getContext("2d");
    g.scale(dpr, dpr);
    terrain(g);
    city(g);
    rhine(g);
    labels(g);
    // Fade the survey boundary on unusually wide or tall banners.
    const [x0,y0] = project(west,north), [x1,y1] = project(east,south);
    g.globalCompositeOperation = "destination-in";
    for (const [lo, hi, axis] of [[x0,x1,0],[y0,y1,1]]) {
      if (lo < -40 && hi > (axis ? h : w) + 40) continue;
      const fade = axis ? g.createLinearGradient(0,lo,0,hi) : g.createLinearGradient(lo,0,hi,0);
      fade.addColorStop(0, "transparent"); fade.addColorStop(.055, "#000");
      fade.addColorStop(.945, "#000"); fade.addColorStop(1, "transparent");
      g.fillStyle = fade; g.fillRect(0,0,w,h);
    }
  }
  const DURATION = 5500, HOLD = 1400, FADE = 650;
  function draw() {
    const progress = Math.min(elapsed / DURATION, 1);
    const step = (progress * .35 + progress * progress * .65) * STEPS;
    const k = Math.min(STEPS - 1, Math.floor(step)), mix = step - k;
    const alpha = clamp((DURATION + HOLD + FADE - elapsed) / FADE, 0, 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(field, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const heads = [];
    for (const {o,pts} of paths) {
      const p = pts[k], q = pts[k+1];
      const x = p[0] + mix * (q[0] - p[0]), y = p[1] + mix * (q[1] - p[1]);
      const [a,b] = project(x,y);
      heads.push([a,b,o.paint]);
      ctx.beginPath(); ctx.moveTo(...project(...pts[0]));
      for (let j = 1; j <= k; j++) ctx.lineTo(...project(...pts[j]));
      ctx.lineTo(a,b);
      ctx.strokeStyle = paper; ctx.lineWidth = 4.4; ctx.globalAlpha = .64 * alpha; ctx.stroke();
      ctx.strokeStyle = o.paint; ctx.lineWidth = 2.5; ctx.globalAlpha = alpha; ctx.stroke();
    }
    dot(ctx, ...project(...paths[0].pts[0]), 5, paper, ink, 2);
    for (const [x,y,color] of heads) {
      ctx.globalAlpha = alpha * .16;
      dot(ctx,x,y,12,color);
      ctx.globalAlpha = alpha;
      dot(ctx,x,y,5.3,color,paper,2);
    }
    ctx.globalAlpha = 1;
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = r.width; h = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    const narrow = matchMedia("(max-width: 979px)").matches;
    cx = w * (narrow ? .5 : .68); cy = h * .49;
    scale = Math.min(w * (narrow ? 1 : .64) / 64, h / 67);
    // Keep the mapped area centred on tablets.
    if (narrow) {
      cx = Math.min(w * .5 + 4 * scale, Math.max(cx, w - 40 * scale));
      // Keep the address label inside the left edge on small phones.
      cx = Math.max(cx, 118 + (86 - area.omls[0]) * scale);
    }
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    buildField(); draw();
  }
  function newRun(start) {
    paths = descend(start);
    elapsed = paused ? DURATION : 0;
    if (field) draw();
  }
  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (last && now - last < 1000 / 32) return;
    elapsed += last ? Math.min(100, now - last) : 0;
    last = now;
    if (elapsed >= DURATION + HOLD + FADE) {
      run = (run + 1) % area.starts.length;
      newRun(area.starts[run]);
    } else if (elapsed <= DURATION + 100 || elapsed >= DURATION + HOLD) draw();
  }
  function schedule() {
    if (!paused && visible && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(frame); frame = last = 0;
    }
    toggle.textContent = paused ? "Play" : "Pause";
    toggle.setAttribute("aria-label", (paused ? "Play" : "Pause") + " animation");
  }
  toggle.addEventListener("click", () => {
    paused = !paused;
    if (!paused && elapsed >= DURATION) elapsed = 0;
    schedule();
  });
  canvas.addEventListener("click", e => {
    const r = canvas.getBoundingClientRect();
    const [x,y] = unproject(e.clientX - r.left, e.clientY - r.top);
    if (x >= west && x <= east && y >= north && y <= south) newRun([x,y]);
  });
  document.addEventListener("visibilitychange", schedule);
  reduce.addEventListener("change", () => {
    paused = reduce.matches;
    elapsed = paused ? DURATION : 0;
    draw(); schedule();
  });
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width !== w || entry.contentRect.height !== h) resize();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(canvas);
  new MutationObserver(resize).observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", resize);
  toggle.hidden = false;
  newRun(area.starts[0]);
  resize();
  schedule();
})();
