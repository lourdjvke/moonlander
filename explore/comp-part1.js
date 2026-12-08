window.EXPLORE_COMPONENTS = window.EXPLORE_COMPONENTS || {};

window.EXPLORE_COMPONENTS['glow'] = {
  title: 'Glow button',
  meta: 'Buttons · Pointer aura & 5 palette cycle',
  cat: 'buttons',
  spanWide: false,
  html: `<span class="ul-glow-widget">
  <span class="ul-glow-wrap">
    <span class="ul-glow-aura" aria-hidden="true"></span>
    <button type="button" class="ul-glow-button">
      <span class="ul-glow-fill" aria-hidden="true"></span>
      <span class="ul-glow-label">Join waitlist</span>
    </button>
  </span>
</span>`,
  css: `@property --gj-1 { syntax: "<color>"; inherits: true; initial-value: #ffe052; }
@property --gj-2 { syntax: "<color>"; inherits: true; initial-value: #ff9429; }
@property --gj-3 { syntax: "<color>"; inherits: true; initial-value: #ff3342; }
@property --gj-4 { syntax: "<color>"; inherits: true; initial-value: #ff47a8; }
@property --gj-ink { syntax: "<color>"; inherits: true; initial-value: #2b1700; }

.ul-glow-widget {
  display: inline-flex;
  font-family: "Inter Tight", ui-sans-serif, system-ui, sans-serif;
  transition: --gj-1 .55s ease, --gj-2 .55s ease, --gj-3 .55s ease, --gj-4 .55s ease, --gj-ink .55s ease;
}
.ul-glow-wrap { position: relative; display: inline-flex; }
.ul-glow-aura {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0;
  height: 0;
  filter: blur(9px) saturate(1.6);
  opacity: var(--lit, 0);
  mix-blend-mode: multiply;
  pointer-events: none;
}
.ul-glow-aura i {
  position: absolute;
  left: 0;
  top: 0;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--c), color-mix(in srgb, var(--c) 55%, transparent) 55%, transparent);
  will-change: transform;
}
.ul-glow-aura i[data-pale] { --c: var(--gj-3); }
.ul-glow-button {
  --cta: #0f0f0f;
  --word: #fff;
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  background: color-mix(in oklch, var(--cta), var(--gj-2) calc(var(--lit, 0) * 100%));
  font: inherit;
  font-size: 15px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 0 calc(var(--lit, 0) * 10px) calc(var(--lit, 0) * 1px) color-mix(in srgb, var(--gj-2) calc(var(--lit, 0) * 90%), transparent);
}
.ul-glow-button:active { transform: scale(.97); }
.ul-glow-button:focus-visible { outline: 3px solid color-mix(in oklab, #111113 22%, transparent); }
.ul-glow-fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  opacity: var(--lit, 0);
  pointer-events: none;
  background: radial-gradient(120% 220% at var(--x, 50%) var(--y, 50%), var(--gj-1) 0%, color-mix(in oklch, var(--gj-1), var(--gj-2)) 34%, var(--gj-2) 62%, var(--gj-3) 100%);
  box-shadow: inset 0 0 4px 1px color-mix(in srgb, var(--gj-4) 75%, transparent), inset 0 0 10px 2px color-mix(in srgb, var(--gj-3) 55%, transparent);
}
.ul-glow-label { position: relative; color: color-mix(in oklch, var(--word), var(--gj-ink) calc(var(--lit, 0) * 100%)); }`,
  js: `(() => {
  const PALETTES = [
    { colors: ["#ffe052", "#ff9429", "#ff3342", "#ff47a8"], ink: "#2b1700" },
    { colors: ["#f7f08f", "#86f5cf", "#8aa8ff", "#ff7fd1"], ink: "#1b1440" },
    { colors: ["#ffd60a", "#34c759", "#00c7ff", "#9b3dff"], ink: "#101010" },
    { colors: ["#ffffff", "#b3cbff", "#5373f0", "#26357f"], ink: "#0d1640" },
    { colors: ["#effff4", "#69f0ae", "#00b8d4", "#8a5cff"], ink: "#062a2a" }
  ];
  const SIZE = 0.42;
  const PATCHES = [
    { x: -74, y: -16, r: 86, c: 1, far: 20, speed: .9, phase: 0, pull: 30 },
    { x: 62, y: -28, r: 78, c: 2, far: 26, speed: 1.3, phase: 1.9, pull: 18 },
    { x: -28, y: 34, r: 104, c: 3, far: 16, speed: .7, phase: 3.4, pull: 40 },
    { x: 92, y: 20, r: 96, c: 4, far: 24, speed: 1.1, phase: 5.1, pull: 26 },
    { x: 4, y: -8, r: 66, c: 1, far: 12, speed: 1.6, phase: 2.6, pull: 46 },
    { x: -108, y: 14, r: 88, c: 4, far: 22, speed: .8, phase: 4.2, pull: 14 },
    { x: 26, y: 44, r: 74, c: 2, far: 28, speed: 1.2, phase: .8, pull: 34 },
    { x: -6, y: -44, r: 70, c: 3, far: 18, speed: 1.4, phase: 5.8, pull: 22 }
  ];
  const clamp = (v, l, h) => Math.min(h, Math.max(l, v));

  document.querySelectorAll(".ul-glow-widget").forEach(root => {
    if (root.dataset.init) return;
    root.dataset.init = "1";
    const aura = root.querySelector(".ul-glow-aura"), pill = root.querySelector(".ul-glow-button");
    const patches = PATCHES.map(p => {
      const i = document.createElement("i");
      if (p.c === 1) i.setAttribute("data-pale", "");
      i.style.width = (p.r * 2 * SIZE) + "px";
      i.style.height = (p.r * 2 * SIZE) + "px";
      i.style.margin = (-p.r * SIZE) + "px";
      i.style.setProperty("--c", \`var(--gj-\${p.c})\`);
      aura.appendChild(i);
      return i;
    });
    let picked = 0;
    const applyPalette = () => {
      const p = PALETTES[picked];
      p.colors.forEach((c, i) => root.style.setProperty("--gj-" + (i + 1), c));
      root.style.setProperty("--gj-ink", p.ink);
    };
    applyPalette();

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, over = false, lit = 0, x = .5, y = .5, tx = .5, ty = .5, kick = 0, burst = 0;
    const tick = now => {
      frame = 0;
      lit += ((over ? 1 : 0) - lit) * (over ? .03 : .05);
      x += (tx - x) * .08; y += (ty - y) * .08;
      burst += (kick - burst) * .16; kick *= .93;
      root.style.setProperty("--burst", burst.toFixed(3));
      root.style.setProperty("--lit", lit.toFixed(3));
      root.style.setProperty("--x", (x * 100).toFixed(1) + "%");
      root.style.setProperty("--y", (y * 100).toFixed(1) + "%");
      const T = still ? 0 : now * .001, px = (x - .5) * 2, py = (y - .5) * 2, out = 1 + burst * .75;
      patches.forEach((patch, i) => {
        const at = PATCHES[i];
        const dx = SIZE * out * (at.x + Math.sin(T * .6 * at.speed + at.phase) * at.far + Math.sin(T * .23 * at.speed + at.phase * 2.1) * at.far * .6 + px * at.pull);
        const dy = SIZE * out * (at.y * .8 + Math.cos(T * .5 * at.speed + at.phase * 1.3) * at.far * .7 + py * at.pull * .6);
        const size = (1 + .14 * Math.sin(T * .8 * at.speed + at.phase * 3)) * (1 + burst * 1.1);
        patch.style.transform = \`translate(\${dx.toFixed(1)}px, \${dy.toFixed(1)}px) scale(\${size.toFixed(3)})\`;
      });
      if (over || lit > .004 || burst > .004) frame = requestAnimationFrame(tick);
      else { root.style.setProperty("--lit", "0"); root.style.setProperty("--burst", "0"); }
    };
    const place = e => {
      const box = pill.getBoundingClientRect();
      tx = clamp((e.clientX - box.left) / box.width, -.25, 1.25);
      ty = clamp((e.clientY - box.top) / box.height, -.3, 1.3);
    };
    pill.addEventListener("pointerdown", () => { kick = 1; if (!frame) frame = requestAnimationFrame(tick); });
    pill.addEventListener("click", () => { picked = (picked + 1) % PALETTES.length; applyPalette(); });
    root.addEventListener("pointerenter", e => { over = true; place(e); if (!frame) frame = requestAnimationFrame(tick); });
    root.addEventListener("pointermove", place);
    root.addEventListener("pointerleave", () => { over = false; tx = .5; ty = .5; });
  });
})();`
};

window.EXPLORE_COMPONENTS['like'] = {
  title: 'Like',
  meta: 'Buttons · Hold-to-charge heart & canvas burst',
  cat: 'buttons',
  spanWide: false,
  html: `<div class="ul-love-root">
  <div class="ul-love-object" style="--charge:0;--love:#ff2e63">
    <button type="button" class="ul-love-btn" aria-label="Love: hold for more">
      <svg viewBox="0 0 100 100" class="ul-love-ring" aria-hidden="true">
        <circle cx="50" cy="50" r="47" pathLength="100" />
      </svg>
      <svg viewBox="-8 -7 16 15.5" class="ul-love-heart" aria-hidden="true">
        <defs><clipPath class="ul-love-clip"><rect x="-8" width="16" height="16" y="8.5" /></clipPath></defs>
        <path d="M0 7.5C-3.2 5.3-7 2.4-7-1.6-7-4.3-5-6-2.9-6-1.6-6-.6-5.3 0-4.2.6-5.3 1.6-6 2.9-6 5-6 7-4.3 7-1.6 7 2.4 3.2 5.3 0 7.5z" class="ul-love-outline" />
        <path d="M0 7.5C-3.2 5.3-7 2.4-7-1.6-7-4.3-5-6-2.9-6-1.6-6-.6-5.3 0-4.2.6-5.3 1.6-6 2.9-6 5-6 7-4.3 7-1.6 7 2.4 3.2 5.3 0 7.5z" class="ul-love-fill" />
      </svg>
    </button>
    <div class="ul-love-caption">
      <span class="ul-love-morph" aria-hidden="true">
        <span class="ul-love-word"><span class="ul-love-letter" style="--i:0">L</span><span class="ul-love-letter" style="--i:1">i</span><span class="ul-love-letter" style="--i:2">k</span><span class="ul-love-letter" style="--i:3">e</span></span>
      </span>
    </div>
  </div>
  <canvas class="ul-love-sheet" aria-hidden="true"></canvas>
</div>`,
  css: `.ul-love-root, .ul-love-root *, .ul-love-root *::before, .ul-love-root *::after { box-sizing: border-box; }
.ul-love-root {
  --k-fg: #111113;
  --k-fg-2: #6b6b73;
  --k-surface: #fff;
  --k-snap-ms: 466ms;
  --k-snap: linear(0, 0.0183, 0.066, 0.1338, 0.2142, 0.3009, 0.3895, 0.4762, 0.5586, 0.6348, 0.704, 0.7654, 0.819, 0.8649, 0.9036, 0.9356, 0.9614, 0.9819, 0.9977, 1.0094, 1.0178, 1.0233, 1.0266, 1.0282, 1.0283, 1.0274, 1.0258, 1.0237, 1.0213, 1.0188, 1.0163, 1.0139, 1.0116, 1.0096, 1.0077, 1.006, 1.0046, 1.0034, 1.0024, 1.0015, 1.0008, 1.0003, 0.9999, 0.9996, 1);
  position: relative;
  display: inline-block;
  color: var(--k-fg);
  font-family: "Inter Tight", ui-sans-serif, system-ui, sans-serif;
  font-size: 13px;
  line-height: 20px;
  letter-spacing: -.005em;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}
.ul-love-object { display: grid; justify-items: center; gap: 16px; }
.ul-love-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 104px;
  height: 104px;
  border: 0;
  border-radius: 50%;
  background: var(--k-surface);
  box-shadow:
    0 0 0 1px rgb(17 17 19 / .06),
    0 2px 4px rgb(17 17 19 / .05),
    0 14px 32px -12px rgb(17 17 19 / .18),
    0 0 calc(var(--charge) * 60px) calc(var(--charge) * 10px) color-mix(in srgb, var(--love, #ff2e63) calc(var(--charge) * 32%), transparent);
  scale: calc(1 + var(--charge) * .16);
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-touch-callout: none;
}
.ul-love-btn[data-holding] { animation: ul-love-tremble .08s linear infinite alternate; }
.ul-love-btn:focus-visible { outline: 2px solid var(--k-fg); outline-offset: 4px; }
@keyframes ul-love-tremble {
  from { translate: calc(var(--charge) * -1.6px) 0; }
  to { translate: calc(var(--charge) * 1.6px) 0; }
}
.ul-love-ring { position: absolute; inset: -1px; rotate: -90deg; pointer-events: none; }
.ul-love-ring circle {
  fill: none;
  stroke: var(--love, #ff2e63);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: calc(var(--charge) * 100) 100;
  opacity: min(1, calc(var(--charge) * 8));
}
.ul-love-heart { width: 46px; height: 46px; overflow: visible; }
.ul-love-outline { fill: none; stroke: var(--love, #ff2e63); stroke-width: 1.1; stroke-linejoin: round; }
.ul-love-fill { fill: var(--love, #ff2e63); }
.ul-love-btn[data-holding] .ul-love-heart { animation: ul-love-beat calc(.8s - var(--charge) * .5s) ease-in-out infinite; }
@keyframes ul-love-beat { 0%, 100% { scale: 1; } 30% { scale: 1.14; } }
.ul-love-caption { display: grid; justify-items: center; gap: 1px; color: var(--k-fg-2); }
.ul-love-morph { display: inline-grid; justify-items: center; white-space: pre; font-kerning: none; }
.ul-love-word { grid-area: 1 / 1; display: inline-flex; }
.ul-love-letter {
  display: inline-block;
  transition: scale var(--k-snap-ms) var(--k-snap), opacity .2s ease, filter .22s ease;
  transition-delay: calc(var(--i) * 12ms);
}
.ul-love-word[data-new] .ul-love-letter { @starting-style { opacity: 0; filter: blur(5px); scale: .55; } }
.ul-love-word[data-out] .ul-love-letter {
  opacity: 0;
  filter: blur(5px);
  scale: .55;
  transition: scale .2s cubic-bezier(.4, 0, 1, 1), opacity .13s ease, filter .15s ease;
  transition-delay: 0s;
}
.ul-love-sheet { position: fixed; inset: 0; z-index: 45; width: 100%; height: 100%; display: block; pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .ul-love-btn[data-holding], .ul-love-btn[data-holding] .ul-love-heart { animation: none; }
  .ul-love-letter, .ul-love-word[data-out] .ul-love-letter { transition: none; }
}`,
  js: `(() => {
  const PINKS = ["#ff4f8b", "#ff2e63", "#ff7aa8", "#e8185a", "#ff9cc0", "#ff5c7a", "#c8104b", "#ffb3cd", "#ff3d5a"];
  const FILL = 2.4;
  const HEART_PATH = "M0 7.5C-3.2 5.3-7 2.4-7-1.6-7-4.3-5-6-2.9-6-1.6-6-.6-5.3 0-4.2.6-5.3 1.6-6 2.9-6 5-6 7-4.3 7-1.6 7 2.4 3.2 5.3 0 7.5z";
  const WORDS = ["Like", "Like", "Adore", "Love", "Obsessed", "∞"];
  const POP_MS = 971;
  const POP_CURVE = "linear(0, 0.0452, 0.16, 0.3156, 0.4875, 0.6566, 0.8092, 0.9365, 1.0347, 1.1031, 1.1441, 1.1616, 1.1604, 1.1458, 1.1227, 1.0953, 1.0672, 1.041, 1.0184, 1.0004, 0.9872, 0.9788, 0.9744, 0.9735, 0.975, 0.9783, 0.9826, 0.9872, 0.9916, 0.9956, 0.9988, 1.0013, 1.003, 1.0039, 1.0043, 1.0042, 1.0038, 1.0031, 1.0024, 1.0017, 1.001, 1.0004, 0.9999, 0.9996, 1)";
  const mix = (a, b, t) => a + (b - a) * t;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let uid = 0;

  document.querySelectorAll(".ul-love-root").forEach(root => {
    if (root.dataset.init) return;
    root.dataset.init = "1";
    const obj = root.querySelector(".ul-love-object"), btn = root.querySelector(".ul-love-btn");
    const clip = root.querySelector(".ul-love-clip"), clipRect = clip.querySelector("rect");
    const fillPath = root.querySelector(".ul-love-fill"), morphBox = root.querySelector(".ul-love-morph");
    const canvas = root.querySelector(".ul-love-sheet");
    const clipId = "ul-love-lvl-" + (++uid);
    clip.id = clipId;
    fillPath.setAttribute("clip-path", \`url(#\${clipId})\`);

    const ctx = canvas.getContext("2d"), HEART = new Path2D(HEART_PATH);
    let a = 214;
    const random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const hearts = [];
    let raf = 0, last = 0, width = 0, height = 0, dpr = 1;
    const fit = () => {
      const w = canvas.offsetWidth, h = canvas.offsetHeight, ratio = Math.min(2, window.devicePixelRatio || 1);
      if (w === width && h === height && ratio === dpr) return;
      width = w; height = h; dpr = ratio;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    };
    const frame = now => {
      raf = 0; fit();
      let dt = Math.min(0.1, last ? (now - last) / 1000 : 1 / 60); last = now;
      while (dt > 1e-6) {
        const part = Math.min(dt, 1 / 120); dt -= part;
        let kept = 0;
        for (const p of hearts) {
          p.life += part;
          if (p.life < 0) { hearts[kept++] = p; continue; }
          const slow = Math.exp(-3.4 * part);
          p.vx *= slow; p.vy = p.vy * slow - 46 * part;
          const sway = Math.sin(p.phase + p.life * 2.4) * 18 * Math.min(1, p.life);
          p.x += (p.vx + sway) * part; p.y += p.vy * part;
          if (p.life < p.end && p.y > -60 && p.y < height + 60) hearts[kept++] = p;
        }
        hearts.length = kept;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of hearts) {
        if (p.life < 0) continue;
        const pop = Math.min(1, p.life / 0.22), grow = pop < 1 ? 0.15 + 1.05 * pop : 1 + 0.1 * Math.max(0, 1 - (p.life - 0.22) * 4);
        ctx.globalAlpha = Math.min(1, (p.end - p.life) / 0.8);
        const k = p.size * grow, turn = p.turn + Math.sin(p.phase + p.life * 2.4) * 0.16, cos = Math.cos(turn), sin = Math.sin(turn);
        ctx.setTransform(cos * k * dpr, sin * k * dpr, -sin * k * dpr, cos * k * dpr, p.x * dpr, p.y * dpr);
        ctx.fillStyle = PINKS[p.color]; ctx.fill(HEART);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      if (hearts.length) raf = requestAnimationFrame(frame); else last = 0;
    };

    function release(t) {
      fit();
      const fr = canvas.getBoundingClientRect(), box = btn.getBoundingClientRect(), k = canvas.offsetWidth / fr.width || 1;
      const fx = (box.left + box.width * 0.5 - fr.left) * k, fy = (box.top + box.height * 0.5 - fr.top) * k;
      const far = Math.hypot(Math.max(fx, width - fx), Math.max(fy, height - fy));
      const reach = mix(120, far * 1.05, Math.pow(t, 1.4));
      const n = Math.round(mix(10, 4500, Math.pow(t, 3)));
      const waves = t > 0.7 ? 3 : t > 0.35 ? 2 : 1;
      const batch = [];
      for (let i = 0; i < n; i++) {
        const wave = i % waves, ang = random() * Math.PI * 2;
        const d = reach * (1 - wave * 0.18) * Math.pow(mix(0.02, 1, random()), 0.62);
        const size = mix(0.45, 1.1, random()) * mix(1.7, 1, t) * (random() < 0.05 ? 2.2 : 1);
        batch.push({ x: fx, y: fy, vx: Math.cos(ang) * d * 3.4, vy: Math.sin(ang) * d * 3.4, size, color: Math.floor(random() * PINKS.length), phase: random() * 6, life: -(wave * 0.13 + random() * 0.05), end: mix(2.6, 4.2, random()), turn: mix(-0.4, 0.4, random()) });
      }
      batch.sort((p, q) => p.size - q.size);
      hearts.push(...batch);
      if (!raf) raf = requestAnimationFrame(frame);
    }

    let wordShown = WORDS[0], wordId = 0;
    function setWord(text) {
      if (text === wordShown) return;
      wordShown = text; wordId++;
      for (const w of morphBox.children) {
        if (!w.hasAttribute("data-out")) {
          w.setAttribute("data-out", "");
          setTimeout(() => w.remove(), 320);
        }
      }
      const wEl = document.createElement("span");
      wEl.className = "ul-love-word";
      wEl.setAttribute("data-new", "");
      [...text].forEach((ch, i) => {
        const s = document.createElement("span");
        s.className = "ul-love-letter";
        s.style.setProperty("--i", String(i));
        s.textContent = ch === " " ? "\\u00a0" : ch;
        wEl.appendChild(s);
      });
      morphBox.appendChild(wEl);
    }

    let level = 0, down = false, timer = 0, holding = false;
    function paintCharge() {
      obj.style.setProperty("--charge", String(level));
      clipRect.setAttribute("y", String(8.5 - 15.5 * level));
      const word = holding || level > 0 ? WORDS[1 + Math.min(4, Math.floor(level * 5))] : WORDS[0];
      setWord(word);
    }

    function start() {
      if (down) return;
      down = true; holding = true;
      btn.setAttribute("data-holding", "");
      cancelAnimationFrame(timer);
      let prev = performance.now();
      const tick = now => {
        level = Math.min(1, level + (now - prev) / 1000 / FILL);
        prev = now; paintCharge();
        if (down) timer = requestAnimationFrame(tick);
      };
      timer = requestAnimationFrame(tick);
    }

    function end() {
      if (!down) return;
      down = false; holding = false;
      btn.removeAttribute("data-holding");
      cancelAnimationFrame(timer);
      const t = Math.max(0.04, level);
      release(t);
      if (!calm()) btn.animate([{ scale: String(1 + t * 0.2) }, { scale: "0.9" }, { scale: "1" }], { duration: POP_MS, easing: POP_CURVE });
      let prev = performance.now();
      const drain = now => {
        level = Math.max(0, level - (now - prev) / 1000 / 0.5);
        prev = now; paintCharge();
        if (level > 0 && !down) timer = requestAnimationFrame(drain);
      };
      timer = requestAnimationFrame(drain);
    }

    btn.addEventListener("pointerdown", e => { if (e.button === 0) { btn.setPointerCapture(e.pointerId); start(); } });
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
    btn.addEventListener("contextmenu", e => e.preventDefault());
    btn.addEventListener("keydown", e => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) start();
    });
    btn.addEventListener("keyup", e => {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); end(); }
    });
  });
})();`
};

window.EXPLORE_COMPONENTS['confetti'] = {
  title: 'Confetti',
  meta: 'Buttons · 20-tick intensity bar & confetti physics',
  cat: 'buttons',
  spanWide: false,
  html: `<div class="ul-cf-root">
  <div class="ul-cf-tray">
    <div class="ul-cf-panel">
      <div class="ul-cf-head">
        <span class="ul-cf-label">Intensity</span>
        <span class="ul-cf-level" aria-hidden="true">
          <span class="ul-cf-word"><span class="ul-cf-letter" style="--i:0">C</span><span class="ul-cf-letter" style="--i:1">h</span><span class="ul-cf-letter" style="--i:2">e</span><span class="ul-cf-letter" style="--i:3">e</span><span class="ul-cf-letter" style="--i:4">r</span><span class="ul-cf-letter" style="--i:5">f</span><span class="ul-cf-letter" style="--i:6">u</span><span class="ul-cf-letter" style="--i:7">l</span></span>
        </span>
      </div>
      <div class="ul-cf-bar" role="slider" tabindex="0" aria-label="Intensity" aria-valuemin="1" aria-valuemax="20" aria-valuenow="8" aria-valuetext="Cheerful" aria-orientation="horizontal"></div>
    </div>
    <button type="button" class="ul-cf-button">Celebrate</button>
  </div>
  <canvas class="ul-cf-sheet" aria-hidden="true"></canvas>
</div>`,
  css: `.ul-cf-root, .ul-cf-root *, .ul-cf-root *::before, .ul-cf-root *::after { box-sizing: border-box; }
.ul-cf-root {
  --cf-fg: #111113;
  --cf-fg-2: #6b6b73;
  --cf-off: #dcdce1;
  --cf-surface: #fff;
  --cf-tray: #f1f1f3;
  --cf-on: #fff;
  --cf-hover: #2c2c30;
  --cf-ease: cubic-bezier(.22, 1, .36, 1);
  --cf-pop: linear(0, 0.0452, 0.16, 0.3156, 0.4875, 0.6566, 0.8092, 0.9365, 1.0347, 1.1031, 1.1441, 1.1616, 1.1604, 1.1458, 1.1227, 1.0953, 1.0672, 1.041, 1.0184, 1.0004, 0.9872, 0.9788, 0.9744, 0.9735, 0.975, 0.9783, 0.9826, 0.9872, 0.9916, 0.9956, 0.9988, 1.0013, 1.003, 1.0039, 1.0043, 1.0042, 1.0038, 1.0031, 1.0024, 1.0017, 1.001, 1.0004, 0.9999, 0.9996, 1);
  --cf-snap-ms: 466ms;
  --cf-snap: linear(0, 0.0183, 0.066, 0.1338, 0.2142, 0.3009, 0.3895, 0.4762, 0.5586, 0.6348, 0.704, 0.7654, 0.819, 0.8649, 0.9036, 0.9356, 0.9614, 0.9819, 0.9977, 1.0094, 1.0178, 1.0233, 1.0266, 1.0282, 1.0283, 1.0274, 1.0258, 1.0237, 1.0213, 1.0188, 1.0163, 1.0139, 1.0116, 1.0096, 1.0077, 1.006, 1.0046, 1.0034, 1.0024, 1.0015, 1.0008, 1.0003, 0.9999, 0.9996, 1);
  position: relative;
  display: inline-block;
  color: var(--cf-fg);
  font-family: "Inter Tight", ui-sans-serif, system-ui, sans-serif;
  font-size: 13px;
  line-height: 20px;
  letter-spacing: -.005em;
  text-align: left;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}
.ul-cf-tray {
  display: grid;
  gap: 6px;
  width: 288px;
  padding: 6px;
  border-radius: 24px;
  background: var(--cf-tray);
  will-change: transform;
}
.ul-cf-panel {
  border-radius: 18px;
  background: var(--cf-surface);
  box-shadow: 0 1px 1.5px rgb(17 17 19 / .05), 0 3px 8px -4px rgb(17 17 19 / .06);
}
.ul-cf-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 11px 14px 0; }
.ul-cf-label { font-weight: 500; }
.ul-cf-level { display: inline-grid; justify-items: end; color: var(--cf-fg-2); white-space: pre; font-kerning: none; }
.ul-cf-word { grid-area: 1 / 1; display: inline-flex; }
.ul-cf-letter {
  display: inline-block;
  transition: scale var(--cf-snap-ms) var(--cf-snap), opacity .2s ease, filter .22s ease;
  transition-delay: calc(var(--i) * 12ms);
}
.ul-cf-word[data-new] .ul-cf-letter { @starting-style { opacity: 0; filter: blur(5px); scale: .55; } }
.ul-cf-word[data-out] .ul-cf-letter { opacity: 0; filter: blur(5px); scale: .55; transition: scale .2s cubic-bezier(.4, 0, 1, 1), opacity .13s ease, filter .15s ease; transition-delay: 0s; }
.ul-cf-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 42px;
  padding: 0 11px;
  border-radius: 14px;
  outline: 0;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.ul-cf-bar[data-held] { cursor: grabbing; }
.ul-cf-bar:focus-visible { box-shadow: 0 0 0 2px var(--cf-fg); }
.ul-cf-slot { display: grid; place-items: center; width: 10px; height: 100%; flex: none; }
.ul-cf-tick {
  width: 4px;
  height: 4px;
  border-radius: 2px;
  background: var(--cf-off);
  transition: width .5s var(--cf-pop), height .5s var(--cf-pop), rotate .5s var(--cf-pop), scale .5s var(--cf-pop), background-color .12s var(--cf-ease), border-radius .2s var(--cf-ease);
}
.ul-cf-tick[data-lit] { width: 5px; height: var(--tall); border-radius: 1.5px; background: var(--color); rotate: var(--lean); }
.ul-cf-tick[data-lit][data-round] { width: 7px; height: 7px; border-radius: 4px; }
.ul-cf-tick[data-head] { scale: 1.28; }
.ul-cf-tick:not([data-lit]) { transition-duration: .22s, .22s, .22s, .22s, .12s, .2s; transition-timing-function: var(--cf-ease); }
.ul-cf-button {
  display: block;
  width: 100%;
  height: 44px;
  border: 0;
  border-radius: 18px;
  background: var(--cf-fg);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .14), 0 1px 2px rgb(17 17 19 / .2);
  color: var(--cf-on);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: scale .16s var(--cf-ease), background-color .16s var(--cf-ease);
}
.ul-cf-button:active { scale: .975; }
.ul-cf-button:focus-visible { outline: 2px solid var(--cf-fg); outline-offset: 2px; }
@media (hover: hover) and (pointer: fine) { .ul-cf-button:hover { background: var(--cf-hover); } }
.ul-cf-sheet { position: fixed; inset: 0; z-index: 45; width: 100%; height: 100%; display: block; pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .ul-cf-tick, .ul-cf-button, .ul-cf-letter, .ul-cf-word[data-out] .ul-cf-letter { transition: none; }
}`,
  js: `(() => {
  const COLORS = ["#2f6bff", "#8b5cf6", "#ff4f8b", "#ff8a1f", "#ffc21a", "#19b56f", "#12b5d6"];
  const BACKS = ["#2454cc", "#6d45cc", "#d63f73", "#d66f14", "#dba30f", "#12935a", "#0e93ae"];
  const TICKS = 20, LEVELS = ["Subtle", "Cheerful", "Party", "Parade", "Chaos"], UP = -Math.PI / 2;
  const GRAVITY = 760, MOST = 9000, FADE = 0.45, SQUARE = 0, DOT = 1, RIBBON = 2;
  const POP_MS = 971;
  const POP_CURVE = "linear(0, 0.0452, 0.16, 0.3156, 0.4875, 0.6566, 0.8092, 0.9365, 1.0347, 1.1031, 1.1441, 1.1616, 1.1604, 1.1458, 1.1227, 1.0953, 1.0672, 1.041, 1.0184, 1.0004, 0.9872, 0.9788, 0.9744, 0.9735, 0.975, 0.9783, 0.9826, 0.9872, 0.9916, 0.9956, 0.9988, 1.0013, 1.003, 1.0039, 1.0043, 1.0042, 1.0038, 1.0031, 1.0024, 1.0017, 1.001, 1.0004, 0.9999, 0.9996, 1)";
  const mix = (a, b, t) => a + (b - a) * t;
  const PIECES = Array.from({ length: TICKS }, (_, i) => ({
    color: COLORS[(i * 3) % COLORS.length],
    lean: ((i * 47) % 61) - 30,
    round: i % 4 === 2,
    tall: 9 + i * 0.3
  }));

  function createConfetti(canvas) {
    const ctx = canvas.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let s = 20261209 >>> 0;
    const rand = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const between = (l, h) => l + (h - l) * rand();
    let pieces = [], raf = 0, last = 0, width = 0, height = 0, dpr = 1;
    const fit = () => {
      const w = canvas.offsetWidth, h = canvas.offsetHeight, ratio = Math.min(2, window.devicePixelRatio || 1);
      if (w === width && h === height && ratio === dpr) return;
      width = w; height = h; dpr = ratio;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    };
    const frame = now => {
      raf = 0; fit();
      let dt = Math.min(0.1, last ? (now - last) / 1000 : 1 / 60); last = now;
      while (dt > 1e-6) {
        const part = Math.min(dt, 1 / 120); dt -= part;
        let kept = 0;
        for (const p of pieces) {
          p.age += part;
          if (p.age < 0) { pieces[kept++] = p; continue; }
          if (!p.still) {
            const slow = Math.exp(-p.drag * part);
            p.vx *= slow; p.vy = p.vy * slow + GRAVITY * part;
            p.tumble += p.tumbling * part; p.turn += p.spin * part;
            const flutter = p.sway * Math.cos(p.tumble) * Math.min(1, p.age * 1.4);
            p.x += (p.vx + flutter) * part; p.y += p.vy * part;
          }
          if (p.age < p.life && p.y < height + 40 && p.x > -60 && p.x < width + 60) pieces[kept++] = p;
        }
        pieces.length = kept;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.lineCap = "round";
      for (const p of pieces) {
        if (p.age < 0) continue;
        const left = p.life - p.age, alpha = Math.min(1, left / FADE) * (p.still ? Math.min(1, p.age / 0.2) : 1);
        const grow = p.still ? 1 : Math.min(1, 0.35 + p.age / 0.09);
        const face = Math.cos(p.tumble), cos = Math.cos(p.turn) * dpr * grow, sin = Math.sin(p.turn) * dpr * grow;
        ctx.globalAlpha = alpha;
        ctx.setTransform(cos, sin, -sin, cos, p.x * dpr, p.y * dpr);
        if (p.shape === RIBBON) {
          const half = p.w / 2, bend = p.h * face;
          ctx.strokeStyle = COLORS[p.color]; ctx.lineWidth = 2.1;
          ctx.beginPath(); ctx.moveTo(-half, 0);
          ctx.bezierCurveTo(-half / 2, bend, -half / 4, bend, 0, 0);
          ctx.bezierCurveTo(half / 4, -bend, half / 2, -bend, half, 0);
          ctx.stroke();
        } else {
          ctx.fillStyle = face < 0 ? BACKS[p.color] : COLORS[p.color];
          const tall = Math.max(0.12, Math.abs(face)) * p.h;
          if (p.shape === DOT) { ctx.beginPath(); ctx.ellipse(0, 0, p.w / 2, tall / 2, 0, 0, Math.PI * 2); ctx.fill(); }
          else ctx.fillRect(-p.w / 2, -tall / 2, p.w, tall);
        }
      }
      ctx.globalAlpha = 1;
      if (pieces.length) raf = requestAnimationFrame(frame); else last = 0;
    };
    return {
      fire({ x, y, angle, spread, speed, pieces: n, over = 0.05, after = 0, along = 0, scale = 1, loose = false }) {
        fit();
        for (let i = 0; i < n; i++) {
          const kind = rand(), shape = kind < 0.5 ? SQUARE : kind < 0.72 ? DOT : RIBBON;
          const aim = angle + (rand() + rand() - 1) * spread * 0.5;
          const force = speed * (loose ? 0.22 + 0.78 * rand() : 0.35 + 0.65 * Math.sqrt(rand())) * (shape === RIBBON ? 0.9 : 1);
          const drag = between(2.5, 4.4), size = scale * between(0.8, 1.25);
          const p = {
            x: x + (rand() - 0.5) * along, y, vx: Math.cos(aim) * force, vy: Math.sin(aim) * force,
            age: -after - rand() * over, life: between(2.3, 3.7), shape, color: Math.floor(rand() * COLORS.length),
            w: shape === RIBBON ? 15 * size : shape === DOT ? 5.5 * size : between(6, 9) * size,
            h: shape === RIBBON ? between(3.5, 6) * size : shape === DOT ? 5.5 * size : between(5, 9) * size,
            turn: rand() * Math.PI * 2, spin: between(-5, 5), tumble: rand() * Math.PI * 2,
            tumbling: between(5, 13) * (rand() < 0.5 ? -1 : 1), drag, sway: between(30, 95), still: calm
          };
          if (calm) { p.x += p.vx / drag; p.y += p.vy / drag; p.life = between(1.1, 1.6); p.age = 0; }
          pieces.push(p);
        }
        if (pieces.length > MOST) pieces = pieces.slice(pieces.length - MOST);
        if (!raf) raf = requestAnimationFrame(frame);
      }
    };
  }

  document.querySelectorAll(".ul-cf-root").forEach(root => {
    if (root.dataset.init) return;
    root.dataset.init = "1";
    const tray = root.querySelector(".ul-cf-tray"), levelBox = root.querySelector(".ul-cf-level");
    const bar = root.querySelector(".ul-cf-bar"), button = root.querySelector(".ul-cf-button");
    const canvas = root.querySelector(".ul-cf-sheet"), confetti = createConfetti(canvas);

    const ticks = PIECES.map((p, i) => {
      const slot = document.createElement("span"); slot.className = "ul-cf-slot";
      const tick = document.createElement("span"); tick.className = "ul-cf-tick";
      if (p.round) tick.setAttribute("data-round", "");
      tick.style.setProperty("--color", p.color);
      tick.style.setProperty("--lean", p.lean + "deg");
      tick.style.setProperty("--tall", p.tall + "px");
      slot.appendChild(tick); bar.appendChild(slot);
      return tick;
    });

    let value = 8, levelText = LEVELS[Math.floor((value - 1) / 4)], dragging = false;
    function renderTicks() {
      ticks.forEach((tick, i) => {
        tick.toggleAttribute("data-lit", i < value);
        tick.toggleAttribute("data-head", i === value - 1);
      });
      const nextLvl = LEVELS[Math.min(LEVELS.length - 1, Math.floor((value - 1) / 4))];
      bar.setAttribute("aria-valuenow", String(value));
      bar.setAttribute("aria-valuetext", nextLvl);
      if (nextLvl !== levelText) {
        levelText = nextLvl;
        for (const w of levelBox.children) {
          if (!w.hasAttribute("data-out")) { w.setAttribute("data-out", ""); setTimeout(() => w.remove(), 320); }
        }
        const wEl = document.createElement("span"); wEl.className = "ul-cf-word"; wEl.setAttribute("data-new", "");
        [...nextLvl].forEach((ch, i) => {
          const s = document.createElement("span"); s.className = "ul-cf-letter"; s.style.setProperty("--i", String(i));
          s.textContent = ch === " " ? "\\u00a0" : ch; wEl.appendChild(s);
        });
        levelBox.appendChild(wEl);
      }
    }
    renderTicks();

    const place = (el, fx = 0.5, fy = 0.5) => {
      const fr = canvas.getBoundingClientRect(), box = el.getBoundingClientRect(), k = canvas.offsetWidth / fr.width || 1;
      return { x: (box.left + box.width * fx - fr.left) * k, y: (box.top + box.height * fy - fr.top) * k };
    };
    const move = next => {
      const to = Math.min(TICKS, Math.max(1, Math.round(next))), from = value;
      if (to === from) return;
      value = to; renderTicks();
      const slots = bar.children;
      for (let i = from; i < to; i++) {
        confetti.fire({ ...place(slots[i], 0.5, 0.35), angle: UP, spread: 1.2, speed: 200 + i * 15, pieces: 1 + Math.round(i / 5), scale: 0.8, over: 0 });
      }
    };
    const valueAt = clientX => {
      const slots = bar.children, f = slots[0].getBoundingClientRect(), l = slots[TICKS - 1].getBoundingClientRect();
      const from = f.left + f.width / 2, to = l.left + l.width / 2;
      return 1 + ((clientX - from) / (to - from || 1)) * (TICKS - 1);
    };

    bar.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      bar.setPointerCapture(e.pointerId); dragging = true; bar.setAttribute("data-held", ""); move(valueAt(e.clientX));
    });
    bar.addEventListener("pointermove", e => { if (dragging) move(valueAt(e.clientX)); });
    const endDrag = () => { dragging = false; bar.removeAttribute("data-held"); };
    bar.addEventListener("pointerup", endDrag);
    bar.addEventListener("pointercancel", endDrag);
    bar.addEventListener("keydown", e => {
      const steps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4, Home: -TICKS, End: TICKS };
      if (!steps[e.key]) return;
      e.preventDefault(); move(value + steps[e.key]);
    });

    button.addEventListener("click", () => {
      const t = (value - 1) / (TICKS - 1), wide = canvas.offsetWidth, high = canvas.offsetHeight;
      confetti.fire({ ...place(button, 0.5, 0.25), angle: UP, spread: mix(0.95, 2.2, t), speed: mix(640, Math.max(1800, high * 2.1), t), pieces: Math.round(14 * Math.pow(46, t)), scale: mix(0.9, 1.2, t) });
      if (t > 0.42) {
        const more = (t - 0.42) / 0.58, shots = Math.round(mix(26, 380, more * more));
        const volley = (after, lift, share) => {
          const y = high * 0.66, dx = wide * (0.4 - lift * 0.5) + 12, dy = high * (0.2 - lift * 0.5) - y, angle = Math.atan2(dy, dx);
          const speed = Math.min(4400, Math.hypot(dx, dy) * 3.9 * mix(0.75, 1, more));
          const cannon = { y, spread: 0.8, speed, pieces: Math.round(shots * share), over: 0.14, after, loose: true, scale: mix(1, 1.15, more) };
          confetti.fire({ ...cannon, x: -12, angle });
          confetti.fire({ ...cannon, x: wide + 12, angle: Math.PI - angle });
        };
        volley(0, 0, 1);
        if (t > 0.78) { volley(0.28, 0.16, 0.7); volley(0.56, 0.3, 0.55); }
      }
      if (t > 0.78) {
        const most = (t - 0.78) / 0.22;
        confetti.fire({ x: wide / 2, y: -24, along: wide * 1.05, angle: -UP, spread: 1.3, speed: 300, pieces: Math.round(mix(90, 760, most * most)), over: mix(1.2, 2.3, most), scale: mix(1, 1.2, most) });
      }
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        tray.animate([{ transform: \`translateY(\${mix(1.5, 7, t)}px) scale(\${mix(0.996, 0.982, t)})\` }, { transform: "none" }], { duration: POP_MS, easing: POP_CURVE });
      }
    });
  });
})();`
};
