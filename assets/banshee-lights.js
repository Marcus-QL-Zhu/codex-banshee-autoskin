/* The static armor is never animated. Only narrow strips are repainted.
 * Positions use the native shell's CSS pixels; timings share its wave epoch. */
(async function installBansheeLights() {
  'use strict';
  window.__CODEX_BANSHEE_LIGHTS__?.cleanup();
  const root = document.documentElement;
  const skin = window.__CODEX_DREAM_SKIN_STATE__;
  const chrome = document.getElementById('codex-dream-skin-chrome');
  const svg = chrome?.querySelector('.dream-banshee-armor-svg');
  const gate = '.dream-pack-banshee[data-dream-pack-ready="banshee-v1"]';
  if (!svg || !skin || !root.matches(gate) || typeof OffscreenCanvas !== 'function' ||
      typeof Path2D !== 'function' || typeof ResizeObserver !== 'function') return {installed:false};

  const FPS = 24, PERIOD = 20000, ACTIVE_MS = 3200, STEP = 1000 / FPS;
  const MAX_BYTES = 4 * 1024 * 1024;
  const stats = {fps:FPS, frames:Math.ceil(ACTIVE_MS / STEP), builds:0, buildMs:0,
    cacheBytes:0, presentations:0, paintMs:0, rasterScale:0, paused:true};
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const forced = matchMedia('(forced-colors:active)');
  const scope = 'html.codex-dream-skin' + gate;
  const style = document.createElement('style');
  style.id = 'codex-banshee-lights-style';
  style.textContent = `
    ${scope} #codex-dream-skin-chrome .dream-banshee-cavity-pulse-band,
    ${scope} #codex-dream-skin-chrome .dream-banshee-center-cavity-pulse-field,
    ${scope} #codex-dream-skin-chrome .dream-banshee-conduit-static>path,
    ${scope} [data-dream-surface="composer"]::after {
      animation:none!important;filter:none!important;opacity:0!important;will-change:auto!important
    }
    ${scope} #codex-dream-skin-chrome .banshee-raster-light {
      position:absolute;pointer-events:none;contain:strict;transform:translateZ(0)
    }
    @media(prefers-reduced-motion:reduce) {
      ${scope} #codex-dream-skin-chrome .dream-banshee-conduit-static>path {opacity:.24!important}
    }`;
  const host = document.createElement('div');
  host.className = 'banshee-raster-host';
  host.setAttribute('aria-hidden','true');
  host.setAttribute('inert','');
  host.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  let disposed = false, timer = 0, pending = 0, last = -2, key = '', layers = [], composer;
  const paused = () => document.visibilityState !== 'visible' || forced.matches ||
    reduced.matches || !root.matches(gate);
  function lerp(table,t) {
    for (let i = 1; i < table.length; i++) {
      const a = table[i-1], b = table[i];
      if (t > b[0]) continue;
      const k = (t - a[0]) / (b[0] - a[0]);
      return a.slice(1).map((v,j) => v + (b[j+1] - v) * k);
    }
    return table.at(-1).slice(1);
  }
  // Original normalized opacity, brightness, blur and split envelopes.
  const centerTable = [[0,0,.68,0],[.01325,.06,.76,0],[.0353,.26,.96,0],[.0662,.72,1.2,4],[.0794,.78,1.22,5],[.12355,.42,1.04,4],[.15,0,.78,0],[1,0,.78,0]];
  const conduitTable = [[0,.26,.7,2],[.0576,.46,.96,4],[.0864,.86,1.36,8],[.1296,.34,.84,3],[.15,.26,.7,2],[1,.26,.7,2]];
  const composerTable = [[0,.08,.72,.02,.5],[.024,.3,.96,.16,.5],[.0576,.78,1.28,.33,.5],[.072,.82,1.3,.24,.34],[.12,.62,1.08,.24,.04],[.1488,0,.82,.24,0],[.15,0,.72,.02,.5],[1,0,.72,.02,.5]];

  function rgb(value) {
    return value.match(/[\d.]+/g).slice(0,3).map(Number);
  }
  function color(values, alpha, gain = 1) {
    return 'rgba(' + values.map(v => Math.min(255,v * gain)).join(',') + ',' + alpha + ')';
  }
  function present() {
    clearTimeout(timer);
    if (disposed || !layers.length || paused()) return;
    const now = performance.now();
    const elapsed = ((now - skin.waveEpoch) % PERIOD + PERIOD) % PERIOD;
    const frame = elapsed < ACTIVE_MS ? Math.floor(elapsed / STEP) : -1;
    if (frame !== last) {
      const t = frame < 0 ? 1 : frame * STEP / PERIOD;
      for (const draw of layers) draw(t);
      last = frame;
      stats.presentations++;
      stats.paintMs += performance.now() - now;
    }
    // No animation frame loop, interval or per-frame reads of layout during rest.
    const next = frame < 0 ? PERIOD : Math.min(ACTIVE_MS,(frame + 1) * STEP);
    timer = setTimeout(present, Math.max(4,next - elapsed + 1));
  }
  function release() {
    clearTimeout(timer);
    layers = [];
    last = -2;
    key = '';
    host.replaceChildren();
    stats.cacheBytes = 0;
    stats.paused = true;
  }
  function rebuild() {
    if (disposed) return;
    if (!svg.isConnected || !chrome.isConnected) { cleanup(); return; }
    if (paused()) { release(); return; }
    const started = performance.now();
    const box = chrome.getBoundingClientRect();
    const path = svg.querySelector('#dream-banshee-cavity-pulse-clip>path');
    const pulse = svg.querySelector('.dream-banshee-cavity-pulse-band');
    const node = document.querySelector('[data-dream-surface="composer"]');
    if (node !== composer) {
      if (composer) ro.unobserve(composer);
      composer = node;
      if (node) ro.observe(node);
    }
    if (!path || !pulse || !node || box.width < 1 || box.height < 1) { release(); return; }
    const cb = node.getBoundingClientRect();
    const left = cb.left - box.left, top = cb.top - box.top;
    const signature = [box.width,box.height,devicePixelRatio,left,top,cb.width,cb.height,
      root.getAttribute('data-dream-fast'),svg.getAttribute('data-dream-compact-frame')].join('|');
    if (signature === key) return;
    release();
    const bounds = path.getBBox(), railWidth = Math.ceil(bounds.x + bounds.width) + 1;
    const clip = new Path2D(path.getAttribute('d'));
    const bandHeight = Number(pulse.getAttribute('height'));
    const stops = [...svg.querySelectorAll('#dream-banshee-cavity-pulse-fill>stop')].map(stop => {
      const cs = getComputedStyle(stop);
      return [Number(stop.getAttribute('offset')),rgb(cs.stopColor),Number(cs.stopOpacity)];
    });
    const bloom = rgb(getComputedStyle(svg).getPropertyValue('--dream-banshee-emission-bloom-rgb'));
    const conduits = [...svg.querySelectorAll('.dream-banshee-conduit-static>path')];
    const core = rgb(getComputedStyle(conduits[0]).stroke);
    const area = 2 * railWidth * box.height + cb.width * 14 + 40000;
    const scale = Math.min(1.5,devicePixelRatio,Math.sqrt(MAX_BYTES * .85 / (4 * area)));
    stats.rasterScale = scale;
    const canvases = [];
    function layer(x,y,w,h,paint) {
      const canvas = document.createElement('canvas');
      canvas.className = 'banshee-raster-light';
      canvas.width = Math.ceil(w * scale);
      canvas.height = Math.ceil(h * scale);
      stats.cacheBytes += canvas.width * canvas.height * 4;
      if (stats.cacheBytes > MAX_BYTES) throw new Error('Light surface budget exceeded');
      canvas.style.cssText = 'left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
      const ctx = canvas.getContext('2d',{willReadFrequently:true});
      ctx.scale(canvas.width / w,canvas.height / h);
      ctx.save();
      layers.push(t => {
        ctx.restore();
        ctx.save();
        ctx.clearRect(0,0,w,h);
        paint(ctx,t,w,h);
      });
      canvases.push(canvas);
    }
    function gradient(ctx,x0,y0,x1,y1,gain=1) {
      const g = ctx.createLinearGradient(x0,y0,x1,y1);
      for (const [pos,values,a] of stops) g.addColorStop(pos,color(values,a,gain));
      return g;
    }
    // Travel between the actual mapped cavity ends. A viewport multiplier
    // clips the first frame on shorter displays and delays the crest on tall ones.
    for (const right of [false,true]) {
      const x = right ? box.width - railWidth : 0;
      layer(x,0,railWidth,box.height,(ctx,t,w,h) => {
        if (t >= .16) return;
        if (right) { ctx.translate(w,0); ctx.scale(-1,1); }
        ctx.clip(clip);
        const y = bounds.y - bandHeight + (bounds.height + bandHeight) * t / .16;
        ctx.fillStyle = gradient(ctx,0,y,0,y + bandHeight);
        ctx.fillRect(0,0,w,h);
        const cut = right ? box.width - left - cb.width : left;
        ctx.clearRect(cut-1,top-1,cb.width+2,cb.height+2);
      });
    }
    for (const line of conduits) {
      const b = line.getBBox();
      layer(b.x-6,b.y-10,b.width+12,20,(ctx,t,w) => {
        const [a,gain,blur] = lerp(conduitTable,t);
        const g = ctx.createLinearGradient(0,10-blur,0,10+blur);
        for (const p of [0,.5,1]) g.addColorStop(p,color(bloom,p === .5 ? .24*a : 0));
        ctx.fillStyle = g;
        ctx.fillRect(6,10-blur,w-12,2*blur);
        ctx.fillStyle = color(core,a,gain);
        ctx.fillRect(6,9.4,w-12,1.2);
      });
    }
    if (cb.width > 20) layer(left+4,top-6,cb.width-8,14,(ctx,t,w) => {
      if (t >= .1488) return;
      const [a,gain,size,pos] = lerp(composerTable,t);
      const span = (w-12)*size;
      for (const p of [pos,1-pos]) {
        const x = 6 + (w-12-span)*p;
        const g = ctx.createLinearGradient(x,0,x+span,0);
        for (const [o,k] of [[0,0],[.18,.22],[.5,.76],[.82,.22],[1,0]])
          g.addColorStop(o,color(bloom,k*a,gain));
        ctx.fillStyle = g;
        ctx.globalAlpha = .13;
        ctx.fillRect(x,4,span,6);
        ctx.globalAlpha = 1;
        ctx.fillRect(x,6,span,2);
      }
    });
    const center = svg.querySelector('#dream-banshee-center-cavity-clip>path');
    if (center && svg.getAttribute('data-dream-compact-frame') !== 'true') {
      const b = center.getBBox(), shape = new Path2D(center.getAttribute('d'));
      layer(b.x,b.y,b.width,b.height,(ctx,t,w,h) => {
        if (t >= .15) return;
        const [a,gain] = lerp(centerTable,t);
        ctx.translate(-b.x,-b.y);
        ctx.clip(shape);
        ctx.translate(b.x,b.y);
        ctx.globalAlpha = a;
        ctx.fillStyle = gradient(ctx,-w,0,2*w,0,gain);
        ctx.fillRect(0,0,w,h);
      });
    }
    host.replaceChildren(...canvases);
    key = signature;
    stats.builds++;
    stats.buildMs = performance.now() - started;
    stats.paused = false;
    present();
  }
  function safeRebuild() {
    try { rebuild(); }
    catch (error) { console.warn('Banshee lights unavailable',error); cleanup(); }
  }
  function schedule() {
    if (disposed) return;
    clearTimeout(pending);
    if (paused() || !svg.isConnected) { safeRebuild(); return; }
    pending = setTimeout(safeRebuild,80);
  }
  const ro = new ResizeObserver(schedule);
  const mo = new MutationObserver(schedule);
  function cleanup() {
    if (disposed) return;
    disposed = true;
    clearTimeout(pending);
    release();
    ro.disconnect(); mo.disconnect();
    document.removeEventListener('visibilitychange',safeRebuild);
    reduced.removeEventListener('change',safeRebuild);
    forced.removeEventListener('change',safeRebuild);
    host.remove(); style.remove();
    if (window.__CODEX_BANSHEE_LIGHTS__?.cleanup === cleanup) delete window.__CODEX_BANSHEE_LIGHTS__;
  }
  document.head.append(style);
  chrome.append(host);
  ro.observe(chrome);
  mo.observe(root,{attributes:true,attributeFilter:['data-dream-fast','data-dream-pack-ready']});
  mo.observe(chrome,{attributes:true,attributeFilter:['style']});
  mo.observe(svg,{attributes:true,attributeFilter:['viewBox','data-dream-compact-frame']});
  document.addEventListener('visibilitychange',safeRebuild);
  reduced.addEventListener('change',safeRebuild);
  forced.addEventListener('change',safeRebuild);
  window.__CODEX_BANSHEE_LIGHTS__ = {cleanup,rebuild:schedule,stats,version:2};
  safeRebuild();
  return {installed:!disposed,...stats};
})
