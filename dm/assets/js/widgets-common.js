window.__BIRD_CALL_WAVEFORMS__ = {"indian-cuckoo":{"audio":"assets/indian-cuckoo.mp3","duration":1.32,"bars":[0.0,0.0,0.0,0.226,0.76,0.457,0.115,0.173,0.579,0.872,0.387,0.154,0.22,0.693,1.0,0.427,0.36,0.352,0.511,0.408,0.184,0.068,0.079,0.072,0.035,0.0],"pitches":[0.4,0.588,0.413,0.427,0.548,0.534,0.507,0.561,0.467,0.507,0.521,0.521,0.521,0.575,0.588,0.588,0.588,0.588,0.332,0.292,0.305,0.319,0.292,0.602,0.602,0.588],"syllables":[{"text":"快","t0":0.14,"t1":0.28},{"text":"割","t0":0.37,"t1":0.54},{"text":"麦","t0":0.62,"t1":0.83},{"text":"插禾","t0":0.86,"t1":1.08}]},"cuckoo":{"audio":"assets/cuckoo.mp3","duration":2.38,"bars":[0.0,0.0,0.584,0.801,0.016,0.0,0.684,0.927,0.491,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.607,0.808,0.03,0.0,0.705,1.0,0.517,0.0,0.0],"pitches":[0.119,0.03,0.538,0.628,0.538,0.568,0.299,0.269,0.269,0.269,0.269,0.269,0.269,0.149,0.149,0.06,0.299,0.119,0.089,0.03,0.089,0.568,0.598,0.598,0.568,0.269,0.269,0.269,0.269,0.239],"syllables":[{"text":"布","t0":0.16,"t1":0.34},{"text":"谷","t0":0.45,"t1":0.72},{"text":"布","t0":1.66,"t1":1.84},{"text":"谷","t0":1.96,"t1":2.24}]},"wt-sparrow":{"audio":"assets/wt-sparrow.mp3","duration":3.25,"bars":[0.19,0.287,0.309,0.334,0.357,0.307,0.367,0.373,0.193,0.0,0.756,0.919,0.704,0.793,0.606,1.0,0.54,0.916,0.374,0.0,0.142,0.827,0.68,0.619,0.716,0.2,0.266,0.612,0.51,0.621,0.608,0.549,0.0,0.0],"pitches":[0.287,0.26,0.253,0.26,0.253,0.247,0.253,0.253,0.213,0.247,0.738,0.758,0.704,0.718,0.711,0.724,0.731,0.704,0.63,0.058,0.738,0.698,0.65,0.644,0.657,0.664,0.711,0.644,0.637,0.65,0.671,0.644,0.644,0.644],"syllables":[{"text":"Old","t0":0.14,"t1":0.82},{"text":"Sam","t0":0.94,"t1":1.56},{"text":"Pea-bo-dy","t0":1.6,"t1":2.42},{"text":"Pea-bo-dy","t0":2.52,"t1":3.12}]}};

/* ../../widgets/avatar/inline-hover/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/avatar/inline-hover/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);

  let globalsBound = false;

  function setPortrait(trigger, enlarged) {
    trigger.setAttribute('aria-pressed', String(enlarged));
    const who = trigger.dataset.name;
    if (who) {
      trigger.setAttribute('aria-label', enlarged ? `Shrink ${who} portrait` : `Enlarge ${who} portrait`);
    }
  }

  function bindGlobals() {
    if (globalsBound) return;
    globalsBound = true;

    document.addEventListener('click', (event) => {
      for (const trigger of document.querySelectorAll('.portrait-trigger[aria-pressed="true"]')) {
        if (!trigger.contains(event.target)) {
          setPortrait(trigger, false);
        }
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const open = [...document.querySelectorAll('.portrait-trigger[aria-pressed="true"]')];
      if (!open.length) return;
      open.forEach((trigger) => setPortrait(trigger, false));
      open[0].focus({ preventScroll: true });
    });
  }

  function init(root = document) {
    bindGlobals();
    const triggers = root.matches?.('.portrait-trigger')
      ? [root]
      : [...root.querySelectorAll('.portrait-trigger')];

    for (const trigger of triggers) {
      if (trigger.dataset.inlineHoverMounted === '1') continue;
      trigger.dataset.inlineHoverMounted = '1';
      if (!trigger.hasAttribute('aria-pressed')) {
        trigger.setAttribute('aria-pressed', 'false');
      }

      trigger.addEventListener('click', () => {
        const next = trigger.getAttribute('aria-pressed') !== 'true';
        for (const other of document.querySelectorAll('.portrait-trigger[aria-pressed="true"]')) {
          if (other !== trigger) setPortrait(other, false);
        }
        setPortrait(trigger, next);
        window.birderFeedback?.play(next ? 'thud' : 'close');
      });
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['avatar/inline-hover'] = { init, baseUrl: BASE_URL.href };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../widgets/base-city/illustrated-stamp/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/base-city/illustrated-stamp/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);

  let globalsBound = false;

  function setStamp(stamp, enlarged) {
    stamp.setAttribute('aria-pressed', String(enlarged));
  }

  function closeAll(except = null) {
    for (const stamp of document.querySelectorAll('.stamp[aria-pressed="true"]')) {
      if (stamp !== except) setStamp(stamp, false);
    }
  }

  function bindGlobals() {
    if (globalsBound) return;
    globalsBound = true;

    document.addEventListener('click', (event) => {
      if (!event.target.closest?.('.stamp')) closeAll();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const open = [...document.querySelectorAll('.stamp[aria-pressed="true"]')];
      if (!open.length) return;
      open.forEach((stamp) => setStamp(stamp, false));
      open[0].focus({ preventScroll: true });
    });
  }

  function init(root = document) {
    bindGlobals();
    const stamps = root.matches?.('.stamp')
      ? [root]
      : [...root.querySelectorAll('.stamp')];

    for (const stamp of stamps) {
      if (stamp.dataset.illustratedStampMounted === '1') continue;
      stamp.dataset.illustratedStampMounted = '1';
      if (!stamp.hasAttribute('aria-pressed')) {
        stamp.setAttribute('aria-pressed', 'false');
      }

      stamp.addEventListener('click', () => {
        const next = stamp.getAttribute('aria-pressed') !== 'true';
        if (stamp.closest('.stamp-pair')) {
          setStamp(stamp, next);
        } else {
          closeAll(next ? stamp : null);
          setStamp(stamp, next);
        }
        window.birderFeedback?.play(next ? 'thud' : 'close');
      });
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['base-city/illustrated-stamp'] = { init, baseUrl: BASE_URL.href };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../primitives/expand-text/inline-unfold/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/primitives/expand-text/inline-unfold/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  function setEnterCoords(el, event) {
    if (el.hasAttribute('data-no-fill')) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--enter-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--enter-y', `${event.clientY - rect.top}px`);
  }

  function activateWord(el) {
    if (!el || !el.isConnected) return;
    const mode = el.dataset.mode || 'add';
    const word = el.dataset.word || el.textContent;
    const content = el.dataset.content || '';
    const targetId = el.dataset.target;

    window.birderFeedback?.play('open');

    const frag = document.createDocumentFragment();
    if (mode === 'replace') {
      const span = document.createElement('span');
      span.className = 'expand-reveal';
      span.textContent = content;
      frag.append(span);
      requestAnimationFrame(() => span.classList.add('is-in'));
    } else if (mode === 'add') {
      frag.append(document.createTextNode(word));
      const span = document.createElement('span');
      span.className = 'expand-reveal';
      span.textContent = content;
      frag.append(span);
      requestAnimationFrame(() => span.classList.add('is-in'));
    } else {
      frag.append(document.createTextNode(word));
    }

    el.replaceWith(frag);

    if (targetId) {
      const para = document.getElementById(targetId);
      if (para) {
        para.hidden = false;
        init(para);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => para.classList.add('is-in'));
        });
      }
    }
  }

  function bindWord(el) {
    if (el.dataset.expandWordMounted === '1') return;
    el.dataset.expandWordMounted = '1';

    el.addEventListener('pointerenter', (e) => setEnterCoords(el, e));
    el.addEventListener('pointerleave', (e) => setEnterCoords(el, e));
    el.addEventListener('click', () => activateWord(el));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateWord(el);
      }
    });
  }

  function init(root = document) {
    if (!root || !root.querySelectorAll) return;
    for (const el of root.querySelectorAll('.expand-word:not([data-chain]):not([data-chain-id])')) {
      bindWord(el);
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['expand-text/inline-unfold'] = {
    init,
    activate: activateWord,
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

/* ../../primitives/underline-to-background/spring-fill/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/primitives/underline-to-background/spring-fill/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const DEFAULT_HEIGHT_RATIO = 0.1;
  const DEFAULT_PADDING_RATIO = 0.01;
  const DEFAULT_STIFFNESS = 300;
  const DEFAULT_DAMPING = 30;
  const DEFAULT_MASS = 1;
  const FIXED_STEP = 1 / 240;

  const instances = new Set();
  let reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let globalListenersBound = false;
  let resizeObserver = null;

  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (mq?.addEventListener) {
    mq.addEventListener('change', (e) => {
      reducedMotion = e.matches;
    });
  }

  function parseNum(value, fallback) {
    const n = Number.parseFloat(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function createInstance(el) {
    if (el.dataset.utbMounted === '1') return null;
    el.dataset.utbMounted = '1';

    let bg = el.querySelector(':scope > .utb-bg');
    let label = el.querySelector(':scope > .utb-label');

    if (!bg || !label) {
      const frag = document.createDocumentFragment();
      while (el.firstChild) frag.appendChild(el.firstChild);

      bg = document.createElement('span');
      bg.className = 'utb-bg';
      bg.setAttribute('aria-hidden', 'true');

      label = document.createElement('span');
      label.className = 'utb-label';
      label.appendChild(frag);

      el.append(bg, label);
    }

    const heightRatio = parseNum(el.dataset.underlineHeight, DEFAULT_HEIGHT_RATIO);
    const paddingRatio = parseNum(el.dataset.underlinePadding, DEFAULT_PADDING_RATIO);
    const stiffness = parseNum(el.dataset.stiffness, DEFAULT_STIFFNESS);
    const damping = parseNum(el.dataset.damping, DEFAULT_DAMPING);

    if (el.dataset.color) {
      el.style.setProperty('--utb-color', el.dataset.color);
    }
    if (el.dataset.targetColor) {
      el.style.setProperty('--utb-target', el.dataset.targetColor);
    }

    const inst = {
      el,
      bg,
      label,
      heightRatio,
      paddingRatio,
      stiffness,
      damping,
      minScale: 0.088,
      value: 0,
      velocity: 0,
      target: 0,
      rafId: 0,
      lastTime: 0,
      hovered: false,
      focused: false,
      pinned: false,
      restColor: '',
      measure,
      setTarget,
      syncState,
      setPinned,
    };

    function targetColorExpr() {
      return el.dataset.targetColor || 'var(--utb-target, var(--canvas, #f0f0f0))';
    }

    function applyVisual(p) {
      const scale = inst.minScale + (1 - inst.minScale) * p;
      bg.style.transform = `scaleY(${Math.max(0.001, scale).toFixed(5)})`;

      const mixP = clamp(p, 0, 1);
      if (mixP <= 0.001) {
        label.style.color = '';
      } else if (mixP >= 0.999) {
        label.style.color = targetColorExpr();
      } else {
        const rest = inst.restColor || getComputedStyle(el).color;
        label.style.color = `color-mix(in srgb, ${targetColorExpr()} ${(mixP * 100).toFixed(2)}%, ${rest})`;
      }
    }

    function measure() {
      if (!el.isConnected) return;
      const cs = getComputedStyle(el);
      const fontSize = parseFloat(cs.fontSize) || 16;
      const underlineHeight = fontSize * heightRatio;
      const underlinePadding = fontSize * paddingRatio;

      el.style.setProperty('--underline-height', `${underlineHeight.toFixed(3)}px`);
      el.style.setProperty('--underline-padding', `${underlinePadding.toFixed(3)}px`);

      const boxHeight = el.getBoundingClientRect().height || fontSize * 1.14;
      const totalBarHeight = boxHeight + underlinePadding;
      inst.minScale = clamp(underlineHeight / Math.max(totalBarHeight, 1), 0.02, 1);
      el.style.setProperty('--utb-scale', inst.minScale.toFixed(5));

      inst.restColor = cs.color;
      applyVisual(inst.value);
    }

    function tick(now) {
      if (!inst.lastTime) inst.lastTime = now;
      let dt = Math.min((now - inst.lastTime) / 1000, 0.05);
      inst.lastTime = now;

      let x = inst.value;
      let v = inst.velocity;
      const t = inst.target;

      while (dt > 0) {
        const step = dt > FIXED_STEP ? FIXED_STEP : dt;
        const accel = (-stiffness * (x - t) - damping * v) / DEFAULT_MASS;
        v += accel * step;
        x += v * step;
        dt -= step;
      }

      inst.value = x;
      inst.velocity = v;

      if (Math.abs(t - x) < 0.0005 && Math.abs(v) < 0.001) {
        inst.value = t;
        inst.velocity = 0;
        inst.rafId = 0;
        inst.lastTime = 0;
        applyVisual(t);
        return;
      }

      applyVisual(x);
      inst.rafId = requestAnimationFrame(tick);
    }

    function setTarget(nextTarget) {
      inst.target = nextTarget ? 1 : 0;
      el.classList.toggle('is-active', inst.target === 1);
      inst.restColor = getComputedStyle(el).color;

      if (reducedMotion) {
        if (inst.rafId) {
          cancelAnimationFrame(inst.rafId);
          inst.rafId = 0;
        }
        inst.value = inst.target;
        inst.velocity = 0;
        inst.lastTime = 0;
        applyVisual(inst.value);
        return;
      }

      if (!inst.rafId) {
        inst.lastTime = 0;
        inst.rafId = requestAnimationFrame(tick);
      }
    }

    function syncState() {
      setTarget(inst.hovered || inst.focused || inst.pinned);
    }

    function setPinned(flag) {
      inst.pinned = Boolean(flag);
      syncState();
    }

    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      inst.hovered = true;
      syncState();
    });

    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      inst.hovered = false;
      syncState();
    });

    el.addEventListener('focus', () => {
      if (el.matches(':focus-visible')) {
        inst.focused = true;
        syncState();
      }
    });

    el.addEventListener('blur', () => {
      inst.focused = false;
      syncState();
    });

    let lastPointerType = 'mouse';
    el.addEventListener('pointerdown', (e) => {
      lastPointerType = e.pointerType || 'mouse';
    });

    el.addEventListener('click', (e) => {
      const href = el.getAttribute('href');
      const isDemoAnchor = el.tagName === 'A' && (!href || href.startsWith('#'));
      if (isDemoAnchor) e.preventDefault();

      if (lastPointerType === 'touch') {
        const next = !inst.pinned;
        for (const other of instances) {
          if (other !== inst && other.pinned) other.setPinned(false);
        }
        inst.setPinned(next);
      } else if (el.getAttribute('role') === 'button' || isDemoAnchor) {
        // Subtle tactile confirmation on click without trapping desktop hover
        inst.velocity += inst.target ? -2.4 : 2.4;
        if (!inst.rafId && !reducedMotion) {
          inst.lastTime = 0;
          inst.rafId = requestAnimationFrame(tick);
        }
      }
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const href = el.getAttribute('href');
        if (el.tagName !== 'A' || !href || href.startsWith('#')) {
          e.preventDefault();
          inst.setPinned(!inst.pinned);
        }
      }
    });

    instances.add(inst);
    if (resizeObserver) resizeObserver.observe(el);
    measure();
    return inst;
  }

  function measureAll() {
    for (const inst of instances) {
      if (!inst.el.isConnected) {
        instances.delete(inst);
        continue;
      }
      inst.measure();
    }
  }

  function bindGlobalListeners() {
    if (globalListenersBound) return;
    globalListenersBound = true;

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => measureAll());
    }

    let _utbW = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === _utbW) return;
      _utbW = window.innerWidth;
      measureAll();
    }, { passive: true });
    document.fonts?.ready?.then(measureAll);

    // Clear touch-pinned state when tapping outside any .utb (skip controls opting out)
    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (e.target.closest?.('.utb, [data-utb-keep]')) return;
      let changed = false;
      for (const inst of instances) {
        if (inst.pinned) {
          inst.setPinned(false);
          changed = true;
        }
      }
      if (changed) {
        document.dispatchEvent(new CustomEvent('utb:dismiss'));
      }
    });

    // Re-sample resting ink color when theme attribute toggles
    const themeObs = new MutationObserver(() => {
      requestAnimationFrame(measureAll);
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
  }

  function init(root = document) {
    if (!root || !root.querySelectorAll) return;
    bindGlobalListeners();
    for (const el of root.querySelectorAll('.utb')) {
      createInstance(el);
    }
  }

  function setAllPinned(flag) {
    for (const inst of instances) {
      inst.setPinned(flag);
    }
  }

  function isAnyPinned() {
    for (const inst of instances) {
      if (inst.pinned) return true;
    }
    return false;
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['underline-to-background/spring-fill'] = {
    init,
    measureAll,
    setAllPinned,
    isAnyPinned,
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

/* ../../widgets/featured-bird/bird-call/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/featured-bird/bird-call/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeController = null;
  let waveformsPromise = null;

  function loadWaveforms() {
    if (!waveformsPromise) {
      waveformsPromise = fetch(asset('assets/waveforms.json'))
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .catch((err) => {
          console.error('[bird-call] Failed to load waveforms:', err);
          return null;
        });
    }
    return waveformsPromise;
  }

  // Compact rhythmic resample: keeps real bird call silhouette crisp & balanced
  function shapeBars(rawBars, targetCount) {
    const out = [];
    for (let i = 0; i < targetCount; i++) {
      const pos = (i / (targetCount - 1)) * (rawBars.length - 1);
      const lo = Math.floor(pos);
      const hi = Math.min(rawBars.length - 1, lo + 1);
      const frac = pos - lo;
      const v = rawBars[lo] * (1 - frac) + rawBars[hi] * frac;
      out.push(v < 0.09 ? 0 : Math.min(1, Math.pow(v, 0.86)));
    }
    return out;
  }

  class BareWaveController {
    constructor(btn, spec) {
      this.btn = btn;
      this.spec = spec;

      const count = btn.dataset.species === 'wt-sparrow' ? 28 : 24;
      this.bars = shapeBars(spec.bars, count);
      this.n = this.bars.length;

      this.vbH = 38;
      this.barW = 3.2;
      this.step = 7.2;
      this.padX = 1.6;
      this.vbW = this.padX * 2 + (this.n - 1) * this.step + this.barW;
      this.minH = this.barW;
      this.maxH = 34;

      this.currentH = new Float32Array(this.n);
      this.targetH = new Float32Array(this.n);

      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'bird-call__svg');
      svg.setAttribute('viewBox', `0 0 ${this.vbW.toFixed(1)} ${this.vbH}`);
      svg.setAttribute('aria-hidden', 'true');

      this.rects = this.bars.map((amp, i) => {
        const h = this.restHeight(amp);
        this.currentH[i] = h;
        this.targetH[i] = h;
        const rect = document.createElementNS(SVG_NS, 'rect');
        rect.setAttribute('class', 'bird-call__bar');
        rect.setAttribute('x', (this.padX + i * this.step).toFixed(2));
        rect.setAttribute('y', ((this.vbH - h) * 0.5).toFixed(2));
        rect.setAttribute('width', this.barW.toFixed(2));
        rect.setAttribute('height', h.toFixed(2));
        rect.setAttribute('rx', (this.barW * 0.5).toFixed(2));
        svg.appendChild(rect);
        return rect;
      });

      btn.replaceChildren(svg);
      this.svg = svg;

      const audioSrc = btn.dataset.audio || asset(spec.audio);
      this.audio = new Audio();
      this.audio.preload = 'none';
      this._audioSrc = audioSrc;
      this._audioLoaded = false;
      const warmAudio = () => {
        if (this._audioLoaded) return;
        this._audioLoaded = true;
        this.audio.src = this._audioSrc;
        this.audio.preload = 'auto';
      };
      this._warmAudio = warmAudio;
      btn.addEventListener('pointerenter', warmAudio, { once: true, passive: true });
      btn.addEventListener('focus', warmAudio, { once: true, passive: true });

      this.playing = false;
      this.hoverIdx = -1;
      this.rafId = 0;
      this.tick = this.tick.bind(this);

      if (!btn.hasAttribute('aria-pressed')) {
        btn.setAttribute('aria-pressed', 'false');
      }

      btn.addEventListener('click', () => {
        this._warmAudio();
        if (this.playing) this.stop();
        else this.playFull();
      });

      btn.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || reducedMotion.matches) return;
        const rect = this.svg.getBoundingClientRect();
        const rel = (e.clientX - rect.left) / Math.max(1, rect.width);
        this.hoverIdx = rel * (this.n - 1);
        this.ensureLoop();
      });

      btn.addEventListener('pointerleave', () => {
        this.hoverIdx = -1;
        this.ensureLoop();
      });

      this.audio.addEventListener('ended', () => {
        this.stop();
      });
    }

    restHeight(amp) {
      return this.minH + amp * (this.maxH - this.minH);
    }

    ensureLoop() {
      if (!this.rafId) {
        this.rafId = requestAnimationFrame(this.tick);
      }
    }

    playFull() {
      if (activeController && activeController !== this) {
        activeController.stop();
      }
      activeController = this;

      try {
        this.audio.currentTime = 0;
      } catch (_) {}

      const p = this.audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => this.stop());
      }

      this.playing = true;
      this.btn.classList.add('is-playing');
      this.btn.setAttribute('aria-pressed', 'true');
      this.ensureLoop();
    }

    stop() {
      if (!this.playing) return;
      this.audio.pause();
      try {
        this.audio.currentTime = 0;
      } catch (_) {}
      this.playing = false;
      this.btn.classList.remove('is-playing');
      this.btn.setAttribute('aria-pressed', 'false');
      for (const r of this.rects) {
        r.classList.remove('is-played', 'is-head');
      }
      if (activeController === this) activeController = null;
      this.ensureLoop();
    }

    tick(now) {
      this.rafId = 0;
      let needsMore = false;

      let headPos = -1;
      if (this.playing) {
        const dur = (this.audio.duration && Number.isFinite(this.audio.duration))
          ? this.audio.duration
          : this.spec.duration;
        const progress = Math.max(0, Math.min(1, this.audio.currentTime / Math.max(0.1, dur)));
        headPos = progress * (this.n - 1);
        needsMore = !this.audio.paused && !this.audio.ended;
      }

      for (let i = 0; i < this.n; i++) {
        const amp = this.bars[i];
        let target = this.restHeight(amp);

        if (this.playing && headPos >= 0) {
          const dist = Math.abs(i - headPos);
          const isHead = dist < 1.15;
          const isPlayed = i <= headPos;
          this.rects[i].classList.toggle('is-played', isPlayed);
          this.rects[i].classList.toggle('is-head', isHead);

          if (!reducedMotion.matches && dist < 3.0) {
            const proximity = Math.cos((dist / 3.0) * Math.PI * 0.5);
            const vib = 0.5 + 0.5 * Math.sin(now * 0.028 + i * 1.4);
            const extra = (3.5 + amp * 8.5) * proximity * (0.45 + 0.55 * vib);
            target = Math.min(this.vbH - 1, target + extra);
          }
        } else if (this.hoverIdx >= 0 && !reducedMotion.matches) {
          const d = Math.abs(i - this.hoverIdx);
          if (d < 3.4) {
            const wave = Math.cos((d / 3.4) * Math.PI * 0.5);
            target = Math.min(this.vbH - 2, target + wave * (4.2 + amp * 3.8));
          }
        }

        const prev = this.currentH[i];
        const next = prev + (target - prev) * (this.playing ? 0.34 : 0.22);
        this.currentH[i] = Math.abs(target - next) < 0.06 ? target : next;
        if (Math.abs(target - this.currentH[i]) >= 0.06) {
          needsMore = true;
        }

        const h = this.currentH[i];
        this.rects[i].setAttribute('height', h.toFixed(2));
        this.rects[i].setAttribute('y', ((this.vbH - h) * 0.5).toFixed(2));
      }

      if (needsMore) {
        this.rafId = requestAnimationFrame(this.tick);
      }
    }
  }

  function init(root = document) {
    const widgets = root.matches?.('.bird-call') ? [root] : [...root.querySelectorAll('.bird-call')];
    const pending = widgets.filter((btn) => btn.dataset.birdCallMounted !== '1');
    if (!pending.length) return;

    for (const btn of pending) btn.dataset.birdCallMounted = '1';

    if (window.__BIRD_CALL_WAVEFORMS__) {
      const data = window.__BIRD_CALL_WAVEFORMS__;
      for (const btn of pending) {
        const spec = data[btn.dataset.species];
        if (spec) new BareWaveController(btn, spec);
      }
      return;
    }

    loadWaveforms().then((data) => {
      if (!data) return;
      for (const btn of pending) {
        const key = btn.dataset.species;
        const spec = data[key];
        if (spec) {
          new BareWaveController(btn, spec);
        }
      }
    });
  }

  function stopAll() {
    if (activeController) activeController.stop();
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['featured-bird/bird-call'] = {
    init,
    stopAll,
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

/* ../../widgets/books/mini-bookshelf/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/books/mini-bookshelf/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer = null;

  function ensureObserver() {
    if (observer || !('IntersectionObserver' in window)) return observer;
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.35 });
    return observer;
  }

  function init(root = document) {
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
    const shelves = scope.querySelectorAll('.bookshelf');
    if (!shelves.length) return;

    const io = reducedMotion.matches ? null : ensureObserver();
    shelves.forEach((shelf) => {
      if (shelf.dataset.bookshelfMounted === '1') return;
      shelf.dataset.bookshelfMounted = '1';
      if (io) {
        io.observe(shelf);
      } else {
        shelf.classList.add('is-visible');
      }
    });
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['books/mini-bookshelf'] = { init, baseUrl: BASE_URL.href };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../primitives/split-flap/departure-board/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/primitives/split-flap/departure-board/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';

  function parseValues(el) {
    if (el.dataset.values) {
      return el.dataset.values.split('|').map((v) => v.trim()).filter(Boolean);
    }
    if (el.dataset.splitText) {
      return el.dataset.splitText.split('|').map((v) => v.trim()).filter(Boolean);
    }
    const text = el.textContent.trim();
    return text ? [text] : [];
  }

  function mountSlotWrap(button) {
    if (button.dataset.splitFlapMounted === '1') return;
    const values = parseValues(button);
    if (!values.length) return;
    button.dataset.splitFlapMounted = '1';

    let index = 0;
    let timers = [];

    function clearTimers() {
      for (const id of timers) clearTimeout(id);
      timers = [];
    }

    function renderStatic(word) {
      button.textContent = '';
      for (const ch of word) {
        const cell = document.createElement('span');
        cell.className = ch === ' ' ? 'slot-cell is-space' : 'slot-cell';
        cell.setAttribute('aria-hidden', 'true');
        if (ch !== ' ') {
          const reel = document.createElement('span');
          reel.className = 'slot-reel';
          reel.style.transform = 'translateY(0em)';
          const glyph = document.createElement('span');
          glyph.className = 'slot-glyph is-final';
          glyph.textContent = ch;
          reel.append(glyph);

          const shadeTop = document.createElement('span');
          shadeTop.className = 'slot-shade-top';
          const shadeBottom = document.createElement('span');
          shadeBottom.className = 'slot-shade-bottom';
          cell.append(reel, shadeTop, shadeBottom);
        }
        button.append(cell);
      }
    }

    function spinTo(word) {
      clearTimers();
      button.setAttribute('aria-label', word);
      if (reducedMotion.matches) {
        renderStatic(word);
        return;
      }

      button.textContent = '';
      const chars = [...word];
      chars.forEach((ch, y) => {
        const cell = document.createElement('span');
        cell.className = ch === ' ' ? 'slot-cell is-space' : 'slot-cell';
        cell.setAttribute('aria-hidden', 'true');
        if (ch === ' ') {
          button.append(cell);
          return;
        }

        const strip = [];
        for (let i = 0; i < 12; i += 1) {
          strip.push(LETTERS[Math.floor(Math.random() * LETTERS.length)]);
        }
        strip.push(ch);
        const count = strip.length;

        const reel = document.createElement('span');
        reel.className = 'slot-reel';
        reel.style.transform = 'translateY(0em)';
        reel.style.transition = 'none';

        strip.forEach((glyphCh, gi) => {
          const g = document.createElement('span');
          g.className = gi === count - 1 ? 'slot-glyph is-final' : 'slot-glyph';
          g.textContent = glyphCh;
          reel.append(g);
        });

        const shadeTop = document.createElement('span');
        shadeTop.className = 'slot-shade-top';
        const shadeBottom = document.createElement('span');
        shadeBottom.className = 'slot-shade-bottom';
        cell.append(reel, shadeTop, shadeBottom);
        button.append(cell);

        const startDelay = 60 * y;
        const spinMs = 600 + 100 * y + 200 * Math.random();
        const spinSec = 0.6 + 0.1 * y;

        timers.push(setTimeout(() => {
          reel.style.transition = `transform ${spinSec.toFixed(2)}s cubic-bezier(0.2, 0, 0.8, 1)`;
          reel.style.transform = `translateY(${-(count - 3)}em)`;
        }, startDelay));

        timers.push(setTimeout(() => {
          reel.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
          reel.style.transform = `translateY(${-(count - 1)}em)`;
        }, startDelay + spinMs));
      });
    }

    if (!button.getAttribute('aria-label')) {
      button.setAttribute('aria-label', values[0]);
    }
    renderStatic(values[0]);

    button.addEventListener('click', () => {
      window.birderFeedback?.play('flip');
      if (values.length > 1) index = (index + 1) % values.length;
      spinTo(values[index]);
    });
  }

  function init(root = document) {
    if (!root || !root.querySelectorAll) return;
    for (const el of root.querySelectorAll('.slot-wrap')) {
      mountSlotWrap(el);
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['split-flap/departure-board'] = {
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
