/* ../../widgets/base-city/local-clock/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/base-city/local-clock/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);

  const registry = new Map();
  let timerId = null;
  let visibilityBound = false;

  function updateEntry(element, formatter, now) {
    const parts = Object.fromEntries(formatter.formatToParts(now).map((part) => [part.type, part.value]));
    const time = element.querySelector('time');
    if (time) {
      time.textContent = `${parts.hour}:${parts.minute}`;
      time.dateTime = now.toISOString();
      time.setAttribute('aria-label', `Local time ${parts.hour}:${parts.minute}`);
    }
    const day = element.querySelector('.clock-day');
    if (day) {
      day.textContent = `${parts.weekday} · Local`;
    }
    // The icon indicates a local-hour range, independently of the weather.
    element.dataset.night = String(Number(parts.hour) < 6 || Number(parts.hour) >= 18);
  }

  function updateClocks() {
    const now = new Date();
    for (const [element, formatter] of registry) {
      if (!element.isConnected) {
        registry.delete(element);
        continue;
      }
      updateEntry(element, formatter, now);
    }
    if (!registry.size && timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function ensureTicker() {
    if (timerId === null && registry.size) {
      timerId = setInterval(updateClocks, 15000);
    }
    if (!visibilityBound) {
      visibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) updateClocks();
      });
    }
  }

  function init(root = document) {
    const nodes = root.matches?.('.city-clock[data-time-zone]')
      ? [root]
      : [...root.querySelectorAll('.city-clock[data-time-zone]')];

    const now = new Date();
    for (const element of nodes) {
      if (element.dataset.localClockMounted === '1' && registry.has(element)) {
        updateEntry(element, registry.get(element), now);
        continue;
      }
      const timeZone = element.dataset.timeZone;
      if (!timeZone) continue;
      try {
        const formatter = new Intl.DateTimeFormat('en-GB', {
          timeZone,
          hour: '2-digit',
          minute: '2-digit',
          weekday: 'short',
          hourCycle: 'h23',
        });
        element.dataset.localClockMounted = '1';
        registry.set(element, formatter);
        updateEntry(element, formatter, now);
      } catch {
        // Ignore invalid IANA time zone identifiers.
      }
    }
    ensureTicker();
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['base-city/local-clock'] = { init, update: updateClocks, baseUrl: BASE_URL.href };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../widgets/life-list/reedbed/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/life-list/reedbed/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const RETRACT_AT = 3.36;
  const SCENE_END = 4.37;
  const PALETTE_KEYS = ['reed-shade', 'reed-leaf', 'reed-dry', 'reed-seed', 'bird-cream', 'bird-blue', 'bird-rust'];
  const DARK_FALLBACK = {
    'reed-shade': '#849e71',
    'reed-leaf': '#adbf87',
    'reed-dry': '#c0a476',
    'reed-seed': '#e0bf86',
    'bird-cream': '#f1dab3',
    'bird-blue': '#a9c4ca',
    'bird-rust': '#d0a079',
  };
  const LIGHT_FALLBACK = {
    'reed-shade': '#517054',
    'reed-leaf': '#768850',
    'reed-dry': '#967a4e',
    'reed-seed': '#ab7541',
    'bird-cream': '#88624a',
    'bird-blue': '#47717d',
    'bird-rust': '#a86a42',
  };

  // Keep the roots close together and let the leaves fan out above them.
  const REEDS = [
    { root: -8, lean: -27, height: 49, delay: 0.12, leaves: [-1], tone: 'shade' },
    { root: -5, lean: -25, height: 71, delay: 0.08, leaves: [1, -1], tone: 'dry', plume: 10 },
    { root: -2, lean: -14, height: 42, delay: 0.28, leaves: [-1], tone: 'leaf' },
    { root: 1, lean: -13, height: 81, delay: 0, leaves: [-1, 1], tone: 'leaf', plume: 16 },
    { root: 4, lean: -5, height: 63, delay: 0.23, leaves: [1, -1], tone: 'shade' },
    { root: 7, lean: 3, height: 47, delay: 0.19, leaves: [-1], tone: 'leaf' },
    { root: 10, lean: 12, height: 88, delay: 0.05, leaves: [1, -1], tone: 'dry', plume: 16 },
    { root: 13, lean: 9, height: 61, delay: 0.29, leaves: [-1, 1], tone: 'leaf' },
    { root: 16, lean: 22, height: 73, delay: 0.15, leaves: [1, -1], tone: 'shade', plume: 13 },
    { root: 19, lean: 27, height: 51, delay: 0.22, leaves: [1], tone: 'leaf' },
    { root: 22, lean: 33, height: 38, delay: 0.26, leaves: [1], tone: 'dry' },
  ];

  let birdsCache = null;
  function getBirds() {
    if (birdsCache) return birdsCache;
    birdsCache = [
      {
        route: [[-19, -54], [-50, -84], [-114, -102], [-179, -93]],
        delay: 1.76,
        duration: 1.25,
        size: 0.86,
        rate: 5.8,
        span: 11,
        sweep: 6,
        tone: 'rust',
        body: new Path2D('M-12 2-6-1C-3-4 2-4 4-2 6-5 9-4 10-2l4 1-4 2C8 5 0 5-5 2l-7 2Z'),
      },
      {
        route: [[18, -70], [47, -107], [120, -102], [198, -150]],
        delay: 1.99,
        duration: 1.21,
        size: 1.02,
        rate: 6.7,
        span: 15,
        sweep: 10,
        tone: 'blue',
        body: new Path2D('M-17-2-7-1C-3-4 2-3 5-2 8-5 11-3 12-1l3 1-3 1C8 4 0 4-8 2l-9 3 5-4Z'),
      },
      {
        route: [[23, -41], [32, -71], [12, -146], [-13, -203]],
        delay: 2.21,
        duration: 1.13,
        size: 0.78,
        rate: 5.2,
        span: 12,
        sweep: 7,
        tone: 'cream',
        body: new Path2D('M-20 2-8-1C-5-5 0-5 5-3 7-6 11-5 11-2q4-1 4 2l-4 1C8 5 0 6-8 2l-12 3Z'),
      },
    ];
    return birdsCache;
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const smooth = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const mix = (a, b, t) => a + (b - a) * t;

  let canvas = null;
  let scene = null;
  let frame = 0;
  let activeTrigger = null;
  let palette = { ...DARK_FALLBACK };
  let observerStarted = false;

  function isLightHost(el) {
    const explicit = document.documentElement.dataset.theme;
    if (explicit === 'light') return true;
    if (explicit === 'dark') return false;
    return getComputedStyle(el || document.body || document.documentElement).colorScheme !== 'dark';
  }

  function readPalette(trigger) {
    const light = isLightHost(trigger);
    const explicit = document.documentElement.dataset.theme;
    const fallback = light ? LIGHT_FALLBACK : DARK_FALLBACK;
    if (light && explicit !== 'light') {
      palette = { ...LIGHT_FALLBACK };
      return palette;
    }
    const style = getComputedStyle(trigger || canvas || document.documentElement);
    palette = Object.fromEntries(
      PALETTE_KEYS.map((name) => [name, style.getPropertyValue(`--${name}`).trim() || fallback[name]])
    );
    return palette;
  }

  function ensureCanvas() {
    if (canvas && document.body.contains(canvas)) return canvas;
    canvas = document.querySelector('.reed-scene');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'reed-scene';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.hidden = true;
      document.body.prepend(canvas);
    }
    scene = canvas.getContext('2d');
    return canvas;
  }

  function drawBlade(x, y, reach, side) {
    scene.beginPath();
    scene.moveTo(x, y);
    scene.quadraticCurveTo(x + side * reach * 0.39, y - reach * 0.70, x + side * reach, y - reach * 0.51);
    scene.quadraticCurveTo(x + side * reach * 0.55, y - reach * 0.43, x, y + 1);
    scene.fill();
  }

  function drawPlume(x, y, length, lean, amount) {
    if (amount <= 0) return;
    scene.save();
    scene.translate(x, y);
    scene.rotate(lean * 0.008 + 0.16);
    scene.scale(amount, amount);
    scene.strokeStyle = palette['reed-seed'];
    scene.lineWidth = 1;
    scene.beginPath();
    scene.moveTo(0, 2);
    scene.quadraticCurveTo(1.4, -length * 0.58, 0, -length);
    scene.stroke();
    for (let tuft = 0; tuft < 8; tuft++) {
      const height = length * (0.12 + tuft * 0.10);
      const reach = Math.sin(((tuft + 1) / 9) * Math.PI) * (length * 0.36);
      scene.beginPath();
      scene.moveTo(0.5, -height);
      scene.quadraticCurveTo(-reach * 0.65, -height - 1, -reach, -height - 4);
      scene.moveTo(0.5, -height - 0.4);
      scene.quadraticCurveTo(reach * 0.62, -height - 1, reach * 0.91, -height - 4.7);
      scene.stroke();
    }
    scene.restore();
  }

  function drawReed(reed, index, time, still) {
    const rising = still ? 1 : smooth((time - reed.delay) / 0.93);
    const falling = still ? 0 : smooth((time - RETRACT_AT - (0.15 - reed.delay * 0.5)) / 0.84);
    const growth = rising * (1 - falling);
    if (growth <= 0) return;

    const stir = still ? 0 : Math.sin(time * 2.7 + index * 0.81) * growth * 2.8;
    const lean = reed.lean + stir;
    const point = (at) => ({ x: reed.root + lean * (0.34 * at + 0.66 * at * at), y: -reed.height * at });
    const tip = point(growth);
    const color = palette['reed-' + reed.tone];
    const stemInk = scene.createLinearGradient(0, 0, 0, -44);
    stemInk.addColorStop(0, color + '70');
    stemInk.addColorStop(1, color);
    scene.strokeStyle = stemInk;
    scene.lineWidth = reed.plume ? 1.22 : 0.9;
    scene.beginPath();
    scene.moveTo(reed.root, 0);
    scene.quadraticCurveTo(reed.root + lean * 0.17 * growth, tip.y / 2, tip.x, tip.y);
    scene.stroke();

    scene.fillStyle = palette[reed.tone === 'shade' ? 'reed-shade' : 'reed-leaf'];
    reed.leaves.forEach((side, leaf) => {
      const at = 0.55 + leaf * 0.15;
      const opening = smooth((growth - at) / 0.28);
      const branch = point(at);
      if (opening > 0) drawBlade(branch.x, branch.y, (20 + (index % 4) * 3 - leaf * 4) * opening, side);
    });
    if (reed.plume) drawPlume(tip.x, tip.y, reed.plume, lean, smooth((growth - 0.74) / 0.26));
  }

  function drawBird(bird, time) {
    const age = time - bird.delay;
    const progress = age / bird.duration;
    if (progress <= 0 || progress >= 1) return;
    const t = progress * (0.75 + 0.25 * progress);
    const u = 1 - t;
    const [start, first, second, end] = bird.route;
    const x = u ** 3 * start[0] + 3 * u ** 2 * t * first[0] + 3 * u * t ** 2 * second[0] + t ** 3 * end[0];
    const y = u ** 3 * start[1] + 3 * u ** 2 * t * first[1] + 3 * u * t ** 2 * second[1] + t ** 3 * end[1];
    const dx = u ** 2 * (first[0] - start[0]) + 2 * u * t * (second[0] - first[0]) + t ** 2 * (end[0] - second[0]);
    const dy = u ** 2 * (first[1] - start[1]) + 2 * u * t * (second[1] - first[1]) + t ** 2 * (end[1] - second[1]);
    const glide = bird.tone === 'blue' ? smooth((progress - 0.36) / 0.14) : 0;
    const stroke = mix(Math.sin(age * bird.rate * 2 * Math.PI), 0.12, glide);
    const size = bird.size * mix(0.86, 0.62, progress);
    scene.save();
    scene.translate(x, y + stroke * 1.4);
    scene.rotate(Math.atan2(dy, dx));
    scene.scale(size, size);
    scene.globalAlpha = smooth(progress / 0.10) * (1 - smooth((progress - 0.68) / 0.32));
    scene.fillStyle = palette['bird-' + bird.tone];

    const farWing = -bird.span * (0.60 + stroke * 0.45);
    const nearWing = bird.span * (0.40 - stroke * 0.70);
    scene.beginPath();
    scene.moveTo(2, -1);
    scene.quadraticCurveTo(-2, farWing * 0.84, -bird.sweep, farWing);
    scene.quadraticCurveTo(-bird.sweep + 1, farWing * 0.28, -5, 1);
    scene.fill();
    scene.fill(bird.body);
    scene.fillStyle = palette['bird-cream'];
    scene.beginPath();
    scene.moveTo(3, 0);
    scene.quadraticCurveTo(0, nearWing * 0.87, -bird.sweep, nearWing);
    scene.quadraticCurveTo(-bird.sweep - 1, nearWing * 0.54, -5, 1);
    scene.fill();
    scene.restore();
  }

  function play(trigger) {
    ensureCanvas();
    if (frame || !scene) return;
    activeTrigger = trigger;
    readPalette(trigger);
    canvas.hidden = false;
    const birds = getBirds();
    const start = performance.now();
    let width = 0;
    let height = 0;

    function paint(now) {
      const elapsed = (now - start) / 1000;
      const still = reduceMotion.matches;
      if (elapsed >= (still ? 2.25 : SCENE_END)) {
        frame = 0;
        activeTrigger = null;
        canvas.hidden = true;
        return;
      }

      const bounds = canvas.getBoundingClientRect();
      if (width !== bounds.width || height !== bounds.height) {
        width = bounds.width;
        height = bounds.height;
        const density = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.ceil(width * density);
        canvas.height = Math.ceil(height * density);
        scene.setTransform(density, 0, 0, density, 0, 0);
        scene.lineCap = 'round';
        scene.lineJoin = 'round';
      }

      const digit = trigger.getBoundingClientRect();
      const size = Math.min(0.88, digit.height / 39);
      const center = digit.left + digit.width / 2 - 8 * size;
      const base = digit.top + digit.height * 0.12;
      scene.clearRect(0, 0, width, height);
      scene.save();
      scene.translate(center, base);
      scene.scale(size, size);
      REEDS.forEach((reed, index) => drawReed(reed, index, elapsed, still));
      if (!still) birds.forEach((bird) => drawBird(bird, elapsed));
      scene.restore();
      frame = requestAnimationFrame(paint);
    }

    frame = requestAnimationFrame(paint);
  }

  function ensureThemeObserver() {
    if (observerStarted || typeof MutationObserver === 'undefined') return;
    observerStarted = true;
    const obs = new MutationObserver(() => {
      if (activeTrigger) readPalette(activeTrigger);
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class', 'data-day-mode'],
    });
  }

  function mount(trigger) {
    if (trigger.dataset.reedbedMounted === '1') return;
    trigger.dataset.reedbedMounted = '1';

    ensureCanvas();
    ensureThemeObserver();

    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') play(trigger);
    });
    trigger.addEventListener('click', () => play(trigger));
  }

  function init(root = document) {
    const list = root.matches?.('.reed-trigger') ? [root] : [...root.querySelectorAll('.reed-trigger')];
    for (const el of list) mount(el);
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['life-list/reedbed'] = {
    init,
    refresh: () => readPalette(activeTrigger),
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

/* ../../widgets/featured-bird/bird-thumbnail/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/featured-bird/bird-thumbnail/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const SIZES = ['small-square', 'landscape', 'portrait', 'large-square'];
  const OLD_SIZES = new Map([
    ['inline', 'small-square'],
    ['compact', 'small-square'],
    ['half', 'landscape'],
    ['regular', 'large-square'],
    ['large', 'large-square'],
    ['full', 'large-square'],
  ]);
  const FITS = ['natural', 'cover'];

  const DEFAULT_EDITOR_HTML = `
    <form class="photo-widget-form" novalidate hidden>
      <div class="photo-dock">
        <fieldset class="photo-dock-sizes" aria-label="Photo size">
          <label title="Small square · 1×1"><input type="radio" name="size" value="small-square" aria-label="Small square · 1×1"><span aria-hidden="true"></span></label>
          <label title="Landscape · 2×1"><input type="radio" name="size" value="landscape" aria-label="Landscape · 2×1"><span aria-hidden="true"></span></label>
          <label title="Portrait · 1×2"><input type="radio" name="size" value="portrait" aria-label="Portrait · 1×2"><span aria-hidden="true"></span></label>
          <label title="Large square · 2×2"><input type="radio" name="size" value="large-square" aria-label="Large square · 2×2"><span aria-hidden="true"></span></label>
        </fieldset>
        <div class="photo-dock-actions">
          <button type="button" data-photo-tool="crop" aria-expanded="false" aria-label="Crop" title="Crop"></button>
          <button type="button" data-photo-tool="details" aria-expanded="false" aria-label="Details" title="Details"></button>
          <button class="photo-dock-done" type="submit" title="Save draft and return to the bird card">Done</button>
        </div>
      </div>
      <section class="photo-dock-panel" data-photo-panel="crop" aria-label="Crop photo" hidden>
        <fieldset class="photo-dock-fit" aria-label="Fit">
          <label><input type="radio" name="fit" value="cover"> Fill frame</label>
          <label><input type="radio" name="fit" value="natural"> Whole photo</label>
        </fieldset>
        <fieldset class="photo-dock-focus" data-photo-focus hidden>
          <legend>Drag the photo in the text to reframe it.</legend>
          <label>Horizontal <input type="range" name="x" min="0" max="100" value="50"></label>
          <label>Vertical <input type="range" name="y" min="0" max="100" value="50"></label>
        </fieldset>
        <p class="photo-dock-hint" data-photo-crop-match hidden>This frame already matches the photo.</p>
      </section>
      <section class="photo-dock-panel photo-dock-details" data-photo-panel="details" aria-label="Photo details" hidden>
        <label>Photo link <input type="url" name="link" placeholder="https://…"></label>
        <label>Caption <input type="text" name="caption" maxlength="140"></label>
        <label>Alt text <input type="text" name="alt" maxlength="240" required></label>
        <label class="photo-dock-file">Replace photo <input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
      </section>
      <p class="photo-dock-status" role="status" data-photo-status></p>
    </form>
  `;

  function getEditorTemplate() {
    let tpl = document.getElementById('photo-widget-editor-template');
    if (tpl && tpl.content?.firstElementChild) return tpl;
    tpl = document.createElement('template');
    tpl.id = 'photo-widget-editor-template';
    tpl.innerHTML = DEFAULT_EDITOR_HTML.trim();
    document.body.appendChild(tpl);
    return tpl;
  }

  function photoLink(value) {
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
    } catch {
      // Empty or incomplete URL
    }
    return '';
  }

  function cropPosition(value) {
    return Math.round(Math.max(0, Math.min(100, value)));
  }

  function loadDraft(key, defaults) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (!saved) return defaults;
      const size = OLD_SIZES.get(saved.size) ?? saved.size;
      const customPhoto = typeof saved.src === 'string'
        && saved.src.startsWith('data:image/webp;base64,')
        && Number.isInteger(saved.width) && saved.width > 0
        && Number.isInteger(saved.height) && saved.height > 0;
      return {
        ...defaults,
        size: SIZES.includes(size) ? size : defaults.size,
        fit: FITS.includes(saved.fit) ? saved.fit : defaults.fit,
        x: Number.isFinite(saved.x) ? cropPosition(saved.x) : defaults.x,
        y: Number.isFinite(saved.y) ? cropPosition(saved.y) : defaults.y,
        alt: typeof saved.alt === 'string' ? saved.alt.trim() || defaults.alt : defaults.alt,
        caption: typeof saved.caption === 'string' ? saved.caption : defaults.caption,
        link: photoLink(saved.link),
        ...(customPhoto && { src: saved.src, width: saved.width, height: saved.height }),
      };
    } catch {
      return defaults;
    }
  }

  async function preparePhoto(file) {
    if (file.size > 15 * 1024 * 1024) throw new Error('Choose a photo under 15 MB.');
    const source = await createImageBitmap(file);
    try {
      const scale = Math.min(1, 1440 / Math.max(source.width, source.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(source.width * scale));
      canvas.height = Math.max(1, Math.round(source.height * scale));
      canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
      const src = canvas.toDataURL('image/webp', 0.86);
      if (!src.startsWith('data:image/webp;base64,')) throw new Error('This browser can’t prepare the photo.');
      return { src, width: canvas.width, height: canvas.height };
    } finally {
      source.close();
    }
  }

  let active = null;
  let editGlobalsBound = false;
  let layoutObserver = null;
  let widgetCounter = 0;

  function selectPhoto(session) {
    if (session === active) return true;
    if (active && !active.save()) return false;
    active?.hide();
    active = session;
    active.show();
    if (active.widget.id) {
      history.replaceState(null, '', `#${active.widget.id}`);
    }
    return true;
  }

  function refreshActive() {
    if (active) active.refresh();
  }

  function bindEditGlobals() {
    if (editGlobalsBound) return;
    editGlobalsBound = true;
    if (typeof ResizeObserver !== 'undefined') {
      layoutObserver = new ResizeObserver(refreshActive);
    }
    window.addEventListener('resize', refreshActive);
    window.addEventListener('scroll', () => active?.place(), { passive: true });
    window.visualViewport?.addEventListener('resize', refreshActive);
    window.visualViewport?.addEventListener('scroll', () => active?.place(), { passive: true });
    document.addEventListener('pointerdown', (event) => active?.dismissPanel(event.target));
    document.fonts?.ready.then(refreshActive);
  }

  function setupPhoto(widget, editor) {
    if (widget.dataset.birdThumbnailMounted === '1') return null;
    widget.dataset.birdThumbnailMounted = '1';

    const frame = widget.querySelector('[data-photo-frame]');
    const image = frame?.querySelector('img');
    if (!frame || !image) return null;

    if (!widget.id) {
      widgetCounter += 1;
      widget.id = `photo-widget-${widgetCounter}`;
    }

    const form = editor?.content.firstElementChild.cloneNode(true);
    const details = widget.dataset.photoDetails ? document.getElementById(widget.dataset.photoDetails) : null;
    const meta = details?.querySelector('[data-photo-meta]');
    const caption = meta?.querySelector('[data-photo-caption]');
    const credit = meta?.querySelector('[data-photo-credit]');
    const key = `birder-image-widget.v1.${location.pathname}.${widget.id}`;
    const original = {
      size: widget.dataset.photoSize || 'small-square',
      fit: widget.dataset.photoFit || 'cover',
      x: 50,
      y: 50,
      src: image.getAttribute('src'),
      width: Number(image.getAttribute('width')) || image.naturalWidth || 960,
      height: Number(image.getAttribute('height')) || image.naturalHeight || 960,
      alt: image.alt,
      caption: caption?.textContent.trim() ?? '',
      link: frame.getAttribute('href') || '',
    };
    const draft = { ...loadDraft(key, original) };
    let drag;

    function renderCrop() {
      widget.style.setProperty('--photo-x', `${draft.x}%`);
      widget.style.setProperty('--photo-y', `${draft.y}%`);
    }

    function render() {
      widget.dataset.photoSize = draft.size;
      widget.dataset.photoFit = draft.fit;
      if (image.getAttribute('src') !== draft.src) {
        image.width = draft.width;
        image.height = draft.height;
        image.src = draft.src;
      }
      image.alt = draft.alt;
      if (caption) {
        caption.textContent = draft.caption;
        caption.hidden = !draft.caption;
      }
      if (credit) credit.hidden = draft.src !== original.src;
      if (meta) meta.hidden = (!caption || caption.hidden) && (!credit || credit.hidden);
      if (draft.link && !editor) {
        frame.href = draft.link;
        frame.target = '_blank';
        frame.rel = 'noopener';
      } else {
        frame.removeAttribute('href');
      }
      renderCrop();
    }

    render();
    if (!form) return null;

    const name = widget.querySelector('.photo-widget-name')?.textContent || 'bird';
    const formId = `${widget.id}-editor`;
    form.id = formId;
    form.setAttribute('aria-label', `Edit ${name} photo`);
    widget.dataset.photoSelectable = '';
    frame.tabIndex = 0;
    frame.setAttribute('role', 'button');
    frame.setAttribute('aria-label', `Edit ${name} photo`);
    frame.setAttribute('aria-controls', formId);
    frame.setAttribute('aria-pressed', 'false');

    const preview = new URL(location.href);
    preview.searchParams.delete('edit-photo');
    preview.hash = widget.id;
    (widget.closest('.paragraph') || document.body).append(form);

    const { size, fit, photo, alt, x, y, link, caption: captionInput } = form.elements;
    const focus = form.querySelector('[data-photo-focus]');
    const cropMatch = form.querySelector('[data-photo-crop-match]');
    const status = form.querySelector('[data-photo-status]');
    const dock = form.querySelector('.photo-dock');
    const done = form.querySelector('[type=submit]');
    const tools = [...form.querySelectorAll('[data-photo-tool]')];
    const panels = [...form.querySelectorAll('[data-photo-panel]')];
    let openTool;
    let dirty = false;

    for (const tool of tools) {
      const panel = panels.find((p) => p.dataset.photoPanel === tool.dataset.photoTool);
      panel.id = `${formId}-${panel.dataset.photoPanel}`;
      tool.setAttribute('aria-controls', panel.id);
      tool.addEventListener('click', () => {
        setTool(openTool === tool.dataset.photoTool ? undefined : tool.dataset.photoTool);
      });
    }
    size.value = draft.size;
    fit.value = draft.fit;
    x.value = draft.x;
    y.value = draft.y;
    alt.value = draft.alt;
    captionInput.value = draft.caption;
    link.value = draft.link;

    function place() {
      if (form.hidden) return;
      const gap = 8;
      const clearance = dock.offsetHeight + 2 * gap;
      widget.style.setProperty('--photo-dock-clearance', `${clearance}px`);
      const bounds = frame.getBoundingClientRect();
      const topEdge = window.visualViewport?.offsetTop ?? 0;
      const bottomEdge = topEdge + (window.visualViewport?.height ?? window.innerHeight);
      const offscreen = bounds.bottom <= topEdge || bounds.top >= bottomEdge;
      form.toggleAttribute('data-photo-offscreen', offscreen);
      if (offscreen) return;
      const nameEl = widget.querySelector('.photo-widget-name');
      const anchorBottom = Math.max(bounds.bottom, nameEl ? nameEl.getBoundingClientRect().bottom : bounds.bottom);
      const below = bottomEdge - anchorBottom - 2 * gap;
      const above = bounds.top - topEdge - 2 * gap;
      const panel = panels.find((p) => !p.hidden);
      const baseHeight = dock.offsetHeight + status.offsetHeight + 2;
      const abovePhoto = baseHeight + (panel?.scrollHeight ?? 0) > below && above > below;
      form.classList.toggle('photo-dock-above', abovePhoto);
      form.style.setProperty('--dock-panel-room', `${Math.max(0, (abovePhoto ? above : below) - baseHeight)}px`);
      const centered = bounds.left + (bounds.width - form.offsetWidth) / 2;
      const left = Math.max(gap, Math.min(centered, window.innerWidth - form.offsetWidth - gap));
      const top = abovePhoto ? bounds.top - gap - form.offsetHeight : anchorBottom + gap;
      form.style.setProperty('--dock-left', `${left}px`);
      form.style.setProperty('--dock-top', `${top}px`);
    }

    function cropOverflow() {
      const { width, height } = image.getBoundingClientRect();
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      return { overflowX: image.naturalWidth * scale - width, overflowY: image.naturalHeight * scale - height };
    }

    function updateCropTool() {
      const editingCrop = openTool === 'crop' && draft.fit === 'cover';
      const { overflowX, overflowY } = editingCrop && image.naturalWidth ? cropOverflow() : { overflowX: 0, overflowY: 0 };
      x.disabled = overflowX <= 0.5;
      y.disabled = overflowY <= 0.5;
      const canReframe = editingCrop && (!x.disabled || !y.disabled);
      widget.toggleAttribute('data-photo-cropping', canReframe);
      focus.hidden = !canReframe;
      cropMatch.hidden = !editingCrop || !image.naturalWidth || canReframe;
    }

    function setTool(tool) {
      openTool = tool;
      for (const button of tools) button.setAttribute('aria-expanded', String(button.dataset.photoTool === tool));
      for (const panel of panels) panel.hidden = panel.dataset.photoPanel !== tool;
      updateCropTool();
      place();
    }

    function updateDraft() {
      draft.size = size.value;
      draft.fit = fit.value;
      draft.x = x.valueAsNumber;
      draft.y = y.valueAsNumber;
      draft.alt = alt.value.trim();
      draft.caption = captionInput.value.trim();
      draft.link = photoLink(link.value.trim());
      alt.setCustomValidity(alt.value && !draft.alt ? 'Describe the photo in a few words.' : '');
      link.setCustomValidity(link.value && !draft.link ? 'Enter a link starting with https:// or http://.' : '');
      dirty = true;
      status.textContent = '';
      render();
      updateCropTool();
      place();
    }

    form.addEventListener('input', (event) => {
      if (event.target !== photo) updateDraft();
    });
    photo.addEventListener('change', async () => {
      const file = photo.files[0];
      if (!file) return;
      photo.disabled = done.disabled = true;
      status.textContent = 'Preparing photo…';
      place();
      try {
        Object.assign(draft, await preparePhoto(file));
        alt.value = captionInput.value = link.value = '';
        x.value = y.value = 50;
        updateDraft();
        status.textContent = 'Photo replaced in preview.';
        alt.focus({ preventScroll: true });
      } catch (error) {
        status.textContent = error.name === 'Error' ? error.message : 'Couldn’t read that photo. Choose a JPEG, PNG or WebP.';
      } finally {
        photo.value = '';
        photo.disabled = done.disabled = false;
        place();
      }
    });

    function save() {
      if (done.disabled) return false;
      if (!dirty) return true;
      if (!form.checkValidity()) {
        setTool('details');
        form.reportValidity();
        return false;
      }
      try {
        localStorage.setItem(key, JSON.stringify(draft));
        dirty = false;
        return true;
      } catch {
        status.textContent = 'Couldn’t save this draft on this device.';
        place();
        return false;
      }
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (save()) location.assign(preview.href);
    });

    const session = {
      widget,
      place,
      save,
      refresh() {
        place();
        updateCropTool();
      },
      dismissPanel(target) {
        if (openTool && !form.contains(target) && !widget.contains(target)) setTool(undefined);
      },
      show() {
        widget.dataset.photoEditing = '';
        frame.setAttribute('aria-pressed', 'true');
        form.hidden = false;
        place();
      },
      hide() {
        form.hidden = true;
        setTool(undefined);
        widget.removeAttribute('data-photo-editing');
        frame.setAttribute('aria-pressed', 'false');
      },
    };

    frame.addEventListener('click', () => selectPhoto(session));
    frame.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (selectPhoto(session)) form.querySelector('[name="size"]:checked')?.focus();
    });
    form.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const previous = openTool;
      setTool(undefined);
      if (previous) tools.find((t) => t.dataset.photoTool === previous)?.focus();
      else frame.focus();
    });
    frame.addEventListener('dragstart', (event) => event.preventDefault());
    image.addEventListener('load', session.refresh);
    frame.addEventListener('pointerdown', (event) => {
      if (!widget.hasAttribute('data-photo-cropping') || !event.isPrimary || event.button !== 0 || !image.naturalWidth) return;
      drag = {
        id: event.pointerId,
        clientX: event.clientX,
        clientY: event.clientY,
        x: draft.x,
        y: draft.y,
        ...cropOverflow(),
      };
      frame.setPointerCapture(event.pointerId);
    });
    frame.addEventListener('pointermove', (event) => {
      if (drag?.id !== event.pointerId) return;
      if (drag.overflowX > 0.5) x.value = cropPosition(drag.x - (100 * (event.clientX - drag.clientX)) / drag.overflowX);
      if (drag.overflowY > 0.5) y.value = cropPosition(drag.y - (100 * (event.clientY - drag.clientY)) / drag.overflowY);
      draft.x = x.valueAsNumber;
      draft.y = y.valueAsNumber;
      dirty = true;
      status.textContent = '';
      renderCrop();
    });
    frame.addEventListener('lostpointercapture', () => {
      drag = undefined;
    });

    layoutObserver?.observe(widget);
    return session;
  }

  function init(root = document) {
    const widgets = root.matches?.('[data-photo-widget]') ? [root] : [...root.querySelectorAll('[data-photo-widget]')];
    if (!widgets.length) return;

    const editMode = new URLSearchParams(location.search).has('edit-photo');
    const editor = editMode ? getEditorTemplate() : null;
    if (editor) bindEditGlobals();

    const sessions = widgets.map((widget) => setupPhoto(widget, editor)).filter(Boolean);
    if (editor && sessions.length && !active) {
      selectPhoto(sessions.find((s) => `#${s.widget.id}` === location.hash) ?? sessions[0]);
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['featured-bird/bird-thumbnail'] = {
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

/* page:08-wetland-caustics */
const root = document.documentElement;
    const themeBtn = document.getElementById('theme-cycle');
    const h1 = document.getElementById('caustic-h1');
    const tides = [
      { id: 'morning', idx: 0, label: '涨潮晨光', theme: 'light' },
      { id: 'ebb',     idx: 1, label: '落潮金滩', theme: 'light' },
      { id: 'moon',    idx: 2, label: '月夜汐潮', theme: 'dark' }
    ];
    let tideIdx = 0;
    let tideMode = 0;

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        tideIdx = (tideIdx + 1) % tides.length;
        const info = tides[tideIdx];
        tideMode = info.idx;
        root.dataset.tide = info.id;
        root.dataset.theme = info.theme;
        themeBtn.textContent = '主题 · ' + info.label;
      });
    }

    // Pointer-reactive Fraunces SOFT & wght optical breathing
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ripples = []; // up to 6 active click ripples { x, y, t }
    let currentTime = 0;

    let h1Raf = 0, pnx = 0.5, pny = 0.5;
    window.addEventListener('pointermove', (e) => {
      if (reduced || e.pointerType !== 'mouse') return;
      pnx = e.clientX / window.innerWidth;
      pny = e.clientY / window.innerHeight;
      if (h1Raf) return;
      h1Raf = requestAnimationFrame(() => {
        h1Raf = 0;
        const soft = (36 + pny * 44).toFixed(0);
        h1.style.fontVariationSettings = `"opsz" 36, "wght" 400, "SOFT" ${soft}, "WONK" 0`;
      });
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, .studio-dock, .studio-sheet')) return;
      ripples.push({ x: e.clientX / window.innerWidth, y: 1 - e.clientY / window.innerHeight, t: currentTime });
      if (ripples.length > 6) ripples.shift();
    });

    // WebGL2 Dual-Layer Voronoi Water Caustics Shader with Interactive Ripples (deferred past FCP)
    function bootCaustics() {
    const canvas = document.getElementById('caustic-canvas');
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: true });

    if (gl) {
      const vs = `#version 300 es
        layout(location=0) in vec2 aPos;
        out vec2 vUv;
        void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

      const fs = `#version 300 es
        precision highp float;
        in vec2 vUv;
        out vec4 fragColor;
        uniform vec2 uRes;
        uniform float uTime;
        uniform int uMode;
        uniform vec3 uRipples[6];
        uniform int uRippleCount;

        vec2 hash2(vec2 p) {
          p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
          return fract(sin(p) * 43758.5453);
        }

        // Voronoi edge distance creates crisp sunlit caustic filaments
        float voronoiCaustic(vec2 x, float t) {
          vec2 n = floor(x);
          vec2 f = fract(x);
          float md1 = 8.0, md2 = 8.0;
          for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j));
              vec2 o = hash2(n + g);
              o = 0.5 + 0.45 * sin(t + 6.2831 * o);
              vec2 r = g + o - f;
              float d = dot(r, r);
              if (d < md1) { md2 = md1; md1 = d; }
              else if (d < md2) { md2 = d; }
            }
          }
          return sqrt(md2) - sqrt(md1);
        }

        void main() {
          float ar = uRes.x / uRes.y;
          vec2 uv = vUv;
          vec2 p = vec2(uv.x * ar, uv.y);

          // Apply interactive click ripples to water UV refraction
          vec2 ripOffset = vec2(0.0);
          float ripHighlight = 0.0;
          for (int i = 0; i < 6; i++) {
            if (i >= uRippleCount) break;
            vec3 rp = uRipples[i];
            float age = uTime - rp.z;
            if (age > 0.0 && age < 4.5) {
              vec2 c = vec2(rp.x * ar, rp.y);
              vec2 dvec = p - c;
              float dist = length(dvec) + 0.0001;
              float radius = age * 0.32;
              float wave = sin((dist - radius) * 46.0) * exp(-abs(dist - radius) * 14.0) * exp(-age * 0.85);
              ripOffset += (dvec / dist) * wave * 0.022;
              ripHighlight += max(0.0, wave) * 0.45;
            }
          }

          vec2 wp = p * 4.4 + ripOffset * 14.0;
          float c1 = voronoiCaustic(wp + vec2(uTime * 0.12, uTime * 0.07), uTime * 0.85);
          float c2 = voronoiCaustic(wp * 1.45 - vec2(uTime * 0.09, -uTime * 0.11), uTime * 0.65 + 2.4);

          float net1 = pow(1.0 - smoothstep(0.0, 0.24, c1), 2.4);
          float net2 = pow(1.0 - smoothstep(0.0, 0.28, c2), 2.2);
          float caustic = clamp(net1 * 0.72 + net2 * 0.48 + ripHighlight, 0.0, 1.0);

          vec3 waterDeep, waterShallow, lightRay;
          if (uMode == 1) {
            // Golden Ebb
            waterDeep    = vec3(0.84, 0.70, 0.56);
            waterShallow = vec3(0.95, 0.87, 0.76);
            lightRay     = vec3(1.00, 0.97, 0.86);
          } else if (uMode == 2) {
            // Moonlit Tide
            waterDeep    = vec3(0.035, 0.09, 0.155);
            waterShallow = vec3(0.075, 0.17, 0.26);
            lightRay     = vec3(0.56, 0.86, 0.95);
          } else {
            // Morning Flood
            waterDeep    = vec3(0.50, 0.80, 0.85);
            waterShallow = vec3(0.79, 0.93, 0.94);
            lightRay     = vec3(0.98, 1.00, 0.99);
          }

          vec3 col = mix(waterDeep, waterShallow, smoothstep(0.0, 1.0, uv.y * 0.85 + 0.15));
          col = mix(col, lightRay, caustic * (uMode == 2 ? 0.42 : 0.62));
          fragColor = vec4(col, 1.0);
        }`;

      function compile(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      }
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      const uRes = gl.getUniformLocation(prog, 'uRes');
      const uTime = gl.getUniformLocation(prog, 'uTime');
      const uMode = gl.getUniformLocation(prog, 'uMode');
      const uRipples = gl.getUniformLocation(prog, 'uRipples[0]');
      const uRippleCount = gl.getUniformLocation(prog, 'uRippleCount');
      const ripArr = new Float32Array(18);

      let _lw = 0, _lh = 0, _lastTs = 0;
      function resize(force = false) {
        const nw = window.innerWidth;
        const nh = Math.max(window.innerHeight, canvas.clientHeight || 0);
        if (!force && _lw && nw === _lw && Math.abs(nh - _lh) < 220) return false;
        _lw = nw; _lh = nh;
        const scale = Math.min(0.55, 920 / Math.max(nw, 1));
        canvas.width = Math.max(1, Math.floor(nw * scale));
        canvas.height = Math.max(1, Math.floor(nh * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
        return true;
      }
      resize(true);
      window.addEventListener('resize', () => { if (resize(false)) { _lastTs = 0; frame(performance.now()); } });

      let rafId = 0;
      let _scrollFreezeUntil = 0;
      const _freezeScroll = () => { _scrollFreezeUntil = performance.now() + 220; };
      window.addEventListener('scroll', _freezeScroll, { passive: true });
      window.addEventListener('touchstart', _freezeScroll, { passive: true });
      window.addEventListener('touchmove', _freezeScroll, { passive: true });
      function frame(ts) {
        if (document.hidden) { rafId = 0; return; }
        if ((ts < _scrollFreezeUntil || ts - _lastTs < 32) && !reduced) { rafId = requestAnimationFrame(frame); return; }
        _lastTs = ts;
        currentTime = reduced ? 0 : ts * 0.001;
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, currentTime);
        gl.uniform1i(uMode, tideMode);
        ripArr.fill(0);
        for (let i = 0; i < ripples.length; i++) {
          ripArr[i * 3] = ripples[i].x;
          ripArr[i * 3 + 1] = ripples[i].y;
          ripArr[i * 3 + 2] = ripples[i].t;
        }
        gl.uniform3fv(uRipples, ripArr);
        gl.uniform1i(uRippleCount, ripples.length);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        rafId = requestAnimationFrame(frame);
      }
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !rafId) rafId = requestAnimationFrame(frame);
      });
      frame(performance.now());
      canvas.classList.add('is-ready');
      rafId = requestAnimationFrame(frame);
    }
    }
    requestAnimationFrame(() => setTimeout(bootCaustics, 0));
