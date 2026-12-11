window.EXPLORE_COMPONENTS = window.EXPLORE_COMPONENTS || {};

const SHARED_GATHER_ENGINE_JS = `const GATHER = {
  span: 420, reach: 1.15, in: 360, release: 220, run: 1100,
  ramp: 140, ringIn: 120, peek: 0.08, tight: 28,
  pull: 0.16, falloff: 0.45, haze: 16, crest: 22, trough: 8, wake: 14, split: 2
};
const gClamp = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const gEase = (t) => t * t * (3 - 2 * t);
const gSvgCache = new Map();

function gVisibleColor(c) {
  if (!c || c === 'transparent') return false;
  const m = /rgba?\\([^,]+,[^,]+,[^,]+,\\s*([\\d.]+)\\)/.exec(c);
  if (m && parseFloat(m[1]) <= 0.002) return false;
  return !/rgba\\(0,\\s*0,\\s*0,\\s*0\\)/.test(c);
}

function gSurfaceColor(el) {
  for (let a = el; a; a = a.parentElement) {
    const c = getComputedStyle(a).backgroundColor;
    if (gVisibleColor(c)) return c;
  }
  return document.documentElement.classList.contains('dark') ? '#09090b' : '#f6f6f6';
}

function gDrawSvg(ctx, svg, color, box, onStale) {
  const clone = svg.cloneNode(true);
  clone.setAttribute('width', String(box.w));
  clone.setAttribute('height', String(box.h));
  if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const serialized = new XMLSerializer().serializeToString(clone).replace(/currentColor/g, color);
  const key = box.w.toFixed(1) + 'x' + box.h.toFixed(1) + ':' + serialized;
  let img = gSvgCache.get(key);
  if (!img) {
    img = new Image();
    img.onload = () => onStale && onStale();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serialized);
    gSvgCache.set(key, img);
  }
  if (img.complete && img.naturalWidth > 0) {
    try { ctx.drawImage(img, box.x, box.y, box.w, box.h); } catch {}
  } else if (onStale) {
    onStale();
  }
}

function gDrawDom(ctx, root, { origin, region, skip, onStale }) {
  const originX = origin.left;
  const originY = origin.top;
  const range = document.createRange();
  const intersects = (rect) =>
    !region || (rect.right > region.left && rect.left < region.right && rect.bottom > region.top && rect.top < region.bottom);

  const drawText = (node, style, opacity) => {
    let text = (node.textContent || '').replace(/\\s+/g, ' ').trim();
    if (!text) return;
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    if (!rects.some(intersects)) return;
    if (style.textTransform === 'uppercase') text = text.toUpperCase();
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.font = style.fontStyle + ' ' + style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = style.color;
    const metrics = ctx.measureText('Hg');
    const ascent = metrics.fontBoundingBoxAscent || parseFloat(style.fontSize) * 0.82;
    const descent = metrics.fontBoundingBoxDescent || parseFloat(style.fontSize) * 0.18;
    const r = rects[0];
    ctx.fillText(text, r.left - originX, r.top - originY + (r.height + ascent - descent) / 2);
    ctx.restore();
  };

  const walk = (el, parentOpacity) => {
    if (skip && skip(el)) return;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    const opacity = parentOpacity * (parseFloat(style.opacity) || 0);
    if (opacity <= 0.002) return;
    const drawChildren = () => {
      for (const child of el.childNodes) {
        if (child.nodeType === 1) walk(child, opacity);
        else if (child.nodeType === 3) drawText(child, style, opacity);
      }
    };
    if (style.display === 'contents') { drawChildren(); return; }
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0.05 || rect.height <= 0.05 || !intersects(rect)) return;
    const box = { x: rect.left - originX, y: rect.top - originY, w: rect.width, h: rect.height };
    const radius = Math.min(parseFloat(style.borderTopLeftRadius) || 0, box.w / 2, box.h / 2);

    ctx.save();
    ctx.globalAlpha = opacity;
    if (style.backgroundClip !== 'text' && gVisibleColor(style.backgroundColor)) {
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, radius);
      ctx.fillStyle = style.backgroundColor;
      ctx.fill();
    }
    const bw = parseFloat(style.borderTopWidth) || 0;
    if (bw > 0 && style.borderTopStyle !== 'none' && gVisibleColor(style.borderTopColor)) {
      ctx.beginPath();
      ctx.roundRect(box.x + bw / 2, box.y + bw / 2, Math.max(0, box.w - bw), Math.max(0, box.h - bw), Math.max(0, radius - bw / 2));
      ctx.lineWidth = bw;
      ctx.strokeStyle = style.borderTopColor;
      ctx.stroke();
    }
    if (el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0) {
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, radius);
      ctx.clip();
      try { ctx.drawImage(el, box.x, box.y, box.w, box.h); } catch {}
      ctx.restore();
      return;
    }
    if (el instanceof HTMLInputElement) {
      const txt = el.value || el.placeholder || '';
      if (txt) {
        ctx.font = style.fontStyle + ' ' + style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
        ctx.fillStyle = el.value ? style.color : '#8a8a93';
        ctx.textBaseline = 'middle';
        const padL = parseFloat(style.paddingLeft) || 0;
        ctx.fillText(txt, box.x + padL, box.y + box.h / 2);
      }
      ctx.restore();
      return;
    }
    if (el instanceof SVGSVGElement) {
      ctx.restore();
      gDrawSvg(ctx, el, style.color, box, onStale);
      return;
    }
    const clips = el !== root && style.overflow !== 'visible' && el !== document.body && el !== document.documentElement;
    if (clips) {
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, radius);
      ctx.clip();
    }
    ctx.restore();
    drawChildren();
  };
  walk(root, 1);
  ctx.globalAlpha = 1;
}

const GATHER_VS = '#version 300 es\\nin vec2 aPos;\\nout vec2 vUV;\\nvoid main() {\\n  vUV = aPos * 0.5 + 0.5;\\n  vUV.y = 1.0 - vUV.y;\\n  gl_Position = vec4(aPos, 0.0, 1.0);\\n}';
const GATHER_FS = '#version 300 es\\nprecision highp float;\\nin vec2 vUV;\\nout vec4 outColor;\\nuniform sampler2D uPage;\\nuniform vec2 uRes;\\nuniform float uDpr;\\nuniform vec2 uO;\\nuniform float uSpan, uReach, uScale, uGather, uHaze, uFront, uWidth, uRing;\\nuniform vec2 uLean;\\nuniform vec4 uWave;\\nuniform float uSplit;\\nuniform vec4 uKeep;\\nuniform float uKeepR;\\nvec4 page(vec2 p, float lod) {\\n  return textureLod(uPage, clamp(p / uRes, vec2(0.0), vec2(1.0)), lod);\\n}\\nvec4 soft(vec2 p, float r) {\\n  if (r < 0.4) return page(p, 0.0);\\n  float lod = max(0.0, log2(r * uDpr / 5.0));\\n  vec4 acc = page(p, lod);\\n  for (int i = 1; i < 16; i++) {\\n    float fi = float(i);\\n    float a = fi * 2.39996;\\n    acc += page(p + vec2(cos(a), sin(a)) * sqrt(fi / 16.0) * r, lod);\\n  }\\n  return acc / 16.0;\\n}\\nvoid main() {\\n  vec2 px = vUV * uRes;\\n  vec2 d = px - uO;\\n  float dist = length(d);\\n  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0);\\n  float within = 1.0 - smoothstep(0.6 * uReach, uReach, dist);\\n  float near = exp(-dist / (uLean.y * uSpan));\\n  vec2 move = d * uGather * uLean.x * near;\\n  float blur = uHaze * uWave.x * uScale * near * near * smoothstep(48.0, 48.0 + 0.22 * uSpan, dist);\\n  float u = (dist - uFront) / uWidth;\\n  float crest = exp(-u * u);\\n  float trough = exp(-pow((u + 2.6) / 1.4, 2.0));\\n  move -= dir * (crest * uWave.y - trough * uWave.z) * uRing * uScale;\\n  blur += uWave.w * uScale * uRing * exp(-pow((u * 0.5 + 0.2) / 0.9, 2.0));\\n  move *= within;\\n  blur *= within;\\n  float shown = smoothstep(0.2, 1.2, length(move) + blur);\\n  if (uKeep.z > 0.0) {\\n    vec2 q = abs(px - uKeep.xy) - uKeep.zw + uKeepR;\\n    shown *= smoothstep(-0.5, 0.5, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uKeepR);\\n  }\\n  if (shown <= 0.0) { outColor = vec4(0.0); return; }\\n  vec2 sp = px + move;\\n  vec4 col = soft(sp, blur);\\n  float split = crest * uRing * uSplit * uScale * within;\\n  if (split > 0.3) {\\n    float lod = max(0.0, log2(blur * uDpr / 5.0));\\n    col.r = page(sp + dir * split, lod).r;\\n    col.b = page(sp - dir * split, lod).b;\\n  }\\n  outColor = vec4(col.rgb * shown, shown);\\n}';

function getGatherField() {
  const key = '__MACH_GATHER_FIELD__';
  if (globalThis[key] !== undefined) return globalThis[key];
  globalThis[key] = null;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  const picture = document.createElement('canvas');
  const ctx = picture.getContext('2d');
  if (!gl || !ctx) return null;
  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, GATHER_VS));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, GATHER_FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const attr = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(gl.getUniformLocation(prog, 'uPage'), 0);
  const at = {};
  for (const n of ['uRes','uDpr','uO','uSpan','uReach','uScale','uGather','uHaze','uFront','uWidth','uRing','uLean','uWave','uSplit','uKeep','uKeepR']) {
    at[n] = gl.getUniformLocation(prog, n);
  }
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('data-glass-skip', '');
  canvas.style.cssText = 'position:fixed;z-index:9990;pointer-events:none;margin:0';
  globalThis[key] = { canvas, gl, at, tex: null, tw: 0, th: 0, picture, ctx, run: null };
  return globalThis[key];
}

function triggerGatherRipple(point, options = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const f = getGatherField();
  if (!f) return null;
  const { canvas, gl, at, picture, ctx } = f;
  const span = Math.max(120, options.span || GATHER.span);
  const reach = span * GATHER.reach;
  const left = Math.max(0, Math.floor(point.x - reach));
  const top = Math.max(0, Math.floor(point.y - reach));
  const right = Math.min(innerWidth, Math.ceil(point.x + reach));
  const bottom = Math.min(innerHeight, Math.ceil(point.y + reach));
  const w = right - left, h = bottom - top;
  if (w < 8 || h < 8) return null;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const from = f.run ? f.run.gather : 0;
  if (f.run) f.run.end();

  const skip = (el) => el.hasAttribute('data-glass-skip') || (options.skip && options.skip(el));
  let stale = false;
  const take = () => {
    stale = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = gSurfaceColor(options.surface || document.body);
    ctx.fillRect(0, 0, w, h);
    gDrawDom(ctx, document.body, {
      origin: { left, top },
      region: { left, top, right, bottom },
      skip,
      onStale: () => { stale = true; }
    });
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  picture.width = Math.round(w * dpr);
  picture.height = Math.round(h * dpr);
  canvas.width = picture.width;
  canvas.height = picture.height;
  canvas.style.left = left + 'px';
  canvas.style.top = top + 'px';
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.activeTexture(gl.TEXTURE0);
  if (!f.tex || f.tw !== picture.width || f.th !== picture.height) {
    if (f.tex) gl.deleteTexture(f.tex);
    f.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(picture.width, picture.height))) + 1, gl.RGBA8, picture.width, picture.height);
    f.tw = picture.width;
    f.th = picture.height;
  } else {
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
  }
  take();

  const scale = gClamp(span / 600, 0.25, 1);
  const width = (0.5 * reach) / Math.sqrt(GATHER.tight);
  gl.uniform2f(at.uRes, w, h);
  gl.uniform1f(at.uDpr, dpr);
  gl.uniform2f(at.uO, point.x - left, point.y - top);
  gl.uniform1f(at.uSpan, span);
  gl.uniform1f(at.uReach, reach);
  gl.uniform1f(at.uScale, scale);
  gl.uniform1f(at.uWidth, width);
  gl.uniform2f(at.uLean, GATHER.pull, GATHER.falloff);
  gl.uniform4f(at.uWave, GATHER.haze, GATHER.crest, GATHER.trough, GATHER.wake);
  gl.uniform1f(at.uSplit, GATHER.split);

  const keepR = options.keep ? parseFloat(getComputedStyle(options.keep).borderTopLeftRadius) || 0 : 0;
  const updateKeep = () => {
    if (!options.keep || !options.keep.isConnected) return;
    const kr = options.keep.getBoundingClientRect();
    gl.uniform4f(at.uKeep, kr.left + kr.width / 2 - left, kr.top + kr.height / 2 - top, kr.width / 2, kr.height / 2);
    gl.uniform1f(at.uKeepR, Math.min(kr.width / 2, kr.height / 2, keepR));
  };
  gl.uniform4f(at.uKeep, 0, 0, 0, 0);
  gl.uniform1f(at.uKeepR, 0);
  updateKeep();

  const began = performance.now();
  let ended = false, rafId = 0, top0 = 1;
  const end = () => {
    if (ended) return;
    ended = true;
    if (rafId) cancelAnimationFrame(rafId);
    canvas.remove();
    if (f.run === run) f.run = null;
  };
  const run = { end, gather: from };
  f.run = run;

  const tick = () => {
    if (ended) return;
    const t = performance.now() - began;
    if (stale) take();
    updateKeep();
    let frame;
    if (t < GATHER.in) {
      const pull = t / GATHER.in;
      top0 = from + (1 - from) * gEase(pull) * pull;
      frame = { gather: top0, haze: top0, front: 0, ring: 0 };
    } else {
      const since = t - GATHER.in;
      const k = gClamp(since / GATHER.run);
      if (k >= 1) { end(); return; }
      const gather = top0 * Math.pow(Math.max(0, 1 - since / GATHER.release), 2);
      const front = (GATHER.peek + (1 - GATHER.peek) * (1 - Math.pow(1 - k, 2.4))) * reach;
      const ring = Math.pow(1 - k, 1.2) * gEase(gClamp(since / GATHER.ramp)) * gEase(gClamp(since / GATHER.ringIn));
      frame = { gather, haze: gather, front, ring };
    }
    run.gather = frame.gather;
    gl.uniform1f(at.uGather, frame.gather);
    gl.uniform1f(at.uHaze, frame.haze);
    gl.uniform1f(at.uFront, frame.front);
    gl.uniform1f(at.uRing, frame.ring);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    rafId = requestAnimationFrame(tick);
  };
  document.body.appendChild(canvas);
  rafId = requestAnimationFrame(tick);
  return end;
}`;

window.EXPLORE_COMPONENTS['ripple-send'] = {
  title: 'Ripple send',
  meta: 'Buttons · Extracted sweep gather & chromatic ripple',
  cat: 'buttons',
  collection: 'liquid-glass',
  spanWide: false,
  html: `<div class="ul-rs-root">
  <div class="ul-rs-backdrop" aria-hidden="true">
    <span></span><span></span><span></span>
  </div>
  <button type="button" class="ul-rs-btn" data-state="idle">
    <span class="ul-rs-icon" aria-hidden="true">
      <svg class="ul-rs-plane" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 2 11 13" />
        <path d="M22 2 15 22 11 13 2 9 22 2Z" />
      </svg>
      <svg class="ul-rs-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="m5 12.5 4.5 4.5L19 7" />
      </svg>
    </span>
    <span class="ul-rs-label">Send ripple</span>
  </button>
  <p class="ul-rs-hint">Tap to gather &amp; ripple outward</p>
</div>`,
  css: `.ul-rs-root, .ul-rs-root * { box-sizing: border-box; }
.ul-rs-root {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 28px 24px;
  font-family: "Inter Tight", ui-sans-serif, system-ui, sans-serif;
}
.ul-rs-backdrop {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  pointer-events: none;
  opacity: .55;
}
.ul-rs-backdrop span {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #d9e6ff;
}
.ul-rs-backdrop span:nth-child(2) { background: #ffe0ec; transform: translateY(-16px); }
.ul-rs-backdrop span:nth-child(3) { background: #dcfce7; transform: translateY(14px); }
.ul-rs-btn {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 52px;
  padding: 0 26px;
  border: 0;
  border-radius: 999px;
  background: #141414;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -.015em;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(0, 0, 0, .14);
  transition: transform .36s cubic-bezier(.3, 1.5, .5, 1), background-color .28s ease;
  -webkit-tap-highlight-color: transparent;
}
.ul-rs-btn:hover { transform: translateY(-2px); }
.ul-rs-btn:active { transform: scale(.94); }
.ul-rs-btn:focus-visible { outline: 2px solid #141414; outline-offset: 3px; }
.ul-rs-btn[data-state="sending"] { background: #0a6cff; transform: scale(.96); }
.ul-rs-btn[data-state="sent"] { background: #16a34a; }
.ul-rs-icon { position: relative; width: 19px; height: 19px; display: grid; place-items: center; }
.ul-rs-icon svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transition: transform .42s cubic-bezier(.22, 1, .36, 1), opacity .22s ease;
}
.ul-rs-check { opacity: 0; transform: scale(.5) rotate(-18deg); }
.ul-rs-btn[data-state="sending"] .ul-rs-plane {
  transform: translate(12px, -12px) scale(.65);
  opacity: 0;
}
.ul-rs-btn[data-state="sent"] .ul-rs-plane { opacity: 0; transform: scale(.5); }
.ul-rs-btn[data-state="sent"] .ul-rs-check { opacity: 1; transform: scale(1) rotate(0deg); }
.ul-rs-hint { margin: 0; font-size: 13px; color: #767676; }`,
  js: `(() => {
  ${SHARED_GATHER_ENGINE_JS}

  document.querySelectorAll('.ul-rs-root').forEach(root => {
    if (root.dataset.init) return;
    root.dataset.init = '1';
    const btn = root.querySelector('.ul-rs-btn');
    const label = root.querySelector('.ul-rs-label');
    let timerA = 0, timerB = 0;

    btn.addEventListener('click', (e) => {
      clearTimeout(timerA);
      clearTimeout(timerB);
      const r = btn.getBoundingClientRect();
      const x = e.clientX || (r.left + r.width / 2);
      const y = e.clientY || (r.top + r.height / 2);
      triggerGatherRipple({ x, y }, { keep: btn, span: 400 });

      btn.dataset.state = 'sending';
      label.textContent = 'Sending';
      timerA = setTimeout(() => {
        btn.dataset.state = 'sent';
        label.textContent = 'Sent';
      }, 380);
      timerB = setTimeout(() => {
        btn.dataset.state = 'idle';
        label.textContent = 'Send ripple';
      }, 1850);
    });
  });
})();`
};

window.EXPLORE_COMPONENTS['slide-send'] = {
  title: 'Slide to send',
  meta: 'Inputs · Live message bar, photo stack & optical ripple',
  cat: 'inputs',
  collection: 'liquid-glass',
  spanWide: true,
  html: `<div class="ul-ss-demo">
  <div class="ul-ss-shell" data-ss-shell data-state="idle">
    <div class="ul-ss-picker" hidden>
      <div class="ul-ss-picker-head">
        <span>Attach images</span>
        <button type="button" class="ul-ss-clear" hidden>Clear</button>
      </div>
      <div class="ul-ss-thumbs"></div>
      <label class="ul-ss-upload">
        <input type="file" accept="image/*" multiple hidden />
        <span>+ Upload from device</span>
      </label>
    </div>

    <div class="ul-ss-track" data-ss-track>
      <div class="ul-ss-fill" data-ss-fill></div>

      <button type="button" class="ul-ss-thumb" data-ss-thumb aria-label="Slide to send">
        <span class="ul-ss-thumb-bg"></span>
        <svg class="ul-ss-plane" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M22 2 11 13" />
          <path d="M22 2 15 22 11 13 2 9 22 2Z" />
        </svg>
        <svg class="ul-ss-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m5 12.5 4.5 4.5L19 7" />
        </svg>
      </button>

      <input type="text" class="ul-ss-input" placeholder="Slide to send message…" aria-label="Message to send" />

      <div class="ul-ss-sent-pill" aria-hidden="true">Sent with ripple</div>

      <button type="button" class="ul-ss-attach" aria-label="Attach images" aria-expanded="false">
        <span class="ul-ss-plus" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <span class="ul-ss-stack" aria-hidden="true"></span>
        <span class="ul-ss-badge" hidden>0</span>
      </button>
    </div>
  </div>
  <div class="ul-ss-status" aria-live="polite">Type a note, attach photos, then slide the plane →</div>
</div>`,
  css: `.ul-ss-demo, .ul-ss-demo * { box-sizing: border-box; }
.ul-ss-demo {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 440px;
  padding: 16px 8px;
  font-family: "Inter Tight", ui-sans-serif, system-ui, sans-serif;
}
.ul-ss-shell {
  position: relative;
  width: 100%;
}
.ul-ss-track {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 58px;
  padding: 5px;
  border-radius: 999px;
  background: #ececef;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, .06);
  overflow: hidden;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
.ul-ss-fill {
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 5px;
  width: 48px;
  border-radius: 999px;
  background: linear-gradient(90deg, #0a6cff, #2563eb);
  pointer-events: none;
  opacity: 0;
  transition: opacity .18s ease, background .25s ease;
}
.ul-ss-shell[data-dragging="true"] .ul-ss-fill,
.ul-ss-shell[data-state="sent"] .ul-ss-fill { opacity: 1; }
.ul-ss-shell[data-state="sent"] .ul-ss-fill { background: linear-gradient(90deg, #16a34a, #22c55e); }
.ul-ss-thumb {
  position: relative;
  z-index: 4;
  flex: none;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 50%;
  padding: 0;
  background: transparent;
  color: #141414;
  display: grid;
  place-items: center;
  cursor: grab;
  touch-action: none;
  will-change: transform;
}
.ul-ss-thumb:active { cursor: grabbing; }
.ul-ss-thumb:focus-visible, .ul-ss-attach:focus-visible { outline: 2px solid #141414; outline-offset: 2px; }
.ul-ss-thumb-bg {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, .14), 0 6px 14px rgba(0, 0, 0, .08);
  transition: transform .22s cubic-bezier(.3, 1.5, .5, 1), background-color .22s ease;
}
.ul-ss-shell[data-dragging="true"] .ul-ss-thumb-bg { transform: scale(1.06); }
.ul-ss-thumb svg {
  position: relative;
  z-index: 1;
  width: 20px;
  height: 20px;
  transition: transform .35s cubic-bezier(.22, 1, .36, 1), opacity .2s ease;
}
.ul-ss-plane { transform: translate(-1px, 1px); }
.ul-ss-check { position: absolute; opacity: 0; transform: scale(.4) rotate(-18deg); color: #16a34a; }
.ul-ss-shell[data-state="sent"] .ul-ss-plane { opacity: 0; transform: translate(10px, -10px) scale(.5); }
.ul-ss-shell[data-state="sent"] .ul-ss-check { opacity: 1; transform: scale(1); }
.ul-ss-input {
  position: relative;
  z-index: 2;
  flex: 1;
  min-width: 0;
  height: 44px;
  border: 0;
  background: transparent;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 500;
  color: #141414;
  outline: none;
  transition: opacity .2s ease;
}
.ul-ss-input::placeholder { color: #8c8c94; }
.ul-ss-shell[data-dragging="true"] .ul-ss-input { opacity: .35; }
.ul-ss-shell[data-state="sent"] .ul-ss-input { opacity: 0; pointer-events: none; }
.ul-ss-sent-pill {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  pointer-events: none;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity .25s ease, transform .35s cubic-bezier(.22, 1, .36, 1);
}
.ul-ss-shell[data-state="sent"] .ul-ss-sent-pill { opacity: 1; transform: none; }
.ul-ss-attach {
  position: relative;
  z-index: 5;
  flex: none;
  width: 44px;
  height: 44px;
  margin-right: 2px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, .85);
  color: #141414;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, .08);
  transition: transform .25s cubic-bezier(.3, 1.5, .5, 1), background-color .2s ease, opacity .2s ease;
}
.ul-ss-attach:hover { transform: scale(1.06); background: #fff; }
.ul-ss-attach:active { transform: scale(.94); }
.ul-ss-shell[data-dragging="true"] .ul-ss-attach,
.ul-ss-shell[data-state="sent"] .ul-ss-attach { opacity: .2; pointer-events: none; }
.ul-ss-plus {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  transition: transform .32s cubic-bezier(.3, 1.5, .5, 1), opacity .2s ease;
}
.ul-ss-plus svg { width: 19px; height: 19px; }
.ul-ss-attach[data-has-images="true"] .ul-ss-plus { opacity: 0; transform: scale(.4) rotate(90deg); }
.ul-ss-stack {
  position: relative;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  pointer-events: none;
  opacity: 0;
  transform: scale(.6);
  transition: opacity .25s ease, transform .35s cubic-bezier(.3, 1.5, .5, 1);
}
.ul-ss-attach[data-has-images="true"] .ul-ss-stack { opacity: 1; transform: scale(1); }
.ul-ss-mini {
  position: absolute;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  object-fit: cover;
  border: 1.5px solid #fff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, .2);
  transform: translate(var(--tx, 0px), var(--ty, 0px)) rotate(var(--rot, 0deg)) scale(var(--sc, 1));
  transition: transform .42s cubic-bezier(.22, 1.4, .36, 1), opacity .25s ease;
  animation: ul-ss-pop .42s cubic-bezier(.22, 1.45, .36, 1) both;
}
.ul-ss-attach.launching .ul-ss-mini {
  transform: translate(18px, -28px) rotate(16deg) scale(.35);
  opacity: 0;
}
@keyframes ul-ss-pop {
  from { opacity: 0; transform: translate(0, 10px) rotate(-18deg) scale(.35); }
}
.ul-ss-badge {
  position: absolute;
  top: -3px;
  right: -3px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 99px;
  background: #141414;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  display: grid;
  place-items: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, .2);
}
.ul-ss-badge[hidden] { display: none; }
.ul-ss-picker {
  position: absolute;
  right: 0;
  bottom: calc(100% + 10px);
  z-index: 30;
  width: 248px;
  padding: 12px;
  border-radius: 20px;
  background: #fff;
  border: 1px solid #e7e7ea;
  box-shadow: 0 18px 44px rgba(0, 0, 0, .14);
  transform-origin: bottom right;
  animation: ul-ss-sheet .28s cubic-bezier(.22, 1.3, .36, 1) both;
}
.ul-ss-picker[hidden] { display: none; }
@keyframes ul-ss-sheet {
  from { opacity: 0; transform: translateY(8px) scale(.92); }
}
.ul-ss-picker-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: #52525b;
  margin-bottom: 10px;
}
.ul-ss-clear {
  border: 0;
  background: #f1f1f4;
  color: #141414;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 99px;
  cursor: pointer;
}
.ul-ss-clear[hidden] { display: none; }
.ul-ss-thumbs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}
.ul-ss-swatch {
  position: relative;
  aspect-ratio: 1;
  border: 0;
  padding: 0;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  background: #f4f4f6;
  transition: transform .22s cubic-bezier(.3, 1.5, .5, 1), box-shadow .2s ease;
}
.ul-ss-swatch:hover { transform: translateY(-2px) scale(1.04); }
.ul-ss-swatch img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ul-ss-swatch[data-selected="true"] {
  box-shadow: 0 0 0 2.5px #0a6cff;
  transform: scale(.94);
}
.ul-ss-upload {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  border-radius: 12px;
  background: #f4f4f6;
  font-size: 12.5px;
  font-weight: 600;
  color: #141414;
  cursor: pointer;
  transition: background-color .15s ease;
}
.ul-ss-upload:hover { background: #e8e8ec; }
.ul-ss-status {
  font-size: 12.5px;
  color: #767676;
  text-align: center;
  min-height: 18px;
}`,
  js: `(() => {
  ${SHARED_GATHER_ENGINE_JS}

  const PRESETS = [
    {
      id: 'sunset',
      label: 'Sunset dunes',
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a18"/><stop offset="1" stop-color="#af002d"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="84" cy="34" r="18" fill="#ffd166"/><path d="M0 84 Q38 58 76 80 T120 74 L120 120 L0 120Z" fill="#5e1742" opacity=".75"/></svg>')
    },
    {
      id: 'ocean',
      label: 'Ocean wave',
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00c6ff"/><stop offset="1" stop-color="#0052d4"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><path d="M0 72 Q30 50 60 68 T120 58 L120 120 L0 120Z" fill="#ffffff" opacity=".28"/><circle cx="34" cy="34" r="14" fill="#a5f3fc" opacity=".75"/></svg>')
    },
    {
      id: 'aurora',
      label: 'Aurora mist',
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#10b981"/><stop offset=".5" stop-color="#06b6d4"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="62" cy="54" r="28" fill="#fef08a" opacity=".42"/></svg>')
    },
    {
      id: 'blossom',
      label: 'Studio coral',
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="42" cy="40" r="20" fill="#fff" opacity=".32"/><circle cx="82" cy="78" r="26" fill="#fde047" opacity=".35"/></svg>')
    }
  ];

  const STACK_POSES = [
    { tx: 0, ty: 0, rot: -4, sc: 1 },
    { tx: -4, ty: -2, rot: -12, sc: 0.94 },
    { tx: 4, ty: 1, rot: 8, sc: 0.9 },
    { tx: -2, ty: 3, rot: 14, sc: 0.86 }
  ];

  document.querySelectorAll('.ul-ss-demo').forEach(demo => {
    if (demo.dataset.init) return;
    demo.dataset.init = '1';

    const shell = demo.querySelector('[data-ss-shell]');
    const track = demo.querySelector('[data-ss-track]');
    const fill = demo.querySelector('[data-ss-fill]');
    const thumb = demo.querySelector('[data-ss-thumb]');
    const input = demo.querySelector('.ul-ss-input');
    const sentPill = demo.querySelector('.ul-ss-sent-pill');
    const attachBtn = demo.querySelector('.ul-ss-attach');
    const stack = demo.querySelector('.ul-ss-stack');
    const badge = demo.querySelector('.ul-ss-badge');
    const picker = demo.querySelector('.ul-ss-picker');
    const thumbsBox = demo.querySelector('.ul-ss-thumbs');
    const clearBtn = demo.querySelector('.ul-ss-clear');
    const fileInput = demo.querySelector('input[type="file"]');
    const statusEl = demo.querySelector('.ul-ss-status');

    let selected = [];
    let progress = 0, dragging = false, locked = false, startX = 0, maxTravel = 1, resetTimer = 0;

    const renderStack = () => {
      const count = selected.length;
      attachBtn.dataset.hasImages = String(count > 0);
      badge.hidden = count < 2;
      badge.textContent = String(count);
      clearBtn.hidden = count === 0;
      stack.innerHTML = '';
      selected.slice(-4).forEach((item, idx, arr) => {
        const img = document.createElement('img');
        img.className = 'ul-ss-mini';
        img.src = item.src;
        img.alt = item.label || 'Attached';
        const pose = STACK_POSES[(arr.length - 1 - idx) % STACK_POSES.length];
        img.style.setProperty('--tx', pose.tx + 'px');
        img.style.setProperty('--ty', pose.ty + 'px');
        img.style.setProperty('--rot', pose.rot + 'deg');
        img.style.setProperty('--sc', String(pose.sc));
        img.style.zIndex = String(idx + 1);
        stack.appendChild(img);
      });
      thumbsBox.querySelectorAll('.ul-ss-swatch').forEach(btn => {
        btn.dataset.selected = String(selected.some(s => s.id === btn.dataset.presetId));
      });
    };

    PRESETS.forEach(preset => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ul-ss-swatch';
      b.dataset.presetId = preset.id;
      b.title = preset.label;
      b.innerHTML = '<img src="' + preset.src + '" alt="' + preset.label + '" />';
      b.addEventListener('click', () => {
        const exists = selected.findIndex(s => s.id === preset.id);
        if (exists >= 0) selected.splice(exists, 1);
        else selected.push(preset);
        renderStack();
      });
      thumbsBox.appendChild(b);
    });

    const setPickerOpen = (open) => {
      picker.hidden = !open;
      attachBtn.setAttribute('aria-expanded', String(open));
      shell.toggleAttribute('data-picker-open', open);
    };

    attachBtn.addEventListener('pointerdown', e => e.stopPropagation());
    attachBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (locked) return;
      setPickerOpen(picker.hidden);
    });

    clearBtn.addEventListener('click', () => {
      selected = [];
      renderStack();
    });

    fileInput.addEventListener('change', () => {
      const files = [...(fileInput.files || [])];
      files.forEach((f, i) => {
        const reader = new FileReader();
        reader.onload = () => {
          selected.push({ id: 'file-' + Date.now() + '-' + i, label: f.name, src: String(reader.result) });
          renderStack();
        };
        reader.readAsDataURL(f);
      });
      fileInput.value = '';
    });

    document.addEventListener('pointerdown', e => {
      if (!picker.hidden && !shell.contains(e.target)) setPickerOpen(false);
    });

    const paintSlide = (p, animate = false) => {
      progress = gClamp(p, 0, 1);
      maxTravel = Math.max(1, track.clientWidth - thumb.offsetWidth - 10);
      const px = progress * maxTravel;
      thumb.style.transition = animate ? 'transform .36s cubic-bezier(.22, 1, .36, 1)' : 'none';
      fill.style.transition = animate ? 'width .36s cubic-bezier(.22, 1, .36, 1), opacity .18s ease, background .25s ease' : 'none';
      thumb.style.transform = 'translateX(' + px + 'px)';
      fill.style.width = (thumb.offsetWidth + px) + 'px';
    };

    const completeSend = () => {
      locked = true;
      setPickerOpen(false);
      paintSlide(1, true);
      shell.dataset.state = 'sent';
      const msg = input.value.trim();
      const count = selected.length;
      sentPill.textContent = count > 0
        ? 'Sent ' + count + ' image' + (count > 1 ? 's' : '') + (msg ? ' + note' : '')
        : (msg ? 'Sent "' + msg.slice(0, 18) + (msg.length > 18 ? '…' : '') + '"' : 'Sent with ripple');
      statusEl.textContent = count > 0 ? 'Rippled out ' + count + ' attached image' + (count > 1 ? 's' : '') : 'Optical send ripple dispatched';

      const tr = thumb.getBoundingClientRect();
      triggerGatherRipple({ x: tr.left + tr.width / 2, y: tr.top + tr.height / 2 }, { keep: thumb, span: 440 });
      if (count > 0) attachBtn.classList.add('launching');

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        shell.dataset.state = 'idle';
        attachBtn.classList.remove('launching');
        input.value = '';
        selected = [];
        renderStack();
        paintSlide(0, true);
        statusEl.textContent = 'Type a note, attach photos, then slide the plane →';
        locked = false;
      }, 1750);
    };

    thumb.addEventListener('pointerdown', e => {
      if (e.button !== 0 || locked) return;
      e.stopPropagation();
      setPickerOpen(false);
      thumb.setPointerCapture(e.pointerId);
      dragging = true;
      shell.dataset.dragging = 'true';
      maxTravel = Math.max(1, track.clientWidth - thumb.offsetWidth - 10);
      startX = e.clientX - progress * maxTravel;
    });

    thumb.addEventListener('pointermove', e => {
      if (!dragging) return;
      paintSlide((e.clientX - startX) / maxTravel, false);
    });

    const release = () => {
      if (!dragging) return;
      dragging = false;
      delete shell.dataset.dragging;
      if (progress >= 0.72) completeSend();
      else paintSlide(0, true);
    };

    thumb.addEventListener('pointerup', release);
    thumb.addEventListener('pointercancel', release);
    addEventListener('resize', () => paintSlide(progress, false));
  });
})();`
};
