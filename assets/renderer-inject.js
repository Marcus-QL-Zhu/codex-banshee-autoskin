((cssText, artAssets, manifest, bansheeRuntime, installBansheeLights) => {
  const STATE_KEY = "__CODEX_DREAM_SKIN_STATE__";
  const STYLE_ID = "codex-dream-skin-style";
  const CHROME_ID = "codex-dream-skin-chrome";
  // Legacy id from v1: the interactive switch container was removed by design
  // (theme/layout changes are programmatic now — scripts/set-theme.mjs), but we
  // keep deleting any stale container an older injection may have left behind.
  const LEGACY_CONTROLS_ID = "codex-dream-skin-controls";
  const INJECTION_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const LAYOUT_STORAGE_KEY = "codex-dream-skin.layout";
  const THEME_STORAGE_KEY = "codex-dream-skin.theme";
  const STYLE_VERSION = "76";
  window.__CODEX_BANSHEE_LIGHTS__?.cleanup();
  const LAYOUTS = new Set(["banner", "fullscreen"]);
  // Sidebar "new task" row gets a marker class so the structure CSS can restyle
  // it as a capsule. Text matching only; the real button stays fully native.
  const NEW_TASK_LABELS = ["新建任务", "新对话", "New task", "New chat"];
  const SIDEBAR_SEARCH_LABELS = new Set(["Search", "\u641c\u7d22"]);
  const MICROPHONE_LABELS = new Set(["Microphone", "Voice input", "Dictation", "麦克风", "语音输入", "听写"]);
  const FAST_MODE_LABELS = new Set(["Fast mode", "快速模式"]);
  const fastPopupEvidence = (node) => {
    const enabled = node?.getAttribute?.("data-fast-mode-enabled");
    const checked = node?.getAttribute?.("aria-checked");
    return [
      (enabled === "true" || enabled === "false") && enabled === checked,
      Boolean(node?.closest?.('[role="menu"][data-radix-menu-content][data-state="open"]')),
      Boolean(node?.querySelector?.("svg")),
    ];
  };
  const OWNED_ATTRIBUTE_NAMES = [
    'data-dream-owner', 'data-dream-surface', 'data-dream-capability',
    'data-dream-status-dot', 'data-dream-sidebar-crown-controls',
    'data-dream-sidebar-rail', 'data-dream-sidebar-navigation',
    'data-dream-integrated-bar',
    'data-dream-modern-thread-header',
    'data-dream-split-panel',
    'data-dream-composer-host', 'data-dream-composer-context',
  ];
  // Canonical Banshee shell geometry is traced in the approved reference's
  // 1261 x 941 main-frame coordinate space. Rear seams are painted first;
  // the opaque shoulder band then hides their construction overlap before
  // the visible foreground contour is painted. This preserves the approved
  // layered silhouette without exposing accidental X/T intersections.
  const BANSHEE_CHROME_MARKUP = `
    <svg class="dream-banshee-armor-svg" viewBox="0 0 1261 941" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <mask id="dream-banshee-content-mask" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="1261" height="941" style="mask-type:luminance">
          <rect width="1261" height="941" fill="#fff"/>
          <rect class="dream-banshee-composer-occluder" x="0" y="0" width="0" height="0" fill="#000"/>
        </mask>
        <mask id="dream-banshee-lower-seam-mask" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="1261" height="941" style="mask-type:luminance">
          <rect width="1261" height="941" fill="#fff"/>
          <path d="M7 700L21 713V836L34 848V717L18 700Z" fill="#000"/>
          <path transform="translate(1261 0) scale(-1 1)" d="M7 700L21 713V836L34 848V717L18 700Z" fill="#000"/>
        </mask>
        <clipPath id="dream-banshee-cavity-pulse-clip" clipPathUnits="userSpaceOnUse">
          <path d="M0 65L35 101V188L18 207V700L34 717V848L21 836V713L7 700V214L28 191V108L0 77Z"/>
          <path transform="translate(1261 0) scale(-1 1)" d="M0 65L35 101V188L18 207V700L34 717V848L21 836V713L7 700V214L28 191V108L0 77Z"/>
        </clipPath>
        <clipPath id="dream-banshee-center-cavity-clip" clipPathUnits="userSpaceOnUse">
          <path d="M492 49H517L530 56H731L744 49H769L756 66H505Z"/>
        </clipPath>
        <linearGradient id="dream-banshee-cavity-pulse-fill" x1="0" y1="0" x2="0" y2="1">
          <stop class="dream-banshee-emission-stop-deep" offset="0" stop-opacity="0"/>
          <stop class="dream-banshee-emission-stop-rest" offset=".12" stop-opacity=".035"/>
          <stop class="dream-banshee-emission-stop-shoulder" offset=".28" stop-opacity=".12"/>
          <stop class="dream-banshee-emission-stop-body" offset=".42" stop-opacity=".36"/>
          <stop class="dream-banshee-emission-stop-crest" offset=".5" stop-opacity=".62"/>
          <stop class="dream-banshee-emission-stop-body" offset=".58" stop-opacity=".36"/>
          <stop class="dream-banshee-emission-stop-shoulder" offset=".72" stop-opacity=".12"/>
          <stop class="dream-banshee-emission-stop-rest" offset=".88" stop-opacity=".035"/>
          <stop class="dream-banshee-emission-stop-deep" offset="1" stop-opacity="0"/>
        </linearGradient>      </defs>
      <g class="dream-banshee-chrome-content" mask="url(#dream-banshee-content-mask)">
      <g class="dream-banshee-plate-fills">
        <path d="M5 46H105L38 105V185L21 201L5 190Z"/>
        <path d="M1256 46H1156L1223 105V185L1240 201L1256 190Z"/>
        <path d="M9 704L21 717V847L103 905H9Z"/>
        <path d="M1252 704L1240 717V847L1158 905H1252Z"/>
      </g>
      <g class="dream-banshee-cavity">
        <path class="dream-banshee-cavity-upper-rail" d="M0 65L35 101V188L18 207V700H7V214L28 191V108L0 77Z"/>
        <path class="dream-banshee-cavity-lower" d="M7 700L21 713V836L34 848V717L18 700Z"/>
        <path class="dream-banshee-cavity-upper-rail" transform="translate(1261 0) scale(-1 1)" d="M0 65L35 101V188L18 207V700H7V214L28 191V108L0 77Z"/>
        <path class="dream-banshee-cavity-lower" transform="translate(1261 0) scale(-1 1)" d="M7 700L21 713V836L34 848V717L18 700Z"/>
      </g>
      <g class="dream-banshee-cavity-rest-light">
        <path class="dream-banshee-cavity-rest-light-side" d="M0 65L35 101V188L18 207V700L34 717V848L21 836V713L7 700V214L28 191V108L0 77Z"/>
        <path class="dream-banshee-cavity-rest-light-side" transform="translate(1261 0) scale(-1 1)" d="M0 65L35 101V188L18 207V700L34 717V848L21 836V713L7 700V214L28 191V108L0 77Z"/>
      </g>
      <g class="dream-banshee-cavity-pulse" clip-path="url(#dream-banshee-cavity-pulse-clip)">
        <rect class="dream-banshee-cavity-pulse-band" x="0" y="0" width="1261" height="2400" fill="url(#dream-banshee-cavity-pulse-fill)"/>
      </g>      <g class="dream-banshee-cavity-outline">
        <path d="M0 65L35 101V188L18 207V700L34 717V848L21 836V713L7 700V214L28 191V108L0 77Z"/>
        <path transform="translate(1261 0) scale(-1 1)" d="M0 65L35 101V188L18 207V700L34 717V848L21 836V713L7 700V214L28 191V108L0 77Z"/>
      </g>
      <g class="dream-banshee-seam dream-banshee-seam-s1 dream-banshee-seam-outer dream-banshee-seam-rear" mask="url(#dream-banshee-lower-seam-mask)">
        <path d="M5 6H171L226 51H1035L1090 6H1256V932H5Z"/>
        <path d="M9 920H83L108 902H1153L1178 920H1252"/>
      </g>
      <g class="dream-banshee-seam dream-banshee-seam-s2 dream-banshee-seam-strong dream-banshee-seam-rear" mask="url(#dream-banshee-lower-seam-mask)">
        <path d="M105 41H211M226 51H410L420 61H500L510 66H751L761 61H841L851 51H1035M1050 41H1156"/>
        <path d="M105 41L38 104V185L21 201V704L38 720V847L108 900H1153"/>
        <path d="M1156 41L1223 104V185L1240 201V704L1223 720V847L1153 900"/>
      </g>
      <g class="dream-banshee-seam dream-banshee-seam-s2 dream-banshee-seam-inner dream-banshee-seam-rear" mask="url(#dream-banshee-lower-seam-mask)">
        <path d="M108 48L48 109V191L32 207V698L48 713V838L116 890H1145"/>
        <path d="M1153 48L1213 109V191L1229 207V698L1213 713V838L1145 890"/>
      </g>
      <g class="dream-banshee-top-plate-fill">
        <path d="M5 6H171L226 51H1035L1090 6H1256V14H1094L1039 59H222L167 14H5Z"/>
      </g>
      <g class="dream-banshee-spine-shoulder-fill">
        <path d="M410 51H500L510 61H751L761 51H851L841 66H761L751 71H510L500 66H420Z"/>
      </g>
      <g class="dream-banshee-seam dream-banshee-seam-s1 dream-banshee-seam-outer dream-banshee-seam-front">
        <path d="M5 6H171L226 51H1035L1090 6H1256"/>
      </g>
      <g class="dream-banshee-seam dream-banshee-seam-s2 dream-banshee-seam-inner dream-banshee-seam-front">
        <path d="M5 14H167L222 59H1039L1094 14H1256"/>
      </g>
      <g class="dream-banshee-spine-plate">
        <path d="M492 49H517L530 56H731L744 49H769L756 66H505Z"/>
      </g>
      <g class="dream-banshee-cavity-rest-light dream-banshee-cavity-rest-light-center">
        <path d="M492 49H517L530 56H731L744 49H769L756 66H505Z"/>
      </g>
      <g class="dream-banshee-center-cavity-pulse" clip-path="url(#dream-banshee-center-cavity-clip)">
        <foreignObject x="492" y="49" width="277" height="17">
          <div xmlns="http://www.w3.org/1999/xhtml" class="dream-banshee-center-cavity-pulse-field"></div>
        </foreignObject>
      </g>
      <g class="dream-banshee-seam-s3 dream-banshee-conduit dream-banshee-conduit-static">
        <path class="dream-banshee-conduit-upper" d="M5 6H171"/>
        <path class="dream-banshee-conduit-upper" d="M1090 6H1256"/>
      </g>
      </g>
    </svg>
    <div class="dream-hull-number" aria-hidden="true"></div>`;
  // All ornaments share the afcbc77 full-size 1413 x 864 reference.
  // Only the two horizontal bridges and the long vertical rails stretch.
  const FRAME_SCALE_X = 1413 / 1261;
  const FRAME_SCALE_Y = 864 / 941;
  // Keep a single native keyboard/preview rail. The reflected pointer surface
  // forwards clicks and wheel events without cloning message text or IDs.
  window[STATE_KEY]?.disposeRail?.();
  let railBinding;
  const disposeRail = () => {
    railBinding?.dispose();
    railBinding = null;
  };
  const bindRail = list => {
    if (railBinding?.list === list) return;
    disposeRail();
    if (!list) return;
    const mirror = document.createElement("div");
    mirror.className = "dream-rail-mirror";
    mirror.setAttribute("aria-hidden", "true");
    const marks = document.createElement("div");
    mirror.append(marks);
    list.parentElement.append(mirror);
    let buttons = [], current, frame;
    const sync = () => { mirror.scrollTop = list.scrollTop; };
    const update = () => {
      const active = list.querySelector('button[aria-current="true"]');
      const index = buttons.indexOf(active);
      const prev = marks.querySelector('[aria-current]');
      prev?.removeAttribute("aria-current");
      marks.children[index]?.setAttribute("aria-current","true");
      if (active && (current !== active || list.scrollHeight > list.clientHeight)) {
        const y = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
        if (y < 0) list.scrollTop += y;
        else if (y + active.offsetHeight > list.clientHeight)
          list.scrollTop += y + active.offsetHeight - list.clientHeight;
      }
      current = active;
      sync();
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const rebuild = () => {
      buttons = [...list.querySelectorAll("button")];
      marks.replaceChildren(...buttons.map((_,i) => {
        const tick = document.createElement("i");
        tick.dataset.index = String(i);
        return tick;
      }));
      schedule();
    };
    const observer = new MutationObserver(records => {
      if (records.some(r => r.type === 'childList')) rebuild();
      else schedule();
    });
    observer.observe(list,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current']});
    const resize = new ResizeObserver(schedule);
    resize.observe(list);
    mirror.addEventListener('click', e => buttons[e.target.dataset.index]?.click());
    mirror.addEventListener('wheel', e => {
      if (e.ctrlKey || !e.deltaY || list.scrollHeight <= list.clientHeight) return;
      e.preventDefault();
      list.scrollTop += e.deltaY * (e.deltaMode === 1 ? 10 : e.deltaMode === 2 ? list.clientHeight : 1);
    },{passive:false});
    list.addEventListener('scroll',sync,{passive:true});
    railBinding = {list,dispose() {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      list.removeEventListener('scroll',sync);
      mirror.remove();
    }};
    rebuild();
  };


  const frameSources = new WeakMap();
  const fitBansheeFrame = (svg, width, height) => {
    if (!svg || width < 1 || height < 1) return;
    let source = frameSources.get(svg);
    if (!source) {
      source = {
        paths: [...svg.querySelectorAll('path')].map(node => ({node, d:node.getAttribute('d'), mirrored:node.hasAttribute('transform')})),
        mask: svg.querySelector('mask'),
        maskBase: svg.querySelector('mask > rect'),
        seamMask: svg.querySelector('#dream-banshee-lower-seam-mask'),
        seamMaskBase: svg.querySelector('#dream-banshee-lower-seam-mask > rect'),
        pulse: svg.querySelector('.dream-banshee-cavity-pulse-band'),
        center: svg.querySelector('foreignObject'),
      };
      frameSources.set(svg, source);
    }
    if (source.width === width && source.height === height) return;
    source.width = width;
    source.height = height;
    // Keep both bevels at the same scale. On a split or short workspace,
    // reduce the shoulders together so their diagonals clear the transcript.
    const detail = Math.min(1, Math.max(.48, (width - 690) / 460), width / 540, height / 480);
    const sx = FRAME_SCALE_X * detail, sy = FRAME_SCALE_Y * detail;
    const fixedWidth = (226 * 2 + 441) * sx;
    const compact = width < fixedWidth + 16;
    const x = (value, sourceY = 0) => {
      // One x scale for every height preserves vertical, constant-width rails
      // and the authored relationship between the upper and lower bevels.
      const scale = sx;
      if (value <= 226) return value * scale;
      if (value >= 1035) return width - (1261 - value) * scale;
      if (compact) return 226 * scale + (value - 226) / 809 * (width - 452 * scale);
      const gap = (width - fixedWidth) / 2;
      if (sourceY > 214) return 226 * scale + (value - 226) / 809 * (width - 452 * scale);
      if (value < 410) return 226 * scale + (value - 226) / 184 * gap;
      if (value <= 851) return width / 2 + (value - 630.5) * sx;
      return width / 2 + 220.5 * sx + (value - 851) / 184 * gap;
    };
    const y = value => {
      if (value <= 214) return value * sy;
      if (value >= 698) return height - (941 - value) * sy;
      return 214 * sy + (value - 214) / 484 * (height - 457 * sy);
    };
    const set = (node, name, value) => {
      const text = String(value);
      if (node.getAttribute(name) !== text) node.setAttribute(name, text);
    };
    // The authored contours contain only absolute straight-line commands.
    // Map their vertices rather than stretching the SVG viewport and its art.
    const mapPath = d => {
      const tokens = d.match(/[MLHVZ]|-?\d+(?:\.\d+)?/g);
      const result = [];
      let command = '', originalX = 0, originalY = 0;
      for (let index = 0; index < tokens.length;) {
        if (/^[MLHVZ]$/.test(tokens[index])) command = tokens[index++];
        if (command === 'Z') { result.push('Z'); continue; }
        if (command === 'H') originalX = Number(tokens[index++]);
        else if (command === 'V') originalY = Number(tokens[index++]);
        else { originalX = Number(tokens[index++]); originalY = Number(tokens[index++]); }
        result.push(`${command === 'M' ? 'M' : 'L'} ${x(originalX, originalY).toFixed(3)} ${y(originalY).toFixed(3)}`);
        if (command === 'M') command = 'L';
      }
      return result.join(' ');
    };
    set(svg, 'viewBox', `0 0 ${width} ${height}`);
    set(svg, 'data-dream-compact-frame', compact ? 'true' : 'false');
    for (const entry of source.paths) {
      const d = compact && entry.d.startsWith('M105 41H211M226')
        ? 'M105 41H211M226 51H1035M1050 41H1156' : entry.d;
      set(entry.node, 'd', mapPath(d));
      if (entry.mirrored) set(entry.node, 'transform', `translate(${width} 0) scale(-1 1)`);
    }
    for (const node of [source.mask, source.maskBase, source.seamMask, source.seamMaskBase, source.pulse]) set(node, 'width', width);
    for (const node of [source.mask, source.maskBase, source.seamMask, source.seamMaskBase]) set(node, 'height', height);
    set(source.pulse, 'height', 2400 * FRAME_SCALE_Y);
    set(source.center, 'x', x(492));
    set(source.center, 'y', y(49));
    set(source.center, 'width', x(769) - x(492));
    set(source.center, 'height', y(66) - y(49));
  };
  // All theme knowledge comes from the manifest generated by scripts/injector.mjs
  // out of themes/<name>/theme.json — nothing theme-specific is hardcoded here.
  const THEME_ORDER = manifest.order;
  const THEMES = new Set(THEME_ORDER);
  const THEME_META = manifest.meta;
  const THEME_STICKERS = manifest.stickers ?? {};
  const THEME_PACKS = manifest.packs ?? {};
  const THEME_ART_MODES = manifest.artModes ?? {};
  const THEME_ART_HASHES = manifest.artHashes ?? {};
  const DEFAULT_THEME = THEMES.has(manifest.defaultTheme) ? manifest.defaultTheme : THEME_ORDER[0];
  const DEFAULT_LAYOUT = LAYOUTS.has(manifest.defaultLayout) ? manifest.defaultLayout : "fullscreen";
  window.__CODEX_DREAM_SKIN_DISABLED__ = false;

  const previous = window[STATE_KEY];
  if (previous?.observer) previous.observer.disconnect();
  if (previous?.resizeObserver) previous.resizeObserver.disconnect();
  if (previous?.fastObserver) previous.fastObserver.disconnect();
  if (previous?.fastPopupClickListener) document.removeEventListener('click', previous.fastPopupClickListener, true);
  if (previous?.windowResizeListener) window.removeEventListener('resize', previous.windowResizeListener);
  previous?.cancelResize?.();
  if (previous?.timer) clearInterval(previous.timer);
  previous?.scheduler?.cancel?.();
  previous?.restoreOwned?.();
  const waveEpoch = previous?.waveEpoch ?? (document.timeline?.currentTime ?? 0);
  const ownership = bansheeRuntime.createOwnershipRegistry();
  const setOwnedAttribute = ownership.set;
  const restoreOwned = ownership.restore;
  const createObjectUrl = (dataUrl) => {
    const comma = dataUrl.indexOf(",");
    const mime = dataUrl.slice(5, dataUrl.indexOf(";")) || "image/png";
    const binary = atob(dataUrl.slice(comma + 1));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  };
  // The injector supplies full SHA-256 asset digests. The full-string fallback
  // keeps direct/older payloads correct without relying on length or file tails.
  const artSignature = (theme, assets) => {
    const hashes = THEME_ART_HASHES[theme];
    return hashes?.home && hashes?.chat
      ? `${hashes.home}|${hashes.chat}`
      : `${bansheeRuntime.hashText(assets.home)}|${bansheeRuntime.hashText(assets.chat)}`;
  };
  const artSigs = Object.fromEntries(
    Object.entries(artAssets).map(([theme, assets]) => [theme, artSignature(theme, assets)])
  );
  const previousUrlsUsable = previous?.artUrls && previous?.artSigs &&
    THEME_ORDER.every((theme) => THEME_ART_MODES[theme] === "none" ||
      (previous.artUrls[theme]?.home && previous.artSigs[theme] === artSigs[theme]));
  const artUrls = previousUrlsUsable
    ? Object.fromEntries(Object.entries(previous.artUrls).filter(([theme]) => THEMES.has(theme)))
    : Object.fromEntries(
      Object.entries(artAssets).map(([theme, assets]) => [theme, {
        home: createObjectUrl(assets.home),
        chat: assets.chat === assets.home ? null : createObjectUrl(assets.chat),
      }])
    );
  if (!previousUrlsUsable && previous?.artUrls) {
    for (const assets of Object.values(previous.artUrls)) {
      if (assets.home) URL.revokeObjectURL(assets.home);
      if (assets.chat && assets.chat !== assets.home) URL.revokeObjectURL(assets.chat);
    }
  } else if (previousUrlsUsable) {
    for (const [theme, assets] of Object.entries(previous.artUrls)) {
      if (THEMES.has(theme)) continue;
      if (assets.home) URL.revokeObjectURL(assets.home);
      if (assets.chat && assets.chat !== assets.home) URL.revokeObjectURL(assets.chat);
    }
  }
  for (const assets of Object.values(artUrls)) {
    if (!assets.chat) assets.chat = assets.home;
  }
  const existingStyle = document.getElementById(STYLE_ID);
  if (existingStyle) {
    existingStyle.textContent = cssText;
    existingStyle.dataset.dreamVersion = STYLE_VERSION;
  }

  const readLayout = () => {
    try {
      const storedLayout = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (LAYOUTS.has(storedLayout)) return storedLayout;
    } catch {}
    return LAYOUTS.has(previous?.layout) ? previous.layout : DEFAULT_LAYOUT;
  };
  let activeLayout = readLayout();

  const readTheme = () => {
    try {
      const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (THEMES.has(storedTheme)) return storedTheme;
    } catch {}
    return THEMES.has(previous?.theme) ? previous.theme : DEFAULT_THEME;
  };
  let activeTheme = readTheme();
  let dreamChromeMarkup = previous?.dreamChromeMarkup ?? null;
  let lastCapabilityReport = "";
  let reconcileCache = null;
  let shellDirty = true;
  let headerGeometryRule = null;
  let observedViewport = null;
  let observedTitleBar = null;
  const controlSignature = (node) => node ? [
    node.getAttribute('aria-label'), node.getAttribute('aria-pressed'),
    node.getAttribute('aria-checked'), node.getAttribute('data-fast-mode-enabled'),
    node.getAttribute('data-fast-mode'), node.disabled, node.querySelector('svg')?.outerHTML,
  ].join('|') : '';
  const surfaceSignature = (node) => [node.getAttribute('role'), node.hidden,
    [...node.classList].filter((name) => !name.startsWith('dream-')).join(' ')].join('|');
  const statusSignature = (sidebar) => sidebar ? [...sidebar.querySelectorAll(
    '[data-app-action-sidebar-thread-row] .rounded-full'
  )].map((node) => `${node.className}|${node.getAttribute('style')}`).join(';') : '';
  // No geometry/style reads here: the unchanged watchdog must never flush style.
  const cacheIsCurrent = () => reconcileCache && reconcileCache.route === location.href &&
    reconcileCache.theme === activeTheme && reconcileCache.layout === activeLayout &&
    reconcileCache.nodes.every((node, index) => node.isConnected &&
      node.parentNode === reconcileCache.parents[index] && surfaceSignature(node) === reconcileCache.surfaces[index]) &&
    document.getElementById(STYLE_ID) === reconcileCache.style &&
    document.getElementById(CHROME_ID) === reconcileCache.chrome &&
    document.documentElement.getAttribute('data-dream-pack-ready') === 'banshee-v1' &&
    reconcileCache.controls.every((node, index) => controlSignature(node) === reconcileCache.signatures[index]);

  const syncThemeMeta = () => {
    const meta = THEME_META[activeTheme];
    const chrome = document.getElementById(CHROME_ID);
    const pack = THEME_PACKS[activeTheme] ?? "dream";
    if (!chrome) return;
    if (pack === "banshee") {
      if (chrome.dataset.dreamPack !== "banshee" || !chrome.querySelector(".dream-hull-number")) {
        chrome.innerHTML = BANSHEE_CHROME_MARKUP;
      }
      chrome.dataset.dreamPack = "banshee";
      chrome.classList.remove("dream-has-bubble", "dream-has-board", "dream-has-corner");
      return;
    }
    if (chrome.dataset.dreamPack !== "dream" && dreamChromeMarkup) chrome.innerHTML = dreamChromeMarkup;
    chrome.dataset.dreamPack = "dream";
    const brand = chrome.querySelector(".dream-brand b");
    const edition = chrome?.querySelector(".dream-brand small");
    const signature = chrome?.querySelector(".dream-signature");
    if (brand) brand.textContent = meta.brand;
    if (edition) edition.textContent = meta.edition;
    if (signature) signature.textContent = meta.signature;
    // Opt-in stickers (theme.json "stickers"): text goes through textContent
    // only, visibility through marker classes consumed by the structure CSS.
    const stickers = THEME_STICKERS[activeTheme] ?? null;
    chrome.classList.toggle("dream-has-bubble", Boolean(stickers?.bubble));
    chrome.classList.toggle("dream-has-board", Boolean(stickers?.board));
    chrome.classList.toggle("dream-has-corner", Boolean(stickers?.corner));
    const bubbleText = chrome.querySelector(".dream-sticker-bubble > span");
    if (bubbleText) bubbleText.textContent = stickers?.bubble?.text ?? "";
    const boardLines = stickers?.board?.lines ?? [];
    chrome.querySelectorAll(".dream-sticker-board > span").forEach((line, index) => {
      line.textContent = boardLines[index] ?? "";
      line.style.display = boardLines[index] ? "" : "none";
    });
  };

  const applyLayout = (layout, persist = true) => {
    activeLayout = LAYOUTS.has(layout) ? layout : DEFAULT_LAYOUT;
    const root = document.documentElement;
    root?.classList.toggle("dream-layout-banner", activeLayout === "banner");
    root?.classList.toggle("dream-layout-fullscreen", activeLayout === "fullscreen");
    if (persist) {
      try { localStorage.setItem(LAYOUT_STORAGE_KEY, activeLayout); } catch {}
    }
  };

  const applyTheme = (theme, persist = true) => {
    activeTheme = THEMES.has(theme) ? theme : DEFAULT_THEME;
    const root = document.documentElement;
    if (root) {
      // Strip every dream-theme-* class (including stale ones from an older
      // manifest), then set the active one.
      for (const cls of [...root.classList]) {
        if ((cls.startsWith("dream-theme-") && cls !== `dream-theme-${activeTheme}`) ||
            (cls.startsWith("dream-pack-") && cls !== `dream-pack-${THEME_PACKS[activeTheme] ?? "dream"}`)) {
          root.classList.remove(cls);
        }
      }
      root.classList.add(`dream-theme-${activeTheme}`);
      root.classList.add(`dream-pack-${THEME_PACKS[activeTheme] ?? "dream"}`);
    }
    const artVars = bansheeRuntime.artVariables(artUrls[activeTheme]);
    for (const name of ["--dream-home-art", "--dream-chat-art", "--dream-art"]) {
      if (artVars) root?.style.setProperty(name, artVars[name]);
      else root?.style.removeProperty(name);
    }
    if (persist) {
      try { localStorage.setItem(THEME_STORAGE_KEY, activeTheme); } catch {}
    }
    syncThemeMeta();
  };

  let lightsStarting = false;
  const ensureBansheeLights = () => {
    if (typeof installBansheeLights !== 'function' || lightsStarting ||
        window.__CODEX_BANSHEE_LIGHTS__ || window.__CODEX_DREAM_SKIN_DISABLED__ ||
        !document.documentElement.matches('.dream-pack-banshee[data-dream-pack-ready="banshee-v1"]')) return;
    lightsStarting = true;
    Promise.resolve().then(() => {
      if (window.__CODEX_DREAM_SKIN_DISABLED__ ||
          document.getElementById(CHROME_ID)?.dataset.dreamInjection !== INJECTION_ID) return;
      return installBansheeLights();
    }).catch((error) => console.warn('[dream-skin] cached lights unavailable', error))
      .finally(() => { lightsStarting = false; });
  };

  const ensure = (force = true) => {
    if (window.__CODEX_DREAM_SKIN_DISABLED__) return;
    if (!force && !shellDirty && cacheIsCurrent()) {
      ensureBansheeLights();
      metrics.cachedPasses += 1;
      return;
    }
    shellDirty = false;
    reconcileCache = null;
    metrics.ensureRuns += 1;
    metrics.globalScans += 1;
    const root = document.documentElement;
    if (!root) return;
    if ((THEME_PACKS[activeTheme] ?? 'dream') === 'banshee') {
      // Probe native geometry, not geometry left over from the preceding pass.
      // This also clears owned markers from nodes React has reused for a new role.
      root.removeAttribute('data-dream-pack-ready');
      root.removeAttribute('data-dream-fast');
      restoreOwned();
    }
    // Route transitions may reuse native nodes after changing their role or
    // ancestry. Clear the three legacy class markers globally before assigning
    // them to the current verified nodes so stale deep-layout rules cannot leak.
    document.querySelectorAll('.dream-home, .dream-home-shell, .dream-new-task').forEach((node) => {
      node.classList.remove('dream-home', 'dream-home-shell', 'dream-new-task');
    });
    document.querySelectorAll(OWNED_ATTRIBUTE_NAMES.map((name) => `[${name}]`).join(',')).forEach((node) => {
      if (node.getAttribute('data-dream-owner') === INJECTION_ID) return;
      for (const name of OWNED_ATTRIBUTE_NAMES) node.removeAttribute(name);
    });
    root.classList.add("codex-dream-skin");
    applyLayout(activeLayout, false);
    applyTheme(activeTheme, false);

    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      (document.head || root).appendChild(style);
    }
    if (style.dataset.dreamVersion !== STYLE_VERSION) {
      style.textContent = cssText;
      style.dataset.dreamVersion = STYLE_VERSION;
    }

    // Fail-closed capability adapter: every structural surface needs one unique
    // candidate and two independent signals before it receives a marker.
    const isRenderedSurface = (node) => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return rect.width > 0 && rect.height > 0 && style.display !== 'none' &&
        style.visibility !== 'hidden' && style.visibility !== 'collapse' && Number(style.opacity || 1) !== 0;
    };
    const sideResult = bansheeRuntime.classifyCandidates(
      [...document.querySelectorAll('aside')],
      (node) => ({ stableClass: node.classList.contains('app-shell-left-panel'), rendered: isRenderedSurface(node) })
    );
    const allMainCandidates = [...document.querySelectorAll('main')];
    const sidebarProbe = sideResult.node;
    const sidebarProbeBox = sidebarProbe?.getBoundingClientRect() ?? null;
    const mainResult = bansheeRuntime.adaptiveRelocateCandidate(
      allMainCandidates.filter((node) => isRenderedSurface(node) &&
        (node.classList.contains('main-surface') || node.matches('[data-app-shell-main-surface="default"]'))),
      allMainCandidates,
      (node) => {
        const rect = node.getBoundingClientRect();
        const className = typeof node.className === 'string' ? node.className : '';
        return {
          tag: { match: node.tagName === 'MAIN', weight: 1 },
          rendered: { match: isRenderedSurface(node), weight: 3 },
          composerRelationship: {
            match: Boolean(node.querySelector('.composer-surface-chrome, textarea, [contenteditable="true"], [role="textbox"]')),
            weight: 3,
          },
          shellGeometry: {
            match: rect.width >= innerWidth * .45 && rect.height >= innerHeight * .45,
            weight: 2,
          },
          sidebarRelationship: {
            match: !sidebarProbeBox || (rect.left >= sidebarProbeBox.right - 8 && rect.right <= innerWidth + 8),
            weight: 2,
          },
          semanticClass: { match: /main(?:content)?surface/i.test(className), weight: 1 },
        };
      },
      { minimumScore: .72, minimumMargin: .12, minimumSignals: 4 }
    );
    const composerEditors = mainResult.node
      ? [...mainResult.node.querySelectorAll('textarea, [contenteditable="true"], [role="textbox"]')]
          .filter(isRenderedSurface)
      : [];
    const composerFallbackCandidates = [...new Set(composerEditors.flatMap((editor) => {
      const candidates = [];
      for (let node = editor.parentElement; node && node !== mainResult.node && candidates.length < 10; node = node.parentElement) {
        const className = typeof node.className === 'string' ? node.className : '';
        if (node.tagName === 'DIV' && /composer/i.test(className)) candidates.push(node);
      }
      return candidates;
    }))];
    const composerResult = bansheeRuntime.adaptiveRelocateCandidate(
      [...document.querySelectorAll('.composer-surface-chrome, [class*="ComposerLayoutRoot-"]')]
        .filter(node => mainResult.node?.contains(node) && isRenderedSurface(node) &&
          composerEditors.some(editor => node.contains(editor)) && node.querySelector('button'))
        .filter(node => node.classList.contains('composer-surface-chrome') ||
          (node.querySelector('[data-composer-body]') && !node.querySelector('.composer-surface-chrome [contenteditable="true"]'))),
      composerFallbackCandidates,
      (node) => {
        const rect = node.getBoundingClientRect();
        const className = typeof node.className === 'string' ? node.className : '';
        return {
          editor: { match: Boolean(node.querySelector('textarea, [contenteditable="true"], [role="textbox"]')), weight: 3 },
          inMain: { match: Boolean(mainResult.node?.contains(node)), weight: 2 },
          rendered: { match: isRenderedSurface(node), weight: 3 },
          semanticRoot: { match: /composer(?:layout)?root/i.test(className), weight: 3 },
          controls: { match: node.querySelectorAll('button').length >= 2, weight: 2 },
          composerGeometry: {
            match: rect.width >= 280 && rect.height >= 56 && rect.height <= Math.min(360, innerHeight * .5),
            weight: 2,
          },
          bottomRelationship: { match: rect.bottom >= innerHeight * .65 && rect.bottom <= innerHeight + 16, weight: 2 },
        };
      },
      { minimumScore: .72, minimumMargin: .12, minimumSignals: 5 }
    );
    const cardsResult = bansheeRuntime.classifyCandidates(
      [...document.querySelectorAll(".group\\/home-suggestions")].filter(isRenderedSurface),
      (node) => ({ buttons: node.querySelectorAll('button').length > 0, inHome: Boolean(node.closest('[role="main"]')) })
    );
    const threadHeaderCandidates = mainResult.node
      ? [...mainResult.node.querySelectorAll(':scope > header:not([data-app-shell-titlebar])')]
      : [];
    const threadHeaderResult = bansheeRuntime.adaptiveRelocateCandidate(
      threadHeaderCandidates.filter((node) => node.classList.contains('app-header-tint')),
      threadHeaderCandidates,
      (node) => {
        const rect = node.getBoundingClientRect();
        const className = typeof node.className === 'string' ? node.className : '';
        const controls = [...node.querySelectorAll('button')];
        return {
          directChild: { match: node.parentElement === mainResult.node, weight: 3 },
          rendered: { match: isRenderedSurface(node), weight: 3 },
          controls: { match: controls.length >= 2, weight: 2 },
          titleCluster: {
            match: controls.some((button) => Boolean((button.innerText || '').trim()) ||
              Boolean(button.getAttribute('aria-label') || button.getAttribute('title'))),
            weight: 2,
          },
          toolbarGeometry: {
            match: rect.width >= (mainResult.node?.getBoundingClientRect().width ?? innerWidth) * .55 &&
              rect.height >= 28 && rect.height <= 80,
            weight: 2,
          },
          semanticClass: { match: /(?:app-header|draggable|h-toolbar)/i.test(className), weight: 1 },
        };
      },
      { minimumScore: .74, minimumMargin: .14, minimumSignals: 5 }
    );
    // Cached routes remain mounted but hidden after navigation in modern Codex.
    // Only the rendered home in the active main surface can select home layout.
    const homeCandidates = [...document.querySelectorAll('[role="main"]:has([data-testid="home-icon"])')]
      .filter(node => isRenderedSurface(node) && mainResult.node?.contains(node));
    const home = homeCandidates.length === 1 ? homeCandidates[0] : null;
    // Suggestion cards are an optional home surface. Recent Codex builds can
    // keep an empty, zero-height suggestion rail mounted. It is not a visible
    // surface and must not disable the otherwise verified native shell.
    const hasHomeSuggestionRail = [...document.querySelectorAll(".group\\/home-suggestions")]
      .some((node) => isRenderedSurface(node) && node.querySelector('button'));
    const composerHost = (() => {
      if (!home || !composerResult.node || !home.contains(composerResult.node)) return null;
      const composerWidth = composerResult.node.getBoundingClientRect().width;
      for (let node = composerResult.node.parentElement; node && node !== mainResult.node; node = node.parentElement) {
        const maxWidth = Number.parseFloat(getComputedStyle(node).maxWidth);
        if (Number.isFinite(maxWidth) && maxWidth >= composerWidth) return node;
      }
      return null;
    })();
    const composerStack = composerResult.node?.parentElement?.parentElement ?? null;
    const contextWrapper = composerStack?.firstElementChild ?? null;
    const composerContext = composerHost &&
      contextWrapper &&
      !contextWrapper.contains(composerResult.node) &&
      composerStack?.lastElementChild?.contains(composerResult.node) &&
      contextWrapper.firstElementChild?.getBoundingClientRect().width > 0
        ? contextWrapper.firstElementChild
        : null;
    const collapsedSidebar = !sideResult.node && mainResult.node?.matches('[data-app-shell-main-surface="default"]') &&
      [...document.querySelectorAll('button[data-app-shell-sidebar-trigger="true"][aria-expanded="false"]')].filter(isRenderedSurface).length === 1;
    const requiredResults = [mainResult, composerResult];
    if (!collapsedSidebar) requiredResults.push(sideResult);
    if (home && hasHomeSuggestionRail) requiredResults.push(cardsResult);
    const verifiedShell = requiredResults.every((result) => result.state === "verified") &&
      !window.__CODEX_DREAM_SKIN_PALETTE_ONLY__;
    const sidePanel = sideResult.node;
    const modernHeaderCandidates = [...document.querySelectorAll('header[data-app-shell-titlebar="true"][data-app-shell-header-layout="thread-edge-scroll"] [data-app-shell-main-titlebar="true"]')]
      .filter(node => isRenderedSurface(node) && node.querySelector('[role="toolbar"] [data-app-shell-titlebar-content]'));
    const modernThreadHeader = modernHeaderCandidates.length === 1 ? modernHeaderCandidates[0] : null;
    // Modern Codex puts a narrow app rail and the task navigation inside one
    // aside. Anchor the shoulder plate to the task navigation, not the rail.
    const sidebarNavs = sidePanel ? [...sidePanel.querySelectorAll('nav')].filter(isRenderedSurface) : [];
    const sidebarRail = sidebarNavs.find(node => node.classList.contains('group/sidebar-rail'));
    const sidebarNavigationCandidates = sidebarRail ? sidebarNavs.filter(node => {
      const railBox = sidebarRail.getBoundingClientRect();
      const box = node.getBoundingClientRect();
      return node !== sidebarRail && !sidebarRail.contains(node) &&
        box.left >= railBox.right - 1 && box.width > railBox.width &&
        Math.abs(box.top - railBox.top) < 2 && box.height > railBox.height * .8;
    }) : [];
    const sidebarNavigation = sidebarNavigationCandidates.length === 1 ? sidebarNavigationCandidates[0] : null;
    const shellMain = mainResult.node || document.querySelector("main");

    const bansheeActive = (THEME_PACKS[activeTheme] ?? "dream") === "banshee" && verifiedShell;
    // Inactive cached chats retain composer controls. Only live controls can
    // participate in capability identity/parity or determine the Fast palette.
    const buttons = bansheeActive ? [...composerResult.node.querySelectorAll("button")].filter(isRenderedSurface) : [];
    const classifyControl = (labels) => bansheeRuntime.classifyCandidates(buttons, (button) => {
      const label = (button.getAttribute("aria-label") || button.getAttribute("title") || "").trim();
      return [labels.has(label), Boolean(button.querySelector("svg"))];
    });
    const microphoneResult = classifyControl(MICROPHONE_LABELS);
    const fastModeResult = bansheeRuntime.classifyCandidates(buttons, (button) => {
      const label = (button.getAttribute("aria-label") || button.getAttribute("title") || "").trim();
      const dedicatedFastControl = FAST_MODE_LABELS.has(label);
      const nativeModelTrigger = button.getAttribute("data-composer-navigation-target") === "reasoning" &&
        (button.getAttribute("data-codex-intelligence-trigger") === "true" ||
          (button.hasAttribute("data-selected-reasoning-effort") && button.hasAttribute("data-state")));
      return [nativeModelTrigger || (dedicatedFastControl && button.hasAttribute("aria-pressed")),
        Boolean(button.querySelector("svg"))];
    });
    const fastPopupResult = bansheeRuntime.classifyCandidates(
      [...document.querySelectorAll('[role="menuitemcheckbox"][data-fast-mode-enabled]')].filter(isRenderedSurface),
      fastPopupEvidence
    );
    const nextFastNode = fastModeResult.state === 'verified' ? fastModeResult.node : null;
    if (fastObserver && observedFastNode !== nextFastNode) {
      fastObserver.disconnect();
      observedFastNode = nextFastNode;
      if (observedFastNode) {
        fastObserver.observe(observedFastNode, {
          attributes: true,
          childList: true,
          subtree: true,
          attributeFilter: ['aria-pressed', 'class', 'viewBox', 'fill', 'd', 'data-daybreak-indicator', 'data-selected-reasoning-effort', 'data-fast-mode-enabled', 'data-fast-mode'],
        });
      }
    }
    const styleForControl = (node) => getComputedStyle(node);
    const hitTestControl = (node, rect) => {
      const stack = document.elementsFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return bansheeRuntime.hitTestControl(node, stack, styleForControl);
    };

    // Briefly close the structural gate (synchronously, before paint) so every
    // reconciliation snapshots the controls in their current native state. This
    // permits legitimate Fast/microphone glyph changes and React node replacement.
    if (bansheeActive) {
      root.removeAttribute("data-dream-pack-ready");
      root.removeAttribute("data-dream-fast");
      restoreOwned();
    }
    const nativeHomeBox = bansheeActive && composerHost ? composerResult.node.getBoundingClientRect() : null;
    const activationBaselines = new Map();
    for (const [key, result] of [["microphone", microphoneResult], ["fast-mode", fastModeResult]]) {
      if (result.state === "verified") {
        activationBaselines.set(key, bansheeRuntime.snapshotControl(result.node, styleForControl, hitTestControl));
      }
    }

    if (bansheeActive) {
      root.setAttribute("data-dream-pack-ready", "banshee-v1");
      for (const [result, surface] of [
        [sideResult, "sidebar"],
        [mainResult, "main"],
        [composerResult, "composer"],
        [cardsResult, "cards"],
        [threadHeaderResult, "thread-header"],
      ]) {
        if (result.state !== "verified") continue;
        // The 26.9xx home route reuses a header-shaped toolbar without a
        // thread title. Keep that native home toolbar out of the thread-only
        // Banshee positioning and title verification contract.
        if (surface === "thread-header" && home) continue;
        setOwnedAttribute(result.node, "data-dream-surface", surface);
        setOwnedAttribute(result.node, "data-dream-owner", INJECTION_ID);
      }
      if (composerHost) {
        setOwnedAttribute(composerHost, "data-dream-composer-host", "home");
        setOwnedAttribute(composerHost, "data-dream-owner", INJECTION_ID);
      }
      if (composerContext) {
        setOwnedAttribute(composerContext, "data-dream-composer-context", "home");
        setOwnedAttribute(composerContext, "data-dream-owner", INJECTION_ID);
      }
    } else {
      disposeRail();
      root.removeAttribute("data-dream-pack-ready");
      restoreOwned();
    }

    // The approved home layout widens the input plate and collapses the
    // suggestion rail. Compare the same native controls against their own
    // bottom corner, retaining the original size, identity and hit tests.
    if (nativeHomeBox) {
      const themed = composerResult.node.getBoundingClientRect();
      for (const baseline of activationBaselines.values()) {
        const [x, y, width] = baseline.rect;
        const edge = x + width / 2 < nativeHomeBox.left + nativeHomeBox.width / 2 ? 'left' : 'right';
        baseline.rect[0] = x + Math.round(themed[edge] - nativeHomeBox[edge]);
        baseline.rect[1] = y + Math.round(themed.bottom - nativeHomeBox.bottom);
      }
    }
    const microphoneParity = microphoneResult.node && activationBaselines.has("microphone")
      ? bansheeRuntime.compareControl(activationBaselines.get("microphone"), microphoneResult.node, styleForControl, hitTestControl,
        { compareState: true, compareRect: true, minimumHitSize: 24 })
      : null;
    const fastModeParity = fastModeResult.node && activationBaselines.has("fast-mode")
      ? bansheeRuntime.compareControl(activationBaselines.get("fast-mode"), fastModeResult.node, styleForControl, hitTestControl,
        { compareState: true, compareRect: true, minimumHitSize: 24 })
      : null;
    const capabilityEntries = [
      { key: "microphone", result: microphoneResult, parity: microphoneParity },
      { key: "fast-mode", result: fastModeResult, parity: fastModeParity },
    ];
    const enhancedCapabilities = new Set(bansheeRuntime.selectCapabilityEnhancements(capabilityEntries));
    if (bansheeActive) {
      for (const entry of capabilityEntries) {
        if (!enhancedCapabilities.has(entry.key)) {
          if (entry.result.state === "verified") console.warn(`[dream-skin] ${entry.key} parity failed; its enhancement marker was withheld`);
          continue;
        }
        setOwnedAttribute(entry.result.node, "data-dream-capability", entry.key);
        setOwnedAttribute(entry.result.node, "data-dream-owner", INJECTION_ID);
      }
    }
    const fastAwakeningActive = bansheeActive && enhancedCapabilities.has("fast-mode") &&
      bansheeRuntime.isFastAwakeningActive(fastModeResult, fastModeParity, fastPopupResult);
    const fastModeState = bansheeRuntime.fastModeState(fastModeResult, fastModeParity, fastPopupResult);
    if (fastAwakeningActive) root.setAttribute("data-dream-fast", "on");
    else root.removeAttribute("data-dream-fast");

    if (bansheeActive) {
      const statusCandidates = document.querySelectorAll(
        '[data-app-action-sidebar-thread-row] .size-2.rounded-full.bg-token-charts-yellow, ' +
        '[data-app-action-sidebar-thread-row] span.absolute.inset-0.rounded-full[style*="--vscode-textLink-foreground"]'
      );
      for (const candidate of statusCandidates) {
        if (!bansheeRuntime.isIdleCompletedStatusDot(candidate, styleForControl)) continue;
        setOwnedAttribute(candidate, 'data-dream-status-dot', 'idle-completed');
        setOwnedAttribute(candidate, 'data-dream-owner', INJECTION_ID);
      }
    }

    if (bansheeActive) {
      const report = JSON.stringify({
        surfaces: {
          sidebar: sideResult.state,
          main: mainResult.state,
          composer: composerResult.state,
          cards: home ? cardsResult.state : "not-applicable",
          threadHeader: threadHeaderResult.state,
        },
        microphone: { state: microphoneResult.state, parity: microphoneParity?.pass ?? null },
        fastMode: {
          state: fastModeResult.state,
          availability: fastModeState,
          popupState: fastPopupResult.state,
          parity: fastModeParity?.pass ?? null,
          awakening: fastAwakeningActive,
        },
      });
      if (report !== lastCapabilityReport) {
        console.info("[dream-skin] banshee capabilities " + report);
        lastCapabilityReport = report;
      }
    }

    if (sidePanel) {
      let newTaskButton = null;
      for (const button of sidePanel.querySelectorAll("nav button")) {
        const isNewTask = !newTaskButton &&
          NEW_TASK_LABELS.some((label) => (button.textContent || "").includes(label));
        if (isNewTask) newTaskButton = button;
        button.classList.toggle("dream-new-task", isNewTask);
      }
    }
    if (sidePanel && bansheeActive) {
      if (modernThreadHeader && !home) {
        setOwnedAttribute(modernThreadHeader, 'data-dream-modern-thread-header', 'true');
        setOwnedAttribute(modernThreadHeader, 'data-dream-owner', INJECTION_ID);
      }
      if (sidebarRail && sidebarNavigation) {
        for (const [node, name] of [[sidebarRail, 'data-dream-sidebar-rail'], [sidebarNavigation, 'data-dream-sidebar-navigation']]) {
          setOwnedAttribute(node, name, 'true');
          setOwnedAttribute(node, 'data-dream-owner', INJECTION_ID);
        }
      }
      const sidebarBox = sidePanel.getBoundingClientRect();
      const searchCandidates = [...sidePanel.querySelectorAll("button")].filter((button) => {
        const label = (button.getAttribute("aria-label") || button.getAttribute("title") || "").trim();
        const rect = button.getBoundingClientRect();
        return SIDEBAR_SEARCH_LABELS.has(label) &&
          rect.width > 0 && rect.height > 0 &&
          rect.top >= sidebarBox.top && rect.top < sidebarBox.top + 48;
      });
      let crownControls = null;
      if (searchCandidates.length === 1) {
        for (let node = searchCandidates[0].parentElement; node && node !== sidePanel; node = node.parentElement) {
          const rect = node.getBoundingClientRect();
          const buttonsInNode = [...node.querySelectorAll("button")];
          if (buttonsInNode.length < 2 || buttonsInNode.length > 3 ||
              rect.width < sidebarBox.width * 0.7 ||
              rect.height < 24 || rect.height > 40) continue;
          crownControls = node;
          break;
        }
      }
      const crownBox = crownControls?.getBoundingClientRect();
      const crownButtons = crownControls ? [...crownControls.querySelectorAll("button")] : [];
      const crownVerified = crownControls && crownBox &&
        crownButtons.length >= 2 && crownButtons.length <= 3 &&
        crownBox.width >= sidebarBox.width * 0.7 &&
        crownBox.height >= 24 && crownBox.height <= 40 &&
        crownBox.top >= sidebarBox.top && crownBox.top <= sidebarBox.top + 24;
      if (crownVerified) {
        setOwnedAttribute(crownControls, "data-dream-sidebar-crown-controls", "true");
        setOwnedAttribute(crownControls, "data-dream-owner", INJECTION_ID);
      }
    }
    for (const candidate of document.querySelectorAll('[role="main"].dream-home')) {
      if (candidate !== home) candidate.classList.remove("dream-home");
    }
    if (home) home.classList.add("dream-home");

    if (!shellMain || !document.body) return;
    if (resizeObserver && observedShell !== shellMain) {
      if (observedShell) resizeObserver.unobserve(observedShell);
      resizeObserver.observe(shellMain);
      observedShell = shellMain;
    }
    const nextObservedComposer = composerResult.state === 'verified' ? composerResult.node : null;
    if (resizeObserver && observedComposer !== nextObservedComposer) {
      if (observedComposer) resizeObserver.unobserve(observedComposer);
      if (nextObservedComposer) resizeObserver.observe(nextObservedComposer);
      observedComposer = nextObservedComposer;
    }
    shellMain.classList.toggle("dream-home-shell", Boolean(home));
    document.getElementById(LEGACY_CONTROLS_ID)?.remove();
    let chrome = document.getElementById(CHROME_ID);
    if (!chrome || chrome.parentElement !== document.body || chrome.dataset.dreamInjection !== INJECTION_ID) {
      chrome?.remove();
      chrome = document.createElement("div");
      chrome.id = CHROME_ID;
      chrome.dataset.dreamInjection = INJECTION_ID;
      chrome.innerHTML = `
        <div class="dream-brand"><span class="dream-note">♫</span><span><b></b><small></small></span></div>
        <div class="dream-signature"></div>
        <div class="dream-sparkles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="dream-ribbon" aria-hidden="true"><span>♡</span>🎀<span>✦</span></div>
        <div class="dream-polaroid" aria-hidden="true"></div>
        <div class="dream-sticker dream-sticker-bubble" aria-hidden="true"><span></span></div>
        <div class="dream-sticker dream-sticker-board" aria-hidden="true">${
          ["tl", "tr", "bl", "br"].map((corner) => `<i class="dream-board-corner dream-board-corner-${corner}">
            <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none">
              <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                <path d="M30 3 C15 3 3 15 3 30"/>
                <path d="M30 8 C17.7 8 8 17.7 8 30"/>
                <path d="M30 3 c-3.3 0 -4.3 3.3 -1.9 4.3 2 .9 3.7 -1.4 1.9 -2.8"/>
                <path d="M3 30 c0 -3.3 3.3 -4.3 4.3 -1.9 .9 2 -1.4 3.7 -2.8 1.9"/>
              </g>
              <circle cx="6.8" cy="6.8" r="1.7" fill="currentColor"/>
            </svg>
          </i>`).join("")
        }<span class="dream-board-l1"></span><span class="dream-board-l2"></span><span class="dream-board-l3"></span></div>
        <div class="dream-sticker dream-sticker-corner" aria-hidden="true">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none">
            <g stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
              <path d="M192 198 C170 172 152 154 132 136"/>
              <path d="M132 136 C120 122 114 108 116 92"/>
              <path d="M156 158 C150 142 150 128 158 114"/>
              <path d="M116 92 C98 92 88 78 95 65 C102 52 121 51 129 63 C137 75 130 90 116 90 C106 90 100 82 104 74 C108 66 118 67 119 75 C120 81 114 84 110 80"/>
              <path d="M158 114 C146 110 142 97 149 89 C156 81 169 84 171 94 C173 104 163 110 156 104 C151 100 154 93 159 94"/>
              <path d="M132 136 C143 130 155 130 164 137 C155 145 143 144 132 136 Z"/>
              <path d="M175 179 C166 170 163 159 167 148 C176 154 180 166 175 179 Z"/>
              <path d="M116 92 C106 98 95 98 86 91 C95 84 106 85 116 92 Z"/>
              <path d="M150 172 C140 168 134 160 133 150"/>
            </g>
            <g fill="currentColor" opacity=".55">
              <circle cx="76" cy="120" r="2.2"/><circle cx="96" cy="150" r="1.8"/><circle cx="120" cy="176" r="2.2"/><circle cx="180" cy="128" r="1.8"/>
            </g>
          </svg>
        </div>`;
      dreamChromeMarkup = chrome.innerHTML;
      chrome.setAttribute("aria-hidden", "true");
      chrome.setAttribute("role", "presentation");
      chrome.setAttribute("inert", "");
      document.body.appendChild(chrome);
    }

    chrome.setAttribute("aria-hidden", "true");
    chrome.setAttribute("role", "presentation");
    chrome.setAttribute("inert", "");
    syncThemeMeta();
    const mainBox = shellMain.getBoundingClientRect();
    // The current Windows titlebar can float over the main surface. Keep its
    // native drag area, tabs and menu above the armor without moving controls.
    const titleBars = bansheeActive && shellMain.hasAttribute('data-app-shell-main-surface')
      ? [...document.querySelectorAll('header[data-app-shell-titlebar="true"]')]
        .filter(bar => isRenderedSurface(bar) && bar.querySelector('[data-app-shell-main-titlebar="true"]'))
      : [];
    const titleBar = titleBars.length === 1 ? titleBars[0] : null;
    if (resizeObserver && observedTitleBar !== titleBar) {
      if (observedTitleBar) resizeObserver.unobserve(observedTitleBar);
      if (titleBar) resizeObserver.observe(titleBar);
      observedTitleBar = titleBar;
    }
    const titleBox = titleBar?.getBoundingClientRect();
    const integrated = titleBox && verifiedShell && !home && !modernThreadHeader &&
      titleBar.hasAttribute('data-app-shell-application-menu-bar') &&
      shellMain.querySelector('[data-app-shell-main-pane] [data-app-action-timeline-scroll]') &&
      Math.abs(titleBox.top-mainBox.top)<3 && titleBox.height<=52;
    if (integrated) {
      for (const node of [titleBar,shellMain]) {
        setOwnedAttribute(node, 'data-dream-integrated-bar', 'true');
        setOwnedAttribute(node, 'data-dream-owner', INJECTION_ID);
      }
    }
    const inset = !integrated && titleBox && titleBox.left < mainBox.left + 8 && titleBox.right > mainBox.left + mainBox.width * .5 &&
      titleBox.top <= mainBox.top + 8 && titleBox.bottom > mainBox.top && titleBox.bottom <= mainBox.top + 100
      ? titleBox.bottom - mainBox.top : 0;
    const shellBox = {left:mainBox.left, right:mainBox.right, width:mainBox.width,
      top:mainBox.top + inset, height:Math.max(1,mainBox.height - inset)};
    // A right panel lives inside the main surface; its width is not part of
    // the conversation armor. Only opt into split geometry when both native
    // pane boundaries are rendered and share the same workspace container.
    const conversationViewport = composerResult.node?.closest('[data-app-shell-main-pane="true"][data-app-shell-workspace-layout]') ??
      shellMain.querySelector('[data-app-shell-main-content-layout]');
    const rightPane = conversationViewport?.parentElement?.querySelector(':scope > aside[data-app-shell-focus-area="right-panel"]');
    const viewportBox = conversationViewport?.getBoundingClientRect();
    const splitPanel = Boolean(bansheeActive && verifiedShell && rightPane &&
      isRenderedSurface(rightPane) && !rightPane.matches('[inert], [aria-hidden="true"]') &&
      viewportBox?.width > 0 && Math.abs(viewportBox.left - shellBox.left) <= 8 &&
      rightPane.getBoundingClientRect().left >= viewportBox.right - 8 &&
      viewportBox.right < shellBox.right - 24);
    if (splitPanel) {
      for (const node of [shellMain, modernThreadHeader?.closest('header')].filter(Boolean)) {
        setOwnedAttribute(node, 'data-dream-split-panel', 'true');
        setOwnedAttribute(node, 'data-dream-owner', INJECTION_ID);
      }
    }
    if (resizeObserver && observedViewport !== conversationViewport) {
      if (observedViewport) resizeObserver.unobserve(observedViewport);
      if (conversationViewport) resizeObserver.observe(conversationViewport);
      observedViewport = conversationViewport;
    }
    const armorWidth = splitPanel ? viewportBox.right - shellBox.left : shellBox.width;
    // Small shoulders cannot clear a full-size toolbar. Drop the beveled
    // edge below the glyphs and keep the native hit targets intact.
    const shoulderOffset = integrated && (armorWidth < 1150 || shellBox.height < 480) ? 34 : 0;
    shellBox.top += shoulderOffset;
    shellBox.height = Math.max(1, shellBox.height - shoulderOffset);
    chrome.style.left = `${Math.round(shellBox.left)}px`;
    chrome.style.top = `${Math.round(shellBox.top)}px`;
    chrome.style.width = `${Math.round(armorWidth)}px`;
    chrome.style.height = `${Math.round(shellBox.height)}px`;
    if (bansheeActive) fitBansheeFrame(chrome.querySelector('.dream-banshee-armor-svg'), Math.round(armorWidth), Math.round(shellBox.height));
    // The shoulder height is now fixed alongside its ornaments. Keep the
    // 32px native controls centered in that band at every window height.
    // CSSOM updates avoid mutations on native app nodes.
    if (!headerGeometryRule || headerGeometryRule.parentStyleSheet !== style.sheet) {
      const index = style.sheet.insertRule('html.codex-dream-skin.dream-pack-banshee { --dream-header-top: 12px; }', style.sheet.cssRules.length);
      headerGeometryRule = style.sheet.cssRules[index];
    }
    const headerTop = Math.min(12, Math.max(0, 31 * FRAME_SCALE_Y - 16));
    const armorDetail = Math.min(1, Math.max(.48,(armorWidth-690)/460),armorWidth/540,shellBox.height/480);
    for (const [key, size] of [['top', 71*FRAME_SCALE_Y], ['x',48*FRAME_SCALE_X], ['bottom',51*FRAME_SCALE_Y]]) {
      headerGeometryRule.style.setProperty('--dream-safe-'+key, Math.ceil(size*armorDetail+5+(key==='top'?shoulderOffset:0))+'px');
    }
    headerGeometryRule.style.setProperty('--dream-header-top', `${headerTop.toFixed(2)}px`);
    headerGeometryRule.style.setProperty('--dream-conversation-width', `${armorWidth.toFixed(2)}px`);
    headerGeometryRule.style.setProperty('--dream-title-width', `${(1413 * .17 - 16).toFixed(2)}px`);
    headerGeometryRule.style.setProperty('--dream-frame-content-inset', armorWidth < 850 ? '24px' : '0px');
    // The composer exists on both the home route and active conversation routes.
    // Its live verified rectangle occludes the still-continuous footer rail, so
    // the composer reads as a foreground plate rather than a hard-coded gap.
    const composer = composerResult.node;
    const rail = integrated && !matchMedia('(forced-colors: active)').matches ?
      conversationViewport?.querySelector('nav > [data-thread-user-message-navigation-rail-list]') : null;
    if (rail) {
      const scale = FRAME_SCALE_Y * armorDetail;
      const top = 207 * scale;
      const safe = Math.ceil(71 * scale + 5);
      headerGeometryRule.style.setProperty('--dream-rail-top', Math.round(top - safe - 1) + 'px');
      headerGeometryRule.style.setProperty('--dream-rail-height', Math.max(10, Math.round(shellBox.height - (207 + 241) * scale)) + 'px');
    }
    bindRail(rail);
    const composerOccluder = chrome.querySelector(".dream-banshee-composer-occluder");
    if (composer) {
      const composerBox = composer.getBoundingClientRect();
      chrome.style.setProperty("--dream-composer-top", `${Math.round(composerBox.top - shellBox.top)}px`);
      if (composerOccluder) {
        const scaleX = bansheeActive ? 1 : 1261 / Math.max(1, armorWidth);
        const scaleY = bansheeActive ? 1 : 941 / Math.max(1, shellBox.height);
        const padding = 1;
        composerOccluder.setAttribute("x", String(Math.max(0, Math.floor((composerBox.left - shellBox.left) * scaleX) - padding)));
        composerOccluder.setAttribute("y", String(Math.max(0, Math.floor((composerBox.top - shellBox.top) * scaleY) - padding)));
        composerOccluder.setAttribute("width", String(Math.ceil(composerBox.width * scaleX) + padding * 2));
        composerOccluder.setAttribute("height", String(Math.ceil(composerBox.height * scaleY) + padding * 2));
      }
    } else {
      chrome.style.removeProperty("--dream-composer-top");
      composerOccluder?.setAttribute("width", "0");
      composerOccluder?.setAttribute("height", "0");
    }
    chrome.classList.toggle("dream-home-shell", Boolean(home));
    if (bansheeActive && !window.__CODEX_BANSHEE_LIGHTS__) {
      for (const animation of document.getAnimations()) {
        if (!bansheeRuntime.isBansheeWaveAnimation(animation)) continue;
        if (animation.startTime !== waveEpoch) animation.startTime = waveEpoch;
      }
    }
    if (bansheeActive) {
      window.__CODEX_BANSHEE_LIGHTS__?.rebuild();
      ensureBansheeLights();
      const controls = [microphoneResult.node, fastModeResult.node].filter(Boolean);
      const nodes = [sidePanel, titleBar, conversationViewport, sidebarRail, sidebarNavigation, modernThreadHeader, shellMain, composer, composerHost, composerContext, threadHeaderResult.node, ...controls].filter(Boolean);
      reconcileCache = {
        route: location.href, theme: activeTheme, layout: activeLayout,
        sidebar: sidePanel, composer, controls,
        nodes, parents: nodes.map((node) => node.parentNode), surfaces: nodes.map(surfaceSignature),
        status: statusSignature(sidePanel),
        signatures: controls.map(controlSignature), style, chrome,
      };
    }
  };

  const cleanup = () => {
    disposeRail();
    window.__CODEX_DREAM_SKIN_DISABLED__ = true;
    window.__CODEX_BANSHEE_LIGHTS__?.cleanup();
    const rootElement = document.documentElement;
    if (rootElement) {
      for (const cls of [...rootElement.classList]) {
        if (cls === "codex-dream-skin" || cls.startsWith("dream-theme-") || cls.startsWith("dream-layout-") || cls.startsWith("dream-pack-")) {
          rootElement.classList.remove(cls);
        }
      }
      rootElement.style.removeProperty("--dream-art");
      rootElement.style.removeProperty("--dream-home-art");
      rootElement.style.removeProperty("--dream-chat-art");
      rootElement.style.removeProperty("--dream-banshee-wave-epoch-offset");
      rootElement.removeAttribute("data-dream-pack-ready");
      rootElement.removeAttribute("data-dream-fast");
    }
    restoreOwned();
    document.querySelectorAll('[data-dream-status-dot]').forEach((node) => node.removeAttribute('data-dream-status-dot'));
    document.querySelectorAll(".dream-home").forEach((node) => node.classList.remove("dream-home"));
    document.querySelectorAll(".dream-home-shell").forEach((node) => node.classList.remove("dream-home-shell"));
    document.querySelectorAll(".dream-new-task").forEach((node) => node.classList.remove("dream-new-task"));
    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(CHROME_ID)?.remove();
    document.getElementById(LEGACY_CONTROLS_ID)?.remove();
    const state = window[STATE_KEY];
    state?.observer?.disconnect();
    state?.resizeObserver?.disconnect();
    state?.fastObserver?.disconnect();
    if (state?.fastPopupClickListener) {
      document.removeEventListener("click", state.fastPopupClickListener, true);
    }
    if (state?.windowResizeListener) window.removeEventListener('resize', state.windowResizeListener);
    state?.cancelResize?.();
    if (state?.timer) clearInterval(state.timer);
    state?.scheduler?.cancel?.();
    for (const assets of Object.values(state?.artUrls || {})) {
      if (assets.home) URL.revokeObjectURL(assets.home);
      if (assets.chat && assets.chat !== assets.home) URL.revokeObjectURL(assets.chat);
    }
    delete window[STATE_KEY];
    return true;
  };

  const metrics = { ensureRuns: 0, globalScans: 0, mutationBatches: 0, addedNodes: 0, cachedPasses: 0, ignoredMutationBatches: 0 };
  const scheduler = bansheeRuntime.createDebouncedScheduler(setTimeout, clearTimeout, () => ensure(false), 180);
  const scheduleEnsure = () => {
    shellDirty = true;
    scheduler.schedule();
  };
  const fastPopupClickListener = (event) => {
    const rootElement = document.documentElement;
    const toggle = event.target?.closest?.('[role="menuitemcheckbox"][data-fast-mode-enabled]');
    if (!toggle || !fastPopupEvidence(toggle).every(Boolean)) return;
    const candidates = [...document.querySelectorAll('[role="menuitemcheckbox"][data-fast-mode-enabled]')]
      .filter((node) => fastPopupEvidence(node).every(Boolean));
    const liveBanshee = rootElement.classList.contains("dream-pack-banshee") &&
      rootElement.getAttribute("data-dream-pack-ready") === "banshee-v1";
    if (!liveBanshee || candidates.length !== 1 || candidates[0] !== toggle) return;
    if (toggle.getAttribute("data-fast-mode-enabled") === "false") {
      rootElement.setAttribute("data-dream-fast", "on");
    } else {
      rootElement.removeAttribute("data-dream-fast");
    }
  };
  document.addEventListener("click", fastPopupClickListener, true);
  let observedShell = null;
  let observedComposer = null;
  // Geometry must not wait behind the trailing mutation debounce: streaming
  // content can keep resetting it while the window is being resized.
  let resizeTimer = 0;
  const cancelResize = () => {
    clearTimeout(resizeTimer);
    document.removeEventListener('visibilitychange', refreshVisible);
  };
  const refreshVisible = () => {
    if (!document.hidden) { clearTimeout(resizeTimer); ensure(true); }
  };
  document.addEventListener('visibilitychange',refreshVisible);
  const reconcileResize = () => {
    clearTimeout(resizeTimer);
    if (document.hidden) {
      if (observedShell && observedShell.getBoundingClientRect().width > 0) ensure(true);
      return;
    }
    // Coalesce the native window, main pane and composer resize notifications.
    resizeTimer = setTimeout(() => ensure(true), 72);
  };
  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(reconcileResize) : null;
  let observedFastNode = null;
  const windowResizeListener = reconcileResize;
  window.addEventListener('resize', windowResizeListener);
  const fastObserver = typeof MutationObserver === 'function' ? new MutationObserver(scheduleEnsure) : null;
  const observer = new MutationObserver((mutations) => {
    metrics.mutationBatches += 1;
    for (const mutation of mutations) metrics.addedNodes += mutation.addedNodes?.length ?? 0;
    if (reconcileCache && !shellDirty && reconcileCache.route === location.href &&
        mutations.every(m => m.target?.closest?.('#codex-dream-skin-chrome'))) {
      metrics.ignoredMutationBatches += 1;
      return;
    }
    // Native activity counters and timers update independently of shell geometry.
    // Keep them out of the full remove / measure / reapply pass.
    // The rail can mount after the timeline when history finishes loading.
    if (railBinding ? !railBinding.list.isConnected : mutations.some(m =>
        [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches('[data-thread-user-message-navigation-rail-list]') ||
          (n.matches("nav") && n.querySelector('[data-thread-user-message-navigation-rail-list]')))))) {
      scheduleEnsure();
    }
    if (!cacheIsCurrent() || mutations.some((mutation) => {
      if (mutation.target?.closest?.('[data-app-action-sidebar-thread-row], [data-app-action-sidebar-project-row]')) return false;
      return bansheeRuntime.mutationAffectsShell(mutation, reconcileCache);
    })) {
      scheduleEnsure();
    } else {
      metrics.ignoredMutationBatches += 1;
    }
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-pressed", "aria-checked", "data-fast-mode-enabled", "data-fast-mode"],
  });
  const timer = setInterval(() => {
    if (document.hidden) return;
    if (reconcileCache?.sidebar && statusSignature(reconcileCache.sidebar) !== reconcileCache.status) {
      const sidebar = reconcileCache.sidebar;
      for (const dot of sidebar.querySelectorAll('[data-app-action-sidebar-thread-row] .rounded-full, [data-dream-status-dot]')) {
        dot.removeAttribute('data-dream-status-dot');
        if (bansheeRuntime.isIdleCompletedStatusDot(dot, node => getComputedStyle(node))) {
          dot.setAttribute('data-dream-status-dot', 'idle-completed');
        }
      }
      reconcileCache.status = statusSignature(sidebar);
    }
    ensure(false);
  }, 5000);
  window[STATE_KEY] = {
    ensure,
    cleanup,
    observer,
    timer,
    scheduler,
    fastPopupClickListener,
    windowResizeListener,
    cancelResize,
    disposeRail,
    metrics,
    resizeObserver,
    fastObserver,
    artUrls,
    artSigs,
    waveEpoch,
    restoreOwned,
    dreamChromeMarkup,
    themes: [...THEME_ORDER],
    defaultTheme: DEFAULT_THEME,
    defaultLayout: DEFAULT_LAYOUT,
    get layout() { return activeLayout; },
    setLayout: applyLayout,
    get theme() { return activeTheme; },
    setTheme: applyTheme,
    version: "2.3.2"
  };
  ensure();
  return { installed: true, version: "2.3.2", layout: activeLayout, theme: activeTheme, themes: [...THEME_ORDER] };
})(__DREAM_CSS_JSON__, __DREAM_ART_ASSETS_JSON__, __DREAM_MANIFEST_JSON__, __BANSHEE_RUNTIME_FACTORY__, __BANSHEE_LIGHTS_FACTORY__)
