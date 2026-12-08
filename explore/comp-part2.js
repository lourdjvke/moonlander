(function () {
  window.EXPLORE_COMPONENTS = window.EXPLORE_COMPONENTS || {};

  // =========================================================================
  // 4. Liquid plus (LiquidStack — dark tone, WebGL SDF + 240Hz springs)
  // =========================================================================
  const liquidHtml = `<div class="ul-lp-root" data-tone="dark">
  <canvas class="ul-lp-canvas" width="120" height="310" aria-hidden="true"></canvas>
  <div role="menu" aria-hidden="true">
    <button type="button" role="menuitem" aria-label="Camera" tabindex="-1" class="ul-lp-bubble" data-icon="camera">
      <svg class="ul-lp-glyph" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path data-part="body" d="M3.5 9.5a2.5 2.5 0 0 1 2.5-2.5h1.6l1.5-2.1a1.5 1.5 0 0 1 1.2-.6h3.4a1.5 1.5 0 0 1 1.2.6L16.4 7H18a2.5 2.5 0 0 1 2.5 2.5v7.2A2.5 2.5 0 0 1 18 19.2H6a2.5 2.5 0 0 1-2.5-2.5Z" />
        <circle data-part="lens" cx="12" cy="13" r="3.4" />
        <circle data-part="flash" cx="17.6" cy="9.9" r=".9" />
      </svg>
    </button>
    <button type="button" role="menuitem" aria-label="Photo" tabindex="-1" class="ul-lp-bubble" data-icon="photo">
      <svg class="ul-lp-glyph" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
        <circle data-part="sun" cx="9" cy="9.8" r="1.5" />
        <path data-part="hill" pathLength="1" d="m20.5 15.4-4.3-4.3a1.4 1.4 0 0 0-2 0L5.8 19.4" />
      </svg>
    </button>
    <button type="button" role="menuitem" aria-label="Voice" tabindex="-1" class="ul-lp-bubble" data-icon="voice">
      <svg class="ul-lp-glyph" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect data-part="head" x="9" y="3.2" width="6" height="11" rx="3" />
        <path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0M12 17.6v3.2" />
        <path data-part="wave" d="M2.6 8.4a5 5 0 0 0 0 5.6M21.4 8.4a5 5 0 0 1 0 5.6" />
      </svg>
    </button>
    <button type="button" role="menuitem" aria-label="File" tabindex="-1" class="ul-lp-bubble" data-icon="file">
      <svg class="ul-lp-glyph" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path data-part="clip" pathLength="1" d="m19.6 11.6-7.7 7.7a4.9 4.9 0 0 1-6.9-6.9l8-8a3.2 3.2 0 0 1 4.6 4.6l-7.9 7.9a1.6 1.6 0 0 1-2.3-2.3l7.2-7.2" />
      </svg>
    </button>
  </div>
  <button type="button" class="ul-lp-button" aria-label="Add" aria-expanded="false" style="left: 32px; top: 244px;">
    <span class="ul-lp-mark">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
    </span>
  </button>
</div>`;

  const liquidCss = `.ul-lp-root, .ul-lp-root *, .ul-lp-root *::before, .ul-lp-root *::after { box-sizing: border-box; }
.ul-lp-root {
  --lp-fill: #111113;
  --lp-ink: rgb(255 255 255 / .92);
  position: relative;
  width: 120px;
  height: 310px;
  -webkit-tap-highlight-color: transparent;
}
.ul-lp-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 120px;
  height: 310px;
  max-width: none;
  pointer-events: none;
}
.ul-lp-button {
  position: absolute;
  width: 56px;
  height: 56px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--lp-ink);
  cursor: pointer;
  outline: none;
}
.ul-lp-button:focus-visible { box-shadow: 0 0 0 2px #fff, 0 0 0 4px var(--lp-fill); }
.ul-lp-mark { display: grid; place-items: center; width: 100%; height: 100%; }
.ul-lp-mark svg, .ul-lp-glyph { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
.ul-lp-mark svg { stroke-width: 2.1; }
.ul-lp-glyph { stroke-width: 1.75; }

.ul-lp-bubble {
  position: absolute;
  top: -24px;
  left: -24px;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--lp-ink);
  cursor: pointer;
  outline: none;
  pointer-events: none;
}
.ul-lp-bubble[data-shown] { pointer-events: auto; }
.ul-lp-bubble:focus-visible { box-shadow: inset 0 0 0 2px var(--lp-ink); }
.ul-lp-bubble .ul-lp-glyph {
  opacity: 0;
  filter: blur(6px);
  scale: .5;
  translate: 0 6px;
  transition: opacity .1s ease, filter .12s ease, scale .14s cubic-bezier(.4, 0, 1, 1), translate .14s ease;
}
.ul-lp-bubble[data-shown] .ul-lp-glyph {
  opacity: .78;
  filter: blur(0);
  scale: 1;
  translate: 0 0;
  transition: opacity .24s ease, filter .28s ease, scale .44s cubic-bezier(.34, 1.45, .5, 1), translate .38s cubic-bezier(.22, 1, .36, 1);
}
.ul-lp-bubble[data-shown][data-hover] .ul-lp-glyph { opacity: 1; scale: 1.08; }
.ul-lp-bubble[data-shown]:active .ul-lp-glyph { scale: .88; transition-duration: .08s; }

.ul-lp-root [data-part] { transform-box: fill-box; transform-origin: center; }
.ul-lp-root [data-part="wave"] { opacity: 0; transform-box: view-box; transform-origin: 12px 11px; }
.ul-lp-root [data-part="flash"] { fill: transparent; }
.ul-lp-root [data-play][data-icon="camera"] [data-part="body"] { animation: ul-lp-press .46s cubic-bezier(.3, .7, .4, 1); }
.ul-lp-root [data-play][data-icon="camera"] [data-part="lens"] { animation: ul-lp-shutter .54s cubic-bezier(.3, .7, .4, 1); }
.ul-lp-root [data-play][data-icon="camera"] [data-part="flash"] { animation: ul-lp-flash .5s ease-out; }
.ul-lp-root [data-play][data-icon="photo"] [data-part="sun"] { animation: ul-lp-rise .62s cubic-bezier(.22, 1, .36, 1); }
.ul-lp-root [data-play][data-icon="photo"] [data-part="hill"] { stroke-dasharray: 1 1; animation: ul-lp-draw .56s cubic-bezier(.45, 0, .2, 1); }
.ul-lp-root [data-play][data-icon="voice"] [data-part="head"] { transform-origin: 50% 100%; animation: ul-lp-wiggle .64s ease-in-out; }
.ul-lp-root [data-play][data-icon="voice"] [data-part="wave"] { animation: ul-lp-wave .7s ease-out; }
.ul-lp-root [data-play][data-icon="file"] [data-part="clip"] { stroke-dasharray: 1 1; transform-box: view-box; transform-origin: 16px 6px; animation: ul-lp-draw .6s cubic-bezier(.45, 0, .2, 1), ul-lp-swing .7s cubic-bezier(.3, .7, .4, 1); }

@keyframes ul-lp-press { 0% { transform: scale(1); } 28% { transform: scale(.9); } 62% { transform: scale(1.04); } 100% { transform: scale(1); } }
@keyframes ul-lp-shutter { 0% { transform: scale(1); } 30% { transform: scale(.4); } 66% { transform: scale(1.14); } 100% { transform: scale(1); } }
@keyframes ul-lp-flash { 0% { fill: transparent; transform: scale(1); } 22% { fill: currentColor; transform: scale(2.4); } 100% { fill: transparent; transform: scale(1); } }
@keyframes ul-lp-rise { 0% { opacity: 0; transform: translateY(4px); } 55% { opacity: 1; transform: translateY(-1.4px); } 100% { opacity: 1; transform: translateY(0); } }
@keyframes ul-lp-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes ul-lp-wiggle { 0% { transform: rotate(0); } 20% { transform: rotate(-13deg); } 45% { transform: rotate(10deg); } 70% { transform: rotate(-5deg); } 100% { transform: rotate(0); } }
@keyframes ul-lp-wave { 0% { opacity: 0; transform: scale(.6); } 30% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.3); } }
@keyframes ul-lp-swing { 0% { transform: rotate(-16deg); } 55% { transform: rotate(7deg); } 80% { transform: rotate(-2deg); } 100% { transform: rotate(0); } }`;

  const liquidJs = `(() => {
  const roots = document.querySelectorAll('.ul-lp-root:not([data-lp-init])');
  const root = roots[roots.length - 1];
  if (!root) return;
  root.dataset.lpInit = '1';

  class Spring {
    constructor(x, t, k, c) { this.x = x; this.t = t; this.k = k; this.c = c; this.v = 0; }
    to(t, k = this.k, c = this.c) { this.t = t; this.k = k; this.c = c; }
    step(dt) {
      const a = -this.k * (this.x - this.t) - this.c * this.v;
      this.v += a * dt;
      this.x += this.v * dt;
    }
  }

  const R = 28, B = 24, GAP = 10, N = 4;
  const FILL = [17 / 255, 17 / 255, 19 / 255];
  const LIFT = [44 / 255, 44 / 255, 49 / 255];
  const DROP = 13;
  const STEP = [R + GAP + B, 2 * B + GAP, 2 * B + GAP, 2 * B + GAP];
  const BOX = { w: 120, h: 310 };
  const C = { x: BOX.w / 2, y: BOX.h - 10 - R };
  const NECK = 4.5;
  const STAGGER = { open: 0.15, close: 0.08 };
  const RELEASE = 0.32;
  const RELEASED = -9;
  const VERT = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
  const FRAG = \`precision highp float;
uniform vec2 uRes;
uniform float uScale;
uniform vec3 uS[\${N + 1}];
uniform vec3 uN[\${N}];
uniform vec3 uColor;
uniform vec4 uGlow;
uniform vec3 uTint;
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0); return length(pa - ba * h); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;
  float d = length(p - uS[0].xy) - uS[0].z;
  for (int i = 1; i <= \${N}; i++) {
    d = smin(d, length(p - uS[i].xy) - uS[i].z, 6.0);
    vec3 n = uN[i - 1];
    if (n.z > -11.9) d = smin(d, sdSeg(p, vec2(uS[0].x, n.x), vec2(uS[0].x, n.y)) - n.z, 12.0);
  }
  float a = clamp(0.5 - d * uScale, 0.0, 1.0);
  float m = uGlow.w * (1.0 - smoothstep(uGlow.z * 0.2, uGlow.z, length(p - uGlow.xy)));
  gl_FragColor = vec4(mix(uColor, uTint, m) * a, a);
}\`;

  const cv = root.querySelector('.ul-lp-canvas');
  const menu = root.querySelector('[role="menu"]');
  const items = Array.from(root.querySelectorAll('.ul-lp-bubble'));
  const press = root.querySelector('.ul-lp-button');
  const mark = root.querySelector('.ul-lp-mark');

  const st = { open: false, hover: -1, down: false };
  function setOpen(next) {
    st.open = next;
    menu.setAttribute('aria-hidden', String(!next));
    press.setAttribute('aria-label', next ? 'Close' : 'Add');
    press.setAttribute('aria-expanded', String(next));
    items.forEach((b) => { b.tabIndex = next ? 0 : -1; });
  }
  function setHover(idx) {
    st.hover = idx;
    items.forEach((b, i) => {
      if (i === idx) b.setAttribute('data-hover', '');
      else b.removeAttribute('data-hover');
    });
  }
  function playIcon(el) {
    if (el.hasAttribute('data-play')) return;
    el.setAttribute('data-play', '');
    setTimeout(() => el.removeAttribute('data-play'), 760);
  }

  menu.addEventListener('pointerleave', () => setHover(-1));
  items.forEach((b, i) => {
    b.addEventListener('pointerenter', () => { setHover(i); playIcon(b); });
    b.addEventListener('click', () => { setHover(-1); setOpen(false); });
  });
  press.addEventListener('pointerdown', () => { st.down = true; });
  press.addEventListener('pointerup', () => { st.down = false; });
  press.addEventListener('pointerleave', () => { st.down = false; });
  press.addEventListener('click', () => setOpen(!st.open));

  document.addEventListener('pointerdown', (e) => {
    if (st.open && !root.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (st.open && e.key === 'Escape') setOpen(false);
  });

  const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return;
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const u = (n) => gl.getUniformLocation(prog, n);
  const uRes = u('uRes'), uScale = u('uScale'), uS = u('uS'), uN = u('uN'), uColor = u('uColor'), uGlow = u('uGlow'), uTint = u('uTint');

  const lift = STEP.map(() => new Spring(0, 0, 340, 21));
  const size = STEP.map(() => new Spring(DROP, DROP, 420, 24));
  const neck = STEP.map(() => new Spring(DROP, DROP, 520, 20));
  const joined = STEP.map(() => true);
  const swell = STEP.map(() => new Spring(0, 0, 300, 24));
  const glowY = new Spring(C.y, C.y, 230, 27);
  const glowOn = new Spring(0, 0, 200, 26);
  const gulp = [...STEP, 0].map(() => new Spring(0, 0, 420, 13));
  const squash = new Spring(1, 1, 700, 26);
  const turn = new Spring(0, 0, 340, 17);
  const all = [...lift, ...size, ...neck, ...swell, ...gulp, squash, turn, glowY, glowOn];

  let hoverWas = -1, wasOpen = false, clock = 0;
  const centre = (k) => { let y = C.y; for (let i = 0; i <= k; i++) y -= lift[i].x; return y; };
  const gapWas = STEP.map(() => -B);
  const later = [];
  let last = performance.now();
  const S = new Float32Array(3 * (N + 1)), NK = new Float32Array(3 * N);

  const step = (dt) => {
    if (st.open !== wasOpen) {
      wasOpen = st.open;
      later.length = 0;
      turn.to(st.open ? 45 : 0);
      if (st.open) {
        gulp[0].v -= 1.4;
        STEP.forEach((d, i) => later.push({ at: clock + i * STAGGER.open, run: () => { lift[i].to(d, 340, 21); size[i].to(B, 420, 24); } }));
        STEP.forEach((_, i) => later.push({ at: clock + i * STAGGER.open + RELEASE, run: () => { joined[i] = false; } }));
      } else {
        STEP.forEach((_, i) => later.push({ at: clock + (N - 1 - i) * STAGGER.close, run: () => { joined[i] = true; lift[i].to(0, 420, 32); size[i].to(DROP, 420, 32); } }));
      }
    }
    for (let i = later.length - 1; i >= 0; i--) {
      if (later[i].at <= clock) { later[i].run(); later.splice(i, 1); }
    }
    squash.to(st.down ? 0.9 : 1);
    swell.forEach((s, i) => s.to(st.hover === i ? 3 : 0));
    if (st.hover >= 0) {
      glowY.to(centre(st.hover));
      if (hoverWas < 0 && glowOn.x < 0.05) { glowY.x = glowY.t; glowY.v = 0; }
    }
    glowOn.to(st.hover >= 0 && st.open ? 1 : 0);
    hoverWas = st.hover;
    for (const sp of all) sp.step(dt);
    for (let i = 0; i < N; i++) {
      const rp = i === 0 ? R : size[i - 1].x, rc = size[i].x, D = lift[i].x, g = D - rp - rc, rm = Math.min(rp, rc);
      if (!joined[i]) neck[i].to(RELEASED, 150, 22);
      else neck[i].to(g <= 0 ? rm * Math.min(1, 0.5 + D / (2 * rm)) : Math.min(rm, NECK * Math.sqrt(GAP / g)), 520, 20);
      if (gapWas[i] > 0 && g <= 0 && !st.open) gulp[i].v += 2.2;
      gapWas[i] = g;
    }
    clock += dt;
  };

  const paint = () => {
    const r = cv.getBoundingClientRect();
    const scale = ((r.width || BOX.w) / BOX.w) * (window.devicePixelRatio || 1);
    const W = Math.round(BOX.w * scale), H = Math.round(BOX.h * scale);
    if (W > 0 && H > 0 && (cv.width !== W || cv.height !== H)) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const rb = R * squash.x * (1 + gulp[0].x * 0.05);
    S.set([C.x, C.y, rb], 0);
    let y = C.y, rp = rb;
    for (let i = 0; i < N; i++) {
      const yc = y - lift[i].x, rc = size[i].x * (1 + gulp[i + 1].x * 0.05) + swell[i].x;
      S.set([C.x, yc, rc], 3 * (i + 1));
      const inset = Math.min(i === 0 ? 14 : 10, lift[i].x / 2);
      NK.set([y - inset, yc + inset, Math.min(neck[i].x, rp, rc)], 3 * i);
      const el = items[i];
      if (el) {
        el.style.transform = \`translate3d(\${C.x}px, \${yc}px, 0)\`;
        el.toggleAttribute('data-shown', lift[i].t > 0 && lift[i].x > 0.6 * STEP[i]);
      }
      y = yc; rp = rc;
    }
    gl.uniform2f(uRes, cv.width, cv.height);
    gl.uniform1f(uScale, cv.width / BOX.w);
    gl.uniform3fv(uS, S);
    gl.uniform3fv(uN, NK);
    gl.uniform3f(uColor, FILL[0], FILL[1], FILL[2]);
    gl.uniform4f(uGlow, C.x, glowY.x, 30, Math.max(0, glowOn.x));
    gl.uniform3f(uTint, LIFT[0], LIFT[1], LIFT[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    mark.style.transform = \`rotate(\${turn.x}deg)\`;
    press.style.transform = \`scale(\${rb / R})\`;
  };

  const frame = (now) => {
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    while (dt > 1e-6) { const h = Math.min(dt, 1 / 240); step(h); dt -= h; }
    paint();
    requestAnimationFrame(frame);
  };
  paint();
  requestAnimationFrame(frame);
})();`;

  window.EXPLORE_COMPONENTS['liquid-plus'] = {
    title: 'Liquid plus',
    meta: 'Menus',
    cat: 'menus',
    spanWide: false,
    html: liquidHtml,
    css: liquidCss,
    js: liquidJs,
  };

  // =========================================================================
  // 5. Project card (Halcyon renewal)
  // =========================================================================
  const projectHtml = `<div class="ul-pc-root" data-still-init="1"></div>`;

  const projectCss = `.ul-pc-root, .ul-pc-root *, .ul-pc-root *::before, .ul-pc-root *::after { box-sizing: border-box; }
.ul-pc-root {
  --pc-ink: #111113;
  --pc-text: rgb(17 17 19 / .62);
  --pc-muted: rgb(17 17 19 / .46);
  --pc-faint: rgb(17 17 19 / .27);
  --pc-line: rgb(17 17 19 / .07);
  --pc-surface: #fff;
  --pc-tray: #f1f1f3;
  --pc-shadow: 0 0 0 .5px rgb(17 17 19 / .05), 0 1px 1.5px rgb(17 17 19 / .05), 0 3px 8px -4px rgb(17 17 19 / .07);
  --pc-focus: rgb(47 123 255 / .75);
  --pc-ease: cubic-bezier(.32, .72, 0, 1);
  --pc-time: 660ms;
  position: relative;
  width: calc(var(--pc-name, 102px) + var(--pc-label, 68px) + 106px);
  color: var(--pc-ink);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 13px;
  line-height: 20px;
  letter-spacing: -.005em;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
  transition: width var(--pc-time) var(--pc-ease);
}
.ul-pc-root[data-open] { width: 326px; }
:where(.ul-pc-root) button { margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; text-align: inherit; cursor: pointer; }
.ul-pc-root button:focus-visible { outline: 2px solid var(--pc-focus); outline-offset: 2px; }
:where(.ul-pc-root) svg { display: block; flex: none; }
.ul-pc-root b { font-weight: 500; color: var(--pc-ink); }

.ul-pc-root [data-tone="violet"] { --pc-tag: #7c3aed; --pc-tag-bg: rgb(139 92 246 / .12); }
.ul-pc-root [data-tone="amber"] { --pc-tag: #b45309; --pc-tag-bg: rgb(245 158 11 / .16); }
.ul-pc-root [data-tone="blue"] { --pc-tag: #2563eb; --pc-tag-bg: rgb(47 123 255 / .11); }
.ul-pc-root [data-tone="green"] { --pc-tag: #15803d; --pc-tag-bg: rgb(34 197 94 / .14); }

.ul-pc-tray { padding: 3px; border-radius: 22px; background: var(--pc-tray); transition: border-radius var(--pc-time) var(--pc-ease); }
.ul-pc-panel { border-radius: 19px; background: var(--pc-surface); box-shadow: var(--pc-shadow); transition: border-radius var(--pc-time) var(--pc-ease); }
.ul-pc-root[data-open] .ul-pc-tray { border-radius: 13px; }
.ul-pc-root[data-open] .ul-pc-panel { border-radius: 10px; }

.ul-pc-sizer { position: absolute; display: flex; visibility: hidden; pointer-events: none; font-size: 12px; line-height: 16px; font-weight: 500; white-space: nowrap; }

.ul-pc-fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows var(--pc-time) var(--pc-ease), opacity 340ms ease; }
.ul-pc-fold > * { min-height: 0; overflow: hidden; }
.ul-pc-wide { grid-template-columns: 320px; justify-content: center; overflow: clip; }
.ul-pc-root[data-open] .ul-pc-fold:not(.ul-pc-pick), .ul-pc-pick[data-open] { grid-template-rows: 1fr; opacity: 1; transition: grid-template-rows var(--pc-time) var(--pc-ease), opacity 480ms ease 140ms; }

.ul-pc-head { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; padding: 3px 9px 3px 3px; transition: padding var(--pc-time) var(--pc-ease); }
.ul-pc-root[data-open] .ul-pc-head { padding: 12px; }
.ul-pc-toggle { position: absolute; inset: 0; border-radius: inherit; }
.ul-pc-head > :not(.ul-pc-toggle) { position: relative; pointer-events: none; }
.ul-pc-root[data-open] :is(.ul-pc-status, .ul-pc-member, .ul-pc-slice) { pointer-events: auto; }

.ul-pc-ring { display: grid; flex: none; place-items: center; width: 32px; height: 32px; }
.ul-pc-ring > *, .ul-pc-spin > * { grid-area: 1 / 1; }
.ul-pc-spin { display: grid; place-items: center; }

.ul-pc-slice { cursor: pointer; transition: opacity 220ms ease; }
.ul-pc-slice[data-dim] { opacity: .3; }
.ul-pc-seg, .ul-pc-fill { fill: none; stroke: var(--pc-c); stroke-width: 3; stroke-linecap: round; }
.ul-pc-seg { stroke-opacity: .2; transition: stroke-opacity 220ms ease, stroke-width 240ms var(--pc-ease); }
.ul-pc-slice[data-hot] .ul-pc-seg { stroke-width: 4.25; stroke-opacity: .5; }
.ul-pc-fill { pointer-events: none; stroke-dasharray: 1 1; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset 360ms var(--pc-ease), opacity 100ms ease 260ms, stroke-width 240ms var(--pc-ease); }
.ul-pc-slice[data-done] .ul-pc-fill { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 560ms var(--pc-ease), opacity 0s, stroke-width 240ms var(--pc-ease); }
.ul-pc-slice[data-hot] .ul-pc-fill { stroke-width: 4.25; }
.ul-pc-slice[data-fresh] .ul-pc-fill { animation: ul-pc-swell 640ms var(--pc-ease); }
.ul-pc-spin svg { overflow: visible; }

.ul-pc-ring[data-cheer] .ul-pc-spin { animation: ul-pc-turn 1100ms cubic-bezier(.3, .1, .2, 1) 260ms both; }
.ul-pc-whole { width: 32px; height: 32px; border-radius: 50%; opacity: 0; pointer-events: none; mask: radial-gradient(circle, transparent 10.6px, #000 11.1px, #000 13.9px, transparent 14.4px); -webkit-mask: radial-gradient(circle, transparent 10.6px, #000 11.1px, #000 13.9px, transparent 14.4px); transition: opacity 260ms ease; }
.ul-pc-ring[data-all] .ul-pc-whole { opacity: 1; transition: opacity 620ms ease 460ms; }
.ul-pc-all { animation: ul-pc-pop 320ms var(--pc-ease) both; }
.ul-pc-all path { stroke: var(--pc-ink); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; animation: ul-pc-draw 460ms var(--pc-ease) 240ms both; }
.ul-pc-count { font-size: 12px; font-weight: 500; line-height: 1; font-variant-numeric: tabular-nums; animation: ul-pc-pop 320ms var(--pc-ease) both; }

.ul-pc-titles { display: grid; grid-template-columns: minmax(0, 1fr); flex: 1; min-width: 0; }
.ul-pc-name { overflow: hidden; font-weight: 500; white-space: nowrap; text-overflow: ellipsis; }

.ul-pc-status { display: inline-flex; flex: none; align-items: center; gap: 5px; height: 20px; margin-left: 4px; padding: 0 8px 0 7px; border-radius: 10px; background: var(--pc-tag-bg); font-size: 12px; line-height: 16px; font-weight: 500; color: var(--pc-tag); white-space: nowrap; transition: box-shadow 160ms, background-color 320ms ease, color 320ms ease, border-radius var(--pc-time) var(--pc-ease), padding var(--pc-time) var(--pc-ease); }
.ul-pc-root[data-open] .ul-pc-status { border-radius: 6px; padding: 0 6px 0 5px; }
.ul-pc-glyph { display: block; animation: ul-pc-pop 320ms var(--pc-ease) both; }
.ul-pc-words { display: grid; width: var(--pc-label, 68px); }
.ul-pc-root[data-ready] .ul-pc-words { transition: width 360ms var(--pc-ease); }
.ul-pc-root[data-open] .ul-pc-status:hover, .ul-pc-status[aria-expanded="true"] { box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--pc-tag) 38%, transparent); }

.ul-pc-people { display: flex; align-items: flex-end; height: 0; opacity: 0; transition: height var(--pc-time) var(--pc-ease), opacity 300ms ease; }
.ul-pc-root[data-open] .ul-pc-people { height: 21px; opacity: 1; transition: height var(--pc-time) var(--pc-ease), opacity 480ms ease 140ms; }
.ul-pc-member { border-radius: 50%; transition: transform 240ms var(--pc-ease), opacity 220ms ease; }
.ul-pc-member + .ul-pc-member { margin-left: -4px; }
.ul-pc-member[data-on] { z-index: 1; transform: scale(1.1); }
.ul-pc-member[data-off] { opacity: .4; }
.ul-pc-face { display: block; flex: none; width: 18px; height: 18px; border-radius: 50%; background: var(--pc-tray) 50% 24% / 132% no-repeat; box-shadow: 0 0 0 1.5px var(--pc-surface); pointer-events: none; transition: box-shadow 200ms; }
.ul-pc-member[aria-pressed="true"] .ul-pc-face { box-shadow: 0 0 0 1.5px var(--pc-surface), 0 0 0 2.5px var(--pc-focus); }

.ul-pc-body { padding: 0 12px; }
.ul-pc-clip { margin: 0 -12px; }
.ul-pc-options { display: flex; flex-wrap: wrap; gap: 3px; padding: 1px 12px 12px; }
.ul-pc-option { display: inline-flex; flex: none; align-items: center; gap: 4px; height: 24px; padding: 0 5px 0 4px; border-radius: 6px; background: var(--pc-tag-bg); font-size: 12px; line-height: 16px; font-weight: 500; color: var(--pc-tag); white-space: nowrap; transition: box-shadow 120ms ease-out, filter 120ms ease-out; }
.ul-pc-option:hover { box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--pc-tag) 30%, transparent); }
.ul-pc-option[aria-checked="true"] { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--pc-tag) 55%, transparent); }

.ul-pc-tasks { margin: 0; padding: 6px 0; border-top: .5px solid var(--pc-line); list-style: none; }
.ul-pc-task { display: flex; align-items: center; gap: 10px; width: calc(100% + 12px); height: 32px; margin: 0 -6px; padding: 0 6px; border-radius: 6px; transition: background-color 90ms ease-out, color 200ms, opacity 220ms; }
.ul-pc-task[data-dim] { opacity: .35; }
.ul-pc-task[aria-checked="true"] { color: var(--pc-muted); }
.ul-pc-text { position: relative; }
.ul-pc-text::after { content: ""; position: absolute; left: -1px; right: -1px; top: calc(50% + .5px); height: 1.25px; border-radius: 1px; background: var(--pc-c); opacity: 0; transform: scaleX(0); transform-origin: 0 50%; }
.ul-pc-task[data-fresh] .ul-pc-text::after { animation: ul-pc-strike 820ms var(--pc-ease) both; }
.ul-pc-label { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

.ul-pc-faces { display: flex; flex: none; }
.ul-pc-faces .ul-pc-face + .ul-pc-face { margin-left: -5px; }
.ul-pc-task .ul-pc-face { opacity: 0; transform: scale(.7); filter: blur(3px); transition: opacity 320ms ease, transform 420ms var(--pc-ease), filter 320ms ease; }
.ul-pc-task:is([data-hot], :focus-visible) .ul-pc-face { opacity: 1; transform: none; filter: none; transition: opacity 360ms ease, transform 520ms var(--pc-ease), filter 360ms ease; }
.ul-pc-task:is([data-hot], :focus-visible) .ul-pc-face + .ul-pc-face { transition-delay: 70ms; }

.ul-pc-task svg { overflow: visible; }
.ul-pc-circle { stroke: var(--pc-faint); stroke-width: 1.1; transition: stroke 160ms; }
.ul-pc-task[data-hot] .ul-pc-circle { stroke: var(--pc-c); }
.ul-pc-disc { fill: var(--pc-c); transform-origin: 8px 8px; transform: scale(0); transition: transform 240ms var(--pc-ease); }
.ul-pc-check { stroke: #fff; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 9; stroke-dashoffset: 9; transition: stroke-dashoffset 180ms ease; }
.ul-pc-task[aria-checked="true"] .ul-pc-disc { transform: scale(1); transition: transform 460ms cubic-bezier(.3, 1.55, .5, 1); }
.ul-pc-task[aria-checked="true"] .ul-pc-check { stroke-dashoffset: 0; transition: stroke-dashoffset 300ms var(--pc-ease) 110ms; }
.ul-pc-burst { fill: none; stroke: var(--pc-c); stroke-width: 1.5; opacity: 0; transform-origin: 8px 8px; }
.ul-pc-task[data-fresh] .ul-pc-burst { animation: ul-pc-burst 620ms var(--pc-ease) both; }
.ul-pc-spark { fill: var(--pc-c); opacity: 0; transform-origin: 8px 8px; }
.ul-pc-task[data-fresh] .ul-pc-spark { animation: ul-pc-spark 620ms cubic-bezier(.2, .7, .3, 1) 40ms both; }

.ul-pc-foot { display: flex; align-items: center; gap: 8px; height: 41px; padding: 1px 6px 0 12px; }
.ul-pc-caption { display: grid; flex: 1; min-width: 0; height: 32px; align-content: center; overflow: hidden; font-size: 12px; line-height: 16px; color: var(--pc-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
.ul-pc-swap > span, .ul-pc-words > span { grid-area: 1 / 1; justify-self: start; animation: ul-pc-rise 340ms var(--pc-ease) both; }
.ul-pc-swap > span[data-out], .ul-pc-words > span[data-out] { animation: ul-pc-leave 200ms ease-in both; }
.ul-pc-action { display: inline-flex; flex: none; align-items: center; gap: 4px; height: 28px; padding: 0 6px 0 8px; border-radius: 6px; font-weight: 500; transition: background-color 160ms; }
.ul-pc-action:hover { background: rgb(128 128 138 / .14); }
.ul-pc-action svg { transition: transform 220ms var(--pc-ease); }
.ul-pc-action:hover svg { transform: translateX(2px); }

.ul-pc-root [data-still] { animation: none; }

@keyframes ul-pc-swell { 45% { stroke-width: 4.7; } }
@keyframes ul-pc-turn { to { transform: rotate(360deg); } }
@keyframes ul-pc-strike { 0% { opacity: 1; transform: scaleX(0); } 42% { opacity: 1; transform: scaleX(1); } 68% { opacity: 1; transform: scaleX(1); } 100% { opacity: 0; transform: scaleX(1); } }
@keyframes ul-pc-burst { 0% { opacity: .6; transform: scale(.9); } 100% { opacity: 0; transform: scale(2.15); } }
@keyframes ul-pc-spark { 0% { opacity: 0; transform: rotate(var(--pc-turn)) translateY(-5px) scale(.5); } 25% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--pc-turn)) translateY(var(--pc-far)) scale(1); } }
@keyframes ul-pc-draw { from { stroke-dashoffset: 1; } }
@keyframes ul-pc-rise { from { opacity: 0; transform: translateY(6px); filter: blur(3px); } }
@keyframes ul-pc-leave { to { opacity: 0; transform: translateY(-6px); filter: blur(3px); } }
@keyframes ul-pc-pop { from { opacity: 0; transform: translateY(3px) scale(.8); filter: blur(3px); } }
@media (prefers-reduced-motion: reduce) {
  .ul-pc-root *, .ul-pc-root *::before, .ul-pc-root *::after { animation: none !important; transition: none !important; }
}`;

  const projectJs = `(() => {
  const roots = document.querySelectorAll('.ul-pc-root:not([data-pc-init])');
  const root = roots[roots.length - 1];
  if (!root) return;
  root.dataset.pcInit = '1';

  const STATUSES = [
    { id: 'lead', label: 'Lead', tone: 'violet' },
    { id: 'talks', label: 'Negotiating', tone: 'amber' },
    { id: 'legal', label: 'Legal', tone: 'blue' },
    { id: 'won', label: 'Won', tone: 'green' },
  ];
  const WON = 'won';
  const SPECTRUM = ['#2f7bff', '#8b5cf6', '#ec4899', '#f97316', '#f5a50b'];
  const RING = 32, RADIUS = 12.5, SHORT = 2.16;
  const OPEN_AFTER = 90, CLOSE_AFTER = 220, WIN_AFTER = 520, FOLD_AFTER = 1900;
  const SPARKS = [
    { turn: 8, far: 13.5, size: 1.15 }, { turn: 62, far: 11.5, size: .8 }, { turn: 113, far: 14, size: 1 },
    { turn: 168, far: 12, size: .85 }, { turn: 221, far: 13.5, size: 1.1 }, { turn: 274, far: 11.5, size: .8 },
    { turn: 322, far: 13, size: .95 },
  ];
  const MEMBERS = [
    { name: 'Maya', avatar: '/media/people/10.jpg' },
    { name: 'Leo', avatar: '/media/people/07.jpg' },
    { name: 'Ella', avatar: '/media/people/03.jpg' },
    { name: 'Nora', avatar: '/media/people/11.jpg' },
    { name: 'Dan', avatar: '/media/people/09.jpg' },
  ];
  const tasks = [
    { id: 'discovery', label: 'Discovery call', people: ['Maya'], assigned: '2w ago', done: true, finished: '9d ago' },
    { id: 'proposal', label: 'Pricing proposal', people: ['Leo', 'Ella'], assigned: '8d ago', done: true, finished: '4d ago' },
    { id: 'security', label: 'Security review', people: ['Ella'], assigned: '5d ago', done: true, finished: 'yesterday' },
    { id: 'redlines', label: 'Contract redlines', people: ['Nora', 'Dan'], assigned: '3d ago', done: false, finished: undefined },
    { id: 'signature', label: 'Signed order form', people: ['Dan'], assigned: 'yesterday', done: false, finished: undefined },
  ];

  function arc(at, of) {
    const pad = SHORT / RADIUS, turn = (Math.PI * 2) / of;
    const from = at * turn + pad, to = (at + 1) * turn - pad;
    const point = (a) => \`\${(RING / 2 + RADIUS * Math.sin(a)).toFixed(2)} \${(RING / 2 - RADIUS * Math.cos(a)).toFixed(2)}\`;
    return \`M \${point(from)} A \${RADIUS} \${RADIUS} 0 \${to - from > Math.PI ? 1 : 0} 1 \${point(to)}\`;
  }

  function statusIconHtml(tone) {
    let inner = '';
    if (tone === 'violet') inner = '<circle cx="6" cy="6" r="4.25" stroke-dasharray="1.7 1.64" />';
    else if (tone === 'amber') inner = '<circle cx="6" cy="6" r="4.25" /><path d="M6 3.5a2.5 2.5 0 0 1 0 5Z" fill="currentColor" stroke="none" />';
    else if (tone === 'blue') inner = '<path d="M1.2 6S3 2.9 6 2.9 10.8 6 10.8 6 9 9.1 6 9.1 1.2 6 1.2 6Z" /><circle cx="6" cy="6" r="1.3" fill="currentColor" stroke="none" />';
    else inner = '<circle cx="6" cy="6" r="4.25" /><path d="m4.2 6.1 1.3 1.3 2.4-2.6" />';
    return \`<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\${inner}</svg>\`;
  }

  const wholeGrad = \`conic-gradient(from \${180 / tasks.length}deg, \${[...tasks.map((_, at) => SPECTRUM[at % SPECTRUM.length]), SPECTRUM[0]].join(', ')})\`;
  const uid = 'pc-' + Math.random().toString(36).slice(2, 8);

  root.innerHTML = \`
    <span class="ul-pc-sizer" aria-hidden="true">\${STATUSES.map(o => \`<span data-id="\${o.id}">\${o.label}</span>\`).join('')}</span>
    <div class="ul-pc-tray">
      <div class="ul-pc-panel">
        <div class="ul-pc-head">
          <button type="button" class="ul-pc-toggle" aria-expanded="false" aria-controls="\${uid}" aria-label="Halcyon renewal: 3 of 5 closed, Negotiating"></button>
          <span class="ul-pc-ring">
            <span class="ul-pc-spin">
              <svg width="\${RING}" height="\${RING}" viewBox="0 0 \${RING} \${RING}" fill="none" aria-hidden="true">
                \${tasks.map((t, at) => \`
                  <g class="ul-pc-slice" data-task="\${t.id}" style="--pc-c:\${SPECTRUM[at % SPECTRUM.length]}">
                    <path class="ul-pc-seg" d="\${arc(at, tasks.length)}" />
                    <path class="ul-pc-fill" d="\${arc(at, tasks.length)}" pathLength="1" />
                  </g>\`).join('')}
              </svg>
              <span class="ul-pc-whole" style="background:\${wholeGrad}"></span>
            </span>
            <span class="ul-pc-count" data-still="">3</span>
          </span>
          <span class="ul-pc-titles">
            <span class="ul-pc-name"><span>Halcyon renewal</span></span>
            <span class="ul-pc-people">
              \${MEMBERS.map(m => \`<button type="button" class="ul-pc-member" aria-label="Only \${m.name}'s subtasks" aria-pressed="false" tabindex="-1" data-member="\${m.name}"><span class="ul-pc-face" style="background-image:url(\${m.avatar})"></span></button>\`).join('')}
            </span>
          </span>
          <button type="button" class="ul-pc-status" data-tone="amber" aria-expanded="false" tabindex="-1">
            <span class="ul-pc-glyph" data-still="">\${statusIconHtml('amber')}</span>
            <span class="ul-pc-words"><span data-still="">Negotiating</span></span>
          </button>
        </div>
        <div class="ul-pc-fold ul-pc-wide" data-fold-body inert>
          <div id="\${uid}" class="ul-pc-body">
            <div class="ul-pc-fold ul-pc-pick" inert>
              <div class="ul-pc-clip">
                <div class="ul-pc-options" role="radiogroup" aria-label="Stage">
                  \${STATUSES.map(o => \`<button type="button" role="radio" aria-checked="\${o.id === 'talks'}" class="ul-pc-option" data-tone="\${o.tone}" data-opt="\${o.id}">\${statusIconHtml(o.tone)}<span>\${o.label}</span></button>\`).join('')}
                </div>
              </div>
            </div>
            <ul class="ul-pc-tasks">
              \${tasks.map((t, at) => \`
                <li>
                  <button type="button" role="checkbox" aria-checked="\${!!t.done}" class="ul-pc-task" data-task="\${t.id}" style="--pc-c:\${SPECTRUM[at % SPECTRUM.length]}">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <circle class="ul-pc-circle" cx="8" cy="8" r="6.3" />
                      <circle class="ul-pc-burst" cx="8" cy="8" r="7" />
                      \${SPARKS.map(s => \`<circle class="ul-pc-spark" cx="8" cy="8" r="\${s.size}" style="--pc-turn:\${s.turn}deg;--pc-far:\${-s.far}px" />\`).join('')}
                      <circle class="ul-pc-disc" cx="8" cy="8" r="7" />
                      <path class="ul-pc-check" d="M5.15 8.25 7.05 10.1 10.8 6.1" />
                    </svg>
                    <span class="ul-pc-label"><span class="ul-pc-text">\${t.label}</span></span>
                    <span class="ul-pc-faces">\${t.people.map(p => { const m = MEMBERS.find(x => x.name === p); return m ? \`<span class="ul-pc-face" style="background-image:url(\${m.avatar})"></span>\` : ''; }).join('')}</span>
                  </button>
                </li>\`).join('')}
            </ul>
          </div>
        </div>
      </div>
      <div class="ul-pc-fold ul-pc-wide" data-fold-foot inert>
        <div>
          <div class="ul-pc-foot">
            <span class="ul-pc-caption ul-pc-swap" aria-live="polite"><span data-still=""></span></span>
            <button type="button" class="ul-pc-action">View deal<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6h7M6.5 3l3 3-3 3" /></svg></button>
          </div>
        </div>
      </div>
    </div>\`;

  let open = false, status = 'talks', before = null, picking = false;
  let hot = null, peek = null, pinned = null, fresh = null;
  let hoverTimer = 0, endingTimers = [], finger = false;
  let prevDone = 3, prevStatus = 'talks', prevCapKey = 'none', prevLeft = 2;

  const sizer = root.querySelector('.ul-pc-sizer');
  const nameSpan = root.querySelector('.ul-pc-name > span');
  const toggleBtn = root.querySelector('.ul-pc-toggle');
  const ringEl = root.querySelector('.ul-pc-ring');
  const statusBtn = root.querySelector('.ul-pc-status');
  const wordsEl = root.querySelector('.ul-pc-words');
  const foldBody = root.querySelector('[data-fold-body]');
  const foldPick = root.querySelector('.ul-pc-pick');
  const foldFoot = root.querySelector('[data-fold-foot]');
  const captionEl = root.querySelector('.ul-pc-caption');
  const sliceEls = Array.from(root.querySelectorAll('.ul-pc-slice'));
  const taskEls = Array.from(root.querySelectorAll('.ul-pc-task'));
  const memberEls = Array.from(root.querySelectorAll('.ul-pc-member'));
  const optionEls = Array.from(root.querySelectorAll('.ul-pc-option'));

  function fit() {
    const lbl = sizer.querySelector(\`[data-id="\${status}"]\`);
    if (nameSpan) root.style.setProperty('--pc-name', \`\${nameSpan.offsetWidth + 1}px\`);
    if (lbl) root.style.setProperty('--pc-label', \`\${lbl.offsetWidth + 1}px\`);
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  requestAnimationFrame(() => root.setAttribute('data-ready', ''));

  function swapIn(container, htmlText) {
    const cur = container.querySelector(':scope > span:not([data-out])');
    if (cur) {
      cur.setAttribute('data-out', '');
      cur.setAttribute('aria-hidden', 'true');
      cur.addEventListener('animationend', () => cur.remove(), { once: true });
    }
    const next = document.createElement('span');
    next.innerHTML = htmlText;
    container.appendChild(next);
  }

  function sync() {
    const done = tasks.filter(t => t.done).length, left = tasks.length - done;
    const current = STATUSES.find(o => o.id === status) || STATUSES[0];
    const filter = peek || pinned;

    root.toggleAttribute('data-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', \`Halcyon renewal: \${done} of \${tasks.length} closed, \${current.label}\`);
    foldBody.inert = !open;
    foldFoot.inert = !open;
    foldPick.toggleAttribute('data-open', picking);
    foldPick.inert = !picking;

    statusBtn.setAttribute('data-tone', current.tone);
    statusBtn.setAttribute('aria-expanded', String(picking));
    statusBtn.tabIndex = open ? 0 : -1;
    memberEls.forEach((m) => {
      const n = m.dataset.member;
      m.tabIndex = open ? 0 : -1;
      m.setAttribute('aria-pressed', String(pinned === n));
      m.toggleAttribute('data-on', filter === n);
      m.toggleAttribute('data-off', !!(filter && filter !== n));
    });

    ringEl.toggleAttribute('data-all', left === 0);
    ringEl.toggleAttribute('data-cheer', !!(fresh && left === 0));

    if (done !== prevDone || (left === 0) !== (prevLeft === 0)) {
      const oldInd = ringEl.querySelector(':scope > .ul-pc-count, :scope > .ul-pc-all');
      if (oldInd) oldInd.remove();
      if (left > 0) {
        const c = document.createElement('span');
        c.className = 'ul-pc-count';
        c.textContent = String(done);
        ringEl.appendChild(c);
      } else {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'ul-pc-all');
        svg.setAttribute('width', '14');
        svg.setAttribute('height', '14');
        svg.setAttribute('viewBox', '0 0 14 14');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = '<path d="M3.3 7.4 5.9 9.9 10.7 4.5" pathLength="1" />';
        ringEl.appendChild(svg);
      }
      prevDone = done;
      prevLeft = left;
    }

    if (status !== prevStatus) {
      prevStatus = status;
      const oldGlyph = statusBtn.querySelector('.ul-pc-glyph');
      if (oldGlyph) oldGlyph.remove();
      const g = document.createElement('span');
      g.className = 'ul-pc-glyph';
      g.innerHTML = statusIconHtml(current.tone);
      statusBtn.insertBefore(g, wordsEl);
      swapIn(wordsEl, current.label);
      fit();
    }

    optionEls.forEach((opt) => {
      opt.setAttribute('aria-checked', String(opt.dataset.opt === status));
    });

    tasks.forEach((t, i) => {
      const owns = !!(t.people && filter && t.people.includes(filter));
      const dim = !!(filter && !owns);
      const isHot = hot === t.id;
      const isFresh = fresh === t.id;
      const sEl = sliceEls[i], tEl = taskEls[i];
      if (sEl) {
        sEl.toggleAttribute('data-done', !!t.done);
        sEl.toggleAttribute('data-hot', isHot);
        sEl.toggleAttribute('data-dim', dim);
        sEl.toggleAttribute('data-fresh', isFresh);
      }
      if (tEl) {
        tEl.setAttribute('aria-checked', String(!!t.done));
        tEl.toggleAttribute('data-hot', isHot);
        tEl.toggleAttribute('data-dim', dim);
        tEl.toggleAttribute('data-fresh', isFresh);
      }
    });

    const hotTask = tasks.find(t => t.id === hot);
    let capKey = 'none', capHtml = '';
    if (hotTask && hotTask.people && hotTask.people.length) {
      const when = hotTask.done ? hotTask.finished : hotTask.assigned;
      const names = hotTask.people.map((p, idx) => (idx ? ' and ' : '') + '<b>' + p + '</b>').join('');
      capKey = \`task-\${hotTask.id}-\${hotTask.done ? 'done' : 'open'}\`;
      capHtml = \`\${names} \${hotTask.done ? 'closed this' : 'took this on'}\${when ? ' ' + when : ''}\`;
    } else if (filter) {
      const theirs = tasks.filter(t => t.people && t.people.includes(filter));
      capKey = \`person-\${filter}\`;
      capHtml = \`<b>\${filter}</b> · \${theirs.filter(t => t.done).length} of \${theirs.length} closed\`;
    } else {
      capKey = left ? 'none' : 'all';
      capHtml = left ? '' : \`All \${tasks.length} closed\`;
    }
    if (capKey !== prevCapKey) {
      prevCapKey = capKey;
      swapIn(captionEl, capHtml);
    }
  }

  function laterOpen(next, wait) {
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      open = next;
      if (!next) picking = false;
      sync();
    }, wait);
  }

  function tick(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const left = tasks.filter(t => !t.done).length;
    endingTimers.forEach(clearTimeout);
    endingTimers = [];
    fresh = task.done ? null : id;
    task.done = !task.done;
    task.finished = task.done ? 'just now' : undefined;
    if (!task.done) {
      if (before !== null) { status = before; before = null; }
    } else if (left === 1) {
      const was = status;
      endingTimers.push(
        setTimeout(() => { if (was !== WON) { before = was; status = WON; } picking = false; sync(); }, WIN_AFTER),
        setTimeout(() => { clearTimeout(hoverTimer); hot = null; peek = null; open = false; sync(); }, FOLD_AFTER)
      );
    }
    sync();
  }

  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') laterOpen(true, OPEN_AFTER); });
  root.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    hot = null; peek = null; sync();
    laterOpen(false, CLOSE_AFTER);
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    if (picking) picking = false; else open = false;
    sync();
  });

  toggleBtn.addEventListener('pointerdown', (e) => { finger = e.pointerType !== 'mouse'; });
  toggleBtn.addEventListener('click', (e) => {
    if (e.detail !== 0 && !finger && open) return;
    clearTimeout(hoverTimer);
    open = !open; picking = false;
    sync();
  });
  statusBtn.addEventListener('click', () => { picking = !picking; sync(); });

  optionEls.forEach((opt) => {
    opt.addEventListener('click', () => {
      status = opt.dataset.opt;
      before = null;
      picking = false;
      sync();
    });
  });

  memberEls.forEach((m) => {
    const name = m.dataset.member;
    m.addEventListener('pointerenter', () => { peek = name; sync(); });
    m.addEventListener('pointerleave', () => { peek = null; sync(); });
    m.addEventListener('focus', () => { peek = name; sync(); });
    m.addEventListener('blur', () => { peek = null; sync(); });
    m.addEventListener('click', () => { pinned = pinned === name ? null : name; sync(); });
  });

  sliceEls.forEach((s) => {
    const id = s.dataset.task;
    s.addEventListener('pointerenter', () => { hot = id; sync(); });
    s.addEventListener('pointerleave', () => { hot = null; sync(); });
    s.addEventListener('click', () => tick(id));
  });

  taskEls.forEach((t) => {
    const id = t.dataset.task;
    t.addEventListener('pointerenter', () => { hot = id; sync(); });
    t.addEventListener('pointerleave', () => { hot = null; sync(); });
    t.addEventListener('focus', () => { hot = id; sync(); });
    t.addEventListener('blur', () => { hot = null; sync(); });
    t.addEventListener('click', () => tick(id));
  });

  sync();
})();`;

  window.EXPLORE_COMPONENTS.project = {
    title: 'Project card',
    meta: 'Cards',
    cat: 'cards',
    spanWide: false,
    html: projectHtml,
    css: projectCss,
    js: projectJs,
  };

  // =========================================================================
  // 8. Delete pill (ConfirmMorph — hold-to-confirm + async + undo)
  // =========================================================================
  const deleteHtml = `<div class="ul-cm-root" data-state="idle" data-mode="hold">
  <div class="ul-cm-surface"></div>
</div>`;

  const deleteCss = `.ul-cm-root {
  --cm-fg: oklch(15% 0 0);
  --cm-fg-2: oklch(46% 0 0);
  --cm-fg-3: oklch(59% 0 0);
  --cm-surface: #fff;
  --cm-edge: oklch(93.5% 0 0);
  --cm-edge-soft: oklch(96.5% 0 0);
  --cm-danger: oklch(53% .18 10);
  --cm-success: oklch(50% .12 162);
  --cm-line: oklch(62% 0 0);
  --cm-ease: cubic-bezier(.22, 1, .36, 1);
  --cm-grow: linear(0, 0.0311, 0.1043, 0.1978, 0.2976, 0.3955, 0.4867, 0.5688, 0.641, 0.7032, 0.7562, 0.8009, 0.8381, 0.8688, 0.8942, 0.9149, 0.9317, 0.9454, 0.9564, 0.9653, 0.9724, 0.9781, 0.9826, 0.9863, 0.9892, 0.9914, 0.9933, 0.9947, 0.9958, 0.9967, 0.9974, 0.998, 0.9984, 0.9988, 0.999, 0.9992, 0.9994, 0.9995, 0.9996, 0.9997, 0.9998, 0.9998, 0.9999, 0.9999, 1);
  --cm-grow-ms: 642ms;
  --cm-shrink: linear(0, 0.0311, 0.1043, 0.1978, 0.2976, 0.3955, 0.4867, 0.5688, 0.641, 0.7032, 0.7562, 0.8009, 0.8381, 0.8688, 0.8942, 0.9149, 0.9317, 0.9454, 0.9564, 0.9653, 0.9724, 0.9781, 0.9826, 0.9863, 0.9892, 0.9914, 0.9933, 0.9947, 0.9958, 0.9967, 0.9974, 0.998, 0.9984, 0.9988, 0.999, 0.9992, 0.9994, 0.9995, 0.9996, 0.9997, 0.9998, 0.9998, 0.9999, 0.9999, 1);
  --cm-shrink-ms: 550ms;
  --cm-quick: linear(0, 0.0446, 0.1443, 0.2642, 0.3849, 0.4963, 0.594, 0.6768, 0.7452, 0.8009, 0.8454, 0.8807, 0.9084, 0.93, 0.9467, 0.9596, 0.9694, 0.9769, 0.9826, 0.987, 0.9902, 0.9927, 0.9946, 0.9959, 0.997, 0.9978, 0.9983, 0.9988, 0.9991, 0.9993, 0.9995, 0.9996, 0.9997, 0.9998, 0.9999, 0.9999, 1);
  --cm-quick-ms: 458ms;
  --cm-bounce: linear(0, 0.0183, 0.066, 0.1338, 0.2142, 0.3009, 0.3895, 0.4762, 0.5586, 0.6348, 0.704, 0.7654, 0.819, 0.8649, 0.9036, 0.9356, 0.9614, 0.9819, 0.9977, 1.0094, 1.0178, 1.0233, 1.0266, 1.0282, 1.0283, 1.0274, 1.0258, 1.0237, 1.0213, 1.0188, 1.0163, 1.0139, 1.0116, 1.0096, 1.0077, 1.006, 1.0046, 1.0034, 1.0024, 1.0015, 1.0008, 1.0003, 0.9999, 0.9996, 1);
  --cm-lead: 0ms;
  --cm-press: -16.667ms;
  position: relative;
  display: inline-flex;
  min-width: 0;
  max-width: 100%;
  vertical-align: middle;
  color: var(--cm-fg);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 13px;
  letter-spacing: -.01em;
  line-height: 20px;
  -webkit-tap-highlight-color: transparent;
}
.ul-cm-root[data-lead] { --cm-lead: -16.667ms; }
.ul-cm-root, .ul-cm-root :focus { outline: none; }

.ul-cm-surface {
  position: relative;
  display: flex;
  height: 32px;
  max-width: 100%;
  justify-content: flex-start;
  overflow: clip;
  border-radius: 999px;
  background: var(--cm-surface);
  box-shadow: 0 1px 2px oklch(0% 0 0 / .035);
  transition: width var(--cm-shrink-ms) var(--cm-shrink) var(--cm-lead), transform .15s var(--cm-ease), box-shadow .2s var(--cm-ease);
}
.ul-cm-surface[data-grow] { transition-duration: var(--cm-grow-ms), .15s, .2s; transition-timing-function: var(--cm-grow), var(--cm-ease), var(--cm-ease); }
.ul-cm-root[data-state="done"] .ul-cm-surface { transition-duration: 466ms, .15s, .2s; transition-timing-function: var(--cm-bounce), var(--cm-ease), var(--cm-ease); }
.ul-cm-surface::after {
  content: "";
  position: absolute;
  inset: 0;
  border: 1px solid var(--cm-edge);
  border-radius: inherit;
  pointer-events: none;
  transition: border-color .2s var(--cm-ease);
}

.ul-cm-face { display: flex; flex: none; height: 100%; align-items: center; gap: 2px; padding: 0 4px; white-space: nowrap; }
.ul-cm-face[data-face="idle"] { padding: 0; }
.ul-cm-face[data-leaving] {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  animation: ul-cm-out 100ms var(--cm-ease) var(--cm-lead) both;
}
.ul-cm-face[data-enter] .ul-cm-part { animation: ul-cm-in 180ms cubic-bezier(.16, 1, .3, 1) calc(30ms + var(--cm-lead)) backwards; }
@keyframes ul-cm-out { to { opacity: 0; } }
@keyframes ul-cm-in { from { opacity: 0; filter: blur(2px); } }

.ul-cm-root[data-state="done"] .ul-cm-face[data-leaving] { animation: ul-cm-out .12s ease-in var(--cm-lead) both, ul-cm-blur-out .14s ease-in var(--cm-lead) both, ul-cm-shrink-out .16s ease-in var(--cm-lead) both; }
.ul-cm-face[data-face="done"][data-enter] { animation: ul-cm-settle .24s cubic-bezier(.45, 0, .55, 1) calc(90ms + var(--cm-lead)) backwards, ul-cm-slide .3s var(--cm-ease) calc(90ms + var(--cm-lead)) backwards; }
.ul-cm-face[data-face="done"][data-enter] .ul-cm-part { animation: ul-cm-rise .2s var(--cm-ease) var(--cm-lead) backwards; }
@keyframes ul-cm-blur-out { to { filter: blur(6px); } }
@keyframes ul-cm-shrink-out { to { scale: .94; translate: 6px 0; } }
@keyframes ul-cm-settle { from { opacity: 0; filter: blur(6px); scale: .94; } }
@keyframes ul-cm-slide { from { translate: -6px 0; } }
@keyframes ul-cm-rise { from { opacity: 0; filter: blur(6px); translate: 0 5px; } }

.ul-cm-part, .ul-cm-trigger { display: inline-flex; height: 100%; align-items: center; }
.ul-cm-part { filter: blur(0); }

.ul-cm-trigger {
  gap: 8px;
  padding: 0 16px 0 14px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--cm-fg);
  font: inherit;
  font-weight: 500;
  letter-spacing: inherit;
  cursor: pointer;
  transition: background-color .15s var(--cm-ease), color .15s var(--cm-ease);
}
.ul-cm-trigger:active:not(:disabled) { background: color-mix(in oklab, var(--cm-fg) 9%, transparent); transition-duration: 0s; }
.ul-cm-trigger:focus-visible { background: color-mix(in oklab, var(--cm-fg) 6%, transparent); }

.ul-cm-icon { display: grid; width: 16px; height: 16px; place-items: center; color: var(--cm-fg-2); }
.ul-cm-icon > svg { width: 16px; height: 16px; }
.ul-cm-prompt { position: relative; max-width: 16rem; overflow: hidden; padding: 0 8px 0 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
.ul-cm-prompt > span { overflow: hidden; text-overflow: ellipsis; }

.ul-cm-confirm, .ul-cm-secondary {
  position: relative;
  display: inline-grid;
  flex: none;
  height: 24px;
  place-items: center;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 500;
  letter-spacing: inherit;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color .15s var(--cm-ease), color .15s var(--cm-ease), transform .15s var(--cm-ease);
}
.ul-cm-secondary { background: transparent; color: var(--cm-fg-2); }
.ul-cm-face[data-face="done"] .ul-cm-secondary { color: var(--cm-fg); }
.ul-cm-secondary:focus-visible { background: color-mix(in oklab, var(--cm-fg) 8%, transparent); color: var(--cm-fg); }
.ul-cm-secondary:disabled { opacity: .45; cursor: not-allowed; }
.ul-cm-secondary:active:not(:disabled) { background: color-mix(in oklab, var(--cm-fg) 11%, transparent); color: var(--cm-fg); transition-duration: 0s, 0s, .15s; }

.ul-cm-confirm { overflow: clip; background: color-mix(in oklab, var(--cm-danger) 13%, transparent); color: var(--cm-danger); user-select: none; }
.ul-cm-confirm:focus-visible { background: color-mix(in oklab, var(--cm-danger) 20%, transparent); }
.ul-cm-confirm:active:not([data-busy]), .ul-cm-confirm[data-holding] { background: color-mix(in oklab, var(--cm-danger) 22%, transparent); transition-duration: 0s, 0s, .15s; }
.ul-cm-confirm[data-busy] { cursor: progress; }

.ul-cm-confirmLabel { grid-area: 1 / 1; transition: opacity .15s var(--cm-ease), scale .2s var(--cm-ease); }
.ul-cm-working {
  grid-area: 1 / 1;
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  opacity: 0;
  scale: .6;
  transition: opacity .15s var(--cm-ease), scale var(--cm-quick-ms) var(--cm-quick);
}
.ul-cm-confirm[data-busy] .ul-cm-confirmLabel { opacity: 0; scale: .94; }
.ul-cm-confirm[data-busy] .ul-cm-working { opacity: 1; scale: 1; animation: ul-cm-spin .7s linear infinite; }

.ul-cm-fill {
  position: absolute;
  inset: 0;
  display: inline-grid;
  place-items: center;
  background: var(--cm-danger);
  color: var(--cm-surface);
  pointer-events: none;
  clip-path: inset(0 100% 0 0 round 999px);
}
.ul-cm-confirm[data-holding] .ul-cm-fill { animation: ul-cm-hold var(--cm-hold) linear var(--cm-press) both; }
.ul-cm-confirm[data-releasing] .ul-cm-fill { animation: ul-cm-release var(--cm-quick-ms) var(--cm-quick) var(--cm-press) backwards; }
@keyframes ul-cm-hold { to { clip-path: inset(0 0 0 0 round 999px); } }
@keyframes ul-cm-release { from { clip-path: inset(0 var(--cm-held, 100%) 0 0 round 999px); } }

.ul-cm-status { gap: 8px; padding: 0 10px 0 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
.ul-cm-status > svg { flex: none; }
.ul-cm-face[data-face="done"]:not(:has(.ul-cm-secondary)) .ul-cm-status { padding-right: 14px; }
@keyframes ul-cm-spin { to { rotate: 360deg; } }

.ul-cm-check { width: 18px; height: 18px; }
.ul-cm-checkDisc { fill: var(--cm-success); transform-box: fill-box; transform-origin: 50% 50%; }
.ul-cm-checkTick { stroke: var(--cm-surface); stroke-dasharray: 1 1; }
.ul-cm-face[data-enter] .ul-cm-checkDisc { animation: ul-cm-disc-fade 100ms ease-out var(--cm-lead) backwards, ul-cm-disc-grow var(--cm-quick-ms) var(--cm-quick) var(--cm-lead) backwards; }
.ul-cm-face[data-enter] .ul-cm-checkTick { animation: ul-cm-tick 200ms cubic-bezier(.16, 1, .3, 1) calc(60ms + var(--cm-lead)) backwards; }
@keyframes ul-cm-disc-fade { from { opacity: 0; } }
@keyframes ul-cm-disc-grow { from { transform: scale(.7); } }
@keyframes ul-cm-tick { from { stroke-dasharray: 0 1; } }

@media (hover: hover) and (pointer: fine) {
  .ul-cm-trigger:hover:not(:disabled):not(:active) { background: color-mix(in oklab, var(--cm-fg) 5%, transparent); }
  .ul-cm-secondary:hover:not(:active):not(:disabled) { background: color-mix(in oklab, var(--cm-fg) 7%, transparent); color: var(--cm-fg); }
  .ul-cm-confirm:hover:not(:active):not([data-holding]):not([data-busy]) { background: color-mix(in oklab, var(--cm-danger) 18%, transparent); }
}
@media (prefers-reduced-motion: no-preference) {
  .ul-cm-root[data-state="idle"]:has(.ul-cm-trigger:active:not(:disabled)) .ul-cm-surface { transform: scale(.97); }
  .ul-cm-confirm:active:not([data-busy]), .ul-cm-confirm[data-holding]:not([data-busy]), .ul-cm-secondary:active:not(:disabled) { transform: scale(.96); }
}
@media (prefers-reduced-motion: reduce) {
  .ul-cm-confirm, .ul-cm-secondary, .ul-cm-surface, .ul-cm-surface::after, .ul-cm-trigger { transition-duration: 0s; }
  .ul-cm-face[data-enter] .ul-cm-part, .ul-cm-face[data-leaving], .ul-cm-face[data-enter] .ul-cm-checkDisc, .ul-cm-face[data-enter] .ul-cm-checkTick, .ul-cm-confirm[data-releasing] .ul-cm-fill, .ul-cm-root[data-state="done"] .ul-cm-face[data-leaving], .ul-cm-face[data-face="done"][data-enter] { animation-duration: 0s; animation-delay: 0s; }
  .ul-cm-confirm[data-holding] .ul-cm-fill { animation-timing-function: step-end; }
}`;

  const deleteJs = `(() => {
  const roots = document.querySelectorAll('.ul-cm-root:not([data-cm-init])');
  const root = roots[roots.length - 1];
  if (!root) return;
  root.dataset.cmInit = '1';

  const surface = root.querySelector('.ul-cm-surface');
  const HOLD_MS = 1000;
  const TRASH_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
  const CHECK_SVG = '<svg class="ul-cm-check" viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle class="ul-cm-checkDisc" cx="9" cy="9" r="8"/><path class="ul-cm-checkTick" d="M5.75 9.25L8 11.5L12.5 6.75" pathLength="1" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  let state = 'idle';
  let busy = false;
  let holding = false;
  let releasing = false;
  let undoing = false;
  let lastWidth = null;
  let holdTimer = 0;
  let releaseTimer = 0;
  let holdStartedAt = 0;

  function faceWidth(face) {
    if (!face) return null;
    const raw = parseFloat(getComputedStyle(face).width);
    return Number.isFinite(raw) ? raw : null;
  }

  function makeFace(faceName, enter) {
    const face = document.createElement('div');
    face.className = 'ul-cm-face';
    face.dataset.face = faceName;
    if (enter) face.setAttribute('data-enter', '');

    if (faceName === 'idle') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ul-cm-trigger';
      btn.innerHTML = \`<span class="ul-cm-icon">\${TRASH_SVG}</span><span>Delete project</span>\`;
      btn.addEventListener('click', () => transitionTo('confirm', true));
      face.appendChild(btn);
    } else if (faceName === 'confirm') {
      const prompt = document.createElement('span');
      prompt.className = 'ul-cm-part ul-cm-prompt';
      prompt.innerHTML = '<span>Delete project?</span>';

      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'ul-cm-part ul-cm-secondary';
      cancel.textContent = 'Cancel';
      cancel.addEventListener('click', () => {
        if (busy) return;
        clearHold();
        transitionTo('idle', true);
      });

      const confirm = document.createElement('button');
      confirm.type = 'button';
      confirm.className = 'ul-cm-part ul-cm-confirm';
      confirm.style.setProperty('--cm-hold', HOLD_MS + 'ms');
      confirm.innerHTML = \`
        <span class="ul-cm-confirmLabel">Hold to confirm</span>
        <span class="ul-cm-fill" aria-hidden="true"><span>Hold to confirm</span></span>
        <span class="ul-cm-working" aria-hidden="true"></span>\`;

      const startHold = () => {
        if (busy || holding) return;
        holding = true;
        releasing = false;
        clearTimeout(releaseTimer);
        holdStartedAt = performance.now();
        confirm.removeAttribute('data-releasing');
        confirm.setAttribute('data-holding', '');
        holdTimer = setTimeout(() => {
          holding = false;
          confirm.removeAttribute('data-holding');
          runConfirm(confirm, cancel);
        }, HOLD_MS);
      };

      const stopHold = () => {
        if (!holding) return;
        clearTimeout(holdTimer);
        const pct = Math.min(1, Math.max(0, (performance.now() - holdStartedAt) / HOLD_MS));
        holding = false;
        confirm.removeAttribute('data-holding');
        if (pct > 0) {
          releasing = true;
          confirm.style.setProperty('--cm-held', ((1 - pct) * 100).toFixed(2) + '%');
          confirm.setAttribute('data-releasing', '');
          releaseTimer = setTimeout(() => {
            releasing = false;
            confirm.removeAttribute('data-releasing');
          }, 458);
        }
      };

      confirm.addEventListener('pointerdown', (e) => { if (e.button === 0) startHold(); });
      confirm.addEventListener('pointerup', stopHold);
      confirm.addEventListener('pointerleave', stopHold);
      confirm.addEventListener('pointercancel', stopHold);
      confirm.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      });
      confirm.addEventListener('keyup', (e) => {
        if (e.key === ' ' || e.key === 'Enter') stopHold();
      });
      confirm.addEventListener('click', (e) => e.preventDefault());

      face.append(prompt, cancel, confirm);
    } else if (faceName === 'done') {
      const status = document.createElement('span');
      status.className = 'ul-cm-part ul-cm-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      status.innerHTML = \`\${CHECK_SVG}<span>Deleted</span>\`;

      const undo = document.createElement('button');
      undo.type = 'button';
      undo.className = 'ul-cm-part ul-cm-secondary';
      undo.textContent = 'Undo';
      undo.addEventListener('click', () => {
        if (undoing) return;
        undoing = true;
        undo.disabled = true;
        setTimeout(() => {
          undoing = false;
          transitionTo('idle', true);
        }, 500);
      });
      face.append(status, undo);
    }

    return face;
  }

  function clearHold() {
    clearTimeout(holdTimer);
    clearTimeout(releaseTimer);
    holding = false;
    releasing = false;
  }

  function runConfirm(confirmBtn, cancelBtn) {
    busy = true;
    confirmBtn.setAttribute('data-busy', '');
    cancelBtn.disabled = true;
    setTimeout(() => {
      busy = false;
      transitionTo('done', false);
    }, 900);
  }

  function transitionTo(nextState, fromPress) {
    const oldFace = surface.querySelector('.ul-cm-face:not([data-leaving])');
    if (oldFace) {
      oldFace.setAttribute('data-leaving', '');
      oldFace.setAttribute('aria-hidden', 'true');
      setTimeout(() => oldFace.remove(), 220);
    }

    if (fromPress) root.setAttribute('data-lead', '');
    else root.removeAttribute('data-lead');

    state = nextState;
    root.dataset.state = nextState;

    const nextFace = makeFace(nextState, true);
    surface.appendChild(nextFace);

    const nextW = faceWidth(nextFace);
    if (nextW != null) {
      if (lastWidth != null && nextW > lastWidth) surface.setAttribute('data-grow', '');
      else surface.removeAttribute('data-grow');
      surface.style.width = nextW + 'px';
      lastWidth = nextW;
    }

    if (nextState === 'confirm') {
      const cBtn = nextFace.querySelector('.ul-cm-confirm');
      requestAnimationFrame(() => cBtn && cBtn.focus({ preventScroll: true }));
    } else if (nextState === 'idle') {
      const tBtn = nextFace.querySelector('.ul-cm-trigger');
      requestAnimationFrame(() => tBtn && tBtn.focus({ preventScroll: true }));
    }
  }

  const initialFace = makeFace('idle', false);
  surface.appendChild(initialFace);
  lastWidth = faceWidth(initialFace);
  if (lastWidth != null) surface.style.width = lastWidth + 'px';

  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => {
      const active = surface.querySelector('.ul-cm-face:not([data-leaving])');
      const w = faceWidth(active);
      if (w != null) {
        surface.style.width = w + 'px';
        lastWidth = w;
      }
    });
    ro.observe(surface);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state === 'confirm' && !busy) {
      clearHold();
      transitionTo('idle', false);
    }
  });
})();`;

  window.EXPLORE_COMPONENTS.delete = {
    title: 'Delete pill',
    meta: 'Buttons',
    cat: 'buttons',
    spanWide: false,
    html: deleteHtml,
    css: deleteCss,
    js: deleteJs,
  };
})();
