(function () {
  window.EXPLORE_COMPONENTS = window.EXPLORE_COMPONENTS || {};

  const html = `<button type="button" class="ul-peel-btn" aria-label="Save">
  <span class="ul-peel-morph" aria-hidden="true"></span>
</button>
<canvas class="ul-peel-room" aria-hidden="true"></canvas>`;

  const css = `.ul-peel-btn {
  --spring: linear(0, 0.0236, 0.0855, 0.1735, 0.2771, 0.3878, 0.4988, 0.6052, 0.7031, 0.7903, 0.8655, 0.9282, 0.9788, 1.0178, 1.0464, 1.0658, 1.0775, 1.0828, 1.0831, 1.0796, 1.0733, 1.0652, 1.0562, 1.0469, 1.0378, 1.0292, 1.0214, 1.0145, 1.0087, 1.004, 1.0002, 0.9973, 0.9953, 0.994, 0.9933, 0.993, 0.9932, 0.9936, 0.9942, 0.9949, 0.9957, 0.9964, 0.9972, 0.9979, 1);
  --k-snap: linear(0, 0.0183, 0.066, 0.1338, 0.2142, 0.3009, 0.3895, 0.4762, 0.5586, 0.6348, 0.704, 0.7654, 0.819, 0.8649, 0.9036, 0.9356, 0.9614, 0.9819, 0.9977, 1.0094, 1.0178, 1.0233, 1.0266, 1.0282, 1.0283, 1.0274, 1.0258, 1.0237, 1.0213, 1.0188, 1.0163, 1.0139, 1.0116, 1.0096, 1.0077, 1.006, 1.0046, 1.0034, 1.0024, 1.0015, 1.0008, 1.0003, 0.9999, 0.9996, 1);
  --k-snap-ms: 466ms;
  position: relative;
  display: grid;
  place-items: center;
  width: 220px;
  height: 84px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(#4f7bff, #2b59ea);
  color: #fff;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 24px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -.2px;
  cursor: pointer;
  --rim: inset 0 0 0 1.5px #2443b5;
  box-shadow: var(--rim), inset 0 2.5px 0 -1px rgba(255, 255, 255, .22), 0 1px 1px rgba(20, 30, 80, .14), 0 8px 18px -8px rgba(42, 88, 233, .55);
  transition: scale .55s var(--spring), box-shadow .3s ease;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

.ul-peel-btn[data-pressed] {
  scale: .965;
  box-shadow: var(--rim), inset 0 2.5px 0 -1px rgba(255, 255, 255, .22), 0 1px 1px rgba(20, 30, 80, .14), 0 4px 9px -5px rgba(42, 88, 233, .5);
  transition: scale .12s cubic-bezier(.3, .7, .4, 1), box-shadow .12s ease;
}

.ul-peel-btn:focus-visible {
  outline: 2px solid #2b59ea;
  outline-offset: 4px;
}

.ul-peel-morph {
  display: inline-grid;
  justify-items: center;
  white-space: pre;
  font-kerning: none;
}

.ul-peel-word {
  grid-area: 1 / 1;
  display: inline-flex;
}

.ul-peel-letter {
  display: inline-block;
  transition: scale var(--k-snap-ms) var(--k-snap), opacity .2s ease, filter .22s ease;
  transition-delay: calc(var(--i) * 12ms);
}

.ul-peel-word[data-new] .ul-peel-letter {
  @starting-style {
    opacity: 0;
    filter: blur(5px);
    scale: .55;
  }
}

.ul-peel-word[data-out] .ul-peel-letter {
  opacity: 0;
  filter: blur(5px);
  scale: .55;
  transition: scale .2s cubic-bezier(.4, 0, 1, 1), opacity .13s ease, filter .15s ease;
  transition-delay: 0s;
}

.ul-peel-room {
  position: fixed;
  inset: 0;
  z-index: 3;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.ul-peel-reach, .ul-peel-reach * { cursor: grab !important; }
.ul-peel-holding, .ul-peel-holding * { cursor: grabbing !important; }

@media (prefers-reduced-motion: reduce) {
  .ul-peel-btn, .ul-peel-btn[data-pressed], .ul-peel-letter, .ul-peel-word[data-out] .ul-peel-letter {
    transition: none;
  }
}`;

  const js = `(() => {
  const btns = document.querySelectorAll('.ul-peel-btn:not([data-peel-init])');
  const btn = btns[btns.length - 1];
  if (!btn) return;
  btn.dataset.peelInit = '1';

  const morphEl = btn.querySelector('.ul-peel-morph');
  const canvas = btn.parentElement.querySelector('.ul-peel-room');
  if (!morphEl || !canvas) return;

  const TUNED = 84;
  const EDGE = 2.5;
  const CAMERA = 1100;
  const ROWS = 14;
  const STEP = 1 / 600;
  const SWEEPS = 2;
  const GRAVITY = 2400;
  const AIR_FACE = 5;
  const AIR_EDGE = 0.9;
  const TOP_SPEED = 5200;
  const DEPTH = 46;
  const DEPTH_LOOSE = 14;
  const FLOAT = 0.6;
  const WALL = 2;
  const FLOOR_GRIP = 30;
  const HOLD_Z = 30;
  const GLUE = 0.5;
  const RISE = 1.2;
  const RISE_ALONE = 2.6;
  const STRETCH = 0.05;
  const TEAR = 60;
  const TUG = 5;
  const PARTED = 3;
  const HAND_SPEED = 4200;
  const BEND = 0.05;

  function shapeOf(cut) {
    const size = cut.h / TUNED;
    const grip = Math.max(size, 0.62);
    const edge = EDGE * Math.max(size, 0.5);
    const hw = cut.w / 2 - edge;
    const hh = cut.h / 2 - edge;
    return {
      size,
      grip,
      hw,
      hh,
      tab: { from: hw - 14 * grip, to: hw + 24 * grip, hh: 10 * grip, r: 8 * grip, blend: 6 * grip },
      side: cut.tab === 'left' ? -1 : 1,
    };
  }

  const roundBox = (x, y, hw, hh, r) => {
    const qx = Math.abs(x) - hw + r;
    const qy = Math.abs(y) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };

  const bodySd = (shape, x, y) => roundBox(x, y, shape.hw, shape.hh, shape.hh);

  const filmSd = (shape, x, y) => {
    const tab = shape.tab;
    const a = bodySd(shape, x, y);
    const b = roundBox(x - (tab.from + tab.to) / 2, y, (tab.to - tab.from) / 2, tab.hh, tab.r);
    const h = Math.max(tab.blend - Math.abs(a - b), 0) / tab.blend;
    return Math.min(a, b) - h * h * tab.blend * 0.25;
  };

  function cutMesh(shape) {
    const { hw, hh, tab } = shape;
    const gap = hh / ((ROWS - 1) / 2);
    const cols = Math.ceil((tab.to + hw) / gap) + 4;
    const gridX = (i) => -hw + (i - 1) * gap;
    const gridY = (j) => (j - (ROWS - 1) / 2) * gap;
    const sd = new Float32Array(cols * ROWS);
    const id = new Int32Array(cols * ROWS).fill(-1);
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < cols; i++) sd[j * cols + i] = filmSd(shape, gridX(i), gridY(j));
    }
    const quads = [];
    for (let j = 0; j < ROWS - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const n = j * cols + i;
        if (Math.min(sd[n], sd[n + 1], sd[n + cols], sd[n + cols + 1]) >= 0.5) continue;
        quads.push(i, j);
        id[n] = id[n + 1] = id[n + cols] = id[n + cols + 1] = 0;
      }
    }
    let count = 0;
    for (let n = 0; n < id.length; n++) if (id[n] === 0) id[n] = count++;
    const at = (i, j) => (i < 0 || j < 0 || i >= cols || j >= ROWS ? -1 : id[j * cols + i]);
    const rest = new Float32Array(count * 2);
    const solid = new Uint8Array(count);
    const stick = new Float32Array(count);
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < cols; i++) {
        const n = at(i, j);
        if (n < 0) continue;
        const x = gridX(i);
        const y = gridY(j);
        rest[n * 2] = x;
        rest[n * 2 + 1] = y;
        solid[n] = sd[j * cols + i] <= 1.5 ? 1 : 0;
        stick[n] = bodySd(shape, x, y) > 0.5 && x > hw - gap && Math.abs(y) < tab.hh + gap * 1.5 ? 0 : 1;
      }
    }
    const faces = [];
    for (let q = 0; q < quads.length; q += 2) {
      const i = quads[q], j = quads[q + 1];
      const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
      if ((i + j) & 1) faces.push(a, b, c, b, d, c);
      else faces.push(a, b, d, a, d, c);
    }
    if (shape.side < 0) {
      for (let f = 0; f < faces.length; f += 3) {
        const b = faces[f + 1];
        faces[f + 1] = faces[f + 2];
        faces[f + 2] = b;
      }
    }
    const links = [], lengths = [], tether = [];
    const link = (a, b, far) => {
      if (a < 0 || b < 0) return;
      links.push(a, b);
      lengths.push(Math.hypot(rest[a * 2] - rest[b * 2], rest[a * 2 + 1] - rest[b * 2 + 1]));
      tether.push(far ? 1 : 0);
    };
    const folds = [];
    const fold = (a, b, c) => { if (a >= 0 && b >= 0 && c >= 0) folds.push(a, b, c); };
    const near = Array.from({ length: count }, () => []);
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < cols; i++) {
        const n = at(i, j);
        if (n < 0) continue;
        link(n, at(i + 1, j), false);
        link(n, at(i, j + 1), false);
        link(n, at(i + 1, j + 1), false);
        link(at(i + 1, j), at(i, j + 1), false);
        for (const span of [3, 9]) {
          link(n, at(i + span, j), true);
          link(n, at(i, j + span), true);
        }
        link(n, at(i + 4, j + 4), true);
        link(at(i + 4, j), at(i, j + 4), true);
        fold(at(i - 1, j), n, at(i + 1, j));
        fold(at(i, j - 1), n, at(i, j + 1));
        fold(at(i - 1, j - 1), n, at(i + 1, j + 1));
        fold(at(i + 1, j - 1), n, at(i - 1, j + 1));
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            const m = at(i + di, j + dj);
            if (m >= 0 && m !== n) near[n].push(m);
          }
        }
      }
    }
    return {
      gap, count, rest, solid, stick,
      faces: new Uint16Array(faces),
      links: new Int32Array(links),
      lengths: new Float64Array(lengths),
      tether: new Uint8Array(tether),
      folds: new Int32Array(folds),
      near,
    };
  }

  class Film {
    constructor(face) {
      const shape = shapeOf(face), mesh = cutMesh(shape);
      this.shape = shape; this.gap = mesh.gap; this.size = shape.size; this.deep = DEPTH * shape.size;
      this.count = mesh.count;
      this.rest = mesh.rest; this.stick = mesh.stick; this.faces = mesh.faces;
      this.solid = mesh.solid; this.near = mesh.near;
      this.links = mesh.links; this.lengths = mesh.lengths; this.tether = mesh.tether; this.folds = mesh.folds;
      this.at = new Float64Array(this.count * 3);
      this.was = new Float64Array(this.count * 3);
      this.speed = new Float64Array(this.count * 3);
      this.normal = new Float32Array(this.count * 3);
      this.pressed = Float32Array.from(this.stick);
      this.seen = new Float32Array(this.count * 2);
      this.fixed = new Uint8Array(this.count);
      this.landed = new Uint8Array(this.count);
      this.tug = new Float32Array(this.count);
      this.cx = 0; this.cy = 0; this.scale = 1; this.placed = false;
      this.w = 0; this.h = 0;
      this.held = -1; this.px = 0; this.py = 0; this.hx = 0; this.hy = 0; this.hz = 0;
      this.ox = 0; this.oy = 0; this.ax = 0; this.ay = 0; this.az = 0;
      this.clock = 0; this.still = 0; this.turn = 0;
      let sticky = 0;
      for (let i = 0; i < this.count; i++) {
        if (this.stick[i] === 1) sticky++;
        this.fixed[i] = this.stick[i] === 1 && this.near[i].every((n) => this.stick[n] === 1) ? 1 : 0;
        this.normal[i * 3 + 2] = 1;
      }
      this.sticky = this.glued = sticky;
    }
    room(w, h) {
      if (w !== this.w || h !== this.h) this.still = 0;
      this.w = w; this.h = h;
    }
    get whole() { return this.glued === this.sticky && this.held < 0; }
    seat(cx, cy, scale) {
      if (!this.placed) {
        this.placed = true;
        for (let i = 0; i < this.count; i++) {
          const a = i * 3;
          this.at[a] = this.was[a] = cx + this.rest[i * 2] * scale * this.shape.side;
          this.at[a + 1] = this.was[a + 1] = cy + this.rest[i * 2 + 1] * scale;
          this.at[a + 2] = this.was[a + 2] = this.stick[i] > 0 ? 0 : FLOAT;
        }
      } else if (this.glued > 0 && (Math.abs(cx - this.cx) > 1e-3 || Math.abs(cy - this.cy) > 1e-3 || Math.abs(scale - this.scale) > 1e-5)) {
        this.still = 0;
      }
      this.cx = cx; this.cy = cy; this.scale = scale;
    }
    pick(sx, sy) {
      const { at, seen, faces, rest, stick, count } = this, mx = this.w / 2, my = this.h / 2;
      for (let i = 0; i < count; i++) {
        const k = CAMERA / (CAMERA - at[i * 3 + 2]);
        seen[i * 2] = mx + (at[i * 3] - mx) * k;
        seen[i * 2 + 1] = my + (at[i * 3 + 1] - my) * k;
      }
      let best = -1, top = -Infinity;
      for (let f = 0; f < faces.length; f += 3) {
        const a = faces[f], b = faces[f + 1], c = faces[f + 2];
        const ax = seen[a * 2], ay = seen[a * 2 + 1];
        const bx = seen[b * 2] - ax, by = seen[b * 2 + 1] - ay;
        const cx = seen[c * 2] - ax, cy = seen[c * 2 + 1] - ay;
        const area = bx * cy - by * cx;
        if (Math.abs(area) < 1e-6) continue;
        const u = ((sx - ax) * cy - (sy - ay) * cx) / area;
        const v = (bx * (sy - ay) - by * (sx - ax)) / area;
        const t = 1 - u - v;
        if (u < 0 || v < 0 || t < 0) continue;
        if (filmSd(this.shape, rest[a * 2] * t + rest[b * 2] * u + rest[c * 2] * v, rest[a * 2 + 1] * t + rest[b * 2 + 1] * u + rest[c * 2 + 1] * v) > 1) continue;
        const z = at[a * 3 + 2] * t + at[b * 3 + 2] * u + at[c * 3 + 2] * v;
        if (z <= top) continue;
        top = z;
        best = -1;
        let most = -1;
        if (stick[a] === 0 && t > most) { most = t; best = a; }
        if (stick[b] === 0 && u > most) { most = u; best = b; }
        if (stick[c] === 0 && v > most) { best = c; }
      }
      if (top > -Infinity) return best;
      let close = 12 * 12;
      for (let i = 0; i < count; i++) {
        if (stick[i] !== 0 || !this.solid[i]) continue;
        const d = (seen[i * 2] - sx) ** 2 + (seen[i * 2 + 1] - sy) ** 2;
        if (d < close) { close = d; best = i; }
      }
      return best;
    }
    grab(point, sx, sy) {
      const z = this.at[point * 3 + 2], k = CAMERA / (CAMERA - z);
      this.held = point;
      this.px = this.hx = sx; this.py = this.hy = sy;
      this.ox = this.w / 2 + (this.at[point * 3] - this.w / 2) * k - sx;
      this.oy = this.h / 2 + (this.at[point * 3 + 1] - this.h / 2) * k - sy;
      this.hz = z;
      this.ax = this.at[point * 3]; this.ay = this.at[point * 3 + 1]; this.az = z;
      this.still = 0;
    }
    aim(sx, sy) {
      this.px = Math.min(this.w, Math.max(0, sx));
      this.py = Math.min(this.h, Math.max(0, sy));
      this.still = 0;
    }
    drop() { this.held = -1; this.still = 0; }
    frame(dt) {
      if (!this.placed || (this.still >= 0.5 && this.held < 0)) return false;
      this.clock += dt;
      let steps = 0;
      while (this.clock >= STEP && steps < 30) { this.step(STEP); this.clock -= STEP; steps++; }
      if (steps === 30) this.clock = 0;
      this.face();
      if (this.still >= 0.5 && this.held < 0) { this.speed.fill(0); return false; }
      return true;
    }
    step(dt) {
      const { at, was, speed, normal, stick, fixed, rest, solid, landed, count, cx, cy, scale, size, gap } = this;
      const across = scale * this.shape.side;
      const face = 1 - Math.exp(-AIR_FACE * dt), edge = Math.exp(-AIR_EDGE * dt);
      for (let i = 0, a = 0; i < count; i++, a += 3) {
        landed[i] = 0;
        if (fixed[i]) {
          at[a] = was[a] = cx + rest[i * 2] * across;
          at[a + 1] = was[a + 1] = cy + rest[i * 2 + 1] * scale;
          at[a + 2] = was[a + 2] = 0;
          speed[a] = speed[a + 1] = speed[a + 2] = 0;
          continue;
        }
        let vx = speed[a], vy = speed[a + 1] + GRAVITY * dt, vz = speed[a + 2];
        const nx = normal[a], ny = normal[a + 1], nz = normal[a + 2];
        const push = (vx * nx + vy * ny + vz * nz) * face;
        vx = (vx - nx * push) * edge; vy = (vy - ny * push) * edge; vz = (vz - nz * push) * edge;
        const fast = Math.hypot(vx, vy, vz);
        if (fast > TOP_SPEED) { const k = TOP_SPEED / fast; vx *= k; vy *= k; vz *= k; }
        was[a] = at[a]; was[a + 1] = at[a + 1]; was[a + 2] = at[a + 2];
        at[a] += vx * dt; at[a + 1] += vy * dt; at[a + 2] += vz * dt;
      }
      if (this.held >= 0) {
        const follow = 1 - Math.exp(-dt / 0.012);
        this.hx += (this.px - this.hx) * follow;
        this.hy += (this.py - this.hy) * follow;
        this.hz += (HOLD_Z * size - this.hz) * (1 - Math.exp(-dt / 0.07));
        const settle = Math.exp(-dt / 0.08);
        this.ox *= settle; this.oy *= settle;
        const k = (CAMERA - this.hz) / CAMERA;
        let tx = this.w / 2 + (this.hx + this.ox - this.w / 2) * k;
        let ty = this.h / 2 + (this.hy + this.oy - this.h / 2) * k;
        let tz = this.hz;
        if (this.glued > 0) {
          const wx = tx, wy = ty, wz = tz, hr = this.held * 2, tug = this.tug;
          tug.fill(0);
          for (let pass = 0; pass < 2; pass++) {
            for (let i = 0; i < count; i++) {
              const s = stick[i];
              if (s === 0) continue;
              const reach = Math.hypot(rest[i * 2] - rest[hr], rest[i * 2 + 1] - rest[hr + 1]) + 0.5 * size + (1 - s) * gap * 1.5;
              const gx = cx + rest[i * 2] * across, gy = cy + rest[i * 2 + 1] * scale;
              const d = Math.hypot(tx - gx, ty - gy, tz);
              if (d <= reach) continue;
              const back = reach / d;
              tx = gx + (tx - gx) * back;
              ty = gy + (ty - gy) * back;
              tz *= back;
              tug[i] = 1;
            }
          }
          const over = Math.hypot(tx - wx, ty - wy, tz - wz);
          for (let i = 0; i < count; i++) tug[i] *= over;
        }
        const dx = tx - this.ax, dy = ty - this.ay, dz = tz - this.az, d = Math.hypot(dx, dy, dz);
        if (d > 1e-9) {
          const go = Math.min(d * (1 - Math.exp(-dt / 0.02)), HAND_SPEED * dt) / d;
          this.ax += dx * go; this.ay += dy * go; this.az += dz * go;
        }
      }
      const floor = this.h - WALL, right = this.w - WALL, mx = this.w / 2, my = this.h / 2;
      this.deep += ((this.held >= 0 || this.glued > 0 ? DEPTH : DEPTH_LOOSE) * size - this.deep) * (1 - Math.exp(-dt / 0.18));
      const deep = this.deep;
      for (let sweep = 0; sweep < SWEEPS; sweep++) {
        if (this.held >= 0) {
          const a = this.held * 3;
          at[a] = this.ax; at[a + 1] = this.ay; at[a + 2] = this.az;
        }
        if (this.glued > 0) {
          for (let i = 0, a = 0; i < count; i++, a += 3) {
            const s = stick[i];
            if (s === 0 || fixed[i]) continue;
            const k = 1 / (1 + GLUE / (s * s));
            at[a] += (cx + rest[i * 2] * across - at[a]) * k;
            at[a + 1] += (cy + rest[i * 2 + 1] * scale - at[a + 1]) * k;
            at[a + 2] -= at[a + 2] * k;
          }
        }
        this.keep((this.turn++ & 1) === 1);
        this.flatten();
        for (let i = 0, a = 0; i < count; i++, a += 3) {
          if (fixed[i] || i === this.held) continue;
          const low = stick[i] > 0 ? 0 : FLOAT;
          if (at[a + 2] < low) at[a + 2] = low; else if (at[a + 2] > deep) at[a + 2] = deep;
          if (!solid[i]) continue;
          const k = 1 - at[a + 2] / CAMERA, lowest = my + (floor - my) * k;
          if (at[a] < mx + (WALL - mx) * k) at[a] = mx + (WALL - mx) * k;
          else if (at[a] > mx + (right - mx) * k) at[a] = mx + (right - mx) * k;
          if (at[a + 1] > lowest) { at[a + 1] = lowest; landed[i] = 1; }
          else if (at[a + 1] < my + (WALL - my) * k) at[a + 1] = my + (WALL - my) * k;
        }
      }
      const grip = Math.exp(-FLOOR_GRIP * dt);
      let fastest = 0;
      for (let i = 0, a = 0; i < count; i++, a += 3) {
        if (fixed[i]) continue;
        let vx = (at[a] - was[a]) / dt;
        const vy = (at[a + 1] - was[a + 1]) / dt;
        let vz = (at[a + 2] - was[a + 2]) / dt;
        if (landed[i]) { vx *= grip; vz *= grip; }
        speed[a] = vx; speed[a + 1] = vy; speed[a + 2] = vz;
        const v = vx * vx + vy * vy + vz * vz;
        if (v > fastest) fastest = v;
      }
      this.still = fastest < 36 ? this.still + dt : 0;
      const rises = this.held >= 0 ? RISE * size : RISE_ALONE * (size ** 0.75);
      const tugs = TUG * size, tugged = this.held >= 0 ? this.tug : null;
      if (this.glued > 0) {
        for (let i = 0, a = 0; i < count; i++, a += 3) {
          const s = stick[i], tug = tugged ? tugged[i] / tugs : 0;
          if (s === 0 || (fixed[i] && tug <= 1)) continue;
          let pull = 0;
          for (const n of this.near[i]) {
            if (stick[n] >= s) continue;
            const b = n * 3;
            const apart = Math.hypot(rest[n * 2] - rest[i * 2], rest[n * 2 + 1] - rest[i * 2 + 1]);
            const rise = ((at[b + 2] - at[a + 2]) * gap) / apart;
            const tight = Math.hypot(at[b] - at[a], at[b + 1] - at[a + 1], at[b + 2] - at[a + 2]) / apart - 1;
            const p = Math.max(0, rise) / rises + Math.max(0, tight) / STRETCH;
            if (p > pull) pull = p;
          }
          pull += tug;
          const parted = Math.hypot(at[a] - cx - rest[i * 2] * across, at[a + 1] - cy - rest[i * 2 + 1] * scale, at[a + 2]) / (PARTED * size);
          if (parted > pull) pull = parted;
          if (pull <= 1) continue;
          const left = s - TEAR * (pull - 1) * dt;
          if (s === 1) for (const n of this.near[i]) fixed[n] = 0;
          if (left <= 0) { stick[i] = 0; this.glued--; } else stick[i] = left;
        }
      }
    }
    keep(backwards) {
      const { at, links, lengths, tether, fixed, held } = this, total = lengths.length;
      for (let n = 0; n < total; n++) {
        const c = backwards ? total - 1 - n : n;
        const i = links[c * 2], j = links[c * 2 + 1];
        const wi = fixed[i] || i === held ? 0 : 1, wj = fixed[j] || j === held ? 0 : 1;
        if (wi + wj === 0) continue;
        const a = i * 3, b = j * 3;
        const dx = at[b] - at[a], dy = at[b + 1] - at[a + 1], dz = at[b + 2] - at[a + 2];
        const d = Math.hypot(dx, dy, dz);
        if (d < 1e-9 || (tether[c] && d <= lengths[c])) continue;
        const k = (d - lengths[c]) / (d * (wi + wj));
        at[a] += dx * k * wi; at[a + 1] += dy * k * wi; at[a + 2] += dz * k * wi;
        at[b] -= dx * k * wj; at[b + 1] -= dy * k * wj; at[b + 2] -= dz * k * wj;
      }
    }
    flatten() {
      const { at, folds, fixed, held } = this;
      for (let n = 0; n < folds.length; n += 3) {
        const i = folds[n], j = folds[n + 1], l = folds[n + 2];
        const wi = fixed[i] || i === held ? 0 : 1, wj = fixed[j] || j === held ? 0 : 1, wl = fixed[l] || l === held ? 0 : 1;
        if (wi + wj + wl === 0) continue;
        const a = i * 3, b = j * 3, c = l * 3, k = 1 / (wj + (wi + wl) * 0.25 + BEND);
        const dx = (at[b] - (at[a] + at[c]) * 0.5) * k;
        const dy = (at[b + 1] - (at[a + 1] + at[c + 1]) * 0.5) * k;
        const dz = (at[b + 2] - (at[a + 2] + at[c + 2]) * 0.5) * k;
        at[b] -= dx * wj; at[b + 1] -= dy * wj; at[b + 2] -= dz * wj;
        at[a] += dx * wi * 0.5; at[a + 1] += dy * wi * 0.5; at[a + 2] += dz * wi * 0.5;
        at[c] += dx * wl * 0.5; at[c + 1] += dy * wl * 0.5; at[c + 2] += dz * wl * 0.5;
      }
    }
    face() {
      const { at, normal, faces, count, stick, pressed, near } = this;
      for (let i = 0; i < count; i++) {
        let sum = stick[i] * 2;
        for (const n of near[i]) sum += stick[n];
        pressed[i] = sum / (near[i].length + 2);
      }
      normal.fill(0);
      for (let f = 0; f < faces.length; f += 3) {
        const i = faces[f] * 3, j = faces[f + 1] * 3, l = faces[f + 2] * 3;
        const ux = at[j] - at[i], uy = at[j + 1] - at[i + 1], uz = at[j + 2] - at[i + 2];
        const vx = at[l] - at[i], vy = at[l + 1] - at[i + 1], vz = at[l + 2] - at[i + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        normal[i] += nx; normal[i + 1] += ny; normal[i + 2] += nz;
        normal[j] += nx; normal[j + 1] += ny; normal[j + 2] += nz;
        normal[l] += nx; normal[l + 1] += ny; normal[l + 2] += nz;
      }
      for (let a = 0; a < count * 3; a += 3) {
        const d = Math.hypot(normal[a], normal[a + 1], normal[a + 2]) || 1;
        normal[a] /= d; normal[a + 1] /= d; normal[a + 2] /= d;
      }
    }
  }

  const f = (v) => v.toFixed(4);
  const EYE = \`const float CAMERA = \${f(CAMERA)};\`;
  const SHAPE = \`uniform float uShape[9];
#define HW uShape[0]
#define HH uShape[1]
#define TAB_MID uShape[2]
#define TAB_HW uShape[3]
#define TAB_HH uShape[4]
#define TAB_R uShape[5]
#define BLEND uShape[6]
#define SIZE uShape[7]
#define GRIP uShape[8]
float roundBox(vec2 p, vec2 size, float r) { vec2 q = abs(p) - size + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float bodySd(vec2 p) { return roundBox(p, vec2(HW, HH), HH); }
float filmSd(vec2 p) {
  float a = bodySd(p), b = roundBox(p - vec2(TAB_MID, 0.), vec2(TAB_HW, TAB_HH), TAB_R), h = max(BLEND - abs(a - b), 0.) / BLEND;
  return min(a, b) - h * h * BLEND * .25;
}\`;

  const measure = ({ shape }) => new Float32Array([
    shape.hw, shape.hh, (shape.tab.from + shape.tab.to) / 2,
    (shape.tab.to - shape.tab.from) / 2, shape.tab.hh, shape.tab.r,
    shape.tab.blend, shape.size, shape.grip,
  ]);

  const FILM_VERTEX = \`#version 300 es
in vec3 aAt;
in vec3 aNormal;
in vec2 aRest;
in float aStick;
uniform vec2 uView;
out vec3 vAt;
out vec3 vNormal;
out vec2 vRest;
out float vStick;
\${EYE}
void main() {
  vec2 mid = uView * .5;
  vec2 p = mid + (aAt.xy - mid) * (CAMERA / (CAMERA - aAt.z));
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);
  vAt = aAt; vNormal = aNormal; vRest = aRest; vStick = aStick;
}\`;

  const FILM_FRAGMENT = \`#version 300 es
precision highp float;
in vec3 vAt;
in vec3 vNormal;
in vec2 vRest;
in float vStick;
uniform vec2 uView;
uniform float uFade;
out vec4 color;
\${EYE}
\${SHAPE}
vec4 over(vec4 under, vec4 top) { return top + under * (1. - top.a); }
float room(vec3 ray, vec2 where) {
  float air = mix(.8, .42, smoothstep(-.7, .8, ray.y));
  float d = dot(where * (.0018 / SIZE) + ray.xy * .28, vec2(.92, .39));
  d = mod(d + .27, .54) - .27;
  float wide = smoothstep(.062, .018, abs(d + .05));
  float thin = smoothstep(.016, .004, abs(d - .1));
  return air + 1.25 * wide + .9 * thin;
}
void main() {
  float sd = filmSd(vRest);
  float soft = max(fwidth(sd), .001) * .7;
  float inside = smoothstep(soft, -soft, sd);
  if (inside < .003) discard;
  vec2 mid = uView * .5;
  vec3 eye = normalize(vec3(mid, CAMERA) - vAt);
  vec3 n = normalize(vNormal);
  float facing = dot(n, eye);
  float back = step(facing, 0.);
  n = facing < 0. ? -n : n;
  float stuck = clamp(vStick, 0., 1.);
  float onTab = smoothstep(-.5 * GRIP, 2. * GRIP, bodySd(vRest));
  vec4 c = vec4(vec3(0., .29, .71) * .028, .028);
  float veil = mix(mix(.06, .085, back), .045, stuck);
  c = over(c, vec4(vec3(veil), veil));
  float frost = onTab * .6;
  c = over(c, vec4(vec3(.93, .94, .96) * frost, frost));
  vec2 g = (vRest - vec2(HW + 13.5 * GRIP, 0.)) / GRIP;
  float ridge = (1. - smoothstep(.45, 1.05, min(abs(g.x), abs(abs(g.x) - 3.6)))) * (1. - smoothstep(4., 4.9, abs(g.y))) * .3;
  c = over(c, vec4(vec3(.42, .44, .5) * ridge, ridge));
  float mirror = mix(.07, .045, stuck);
  mirror = min(.5, mirror + (1. - mirror) * pow(1. - abs(facing), 4.));
  vec3 ray = reflect(-eye, n);
  float light = room(ray, vAt.xy - mid);
  c = over(c, vec4(vec3(light) * mirror, mirror));
  float turn = length(n.xy);
  c.rgb += smoothstep(.15, .3, turn) * (1. - smoothstep(.38, .55, turn)) * .13;
  float rim = smoothstep(-1.7 * GRIP, -.3 * GRIP, sd) * .17;
  c = over(c, vec4(vec3(.52) * rim, rim));
  color = c * inside * uFade;
}\`;

  const SHADOW_VERTEX = \`#version 300 es
in vec3 aAt;
in vec2 aRest;
in float aStick;
uniform vec2 uView;
out vec2 vRest;
out float vLift;
out float vStick;
void main() {
  vec2 p = aAt.xy + vec2(.22, .46) * aAt.z;
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);
  vRest = aRest; vLift = aAt.z; vStick = aStick;
}\`;

  const SHADOW_FRAGMENT = \`#version 300 es
precision highp float;
in vec2 vRest;
in float vLift;
in float vStick;
uniform float uFade;
out vec4 color;
\${SHAPE}
void main() {
  float sd = filmSd(vRest);
  float soft = max(fwidth(sd), .001);
  float inside = smoothstep(soft, -soft, sd);
  float onTab = smoothstep(-.5 * GRIP, 2. * GRIP, bodySd(vRest));
  float dark = (.022 * (1. - clamp(vStick, 0., 1.)) + .075 * smoothstep(0., 20. * SIZE, vLift)) * mix(1., 1.25, onTab);
  color = vec4(0., 0., 0., dark * inside * uFade);
}\`;

  const WHOLE_VERTEX = \`#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  vUv = p * .5 + .5;
  gl_Position = vec4(p, 0., 1.);
}\`;

  const BLUR_FRAGMENT = \`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uFrom;
uniform vec2 uStep;
out vec4 color;
void main() {
  vec4 sum = texture(uFrom, vUv) * .227027;
  sum += (texture(uFrom, vUv + uStep * 1.384615) + texture(uFrom, vUv - uStep * 1.384615)) * .316216;
  sum += (texture(uFrom, vUv + uStep * 3.230769) + texture(uFrom, vUv - uStep * 3.230769)) * .070270;
  color = sum;
}\`;

  const SHOW_FRAGMENT = \`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uFrom;
out vec4 color;
void main() { color = vec4(0., 0., 0., texture(uFrom, vUv).a); }\`;

  class Painter {
    constructor(cv) {
      const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
      if (!gl) throw new Error('no webgl2');
      this.canvas = cv;
      this.gl = gl;
      this.film = this.program(FILM_VERTEX, FILM_FRAGMENT);
      this.shadow = this.program(SHADOW_VERTEX, SHADOW_FRAGMENT);
      this.blur = this.program(WHOLE_VERTEX, BLUR_FRAGMENT);
      this.show = this.program(WHOLE_VERTEX, SHOW_FRAGMENT);
      this.none = gl.createVertexArray();
      this.meshes = new Map();
      this.targets = [];
      this.width = 0; this.height = 0; this.turn = 0;
      for (let i = 0; i < 2; i++) {
        const texture = gl.createTexture(), frame = gl.createFramebuffer();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        this.targets.push({ frame, texture });
      }
    }
    program(vertex, fragment) {
      const gl = this.gl, program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      ['aAt', 'aNormal', 'aRest', 'aStick'].forEach((name, i) => gl.bindAttribLocation(program, i, name));
      gl.linkProgram(program);
      return program;
    }
    load(film) {
      const gl = this.gl, rows = gl.createVertexArray(), buffers = [];
      gl.bindVertexArray(rows);
      [3, 3, 2, 1].forEach((size, i) => {
        const buffer = gl.createBuffer();
        buffers.push(buffer);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        if (i === 2) gl.bufferData(gl.ARRAY_BUFFER, film.rest, gl.STATIC_DRAW);
        else gl.bufferData(gl.ARRAY_BUFFER, film.count * size * 4, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, 0, 0);
      });
      const index = gl.createBuffer();
      buffers.push(index);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, film.faces.byteLength, gl.DYNAMIC_DRAW);
      gl.bindVertexArray(null);
      const triangles = film.faces.length / 3;
      const mesh = {
        rows, buffers, shape: measure(film),
        places: new Float32Array(film.count * 3),
        order: new Uint16Array(triangles).map((_, i) => i),
        depth: new Float32Array(triangles),
        sorted: new Uint16Array(film.faces.length),
        seen: 0,
      };
      this.meshes.set(film, mesh);
      return mesh;
    }
    unload(mesh) {
      for (const buffer of mesh.buffers) this.gl.deleteBuffer(buffer);
      this.gl.deleteVertexArray(mesh.rows);
    }
    draw(layers, w, h, ratio) {
      const gl = this.gl, cv = this.canvas;
      if (gl.isContextLost() || w === 0 || h === 0) return;
      const width = Math.round(w * ratio), height = Math.round(h * ratio);
      const sw = Math.max(1, Math.round(width / 2)), sh = Math.max(1, Math.round(height / 2));
      if (width !== this.width || height !== this.height) {
        this.width = cv.width = width;
        this.height = cv.height = height;
        for (const target of this.targets) {
          gl.bindTexture(gl.TEXTURE_2D, target.texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, sw, sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
        }
      }
      this.turn++;
      const drawn = layers.map(({ film, fade }) => {
        const mesh = this.meshes.get(film) || this.load(film);
        const { at, faces } = film, { places, order, depth, sorted } = mesh;
        mesh.seen = this.turn;
        for (let i = 0; i < places.length; i++) places[i] = at[i];
        for (let t = 0; t < depth.length; t++) depth[t] = at[faces[t * 3] * 3 + 2] + at[faces[t * 3 + 1] * 3 + 2] + at[faces[t * 3 + 2] * 3 + 2];
        order.sort((a, b) => depth[a] - depth[b]);
        for (let t = 0; t < order.length; t++) {
          const from = order[t] * 3;
          sorted[t * 3] = faces[from]; sorted[t * 3 + 1] = faces[from + 1]; sorted[t * 3 + 2] = faces[from + 2];
        }
        gl.bindVertexArray(mesh.rows);
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffers[0]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, places);
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffers[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, film.normal);
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffers[3]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, film.pressed);
        gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, sorted);
        return { mesh, fade };
      });
      for (const [film, mesh] of this.meshes) if (mesh.seen !== this.turn) { this.unload(mesh); this.meshes.delete(film); }
      const each = (program) => {
        gl.uniform2f(gl.getUniformLocation(program, 'uView'), w, h);
        const shape = gl.getUniformLocation(program, 'uShape'), fade = gl.getUniformLocation(program, 'uFade');
        for (const one of drawn) {
          gl.bindVertexArray(one.mesh.rows);
          gl.uniform1fv(shape, one.mesh.shape);
          gl.uniform1f(fade, one.fade);
          gl.drawElements(gl.TRIANGLES, one.mesh.sorted.length, gl.UNSIGNED_SHORT, 0);
        }
      };
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.targets[0].frame);
      gl.viewport(0, 0, sw, sh);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(this.shadow);
      each(this.shadow);
      gl.bindVertexArray(this.none);
      gl.disable(gl.BLEND);
      gl.useProgram(this.blur);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(gl.getUniformLocation(this.blur, 'uFrom'), 0);
      const step = gl.getUniformLocation(this.blur, 'uStep');
      for (let pass = 0; pass < 4; pass++) {
        const from = this.targets[pass % 2], to = this.targets[(pass + 1) % 2], reach = (pass < 2 ? 1 : 2) * (ratio / 2);
        gl.bindFramebuffer(gl.FRAMEBUFFER, to.frame);
        gl.bindTexture(gl.TEXTURE_2D, from.texture);
        gl.uniform2f(step, pass % 2 ? 0 : reach / sw, pass % 2 ? reach / sh : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.useProgram(this.show);
      gl.bindTexture(gl.TEXTURE_2D, this.targets[0].texture);
      gl.uniform1i(gl.getUniformLocation(this.show, 'uFrom'), 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(this.film);
      each(this.film);
      gl.bindVertexArray(null);
    }
  }

  function boxOf(cv, el) {
    const frame = cv.getBoundingClientRect(), box = el.getBoundingClientRect(), k = cv.offsetWidth / frame.width || 1;
    return { left: (box.left - frame.left) * k, top: (box.top - frame.top) * k, width: box.width * k, height: box.height * k };
  }

  class Sheet {
    constructor() {
      this.items = [];
      this.canvas = null; this.painter = null; this.watch = null;
      this.zoom = 1; this.raf = 0; this.then = 0; this.until = 0;
      this.held = null; this.pointer = -1; this.swallow = false;
      this.stir = () => this.wake(700);
      this.frame = (now) => {
        this.raf = 0;
        const cv = this.canvas, painter = this.painter;
        if (!cv || !painter) return;
        const dt = this.then ? Math.min(0.05, (now - this.then) / 1000) : 1 / 60;
        this.then = now;
        const w = cv.offsetWidth, h = cv.offsetHeight;
        let busy = now < this.until;
        for (const item of this.items) {
          const fw = item.el.offsetWidth, fh = item.el.offsetHeight;
          if (fw === 0 || fh === 0) continue;
          if (!item.film || (item.film.whole && (fw !== item.w || fh !== item.h))) {
            item.film = new Film({ w: fw, h: fh, tab: item.tab });
            item.w = fw; item.h = fh;
          }
          const film = item.film, box = boxOf(cv, item.el);
          film.room(w, h);
          film.seat(box.left + box.width / 2, box.top + box.height / 2, box.width / item.w);
          if (film.frame(dt)) busy = true;
          item.fade = Math.min(1, item.fade + dt / 0.22);
          if (item.fade < 1) busy = true;
          const state = film.glued === 0 ? 'off' : film.glued < film.sticky ? 'part' : 'on';
          if (state !== item.state) item.el.dataset.film = item.state = state;
        }
        const layers = [];
        for (const item of this.items) if (item.film) layers.push({ film: item.film, fade: item.fade });
        painter.draw(layers, w, h, Math.min(2, window.devicePixelRatio || 1) * this.zoom);
        if (busy) this.raf = requestAnimationFrame(this.frame);
        else this.then = 0;
      };
      this.down = (e) => {
        this.wake(700);
        if (e.button !== 0 || this.held || this.covered()) return;
        if (e.target && e.target.closest && e.target.closest('.code-btn, .c-head')) return;
        const p = this.point(e), found = this.find(p.x, p.y);
        if (!found) return;
        e.preventDefault();
        found.item.film.grab(found.at, p.x, p.y);
        this.held = found.item; this.pointer = e.pointerId; this.swallow = true;
        this.items = [...this.items.filter((one) => one !== found.item), found.item];
        const root = document.documentElement;
        try { root.setPointerCapture(e.pointerId); } catch {}
        root.classList.remove('ul-peel-reach');
        root.classList.add('ul-peel-holding');
        root.dataset.filmHeld = '';
      };
      this.move = (e) => {
        if (!this.canvas) return;
        const p = this.point(e);
        if (this.held) {
          if (this.pointer === e.pointerId) { this.held.film.aim(p.x, p.y); this.wake(); }
        } else if (e.pointerType === 'mouse' && !this.covered()) {
          document.documentElement.classList.toggle('ul-peel-reach', this.find(p.x, p.y) !== null);
        }
      };
      this.up = (e) => {
        this.wake(700);
        if (!this.held || this.pointer !== e.pointerId) return;
        this.release();
        setTimeout(() => { this.swallow = false; }, 0);
      };
      this.click = (e) => {
        if (!this.swallow) return;
        this.swallow = false;
        e.preventDefault();
        e.stopPropagation();
      };
      this.touch = (e) => { if (this.held && e.cancelable) e.preventDefault(); };
      this.drag = (e) => { if (this.held) e.preventDefault(); };
    }
    add(el, tab = 'right') {
      const item = { el, tab, film: null, w: 0, h: 0, fade: 0, state: '' };
      this.items.push(item);
      this.watch?.observe(el);
      this.wake();
    }
    mount(cv, zoom = 1) {
      try { this.painter = new Painter(cv); } catch { return; }
      this.canvas = cv; this.zoom = zoom;
      this.watch = new ResizeObserver(() => this.wake(200));
      for (const item of this.items) this.watch.observe(item.el);
      window.addEventListener('pointerdown', this.down, true);
      window.addEventListener('pointermove', this.move, true);
      window.addEventListener('pointerup', this.up, true);
      window.addEventListener('pointercancel', this.up, true);
      window.addEventListener('click', this.click, true);
      window.addEventListener('dragstart', this.drag, true);
      window.addEventListener('touchmove', this.touch, { capture: true, passive: false });
      window.addEventListener('keydown', this.stir, true);
      window.addEventListener('keyup', this.stir, true);
      window.addEventListener('resize', this.stir);
      this.wake();
    }
    wake(ms = 0) {
      this.until = Math.max(this.until, performance.now() + ms);
      if (!this.raf && this.painter) this.raf = requestAnimationFrame(this.frame);
    }
    point(e) {
      const cv = this.canvas, r = cv.getBoundingClientRect(), k = cv.offsetWidth / r.width || 1;
      return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
    }
    find(x, y) {
      for (let n = this.items.length - 1; n >= 0; n--) {
        const item = this.items[n], at = item.film ? item.film.pick(x, y) : -1;
        if (at >= 0) return { item, at };
      }
      return null;
    }
    covered() {
      const modal = document.querySelector('#modal-bg.open, dialog:modal');
      return modal !== null && !modal.contains(this.canvas);
    }
    release() {
      this.held?.film?.drop();
      this.held = null; this.pointer = -1;
      const root = document.documentElement;
      root.classList.remove('ul-peel-holding');
      delete root.dataset.filmHeld;
      this.wake();
    }
  }

  const sheet = new Sheet();
  sheet.add(btn, 'right');
  sheet.mount(canvas, 1);

  function renderMorph(text, isNew) {
    const outWords = morphEl.querySelectorAll('.ul-peel-word:not([data-out])');
    if (isNew) {
      outWords.forEach((w) => {
        w.setAttribute('data-out', '');
        w.setAttribute('aria-hidden', 'true');
        setTimeout(() => w.remove(), 320);
      });
    } else {
      morphEl.innerHTML = '';
    }
    const word = document.createElement('span');
    word.className = 'ul-peel-word';
    if (isNew) word.setAttribute('data-new', '');
    [...text].forEach((ch, i) => {
      const l = document.createElement('span');
      l.className = 'ul-peel-letter';
      l.style.setProperty('--i', i);
      l.textContent = ch === ' ' ? '\\u00a0' : ch;
      word.appendChild(l);
    });
    morphEl.appendChild(word);
  }

  let saved = false;
  let saveTimer = 0;
  renderMorph('Save', false);

  const press = (e) => { if (e.button === 0 && !e.defaultPrevented) btn.dataset.pressed = ''; };
  const lift = () => { delete btn.dataset.pressed; };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', lift);
  btn.addEventListener('pointerleave', lift);
  btn.addEventListener('pointercancel', lift);
  btn.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat) return;
    btn.dataset.pressed = '';
    setTimeout(lift, 120);
  });
  btn.addEventListener('click', () => {
    saved = true;
    btn.setAttribute('aria-label', 'Saved');
    renderMorph('Saved', true);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saved = false;
      btn.setAttribute('aria-label', 'Save');
      renderMorph('Save', true);
    }, 1600);
  });
})();`;

  window.EXPLORE_COMPONENTS.peel = {
    title: 'Peel button',
    meta: 'Buttons',
    cat: 'buttons',
    spanWide: true,
    html,
    css,
    js,
  };
})();
