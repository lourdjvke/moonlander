(function () {
  window.EXPLORE_COMPONENTS = window.EXPLORE_COMPONENTS || {};

  // =========================================================================
  // 9. Sketch icons (12 procedural marker-sketch SVG buttons in 4x3 grid)
  // =========================================================================
  const sketchHtml = `<div class="ul-sk-grid" style="--cell: 56px;">
  <button type="button" aria-label="Home" data-sketch="home"></button>
  <button type="button" aria-label="Search" data-sketch="search"></button>
  <button type="button" aria-label="Notifications" data-sketch="bell"></button>
  <button type="button" aria-label="Mail" data-sketch="mail"></button>
  <button type="button" aria-label="Calendar" data-sketch="calendar"></button>
  <button type="button" aria-label="Settings" data-sketch="settings"></button>
  <button type="button" aria-label="Profile" data-sketch="user"></button>
  <button type="button" aria-label="Favorites" data-sketch="heart"></button>
  <button type="button" aria-label="Trash" data-sketch="trash"></button>
  <button type="button" aria-label="Files" data-sketch="folder"></button>
  <button type="button" aria-label="Messages" data-sketch="chat"></button>
  <button type="button" aria-label="Camera" data-sketch="camera"></button>
</div>`;

  const sketchCss = `.ul-sk-grid {
  display: grid;
  grid-template-columns: repeat(4, var(--cell, 56px));
  gap: 6px;
}
.ul-sk-grid button {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  padding: 0;
  border: 0;
  border-radius: 16px;
  background: transparent;
  color: #111113;
  cursor: pointer;
}
.ul-sk-grid button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}`;

  const sketchJs = `(() => {
  const grids = document.querySelectorAll('.ul-sk-grid:not([data-sk-init])');
  const grid = grids[grids.length - 1];
  if (!grid) return;
  grid.dataset.skInit = '1';

  const SIZE = 34;
  const PAPER = 'var(--lab-card, #f6f6f6)';
  const E = Math.max(1, 26 / SIZE);
  const rd = (v) => Math.round(10 * v) / 10;

  function spline(pts) {
    let t = \`M\${rd(pts[0][0])},\${rd(pts[0][1])}\`;
    for (let a = 0; a < pts.length - 1; a++) {
      const p0 = pts[a - 1] ?? pts[a], p1 = pts[a], p2 = pts[a + 1], p3 = pts[a + 2] ?? p2;
      t += \`C\${rd(p1[0] + (p2[0] - p0[0]) / 6)},\${rd(p1[1] + (p2[1] - p0[1]) / 6)} \${rd(p2[0] - (p3[0] - p1[0]) / 6)},\${rd(p2[1] - (p3[1] - p1[1]) / 6)} \${rd(p2[0])},\${rd(p2[1])}\`;
    }
    return t;
  }

  function rot(pts, [cx, cy], deg) {
    const rad = deg * Math.PI / 180, cs = Math.cos(rad), sn = Math.sin(rad);
    return pts.map(([x, y]) => [cx + (x - cx) * cs - (y - cy) * sn, cy + (x - cx) * sn + (y - cy) * cs]);
  }

  function rectPts(x, y, w, h, r = 3) {
    const n = [];
    const arc = (cx, cy, a0) => {
      for (let k = 0; k <= 2; k++) {
        const s = (a0 + 45 * k) * Math.PI / 180;
        n.push([cx + Math.cos(s) * r, cy + Math.sin(s) * r]);
      }
    };
    n.push([x + r + Math.min(4, w / 6), y]);
    arc(x + w - r, y + r, -90);
    arc(x + w - r, y + h - r, 0);
    arc(x + r, y + h - r, 90);
    arc(x + r, y + r, 180);
    n.push([x + r + Math.min(9, w / 3), y + .5]);
    return n;
  }

  const closeSpline = (pts) => \`\${spline([...pts, pts[0]])}Z\`;
  const polyPath = (pts) => \`M\${pts.map(([x, y]) => \`\${rd(x)},\${rd(y)}\`).join('L')}Z\`;

  function rng(seed) {
    let t = seed;
    const next = () => ((t = (16807 * t) % 0x7fffffff) - 1) / 0x7ffffffe;
    const wob = (amt) => (next() - 0.5) * 2 * amt;
    const jit = (pts, amt = 0.3) => pts.map(([x, y]) => [x + wob(amt), y + wob(amt)]);
    return {
      wob,
      jit,
      line: (...pts) => spline(jit(pts)),
      poly: (...pts) => {
        const out = [];
        pts.forEach((a, r) => {
          const prev = pts[r - 1], nxt = pts[r + 1];
          if (prev) {
            const mx = (prev[0] + a[0]) / 2, my = (prev[1] + a[1]) / 2;
            const d = Math.hypot(a[0] - prev[0], a[1] - prev[1]);
            const n = wob(Math.min(0.9, d / 40));
            out.push([mx + (a[1] - prev[1]) / d * n, my - (a[0] - prev[0]) / d * n]);
            out.push([a[0] + (prev[0] - a[0]) * 0.1, a[1] + (prev[1] - a[1]) * 0.1]);
          }
          out.push(a);
          if (nxt && prev) out.push([a[0] + (nxt[0] - a[0]) * 0.1, a[1] + (nxt[1] - a[1]) * 0.1]);
        });
        return spline(jit(out, 0.25));
      },
      ring: (cx, cy, rx, ry = rx, start = -2.6, over = 0.4) => {
        const steps = Math.max(10, Math.round((rx + ry) * 1.2)), c = 6 * next(), pts = [];
        for (let i = 0; i <= steps; i++) {
          const t0 = i / steps, u = start + (2 * Math.PI + over) * t0;
          const h = 1 + 0.03 * Math.sin(2 * u + c) + 0.04 * t0;
          pts.push([cx + Math.cos(u) * rx * h, cy + Math.sin(u) * ry * h]);
        }
        return spline(pts);
      },
      box: (x, y, w, h, r = 3, deg = 0) => spline(jit(deg ? rot(rectPts(x, y, w, h, r), [x + w / 2, y + h / 2], deg) : rectPts(x, y, w, h, r), 0.3)),
      scrawl: (x0, y, x1, amp = 1.4) => {
        const pts = [], steps = Math.max(3, Math.round((x1 - x0) / 5));
        for (let i = 0; i <= steps; i++) pts.push([x0 + (x1 - x0) * i / steps, y + (i % 2 ? -amp : 0.4 * amp) + wob(0.5 * amp)]);
        return spline(pts);
      },
      gear: (cx, cy, r0, teeth, toothH, a0 = 0) => {
        const pts = [], step = 2 * Math.PI / teeth;
        for (let i = 0; i <= teeth; i++) {
          const th = a0 + i * step;
          const pt = (ang, rad) => [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad];
          pts.push(pt(th, r0), pt(th + 0.12 * step, r0 + toothH), pt(th + 0.42 * step, r0 + toothH), pt(th + 0.54 * step, r0));
        }
        return spline(jit(pts, 0.35));
      },
      spark: (cx, cy, r0) => {
        const s = 0.16 * r0;
        return spline(jit([[cx, cy - r0], [cx + s, cy - s], [cx + r0, cy], [cx + s, cy + s], [cx, cy + r0], [cx - s, cy + s], [cx - r0, cy], [cx - s, cy - s], [cx, cy - r0], [cx + 0.6 * s, cy - 0.55 * r0]], 0.2));
      },
      heart: (cx, cy, s) => \`M\${rd(cx)},\${rd(cy + s)}C\${rd(cx - 1.5 * s)},\${rd(cy)} \${rd(cx - 0.7 * s)},\${rd(cy - 1.2 * s)} \${rd(cx)},\${rd(cy - 0.35 * s)}C\${rd(cx + 0.7 * s)},\${rd(cy - 1.2 * s)} \${rd(cx + 1.5 * s)},\${rd(cy)} \${rd(cx + 0.3)},\${rd(cy + s + 0.4)}\`,
    };
  }

  function timeline(t0 = 30) {
    let t = t0, last = t0;
    return {
      next: (dur, overlap = 0.3) => { last = t; t += dur * (1 - overlap); return { t: last, dur }; },
      with: (dur) => ({ t: last, dur }),
    };
  }

  function buildDrawing(id, accent, strokes, opts = {}) {
    const max = opts.max ?? 900, plain = !!opts.plain;
    const end = Math.max(...strokes.map(s => s.t + s.dur));
    const scale = Math.min(1, max / end);
    return { id, accent, plain, strokes: strokes.map(s => ({ ...s, t: s.t * scale, dur: s.dur * scale })), end: end * scale };
  }

  function makePlain(id, paths) {
    return buildDrawing(\`\${id}-plain\`, '#000', paths.map((d, i) => ({ d, w: 2.7, t: 30 * i, dur: 220 })), { plain: true, max: 300 });
  }

  const circleArc = (cx, cy, r) => \`M\${cx + r},\${cy}a\${r},\${r} 0 1 1 \${-2 * r},0a\${r},\${r} 0 1 1 \${2 * r},0\`;
  const dotFill = (cx, cy, r) => closeSpline(Array.from({ length: 12 }, (_, i) => [cx + Math.cos(i / 12 * Math.PI * 2) * r, cy + Math.sin(i / 12 * Math.PI * 2) * r]));

  const ICONS = {
    home() {
      const { line, poly, ring, box, spark } = rng(7), n = timeline(0);
      return {
        plain: makePlain('home', ['M9,21.5L24,9L39,21.5V39a1,1 0 0 1-1,1H10a1,1 0 0 1-1-1Z', 'M20,40V29h8v11']),
        sketch: buildDrawing('home', '#f0a92e', [
          { d: line([4, 41.2], [24, 41.6], [44, 41]), w: 1.3, ...n.next(90, 0.5) },
          { d: line([11.2, 41], [11.4, 23.5]), w: 2.1, ...n.next(50) },
          { d: poly([7, 24], [24, 8.8], [41, 24]), w: 2.1, ...n.next(120) },
          { d: line([36.8, 23.5], [37, 41]), w: 2.1, ...n.with(50) },
          { d: poly([31, 15], [31, 8.2], [35, 8.2], [35.1, 18.4]), w: 1.7, ...n.next(70) },
          { d: line([33.2, 5.8], [31.6, 3.6], [33.8, 1.6]), w: 1.3, ...n.next(60, 0.2) },
          { d: closeSpline(rectPts(14.6, 27.1, 6.8, 6.8, 0.8)), fill: true, tone: 'accent', w: 0, ...n.next(80, 0.5) },
          { d: box(14.2, 26.7, 7.6, 7.6, 1), w: 1.6, ...n.next(60, 0.2) },
          { d: line([18, 27], [18.1, 34]), w: 1, ...n.next(25, 0) },
          { d: line([14.6, 30.6], [21.4, 30.5]), w: 1, ...n.next(25, 0) },
          { d: poly([25.5, 41], [25.6, 29.5], [32.4, 29.5], [32.5, 41]), w: 1.7, ...n.next(70) },
          { d: ring(30.6, 35.6, 0.5), w: 1.3, ...n.next(20, 0) },
          { d: spark(7.5, 9, 2.6), w: 1.1, ...n.next(50, 0) },
        ], { max: 560 }),
      };
    },
    search() {
      const { poly, ring, line, spark } = rng(11), i = timeline(0);
      const u = [-Math.SQRT1_2, Math.SQRT1_2];
      const s = [[28.6, 28.6], [41.5, 41.5]].flatMap(([x, y], idx) => idx === 0
        ? [[x + 2.6 * u[0], y + 2.6 * u[1]], [x - 2.6 * u[0], y - 2.6 * u[1]]]
        : [[x - 2.6 * u[0], y - 2.6 * u[1]], [x + 2.6 * u[0], y + 2.6 * u[1]]]);
      return {
        plain: makePlain('search', [circleArc(21, 21, 11), 'M29,29L39.5,39.5']),
        sketch: buildDrawing('search', '#2563eb', [
          { d: dotFill(20.5, 20.5, 11), fill: true, tone: 'accent', alpha: 0.12, w: 0, ...i.next(100, 0.6) },
          { d: ring(20.5, 20.5, 11.6, 11.6, -2.4, 0.5), w: 2.1, ...i.next(170) },
          { d: line([13.2, 18], [14.4, 14.2], [17.8, 11.6]), w: 1.3, ...i.next(60, 0.1) },
          { d: polyPath(s), fill: true, tone: 'accent', w: 0, ...i.next(90, 0.5) },
          { d: poly(...s, s[0]), w: 1.7, ...i.next(110) },
          { d: spark(40.5, 9.5, 3), w: 1.1, ...i.next(50, 0) },
          { d: ring(35.5, 4.5, 0.5), w: 1.2, ...i.next(20, 0) },
        ], { max: 560 }),
      };
    },
    bell() {
      const { line, ring } = rng(13), a = timeline(0);
      return {
        plain: makePlain('bell', ['M14,20a10,10 0 0 1 20,0c0,9 3.5,12 4.5,13.5H9.5C10.5,32 14,29 14,20Z', 'M20.5,38.5a3.6,3.6 0 0 0 7,0']),
        sketch: buildDrawing('bell', '#e5484d', [
          { d: line([9.8, 34.2], [13.4, 30], [14.8, 22.5], [16, 15.8], [20, 11.6], [24, 10.6], [28, 11.6], [32, 15.8], [33.2, 22.5], [34.6, 30], [38.2, 34.2]), w: 2.1, ...a.next(180) },
          { d: line([9.2, 34.6], [24, 35.2], [38.8, 34.4]), w: 2.1, ...a.next(70) },
          { d: ring(24, 8.6, 1.7), w: 1.5, ...a.next(40, 0) },
          { d: line([20.6, 37.6], [22.2, 40], [24.5, 40.6], [26.8, 39.8], [28, 37.6]), w: 1.6, ...a.next(60) },
          { d: line([7.4, 15], [5.4, 19.4], [5.6, 24]), w: 1.3, ...a.next(50, 0) },
          { d: line([40.6, 15], [42.6, 19.4], [42.4, 24]), w: 1.3, ...a.with(50) },
          { d: line([3.2, 13.2], [1.6, 17]), w: 1.1, ...a.next(35, 0) },
          { d: line([44.8, 13.2], [46.4, 17]), w: 1.1, ...a.with(35) },
          { d: dotFill(35.2, 11.4, 4.6), fill: true, tone: 'accent', w: 0, ...a.next(90, 0.5) },
          { d: ring(35.2, 11.4, 4.9), w: 1.4, ...a.next(60) },
        ], { max: 560 }),
      };
    },
    mail() {
      const { line, box, scrawl, heart } = rng(17), i = timeline(0);
      return {
        plain: makePlain('mail', ['M10,12h28a2,2 0 0 1 2,2v20a2,2 0 0 1-2,2H10a2,2 0 0 1-2-2V14a2,2 0 0 1 2-2Z', 'M9,14L24,26L39,14']),
        sketch: buildDrawing('mail', '#e0336f', [
          { d: box(13, 6.5, 22, 18, 1.5), w: 1.6, ...i.next(110) },
          { d: scrawl(16.5, 11.5, 31.5, 0.8), w: 0.9, ...i.next(40, 0.1) },
          { d: scrawl(16.5, 15.5, 29, 0.8), w: 0.9, ...i.next(35, 0.1) },
          { d: closeSpline(rectPts(6, 17, 36, 24, 2)), fill: true, tone: 'paper', w: 0, ...i.next(30, 0.5) },
          { d: box(6, 17, 36, 24, 2), w: 2.1, ...i.next(150) },
          { d: line([7, 40.2], [13.5, 35], [19.4, 30.4]), w: 1.5, ...i.next(60) },
          { d: line([41, 40.2], [34.5, 35], [28.6, 30.4]), w: 1.5, ...i.with(60) },
          { d: \`\${heart(24, 30.6, 3.6)}Z\`, fill: true, tone: 'accent', w: 0, ...i.next(90, 0.5) },
          { d: heart(24, 30.6, 3.8), w: 1.3, ...i.next(60) },
          { d: line([2.4, 9], [5, 11.4]), w: 1.1, ...i.next(30, 0) },
          { d: line([43, 8], [45.4, 5.6]), w: 1.1, ...i.next(30, 0) },
        ], { max: 560 }),
      };
    },
    calendar() {
      const { line, ring, box } = rng(19), r = timeline(0), dots = [];
      for (const y of [24.5, 30.5, 36.5]) for (const x of [13.5, 20, 26.5, 33]) dots.push({ d: ring(x, y, 0.55), w: 1.5, ...r.next(12, 0.2) });
      return {
        plain: makePlain('calendar', ['M10,12h28a2,2 0 0 1 2,2v24a2,2 0 0 1-2,2H10a2,2 0 0 1-2-2V14a2,2 0 0 1 2-2Z', 'M8,20H40', 'M17,8v8', 'M31,8v8']),
        sketch: buildDrawing('calendar', '#e5484d', [
          { d: box(7, 10, 34, 31, 3), w: 2.1, ...r.next(150) },
          { d: 'M7.5,18.5L7.5,13Q7.5,10.5 10,10.5L38,10.5Q40.5,10.5 40.5,13L40.5,18.5Z', fill: true, tone: 'accent', w: 0, ...r.next(90, 0.5) },
          { d: line([7.4, 18.6], [24, 18.9], [40.6, 18.5]), w: 1.6, ...r.next(60) },
          { d: ring(16, 9.4, 1.3, 3), w: 1.5, ...r.next(40, 0.1) },
          { d: ring(32, 9.4, 1.3, 3), w: 1.5, ...r.next(40, 0.1) },
          ...dots,
          { d: ring(26.5, 30.5, 4.6, 3.8, -2.2, 0.8), w: 1.6, tone: 'accent', ...r.next(100) },
        ], { max: 560 }),
      };
    },
    settings() {
      const { ring, gear, spark } = rng(23), r = timeline(0);
      const pts = [], step = 2 * Math.PI / 8;
      for (let i = 0; i < 8; i++) {
        const th = -Math.PI / 2 + i * step;
        const pt = (ang, rad) => [24 + Math.cos(ang) * rad, 24 + Math.sin(ang) * rad];
        pts.push(pt(th - 0.22 * step, 12.5), pt(th - 0.14 * step, 16.1), pt(th + 0.14 * step, 16.1), pt(th + 0.22 * step, 12.5));
      }
      return {
        plain: makePlain('settings', [polyPath(pts), circleArc(24, 24, 5)]),
        sketch: buildDrawing('settings', '#0891b2', [
          { d: dotFill(36.5, 12.5, 6.4), fill: true, tone: 'accent', w: 0, ...r.next(90, 0.5) },
          { d: gear(36.5, 12.5, 6.2, 7, 2.2, 0.3), w: 1.6, ...r.next(120) },
          { d: ring(36.5, 12.5, 1.8), w: 1.2, tone: 'paper', ...r.next(40, 0) },
          { d: dotFill(19.5, 27.5, 13), fill: true, tone: 'paper', w: 0, ...r.next(30, 0.5) },
          { d: gear(19.5, 27.5, 11.2, 8, 3.4, 0.1), w: 2.1, ...r.next(220) },
          { d: ring(19.5, 27.5, 4.2), w: 1.7, ...r.next(70) },
          { d: spark(40, 36, 2.6), w: 1.1, ...r.next(50, 0) },
        ], { max: 560 }),
      };
    },
    user() {
      const { line, ring } = rng(29), a = timeline(0);
      return {
        plain: makePlain('user', [circleArc(24, 17, 7), 'M10,40c0-7.5 6.3-12 14-12s14,4.5 14,12']),
        sketch: buildDrawing('user', '#7c3aed', [
          { d: 'M9.5,41C9.5,33.5 15.5,29.5 24,29.5C32.5,29.5 38.5,33.5 38.5,41Z', fill: true, tone: 'accent', w: 0, ...a.next(100, 0.5) },
          { d: line([9.4, 41], [10.6, 35], [15, 31], [24, 29.4], [33, 31], [37.4, 35], [38.6, 41]), w: 2.1, ...a.next(150) },
          { d: line([20.4, 29.8], [24, 34.4], [27.6, 29.8]), w: 1.3, tone: 'paper', ...a.next(50) },
          { d: dotFill(24, 16.5, 8), fill: true, tone: 'paper', w: 0, ...a.next(30, 0.5) },
          { d: ring(24, 16.6, 7.6, 8.4, -2.2), w: 2.1, ...a.next(130) },
          { d: line([16.8, 14.2], [19, 9.8], [24, 8.4], [29, 9.8], [31.2, 14.2]), w: 1.5, ...a.next(70) },
          { d: line([20, 10.6], [21.4, 13.4]), w: 1.1, ...a.next(25, 0) },
          { d: line([24.4, 9.6], [25.2, 12.6]), w: 1.1, ...a.next(25, 0) },
          { d: ring(21.4, 17.4, 0.45), w: 1.3, ...a.next(20, 0) },
          { d: ring(26.6, 17.4, 0.45), w: 1.3, ...a.next(20, 0) },
          { d: line([21.2, 20.6], [24, 22.4], [26.8, 20.6]), w: 1.2, ...a.next(40) },
        ], { max: 560 }),
      };
    },
    heart() {
      const { line, heart, spark } = rng(31), r = timeline(0);
      return {
        plain: makePlain('heart', ['M24,39S8,30 8,19.5C8,14 12,10 17,10c3.2,0 5.6,1.6 7,4c1.4-2.4 3.8-4 7-4c5,0 9,4 9,9.5C40,30 24,39 24,39Z']),
        sketch: buildDrawing('heart', '#e5484d', [
          { d: \`\${heart(24, 25, 13)}Z\`, fill: true, tone: 'accent', w: 0, ...r.next(130, 0.5) },
          { d: heart(24, 25.2, 13.6), w: 2.1, ...r.next(220) },
          { d: line([12.6, 21.8], [13.6, 17.6], [17, 15.2]), w: 1.6, tone: 'paper', ...r.next(60) },
          { d: spark(41, 8, 3.2), w: 1.1, ...r.next(50, 0) },
          { d: spark(6.4, 34, 2.4), w: 1.1, ...r.next(45, 0) },
          { d: line([43, 19.5], [46, 18.6]), w: 1.1, ...r.next(30, 0) },
          { d: line([2.4, 12.6], [5, 14.6]), w: 1.1, ...r.next(30, 0) },
        ], { max: 560 }),
      };
    },
    trash() {
      const { line, poly, ring, box } = rng(37), i = timeline(0);
      return {
        plain: makePlain('trash', ['M8,13H40', 'M19,13V9h10v4', 'M12,13l2,25a2,2 0 0 0 2,2h16a2,2 0 0 0 2-2l2-25', 'M20.5,20v13', 'M27.5,20v13']),
        sketch: buildDrawing('trash', '#f0a92e', [
          { d: poly([12.4, 18.4], [14.6, 41], [33.4, 41], [35.6, 18.4]), w: 2.1, ...i.next(160) },
          { d: line([20, 23], [20.6, 36.4]), w: 1.3, ...i.next(40, 0) },
          { d: line([28, 23], [27.4, 36.4]), w: 1.3, ...i.next(40, 0) },
          { d: box(9, 13.5, 30, 4, 1.6, -16), w: 1.8, ...i.next(110) },
          { d: line(...rot([[19.5, 13.4], [20, 10.6], [28, 10.6], [28.5, 13.4]], [24, 15.5], -16)), w: 1.5, ...i.next(60) },
          { d: dotFill(38, 6.5, 3.8), fill: true, tone: 'accent', w: 0, ...i.next(80, 0.5) },
          { d: line([35.4, 4.6], [38.6, 3.4], [41.2, 5.8], [40.6, 9], [37.6, 10.2], [35, 8.6], [36.8, 6.4], [39, 7.2]), w: 1.2, ...i.next(80) },
          { d: line([31.5, 2.6], [28.6, 3.4]), w: 1, ...i.next(25, 0) },
          { d: line([32.4, 6.6], [29.2, 7.8]), w: 1, ...i.next(25, 0) },
          { d: ring(7, 7, 0.5), w: 1.2, ...i.next(20, 0) },
        ], { max: 560 }),
      };
    },
    folder() {
      const { poly, box, scrawl } = rng(41), r = timeline(0);
      return {
        plain: makePlain('folder', ['M8,14a2,2 0 0 1 2-2h9l4,5h15a2,2 0 0 1 2,2v17a2,2 0 0 1-2,2H10a2,2 0 0 1-2-2Z']),
        sketch: buildDrawing('folder', '#2563eb', [
          { d: poly([7, 38], [7, 11.5], [17, 11.5], [20, 15], [39.5, 15], [39.5, 38]), w: 1.8, ...r.next(150) },
          { d: box(11, 7.5, 15, 15, 1, -6), w: 1.3, ...r.next(70) },
          { d: scrawl(13.5, 12, 23.5, 0.6), w: 0.9, ...r.next(30, 0.1) },
          { d: box(21.5, 5.5, 15, 15, 1, 7), w: 1.3, ...r.next(70) },
          { d: scrawl(24, 10.5, 33.5, 0.6), w: 0.9, ...r.next(30, 0.1) },
          { d: polyPath([[4.6, 20.6], [43.4, 20.6], [38.4, 40.4], [9.6, 40.4]]), fill: true, tone: 'paper', w: 0, ...r.next(30, 0.5) },
          { d: poly([9.6, 40.4], [4.6, 20.6], [43.4, 20.6], [38.4, 40.4], [9.6, 40.4]), w: 2.1, ...r.next(170) },
          { d: closeSpline(rectPts(17.6, 26.6, 12.8, 5.4, 1.4)), fill: true, tone: 'accent', w: 0, ...r.next(80, 0.5) },
          { d: box(17.4, 26.4, 13.2, 5.8, 1.6), w: 1.2, ...r.next(50) },
        ], { max: 560 }),
      };
    },
    chat() {
      const { poly, box } = rng(43), a = timeline(0);
      return {
        plain: makePlain('chat', ['M10,11h28a3,3 0 0 1 3,3v17a3,3 0 0 1-3,3H20l-8,6v-6h-2a3,3 0 0 1-3-3V14a3,3 0 0 1 3-3Z']),
        sketch: buildDrawing('chat', '#7c3aed', [
          { d: box(22.5, 5, 21, 14, 4.5), w: 1.6, ...a.next(120) },
          { d: poly([38, 18.8], [40.6, 23.4], [34.4, 18.8]), w: 1.4, ...a.next(50) },
          { d: closeSpline(rectPts(5, 14, 29, 20, 5.5)), fill: true, tone: 'paper', w: 0, ...a.next(30, 0.5) },
          { d: box(5, 14, 29, 20, 5.5), w: 2.1, ...a.next(170) },
          { d: polyPath([[11.4, 33.4], [10.4, 40.6], [19, 33.4]]), fill: true, tone: 'paper', w: 0, ...a.next(20, 0.5) },
          { d: poly([11.4, 33.6], [10.4, 40.6], [19, 33.6]), w: 1.8, ...a.next(70) },
          ...[13.5, 19.5, 25.5].map(x => ({ d: dotFill(x, 24, 1.9), fill: true, tone: 'accent', w: 0, ...a.next(60, 0.5) })),
        ], { max: 560 }),
      };
    },
    camera() {
      const { line, poly, ring, box, spark } = rng(47), n = timeline(0);
      return {
        plain: makePlain('camera', ['M8,17a3,3 0 0 1 3-3h5l3-4h10l3,4h5a3,3 0 0 1 3,3v18a3,3 0 0 1-3,3H11a3,3 0 0 1-3-3Z', circleArc(24, 25, 7)]),
        sketch: buildDrawing('camera', '#0891b2', [
          { d: box(5, 14.5, 38, 25.5, 4), w: 2.1, ...n.next(170) },
          { d: poly([15.6, 14.6], [18.6, 9.6], [29.4, 9.6], [32.4, 14.6]), w: 1.8, ...n.next(80) },
          { d: line([8.8, 12.4], [13, 12.2]), w: 1.6, ...n.next(35, 0) },
          { d: dotFill(24, 27, 9.2), fill: true, tone: 'paper', w: 0, ...n.next(30, 0.5) },
          { d: ring(24, 27, 9), w: 2.1, ...n.next(120) },
          { d: dotFill(24, 27, 6.4), fill: true, tone: 'accent', w: 0, ...n.next(90, 0.5) },
          { d: ring(24, 27, 6.4), w: 1.2, ...n.next(70) },
          { d: line([20.4, 25.4], [21.4, 23.2], [23.6, 22.2]), w: 1.3, tone: 'paper', ...n.next(40) },
          { d: box(35, 18, 4.6, 2.8, 1), w: 1.2, ...n.next(40, 0) },
          { d: spark(42.6, 6.6, 3), w: 1.1, ...n.next(50, 0) },
        ], { max: 560 }),
      };
    },
  };

  const TIMING_SKETCH = { swell: 50, spread: 70, retract: 70 };
  const TIMING_PLAIN = { swell: 0, spread: 0, retract: 110 };
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeQuad = (v) => (v < 0.5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v));
  const easeOutQuad = (v) => 1 - (1 - v) * (1 - v);

  function setSeg(el, a, b) {
    if (b - a < 0.002) { el.style.visibility = 'hidden'; return; }
    el.style.visibility = 'visible';
    el.style.strokeDasharray = \`\${b - a} 3\`;
    el.style.strokeDashoffset = \`\${-a}\`;
  }

  const NS = 'http://www.w3.org/2000/svg';
  const elNS = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v !== undefined) el.setAttribute(k, String(v));
    return el;
  };
  const colOf = (tone, accent) => (tone === 'accent' ? accent : tone === 'paper' ? PAPER : 'currentColor');

  const uidBase = 'sk-' + Math.random().toString(36).slice(2, 8);
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  grid.querySelectorAll('button[data-sketch]').forEach((btn, idx) => {
    const name = btn.dataset.sketch;
    const def = ICONS[name]();
    const pair = [def.plain, def.sketch];
    const fid = \`\${uidBase}-\${idx}-marker\`;

    const svg = elNS('svg', {
      width: SIZE, height: SIZE, viewBox: '0 0 48 48', 'aria-hidden': 'true',
      style: 'display:inline-block;flex-shrink:0;vertical-align:middle;overflow:visible',
    });
    const defs = elNS('defs');
    const pad = 2.4;
    const filt = elNS('filter', {
      id: fid, filterUnits: 'userSpaceOnUse', x: -pad, y: -pad, width: 48 + 2 * pad, height: 48 + 2 * pad, colorInterpolationFilters: 'sRGB',
    });
    filt.append(
      elNS('feTurbulence', { type: 'fractalNoise', baseFrequency: 10 / 48, numOctaves: 2, seed: 4, result: 'wave' }),
      elNS('feDisplacementMap', { in: 'SourceGraphic', in2: 'wave', scale: 0.5, xChannelSelector: 'R', yChannelSelector: 'G', result: 'moved' }),
      elNS('feTurbulence', { type: 'fractalNoise', baseFrequency: 3.75, numOctaves: 1, seed: 4, result: 'grain' }),
      elNS('feDisplacementMap', { in: 'moved', in2: 'grain', scale: 0.35, xChannelSelector: 'R', yChannelSelector: 'G' })
    );
    defs.appendChild(filt);
    svg.appendChild(defs);

    const wrap = elNS('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const layers = pair.map((d, dIdx) => {
      const g = elNS('g', { 'data-drawing': dIdx, filter: d.plain ? undefined : \`url(#\${fid})\`, style: 'display:none' });
      const out = d.plain ? TIMING_PLAIN : TIMING_SKETCH;
      const ghosts = [];
      if (!d.plain) {
        d.strokes.forEach((s, sIdx) => {
          if (s.fill || s.tone === 'paper') return;
          const gp = elNS('path', {
            'data-ghost': sIdx, d: s.d, 'stroke-width': 1.4 * s.w, transform: 'translate(-0.6 0.5)', pathLength: 1,
            style: \`stroke:\${s.color ?? colOf(s.tone, d.accent)};visibility:hidden;opacity:0\`,
          });
          g.appendChild(gp);
          ghosts[sIdx] = gp;
        });
      }
      const live = d.strokes.map((s, sIdx) => {
        const sp = s.fill
          ? elNS('path', { 'data-stroke': sIdx, d: s.d, style: \`fill:\${s.color ?? colOf(s.tone, d.accent)};opacity:0\` })
          : elNS('path', {
              'data-stroke': sIdx, d: s.d, 'stroke-width': d.plain ? s.w * E : s.w,
              'stroke-opacity': s.alpha, 'stroke-linecap': s.alpha ? 'butt' : undefined, pathLength: 1,
              style: \`stroke:\${s.color ?? colOf(s.tone, d.accent)};visibility:hidden\`,
            });
        g.appendChild(sp);
        return {
          el: sp, ghost: ghosts[sIdx] || null, t: s.t, dur: s.dur, w: s.w,
          fill: !!s.fill, alpha: s.alpha ?? 1, e: s.fill ? 0 : out.spread * s.t / d.end,
        };
      });
      wrap.appendChild(g);
      return { g, live, end: d.end, plain: !!d.plain, out };
    });
    svg.appendChild(wrap);
    btn.appendChild(svg);

    let target = 0, cur = -1, mode = 'draw', start = 0, froze = 0, raf = 0;
    let hovered = false, focused = false;
    const setShow = (idx) => layers.forEach((l, i) => { l.g.style.display = i === idx ? '' : 'none'; });
    const render = (layer, now) => {
      const r = mode === 'draw' ? (reduced ? Infinity : now - start) : froze;
      const e = mode === 'erase' ? (reduced ? Infinity : now - start) : -1;
      const { swell, retract } = layer.out;
      const d = e < 0 || !swell ? 0 : clamp01(e / swell);
      for (const s of layer.live) {
        const prog = (layer.plain ? easeOutQuad : easeQuad)(clamp01((r - s.t) / s.dur));
        const rev = e < 0 ? 0 : clamp01((e - swell - s.e) / retract);
        if (s.fill) { s.el.style.opacity = String(s.alpha * prog * (1 - rev)); continue; }
        const n = rev * prog;
        setSeg(s.el, n, prog);
        if (layer.plain) continue;
        const tip = 1 - clamp01((r - s.t - s.dur) / 240);
        s.el.style.strokeWidth = String(s.w * (1 + Math.max(0.7 * tip, 0.12 * d)));
        if (s.ghost) {
          if (e >= 0) {
            s.ghost.style.opacity = String(0.15 * d * (1 - rev));
            setSeg(s.ghost, n, prog);
          } else {
            s.ghost.style.opacity = prog > 0 ? String(0.3 * (1 - clamp01((r - s.t - s.dur) / 250))) : '0';
            setSeg(s.ghost, 0, Math.min(1, prog + 0.1 * (1 - prog)));
          }
        }
      }
    };
    const tick = (now) => {
      if (cur < 0) { cur = target; start = now; setShow(cur); }
      else if (mode === 'draw' && cur !== target) { froze = now - start; mode = 'erase'; start = now; }
      const u = layers[cur].out;
      if (mode === 'erase' && (reduced || now - start > u.swell + u.spread + u.retract)) {
        cur = target; mode = 'draw'; start = now; setShow(cur);
      }
      render(layers[cur], now);
      raf = (mode === 'draw' && cur === target && (reduced || now - start > layers[cur].end + 270)) ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const updateActive = () => {
      const next = (hovered || focused) ? 1 : 0;
      if (next !== target) { target = next; wake(); }
    };

    btn.addEventListener('pointerover', () => { hovered = true; updateActive(); });
    btn.addEventListener('pointerout', (ev) => { if (!(ev.relatedTarget instanceof Node && btn.contains(ev.relatedTarget))) { hovered = false; updateActive(); } });
    btn.addEventListener('focusin', (ev) => { focused = ev.target.matches(':focus-visible'); updateActive(); });
    btn.addEventListener('focusout', (ev) => { if (!(ev.relatedTarget instanceof Node && btn.contains(ev.relatedTarget))) { focused = false; updateActive(); } });
    wake();
  });
})();`;

  window.EXPLORE_COMPONENTS.sketch = {
    title: 'Sketch icons',
    meta: 'Icons',
    cat: 'icons',
    spanWide: true,
    html: sketchHtml,
    css: sketchCss,
    js: sketchJs,
  };

  // =========================================================================
  // 10. Holo badge (3 WebGL2 distance-field badges with proximity heat)
  // =========================================================================
  const holoHtml = `<div class="ul-hb-badges">
  <span class="ul-hb-badge" role="img" aria-label="Verified" data-mark="check" data-palette="thermal" data-size="64"><canvas aria-hidden="true"></canvas></span>
  <span class="ul-hb-badge" role="img" aria-label="Pro member" data-mark="bolt" data-palette="holo" data-size="64"><canvas aria-hidden="true"></canvas></span>
  <span class="ul-hb-badge" role="img" aria-label="Top creator" data-mark="star" data-palette="spectrum" data-size="64"><canvas aria-hidden="true"></canvas></span>
</div>`;

  const holoCss = `.ul-hb-badges {
  display: flex;
  align-items: center;
  gap: 30px;
}
.ul-hb-badge {
  position: relative;
  display: inline-block;
  flex: none;
  width: 64px;
  height: 64px;
  vertical-align: middle;
}
.ul-hb-badge canvas {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 116px;
  height: 116px;
  transform: translate(-50%, -50%);
  pointer-events: none;
}`;

  const holoJs = `(() => {
  const wraps = document.querySelectorAll('.ul-hb-badges:not([data-hb-init])');
  const wrap = wraps[wraps.length - 1];
  if (!wrap) return;
  wrap.dataset.hbInit = '1';

  const PALETTES = {
    holo: ['#ff7fd1', '#c08cff', '#8aa8ff', '#6fdcff', '#86f5cf', '#f7f08f', '#ffbf94'],
    spectrum: ['#ff2d55', '#ff8a00', '#ffd60a', '#34c759', '#00c7ff', '#3a5bff', '#9b3dff'],
    chrome: ['#ffffff', '#e2ebff', '#b3cbff', '#7d9dff', '#5373f0', '#3a4fc6', '#26357f'],
    aurora: ['#8a5cff', '#536dfe', '#00b8d4', '#1de9b6', '#69f0ae', '#b9f6ca', '#effff4'],
    thermal: ['#ff47a8', '#ff3342', '#ff9429', '#ffe052', '#6cc8ff', '#2d64dc', '#1f2f82'],
  };
  const hex2rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const VERT = \`#version 300 es
in vec2 a;
out vec2 v;
void main() { v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }\`;

  const FRAG = \`#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D uField;
uniform vec2 uHot, uTexel;
uniform float uHeat, uGrow, uTime;
uniform vec3 uPal[7];
vec3 spectrum(float x) {
  if (x < .16) return mix(uPal[0], uPal[1], x / .16);
  if (x < .32) return mix(uPal[1], uPal[2], (x - .16) / .16);
  if (x < .46) return mix(uPal[2], uPal[3], (x - .32) / .14);
  if (x < .6) return mix(uPal[3], uPal[4], (x - .46) / .14);
  if (x < .8) return mix(uPal[4], uPal[5], (x - .6) / .2);
  return mix(uPal[5], uPal[6], (x - .8) / .2);
}
void main() {
  float f = texture(uField, v).r;
  float e = 1. - pow(1. - uGrow, 3.);
  float t = mix(.9, .5, e), k = mix(.08, .13, e);
  float alpha = smoothstep(t - k, t + k, f) * smoothstep(0., .45, uGrow);
  float gx = texture(uField, v + vec2(uTexel.x, 0.)).r - texture(uField, v - vec2(uTexel.x, 0.)).r;
  float gy = texture(uField, v + vec2(0., uTexel.y)).r - texture(uField, v - vec2(0., uTexel.y)).r;
  vec2 n = normalize(vec2(gx, gy) + 1e-5);
  float band = 1. - smoothstep(.5, .8, f);
  vec3 gray = vec3(.6, .605, .625) * (1. + .14 * dot(n, normalize(vec2(-.6, .8))) * band);
  vec2 d = v - uHot;
  float h = uHeat * exp(-dot(d, d) / (2. * .42 * .42));
  float rim = 1. - smoothstep(.5, .86, f);
  float lit = smoothstep(.15, .35, h);
  float level = clamp(pow(h, 1.6) * .8 + rim * .45 * lit, 0., 1.);
  vec3 col = mix(gray, spectrum(1. - level), lit);
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(uTime * 7.31) * 113., vec2(12.9898, 78.233))) * 43758.5453) - .5;
  col += grain * (.02 + .03 * lit);
  float halo = smoothstep(.1, .5, f) * (1. - alpha) * lit * .6 * step(.5, uGrow);
  float a = alpha + halo * (1. - alpha);
  vec3 c = (col * alpha + uPal[0] * halo * (1. - alpha)) / max(a, 1e-4);
  o = vec4(c * a, a);
}\`;

  const disc = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); ctx.fill(); };
  function polyRound(ctx, pts, lw) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.lineWidth = lw;
    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx ? ctx.lineTo : ctx.moveTo).call(ctx, px, py));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const strokeSet = (ctx, sz, f) => { ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = sz * f; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const MARKS = {
    check: {
      shape: (ctx, cx, cy, sz) => {
        ctx.fillStyle = '#fff';
        disc(ctx, cx, cy, 0.36 * sz);
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * Math.PI * 2;
          disc(ctx, cx + Math.cos(a) * sz * 0.34, cy + Math.sin(a) * sz * 0.34, 0.15 * sz);
        }
      },
      mark: (ctx, cx, cy, sz) => {
        strokeSet(ctx, sz, 0.1);
        ctx.beginPath();
        ctx.moveTo(cx - 0.16 * sz, cy + 0.01 * sz);
        ctx.lineTo(cx - 0.045 * sz, cy + 0.12 * sz);
        ctx.lineTo(cx + 0.17 * sz, cy - 0.12 * sz);
        ctx.stroke();
      },
    },
    bolt: {
      shape: (ctx, cx, cy, sz) => polyRound(ctx, Array.from({ length: 6 }, (_, i) => {
        const a = -Math.PI / 2 + i / 6 * Math.PI * 2;
        return [cx + Math.cos(a) * sz * 0.41, cy + Math.sin(a) * sz * 0.41];
      }), 0.16 * sz),
      mark: (ctx, cx, cy, sz) => {
        strokeSet(ctx, sz, 0.045);
        const h = 0.46 * sz;
        ctx.beginPath();
        [[0.1, -0.5], [-0.3, 0.07], [-0.02, 0.07], [-0.1, 0.5], [0.3, -0.07], [0.02, -0.07]].forEach(([px, py], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, cx + px * h, cy + py * h));
        ctx.closePath(); ctx.fill(); ctx.stroke();
      },
    },
    star: {
      shape: (ctx, cx, cy, sz) => polyRound(ctx, Array.from({ length: 16 }, (_, i) => {
        const a = -Math.PI / 2 + i / 16 * Math.PI * 2, r = i % 2 ? 0.33 : 0.44;
        return [cx + Math.cos(a) * sz * r, cy + Math.sin(a) * sz * r];
      }), 0.1 * sz),
      mark: (ctx, cx, cy, sz) => {
        strokeSet(ctx, sz, 0.05);
        const o = 0.215 * sz, i0 = 0.48 * o;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? i0 : o;
          ctx.lineTo(cx + Math.cos(a) * r, cy + 0.018 * sz + Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      },
    },
  };

  const fieldCache = new Map();
  let renderer;
  let glGen = 0;
  function getGL() {
    if (renderer !== undefined) return renderer;
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2', { antialias: false, premultipliedAlpha: true, alpha: true });
    if (!gl) return (renderer = null);
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return (renderer = null);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    c.addEventListener('webglcontextlost', () => { renderer = undefined; });
    const u = Object.fromEntries(['uField', 'uHot', 'uTexel', 'uHeat', 'uGrow', 'uTime', 'uPal'].map(n => [n, gl.getUniformLocation(prog, n)]));
    return (renderer = { gl, canvas: c, gen: ++glGen, u });
  }

  function makeField(mark, size, canvasSize) {
    const key = \`\${mark}:\${size}\`;
    if (fieldCache.has(key)) return fieldCache.get(key);
    const l = Math.max(1, Math.min(6, 1100 / canvasSize));
    const px = Math.round(canvasSize * l), o = size * l;
    const mk = () => {
      const e = document.createElement('canvas');
      e.width = e.height = px;
      const t = e.getContext('2d', { willReadFrequently: true });
      t.fillStyle = '#000'; t.fillRect(0, 0, px, px);
      return [e, t];
    };
    const [c1, u1] = mk(); MARKS[mark].shape(u1, px / 2, px / 2, o);
    const [c2, u2] = mk(); MARKS[mark].mark(u2, px / 2, px / 2, o);
    const [c3, u3] = mk(); u3.drawImage(c1, 0, 0); u3.globalCompositeOperation = 'difference'; u3.drawImage(c2, 0, 0);
    const blur = (src, rad) => {
      const [, ctx] = mk();
      ctx.filter = \`blur(\${rad}px)\`;
      ctx.drawImage(src, 0, 0);
      return ctx.getImageData(0, 0, px, px).data;
    };
    const d1 = blur(c1, 0.055 * o), d2 = blur(c2, 0.028 * o), d3 = blur(c3, 0.1 * o);
    const out = new ImageData(px, px);
    for (let i = 0; i < out.data.length; i += 4) {
      out.data[i] = Math.round(d1[i] * (1 - d2[i] / 255));
      out.data[i + 1] = d3[i];
      out.data[i + 3] = 255;
    }
    fieldCache.set(key, out);
    return out;
  }

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const listeners = new Set();
  const onMove = (e) => listeners.forEach(fn => fn(e, false));
  const onLeave = (e) => {
    if (e.type === 'pointerout' ? e.relatedTarget : e.pointerType !== 'touch') return;
    listeners.forEach(fn => fn(e, true));
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onMove, { passive: true });
  window.addEventListener('pointerout', onLeave, { passive: true });
  window.addEventListener('pointerup', onLeave, { passive: true });
  window.addEventListener('pointercancel', onLeave, { passive: true });

  wrap.querySelectorAll('.ul-hb-badge').forEach((host) => {
    const mark = host.dataset.mark || 'check';
    const palette = host.dataset.palette || 'holo';
    const size = Number(host.dataset.size || 64);
    const canvasSize = size + 2 * Math.round(0.4 * size);
    const cv = host.querySelector('canvas');
    const ctx2d = cv.getContext('2d');
    if (!ctx2d) return;

    const pxW = Math.round(canvasSize * Math.min(2, window.devicePixelRatio || 1));
    cv.width = cv.height = pxW;
    const field = makeField(mark, size, canvasSize);
    const target = { x: 0.5, y: 0.5, near: false };
    const cur = { x: 0.5, y: 0.5, heat: 0 };
    const pal = PALETTES[palette].flatMap(hex2rgb);
    let tex = null, gen = -1, t0 = -1, last = 0, raf = 0;

    const drawFrame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = (now - t0) / 1000;
      const active = target.near;
      const tx = active ? target.x : 0.5, ty = active ? target.y : 0.5;
      const follow = reduced ? 1 : 1 - Math.exp(-dt / 0.17);
      cur.x += (tx - cur.x) * follow;
      cur.y += (ty - cur.y) * follow;
      cur.heat += ((active ? 1 : 0) - cur.heat) * (1 - Math.exp(-dt / (active ? 0.28 : 0.7)));
      if (!active && cur.heat < 0.002) cur.heat = 0;

      const grow = reduced ? 1 : clamp01((elapsed - 0.1) / 0.45);
      if (!reduced) host.style.scale = cur.heat ? (1 + 0.07 * cur.heat).toFixed(3) : '';

      const r = getGL();
      if (r) {
        const { gl, u } = r;
        if (gen !== r.gen) {
          tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, field);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gen = r.gen;
        }
        if (r.canvas.width < pxW) r.canvas.width = pxW;
        if (r.canvas.height < pxW) r.canvas.height = pxW;
        gl.viewport(0, 0, pxW, pxW);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(u.uField, 0);
        gl.uniform2f(u.uHot, cur.x, cur.y);
        gl.uniform2f(u.uTexel, 1 / field.width, 1 / field.height);
        gl.uniform1f(u.uHeat, cur.heat);
        gl.uniform1f(u.uGrow, grow);
        gl.uniform1f(u.uTime, elapsed);
        gl.uniform3fv(u.uPal, pal);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        ctx2d.clearRect(0, 0, pxW, pxW);
        ctx2d.drawImage(r.canvas, 0, r.canvas.height - pxW, pxW, pxW, 0, 0, pxW, pxW);
      } else {
        const fb = new ImageData(field.width, field.height);
        for (let i = 0; i < fb.data.length; i += 4) {
          const v = clamp01((field.data[i] / 255 - 0.37) / 0.26);
          fb.data[i] = 153; fb.data[i + 1] = 154; fb.data[i + 2] = 159;
          fb.data[i + 3] = Math.round(v * v * (3 - 2 * v) * 255);
        }
        const tc = document.createElement('canvas');
        tc.width = field.width; tc.height = field.height;
        tc.getContext('2d').putImageData(fb, 0, 0);
        ctx2d.clearRect(0, 0, pxW, pxW);
        ctx2d.drawImage(tc, 0, 0, pxW, pxW);
        raf = 0;
        return;
      }
      raf = (active || cur.heat > 0 || grow < 1) ? requestAnimationFrame(drawFrame) : 0;
    };

    const wake = () => {
      if (!raf && t0 >= 0) { last = performance.now(); raf = requestAnimationFrame(drawFrame); }
    };

    const parent = host.parentElement || host;
    listeners.add((e, off) => {
      if (!e.isTrusted && !(e.target instanceof Node && parent.contains(e.target))) return;
      const was = target.near;
      if (off) target.near = false;
      else {
        const rect = cv.getBoundingClientRect();
        if (!rect.width) return;
        target.x = (e.clientX - rect.left) / rect.width;
        target.y = 1 - (e.clientY - rect.top) / rect.height;
        target.near = Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2)) < rect.width / canvasSize * size * 1.5;
      }
      if (target.near || was) wake();
    });

    const io = new IntersectionObserver((entries) => {
      if (entries.some(en => en.isIntersecting)) {
        io.disconnect();
        t0 = performance.now();
        wake();
      }
    });
    io.observe(host);
  });
})();`;

  window.EXPLORE_COMPONENTS.holo = {
    title: 'Holo badge',
    meta: 'Badges',
    cat: 'badges',
    spanWide: true,
    html: holoHtml,
    css: holoCss,
    js: holoJs,
  };
})();
