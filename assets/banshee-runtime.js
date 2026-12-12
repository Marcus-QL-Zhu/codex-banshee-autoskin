(() => {
  const hashText = (value) => {
    let hash = 2166136261;
    for (const character of String(value ?? "")) {
      hash ^= character.codePointAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  };

  const evidenceMatched = (value) => value && typeof value === 'object' && Object.hasOwn(value, 'match')
    ? Boolean(value.match)
    : Boolean(value);
  const evidenceScore = (evidence) => {
    if (Array.isArray(evidence)) return evidence.filter(evidenceMatched).length;
    if (evidence && typeof evidence === 'object') {
      return Object.values(evidence).filter(evidenceMatched).length;
    }
    return Number(evidence) || 0;
  };
  const classifyCandidates = (candidates, evidenceFor) => {
    const verified = [];
    for (const candidate of candidates) {
      const evidence = evidenceFor(candidate);
      const score = evidenceScore(evidence);
      if (score >= 2) verified.push(candidate);
    }
    if (verified.length === 1) return { state: "verified", node: verified[0] };
    if (verified.length > 1 || candidates.length > 1) return { state: "ambiguous", node: null };
    return { state: "unknown", node: null };
  };

  // Bounded adaptive relocation: exact selectors first, then a weighted,
  // fail-closed structural match. Weak or tied candidates are never selected.
  const adaptiveRelocateCandidate = (primaryCandidates, fallbackCandidates, evidenceFor, options = {}) => {
    const primary = classifyCandidates(primaryCandidates, evidenceFor);
    if (primary.state === "verified") return { ...primary, source: "primary", score: 1, margin: 1 };
    if (primary.state === "ambiguous") return { ...primary, source: "primary", score: 0, margin: 0 };
    const minimumScore = Number(options.minimumScore ?? 0.72);
    const minimumMargin = Number(options.minimumMargin ?? 0.12);
    const minimumSignals = Number(options.minimumSignals ?? 3);
    const scored = [...new Set(fallbackCandidates ?? [])].map((candidate) => {
      const evidence = evidenceFor(candidate) ?? {};
      const entries = Array.isArray(evidence)
        ? evidence.map((match) => ({ match: Boolean(match), weight: 1 }))
        : Object.values(evidence).map((entry) => entry && typeof entry === "object"
          ? { match: Boolean(entry.match), weight: Math.max(0, Number(entry.weight) || 0) }
          : { match: Boolean(entry), weight: 1 });
      const totalWeight = entries.reduce((total, entry) => total + entry.weight, 0);
      const matchedWeight = entries.reduce((total, entry) => total + (entry.match ? entry.weight : 0), 0);
      return { candidate, score: totalWeight > 0 ? matchedWeight / totalWeight : 0, signals: entries.filter((entry) => entry.match).length };
    }).sort((left, right) => right.score - left.score);
    const best = scored[0];
    const runnerUp = scored[1];
    const margin = best ? best.score - (runnerUp?.score ?? 0) : 0;
    if (!best || best.score < minimumScore || best.signals < minimumSignals) return { state: "unknown", node: null, source: "adaptive", score: best?.score ?? 0, margin };
    if (runnerUp && margin < minimumMargin) return { state: "ambiguous", node: null, source: "adaptive", score: best.score, margin };
    return { state: "verified", node: best.candidate, source: "adaptive", score: best.score, margin };
  };

  const snapshotControl = (node, styleFor, hitTestFor) => {
    if (!node) return null;
    const rect = node.getBoundingClientRect?.() ?? { x: 0, y: 0, width: 0, height: 0 };
    const svgMarkup = node.querySelector?.("svg")?.outerHTML ?? "";
    const style = styleFor?.(node) ?? null;
    return {
      node,
      role: node.getAttribute?.("role") ?? node.tagName?.toLowerCase?.() ?? "",
      name: node.getAttribute?.("aria-label") ?? node.getAttribute?.("title") ?? "",
      tabIndex: Number(node.tabIndex ?? -1),
      disabled: Boolean(node.disabled),
      pressed: node.getAttribute?.("aria-pressed") ?? null,
      checked: node.getAttribute?.("aria-checked") ?? null,
      rect: [rect.x, rect.y, rect.width, rect.height].map((value) => Math.round(Number(value) || 0)),
      svgHash: hashText(svgMarkup),
      visible: rect.width > 0 && rect.height > 0 && style?.display !== "none" && style?.visibility !== "hidden" && Number(style?.opacity ?? 1) !== 0,
      hitTarget: hitTestFor ? Boolean(hitTestFor(node, rect)) : true,
    };
  };

  const compareControl = (baseline, node, styleFor, hitTestFor, options = {}) => {
    const current = snapshotControl(node, styleFor, hitTestFor);
    if (!baseline || !current) return { pass: false, reasons: ["missing"] };
    const reasons = [];
    if (baseline.node !== node) reasons.push("identity");
    for (const key of ["role", "name", "tabIndex", "svgHash"]) {
      if (baseline[key] !== current[key]) reasons.push(key);
    }
    if (options.compareState) {
      for (const key of ['disabled', 'pressed', 'checked']) {
        if (baseline[key] !== current[key]) reasons.push(key);
      }
    }
    if (options.compareRect) {
      const [baseX, baseY, baseWidth, baseHeight] = baseline.rect;
      const [x, y, width, height] = current.rect;
      const positionTolerance = Number(options.positionTolerance ?? 4);
      const sizeTolerance = Number(options.sizeTolerance ?? 1);
      if (Math.abs(baseX - x) > positionTolerance || Math.abs(baseY - y) > positionTolerance) reasons.push('position');
      if (Math.abs(baseWidth - width) > sizeTolerance || Math.abs(baseHeight - height) > sizeTolerance) reasons.push('size');
      const minimumHitSize = Number(options.minimumHitSize ?? 24);
      if (width < minimumHitSize || height < minimumHitSize) reasons.push('hitArea');
    }
    if (!current.visible) reasons.push("visibility");
    if (!current.hitTarget) reasons.push("hitTarget");
    return { pass: reasons.length === 0, reasons, current };
  };

  const artVariables = (assets) => assets ? {
    "--dream-home-art": `url("${assets.home}")`,
    "--dream-chat-art": `url("${assets.chat}")`,
    "--dream-art": `url("${assets.home}")`,
  } : null;

  const createOwnershipRegistry = () => {
    const changesByNode = new Map();
    return {
      set(node, name, value) {
        if (!node) return;
        let changes = changesByNode.get(node);
        if (!changes) {
          changes = new Map();
          changesByNode.set(node, changes);
        }
        if (!changes.has(name)) changes.set(name, node.hasAttribute(name) ? node.getAttribute(name) : null);
        if (node.getAttribute(name) !== value) node.setAttribute(name, value);
      },
      restore() {
        for (const [node, changes] of changesByNode) {
          if (!node?.setAttribute) continue;
          for (const [name, previousValue] of changes) {
            if (previousValue === null) node.removeAttribute(name);
            else node.setAttribute(name, previousValue);
          }
        }
        changesByNode.clear();
      },
      get size() { return changesByNode.size; },
    };
  };

  const createDebouncedScheduler = (setTimer, clearTimer, callback, delay) => {
    const scheduler = {
      timeout: null,
      schedule() {
        if (scheduler.timeout !== null) clearTimer(scheduler.timeout);
        scheduler.timeout = setTimer(() => {
          scheduler.timeout = null;
          callback();
        }, delay);
      },
      cancel() {
        if (scheduler.timeout !== null) clearTimer(scheduler.timeout);
        scheduler.timeout = null;
      },
    };
    return scheduler;
  };

  // Native measurement probes and conversation streaming do not change the
  // shell. Keep them out of the expensive native-versus-themed parity pass.
  const mutationAffectsShell = (mutation, { sidebar, composer, controls = [] } = {}) => {
    const target = mutation.target;
    if (target?.closest?.('#codex-dream-skin-chrome')) return false;
    if (controls.some((node) => node === target || node?.contains?.(target))) return true;
    if (sidebar && (sidebar === target || sidebar.contains(target))) return true;
    if (mutation.type === 'attributes') {
      return Boolean(target?.matches?.('[role="menuitemcheckbox"][data-fast-mode-enabled]'));
    }
    if (mutation.type !== 'childList') return false;
    const structural = 'main, aside, header[data-app-shell-titlebar], [data-app-shell-main-pane], [class*="ComposerLayoutRoot-"], .composer-surface-chrome, textarea, [contenteditable="true"], [role="textbox"], [role="main"], [data-testid="home-icon"], [role="menu"], [role="dialog"], [role="menuitemcheckbox"][data-fast-mode-enabled]';
    for (const node of [...(mutation.addedNodes || []), ...(mutation.removedNodes || [])]) {
      if (node.nodeType !== 1 || node.id === 'codex-dream-skin-chrome') continue;
      if (node.matches(structural) || node.querySelector(structural)) return true;
      if (target?.matches?.('main') && (node.matches('header') || node.querySelector('header'))) return true;
      if (composer?.contains?.(target) && (node.matches('button, svg') || node.querySelector('button, svg'))) return true;
    }
    return false;
  };
  const selectCapabilityEnhancements = (entries) => entries
    .filter((entry) => entry?.result?.state === "verified" && entry?.parity?.pass === true)
    .map((entry) => entry.key);
  const fastModeState = (result, parity, popupResult = null) => {
    if (popupResult?.state === "verified" && popupResult.node) {
      const enabled = popupResult.node.getAttribute?.("data-fast-mode-enabled");
      const checked = popupResult.node.getAttribute?.("aria-checked");
      if ((enabled === "true" || enabled === "false") && enabled === checked) {
        return enabled === "true" ? "on" : "off";
      }
      return "unavailable";
    }
    if (result?.state !== "verified" || parity?.pass !== true || !result.node) return "unavailable";
    const pressed = result.node.getAttribute?.("aria-pressed");
    if (pressed === "true") return "on";
    if (pressed === "false") return "off";
    const nativeInlineIcon = [...(result.node.querySelectorAll?.("svg") ?? [])].some((icon) => {
      const className = String(icon.getAttribute?.("class") ?? "");
      const supportedFastClass = className.includes("ModelPickerTriggerInlineFastIcon") ||
        className.includes("ModelPickerTriggerInlineModeIcon");
      if (icon.hasAttribute?.("data-daybreak-indicator")) return false;
      if (result.node.hasAttribute?.("data-selected-reasoning-effort") &&
          !icon.querySelector?.('path[fill="currentColor"][d^="M11.9125 21.4125"]')) return false;
      return supportedFastClass && icon.getAttribute?.("viewBox") === "0 0 24 24" &&
        Boolean(icon.querySelector?.('path[fill="currentColor"]'));
    });
    return nativeInlineIcon ? "on" : "off";
  };
  const isFastAwakeningActive = (result, parity, popupResult = null) => fastModeState(result, parity, popupResult) === "on";
  const hitTestControl = (node, stack, styleFor) => {
    const top = [...(stack ?? [])].find((candidate) => (styleFor?.(candidate)?.pointerEvents ?? "auto") !== "none");
    return Boolean(top && (top === node || node?.contains?.(top)));
  };
  const parseRgb = (value) => {
    const match = String(value ?? '').match(/^rgba?\(\s*([\d.]+)[, ]+\s*([\d.]+)[, ]+\s*([\d.]+)/i);
    return match ? match.slice(1, 4).map(Number) : null;
  };
  const isAmberStatusColor = (value) => {
    const rgb = parseRgb(value);
    if (!rgb) return false;
    const [red, green, blue] = rgb;
    return red >= 150 && green >= 85 && green <= 220 && blue <= 130 &&
      red >= green + 20 && green >= blue + 20 && green >= red * .58;
  };
  const isIdleCompletedStatusDot = (node, styleFor) => {
    if (!node?.classList) return false;
    const legacySemantic = node.classList.contains('size-2') &&
      node.classList.contains('rounded-full') &&
      node.classList.contains('bg-token-charts-yellow');
    const inlineFallback = node.tagName === 'SPAN' &&
      node.classList.contains('absolute') &&
      node.classList.contains('inset-0') &&
      node.classList.contains('rounded-full') &&
      String(node.getAttribute?.('style') ?? '').includes('--vscode-textLink-foreground');
    if (!legacySemantic && !inlineFallback) return false;
    const style = styleFor?.(node);
    return isAmberStatusColor(style?.backgroundColor ?? node.style?.backgroundColor ?? '');
  };
  const isBansheeWaveAnimation = (animation) =>
    /^dream-banshee-(wave|center-cavity-wave|conduit-breathe|cavity-pulse)$/.test(animation?.animationName ?? "");

  const propagationDelay = (distance, travelMs) => {
    const normalized = Math.max(0, Math.min(1, Number(distance) || 0));
    return Math.round(normalized * Math.max(0, Number(travelMs) || 0));
  };

  return { adaptiveRelocateCandidate, artVariables, classifyCandidates, compareControl, createDebouncedScheduler, createOwnershipRegistry, fastModeState, hashText, hitTestControl, isAmberStatusColor, isBansheeWaveAnimation, isFastAwakeningActive, isIdleCompletedStatusDot, mutationAffectsShell, propagationDelay, selectCapabilityEnhancements, snapshotControl };
})()
