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

/* ../../widgets/life-list/beak-color-grid/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/life-list/beak-color-grid/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  // SpritePilot's 16px Bird (CC0), cropped and remapped to bill colors.
  // https://spritepilot.com/free-assets/creatures/bird-16px_strip8.png
  const WING_FRAMES = [
    '.......d............ddod..........dydod.........dyydobdddd.....dbybdbdyyyd.d...dbbddyydyd.dbddbdbdbbyboyo.ddbbbbooyyod...ddbbbooyood...dbddbbrord.....d...dddddd....................',
    '........................................ddd...........dyyyd.d...dddddyydyd.ddddddybbbyboyodyyyybdooyyod...dbdbdooyood...dbddbbrord.....d...dddddd...................................',
    '.........................ddd...........dyyyd.d...dddddyydyd.dbddbyybbbyboyo.ddbbbbooyyod...ddbbdbdyood...dbdddybdrd.....d..dybdddd........dbbd...........dbd............dd..........',
    '.........................ddd...........dyyyd.d...dddddyydyd.dbddbyybbbyboyo.ddbbbbooyyod...ddbdbdoyood...dbddybdord.....d.dybddddd......dbbd...........dd...........................',
    '.........................ddd......dd...dyyyd.d..dyydddyydyd.dbddbybdbbyboyo.ddbdbdooyyod...ddbbbooyood...dbddbbrord.....d...dddddd..................................................',
    '........................................ddd......dd...dyyyd.d..dyydddyydyd.dbddbybdbbyboyo.ddbdbdooyyod...ddbbbooyood...dbddbbrord.....d...dddddd...................................',
    '.....dd...........ddood.........dyydood.ddd....dbyydbddyyyd.d..dbbdddyydyd.dbdddbdbbbyboyo.ddbbbbooyyod...ddbbbooyood...dbddbbrord.....d...dddddd...................................',
    '....................dd...........ddood.........dyydood.ddd....dbyydbddyyyd.d..dbbdddyydyd.dbdddbdbbbyboyo.ddbbbbooyyod...ddbbbooyood...dbddbbrord.....d...dddddd....................',
  ];

  const DEFAULT_COUNTS = { d: 210, y: 94, b: 61, o: 52, r: 42, g: 33 };
  const TONES = { d: 'dark', y: 'yellow', b: 'brown', o: 'orange', r: 'red', g: 'gray' };
  const TONE_WEIGHTS = [
    ['d', 210 / 492],
    ['y', 94 / 492],
    ['b', 61 / 492],
    ['o', 52 / 492],
    ['r', 42 / 492],
    ['g', 33 / 492],
  ];
  const LIGHT_FALLBACK = {
    empty: '#dedfd2',
    d: '#485547',
    y: '#a47518',
    b: '#87634c',
    o: '#b85e2e',
    r: '#a34c55',
    g: '#547783',
    birdInk: '#303a2e',
  };
  const DARK_FALLBACK = {
    empty: '#48574a',
    d: '#8c977f',
    y: '#e8c873',
    b: '#be9677',
    o: '#e6a16d',
    r: '#d48784',
    g: '#91aab3',
    birdInk: '#1a241d',
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const instances = new Set();
  let observerStarted = false;

  function isLightHost(el) {
    const explicit = document.documentElement.dataset.theme;
    if (explicit === 'light') return true;
    if (explicit === 'dark') return false;
    return getComputedStyle(el || document.body || document.documentElement).colorScheme !== 'dark';
  }

  function buildCells(trigger, total) {
    const hasCustomCount = trigger.dataset.count != null;
    const capacity = Number(trigger.dataset.max || total);
    let cells;
    let recorded;

    if (!hasCustomCount && capacity === total) {
      cells = Object.entries(DEFAULT_COUNTS).flatMap(([key, count]) => Array(count).fill(key));
      recorded = cells.length;
    } else {
      recorded = Math.max(0, Number(trigger.dataset.count || 492));
      const fillTotal = Math.min(total, Math.round((recorded / Math.max(1, capacity)) * total));
      cells = [];
      for (const [key, ratio] of TONE_WEIGHTS) {
        const n = Math.round(fillTotal * ratio);
        for (let i = 0; i < n && cells.length < fillTotal; i++) cells.push(key);
      }
      while (cells.length < fillTotal) cells.push('y');
    }

    while (cells.length < total) cells.push('empty');

    let seed = Number(trigger.dataset.seed || recorded || 492) >>> 0;
    for (let index = cells.length - 1; index > 0; index--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const other = Math.floor((seed / 2 ** 32) * (index + 1));
      [cells[index], cells[other]] = [cells[other], cells[index]];
    }

    return { cells, recorded, capacity };
  }

  function mount(trigger) {
    if (trigger.dataset.beakColorGridMounted === '1') return;
    trigger.dataset.beakColorGridMounted = '1';

    let grid = trigger.querySelector('.beak-mosaic');
    if (!grid) {
      grid = document.createElement('canvas');
      grid.className = 'beak-mosaic';
      grid.width = 600;
      grid.height = 250;
      grid.setAttribute('aria-hidden', 'true');
      trigger.appendChild(grid);
    }

    let bird = trigger.querySelector('.flight-sprite');
    if (!bird) {
      bird = document.createElement('canvas');
      bird.className = 'flight-sprite';
      bird.width = 15;
      bird.height = 12;
      bird.setAttribute('aria-hidden', 'true');
      bird.hidden = true;
      trigger.appendChild(bird);
    }

    const context = grid.getContext('2d');
    const birdContext = bird.getContext('2d');
    const cellSize = 10;
    const columns = Math.round((Number(grid.getAttribute('width')) || 600) / cellSize);
    const rows = Math.round((Number(grid.getAttribute('height')) || 250) / cellSize);
    const total = columns * rows;
    const { cells, recorded, capacity } = buildCells(trigger, total);

    const format = new Intl.NumberFormat('en');
    if (!trigger.hasAttribute('aria-label') || trigger.getAttribute('aria-label') === 'Watch a pixel bird fly') {
      trigger.setAttribute(
        'aria-label',
        `Watch a pixel bird fly over the sample life list of ${format.format(recorded)} out of ${format.format(capacity)} species`
      );
    }

    let colors = { ...DARK_FALLBACK };
    let birdInk = DARK_FALLBACK.birdInk;
    let currentSprite = 0;

    function readColors() {
      const light = isLightHost(trigger);
      const explicitTheme = document.documentElement.dataset.theme;
      const fallback = light ? LIGHT_FALLBACK : DARK_FALLBACK;
      const style = getComputedStyle(trigger);

      if (light && explicitTheme !== 'light') {
        colors = { ...LIGHT_FALLBACK };
        birdInk = LIGHT_FALLBACK.birdInk;
        return;
      }

      colors = {
        empty: style.getPropertyValue('--tile-empty').trim() || fallback.empty,
      };
      for (const [key, tone] of Object.entries(TONES)) {
        colors[key] = style.getPropertyValue(`--bill-${tone}`).trim() || fallback[key];
      }
      birdInk = style.getPropertyValue('--bird-ink').trim() || fallback.birdInk;
    }

    function drawBird(index) {
      if (!birdContext) return;
      currentSprite = index;
      birdContext.clearRect(0, 0, bird.width, bird.height);
      for (const pixel of WING_FRAMES[index].matchAll(/[a-z]/g)) {
        birdContext.fillStyle = pixel[0] === 'd' ? birdInk : colors[pixel[0]];
        birdContext.fillRect(pixel.index % bird.width, Math.floor(pixel.index / bird.width), 1, 1);
      }
    }

    function drawGrid() {
      if (!context) return;
      const dark = !isLightHost(trigger);
      let width = columns * cellSize;
      let height = rows * cellSize;
      if (dark) {
        const bounds = grid.getBoundingClientRect();
        if (bounds.width > 0 && bounds.height > 0) {
          const scale = Math.max(2, window.devicePixelRatio || 1);
          width = Math.max(columns, Math.round(bounds.width * scale));
          height = Math.max(rows, Math.round(bounds.height * scale));
        }
      }

      grid.width = width;
      grid.height = height;
      const columnStep = width / columns;
      const rowStep = height / rows;
      const size = Math.max(1, Math.floor(Math.min(columnStep, rowStep) * 0.8));
      for (let index = 0; index < cells.length; index++) {
        const color = cells[index];
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = Math.round((column + 0.5) * columnStep - size / 2);
        const y = Math.round((row + 0.5) * rowStep - size / 2);
        context.fillStyle = colors[color];
        context.fillRect(x, y, size, size);
      }
    }

    function refresh() {
      readColors();
      drawGrid();
      if (!bird.hidden) drawBird(currentSprite);
    }

    const flightDuration = 1500;
    let frame = 0;
    let stillTimer = 0;

    function endFlight() {
      cancelAnimationFrame(frame);
      clearTimeout(stillTimer);
      frame = 0;
      stillTimer = 0;
      bird.hidden = true;
      delete trigger.dataset.flying;
    }

    function startFlight() {
      if (!birdContext || !bird.hidden) return;
      const bounds = trigger.getBoundingClientRect();
      const fontSize = bounds.width / 4;
      const center = bounds.left + bounds.width / 2;
      const sideClearance = Math.min(center, document.documentElement.clientWidth - center);
      const radius = Math.max(0, Math.min(2.35 * fontSize, sideClearance - 0.85 * fontSize));

      bird.style.transform = '';
      bird.style.opacity = '1';
      bird.hidden = false;
      trigger.dataset.flying = '';
      drawBird(0);

      if (reduceMotion.matches) {
        stillTimer = setTimeout(endFlight, 650);
        return;
      }

      bird.style.opacity = '0';
      const start = performance.now();
      function fly(now) {
        const elapsed = Math.max(0, now - start);
        if (elapsed >= flightDuration) {
          endFlight();
          return;
        }

        const angle = (2 * Math.PI * elapsed) / flightDuration;
        const x = radius * Math.sin(angle);
        const y = 0.85 * fontSize * (Math.cos(angle) - 1);
        const direction = Math.cos(angle) >= 0 ? 1 : -1;
        bird.style.transform = `translate(${x}px, ${y}px) scaleX(${direction})`;
        bird.style.opacity = String(Math.min(1, elapsed / 110, (flightDuration - elapsed) / 160));

        const sprite = Math.floor((elapsed * 12) / 1000) % WING_FRAMES.length;
        if (sprite !== currentSprite) drawBird(sprite);
        frame = requestAnimationFrame(fly);
      }
      frame = requestAnimationFrame(fly);
    }

    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') startFlight();
    });
    trigger.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') endFlight();
    });
    trigger.addEventListener('click', startFlight);
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') endFlight();
    });

    if (typeof ResizeObserver !== 'undefined') {
      const gridObserver = new ResizeObserver(() => {
        if (!isLightHost(trigger)) drawGrid();
      });
      gridObserver.observe(grid);
    }

    refresh();
    instances.add({ trigger, refresh });
  }

  function refreshAll() {
    for (const inst of instances) inst.refresh();
  }

  function ensureThemeObserver() {
    if (observerStarted || typeof MutationObserver === 'undefined') return;
    observerStarted = true;
    const obs = new MutationObserver(() => refreshAll());
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class', 'data-day-mode'],
    });
  }

  function init(root = document) {
    ensureThemeObserver();
    const list = root.matches?.('.beak-grid') ? [root] : [...root.querySelectorAll('.beak-grid')];
    for (const el of list) mount(el);
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['life-list/beak-color-grid'] = {
    init,
    refresh: refreshAll,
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

/* page:04-risograph-zine */
const root = document.documentElement;
    const themeBtn = document.getElementById('theme-cycle');
    const risoPresets = [
      { label: '三色叠印', blue: true,  orange: true,  yellow: true,  shift: 3 },
      { label: '蓝橙双印', blue: true,  orange: true,  yellow: false, shift: 4 },
      { label: '单色蓝',   blue: true,  orange: false, yellow: false, shift: 0 }
    ];
    let presetIdx = 0;
    const plateState = { blue: true, orange: true, yellow: true };
    let risoShift = 3;

    function applyPreset(idx) {
      const p = risoPresets[idx];
      plateState.blue = p.blue;
      plateState.orange = p.orange;
      plateState.yellow = p.yellow;
      risoShift = p.shift;
      root.style.setProperty('--riso-shift', `${p.shift}px`);
      root.style.setProperty('--blue-alpha', p.blue ? '1' : '0.08');
      root.style.setProperty('--orange-alpha', p.orange ? '0.78' : '0');
      root.style.setProperty('--yellow-alpha', p.yellow ? '0.85' : '0');
      if (themeBtn) themeBtn.textContent = '主题 · ' + p.label;
      if (w && h) drawRiso();
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        presetIdx = (presetIdx + 1) % risoPresets.length;
        applyPreset(presetIdx);
      });
    }

    // Cached Offscreen Halftone Plates (rendered ONCE on resize -> 0.1ms drawImage parallax on pointermove!)
    const canvas = document.getElementById('riso-canvas');
    const ctx = canvas.getContext('2d');
    let pointer = { x: 0.5, y: 0.5 };
    let w = 0, h = 0, drawScheduled = false;
    let plates = {};

    function makeHalftonePlate(radius, color, angleDeg, spacing) {
      const size = Math.ceil(radius * 2 + 8);
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const g = off.getContext('2d');
      g.translate(size / 2, size / 2);
      g.rotate((angleDeg * Math.PI) / 180);
      g.fillStyle = color;
      g.beginPath();
      for (let y = -radius; y <= radius; y += spacing) {
        for (let x = -radius; x <= radius; x += spacing) {
          const d = Math.hypot(x, y) / radius;
          if (d >= 1) continue;
          const r = (1 - d * d) * (spacing * 0.44);
          if (r > 0.45) {
            g.moveTo(x + r, y);
            g.arc(x, y, r, 0, Math.PI * 2);
          }
        }
      }
      g.fill();
      return off;
    }

    function buildPlates() {
      const m = Math.min(w, h);
      plates = {
        yellow: makeHalftonePlate(m * 0.34, 'rgba(255, 208, 0, 0.32)', 15, 11),
        blue:   makeHalftonePlate(m * 0.36, 'rgba(0, 116, 183, 0.16)', 45, 10),
        orange: makeHalftonePlate(m * 0.32, 'rgba(255, 74, 43, 0.19)', 75, 10)
      };
    }

    let _lw = 0, _lh = 0;
    function resize() {
      const nw = window.innerWidth;
      const nh = Math.max(window.innerHeight, canvas.clientHeight || 0);
      if (_lw && nw === _lw && Math.abs(nh - _lh) < 220) return;
      _lw = nw; _lh = nh;
      w = nw;
      h = nh;
      canvas.width = w;
      canvas.height = h;
      buildPlates();
      if (w && h) drawRiso();
    }

    function drawRiso() {
      drawScheduled = false;
      ctx.clearRect(0, 0, w, h);
      const shift = risoShift * 3.5;
      const px = (pointer.x - 0.5) * 34;
      const py = (pointer.y - 0.5) * 34;

      ctx.globalCompositeOperation = 'multiply';
      if (plateState.yellow && plates.yellow) {
        const p = plates.yellow;
        ctx.drawImage(p, w * 0.16 + px * 0.4 - shift - p.width / 2, h * 0.22 + py * 0.4 + shift - p.height / 2);
      }
      if (plateState.blue && plates.blue) {
        const p = plates.blue;
        ctx.drawImage(p, w * 0.84 - px * 0.5 - p.width / 2, h * 0.25 - py * 0.4 - p.height / 2);
      }
      if (plateState.orange && plates.orange) {
        const p = plates.orange;
        ctx.drawImage(p, w * 0.78 + px * 0.6 + shift - p.width / 2, h * 0.82 + py * 0.5 - shift - p.height / 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    requestAnimationFrame(resize);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX / window.innerWidth;
      pointer.y = e.clientY / window.innerHeight;
      if (!drawScheduled) {
        drawScheduled = true;
        requestAnimationFrame(drawRiso);
      }
    }, { passive: true });
