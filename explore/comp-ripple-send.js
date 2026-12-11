window.EXPLORE_COMPONENTS = window.EXPLORE_COMPONENTS || {};

const SHARED_GATHER_ENGINE_JS = `const GATHER = {
  span: 420, reach: 1.15, in: 360, release: 220, run: 1100,
  ramp: 140, ringIn: 120, peek: 0.08, tight: 28,
  pull: 0.16, falloff: 0.45, haze: 16, crest: 22, trough: 8, wake: 14, split: 2
};
const gClamp = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const gEase = (t) => t * t * (3 - 2 * t);
const gSvgCache = new Map();
const gCleanCache = new WeakMap();
const gCorsImages = new Map();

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

function gIsClean(source, key = '') {
  if (!source) return false;
  const known = gCleanCache.get(source);
  if (known && known.key === key) return known.ok;
  let ok = false;
  try {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 1;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    if (pctx) {
      pctx.drawImage(source, 0, 0, 1, 1);
      pctx.getImageData(0, 0, 1, 1);
      ok = true;
    }
  } catch {}
  try { gCleanCache.set(source, { key, ok }); } catch {}
  return ok;
}

function gImageCopy(src) {
  let img = gCorsImages.get(src);
  if (!img) {
    if (gCorsImages.size > 120) gCorsImages.clear();
    img = new Image();
    try {
      const u = new URL(src, location.href);
      if (u.protocol !== 'data:' && u.protocol !== 'blob:' && u.origin !== location.origin) {
        img.crossOrigin = 'anonymous';
      }
    } catch {}
    img.decoding = 'async';
    img.src = src;
    gCorsImages.set(src, img);
  }
  return img;
}

function gDrawSvg(ctx, svg, color, box, onStale) {
  const clone = svg.cloneNode(true);
  clone.setAttribute('width', String(Math.max(1, box.w)));
  clone.setAttribute('height', String(Math.max(1, box.h)));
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
  if (img.complete && img.naturalWidth > 0 && gIsClean(img, key)) {
    try { ctx.drawImage(img, box.x, box.y, box.w, box.h); } catch {}
  } else if (!img.complete && onStale) {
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
    const text = (node.textContent || '').replace(/\\s+/g, ' ').trim();
    if (!text) return;
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    if (!rects.some(intersects)) return;
    const outText = style.textTransform === 'uppercase' ? text.toUpperCase() : text;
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
    if (r) ctx.fillText(outText, r.left - originX, r.top - originY + (r.height + ascent - descent) / 2);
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
      if (ctx.roundRect) ctx.roundRect(box.x, box.y, box.w, box.h, radius);
      else ctx.rect(box.x, box.y, box.w, box.h);
      ctx.fillStyle = style.backgroundColor;
      ctx.fill();
    }
    const bw = parseFloat(style.borderTopWidth) || 0;
    if (bw > 0 && style.borderTopStyle !== 'none' && gVisibleColor(style.borderTopColor)) {
      ctx.beginPath();
      const bx = box.x + bw / 2, by = box.y + bw / 2, bww = Math.max(0, box.w - bw), bhh = Math.max(0, box.h - bw);
      if (ctx.roundRect) ctx.roundRect(bx, by, bww, bhh, Math.max(0, radius - bw / 2));
      else ctx.rect(bx, by, bww, bhh);
      ctx.lineWidth = bw;
      ctx.strokeStyle = style.borderTopColor;
      ctx.stroke();
    }
    if (el instanceof HTMLCanvasElement) {
      if (el.width > 0 && el.height > 0 && gIsClean(el)) {
        try { ctx.drawImage(el, box.x, box.y, box.w, box.h); } catch {}
      }
      ctx.restore();
      return;
    }
    if (el instanceof HTMLImageElement) {
      const src = el.currentSrc || el.src;
      if (src) {
        const safeImg = el.complete && el.naturalWidth > 0 && gIsClean(el, src) ? el : gImageCopy(src);
        if (safeImg.complete && safeImg.naturalWidth > 0 && gIsClean(safeImg, src)) {
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(box.x, box.y, box.w, box.h, radius);
          else ctx.rect(box.x, box.y, box.w, box.h);
          ctx.clip();
          try { ctx.drawImage(safeImg, box.x, box.y, box.w, box.h); } catch {}
        }
      }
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
      if (ctx.roundRect) ctx.roundRect(box.x, box.y, box.w, box.h, radius);
      else ctx.rect(box.x, box.y, box.w, box.h);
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
  const existing = globalThis[key];
  if (existing && existing.gl && !existing.gl.isContextLost()) return existing;
  if (existing === null) globalThis[key] = undefined;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  const picture = document.createElement('canvas');
  const ctx = picture.getContext('2d');
  if (!gl || !ctx) { globalThis[key] = null; return null; }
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
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { globalThis[key] = null; return null; }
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
  const field = { canvas, gl, at, tex: null, tw: 0, th: 0, picture, ctx, run: null };
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (field.run) field.run.end();
    if (globalThis[key] === field) globalThis[key] = undefined;
  });
  globalThis[key] = field;
  return field;
}

function triggerGatherRipple(point, options = {}) {
  try {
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
      if (!gIsClean(picture)) return false;
      gl.bindTexture(gl.TEXTURE_2D, f.tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      gl.generateMipmap(gl.TEXTURE_2D);
      return true;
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
    if (!take()) return null;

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
  } catch (err) {
    return null;
  }
}`;

window.EXPLORE_COMPONENTS['ripple-send'] = {
  title: 'Ripple send',
  meta: 'Buttons · Extracted sweep gather & chromatic ripple',
  cat: 'buttons',
  collection: 'liquid-glass',
  spanWide: false,
  html: `<div class="ul-rs-root">
  <div class="ul-rs-stage">
    <div class="ul-rs-field" aria-hidden="true">
      <span class="ul-rs-chip ul-rs-c1"></span>
      <span class="ul-rs-chip ul-rs-c2"></span>
      <span class="ul-rs-chip ul-rs-c3"></span>
      <span class="ul-rs-chip ul-rs-c4"></span>
      <span class="ul-rs-ring"></span>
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
  </div>
  <p class="ul-rs-hint">Tap to gather &amp; ripple outward</p>
</div>`,
  css: `.ul-rs-root, .ul-rs-root * { box-sizing: border-box; }
.ul-rs-root {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 220px;
  padding: 20px 24px 24px;
  font-family: "Inter Tight", ui-sans-serif, system-ui, sans-serif;
}
.ul-rs-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 240px;
  height: 142px;
}
.ul-rs-field {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
.ul-rs-ring {
  width: 144px;
  height: 144px;
  border-radius: 50%;
  border: 1.5px dashed rgba(20, 20, 20, .11);
}
.ul-rs-chip {
  position: absolute;
  border-radius: 99px;
}
.ul-rs-c1 { width: 42px; height: 14px; background: #93c5fd; transform: translate(-84px, -46px) rotate(-14deg); }
.ul-rs-c2 { width: 32px; height: 14px; background: #f9a8d4; transform: translate(82px, -44px) rotate(12deg); }
.ul-rs-c3 { width: 36px; height: 14px; background: #6ee7b7; transform: translate(-78px, 44px) rotate(10deg); }
.ul-rs-c4 { width: 40px; height: 14px; background: #fcd34d; transform: translate(84px, 42px) rotate(-12deg); }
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
.ul-rs-icon { position: relative; width: 19px; height: 19px; display: flex; align-items: center; justify-content: center; }
.ul-rs-icon svg {
  position: absolute;
  inset: 0;
  width: 19px;
  height: 19px;
  display: block;
  transition: transform .42s cubic-bezier(.22, 1, .36, 1), opacity .22s ease;
}
.ul-rs-check { opacity: 0; transform: scale(.5) rotate(-18deg); }
.ul-rs-btn[data-state="sending"] .ul-rs-plane {
  transform: translate(12px, -12px) scale(.65);
  opacity: 0;
}
.ul-rs-btn[data-state="sent"] .ul-rs-plane { opacity: 0; transform: scale(.5); }
.ul-rs-btn[data-state="sent"] .ul-rs-check { opacity: 1; transform: scale(1) rotate(0deg); }
.ul-rs-hint { position: relative; z-index: 2; margin: 0; font-size: 13px; color: #767676; }`,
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

      btn.dataset.state = 'sending';
      label.textContent = 'Sending';
      triggerGatherRipple({ x, y }, { keep: btn, span: 400 });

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
  meta: 'Liquid Glass · Live message bar, photo stack & optical ripple',
  cat: 'inputs',
  collection: 'liquid-glass',
  templateName: 'slide-to-confirm',
  spanWide: true,
  effectModule: 'https://mach-components-db.codalchemy.workers.dev/templates/slide-to-confirm/effect.js',
  files: {
    effectJs: 'https://mach-components-db.codalchemy.workers.dev/templates/slide-to-confirm/effect.js',
    effectCss: 'https://mach-components-db.codalchemy.workers.dev/templates/slide-to-confirm/effect.css'
  },
  html: `<div class="lg-slide-demo ul-ss-demo">
  <div class="lg-slide-wrap ul-ss-wrap" data-ss-shell>
    <div class="ul-ss-picker" aria-hidden="true">
      <div class="ul-ss-picker-head">
        <span>Attach photos</span>
        <button type="button" class="ul-ss-clear" hidden>Clear</button>
      </div>
      <div class="ul-ss-thumbs"></div>
      <label class="ul-ss-upload">
        <input type="file" accept="image/*" multiple hidden />
        <span>+ Upload from device</span>
      </label>
    </div>

    <div
      role="slider"
      tabindex="0"
      aria-label="Slide to send"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="0"
      data-glass-host
      data-glass-slide-root
      data-slide-send-root
      data-label="Slide to send"
      data-pending-label="Sending"
      data-success-label="Sent"
      data-state="idle"
      class="lg-slide-root ul-ss-root"
    >
      <canvas aria-hidden="true" class="lg-slide-canvas"></canvas>
      <span aria-hidden="true" data-glass-slide="track" class="lg-slide-track">
        <span data-glass-slide="bed" class="lg-slide-bed"></span>
        <span data-glass-slide="done" class="lg-slide-done"></span>
        <span data-glass-slide="status" class="lg-slide-status">
          <span data-glass-slide="status-text"></span>
        </span>
      </span>

      <span aria-hidden="true" data-glass-slide="label" class="lg-slide-label ul-ss-label">
        <span class="lg-slide-shimmer">
          <span class="lg-slide-dim ul-ss-dim">Slide to send</span>
          <span data-glass-slide="band" class="lg-slide-band">
            <span class="lg-slide-lit ul-ss-lit">Slide to send</span>
          </span>
        </span>
      </span>

      <input
        type="text"
        class="ul-ss-input"
        aria-label="Message to send"
        maxlength="64"
        autocomplete="off"
        spellcheck="false"
      />

      <span aria-hidden="true" data-glass-slide="fill" class="lg-slide-fill">
        <span data-glass-slide="copy" class="lg-slide-copy ul-ss-copy">Slide to send</span>
      </span>

      <button
        type="button"
        class="ul-ss-attach"
        aria-label="Attach photos"
        aria-expanded="false"
      >
        <span class="ul-ss-plus" aria-hidden="true">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <span class="ul-ss-stack" aria-hidden="true"></span>
      </button>

      <span aria-hidden="true" data-glass-slide="thumb" class="lg-slide-thumb">
        <span data-glass-slide="disc" class="lg-slide-disc"></span>
        <span data-glass-slide="mark" class="lg-slide-mark">
          <span data-glass-slide="glyph" class="lg-slide-glyph ul-ss-plane-glyph">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 3 10.5 13.5" />
              <path d="M21 3 14.5 21 10.5 13.5 3 9.5 21 3Z" />
            </svg>
          </span>
        </span>
        <span data-glass-slide="spinner" class="lg-slide-stacked">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" data-glass-spin>
            <path d="M21 12a9 9 0 1 1-6.22-8.56" />
          </svg>
        </span>
        <span data-glass-slide="check" class="lg-slide-stacked lg-slide-check">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4.5 12.75L10.5 18.75L19.5 5.25" />
          </svg>
        </span>
      </span>
    </div>
  </div>

  <div class="ul-ss-bottom">
    <button type="button" class="lg-slide-reset" data-slide-send-reset>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
      </svg>
      <span>Reset slider</span>
    </button>
    <span class="ul-ss-note" aria-live="polite"></span>
  </div>
</div>`,
  css: `/* Exact slide-to-confirm Liquid Glass core + slide-send input & attachment slots */
.ul-ss-demo.lg-slide-demo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px 12px;
  width: 100%;
}

.lg-slide-wrap.ul-ss-wrap {
  position: relative;
  width: 340px;
  max-width: 100%;
}

.lg-slide-root {
  position: relative;
  isolation: isolate;
  display: block;
  width: 100%;
  height: 56px;
  border-radius: 9999px;
  font-size: 15px;
  font-weight: 500;
  white-space: nowrap;
  color: #525252;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
  outline: none;
}

html.dark .lg-slide-root {
  color: #d4d4d4;
}

.lg-slide-root:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: 2px;
}

.lg-slide-canvas {
  position: absolute;
  z-index: 30;
  max-width: none;
  pointer-events: none;
  width: 0;
  height: 0;
}

.lg-slide-track {
  position: absolute;
  inset: 0;
}

.lg-slide-bed {
  position: absolute;
  inset: -8px 0;
  border-radius: 9999px;
  background: rgba(0, 0, 0, 0.06);
  clip-path: inset(8px 0 round 999px);
}

html.dark .lg-slide-bed {
  background: rgba(255, 255, 255, 0.1);
}

.lg-slide-done {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: #3291ff;
  color: #ffffff;
  opacity: 0;
}

.lg-slide-status {
  position: absolute;
  top: 0;
  right: 100%;
  display: flex;
  align-items: center;
  height: 100%;
  padding-right: 12px;
  color: #171717;
  opacity: 0;
}

html.dark .lg-slide-status {
  color: #ffffff;
}

.lg-slide-label {
  position: absolute;
  inset: 0 0 0 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 0 8px;
}

.ul-ss-root .ul-ss-label {
  inset: 0 48px 0 56px;
  padding: 0 8px;
  pointer-events: none;
}

.ul-ss-root[data-ss-has-text="true"]:not([data-ss-sliding]):not([data-glass-moving]) .ul-ss-label {
  opacity: 0 !important;
}

.lg-slide-shimmer {
  position: relative;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lg-slide-dim {
  color: #a3a3a3;
}

.ul-ss-root[data-ss-has-text="true"] .ul-ss-dim {
  color: #171717;
}

html.dark .lg-slide-dim {
  color: #737373;
}

.lg-slide-band {
  position: absolute;
  inset: 0;
  transform: translateX(-75%);
  color: #000000;
}

html.dark .lg-slide-band {
  color: #ffffff;
}

.lg-slide-lit {
  position: absolute;
  inset: 0;
  transform: translateX(75%);
}

.lg-slide-fill {
  position: absolute;
  top: -4px;
  left: 4px;
  width: 48px;
  height: 64px;
  overflow: hidden;
  border-radius: 9999px;
  background: #3291ff;
  color: #ffffff;
  clip-path: inset(8px 0 round 999px);
}

.lg-slide-copy {
  position: absolute;
  top: 4px;
  left: 52px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 0 8px;
}

.ul-ss-root .ul-ss-copy {
  box-sizing: border-box;
  padding: 0 56px 0 8px;
  text-overflow: ellipsis;
}

.ul-ss-input {
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: 56px;
  right: 48px;
  z-index: 22;
  min-width: 0;
  border: 0;
  margin: 0;
  padding: 0 8px;
  background: transparent;
  text-align: center;
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  color: #171717;
  -webkit-text-fill-color: #171717;
  caret-color: #3291ff;
  outline: none;
  transition: opacity 0.16s ease;
}

.ul-ss-root[data-ss-sliding] .ul-ss-input,
.ul-ss-root[data-glass-traveling] .ul-ss-input,
.ul-ss-root[data-state="pending"] .ul-ss-input,
.ul-ss-root[data-state="success"] .ul-ss-input {
  opacity: 0;
  pointer-events: none;
}

.lg-slide-thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  z-index: 40;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #171717;
  pointer-events: none;
  transition: color 0.15s ease;
}

.lg-slide-disc {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.14), 0 3px 8px rgba(0, 0, 0, 0.12);
}

.lg-slide-mark {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
}

.lg-slide-glyph {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
}

.ul-ss-plane-glyph svg {
  display: block;
  width: 18px;
  height: 18px;
  transform: translate(0.5px, -0.5px);
}

.lg-slide-stacked {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
}

.lg-slide-stacked svg {
  display: block;
}

.lg-slide-check {
  color: var(--glass-slide-ink, #ffffff);
}

/* Rear + attachment trigger: ZERO background */
.ul-ss-attach {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 45;
  width: 42px;
  height: 42px;
  margin: 0;
  padding: 0;
  border: 0 !important;
  border-radius: 9999px;
  background: transparent !important;
  box-shadow: none !important;
  color: #52525b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.28s cubic-bezier(0.22, 1.4, 0.36, 1), color 0.18s ease, opacity 0.2s ease;
}

.ul-ss-attach:hover {
  color: #171717;
  transform: translateY(-50%) scale(1.1);
}

.ul-ss-attach:active {
  transform: translateY(-50%) scale(0.92);
}

.ul-ss-attach:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: 1px;
}

.ul-ss-root[data-ss-sliding] .ul-ss-attach,
.ul-ss-root[data-glass-traveling] .ul-ss-attach,
.ul-ss-root[data-state="pending"] .ul-ss-attach,
.ul-ss-root[data-state="success"] .ul-ss-attach {
  opacity: 0;
  pointer-events: none;
  transform: translateY(-50%) scale(0.7);
}

.ul-ss-plus {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.34s cubic-bezier(0.22, 1.4, 0.36, 1), opacity 0.2s ease, filter 0.2s ease;
}

.ul-ss-plus svg {
  display: block;
}

.ul-ss-attach[data-has-images="true"] .ul-ss-plus {
  opacity: 0;
  filter: blur(4px);
  transform: scale(0.35) rotate(90deg);
}

.ul-ss-stack {
  position: relative;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: 0;
  transform: scale(0.55);
  transition: opacity 0.24s ease, transform 0.36s cubic-bezier(0.22, 1.45, 0.36, 1);
}

.ul-ss-attach[data-has-images="true"] .ul-ss-stack {
  opacity: 1;
  transform: scale(1);
}

.ul-ss-mini {
  position: absolute;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  object-fit: cover;
  border: 1.5px solid #ffffff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
  transform: translate(var(--tx, 0px), var(--ty, 0px)) rotate(var(--rot, 0deg)) scale(var(--sc, 1));
  transition: transform 0.42s cubic-bezier(0.22, 1.4, 0.36, 1), opacity 0.28s ease;
  animation: ul-ss-pop 0.44s cubic-bezier(0.22, 1.45, 0.36, 1) both;
}

.ul-ss-attach.launching .ul-ss-mini {
  transform: translate(22px, -26px) rotate(18deg) scale(0.3);
  opacity: 0;
}

@keyframes ul-ss-pop {
  from {
    opacity: 0;
    filter: blur(4px);
    transform: translate(0, 12px) rotate(-20deg) scale(0.25);
  }
}

.ul-ss-picker {
  position: absolute;
  right: 0;
  bottom: calc(100% + 12px);
  z-index: 60;
  width: 256px;
  padding: 12px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.96);
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.16);
  transform-origin: bottom right;
  opacity: 0;
  filter: blur(6px);
  transform: translateY(8px) scale(0.92);
  pointer-events: none;
  transition: opacity 0.24s ease, filter 0.24s ease, transform 0.32s cubic-bezier(0.22, 1.3, 0.36, 1);
}

.ul-ss-wrap[data-picker-open] .ul-ss-picker {
  opacity: 1;
  filter: blur(0);
  transform: none;
  pointer-events: auto;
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

.ul-ss-clear[hidden] {
  display: none;
}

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
  transition: transform 0.24s cubic-bezier(0.3, 1.5, 0.5, 1), box-shadow 0.2s ease;
}

.ul-ss-swatch:hover {
  transform: translateY(-2px) scale(1.05);
}

.ul-ss-swatch img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ul-ss-swatch[data-selected="true"] {
  box-shadow: 0 0 0 2.5px #3291ff;
  transform: scale(0.93);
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
  transition: background-color 0.15s ease;
}

.ul-ss-upload:hover {
  background: #e8e8ec;
}

.ul-ss-bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 24px;
}

.lg-slide-reset {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  padding: 4px 8px;
  font-family: inherit;
  font-size: 13px;
  color: #52525b;
  cursor: pointer;
}

.lg-slide-reset:hover {
  color: #18181b;
}

.ul-ss-note {
  font-size: 12.5px;
  color: #71717a;
}

.ul-ss-note:empty {
  display: none;
}

/* effect.css — exact slide-to-confirm WebGL2 optical & keyframe rules */
[data-glass-host] {
  position: relative;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
}

[data-glass-moving] [data-glass-slide="disc"] {
  opacity: 0 !important;
}

[data-glass-traveling] [data-glass-slide="thumb"] {
  color: var(--glass-slide-ink, #ffffff);
}

@keyframes glass-spin {
  to {
    transform: rotate(1turn);
  }
}

[data-glass-spin] {
  animation: glass-spin 0.8s linear infinite;
}

@keyframes glass-in {
  from {
    opacity: 0;
    filter: blur(3px);
    transform: translateY(4px);
  }
}

[data-glass-in] {
  animation: glass-in 0.32s cubic-bezier(0.23, 1, 0.32, 1) both;
}

@media (prefers-reduced-motion: reduce) {
  [data-glass-spin],
  [data-glass-in] {
    animation-duration: 0.15s;
  }
}`,
  js: `import { attachGlassSlideToConfirm } from './effect.js';

${SHARED_GATHER_ENGINE_JS}

const PRESETS = [
  {
    id: 'sunset',
    label: 'Sunset dunes',
    src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a18"/><stop offset="1" stop-color="#af002d"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="84" cy="34" r="18" fill="#ffd166"/><path d="M0 84 Q38 58 76 80 T120 74 L120 120 L0 120Z" fill="#5e1742" opacity=".75"/></svg>')
  },
  {
    id: 'ocean',
    label: 'Ocean wave',
    src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00c6ff"/><stop offset="1" stop-color="#0052d4"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><path d="M0 72 Q30 50 60 68 T120 58 L120 120 L0 120Z" fill="#ffffff" opacity=".28"/><circle cx="34" cy="34" r="14" fill="#a5f3fc" opacity=".75"/></svg>')
  },
  {
    id: 'aurora',
    label: 'Aurora mist',
    src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#10b981"/><stop offset=".5" stop-color="#06b6d4"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="62" cy="54" r="28" fill="#fef08a" opacity=".42"/></svg>')
  },
  {
    id: 'blossom',
    label: 'Studio coral',
    src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="42" cy="40" r="20" fill="#fff" opacity=".32"/><circle cx="82" cy="78" r="26" fill="#fde047" opacity=".35"/></svg>')
  }
];

const STACK_POSES = [
  { tx: 0, ty: 0, rot: -4, sc: 1 },
  { tx: -4, ty: -2, rot: -12, sc: 0.94 },
  { tx: 4, ty: 1, rot: 8, sc: 0.9 },
  { tx: -2, ty: 3, rot: 14, sc: 0.86 }
];

document.querySelectorAll('.ul-ss-demo').forEach((demo) => {
  if (demo.dataset.init) return;
  demo.dataset.init = '1';

  const wrap = demo.querySelector('[data-ss-shell]');
  const root = demo.querySelector('[data-slide-send-root]');
  const resetBtn = demo.querySelector('[data-slide-send-reset]');
  const noteEl = demo.querySelector('.ul-ss-note');
  const inputEl = root.querySelector('.ul-ss-input');
  const dimEl = root.querySelector('.ul-ss-dim');
  const litEl = root.querySelector('.ul-ss-lit');
  const copyEl = root.querySelector('.ul-ss-copy');
  const statusTextEl = root.querySelector('[data-glass-slide="status-text"]');
  const thumbEl = root.querySelector('[data-glass-slide="thumb"]');
  const attachBtn = root.querySelector('.ul-ss-attach');
  const stackEl = root.querySelector('.ul-ss-stack');
  const picker = wrap.querySelector('.ul-ss-picker');
  const thumbsBox = wrap.querySelector('.ul-ss-thumbs');
  const clearBtn = wrap.querySelector('.ul-ss-clear');
  const fileInput = wrap.querySelector('input[type="file"]');

  if (!root || !attachBtn || !inputEl) return;

  let selected = [];
  let pendingSummary = { msg: '', count: 0 };

  const syncTextLabels = (val) => {
    const clean = val.trim();
    const display = clean || 'Slide to send';
    root.dataset.ssHasText = String(clean.length > 0);
    if (dimEl) dimEl.textContent = display;
    if (litEl) litEl.textContent = display;
    if (copyEl) copyEl.textContent = display;
  };

  const setPickerOpen = (open) => {
    wrap.toggleAttribute('data-picker-open', open);
    picker.setAttribute('aria-hidden', String(!open));
    attachBtn.setAttribute('aria-expanded', String(open));
  };

  const renderStack = () => {
    const count = selected.length;
    attachBtn.dataset.hasImages = String(count > 0);
    clearBtn.hidden = count === 0;
    stackEl.innerHTML = '';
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
      stackEl.appendChild(img);
    });
    thumbsBox.querySelectorAll('.ul-ss-swatch').forEach((btn) => {
      btn.dataset.selected = String(selected.some((s) => s.id === btn.dataset.presetId));
    });
  };

  PRESETS.forEach((preset) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ul-ss-swatch';
    b.dataset.presetId = preset.id;
    b.title = preset.label;
    b.innerHTML = '<img src="' + preset.src + '" alt="' + preset.label + '" />';
    b.addEventListener('click', () => {
      const idx = selected.findIndex((s) => s.id === preset.id);
      if (idx >= 0) selected.splice(idx, 1);
      else selected.push(preset);
      renderStack();
    });
    thumbsBox.appendChild(b);
  });

  inputEl.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    setPickerOpen(false);
  });
  inputEl.addEventListener('keydown', (e) => {
    e.stopPropagation();
  });
  inputEl.addEventListener('keyup', (e) => {
    e.stopPropagation();
  });
  inputEl.addEventListener('input', () => {
    syncTextLabels(inputEl.value);
  });

  attachBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  attachBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (root.dataset.state !== 'idle') return;
    setPickerOpen(!wrap.hasAttribute('data-picker-open'));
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

  const onOutsideDown = (e) => {
    if (wrap.hasAttribute('data-picker-open') && !wrap.contains(e.target)) {
      setPickerOpen(false);
    }
  };
  document.addEventListener('pointerdown', onOutsideDown);

  let slidingGuardTimer = 0;
  const syncSlidingAttr = () => {
    if (root.dataset.state === 'idle' && !('glassMoving' in root.dataset)) {
      root.removeAttribute('data-ss-sliding');
    }
  };
  const mo = new MutationObserver(syncSlidingAttr);
  mo.observe(root, { attributes: true, attributeFilter: ['data-glass-moving', 'data-state'] });

  root.addEventListener('pointerdown', (e) => {
    const box = root.getBoundingClientRect();
    const tr = thumbEl.getBoundingClientRect();
    if (e.clientX >= tr.left - 12 && e.clientX <= tr.right + 12) {
      setPickerOpen(false);
      if (document.activeElement === inputEl) inputEl.blur();
      root.setAttribute('data-ss-sliding', '');
      clearTimeout(slidingGuardTimer);
    } else if (e.target === root && box.width > 0) {
      setPickerOpen(false);
    }
  }, true);

  root.addEventListener('pointerup', () => {
    clearTimeout(slidingGuardTimer);
    slidingGuardTimer = setTimeout(syncSlidingAttr, 450);
  });

  const ctrl = attachGlassSlideToConfirm(root, {
    threshold: 0.85,
    resetAfter: 2400,
    onStateChange(next) {
      if (next === 'success' && statusTextEl) {
        const { msg, count } = pendingSummary;
        const summary = count > 0
          ? 'Sent ' + count + (count === 1 ? ' photo' : ' photos')
          : msg
            ? 'Sent "' + msg.slice(0, 14) + (msg.length > 14 ? '…' : '') + '"'
            : 'Sent';
        statusTextEl.textContent = summary;
        if (noteEl) {
          noteEl.textContent = count > 0
            ? 'Sent ' + count + ' photo' + (count > 1 ? 's' : '') + (msg ? ' with "' + msg + '"' : '')
            : msg
              ? 'Sent "' + msg + '"'
              : 'Rippled & confirmed';
        }
      } else if (next === 'idle') {
        root.removeAttribute('data-ss-sliding');
        attachBtn.classList.remove('launching');
        inputEl.value = '';
        selected = [];
        renderStack();
        syncTextLabels('');
        if (noteEl) noteEl.textContent = '';
      }
    },
    onConfirm: async () => {
      setPickerOpen(false);
      pendingSummary = {
        msg: inputEl.value.trim(),
        count: selected.length
      };
      if (pendingSummary.count > 0) {
        attachBtn.classList.add('launching');
      }
      const tr = thumbEl.getBoundingClientRect();
      triggerGatherRipple(
        { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2 },
        { keep: root, span: 440 }
      );
      await new Promise((resolve) => setTimeout(resolve, 750));
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => ctrl.unlock());
  }

  window.addEventListener('beforeunload', () => {
    document.removeEventListener('pointerdown', onOutsideDown);
    clearTimeout(slidingGuardTimer);
    mo.disconnect();
    ctrl.destroy();
  });
});`
};
