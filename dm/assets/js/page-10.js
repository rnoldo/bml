/* ../../widgets/avatar/cutout-chip/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/avatar/cutout-chip/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);

  function triggerLit(el) {
    el.classList.add('is-lit');
    clearTimeout(el._litTimer);
    el._litTimer = setTimeout(() => {
      el.classList.remove('is-lit');
    }, 2000);
  }

  function init(root = document) {
    const selfies = root.matches?.('.selfie')
      ? [root]
      : [...root.querySelectorAll('.selfie')];

    for (const selfie of selfies) {
      if (selfie.dataset.cutoutChipMounted === '1') continue;
      selfie.dataset.cutoutChipMounted = '1';

      selfie.addEventListener('click', () => triggerLit(selfie));
      selfie.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          triggerLit(selfie);
        }
      });
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['avatar/cutout-chip'] = { init, triggerLit, baseUrl: BASE_URL.href };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../primitives/cycle-chip/stamp-cycle/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/primitives/cycle-chip/stamp-cycle/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const SPATIAL_FAST = { duration: 350, easing: 'cubic-bezier(0.42, 1.67, 0.21, 0.9)' };
  const SPATIAL_DEFAULT = { duration: 500, easing: 'cubic-bezier(0.38, 1.21, 0.22, 1)' };
  const EFFECTS_DEFAULT = { duration: 200, easing: 'cubic-bezier(0.34, 0.8, 0.34, 1)' };
  const EVERY_MS = 1800;

  const ICONS = {
    science: {
      back: `<path d="M9 3.2h6M10 3.2v5.2L5.2 17.2a2.1 2.1 0 0 0 1.9 3h9.8a2.1 2.1 0 0 0 1.9-3L14 8.4V3.2Z"/>`,
      line: `<path d="M8.8 3.4h6.4"/><path d="M10 3.4v5.1L5.4 17.1a2 2 0 0 0 1.8 2.9h9.6a2 2 0 0 0 1.8-2.9L14 8.5V3.4"/>`,
    },
    brick: {
      back: `<path d="M6.5 8.5V6.6a1.1 1.1 0 0 1 1.1-1.1h2.4a1.1 1.1 0 0 1 1.1 1.1v1.9h1.8V6.6a1.1 1.1 0 0 1 1.1-1.1h2.4a1.1 1.1 0 0 1 1.1 1.1v1.9H20v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8Z"/>`,
      line: `<rect x="4" y="8.5" width="16" height="10" rx="2.2"/><path d="M6.7 8.5V6.6a1 1 0 0 1 1-1h2.2a1 1 0 0 1 1 1v1.9M13.1 8.5V6.6a1 1 0 0 1 1-1h2.2a1 1 0 0 1 1 1v1.9"/>`,
    },
    signpost: {
      back: `<path d="M12 3.2v17.6M4.5 5.6h12.6l2.9 2.8-2.9 2.8H4.5ZM19.5 12.8H7.2l-2.6 2.8 2.6 2.8h12.3Z"/>`,
      line: `<path d="M12 3.2v2.4M12 11.2v1.6M12 18.4v2.4"/><path d="M5 5.6h12l2.8 2.8L17 11.2H5a.8.8 0 0 1-.8-.8V6.4a.8.8 0 0 1 .8-.8Z"/><path d="M19 12.8H7.4L4.8 15.6l2.6 2.8H19a.8.8 0 0 0 .8-.8v-4a.8.8 0 0 0-.8-.8Z"/>`,
    },
    wand: {
      back: `<path d="M4.5 19.5 12.6 11.4"/><path d="M15.2 4.2 16.6 7.6 20 9 16.6 10.4 15.2 13.8 13.8 10.4 10.4 9 13.8 7.6Z"/><circle cx="7.4" cy="6.4" r="1.4"/><circle cx="18.2" cy="17.2" r="1.4"/>`,
      line: `<path d="M4.6 19.4 12.4 11.6"/><path d="M15.2 4.4 16.5 7.7 19.8 9 16.5 10.3 15.2 13.6 13.9 10.3 10.6 9 13.9 7.7Z"/>`,
      fill: `<circle cx="7.4" cy="6.4" r="1.35"/><circle cx="18.2" cy="17.2" r="1.35"/>`,
    },
    apps: {
      back: `<rect x="4.5" y="4.5" width="6.2" height="6.2" rx="1.8"/><rect x="13.3" y="4.5" width="6.2" height="6.2" rx="1.8"/><rect x="4.5" y="13.3" width="6.2" height="6.2" rx="1.8"/><rect x="13.3" y="13.3" width="6.2" height="6.2" rx="1.8"/>`,
      line: `<rect x="4.5" y="4.5" width="6.2" height="6.2" rx="1.8"/><rect x="13.3" y="4.5" width="6.2" height="6.2" rx="1.8"/><rect x="4.5" y="13.3" width="6.2" height="6.2" rx="1.8"/><rect x="13.3" y="13.3" width="6.2" height="6.2" rx="1.8"/>`,
    },
    videocam: {
      back: `<rect x="3.5" y="6.5" width="12.5" height="11" rx="2.6"/><path d="M16 10.2 20.5 7.6a.9.9 0 0 1 1.3.8v7.2a.9.9 0 0 1-1.3.8L16 13.8Z"/>`,
      line: `<rect x="3.5" y="6.5" width="12.5" height="11" rx="2.6"/><path d="M16 10.2 20.5 7.6a.85.85 0 0 1 1.3.75v7.3a.85.85 0 0 1-1.3.75L16 13.8Z"/>`,
    },
    package: {
      back: `<rect x="4.2" y="4.5" width="15.6" height="15" rx="2.6"/>`,
      line: `<rect x="4.2" y="4.5" width="15.6" height="15" rx="2.6"/><path d="M9.6 4.5v5.3l2.4-1.3 2.4 1.3V4.5"/><path d="M7.6 15.6h3.6"/>`,
    },
    terminal: {
      back: `<rect x="3.5" y="5" width="17" height="14" rx="2.6"/>`,
      line: `<rect x="3.5" y="5" width="17" height="14" rx="2.6"/><path d="M7.5 9.5 10.6 12 7.5 14.5M12.6 14.5h3.8"/>`,
    },
    gamepad: {
      back: `<path d="M6.8 6.4h10.4a4.4 4.4 0 0 1 4.3 5.2l-.7 3.7a2.5 2.5 0 0 1-4.4 1.1l-1.5-1.9H9.1l-1.5 1.9a2.5 2.5 0 0 1-4.4-1.1l-.7-3.7A4.4 4.4 0 0 1 6.8 6.4Z"/>`,
      line: `<path d="M6.8 6.4h10.4a4.4 4.4 0 0 1 4.3 5.2l-.7 3.7a2.5 2.5 0 0 1-4.4 1.1l-1.5-1.9H9.1l-1.5 1.9a2.5 2.5 0 0 1-4.4-1.1l-.7-3.7A4.4 4.4 0 0 1 6.8 6.4Z"/><path d="M7.4 10.7h3.4M9.1 9v3.4"/>`,
      fill: `<circle cx="15.1" cy="9.9" r="1.15"/><circle cx="17.2" cy="11.8" r="1.15"/>`,
    },
    wetland: {
      back: `<path d="M12 18.8V7M12 12C7.5 12 5 9 5 5c4 0 7 2.5 7 7ZM12 14c4.5 0 7-3 7-7-4 0-7 2.5-7 7ZM5 18.8h14"/>`,
      line: `<path d="M12 18.5V9"/><path d="M12 12C7.8 12 5.2 9.2 5.2 5.2c4 0 6.8 2.6 6.8 6.8Z"/><path d="M12 14c4.2 0 6.8-2.8 6.8-6.8-4 0-6.8 2.6-6.8 6.8Z"/><path d="M5.5 18.8h13"/>`,
    },
    mountain: {
      back: `<path d="M3.5 17.6 9.8 5.6l4.2 6.8 2.5-3.4 4 8.6Z"/>`,
      line: `<path d="M3.5 17.6 9.8 5.6l4.2 6.8 2.5-3.4 4 8.6Z"/><path d="M7.6 10.3 9.8 11.7l2.1-1.3"/>`,
    },
    wave: {
      back: `<path d="M3.5 9.2c2.2 0 2.8-2 5-2s2.8 2 5 2 2.8-2 5-2v8c-2.2 0-2.8 2-5 2s-2.8-2-5-2-2.8 2-5 2Z"/>`,
      line: `<path d="M3.8 9.2c1.8 0 2.6-2 4.4-2s2.6 2 4.4 2 2.6-2 4.4-2 2.2 1.4 3.2 1.8"/><path d="M3.8 14.8c1.8 0 2.6-2 4.4-2s2.6 2 4.4 2 2.6-2 4.4-2 2.2 1.4 3.2 1.8"/>`,
    },
    sound: {
      back: `<rect x="4" y="5" width="16" height="14" rx="4"/>`,
      line: `<path d="M5.5 12v0M8.8 8.5v7M12 6v12M15.2 8.5v7M18.5 10.5v3"/>`,
    },
    sketch: {
      back: `<path d="M15.8 4.4 19.6 8.2 9.2 18.6 4.5 19.5l.9-4.7Z"/>`,
      line: `<path d="M15.8 4.4 19.6 8.2 9.2 18.6 4.5 19.5l.9-4.7Z"/><path d="M13.6 6.6 17.4 10.4"/>`,
    },
    camera: {
      back: `<path d="M4 8.6a2 2 0 0 1 2-2h2.2l1.4-2h4.8l1.4 2H18a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/>`,
      line: `<path d="M4 8.8a2 2 0 0 1 2-2h2.1l1.4-2h5l1.4 2H18a2 2 0 0 1 2 2v7.6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><circle cx="12" cy="12.6" r="3.1"/>`,
    },
    compass: {
      back: `<circle cx="12" cy="12" r="8.2"/>`,
      line: `<circle cx="12" cy="12" r="8.2"/><path d="M15.3 8.7 13.6 13.6 8.7 15.3 10.4 10.4Z"/>`,
    },
    optics: {
      back: `<path d="M6.5 4.6h3v3.8l1.5 1.4h2l1.5-1.4V4.6h3l2 9.2a3.3 3.3 0 1 1-6.6.5h-1.8a3.3 3.3 0 1 1-6.6-.5Z"/>`,
      line: `<circle cx="7.4" cy="14.4" r="3.3"/><circle cx="16.6" cy="14.4" r="3.3"/><path d="M5.4 11.4 6.8 5.6h2.7l.7 6.5M18.6 11.4 17.2 5.6h-2.7l-.7 6.5M10.4 11.4h3.2"/>`,
    },
    map: {
      back: `<path d="M12 20.6S5.5 15 5.5 10.4a6.5 6.5 0 1 1 13 0c0 4.6-6.5 10.2-6.5 10.2Z"/>`,
      line: `<path d="M12 20.5S5.8 15.1 5.8 10.4a6.2 6.2 0 1 1 12.4 0c0 4.7-6.2 10.1-6.2 10.1Z"/><circle cx="12" cy="10.4" r="2.2"/>`,
    },
  };

  function randomTilt(sign) {
    const deg = 3 + Math.random() * 5.5;
    return `${(deg * sign).toFixed(1)}deg`;
  }

  function buildInner(item, sign) {
    const def = ICONS[item.icon] || ICONS.science;
    const inner = document.createElement('span');
    inner.className = 'cycle-chip__inner';

    const iconWrap = document.createElement('span');
    iconWrap.className = 'cycle-chip__icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.style.setProperty('--rest', randomTilt(sign));

    const fillLayer = def.fill ? `<g class="stamp-fill">${def.fill}</g>` : '';
    iconWrap.innerHTML =
      `<svg viewBox="-6 -6 36 36" aria-hidden="true" style="--back:${item.back};--stamp-ink:${item.ink || '#111111'}">` +
      `<g class="stamp-back">${def.back}</g>` +
      `<g class="stamp-line">${def.line}</g>` +
      fillLayer +
      `</svg>`;

    const word = document.createElement('span');
    word.className = 'cycle-chip__word';
    word.textContent = item.label;

    inner.append(iconWrap, word);
    return inner;
  }

  function setEnterCoords(el, event) {
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--enter-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--enter-y', `${event.clientY - rect.top}px`);
  }

  function mountChip(button) {
    if (button.dataset.cycleChipMounted === '1') return null;
    button.dataset.cycleChipMounted = '1';

    let items = [];
    try {
      items = JSON.parse(button.dataset.items || '[]');
    } catch {
      items = [];
    }
    if (!items.length) return null;

    const baseSign = Number(button.dataset.sign || '1');
    button.style.setProperty('--sign', String(baseSign));

    const fillLayer = document.createElement('span');
    fillLayer.className = 'cycle-chip__fill';
    fillLayer.setAttribute('aria-hidden', 'true');
    button.textContent = '';
    button.append(fillLayer);

    button.addEventListener('pointerenter', (e) => setEnterCoords(button, e));
    button.addEventListener('pointerleave', (e) => setEnterCoords(button, e));

    let index = 0;
    let widthAnim = null;
    let flipSign = baseSign;

    function setStatic(i) {
      const item = items[i];
      for (const node of button.querySelectorAll('.cycle-chip__inner')) {
        node.remove();
      }
      button.append(buildInner(item, flipSign));
      button.setAttribute('aria-label', `${item.label} (click to switch)`);
    }

    function advance() {
      if (items.length < 2) return;
      const nextIndex = (index + 1) % items.length;
      const nextItem = items[nextIndex];
      index = nextIndex;
      flipSign = -flipSign;

      if (reducedMotion.matches || !button.animate) {
        setStatic(index);
        return;
      }

      const fromW = button.getBoundingClientRect().width;
      const cs = getComputedStyle(button);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);

      for (const stale of button.querySelectorAll('.cycle-chip__inner.is-leaving')) {
        stale.remove();
      }

      const prevInner = button.querySelector('.cycle-chip__inner');
      if (prevInner) {
        prevInner.classList.add('is-leaving');
        const outAnim = prevInner.animate(
          [
            { transform: 'translateY(0%)', opacity: 1, filter: 'blur(0px)' },
            { transform: 'translateY(-14%)', opacity: 0, filter: 'blur(4px)' },
          ],
          EFFECTS_DEFAULT
        );
        outAnim.finished.then(() => prevInner.remove()).catch(() => prevInner.remove());
      }

      const nextInner = buildInner(nextItem, flipSign);
      button.append(nextInner);
      button.setAttribute('aria-label', `${nextItem.label} (click to switch)`);

      const toW = nextInner.getBoundingClientRect().width + padX;

      if (widthAnim) {
        widthAnim.cancel();
        widthAnim = null;
      }

      if (Math.abs(toW - fromW) > 10 && !matchMedia('(hover: none)').matches) {
        widthAnim = button.animate(
          [{ width: `${fromW}px` }, { width: `${toW}px` }],
          SPATIAL_DEFAULT
        );
        const cur = widthAnim;
        cur.finished
          .then(() => {
            if (widthAnim === cur) {
              cur.cancel();
              widthAnim = null;
            }
          })
          .catch(() => {});
      }

      nextInner.animate(
        [
          { transform: 'translateY(14%)', opacity: 0, filter: 'blur(4px)' },
          { transform: 'translateY(0%)', opacity: 1, filter: 'blur(0px)' },
        ],
        SPATIAL_DEFAULT
      );

      const nextIcon = nextInner.querySelector('.cycle-chip__icon');
      if (nextIcon) {
        nextIcon.animate(
          [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
          SPATIAL_FAST
        );
      }
    }

    setStatic(0);
    return { button, advance };
  }

  let pausedByUser = false;
  let globalsBound = false;
  const schedulers = [];

  function mountGroup(container, chipList, initialDelay) {
    if (!chipList.length) return;
    let cursor = 0;
    let timerId = null;
    let visible = true;

    function stop() {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
    }

    function tick() {
      stop();
      if (!visible || pausedByUser || reducedMotion.matches || document.hidden) return;

      for (let step = 0; step < chipList.length; step += 1) {
        const candidate = chipList[cursor % chipList.length];
        cursor = (cursor + 1) % chipList.length;
        if (!candidate.button.matches(':hover')) {
          candidate.advance();
          break;
        }
      }
      schedule();
    }

    function schedule(delay = EVERY_MS) {
      stop();
      if (!visible || pausedByUser || reducedMotion.matches || document.hidden) return;
      timerId = setTimeout(tick, delay);
    }

    chipList.forEach((chip, i) => {
      chip.button.addEventListener('click', () => {
        chip.advance();
        cursor = (i + 1) % chipList.length;
        schedule(EVERY_MS);
      });
    });

    if ('IntersectionObserver' in window && container instanceof Element) {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) schedule(EVERY_MS);
          else stop();
        },
        { threshold: 0.15 }
      );
      io.observe(container);
    }

    schedule(initialDelay);
    schedulers.push({ schedule, stop });
  }

  function bindGlobals() {
    if (globalsBound) return;
    globalsBound = true;
    document.addEventListener('visibilitychange', () => {
      for (const s of schedulers) {
        if (document.hidden) s.stop();
        else s.schedule(EVERY_MS);
      }
    });
  }

  function setPaused(paused) {
    pausedByUser = Boolean(paused);
    for (const s of schedulers) {
      if (pausedByUser) s.stop();
      else s.schedule(EVERY_MS);
    }
  }

  function isPaused() {
    return pausedByUser;
  }

  function init(root = document) {
    bindGlobals();
    if (!root.querySelectorAll) return;

    const groups = [...root.querySelectorAll('[data-cycle-group]')];
    groups.forEach((group, idx) => {
      if (group.dataset.cycleGroupMounted === '1') return;
      group.dataset.cycleGroupMounted = '1';
      const chips = [...group.querySelectorAll('.cycle-chip')].map(mountChip).filter(Boolean);
      const initialDelay = group.dataset.cycleGroup === 'zh' || idx % 2 === 1 ? EVERY_MS + 900 : EVERY_MS;
      mountGroup(group, chips, initialDelay);
    });

    // Also mount standalone .cycle-chip elements not inside a [data-cycle-group]
    const standalone = [...root.querySelectorAll('.cycle-chip')]
      .filter((el) => el.dataset.cycleChipMounted !== '1')
      .map(mountChip)
      .filter(Boolean);
    if (standalone.length) {
      mountGroup(standalone[0].button.parentElement || document.body, standalone, EVERY_MS);
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['cycle-chip/stamp-cycle'] = {
    init,
    setPaused,
    isPaused,
    asset,
    baseUrl: BASE_URL.href,
  };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../primitives/transform-text/magnetic/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/primitives/transform-text/magnetic/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const RADIUS = 120;
  const STRENGTH = 0.35;
  const SPRING_BACK = 0.85;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const glyphCache = new Map();

  function loadGlyph(url) {
    if (!glyphCache.has(url)) {
      glyphCache.set(
        url,
        fetch(url).then((res) => {
          if (!res.ok) throw new Error(`Failed to load glyph: ${url}`);
          return res.json();
        })
      );
    }
    return glyphCache.get(url);
  }

  function commandsToPath(commands) {
    return commands.map((cmd) => {
      switch (cmd.type) {
        case 'M': return `M${cmd.x} ${cmd.y}`;
        case 'L': return `L${cmd.x} ${cmd.y}`;
        case 'C': return `C${cmd.x1} ${cmd.y1} ${cmd.x2} ${cmd.y2} ${cmd.x} ${cmd.y}`;
        case 'Q': return `Q${cmd.x1} ${cmd.y1} ${cmd.x} ${cmd.y}`;
        case 'Z': return 'Z';
        default: return '';
      }
    }).join(' ');
  }

  async function mountWarpHost(host) {
    if (host.dataset.magneticMounted === '1') return;
    host.dataset.magneticMounted = '1';

    const glyphUrl = host.dataset.glyphSrc
      ? new URL(host.dataset.glyphSrc, window.location.href).href
      : asset('assets/transformation-glyph.json');

    if (host.querySelector('.warp-svg')) {
      let booted = false;
      const activate = () => {
        if (booted) return;
        booted = true;
        delete host.dataset.magneticMounted;
        host.removeEventListener('pointerenter', activate);
        host.removeEventListener('focus', activate);
        mountWarpHostNow(host, glyphUrl);
      };
      host.addEventListener('pointerenter', activate, { once: true, passive: true });
      host.addEventListener('focus', activate, { once: true, passive: true });
      const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1800));
      idle(activate, { timeout: 2500 });
      return;
    }
    return mountWarpHostNow(host, glyphUrl);
  }

  async function mountWarpHostNow(host, glyphUrl) {
    host.dataset.magneticMounted = '1';

    let glyph;
    try {
      glyph = await loadGlyph(glyphUrl);
    } catch (err) {
      console.error('[transform-text/magnetic]', err);
      return;
    }

    const baseCommands = glyph.commands;
    const basePath = commandsToPath(baseCommands);
    const vbWidth = Math.ceil(glyph.totalWidth) + 40;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'warp-svg');
    svg.setAttribute('viewBox', `-20 35 ${vbWidth} 226`);
    svg.setAttribute('aria-hidden', 'true');

    const pathEl = document.createElementNS(SVG_NS, 'path');
    pathEl.setAttribute('d', basePath);
    svg.append(pathEl);

    host.textContent = '';
    host.append(svg);

    let rafId = 0;
    let active = false;
    let hoverTimer = null;
    let current = null;
    const pointer = { x: 0, y: 0 };

    function updatePointer(clientX, clientY) {
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = -20 + ((clientX - rect.left) / rect.width) * vbWidth;
      pointer.y = 35 + ((clientY - rect.top) / rect.height) * 226;
    }

    function tick() {
      const src = current || baseCommands;
      if (active) {
        const next = src.map((cmd) => {
          const copy = { ...cmd };
          const warp = (px, py) => {
            const dx = pointer.x - px;
            const dy = pointer.y - py;
            const dist = Math.hypot(dx, dy);
            if (dist > RADIUS || dist < 0.1) return [px, py];
            const t = 1 - dist / RADIUS;
            const k = t * t * STRENGTH;
            return [px + dx * k, py + dy * k];
          };
          if (copy.x !== undefined && copy.y !== undefined) [copy.x, copy.y] = warp(copy.x, copy.y);
          if (copy.x1 !== undefined && copy.y1 !== undefined) [copy.x1, copy.y1] = warp(copy.x1, copy.y1);
          if (copy.x2 !== undefined && copy.y2 !== undefined) [copy.x2, copy.y2] = warp(copy.x2, copy.y2);
          return copy;
        });
        current = next;
        pathEl.setAttribute('d', commandsToPath(next));
      } else if (current) {
        let settled = true;
        const next = current.map((cmd, idx) => {
          const orig = baseCommands[idx];
          const copy = { ...cmd };
          const ease = (val, target) => {
            const v = val * SPRING_BACK + target * (1 - SPRING_BACK);
            if (Math.abs(v - target) > 0.05) {
              settled = false;
              return v;
            }
            return target;
          };
          if (copy.x !== undefined && orig.x !== undefined) copy.x = ease(copy.x, orig.x);
          if (copy.y !== undefined && orig.y !== undefined) copy.y = ease(copy.y, orig.y);
          if (copy.x1 !== undefined && orig.x1 !== undefined) copy.x1 = ease(copy.x1, orig.x1);
          if (copy.y1 !== undefined && orig.y1 !== undefined) copy.y1 = ease(copy.y1, orig.y1);
          if (copy.x2 !== undefined && orig.x2 !== undefined) copy.x2 = ease(copy.x2, orig.x2);
          if (copy.y2 !== undefined && orig.y2 !== undefined) copy.y2 = ease(copy.y2, orig.y2);
          return copy;
        });
        if (settled) {
          current = null;
          pathEl.setAttribute('d', basePath);
        } else {
          current = next;
          pathEl.setAttribute('d', commandsToPath(next));
        }
      }

      if (!active && !current) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId && !reducedMotion.matches) rafId = requestAnimationFrame(tick);
    }

    svg.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
    svg.addEventListener('mouseenter', (e) => {
      updatePointer(e.clientX, e.clientY);
      hoverTimer = setTimeout(() => {
        active = true;
        startLoop();
      }, 200);
    });
    svg.addEventListener('mouseleave', () => {
      if (hoverTimer) clearTimeout(hoverTimer);
      active = false;
    });
    svg.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      if (!t) return;
      updatePointer(t.clientX, t.clientY);
      active = true;
      startLoop();
    }, { passive: true });
    svg.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (t) updatePointer(t.clientX, t.clientY);
    }, { passive: true });
    svg.addEventListener('touchend', () => { active = false; });
    svg.addEventListener('touchcancel', () => { active = false; });
  }

  function init(root = document) {
    if (!root || !root.querySelectorAll) return;
    for (const host of root.querySelectorAll('.warp-host')) {
      mountWarpHost(host);
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['transform-text/magnetic'] = {
    init,
    asset,
    baseUrl: BASE_URL.href,
  };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../primitives/art-clock/dali-melt/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/primitives/art-clock/dali-melt/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* ============================================================
     Dalí Soft-Watch Geometry & Folded-Plane Projection
     ViewBox: 0 0 240 290
     Crease line: A(-14, 178) -> B(254, 24)
     ============================================================ */
  const BODY_PATH =
    'M 24 156 ' +
    'C 13 148, 8 139, 8 128 ' +
    'C 9 104, 19 80, 36 63 ' +
    'C 56 44, 88 35, 124 36 ' +
    'C 155 37, 182 44, 200 54 ' +
    'C 214 64, 221 86, 219 114 ' +
    'C 217 134, 211 149, 213 166 ' +
    'C 216 184, 207 204, 193 218 ' +
    'C 182 229, 179 246, 169 262 ' +
    'C 159 278, 141 283, 126 273 ' +
    'C 114 265, 108 255, 96 259 ' +
    'C 82 263, 73 247, 68 234 ' +
    'C 63 221, 47 226, 36 216 ' +
    'C 25 206, 30 189, 29 175 ' +
    'C 28 166, 26 160, 24 156 Z';

  const UPPER_HALF_POLY = '-30,-30 270,-30 270,14.85 -30,187.24';
  const LOWER_HALF_POLY = '-30,187.24 270,14.85 270,320 -30,320';

  const NUMERALS_PATH = [
    'M 40 88 L 49 105 M 52 81 L 61 98',
    'M 69 72 L 77 92 M 78 72 C 81 64, 89 64, 90 72 C 91 79, 85 85, 84 89 C 89 88, 95 86, 99 84',
    'M 134 61 L 147 76',
    'M 51 124 L 62 146 M 64 123 C 73 118, 82 126, 80 137 C 78 147, 68 151, 61 144 C 55 137, 57 127, 64 123',
    'M 169 79 C 177 72, 189 73, 187 84 C 185 94, 175 102, 172 107 L 189 106',
    'M 181 128 C 188 122, 197 125, 194 134 C 192 139, 186 141, 183 142 C 191 142, 196 148, 192 156 C 188 162, 179 161, 175 157',
    'M 184 171 L 174 190 L 191 187 M 185 178 L 183 197',
    'M 176 205 L 164 209 L 160 220 C 166 218, 175 221, 173 230 C 171 238, 162 241, 155 237',
    'M 151 235 C 145 245, 139 258, 143 266 C 147 272, 157 270, 158 262 C 159 255, 150 253, 143 258',
    'M 111 226 L 128 225 L 118 249',
    'M 94 206 C 88 197, 89 186, 97 187 C 104 188, 102 199, 95 206 C 88 214, 86 226, 95 229 C 103 231, 105 219, 97 209',
    'M 64 176 C 63 166, 54 166, 51 174 C 49 182, 57 186, 63 179 L 61 198 C 60 205, 55 207, 50 205',
  ].join(' ');

  const AX = -14;
  const AY = 178;
  const BX = 254;
  const BY = 24;
  const AB_LEN = Math.hypot(BX - AX, BY - AY);
  const TX = (BX - AX) / AB_LEN;
  const TY = (BY - AY) / AB_LEN;
  const NX = TY;
  const NY = -TX;
  const FOLD_X = 0.78 * NX - 0.65 * TX;
  const FOLD_Y = 0.78 * NY - 0.65 * TY;
  const CX = 139;
  const CY = 137;

  function foldPoint(qx, qy) {
    const d = (qx - AX) * NX + (qy - AY) * NY;
    if (d <= 0) return [qx, qy];
    const hx = qx - d * NX;
    const hy = qy - d * NY;
    return [hx + d * FOLD_X, hy + d * FOLD_Y];
  }

  function mapDialPoint(clockAngle, dist, perp = 0) {
    const a = clockAngle - Math.PI / 2 - 0.14;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const downFactor = sinA > 0 ? 1 + 0.34 * sinA : 1 + 0.14 * (-sinA);
    const scaleX = 0.92;
    const scaleY = downFactor;

    const dx = cosA * scaleX;
    const dy = sinA * scaleY;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    const leftSag = cosA < 0 ? (-cosA) * Math.max(0, 0.45 + sinA * 0.55) * 14 * (dist / 84) : 0;
    const qx = CX + dx * dist + px * perp;
    const qy = CY + dy * dist + py * perp + leftSag;
    return foldPoint(qx, qy);
  }

  function ptsToPath(pts, close = false) {
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i += 1) {
      d += ` L ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
    }
    return close ? `${d} Z` : d;
  }

  function buildMinutePath(minuteAngle) {
    const length = 82;
    const steps = 28;
    const pts = [];
    for (let i = 0; i <= steps; i += 1) {
      pts.push(mapDialPoint(minuteAngle, (i / steps) * length, 0));
    }
    return ptsToPath(pts, false);
  }

  function buildHourPath(hourAngle) {
    const totalLen = 68;
    const stemEnd = 22;
    const stemSteps = 10;
    const loopSteps = 22;

    const stemPts = [];
    for (let i = 0; i <= stemSteps; i += 1) {
      stemPts.push(mapDialPoint(hourAngle, (i / stemSteps) * stemEnd, 0));
    }

    const rightEdge = [];
    const leftEdge = [];
    for (let i = 0; i <= loopSteps; i += 1) {
      const u = i / loopSteps;
      const dist = stemEnd + u * (totalLen - stemEnd);
      const halfWidth = Math.sin(Math.PI * Math.pow(u, 0.74)) * 10.6;
      rightEdge.push(mapDialPoint(hourAngle, dist, halfWidth));
      leftEdge.push(mapDialPoint(hourAngle, dist, -halfWidth));
    }

    const loopPts = [...rightEdge, ...leftEdge.reverse()];
    return `${ptsToPath(stemPts, false)} ${ptsToPath(loopPts, true)}`;
  }

  let uidCounter = 0;
  let globalMode = 'live';
  let sweepStartMs = performance.now();
  let rafId = null;
  let tickTimer = null;
  let globalsBound = false;
  const instances = [];

  function pad2(n) {
    return String(Math.floor(n)).padStart(2, '0');
  }

  function getClockHMS(inst, now) {
    if (inst.scrubMinutes !== null) {
      const mins = ((inst.scrubMinutes % 720) + 720) % 720;
      const h = Math.floor(mins / 60);
      const m = Math.floor(mins % 60);
      const s = (mins - Math.floor(mins)) * 60;
      return { h24: h === 0 ? 12 : h, h12: h, m, s };
    }

    if (globalMode === 'dali') {
      return { h24: 6, h12: 6, m: 58, s: 0 };
    }

    if (globalMode === 'sweep') {
      const elapsedSec = (performance.now() - sweepStartMs) / 1000;
      const offsetMin = inst.sweepOffset || 0;
      const totalMin = (418 + offsetMin + elapsedSec * 32.7) % 720;
      const h = Math.floor(totalMin / 60);
      const m = Math.floor(totalMin % 60);
      const s = (totalMin - Math.floor(totalMin)) * 60;
      return { h24: h === 0 ? 12 : h, h12: h, m, s };
    }

    if (inst.formatter) {
      const parts = Object.fromEntries(
        inst.formatter.formatToParts(now).map((p) => [p.type, p.value])
      );
      const h24 = Number(parts.hour) % 24;
      const m = Number(parts.minute);
      const s = Number(parts.second);
      return { h24, h12: h24 % 12, m, s };
    }

    const h24 = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds() + now.getMilliseconds() / 1000;
    return { h24, h12: h24 % 12, m, s };
  }

  function renderClock(inst, now) {
    const { h24, h12, m, s } = getClockHMS(inst, now);
    const minuteFrac = (m + s / 60) / 60;
    const hourFrac = (h12 + minuteFrac) / 12;

    const minPath = buildMinutePath(minuteFrac * Math.PI * 2);
    const hourPath = buildHourPath(hourFrac * Math.PI * 2);

    if (inst._lastMin !== minPath) {
      inst._lastMin = minPath;
      inst.minLower.setAttribute('d', minPath);
      inst.minUpper.setAttribute('d', minPath);
    }
    if (inst._lastHour !== hourPath) {
      inst._lastHour = hourPath;
      inst.hourLower.setAttribute('d', hourPath);
      inst.hourUpper.setAttribute('d', hourPath);
    }

    const timeStr = `${pad2(h24)}:${pad2(m)}`;
    inst.readoutTime.textContent = timeStr;
    if (inst.scrubMinutes !== null) {
      inst.readoutTag.textContent = inst.isZh ? '已拨动 · 点击还原' : 'Scrubbed · click to reset';
    } else if (globalMode === 'dali') {
      inst.readoutTag.textContent = 'Dalí 1931';
    } else if (globalMode === 'sweep') {
      inst.readoutTag.textContent = inst.isZh ? '流逝' : 'Timelapse';
    } else {
      inst.readoutTag.textContent = inst.label;
    }

    inst.button.setAttribute(
      'aria-label',
      `Dalí melting clock, ${timeStr} (${inst.label}). Drag to wind time.`
    );
  }

  function renderAll() {
    const now = new Date();
    for (const inst of instances) {
      if (inst.button.isConnected) renderClock(inst, now);
    }
  }

  function startLoop() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (tickTimer !== null) clearInterval(tickTimer);
    rafId = null;
    tickTimer = null;

    if (!instances.length) return;

    if (globalMode === 'sweep' && !reducedMotion.matches) {
      const frame = () => {
        renderAll();
        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    } else if (globalMode === 'live') {
      renderAll();
      tickTimer = setInterval(renderAll, 15000);
    } else {
      renderAll();
    }
  }

  function mountDaliClock(button) {
    if (button.dataset.daliClockMounted === '1') return;
    button.dataset.daliClockMounted = '1';

    uidCounter += 1;
    const idx = instances.length;
    const uid = `dali-${uidCounter}`;
    const tz = button.dataset.timezone || '';
    const label = button.dataset.label || (tz ? tz.split('/').pop() : 'Local');

    const formatter = tz
      ? new Intl.DateTimeFormat('en-GB', {
          timeZone: tz,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hourCycle: 'h23',
        })
      : null;

    button.innerHTML = `
      <span class="dali-clock__readout" aria-hidden="true">
        <span class="dali-clock__readout-time">06:58</span>
        <span class="dali-clock__readout-tag">${label}</span>
      </span>
      <svg class="dali-clock__svg" viewBox="0 0 240 290" aria-hidden="true">
        <defs>
          <clipPath id="${uid}-body"><path d="${BODY_PATH}"/></clipPath>
          <clipPath id="${uid}-upper"><polygon points="${UPPER_HALF_POLY}"/></clipPath>
          <clipPath id="${uid}-lower"><polygon points="${LOWER_HALF_POLY}"/></clipPath>
        </defs>
        <g class="dali-clock__body-group">
          <path class="dali-rim-glow" d="${BODY_PATH}"/>
          <path class="dali-base-fill" d="${BODY_PATH}"/>
          <g clip-path="url(#${uid}-body)">
            <polygon class="dali-top-fold" points="${UPPER_HALF_POLY}"/>
          </g>
          <path class="dali-numerals" d="${NUMERALS_PATH}"/>
          <g clip-path="url(#${uid}-lower)">
            <path class="dali-hand-lower dali-hour-lower" stroke-width="3.8" d=""/>
            <path class="dali-hand-lower dali-min-lower" stroke-width="4.4" d=""/>
          </g>
          <g clip-path="url(#${uid}-upper)">
            <path class="dali-hand-upper dali-hour-upper" stroke-width="3.8" d=""/>
            <path class="dali-hand-upper dali-min-upper" stroke-width="4.4" d=""/>
          </g>
          <circle class="dali-pivot" cx="${CX}" cy="${CY}" r="10.2"/>
          <path class="dali-outline" d="${BODY_PATH}"/>
        </g>
      </svg>
    `;

    const isZh = Boolean(button.closest('[lang^="zh"]'));
    const inst = {
      button,
      label,
      isZh,
      formatter,
      sweepOffset: idx * 145,
      scrubMinutes: null,
      hourLower: button.querySelector('.dali-hour-lower'),
      hourUpper: button.querySelector('.dali-hour-upper'),
      minLower: button.querySelector('.dali-min-lower'),
      minUpper: button.querySelector('.dali-min-upper'),
      readoutTime: button.querySelector('.dali-clock__readout-time'),
      readoutTag: button.querySelector('.dali-clock__readout-tag'),
    };

    function unpinOthers() {
      for (const other of instances) {
        if (other !== inst) other.button.classList.remove('is-pinned');
      }
    }

    let pointerDown = false;
    let dragged = false;
    let startX = 0;
    let startY = 0;
    let baseMinutes = 0;

    function triggerPulse() {
      if (reducedMotion.matches) return;
      button.classList.remove('is-pulsing');
      void button.offsetWidth;
      button.classList.add('is-pulsing');
    }

    button.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerDown = true;
      dragged = false;
      startX = e.clientX;
      startY = e.clientY;
      const current = getClockHMS(inst, new Date());
      baseMinutes = current.h12 * 60 + current.m + current.s / 60;
      button.setPointerCapture(e.pointerId);
    });

    button.addEventListener('pointermove', (e) => {
      if (!pointerDown) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragged && Math.hypot(dx, dy) > 5) {
        dragged = true;
        button.classList.add('is-dragging');
      }
      if (dragged) {
        inst.scrubMinutes = baseMinutes + dx * 1.85;
        renderClock(inst, new Date());
      }
    });

    function endPointer(e) {
      if (!pointerDown) return;
      pointerDown = false;
      if (button.hasPointerCapture(e.pointerId)) {
        button.releasePointerCapture(e.pointerId);
      }
      if (dragged) {
        unpinOthers();
        button.classList.remove('is-dragging');
        button.classList.add('is-pinned');
        triggerPulse();
      } else {
        if (inst.scrubMinutes !== null) {
          inst.scrubMinutes = null;
          button.classList.remove('is-pinned');
        } else {
          const willPin = !button.classList.contains('is-pinned');
          unpinOthers();
          button.classList.toggle('is-pinned', willPin);
        }
        triggerPulse();
        renderClock(inst, new Date());
      }
    }

    button.addEventListener('pointerup', endPointer);
    button.addEventListener('pointercancel', endPointer);

    button.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const cur = getClockHMS(inst, new Date());
        const curMin = cur.h12 * 60 + cur.m;
        inst.scrubMinutes = curMin + (e.key === 'ArrowRight' ? 15 : -15);
        button.classList.add('is-pinned');
        renderClock(inst, new Date());
      } else if (e.key === 'Escape') {
        inst.scrubMinutes = null;
        button.classList.remove('is-pinned');
        renderClock(inst, new Date());
      }
    });

    instances.push(inst);
  }

  function bindGlobals() {
    if (globalsBound) return;
    globalsBound = true;

    document.addEventListener('pointerdown', (e) => {
      if (!e.target.closest?.('.dali-clock')) {
        for (const inst of instances) {
          inst.button.classList.remove('is-pinned');
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) renderAll();
    });
  }

  function setMode(mode) {
    if (mode !== 'live' && mode !== 'dali' && mode !== 'sweep') return;
    globalMode = mode;
    if (globalMode === 'sweep') sweepStartMs = performance.now();
    for (const inst of instances) {
      inst.scrubMinutes = null;
      inst.button.classList.remove('is-pinned');
    }
    startLoop();
  }

  function getMode() {
    return globalMode;
  }

  function init(root = document) {
    bindGlobals();
    const list = root.querySelectorAll ? root.querySelectorAll('.dali-clock') : [];
    list.forEach(mountDaliClock);
    startLoop();
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['art-clock/dali-melt'] = {
    init,
    setMode,
    getMode,
    asset,
    baseUrl: BASE_URL.href,
  };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../widgets/life-list/flock/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/life-list/flock/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  // Atlas row, horizontal position, position within upper or lower space, size, rotation.
  // Interleave upper and lower birds so the reveal builds across the viewport.
  const PLACEMENTS = [
    [0, 0.46, 0.77, 'above', 1.08, -8],
    [14, 0.80, 0.21, 'below', 1.22, -12],
    [1, 0.22, 0.29, 'below', 1.15, 12],
    [15, 0.29, 0.24, 'above', 0.81, -12],
    [5, 0.76, 0.24, 'above', 0.99, 9],
    [4, 0.51, 0.68, 'below', 1.34, 13],
    [10, 0.88, 0.69, 'above', 1.14, 7],
    [12, 0.07, 0.60, 'below', 1.10, -15],
    [3, 0.57, 0.17, 'above', 0.78, -5],
    [6, 0.65, 0.84, 'below', 1.15, 14],
    [9, 0.13, 0.51, 'above', 1.02, -12],
    [16, 0.37, 0.43, 'below', 1.10, 9],
    [7, 0.64, 0.63, 'above', 1.30, 10],
    [18, 0.25, 0.85, 'below', 0.94, -12],
    [11, 0.37, 0.88, 'above', 1.02, -7],
    [2, 0.69, 0.49, 'below', 0.96, 9],
    [19, 0.12, 0.26, 'above', 1.17, 7],
    [8, 0.92, 0.64, 'below', 1.11, -11],
    [17, 0.94, 0.24, 'above', 1.04, 16],
    [13, 0.46, 0.18, 'below', 0.96, 6],
  ];

  let field = null;
  let birds = [];
  let activeTrigger = null;
  let hoveringTrigger = null;
  let pinnedTrigger = null;
  let globalsBound = false;

  function ensureField() {
    if (field && document.body.contains(field)) return field;
    field = document.querySelector('.bird-field');
    if (!field) {
      field = document.createElement('div');
      field.className = 'bird-field';
      field.setAttribute('aria-hidden', 'true');
      document.body.appendChild(field);
    }
    if (!field.querySelector('.bird')) {
      birds = PLACEMENTS.map(([row, x, y, band, scale, tilt], index) => {
        const sprite = document.createElement('div');
        sprite.className = 'bird';
        sprite.style.setProperty('--atlas-row', `${(row / (PLACEMENTS.length - 1)) * 100}%`);
        sprite.style.setProperty('--delay', `${index * 91}ms`);
        sprite.style.setProperty('--tilt', `${tilt}deg`);
        field.append(sprite);
        return { sprite, x, y, band, scale };
      });
    } else if (!birds.length) {
      const existing = [...field.querySelectorAll('.bird')];
      birds = PLACEMENTS.map(([, x, y, band, scale], index) => ({
        sprite: existing[index],
        x,
        y,
        band,
        scale,
      })).filter((b) => b.sprite);
    }
    return field;
  }

  function placeBirds(trigger) {
    const f = ensureField();
    const { width, height } = f.getBoundingClientRect();
    const anchor = trigger?.closest('.paragraph') || trigger?.closest('p') || trigger;
    const text = anchor ? anchor.getBoundingClientRect() : { top: height * 0.45, bottom: height * 0.55 };
    const aboveStart = 35;
    const aboveEnd = Math.max(aboveStart, Math.min(height, text.top - 24));
    const belowStart = Math.min(height - 24, Math.max(0, text.bottom + 22));
    const belowEnd = height - 24;
    const size = Math.min(120, Math.max(53, width * 0.12), height * 0.17);

    for (const bird of birds) {
      const above = bird.band === 'above';
      const start = above ? aboveStart : belowStart;
      const end = above ? aboveEnd : belowEnd;
      bird.sprite.style.left = `${bird.x * 100}%`;
      bird.sprite.style.top = `${start + bird.y * (end - start)}px`;
      bird.sprite.style.setProperty('--size', `${size * bird.scale}px`);
    }
  }

  function updateField() {
    const f = ensureField();
    activeTrigger = pinnedTrigger || hoveringTrigger;
    const visible = Boolean(activeTrigger);
    if (visible) placeBirds(activeTrigger);
    f.toggleAttribute('data-open', visible);
  }

  function setPinned(trigger) {
    if (pinnedTrigger && pinnedTrigger !== trigger) {
      pinnedTrigger.setAttribute('aria-pressed', 'false');
    }
    pinnedTrigger = trigger;
    if (pinnedTrigger) pinnedTrigger.setAttribute('aria-pressed', 'true');
    updateField();
  }

  function bindGlobals() {
    if (globalsBound) return;
    globalsBound = true;
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      hoveringTrigger = null;
      if (pinnedTrigger) {
        pinnedTrigger.setAttribute('aria-pressed', 'false');
        pinnedTrigger = null;
      }
      updateField();
    });
    window.addEventListener('resize', () => { if (pinnedTrigger || hoveringTrigger) updateField(); });
    window.addEventListener('scroll', () => { if (pinnedTrigger || hoveringTrigger) updateField(); }, { passive: true });
  }

  function mount(trigger) {
    if (trigger.dataset.flockMounted === '1') return;
    trigger.dataset.flockMounted = '1';

    if (!trigger.hasAttribute('aria-pressed')) {
      trigger.setAttribute('aria-pressed', 'false');
    }

    ensureField();
    bindGlobals();

    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hoveringTrigger = trigger;
      updateField();
    });

    trigger.addEventListener('pointerleave', () => {
      if (hoveringTrigger === trigger) hoveringTrigger = null;
      updateField();
    });

    trigger.addEventListener('click', (event) => {
      if (event.pointerType === 'mouse' && hoveringTrigger === trigger) return;
      if (pinnedTrigger === trigger) {
        trigger.setAttribute('aria-pressed', 'false');
        pinnedTrigger = null;
        updateField();
      } else {
        setPinned(trigger);
      }
    });
  }

  function init(root = document) {
    const selector = '.count, .flock-trigger';
    const list = root.matches?.(selector) ? [root] : [...root.querySelectorAll(selector)];
    for (const el of list) mount(el);
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['life-list/flock'] = {
    init,
    baseUrl: BASE_URL.href,
    asset,
  };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* page:10-kinetic-specimen */
const root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reuse SSR per-letter spans if already rendered in HTML (zero reflow!)
    const wordEl = document.getElementById('kinetic-word');
    let chars = [...wordEl.querySelectorAll('.k-char')];
    if (!chars.length) {
      chars = [...wordEl.textContent].map((ch) => {
        const s = document.createElement('span');
        s.className = 'k-char';
        s.textContent = ch;
        return s;
      });
      wordEl.replaceChildren(...chars);
    }

    // Cache character centers on load/resize/scroll (ZERO getBoundingClientRect() reflows inside RAF!)
    let charCenters = [];
    function measureChars() {
      const sy = window.scrollY;
      charCenters = chars.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width * 0.5, y: r.top + sy + r.height * 0.5 };
      });
    }
    requestAnimationFrame(measureChars);
    if (document.fonts?.ready) document.fonts.ready.then(measureChars);
    let _mcW = window.innerWidth;
    window.addEventListener('resize', () => { if (window.innerWidth === _mcW) return; _mcW = window.innerWidth; measureChars(); });

    let px = -999, py = -999, kRaf = 0;
    const lastFvs = new Array(chars.length).fill('');
    function resetKineticChars() {
      wordEl.classList.remove('is-pointer-active');
      for (let i = 0; i < chars.length; i++) {
        if (lastFvs[i]) { lastFvs[i] = ''; chars[i].style.fontVariationSettings = ''; }
        chars[i].classList.remove('is-hot');
      }
    }
    function updateKineticChars() {
      kRaf = 0;
      if (document.hidden || px <= -100) { resetKineticChars(); return; }
      const sy = window.scrollY;
      let anyNear = false;
      for (let i = 0; i < chars.length; i++) {
        const c = charCenters[i];
        const dist = c ? Math.hypot(px - c.x, (py + sy) - c.y) : 9999;
        if (dist < 260) { anyNear = true; break; }
      }
      if (!anyNear) { resetKineticChars(); return; }
      wordEl.classList.add('is-pointer-active');
      for (let i = 0; i < chars.length; i++) {
        const el = chars[i];
        const c = charCenters[i];
        const dist = c ? Math.hypot(px - c.x, (py + sy) - c.y) : 9999;
        const prox = Math.max(0, 1 - dist / 240);
        const wght = Math.round(450 + prox * 260);
        const wdth = Math.round(100 + prox * 16);
        const slnt = (-4 - prox * 6).toFixed(1);
        const fvs = `"wght" ${wght}, "wdth" ${wdth}, "GRAD" ${Math.round(prox * 60)}, "slnt" ${slnt}, "opsz" 48`;
        if (lastFvs[i] !== fvs) {
          lastFvs[i] = fvs;
          el.style.fontVariationSettings = fvs;
        }
        el.classList.toggle('is-hot', prox > 0.45);
      }
    }
    window.addEventListener('pointermove', (e) => {
      if (reduced || e.pointerType !== 'mouse') return;
      px = e.clientX;
      py = e.clientY;
      if (!kRaf) kRaf = requestAnimationFrame(updateKineticChars);
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      px = -999; py = -999;
      if (kRaf) { cancelAnimationFrame(kRaf); kRaf = 0; }
      resetKineticChars();
    });

    // Palette Switcher
    const palList = [
      { id: 'acid',    label: '酸绿',   theme: 'dark',  dot: 'rgba(197, 255, 82, 0.28)', dot2: 'rgba(138, 125, 255, 0.28)' },
      { id: 'bauhaus', label: '包豪斯', theme: 'light', dot: 'rgba(230, 57, 38, 0.22)',  dot2: 'rgba(28, 88, 217, 0.20)' },
      { id: 'cream',   label: '奶油纸', theme: 'light', dot: 'rgba(29, 100, 72, 0.16)',  dot2: 'rgba(201, 100, 44, 0.18)' },
      { id: 'ink',     label: '浓墨',   theme: 'dark',  dot: 'rgba(255, 255, 255, 0.2)', dot2: 'rgba(255, 107, 74, 0.22)' }
    ];
    const palConfig = Object.fromEntries(palList.map((p) => [p.id, p]));
    let palIdx = 0;
    let activePal = 'acid';
    const themeBtn = document.getElementById('theme-cycle');

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        palIdx = (palIdx + 1) % palList.length;
        const cfg = palList[palIdx];
        activePal = cfg.id;
        root.dataset.foundry = activePal;
        root.dataset.theme = cfg.theme;
        themeBtn.textContent = '主题 · ' + cfg.label;
      });
    }

    // Interactive Batched Halftone Dot Matrix Canvas (2 ctx.fill() calls/frame instead of 2,500!)
    const canvas = document.getElementById('halftone-canvas');
    const ctx = canvas.getContext('2d');
    let cw = 0, ch = 0, hRaf = 0;

    let _lw = 0, _lh = 0, _lastHt = 0;
    function resize() {
      const nw = window.innerWidth;
      const nh = Math.max(window.innerHeight, canvas.clientHeight || 0);
      if (_lw && nw === _lw && Math.abs(nh - _lh) < 220) return;
      _lw = nw; _lh = nh;
      cw = nw;
      ch = nh;
      canvas.width = cw;
      canvas.height = ch;
    }
    requestAnimationFrame(resize);
    window.addEventListener('resize', resize);

    function drawHalftone(ts) {
      if (document.hidden) { hRaf = 0; return; }
      if (ts - _lastHt < 32 && !reduced) { hRaf = requestAnimationFrame(drawHalftone); return; }
      _lastHt = ts;
      const t = (ts || 0) * 0.0008;
      ctx.clearRect(0, 0, cw, ch);
      const cfg = palConfig[activePal];
      const spacing = cw < 640 ? 30 : 26;
      const invR1 = 1 / (Math.min(cw, ch) * 0.62);
      const invR2 = 1 / (Math.min(cw, ch) * 0.58);

      const b1x = cw * (0.25 + Math.sin(t * 0.7) * 0.12);
      const b1y = ch * (0.28 + Math.cos(t * 0.6) * 0.1);
      const b2x = cw * (0.78 + Math.cos(t * 0.5) * 0.12);
      const b2y = ch * (0.72 + Math.sin(t * 0.8) * 0.1);

      const p1 = new Path2D();
      const p2 = new Path2D();
      const hasPtr = px > -100;

      for (let y = spacing * 0.5; y < ch; y += spacing) {
        for (let x = spacing * 0.5; x < cw; x += spacing) {
          const f1 = Math.max(0, 1 - Math.hypot(x - b1x, y - b1y) * invR1);
          const f2 = Math.max(0, 1 - Math.hypot(x - b2x, y - b2y) * invR2);
          const fm = hasPtr ? Math.max(0, 1 - Math.hypot(x - px, y - py) / 210) : 0;

          const r = 1.1 + f1 * f1 * 4.8 + f2 * f2 * 4.2 + fm * fm * 5.2;
          const target = (f1 + fm * 0.8) >= f2 ? p1 : p2;
          target.moveTo(x + r, y);
          target.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx.fillStyle = cfg.dot;
      ctx.fill(p1);
      ctx.fillStyle = cfg.dot2;
      ctx.fill(p2);

      if (!reduced) hRaf = requestAnimationFrame(drawHalftone);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reduced) {
        if (!kRaf) kRaf = requestAnimationFrame(updateKineticChars);
        if (!hRaf) hRaf = requestAnimationFrame(drawHalftone);
      }
    });
    hRaf = requestAnimationFrame(drawHalftone);
