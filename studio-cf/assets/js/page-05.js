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

/* ../../widgets/life-list/checklist-scanner/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/life-list/checklist-scanner/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const DEFAULT_COUNTS = { dark: 210, gray: 33, brown: 61, red: 42, orange: 52, yellow: 94 };
  const TONE_WEIGHTS = [
    ['dark', 210 / 492],
    ['gray', 33 / 492],
    ['brown', 61 / 492],
    ['red', 42 / 492],
    ['orange', 52 / 492],
    ['yellow', 94 / 492],
  ];

  let uidCounter = 0;

  function buildSvgMarkup(uid, displayCount) {
    return `<svg viewBox="0 0 144 100" width="144" height="100" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}-cover" x2="0" y2="1">
          <stop stop-color="var(--cover-top)"/>
          <stop offset="1" stop-color="var(--cover-bottom)"/>
        </linearGradient>
        <linearGradient id="${uid}-light" x2="0" y2="1">
          <stop stop-color="var(--scan-top)"/>
          <stop offset="1" stop-color="var(--scan-bottom)"/>
        </linearGradient>
        <linearGradient id="${uid}-glint-fade" x2="0" y2="1">
          <stop stop-color="white"/>
          <stop offset=".5" stop-color="white" stop-opacity=".83"/>
          <stop offset="1" stop-color="white" stop-opacity=".58"/>
        </linearGradient>
        <mask id="${uid}-glint-depth" maskUnits="userSpaceOnUse" x="20" y="14" width="105" height="70">
          <rect x="20" y="14" width="105" height="70" fill="url(#${uid}-glint-fade)"/>
        </mask>
        <linearGradient id="${uid}-beam-wash" x2="0" y2="1">
          <stop stop-color="var(--scan-glow)" stop-opacity=".76"/>
          <stop offset=".3" stop-color="var(--scan-glow)" stop-opacity=".43"/>
          <stop offset="1" stop-color="var(--scan-glow)" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="${uid}-beam-hotspot" cy=".38">
          <stop stop-color="var(--scan-spark)"/>
          <stop offset=".33" stop-color="var(--scan-spark)" stop-opacity=".72"/>
          <stop offset=".68" stop-color="var(--scan-glow)" stop-opacity=".22"/>
          <stop offset="1" stop-color="var(--scan-glow)" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}-rail" x2="0" y2="1">
          <stop stop-color="var(--scan-bar-highlight)"/>
          <stop offset=".56" stop-color="var(--scan-bar)"/>
          <stop offset="1" stop-color="var(--scan-bar)"/>
        </linearGradient>
        <clipPath id="${uid}-sheet"><rect x="15" y="8" width="114" height="84" rx="9"/></clipPath>
        <clipPath id="${uid}-aperture"><rect class="scan-reveal" x="15" y="78" width="114" height="84"/></clipPath>
        <pattern id="${uid}-tiles" x="20" y="14" width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" rx=".7" fill="var(--scan-empty)" opacity=".3"/>
        </pattern>
      </defs>
      <rect x="15" y="8" width="114" height="84" rx="9" fill="url(#${uid}-cover)"/>
      <text class="scan-count" x="72" y="70" text-anchor="middle" fill="var(--cover-count)">${displayCount}</text>
      <g clip-path="url(#${uid}-sheet)">
        <g clip-path="url(#${uid}-aperture)">
          <rect x="15" y="8" width="114" height="84" fill="url(#${uid}-light)"/>
          <rect x="20" y="14" width="105" height="70" fill="url(#${uid}-tiles)"/>
          <g class="scan-records"></g>
          <g class="scan-glints scan-reflections" fill="var(--scan-spark)" mask="url(#${uid}-glint-depth)"></g>
          <g class="scan-beam">
            <rect x="15" y="79" width="114" height="31" fill="url(#${uid}-beam-wash)"/>
            <rect class="scan-hotspot" x="26" y="77" width="92" height="29" fill="url(#${uid}-beam-hotspot)"/>
          </g>
        </g>
      </g>
      <g class="scan-head">
        <path d="M18 80h108" stroke="var(--scan-edge)" stroke-width="4" opacity=".43" stroke-linecap="round"/>
        <rect x="7" y="75" width="130" height="6" rx="3" fill="url(#${uid}-rail)"/>
        <path d="M12 76h120" stroke="var(--scan-bar-highlight)" stroke-width=".6" stroke-linecap="round" opacity=".64"/>
        <circle cx="129" cy="78.5" r="1.15" fill="var(--scan-edge)"/>
      </g>
    </svg>`;
  }

  function resolveCounts(scan, totalSlots) {
    const hasCustom = scan.dataset.count != null || scan.dataset.max != null;
    if (!hasCustom) return { counts: DEFAULT_COUNTS, displayCount: 492 };

    const recorded = Math.max(0, Number(scan.dataset.count || 492));
    const capacity = Math.max(1, Number(scan.dataset.max || totalSlots));
    const scaledTotal = Math.min(totalSlots, Math.round((recorded / capacity) * totalSlots));
    const counts = {};
    let allocated = 0;
    for (const [tone, ratio] of TONE_WEIGHTS) {
      const n = Math.min(scaledTotal - allocated, Math.round(scaledTotal * ratio));
      counts[tone] = n;
      allocated += n;
    }
    if (allocated < scaledTotal) counts.yellow = (counts.yellow || 0) + (scaledTotal - allocated);
    return { counts, displayCount: recorded };
  }

  function mount(scan) {
    if (scan.dataset.checklistScannerMounted === '1') return;
    scan.dataset.checklistScannerMounted = '1';

    const speciesPerCell = 10;
    const columns = 15;
    const rows = 10;
    const totalSlots = columns * rows * speciesPerCell;
    const pitch = 7;
    const tileSize = 6;
    const { counts, displayCount } = resolveCounts(scan, totalSlots);

    if (!scan.querySelector('svg')) {
      uidCounter += 1;
      scan.innerHTML = buildSvgMarkup(`scan-${uidCounter}`, displayCount);
    } else if (scan.dataset.count != null) {
      const countText = scan.querySelector('.scan-count');
      if (countText) countText.textContent = String(displayCount);
    }

    if (!scan.hasAttribute('aria-pressed')) {
      scan.setAttribute('aria-pressed', 'false');
    }

    const grid = scan.querySelector('.scan-records, #scan-records');
    const glints = scan.querySelector('.scan-glints, #scan-glints');
    if (!grid || !glints) return;

    grid.innerHTML = '';
    glints.innerHTML = '';

    const cellOrder = Array.from({ length: columns * rows }, (_, index) => index);
    let shuffleSeed = cellOrder.length;
    for (let index = cellOrder.length - 1; index > 0; index--) {
      shuffleSeed = (Math.imul(shuffleSeed, 1664525) + 1013904223) >>> 0;
      const swapIndex = shuffleSeed % (index + 1);
      [cellOrder[index], cellOrder[swapIndex]] = [cellOrder[swapIndex], cellOrder[index]];
    }

    let placed = 0;
    for (const [tone, count] of Object.entries(counts)) {
      const end = Math.min(totalSlots, placed + count);
      while (placed < end) {
        const cell = cellOrder[Math.floor(placed / speciesPerCell)];
        const offset = placed % speciesPerCell;
        const portion = Math.min(end - placed, speciesPerCell - offset);
        const tile = document.createElementNS(SVG_NS, 'rect');
        tile.setAttribute('x', String(20 + (cell % columns) * pitch));
        tile.setAttribute('y', String(14 + Math.floor(cell / columns) * pitch + (offset * tileSize) / speciesPerCell));
        tile.setAttribute('width', String(tileSize));
        tile.setAttribute('height', String((portion * tileSize) / speciesPerCell));
        tile.setAttribute('rx', '0.45');
        tile.setAttribute('fill', `var(--bill-${tone})`);
        grid.append(tile);
        placed += portion;
      }
    }

    for (let column = 0; column < columns; column++) {
      for (let row = 0; row < rows; row++) {
        const glint = document.createElementNS(SVG_NS, 'rect');
        glint.setAttribute('class', 'scan-glint');
        glint.setAttribute('x', String(20 + column * pitch));
        glint.setAttribute('y', String(14 + row * pitch));
        glint.setAttribute('width', String(tileSize));
        glint.setAttribute('height', String(tileSize));
        glint.setAttribute('rx', '0.7');
        glint.style.setProperty('--glint-duration', `${1100 + Math.random() * 1050}ms`);
        glint.style.setProperty('--glint-delay', `${-Math.random() * 2150}ms`);
        glint.style.setProperty('--glint-peak', String(0.24 + Math.random() * 0.5));
        glints.append(glint);
      }
    }

    scan.addEventListener('click', () => {
      scan.setAttribute('aria-pressed', String(scan.getAttribute('aria-pressed') === 'false'));
    });
    scan.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') scan.setAttribute('aria-pressed', 'false');
    });
  }

  function init(root = document) {
    const list = root.matches?.('.scan-trigger') ? [root] : [...root.querySelectorAll('.scan-trigger')];
    for (const el of list) mount(el);
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['life-list/checklist-scanner'] = {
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

/* ../../widgets/photo-gallery/contact-roll/component.js */
/* Photo Gallery · Inline 35mm Film Roll (Contact Roll)
 * Supports built-in demo albums via data-album="en-instagram|zh-xhs" and custom JSON
 * albums via data-album-id="<script-id>". Lazily auto-creates #rl-modal in document.body.
 */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/photo-gallery/contact-roll/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const PHOTOS = {
    tern: { src: asset('assets/photos/common-tern.webp'), en: 'Common Tern', zh: '普通燕鸥', placeEn: 'Qiantang Estuary', placeZh: '钱塘江口', exif: '600mm · f/6.3 · 1/3200s' },
    spoonbill: { src: asset('assets/photos/eurasian-spoonbill.webp'), en: 'Eurasian Spoonbill', zh: '白琵鹭', placeEn: 'Hangzhou Bay', placeZh: '杭州湾滩涂', exif: '600mm · f/6.3 · 1/2000s' },
    stilt: { src: asset('assets/photos/black-winged-stilt.webp'), en: 'Black-winged Stilt', zh: '黑翅长脚鹬', placeEn: 'Cixi Salt Marsh', placeZh: '慈溪湿地', exif: '500mm · f/5.6 · 1/2500s' },
    grebe: { src: asset('assets/photos/great-crested-grebe.webp'), en: 'Great Crested Grebe', zh: '凤头䴙䴘', placeEn: 'West Lake Reedbed', placeZh: '西湖芦苇荡', exif: '600mm · f/6.3 · 1/1600s' },
    curlew: { src: asset('assets/photos/eurasian-curlew.webp'), en: 'Eurasian Curlew', zh: '白腰杓鹬', placeEn: 'Rudong Tideflat', placeZh: '如东滩涂', exif: '600mm · f/6.3 · 1/4000s' },
    godwit: { src: asset('assets/photos/bar-tailed-godwit.webp'), en: 'Bar-tailed Godwit', zh: '斑尾塍鹬', placeEn: 'Yalu River Coast', placeZh: '鸭绿江口', exif: '600mm · f/6.3 · 1/2000s' },
    egret: { src: asset('assets/photos/egretta-garzetta.webp'), en: 'Little Egret', zh: '小白鹭', placeEn: 'Xixi Canal', placeZh: '西溪湿地', exif: '400mm · f/5.6 · 1/1250s' },
    mandarin: { src: asset('assets/photos/mandarin-duck.webp'), en: 'Mandarin Duck', zh: '鸳鸯', placeEn: 'West Lake Autumn', placeZh: '西湖秋水', exif: '400mm · f/4.0 · 1/1000s' },
    hoopoe: { src: asset('assets/photos/hoopoe.webp'), en: 'Eurasian Hoopoe', zh: '戴胜', placeEn: 'Botanical Lawn', placeZh: '植物园草坪', exif: '500mm · f/5.6 · 1/2000s' },
    crane: { src: asset('assets/photos/red-crowned-crane.webp'), en: 'Red-crowned Crane', zh: '丹顶鹤', placeEn: 'Yancheng Winter', placeZh: '盐城越冬地', exif: '600mm · f/6.3 · 1/1600s' },
  };

  function buildDemoAlbum(def) {
    const isZh = def.lang === 'zh';
    return {
      label: isZh ? '精选胶片条' : 'Featured photo roll',
      total: def.total,
      tailTop: def.tailTop,
      tailSub: def.tailSub,
      cta: def.cta,
      url: def.url,
      items: def.keys.map((key) => {
        const p = PHOTOS[key];
        return {
          src: p.src,
          name: isZh ? p.zh : p.en,
          place: isZh ? p.placeZh : p.placeEn,
          exif: p.exif,
        };
      }),
    };
  }

  const DEMO_ALBUMS = {
    'en-instagram': buildDemoAlbum({
      lang: 'en',
      total: 1240,
      tailTop: '+1,232',
      tailSub: 'Instagram ↗',
      cta: 'All 1,240 on Instagram ↗',
      url: 'https://www.instagram.com/',
      keys: ['tern', 'spoonbill', 'stilt', 'grebe', 'curlew', 'godwit', 'egret', 'mandarin'],
    }),
    'zh-xhs': buildDemoAlbum({
      lang: 'zh',
      total: 386,
      tailTop: '+378',
      tailSub: '小红书 ↗',
      cta: '去小红书看全部 386 张 ↗',
      url: 'https://www.xiaohongshu.com/',
      keys: ['mandarin', 'hoopoe', 'crane', 'egret', 'spoonbill', 'stilt', 'grebe', 'tern'],
    }),
  };

  let modalUi = null;
  let activeAlbum = null;
  let activeIndex = 0;
  let lastTrigger = null;

  function ensureModal() {
    if (modalUi) return modalUi;

    let modal = document.getElementById('rl-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'rl-modal';
      modal.id = 'rl-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Film frame viewer');
      modal.hidden = true;
      modal.innerHTML = `
        <div class="rl-backdrop" data-action="close"></div>
        <div class="rl-dialog">
          <header class="rl-top">
            <span class="rl-frame-no" id="rl-frame-no"></span>
            <div class="rl-top-right">
              <a class="rl-ext" id="rl-ext" target="_blank" rel="noopener"></a>
              <button type="button" class="rl-close" data-action="close" aria-label="Close">✕</button>
            </div>
          </header>
          <div class="rl-stage" id="rl-stage">
            <button type="button" class="rl-nav" id="rl-prev" aria-label="Previous frame">‹</button>
            <figure class="rl-figure">
              <img id="rl-img" alt="">
              <figcaption class="rl-cap">
                <div>
                  <strong id="rl-name"></strong>
                  <span id="rl-place"></span>
                </div>
                <code id="rl-exif"></code>
              </figcaption>
            </figure>
            <button type="button" class="rl-nav" id="rl-next" aria-label="Next frame">›</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    modalUi = {
      modal,
      frameNoEl: document.getElementById('rl-frame-no'),
      extEl: document.getElementById('rl-ext'),
      imgEl: document.getElementById('rl-img'),
      nameEl: document.getElementById('rl-name'),
      placeEl: document.getElementById('rl-place'),
      exifEl: document.getElementById('rl-exif'),
      stageEl: document.getElementById('rl-stage'),
      prevBtn: document.getElementById('rl-prev'),
      nextBtn: document.getElementById('rl-next'),
    };

    modalUi.prevBtn?.addEventListener('click', () => showFrame(activeIndex - 1));
    modalUi.nextBtn?.addEventListener('click', () => showFrame(activeIndex + 1));
    modal.querySelectorAll('[data-action="close"]').forEach((el) => el.addEventListener('click', closeModal));

    let sx = 0;
    modalUi.stageEl?.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') sx = e.clientX; });
    modalUi.stageEl?.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse' || !sx) return;
      const dx = e.clientX - sx;
      sx = 0;
      if (Math.abs(dx) > 40) showFrame(activeIndex + (dx < 0 ? 1 : -1));
    });

    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowRight') showFrame(activeIndex + 1);
      else if (e.key === 'ArrowLeft') showFrame(activeIndex - 1);
    });

    return modalUi;
  }

  function showFrame(idx) {
    if (!activeAlbum || !modalUi) return;
    const len = activeAlbum.items.length;
    if (!len) return;
    activeIndex = ((idx % len) + len) % len;
    const p = activeAlbum.items[activeIndex];
    modalUi.imgEl.src = p.src;
    modalUi.imgEl.alt = p.name || '';
    modalUi.nameEl.textContent = p.name || '';
    modalUi.placeEl.textContent = p.place || '';
    modalUi.exifEl.textContent = p.exif || '';
    const totalSuffix = activeAlbum.total
      ? `  ·  ${typeof activeAlbum.total === 'number' ? activeAlbum.total.toLocaleString() : activeAlbum.total} TOTAL`
      : '';
    modalUi.frameNoEl.textContent = `FRAME ${String(activeIndex + 1).padStart(2, '0')} / ${String(len).padStart(2, '0')}${totalSuffix}`;
  }

  function openModal(album, idx, trigger) {
    const ui = ensureModal();
    activeAlbum = album;
    lastTrigger = trigger;
    if (album.url) {
      ui.extEl.hidden = false;
      ui.extEl.textContent = album.cta || '查看完整相册 ↗';
      ui.extEl.href = album.url;
    } else {
      ui.extEl.hidden = true;
    }
    showFrame(idx);
    ui.modal.hidden = false;
    requestAnimationFrame(() => ui.modal.classList.add('is-open'));
  }

  function closeModal() {
    if (!modalUi || modalUi.modal.hidden) return;
    const { modal } = modalUi;
    modal.classList.remove('is-open');
    setTimeout(() => {
      modal.hidden = true;
      lastTrigger?.focus?.();
    }, 200);
  }

  function resolveAlbum(el) {
    if (el.dataset.albumId) {
      const dataEl = document.getElementById(el.dataset.albumId);
      if (!dataEl) return null;
      try {
        const parsed = JSON.parse(dataEl.textContent);
        return parsed && Array.isArray(parsed.items) ? parsed : null;
      } catch (_) {
        return null;
      }
    }
    if (el.dataset.album) {
      return DEMO_ALBUMS[el.dataset.album] || null;
    }
    return null;
  }

  function mountRoll(el) {
    if (el.dataset.contactRollMounted === '1') return;
    const album = resolveAlbum(el);
    if (!album) return;
    el.dataset.contactRollMounted = '1';

    const track = document.createElement('span');
    track.className = 'pg-roll__track';
    track.setAttribute('role', 'region');
    track.setAttribute('aria-label', album.label || 'Featured photo roll');

    let down = false;
    let startX = 0;
    let startScroll = 0;
    let dragged = false;

    album.items.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pg-frame';
      btn.setAttribute('aria-label', p.name || `Frame ${idx + 1}`);
      const img = document.createElement('img');
      img.src = p.src;
      img.alt = p.name || '';
      img.draggable = false;
      img.decoding = 'async';
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        if (dragged) return;
        openModal(album, idx, btn);
      });
      track.appendChild(btn);
    });

    if (album.url) {
      const tail = document.createElement('a');
      tail.className = 'pg-frame pg-frame--tail';
      tail.href = album.url;
      tail.target = '_blank';
      tail.rel = 'noopener';
      tail.innerHTML = `<strong>${album.tailTop || 'MORE'}</strong><span>${album.tailSub || '相册 ↗'}</span>`;
      track.appendChild(tail);
    }

    const fade = document.createElement('span');
    fade.className = 'pg-roll__fade';
    fade.setAttribute('aria-hidden', 'true');

    el.replaceChildren(track, fade);

    const syncFade = () => {
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      el.classList.toggle('is-at-end', atEnd);
    };
    track.addEventListener('scroll', syncFade, { passive: true });
    syncFade();

    track.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const prev = track.scrollLeft;
        track.scrollLeft += e.deltaY;
        if (track.scrollLeft !== prev) e.preventDefault();
      }
    }, { passive: false });

    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) {
        dragged = true;
        track.classList.add('is-dragging');
        track.scrollLeft = startScroll - dx;
      }
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      track.classList.remove('is-dragging');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setTimeout(() => { dragged = false; }, 0);
    };

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true;
      dragged = false;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  }

  function init(root = document) {
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
    scope.querySelectorAll('.pg-roll[data-album], .pg-roll[data-album-id]').forEach(mountRoll);
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['photo-gallery/contact-roll'] = {
    init,
    baseUrl: BASE_URL.href,
    closeModal,
  };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../widgets/social-media/inline-logo-hover/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/social-media/inline-logo-hover/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);

  let preview = null;
  let previewImage = null;
  let cursor = null;
  let activeLink;
  let pointer;
  let globalsMounted = false;

  function ensureOverlays() {
    if (!preview) {
      preview = document.querySelector('.logo-preview');
      if (!preview) {
        preview = document.createElement('div');
        preview.className = 'logo-preview';
        preview.setAttribute('aria-hidden', 'true');
        preview.hidden = true;
        preview.innerHTML = '<img alt="">';
        document.body.appendChild(preview);
      }
      previewImage = preview.querySelector('img');
    }
    if (!cursor) {
      cursor = document.querySelector('.hover-cursor');
      if (!cursor) {
        cursor = document.createElement('span');
        cursor.className = 'hover-cursor';
        cursor.setAttribute('aria-hidden', 'true');
        cursor.hidden = true;
        document.body.appendChild(cursor);
      }
    }
  }

  function ensureTicker(link) {
    const customLabel = link.dataset.actionLabel?.trim();
    let action = link.querySelector('.social-action');
    if (!action) {
      action = document.createElement('span');
      action.className = 'social-action';
      action.setAttribute('aria-hidden', 'true');
      link.appendChild(action);
    }
    let ticker = action.querySelector('.social-ticker');
    if (!ticker || customLabel) {
      const label = customLabel || 'Open link';
      if (!ticker) {
        ticker = document.createElement('span');
        ticker.className = 'social-ticker';
        action.appendChild(ticker);
      }
      ticker.innerHTML = '';
      for (let i = 0; i < 4; i += 1) {
        const span = document.createElement('span');
        span.textContent = label;
        ticker.appendChild(span);
      }
    }
  }

  function placePreview() {
    if (!activeLink || !preview || !cursor) return;
    const anchor = activeLink.getBoundingClientRect();
    const x = pointer?.x ?? (anchor.left + anchor.width / 2);
    const top = pointer?.y ?? anchor.top;
    const width = preview.offsetWidth;
    const height = preview.offsetHeight;
    const margin = 8;
    const gap = 28;
    const left = Math.max(margin, Math.min(x - width / 2, window.innerWidth - width - margin));
    const y = Math.max(margin, Math.min(top - height - gap, window.innerHeight - height - margin));
    preview.style.left = `${left}px`;
    preview.style.top = `${y}px`;
    if (pointer) {
      cursor.style.left = `${pointer.x}px`;
      cursor.style.top = `${pointer.y}px`;
    }
  }

  function hidePreview() {
    if (!activeLink) return;
    delete activeLink.dataset.preview;
    activeLink = undefined;
    pointer = undefined;
    if (preview) preview.hidden = true;
    if (cursor) cursor.hidden = true;
  }

  function showPreview(link, event) {
    ensureOverlays();
    if (link !== activeLink) {
      hidePreview();
      activeLink = link;
      const srcImg = link.querySelector('img');
      if (srcImg && previewImage) previewImage.src = srcImg.src;
      preview.hidden = false;
    }
    const mode = event ? 'pointer' : 'keyboard';
    if (link.dataset.preview !== mode) {
      link.dataset.preview = mode;
      cursor.hidden = mode === 'keyboard';
    }
    pointer = event && { x: event.clientX, y: event.clientY };
    placePreview();
  }

  function bindGlobals() {
    if (globalsMounted) return;
    globalsMounted = true;

    window.addEventListener('resize', () => {
      if (activeLink) placePreview();
    });
    window.addEventListener('scroll', () => {
      if (!activeLink) return;
      if (pointer) hidePreview();
      else placePreview();
    }, { passive: true });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') hidePreview();
    });
  }

  function init(root = document) {
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
    const links = [...scope.querySelectorAll('.social-link')];
    if (!links.length) return;

    ensureOverlays();
    bindGlobals();

    for (const link of links) {
      if (link.dataset.logoHoverMounted === '1') continue;
      link.dataset.logoHoverMounted = '1';
      ensureTicker(link);

      link.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') showPreview(link, event);
      });
      link.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'mouse' && link === activeLink) showPreview(link, event);
      });
      link.addEventListener('pointerleave', () => {
        if (link !== activeLink) return;
        if (link.matches(':focus-visible')) showPreview(link);
        else hidePreview();
      });
      link.addEventListener('focus', () => {
        if (link.matches(':focus-visible')) showPreview(link);
      });
      link.addEventListener('blur', () => {
        if (link === activeLink && !pointer) hidePreview();
      });
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['social-media/inline-logo-hover'] = {
    init,
    hide: hidePreview,
    baseUrl: BASE_URL.href,
  };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* page:05-swiss-grid */
const root = document.documentElement;
    const themeBtn = document.getElementById('theme-cycle');
    const pals = [
      { id: 'cream', label: '奶油纸', theme: 'light' },
      { id: 'orange', label: '国际橙', theme: 'light' },
      { id: 'black', label: '信号黑', theme: 'dark' }
    ];
    let palIdx = 0;

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        palIdx = (palIdx + 1) % pals.length;
        const p = pals[palIdx];
        root.dataset.swissPalette = p.id;
        root.dataset.theme = p.theme;
        themeBtn.textContent = '主题 · ' + p.label;
      });
    }
