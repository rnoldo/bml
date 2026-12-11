/* ../../widgets/birding-years/gold-number/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/birding-years/gold-number/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const CURRENT_YEAR = new Date().getFullYear();

  const SPARKLE_POSITIONS = [
    { left: '84%', top: '12%', size: 15, delay: 0 },
    { left: '12%', top: '26%', size: 12, delay: 320 },
    { left: '72%', top: '76%', size: 11, delay: 620 },
    { left: '36%', top: '8%', size: 10, delay: 900 },
  ];

  const SPARKLE_POSITIONS_MULTI = [
    { left: '94%', top: '10%', size: 15, delay: 0 },
    { left: '6%', top: '22%', size: 12, delay: 260 },
    { left: '54%', top: '8%', size: 13, delay: 520 },
    { left: '34%', top: '82%', size: 11, delay: 780 },
    { left: '78%', top: '78%', size: 12, delay: 1020 },
  ];

  let globalsBound = false;

  function sparkleMarkup(multiDigit) {
    const points = multiDigit ? SPARKLE_POSITIONS_MULTI : SPARKLE_POSITIONS;
    return points.map((p) => `
      <svg class="gold-spark" viewBox="-12 -12 24 24" aria-hidden="true"
        style="left:${p.left};top:${p.top};--spark-size:${p.size}px;--spark-delay:${p.delay}ms">
        <path d="M0 -11 Q0.6 -0.6 11 0 Q0.6 0.6 0 11 Q-0.6 0.6 -11 0 Q-0.6 -0.6 0 -11 Z"
          fill="#fffef4" stroke="#e2ad28" stroke-width="0.9"/>
      </svg>
    `).join('');
  }

  function renderGoldNumber(button) {
    const sinceYear = Number(button.dataset.since || 2018);
    const years = Math.max(1, CURRENT_YEAR - sinceYear);
    const displayMode = button.dataset.display || 'years';
    const valueText = displayMode === 'since' ? String(sinceYear) : String(years);
    const tipText = button.dataset.tip || (displayMode === 'since'
      ? `鸟龄 ${years} 年 · ${sinceYear}–${CURRENT_YEAR}`
      : `since ${sinceYear} · ${years} yrs`);

    button.setAttribute(
      'aria-label',
      displayMode === 'since'
        ? `Birding since ${sinceYear} (${years} years)`
        : `${years} birding years (since ${sinceYear})`
    );

    const digitsHtml = [...valueText].map((ch) => `
      <img class="gold-digit inline-portfolio-img" width="160" height="240" src="${asset(`assets/digits/${ch}.webp`)}" alt="" draggable="false" decoding="async">
    `).join('');

    button.innerHTML = `
      <span class="gold-digits" data-len="${valueText.length}" aria-hidden="true">${digitsHtml}</span>
      <span class="gold-sparkles" aria-hidden="true">${sparkleMarkup(valueText.length > 2)}</span>
      <span class="gold-tooltip">${tipText}</span>
    `;
  }

  function closeAll() {
    for (const el of document.querySelectorAll('.gold-years[aria-expanded="true"]')) {
      el.setAttribute('aria-expanded', 'false');
    }
  }

  function bindGlobals() {
    if (globalsBound) return;
    globalsBound = true;

    document.addEventListener('click', (event) => {
      if (!event.target.closest?.('.gold-years')) closeAll();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeAll();
    });
  }

  function getTargets(root = document) {
    return root.matches?.('.gold-years') ? [root] : [...root.querySelectorAll('.gold-years')];
  }

  function refresh(root = document) {
    for (const el of getTargets(root)) {
      el.setAttribute('aria-expanded', 'false');
      renderGoldNumber(el);
    }
  }

  function init(root = document) {
    bindGlobals();
    for (const el of getTargets(root)) {
      renderGoldNumber(el);
      if (el.dataset.goldNumberMounted === '1') continue;
      el.dataset.goldNumberMounted = '1';
      if (!el.hasAttribute('aria-expanded')) {
        el.setAttribute('aria-expanded', 'false');
      }

      el.addEventListener('click', (event) => {
        event.stopPropagation();
        const wasOpen = el.getAttribute('aria-expanded') === 'true';
        closeAll();
        el.setAttribute('aria-expanded', String(!wasOpen));
        el.dataset.spark = 'true';
        clearTimeout(el._sparkTimer);
        el._sparkTimer = setTimeout(() => delete el.dataset.spark, 1300);
      });
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['birding-years/gold-number'] = { init, refresh, baseUrl: BASE_URL.href };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../widgets/birding-footprint/migration-track/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/birding-footprint/migration-track/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  let geoPromise = null;
  function ensureGeoBasemap() {
    if (window.GEO_BASEMAP) return Promise.resolve(window.GEO_BASEMAP);
    if (!geoPromise) {
      geoPromise = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = asset('geo-basemap.js');
        script.async = true;
        script.onload = () => resolve(window.GEO_BASEMAP || { world: [], china: [], diaoyu: [], nanhai: null });
        script.onerror = () => resolve({ world: [], china: [], diaoyu: [], nanhai: null });
        document.head.appendChild(script);
      });
    }
    return geoPromise;
  }

  const PRESETS = {
    classic: {
      china: [
        { lon: 120.15, lat: 30.27 }, // 杭州
        { lon: 102.71, lat: 25.04 }, // 昆明
        { lon: 100.19, lat: 36.88 }, // 青海湖
        { lon: 87.62, lat: 43.82 },  // 乌鲁木齐
        { lon: 116.40, lat: 39.90 }, // 北京
        { lon: 124.22, lat: 47.20 }, // 扎龙
      ],
      world: [
        { lon: 108.94, lat: 34.26 }, // 秦岭 / 西安
        { lon: 138.60, lat: -25.50 }, // 澳洲内陆
        { lon: 36.82, lat: -1.29 },  // 东非 / 内罗毕
        { lon: 11.58, lat: 48.14 },  // 中欧
        { lon: -99.08, lat: 40.70 }, // 北美 / 普拉特河
        { lon: -57.00, lat: -17.50 }, // 南美 / 潘塔纳尔
      ],
    },
    grand: {
      china: [
        { lon: 120.15, lat: 30.27 }, // 杭州
        { lon: 116.20, lat: 29.15 }, // 鄱阳湖
        { lon: 110.29, lat: 25.27 }, // 桂林
        { lon: 102.71, lat: 25.04 }, // 昆明
        { lon: 104.07, lat: 30.67 }, // 成都
        { lon: 100.19, lat: 36.88 }, // 青海湖
        { lon: 87.62, lat: 43.82 },  // 乌鲁木齐
        { lon: 116.40, lat: 39.90 }, // 北京
        { lon: 124.22, lat: 47.20 }, // 扎龙
      ],
      world: [
        { lon: 108.94, lat: 34.26 }, // 秦岭 / 西安
        { lon: 77.52, lat: 27.16 },  // 印度 / 巴拉特普尔
        { lon: 138.60, lat: -25.50 }, // 澳洲内陆
        { lon: 36.82, lat: -1.29 },  // 东非 / 内罗毕
        { lon: 31.50, lat: -24.00 }, // 南非 / 克鲁格
        { lon: 11.58, lat: 48.14 },  // 中欧
        { lon: -113.50, lat: 53.54 }, // 加拿大内陆
        { lon: -99.08, lat: 40.70 }, // 北美 / 普拉特河
        { lon: -57.00, lat: -17.50 }, // 南美 / 潘塔纳尔
      ],
    },
  };

  // Restrained 2-tone palette for frameless silhouette in Dark & Light themes
  const THEMES = {
    dark: {
      landFill: '#e2dfd2',
      landStroke: 'rgba(241, 237, 226, 0.35)',
      dashLine: 'rgba(226, 223, 210, 0.46)',
      ink: '#d45132',
      inkRgb: '212, 81, 50',
      inkRestDash: 'rgba(212, 81, 50, 0.42)',
      inkGuideDash: 'rgba(212, 81, 50, 0.22)',
      dotRing: '#f4f1e6',
      unreachedDot: 'rgba(42, 52, 43, 0.42)',
    },
    light: {
      landFill: '#d2dacd',
      landStroke: 'rgba(54, 70, 56, 0.24)',
      dashLine: 'rgba(54, 70, 56, 0.36)',
      ink: '#c4452b',
      inkRgb: '196, 69, 43',
      inkRestDash: 'rgba(196, 69, 43, 0.38)',
      inkGuideDash: 'rgba(46, 58, 49, 0.18)',
      dotRing: '#f6f3e9',
      unreachedDot: 'rgba(39, 50, 40, 0.36)',
    },
  };

  function getPalette() {
    const explicit = document.documentElement.dataset.theme;
    if (explicit === 'light') return THEMES.light;
    if (explicit === 'dark') return THEMES.dark;
    const cs = getComputedStyle(document.body || document.documentElement).colorScheme;
    return cs === 'dark' ? THEMES.dark : THEMES.light;
  }

  // True 1:1 Isotropic Cartographic Projections
  const DEG = Math.PI / 180;
  const ALBERS_LON0 = 105 * DEG;
  const ALBERS_PHI1 = 25 * DEG;
  const ALBERS_PHI2 = 47 * DEG;
  const ALBERS_N = 0.5 * (Math.sin(ALBERS_PHI1) + Math.sin(ALBERS_PHI2));
  const ALBERS_C = Math.cos(ALBERS_PHI1) ** 2 + 2 * ALBERS_N * Math.sin(ALBERS_PHI1);
  const ALBERS_RHO0 = Math.sqrt(ALBERS_C - 2 * ALBERS_N * Math.sin(36 * DEG)) / ALBERS_N;

  function rawAlbersChina(lon, lat) {
    const phi = Math.max(-20, Math.min(80, lat)) * DEG;
    const lam = lon * DEG;
    const theta = ALBERS_N * (lam - ALBERS_LON0);
    const inside = Math.max(0.0001, ALBERS_C - 2 * ALBERS_N * Math.sin(phi));
    const rho = Math.sqrt(inside) / ALBERS_N;
    return [rho * Math.sin(theta), -(ALBERS_RHO0 - rho * Math.cos(theta))];
  }

  function rawNaturalEarth(lon, lat) {
    const lam = lon * DEG;
    const phi = Math.max(-85, Math.min(85, lat)) * DEG;
    const p2 = phi * phi;
    const p4 = p2 * p2;
    const x = lam * (0.8707 - 0.131979 * p2 - 0.013791 * p4 + 0.003971 * p4 * p2 - 0.001529 * p4 * p4);
    const y = -phi * (1.007226 + 0.015085 * p2 - 0.044475 * p4 + 0.028874 * p4 * p2 - 0.005916 * p4 * p4);
    return [x, y];
  }

  function makeProjector(geo, scope, w, h) {
    const raw = scope === 'china' ? rawAlbersChina : rawNaturalEarth;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const sampleRings = scope === 'china' && geo.china.length
      ? geo.china
      : [[[-160, -48], [172, -48], [172, 72], [-160, 72]]];

    for (const ring of sampleRings) {
      for (const [lon, lat] of ring) {
        const [rx, ry] = raw(lon, lat);
        if (rx < minX) minX = rx;
        if (rx > maxX) maxX = rx;
        if (ry < minY) minY = ry;
        if (ry > maxY) maxY = ry;
      }
    }

    const padX = w * 0.035;
    const padTop = h * 0.11;
    const padBottom = h * 0.045;
    const scale = Math.min((w - padX * 2) / (maxX - minX), (h - padTop - padBottom) / (maxY - minY));
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const centerY = padTop + (h - padTop - padBottom) * 0.5;

    return (lon, lat) => {
      const [rx, ry] = raw(lon, lat);
      return [w * 0.5 + (rx - cx) * scale, centerY + (ry - cy) * scale];
    };
  }

  function traceRings(ctx, polys, proj, { fill = true, stroke = true } = {}) {
    for (const ring of polys) {
      ctx.beginPath();
      let started = false;
      let prevLon = null;
      for (const [lon, lat] of ring) {
        if (prevLon !== null && Math.abs(lon - prevLon) > 170) started = false;
        const [x, y] = proj(lon, lat);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
        prevLon = lon;
      }
      ctx.closePath();
      if (fill) ctx.fill();
      if (stroke) ctx.stroke();
    }
  }

  function quadPoint(p0, cp, p1, t) {
    const mt = 1 - t;
    return [
      mt * mt * p0[0] + 2 * mt * t * cp[0] + t * t * p1[0],
      mt * mt * p0[1] + 2 * mt * t * cp[1] + t * t * p1[1],
    ];
  }

  function buildArcControl(p0, p1) {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dist = Math.hypot(dx, dy);
    const mx = (p0[0] + p1[0]) * 0.5;
    const my = (p0[1] + p1[1]) * 0.5;
    const lift = Math.min(20, Math.max(6, dist * 0.22));
    const nx = -dy / (dist || 1);
    const ny = dx / (dist || 1);
    const sign = ny <= 0 ? 1 : -1;
    return [mx + nx * lift * sign * 0.38, my - lift * 0.62 + ny * lift * sign * 0.24];
  }

  function strokePartialArc(ctx, p0, cp, p1, maxT, steps = 22) {
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const pt = quadPoint(p0, cp, p1, (s / steps) * maxT);
      if (s === 0) ctx.moveTo(pt[0], pt[1]);
      else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.stroke();
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FLY_MS = 460;
  const PAUSE_MS = 150;
  const LEG_MS = FLY_MS + PAUSE_MS;
  const END_HOLD_MS = 1200;

  let currentPreset = 'classic';
  let geoData = null;
  const instances = [];
  let loopRunning = false;
  let globalsBound = false;

  function getStops(inst) {
    if (inst.card.dataset.stops) {
      try {
        const parsed = JSON.parse(inst.card.dataset.stops);
        if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
      } catch (_) {}
    }
    const presetKey = inst.card.dataset.preset || currentPreset;
    const preset = PRESETS[presetKey] || PRESETS.classic;
    return preset[inst.scope] || preset.china;
  }

  function buildBasemap(inst) {
    if (!geoData) return;
    const { scope, w, h, dpr, basemap } = inst;
    if (!w || !h) return;
    basemap.width = Math.round(w * dpr);
    basemap.height = Math.round(h * dpr);
    const ctx = basemap.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pal = getPalette();
    const proj = makeProjector(geoData, scope, w, h);
    const targetPolys = scope === 'china' && geoData.china.length ? geoData.china : geoData.world;

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.fillStyle = pal.landFill;
    ctx.strokeStyle = pal.landStroke;
    ctx.lineWidth = scope === 'china' ? 0.75 : 0.55;
    traceRings(ctx, targetPolys, proj, { fill: true, stroke: true });

    const stops = getStops(inst);
    inst.projected = stops.map((s) => proj(s.lon, s.lat));
    inst.arcs = [];
    for (let i = 0; i < inst.projected.length - 1; i++) {
      const p0 = inst.projected[i];
      const p1 = inst.projected[i + 1];
      inst.arcs.push({ p0, p1, cp: buildArcControl(p0, p1) });
    }
  }

  function resizeInstance(inst) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const rect = inst.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    inst.w = rect.width;
    inst.h = rect.height;
    inst.dpr = dpr;
    const pw = Math.round(rect.width * dpr);
    const ph = Math.round(rect.height * dpr);
    if (inst.canvas.width !== pw || inst.canvas.height !== ph) {
      inst.canvas.width = pw;
      inst.canvas.height = ph;
    }
    buildBasemap(inst);
  }

  function resizeAll() {
    for (const inst of instances) resizeInstance(inst);
  }

  function startFlight(inst) {
    inst.playing = true;
    inst.startTime = performance.now();
    inst.pings.clear();
    inst.pings.set(0, inst.startTime);
    inst.lastStopReached = 0;
  }

  function stopFlight(inst) {
    inst.playing = false;
  }

  function drawInstance(inst, now) {
    if (!geoData) return;
    const { canvas, basemap, w, h, dpr, projected, arcs } = inst;
    if (!w || !h) return;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.drawImage(basemap, 0, 0, w, h);
    if (!projected.length) return;

    const pal = getPalette();
    const totalLegs = arcs.length;
    const flightSpan = Math.max(1, totalLegs * LEG_MS);
    const cycleMs = flightSpan + END_HOLD_MS;

    let completedLegs = 0;
    let activeLeg = -1;
    let legT = 0;
    let moverPt = null;

    if (inst.playing && totalLegs > 0 && !prefersReducedMotion.matches) {
      const cycleElapsed = (now - inst.startTime) % cycleMs;
      if (cycleElapsed < 32 && inst.lastStopReached > 0) {
        inst.pings.clear();
        inst.pings.set(0, now);
        inst.lastStopReached = 0;
      }

      if (cycleElapsed < flightSpan) {
        const legIdx = Math.min(totalLegs - 1, Math.floor(cycleElapsed / LEG_MS));
        const inLeg = cycleElapsed - legIdx * LEG_MS;
        completedLegs = legIdx;
        if (inLeg < FLY_MS) {
          const rawT = inLeg / FLY_MS;
          legT = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
          activeLeg = legIdx;
          const a = arcs[legIdx];
          moverPt = quadPoint(a.p0, a.cp, a.p1, legT);
        } else {
          completedLegs = legIdx + 1;
          moverPt = projected[legIdx + 1];
          if (!inst.pings.has(legIdx + 1)) inst.pings.set(legIdx + 1, now);
          inst.lastStopReached = legIdx + 1;
        }
      } else {
        completedLegs = totalLegs;
        if (!inst.pings.has(totalLegs)) inst.pings.set(totalLegs, now);
        inst.lastStopReached = totalLegs;
      }
    } else if (inst.playing && prefersReducedMotion.matches) {
      completedLegs = totalLegs;
    }

    // 1. Subtle guide arcs
    ctx.save();
    ctx.strokeStyle = inst.playing ? pal.inkGuideDash : pal.inkRestDash;
    ctx.lineWidth = 0.95;
    ctx.setLineDash([2.2, 2.8]);
    ctx.lineCap = 'round';
    for (const a of arcs) {
      ctx.beginPath();
      ctx.moveTo(a.p0[0], a.p0[1]);
      ctx.quadraticCurveTo(a.cp[0], a.cp[1], a.p1[0], a.p1[1]);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Completed migration legs
    ctx.lineCap = 'round';
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.35;
    for (let i = 0; i < completedLegs; i++) {
      const a = arcs[i];
      ctx.beginPath();
      ctx.moveTo(a.p0[0], a.p0[1]);
      ctx.quadraticCurveTo(a.cp[0], a.cp[1], a.p1[0], a.p1[1]);
      ctx.stroke();
    }

    // 3. Active gliding leg
    if (activeLeg >= 0) {
      const a = arcs[activeLeg];
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.5;
      strokePartialArc(ctx, a.p0, a.cp, a.p1, legT);
    }

    // 4. Visited stop dots + gentle arrival ring
    projected.forEach(([x, y], idx) => {
      const reached = !inst.playing || idx <= completedLegs;
      const pingT = inst.pings.get(idx);
      let flare = 0;

      if (pingT != null) {
        const age = (now - pingT) / 560;
        if (age >= 0 && age < 1) {
          flare = 1 - age;
          ctx.strokeStyle = `rgba(${pal.inkRgb}, ${(flare * 0.68).toFixed(3)})`;
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.arc(x, y, 2.8 + age * 9.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (reached) {
        ctx.fillStyle = pal.dotRing;
        ctx.beginPath();
        ctx.arc(x, y, 2.95 + flare * 0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(x, y, 1.9 + flare * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = pal.unreachedDot;
        ctx.beginPath();
        ctx.arc(x, y, 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 5. Moving point
    if (moverPt && inst.playing) {
      ctx.fillStyle = pal.ink;
      ctx.strokeStyle = pal.dotRing;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(moverPt[0], moverPt[1], 2.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  function startLoop() {
    if (loopRunning) return;
    loopRunning = true;
    const loop = (now) => {
      for (const inst of instances) drawInstance(inst, now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  function bindGlobals() {
    if (globalsBound) return;
    globalsBound = true;
    let _mtW = window.innerWidth;
    window.addEventListener('resize', () => { if (window.innerWidth === _mtW) return; _mtW = window.innerWidth; resizeAll(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(resizeAll);
    }
    if (typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => {
        for (const inst of instances) buildBasemap(inst);
      });
      obs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'class', 'data-day-mode'],
      });
    }
  }

  function mount(card) {
    if (card.dataset.migrationTrackMounted === '1') return;
    card.dataset.migrationTrackMounted = '1';

    let canvas = card.querySelector('.mig-canvas');
    if (!canvas) {
      const frame = document.createElement('span');
      frame.className = 'mig-frame';
      frame.setAttribute('aria-hidden', 'true');
      canvas = document.createElement('canvas');
      canvas.className = 'mig-canvas';
      frame.appendChild(canvas);
      card.appendChild(frame);
    }

    const inst = {
      card,
      scope: card.dataset.scope || 'china',
      canvas,
      w: 200,
      h: 118,
      dpr: 2,
      basemap: document.createElement('canvas'),
      projected: [],
      arcs: [],
      playing: false,
      startTime: 0,
      pings: new Map(),
      lastStopReached: -1,
    };

    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      startFlight(inst);
    });
    card.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      stopFlight(inst);
    });
    card.addEventListener('focus', () => startFlight(inst));
    card.addEventListener('blur', () => stopFlight(inst));

    instances.push(inst);
    if (geoData) resizeInstance(inst);
  }

  function init(root = document) {
    const list = root.matches?.('.mig-card') ? [root] : [...root.querySelectorAll('.mig-card')];
    if (!list.length) return;

    bindGlobals();
    for (const card of list) mount(card);

    if (window.GEO_BASEMAP) {
      geoData = window.GEO_BASEMAP;
      resizeAll();
      startLoop();
      return;
    }

    ensureGeoBasemap().then((geo) => {
      geoData = geo;
      resizeAll();
      startLoop();
    });
  }

  function setPreset(presetName, { replay = true } = {}) {
    if (!PRESETS[presetName]) return;
    currentPreset = presetName;
    for (const inst of instances) {
      buildBasemap(inst);
      if (replay) startFlight(inst);
    }
  }

  function refresh() {
    for (const inst of instances) buildBasemap(inst);
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['birding-footprint/migration-track'] = {
    init,
    setPreset,
    refresh,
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

/* ../../widgets/gear/emoji-expand/component.js */
/* Gear · Emoji ExpandText (Inline Gear Chain)
 * Supports built-in chains via data-chain="en|zh" and custom JSON chains via
 * data-chain-id="<script-id>" pointing to <script type="application/json" id="...">.
 */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/gear/emoji-expand/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);

  // Bespoke emoji-style miniature color SVG icons for authentic birding gear
  const GEAR_ICONS = {
    binos: `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="6.5" y="4.5" width="6.2" height="5" rx="1.6" fill="#2c3531"/>
        <rect x="19.3" y="4.5" width="6.2" height="5" rx="1.6" fill="#2c3531"/>
        <rect x="13" y="9" width="6" height="5.5" rx="1.2" fill="#46544d"/>
        <circle cx="16" cy="10.2" r="2.1" fill="#262f2b" stroke="#7a8c82" stroke-width=".9"/>
        <path d="M5 10.5 C5 8.8 6.4 7.8 8.2 7.8 H12.4 C13.5 7.8 14.2 8.6 14.2 9.8 V21.8 C14.2 24.4 11.8 26.5 9.1 26.5 C6.3 26.5 4.2 24.4 4.2 21.6 Z" fill="#3a4c42" stroke="#222d27" stroke-width="1.2"/>
        <path d="M27 10.5 C27 8.8 25.6 7.8 23.8 7.8 H19.6 C18.5 7.8 17.8 8.6 17.8 9.8 V21.8 C17.8 24.4 20.2 26.5 22.9 26.5 C25.7 26.5 27.8 24.4 27.8 21.6 Z" fill="#3a4c42" stroke="#222d27" stroke-width="1.2"/>
        <circle cx="9.2" cy="21.2" r="4.1" fill="#1b2623" stroke="#62786c" stroke-width="1.1"/>
        <circle cx="9.2" cy="21.2" r="2.7" fill="#34b3a0"/>
        <circle cx="8.1" cy="20.1" r=".95" fill="#d8fff8"/>
        <circle cx="22.8" cy="21.2" r="4.1" fill="#1b2623" stroke="#62786c" stroke-width="1.1"/>
        <circle cx="22.8" cy="21.2" r="2.7" fill="#34b3a0"/>
        <circle cx="21.7" cy="20.1" r=".95" fill="#d8fff8"/>
      </svg>`,

    scope: `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 17.5 L10 29 M16 17.5 L22.5 29 M16 17.5 V29.2" stroke="#454e49" stroke-width="2" stroke-linecap="round"/>
        <rect x="13.2" y="15.2" width="5.6" height="3.2" rx="1" fill="#2a322e"/>
        <path d="M5.5 10.2 L9.4 13.4 L7.6 15.6 L3.8 12.2 Z" fill="#2b332f" stroke="#1b221e" stroke-width="1"/>
        <path d="M8.5 11.4 L25.6 7.8 C26.7 7.6 27.6 8.3 27.8 9.4 L28.4 12.8 C28.6 13.9 27.8 14.9 26.7 15.1 L9.6 16.4 C8.5 16.5 7.7 15.6 7.7 14.5 V12.6 C7.7 12 8 11.5 8.5 11.4 Z" fill="#3c6e4f" stroke="#223e2c" stroke-width="1.2"/>
        <rect x="14.2" y="9.8" width="3.2" height="5.8" rx=".7" transform="rotate(-8 15.8 12.7)" fill="#243129"/>
        <ellipse cx="27.2" cy="11.4" rx="1.6" ry="3.4" transform="rotate(-9 27.2 11.4)" fill="#58c7b8" stroke="#1f3a34" stroke-width="1"/>
        <circle cx="26.8" cy="10.2" r=".7" fill="#e6fffb"/>
      </svg>`,

    telephoto: `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="11" width="9.2" height="12" rx="2.2" fill="#2c3135" stroke="#181c1f" stroke-width="1.2"/>
        <path d="M5 11 L6.4 8.2 H10.2 L11.4 11 Z" fill="#2c3135" stroke="#181c1f" stroke-width="1"/>
        <circle cx="5.6" cy="13.5" r="1" fill="#d9534f"/>
        <rect x="11.5" y="11.8" width="13.5" height="9.8" rx="1.6" fill="#eceae2" stroke="#3c4240" stroke-width="1.2"/>
        <rect x="14.4" y="11.8" width="3.4" height="9.8" fill="#32383c"/>
        <rect x="21.5" y="11.8" width="1.4" height="9.8" fill="#d14b3a"/>
        <path d="M24.6 10.6 H28.4 C29.1 10.6 29.6 11.1 29.6 11.8 V21.6 C29.6 22.3 29.1 22.8 28.4 22.8 H24.6 Z" fill="#2d3338" stroke="#181c1f" stroke-width="1.2"/>
        <rect x="16.2" y="21.6" width="4.4" height="2.4" rx=".8" fill="#464d52"/>
        <path d="M13 13.5 H23.2" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>
      </svg>`,

    app: `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="7" y="2.8" width="18" height="26.4" rx="3.8" fill="#273138" stroke="#151b20" stroke-width="1.2"/>
        <rect x="9" y="5.6" width="14" height="20.4" rx="1.8" fill="#e8f4ee"/>
        <path d="M12.2 14.5 C12.8 11.4 15.6 9.8 18.2 10.8 C19.4 11.3 20.1 10.6 21 10.5 C20.4 11.8 19.8 12.6 19.6 13.8 C19.2 16 17.1 17.5 14.2 17.2 L11.4 18.4 L12.8 16 C12.3 15.6 12.1 15.1 12.2 14.5 Z" fill="#2b7a57"/>
        <circle cx="17.8" cy="12.2" r=".7" fill="#ffffff"/>
        <path d="M11.2 22.6 V20.8 M13.6 22.6 V19.3 M16 22.6 V18.6 M18.4 22.6 V19.8 M20.8 22.6 V21.1" stroke="#3b9a72" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="13.5" y="27.1" width="5" height="1" rx=".5" fill="#70808a"/>
      </svg>`,

    guide: `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7.2 4.6 H23.6 C24.8 4.6 25.8 5.6 25.8 6.8 V25.8 C25.8 26.8 25 27.6 24 27.6 H7.8 C6.5 27.6 5.5 26.6 5.5 25.3 V6.3 C5.5 5.4 6.3 4.6 7.2 4.6 Z" fill="#2e6b4e" stroke="#1b422f" stroke-width="1.2"/>
        <path d="M7.5 24.4 H24.8 V26.8 H7.8 C7 26.8 6.5 26.2 6.5 25.5 C6.5 24.9 6.9 24.4 7.5 24.4 Z" fill="#f3ebd6"/>
        <path d="M9.4 4.6 V24.4" stroke="#1d4b35" stroke-width="1.3"/>
        <circle cx="17.5" cy="13.4" r="4.6" fill="#f3ebd6"/>
        <path d="M15.1 14.3 C15.8 12.3 17.7 11.4 19.4 12.2 L20.7 11.9 L19.8 13.1 C19.7 14.7 18.2 15.8 16.2 15.6 L14.5 16.4 Z" fill="#c96b2b"/>
        <rect x="13" y="19.8" width="9" height="1.6" rx=".8" fill="#d9e8dc"/>
        <path d="M20.5 25.5 V29.6 L22 28.4 L23.5 29.6 V25.5 Z" fill="#d45843"/>
      </svg>`,

    boots: `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8.5 7.2 H16.2 L17.6 16.4 L24.6 18.8 C26.6 19.5 27.6 21 27.6 22.8 V24.5 H6.4 V9.2 C6.4 8.1 7.3 7.2 8.5 7.2 Z" fill="#8b6542" stroke="#47311d" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M8 7.2 H16.2 L16.6 10.2 H7.2 Z" fill="#4f5e48" stroke="#2c3627" stroke-width="1"/>
        <path d="M15.6 12.2 H18.2 M16.1 14.8 H18.8 M17.1 17.2 L19.6 16.5" stroke="#f0d9a8" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M5.6 24.2 H28.2 V26.6 C28.2 27.3 27.6 27.8 26.9 27.8 H6.9 C6.2 27.8 5.6 27.3 5.6 26.6 Z" fill="#34332f" stroke="#1c1b19" stroke-width="1.1"/>
        <path d="M8.5 27.8 V26.2 M12.5 27.8 V26.2 M16.5 27.8 V26.2 M20.5 27.8 V26.2 M24.5 27.8 V26.2" stroke="#5b5952" stroke-width="1.1"/>
      </svg>`,
  };

  const GEAR_CHAINS = {
    en: [
      { sep: ': ', label: '8×42 binoculars', icon: 'binos' },
      { sep: ', ', label: 'a spotting scope', icon: 'scope' },
      { sep: ', ', label: 'a 200–600mm lens', icon: 'telephoto' },
      { sep: ', ', label: 'Merlin & eBird', icon: 'app' },
      { sep: ', ', label: 'the Sibley guide', icon: 'guide' },
      { sep: ', and ', label: 'waterproof boots', icon: 'boots', final: true },
    ],
    zh: [
      { sep: '：', label: '8×42 双筒望远镜', icon: 'binos' },
      { sep: '、', label: '单筒观鸟镜', icon: 'scope' },
      { sep: '、', label: '200–600mm 长焦镜头', icon: 'telephoto' },
      { sep: '、', label: '懂鸟和 Merlin', icon: 'app' },
      { sep: '、', label: '《中国鸟类观察手册》', icon: 'guide' },
      { sep: '，还有', label: '防水徒步鞋', icon: 'boots', final: true },
    ],
  };

  function resolveChain(el) {
    if (el.dataset.chainId) {
      const dataEl = document.getElementById(el.dataset.chainId);
      if (!dataEl) return null;
      try {
        const parsed = JSON.parse(dataEl.textContent);
        return Array.isArray(parsed) ? parsed : null;
      } catch (_) {
        return null;
      }
    }
    if (el.dataset.chain) {
      return GEAR_CHAINS[el.dataset.chain] || null;
    }
    return null;
  }

  function setEnterCoords(el, event) {
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--enter-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--enter-y', `${event.clientY - rect.top}px`);
  }

  function createLabelNodes(label, iconKey) {
    const frag = document.createDocumentFragment();
    const svgMarkup = iconKey && GEAR_ICONS[iconKey];
    if (!svgMarkup) {
      frag.append(document.createTextNode(label));
      return frag;
    }
    const icon = document.createElement('span');
    icon.className = 'gear-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = svgMarkup;

    // Glue trailing word/char + icon together so an icon never orphans on a new line
    const match = label.match(/^(.*?)(\S+)$/);
    const tail = document.createElement('span');
    tail.className = 'gear-tail';
    if (match && match[1]) {
      frag.append(document.createTextNode(match[1]));
      tail.append(document.createTextNode(match[2]), icon);
    } else if (label.length > 1) {
      frag.append(document.createTextNode(label.slice(0, -1)));
      tail.append(document.createTextNode(label.slice(-1)), icon);
    } else {
      tail.append(document.createTextNode(label), icon);
    }
    frag.append(tail);
    return frag;
  }

  function expandStep(el) {
    const chain = resolveChain(el);
    const stepIndex = Number(el.dataset.step || 0);
    if (!chain || stepIndex >= chain.length) return;

    const nextItem = chain[stepIndex];
    const frag = document.createDocumentFragment();

    // Unwrap clicked pill cleanly back into plain inline prose
    while (el.firstChild) {
      frag.append(el.firstChild);
    }

    // Blur-in reveal wrapper (1:1 Emily 700ms ease-out, blur 12px -> 0)
    const reveal = document.createElement('span');
    reveal.className = 'expand-reveal';
    reveal.append(document.createTextNode(nextItem.sep || ''));

    if (nextItem.final || stepIndex + 1 >= chain.length) {
      reveal.append(createLabelNodes(nextItem.label, nextItem.icon));
    } else {
      const nextPill = document.createElement('span');
      nextPill.setAttribute('role', 'button');
      nextPill.setAttribute('tabindex', '0');
      nextPill.className = 'expand-word';
      if (el.dataset.chainId) nextPill.dataset.chainId = el.dataset.chainId;
      else if (el.dataset.chain) nextPill.dataset.chain = el.dataset.chain;
      nextPill.dataset.step = String(stepIndex + 1);
      nextPill.append(createLabelNodes(nextItem.label, nextItem.icon));
      bindWord(nextPill);
      reveal.append(nextPill);
    }

    frag.append(reveal);
    el.replaceWith(frag);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => reveal.classList.add('is-in'));
    });
  }

  function bindWord(el) {
    if (el.dataset.emojiExpandMounted === '1') return;
    el.dataset.emojiExpandMounted = '1';
    el.addEventListener('pointerenter', (e) => setEnterCoords(el, e));
    el.addEventListener('pointerleave', (e) => setEnterCoords(el, e));
    el.addEventListener('click', () => expandStep(el));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        expandStep(el);
      }
    });
  }

  function init(root = document) {
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
    for (const el of scope.querySelectorAll('.expand-word[data-chain], .expand-word[data-chain-id]')) {
      bindWord(el);
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['gear/emoji-expand'] = {
    init,
    baseUrl: BASE_URL.href,
    chains: GEAR_CHAINS,
    icons: GEAR_ICONS,
  };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* ../../primitives/terminal-chip/command-cycle/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/primitives/terminal-chip/command-cycle/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const activeTimers = new Set();
  let unloadBound = false;

  function mountIdeCard(card) {
    if (card.dataset.terminalChipMounted === '1') return;
    const raw = card.dataset.phrases || card.textContent.trim();
    const phrases = raw.split('|').map((s) => s.trim()).filter(Boolean);
    if (!phrases.length) return;
    card.dataset.terminalChipMounted = '1';

    const longest = phrases.reduce((a, b) => (a.length >= b.length ? a : b), '');

    let index = 0;
    let currentText = phrases[0];
    let busy = false;
    let timerId = null;

    card.textContent = '';
    if (!card.getAttribute('aria-label')) {
      card.setAttribute('aria-label', currentText);
    }

    const promptEl = document.createElement('span');
    promptEl.className = 'idecard-prompt';
    promptEl.setAttribute('aria-hidden', 'true');
    promptEl.textContent = '>/';

    const stage = document.createElement('span');
    stage.className = 'idecard-stage';

    const spacer = document.createElement('span');
    spacer.className = 'idecard-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    spacer.textContent = `~${longest}`;

    const live = document.createElement('span');
    live.className = 'idecard-live';

    const textNode = document.createElement('span');
    textNode.textContent = `~${currentText}`;

    const cursorEl = document.createElement('span');
    cursorEl.className = 'idecard-cursor';
    cursorEl.setAttribute('aria-hidden', 'true');

    live.append(textNode, cursorEl);
    stage.append(spacer, live);
    card.append(promptEl, stage);

    function schedule(fn, delay) {
      if (timerId !== null) {
        clearTimeout(timerId);
        activeTimers.delete(timerId);
      }
      timerId = setTimeout(() => {
        activeTimers.delete(timerId);
        timerId = null;
        fn();
      }, delay);
      activeTimers.add(timerId);
    }

    card.addEventListener('click', () => {
      if (busy || phrases.length < 2) return;
      const nextIndex = (index + 1) % phrases.length;
      const nextPhrase = phrases[nextIndex];
      card.setAttribute('aria-label', nextPhrase);

      if (reducedMotion.matches) {
        index = nextIndex;
        currentText = nextPhrase;
        textNode.textContent = `~${currentText}`;
        window.birderFeedback?.play('key');
        return;
      }

      busy = true;
      card.dataset.busy = 'true';

      function eraseStep(str) {
        if (str.length === 0) {
          typeStep('');
          return;
        }
        schedule(() => {
          const next = str.slice(0, -1);
          currentText = next;
          textNode.textContent = `~${next}`;
          window.birderFeedback?.play('key');
          eraseStep(next);
        }, 40);
      }

      function typeStep(str) {
        if (str.length === nextPhrase.length) {
          index = nextIndex;
          busy = false;
          delete card.dataset.busy;
          return;
        }
        schedule(() => {
          const next = nextPhrase.slice(0, str.length + 1);
          currentText = next;
          textNode.textContent = `~${next}`;
          window.birderFeedback?.play('key');
          typeStep(next);
        }, 55);
      }

      eraseStep(currentText);
    });
  }

  function init(root = document) {
    if (!unloadBound) {
      unloadBound = true;
      window.addEventListener('beforeunload', () => {
        for (const id of activeTimers) clearTimeout(id);
        activeTimers.clear();
      });
    }
    if (!root || !root.querySelectorAll) return;
    for (const card of root.querySelectorAll('.idecard')) {
      mountIdeCard(card);
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['terminal-chip/command-cycle'] = {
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

/* ../../widgets/live-soundscape/birdweather-station/component.js */
/* Live Soundscape · BirdWeather Inline Station Capsule + Listening Sheet
 * Resolves all fallback audio clips via asset().
 * Lazily auto-creates #station-sheet popover in document.body if not present.
 */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/live-soundscape/birdweather-station/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const GRAPHQL_ENDPOINT = 'https://app.birdweather.com/graphql';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const AUDIO_INDIAN_CUCKOO = asset('assets/indian-cuckoo.mp3');
  const AUDIO_CUCKOO = asset('assets/cuckoo.mp3');
  const AUDIO_WT_SPARROW = asset('assets/wt-sparrow.mp3');
  const LOCAL_FALLBACKS = [AUDIO_INDIAN_CUCKOO, AUDIO_CUCKOO, AUDIO_WT_SPARROW];

  const ZH_NAMES = {
    'White Wagtail': '白鹡鸰',
    "Swinhoe's White-eye": '暗绿绣眼鸟',
    'Light-vented Bulbul': '白头鹎',
    'Eurasian Tree Sparrow': '树麻雀',
    'Spotted Dove': '珠颈斑鸠',
    'Oriental Turtle-Dove': '山斑鸠',
    'Chinese Blackbird': '乌鸫',
    'Eurasian Magpie': '喜鹊',
    'Oriental Magpie': '喜鹊',
    'Azure-winged Magpie': '灰喜鹊',
    'Red-billed Blue Magpie': '红嘴蓝鹊',
    'Japanese Tit': '远东山雀',
    'Great Tit': '大山雀',
    'Yellow-bellied Tit': '黄腹山雀',
    'Silver-throated Bushtit': '银喉长尾山雀',
    'Long-tailed Tit': '银喉长尾山雀',
    'Vinous-throated Parrotbill': '棕头鸦雀',
    'Oriental Magpie-Robin': '鹊鸲',
    'Daurian Redstart': '北红尾鸲',
    'Common Kingfisher': '普通翠鸟',
    'Black-crowned Night Heron': '夜鹭',
    'Little Egret': '白鹭',
    'Chinese Pond-Heron': '池鹭',
    'Crested Myna': '八哥',
    'White-cheeked Starling': '灰椋鸟',
    'Barn Swallow': '家燕',
    'Yellow-browed Warbler': '黄眉柳莺',
    "Pallas's Leaf Warbler": '黄腰柳莺',
    'Chinese Hwamei': '画眉',
    'Masked Laughingthrush': '黑脸噪鹛',
    'Indian Cuckoo': '四声杜鹃',
    'Common Cuckoo': '大杜鹃',
    'Toco Toucan': '托哥巨嘴鸟',
    'Barn Owl': '仓鸮',
    'Mottled Owl': '褐斑林鸮',
    'White-bearded Manakin': '白须娇鹟',
    'Rufous Gnateater': '棕食蚊鸟',
    'Pale-breasted Thrush': '淡胸鸫',
    'Rufous-bellied Thrush': '棕腹鸫',
    'Great Kiskadee': '大食蝇霸鹟',
    'Bananaquit': '蕉森莺',
    'House Wren': '家鹪鹩',
  };

  const nowSec = () => Date.now();
  const FALLBACK_STATIONS = {
    '32061': {
      id: '32061',
      name: 'AI Hacker House · Shanghai',
      nameZh: '上海实时听鸟站',
      counts: { detections: 453, species: 14 },
      detections: [
        {
          id: 'snap-32061-1',
          offsetMin: 6,
          confidence: 0.83,
          commonName: 'White Wagtail',
          scientificName: 'Motacilla alba',
          thumbnailUrl: '',
          audioUrl: AUDIO_INDIAN_CUCKOO,
          startTime: 0,
          endTime: 1.32,
          fallbackAudio: AUDIO_INDIAN_CUCKOO,
        },
        {
          id: 'snap-32061-2',
          offsetMin: 16,
          confidence: 0.76,
          commonName: "Swinhoe's White-eye",
          scientificName: 'Zosterops simplex',
          thumbnailUrl: '',
          audioUrl: AUDIO_CUCKOO,
          startTime: 0,
          endTime: 2.38,
          fallbackAudio: AUDIO_CUCKOO,
        },
        {
          id: 'snap-32061-3',
          offsetMin: 31,
          confidence: 0.72,
          commonName: 'Light-vented Bulbul',
          scientificName: 'Pycnonotus sinensis',
          thumbnailUrl: '',
          audioUrl: AUDIO_WT_SPARROW,
          startTime: 0,
          endTime: 3.25,
          fallbackAudio: AUDIO_WT_SPARROW,
        },
      ],
    },
    '18733': {
      id: '18733',
      name: 'Macuquinho PUC · Brazil',
      nameZh: '巴西 Macuquinho 观鸟客栈',
      counts: { detections: 672, species: 51 },
      detections: [
        {
          id: 'snap-18733-1',
          offsetMin: 4,
          confidence: 0.81,
          commonName: 'Toco Toucan',
          scientificName: 'Ramphastos toco',
          thumbnailUrl: '',
          audioUrl: AUDIO_WT_SPARROW,
          startTime: 0,
          endTime: 3.25,
          fallbackAudio: AUDIO_WT_SPARROW,
        },
        {
          id: 'snap-18733-2',
          offsetMin: 19,
          confidence: 0.74,
          commonName: 'Barn Owl',
          scientificName: 'Tyto alba',
          thumbnailUrl: '',
          audioUrl: AUDIO_CUCKOO,
          startTime: 0,
          endTime: 2.38,
          fallbackAudio: AUDIO_CUCKOO,
        },
        {
          id: 'snap-18733-3',
          offsetMin: 34,
          confidence: 0.68,
          commonName: 'White-bearded Manakin',
          scientificName: 'Manacus manacus',
          thumbnailUrl: '',
          audioUrl: AUDIO_INDIAN_CUCKOO,
          startTime: 0,
          endTime: 1.32,
          fallbackAudio: AUDIO_INDIAN_CUCKOO,
        },
      ],
    },
    '12088': {
      id: '12088',
      name: 'Taboas · Rio das Flores',
      nameZh: '里约森林监听站 #12088',
      counts: { detections: 318, species: 39 },
      detections: [
        {
          id: 'snap-12088-1',
          offsetMin: 12,
          confidence: 0.8,
          commonName: 'Mottled Owl',
          scientificName: 'Ciccaba virgata',
          thumbnailUrl: '',
          audioUrl: AUDIO_CUCKOO,
          startTime: 0,
          endTime: 2.38,
          fallbackAudio: AUDIO_CUCKOO,
        },
        {
          id: 'snap-12088-2',
          offsetMin: 48,
          confidence: 0.79,
          commonName: 'Rufous Gnateater',
          scientificName: 'Conopophaga lineata',
          thumbnailUrl: '',
          audioUrl: AUDIO_INDIAN_CUCKOO,
          startTime: 0,
          endTime: 1.32,
          fallbackAudio: AUDIO_INDIAN_CUCKOO,
        },
        {
          id: 'snap-12088-3',
          offsetMin: 95,
          confidence: 0.94,
          commonName: 'Pale-breasted Thrush',
          scientificName: 'Turdus leucomelas',
          thumbnailUrl: '',
          audioUrl: AUDIO_WT_SPARROW,
          startTime: 0,
          endTime: 3.25,
          fallbackAudio: AUDIO_WT_SPARROW,
        },
      ],
    },
  };

  function displaySpecies(commonName, lang) {
    if (lang === 'zh' && ZH_NAMES[commonName]) return ZH_NAMES[commonName];
    return commonName || (lang === 'zh' ? '未知鸟种' : 'Unknown bird');
  }

  function formatRelativeTime(timestampMs, lang) {
    const diffMin = Math.max(0, Math.round((nowSec() - timestampMs) / 60000));
    if (lang === 'zh') {
      if (diffMin < 1) return '刚刚';
      if (diffMin < 60) return `${diffMin}分钟前`;
      const h = Math.floor(diffMin / 60);
      if (h < 24) return `${h}小时前`;
      return `${Math.floor(h / 24)}天前`;
    }
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const h = Math.floor(diffMin / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }

  function hydrateFallback(stationId) {
    const raw = FALLBACK_STATIONS[stationId] || FALLBACK_STATIONS['32061'];
    return {
      id: stationId,
      mode: 'snapshot',
      name: raw.name,
      nameZh: raw.nameZh || raw.name,
      counts: raw.counts,
      detections: raw.detections.map((d) => ({
        ...d,
        timestampMs: nowSec() - d.offsetMin * 60000,
      })),
    };
  }

  async function fetchBirdWeatherStation(stationId) {
    const query = `{
      station(id: "${String(stationId).replace(/[^0-9]/g, '')}") {
        id
        name
        counts(period: { count: 24, unit: "hour" }) { detections species }
        detections(first: 6) {
          nodes {
            id
            timestamp
            confidence
            species { commonName scientificName thumbnailUrl }
            soundscape { url startTime endTime }
          }
        }
      }
    }`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    try {
      const res = await fetch(GRAPHQL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const st = json?.data?.station;
      if (!st || !st.detections?.nodes?.length) {
        throw new Error('No detections returned');
      }

      const detections = st.detections.nodes.slice(0, 5).map((n, idx) => ({
        id: n.id || `${st.id}-${idx}`,
        timestampMs: Date.parse(n.timestamp) || nowSec(),
        confidence: typeof n.confidence === 'number' ? n.confidence : 0.75,
        commonName: n.species?.commonName || 'Unknown Bird',
        scientificName: n.species?.scientificName || '',
        thumbnailUrl: n.species?.thumbnailUrl || '',
        audioUrl: n.soundscape?.url || LOCAL_FALLBACKS[idx % LOCAL_FALLBACKS.length],
        startTime: typeof n.soundscape?.startTime === 'number' ? n.soundscape.startTime : 0,
        endTime: typeof n.soundscape?.endTime === 'number' ? n.soundscape.endTime : 3.0,
        fallbackAudio: LOCAL_FALLBACKS[idx % LOCAL_FALLBACKS.length],
      }));

      return {
        id: String(st.id),
        mode: 'live',
        name: st.name || `BirdWeather #${st.id}`,
        nameZh: st.name || `BirdWeather #${st.id}`,
        counts: {
          detections: st.counts?.detections ?? detections.length,
          species: st.counts?.species ?? new Set(detections.map((d) => d.commonName)).size,
        },
        detections,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  class FieldAudioPlayer {
    constructor() {
      this.audio = new Audio();
      this.audio.preload = 'auto';
      this.current = null;
      this.rafId = 0;
      this.tick = this.tick.bind(this);
      this.audio.addEventListener('ended', () => this.stop());
    }

    isPlaying(key) {
      return Boolean(this.current && this.current.key === key);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      this.audio.pause();
      if (this.current) {
        const done = this.current.onEnd;
        this.current = null;
        if (done) done();
      }
    }

    play({ key, url, fallbackUrl, startTime = 0, endTime = 3.5, onProgress, onEnd }) {
      if (this.isPlaying(key)) {
        this.stop();
        return;
      }
      this.stop();

      const sliceStart = Math.max(0, startTime - 0.35);
      const sliceEnd = Math.max(sliceStart + 2.4, endTime + 0.65);

      this.current = { key, start: sliceStart, end: sliceEnd, onProgress, onEnd, triedFallback: false };
      this._startSource(url, fallbackUrl, sliceStart);
    }

    _startSource(url, fallbackUrl, seekTo) {
      const ctx = this.current;
      if (!ctx) return;

      const handleError = () => {
        if (!this.current || this.current !== ctx) return;
        if (!ctx.triedFallback && fallbackUrl && fallbackUrl !== url) {
          ctx.triedFallback = true;
          ctx.start = 0;
          ctx.end = 3.2;
          this._startSource(fallbackUrl, null, 0);
        } else {
          this.stop();
        }
      };

      this.audio.onerror = handleError;
      this.audio.src = url;
      this.audio.load();

      const beginPlay = () => {
        if (!this.current || this.current !== ctx) return;
        const dur = Number.isFinite(this.audio.duration) ? this.audio.duration : ctx.end;
        const safeStart = Math.min(seekTo, Math.max(0, dur - 1.2));
        ctx.start = safeStart;
        ctx.end = Math.min(dur, Math.max(safeStart + 1.5, ctx.end));
        try { this.audio.currentTime = safeStart; } catch (_) {}

        const p = this.audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(handleError);
        }
        this.rafId = requestAnimationFrame(this.tick);
      };

      if (this.audio.readyState >= 1) {
        beginPlay();
      } else {
        this.audio.addEventListener('loadedmetadata', beginPlay, { once: true });
      }
    }

    tick() {
      this.rafId = 0;
      const ctx = this.current;
      if (!ctx) return;

      const t = this.audio.currentTime;
      const span = Math.max(0.5, ctx.end - ctx.start);
      const progress = Math.max(0, Math.min(1, (t - ctx.start) / span));

      if (ctx.onProgress) ctx.onProgress(progress);

      if (t >= ctx.end - 0.03 || this.audio.ended) {
        this.stop();
        return;
      }
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  const player = new FieldAudioPlayer();
  const PLAY_ICON = `<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 2.2v7.6L10 6 3 2.2Z"/></svg>`;
  const STOP_ICON = `<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2.2" y="2.2" width="7.6" height="7.6" rx="1.2"/></svg>`;

  const sheet = {
    mounted: false,
    el: null,
    badge: null,
    badgeText: null,
    nameEl: null,
    statsEl: null,
    listEl: null,
    linkEl: null,
    refreshBtn: null,
    closeBtn: null,
    activeChip: null,

    ensure() {
      if (this.mounted) return;
      this.mounted = true;

      let el = document.getElementById('station-sheet');
      if (!el) {
        el = document.createElement('aside');
        el.className = 'station-sheet';
        el.id = 'station-sheet';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-modal', 'false');
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = `
          <div class="sheet-header">
            <div class="sheet-title-wrap">
              <div class="sheet-badge" id="sheet-badge"><span class="sheet-badge-dot"></span><span id="sheet-badge-text">LIVE</span></div>
              <div class="sheet-name" id="sheet-name">BirdWeather Station</div>
              <div class="sheet-stats" id="sheet-stats"></div>
            </div>
            <button type="button" class="sheet-close" id="sheet-close" aria-label="关闭监听记录">×</button>
          </div>
          <ul class="sheet-list" id="sheet-list"></ul>
          <div class="sheet-footer">
            <a class="sheet-link" id="sheet-link" href="https://app.birdweather.com/" target="_blank" rel="noopener noreferrer">在 BirdWeather 打开 ↗</a>
            <button type="button" class="sheet-refresh" id="sheet-refresh">刷新</button>
          </div>
        `;
        document.body.appendChild(el);
      }

      this.el = el;
      this.badge = el.querySelector('#sheet-badge');
      this.badgeText = el.querySelector('#sheet-badge-text');
      this.nameEl = el.querySelector('#sheet-name');
      this.statsEl = el.querySelector('#sheet-stats');
      this.listEl = el.querySelector('#sheet-list');
      this.linkEl = el.querySelector('#sheet-link');
      this.refreshBtn = el.querySelector('#sheet-refresh');
      this.closeBtn = el.querySelector('#sheet-close');

      this.closeBtn.addEventListener('click', () => this.close());
      this.refreshBtn.addEventListener('click', async () => {
        if (!this.activeChip) return;
        this.refreshBtn.classList.add('is-loading');
        await this.activeChip.refresh();
        this.refreshBtn.classList.remove('is-loading');
      });

      document.addEventListener('click', (e) => {
        if (!this.activeChip) return;
        if (!this.el.contains(e.target) && !this.activeChip.el.contains(e.target)) {
          this.close();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.close();
      });

      window.addEventListener('resize', () => {
        if (this.activeChip) this.position();
      });
      window.addEventListener('scroll', () => {
        if (this.activeChip) this.position();
      }, { passive: true });
    },

    toggleFor(chip) {
      this.ensure();
      if (this.activeChip === chip) {
        this.close();
      } else {
        this.open(chip);
      }
    },

    open(chip) {
      this.ensure();
      if (this.activeChip && this.activeChip !== chip) {
        this.activeChip.el.classList.remove('is-open');
        this.activeChip.trigger.setAttribute('aria-expanded', 'false');
      }
      this.activeChip = chip;
      chip.el.classList.add('is-open');
      chip.trigger.setAttribute('aria-expanded', 'true');
      this.render();
      this.el.setAttribute('aria-hidden', 'false');
      this.el.classList.add('is-visible');
      this.position();
    },

    close() {
      if (!this.activeChip || !this.el) return;
      this.activeChip.el.classList.remove('is-open');
      this.activeChip.trigger.setAttribute('aria-expanded', 'false');
      this.activeChip = null;
      this.el.classList.remove('is-visible');
      this.el.setAttribute('aria-hidden', 'true');
    },

    position() {
      if (!this.activeChip || !this.el) return;
      const rect = this.activeChip.el.getBoundingClientRect();
      const sw = this.el.offsetWidth || 340;
      const sh = this.el.offsetHeight || 290;
      const pad = 12;
      const gap = 10;

      let left = rect.left + rect.width * 0.5 - sw * 0.5;
      left = Math.max(pad, Math.min(window.innerWidth - sw - pad, left));

      let top = rect.bottom + gap;
      if (top + sh > window.innerHeight - pad && rect.top - sh - gap > pad) {
        top = rect.top - sh - gap;
      } else {
        top = Math.max(pad, Math.min(window.innerHeight - sh - pad, top));
      }

      this.el.style.left = `${left.toFixed(1)}px`;
      this.el.style.top = `${top.toFixed(1)}px`;
    },

    render() {
      if (!this.activeChip || !this.el) return;
      const { data, lang } = this.activeChip;
      const isZh = lang === 'zh';

      this.badge.dataset.mode = data.mode;
      this.badgeText.textContent = data.mode === 'live'
        ? `LIVE · BIRDWEATHER #${data.id}`
        : (isZh ? `本地快照 · #${data.id}` : `SNAPSHOT · #${data.id}`);

      this.nameEl.textContent = isZh ? (data.nameZh || data.name) : data.name;
      this.statsEl.textContent = isZh
        ? `近 24 小时 · 听见 ${data.counts.species} 种 · ${data.counts.detections} 次记录`
        : `Last 24h · ${data.counts.species} species · ${data.counts.detections} detections`;

      this.linkEl.href = `https://app.birdweather.com/stations/${encodeURIComponent(data.id)}`;
      this.linkEl.textContent = isZh ? '在 BirdWeather 打开 ↗' : 'Open on BirdWeather ↗';
      this.refreshBtn.textContent = isZh ? '刷新' : 'Refresh';

      this.listEl.replaceChildren();
      data.detections.forEach((d) => {
        const li = document.createElement('li');
        li.className = 'sheet-row';
        const rowKey = `row:${data.id}:${d.id}`;
        if (player.isPlaying(rowKey)) li.classList.add('is-playing');

        let thumb;
        if (d.thumbnailUrl) {
          thumb = document.createElement('img');
          thumb.className = 'sheet-thumb';
          thumb.src = d.thumbnailUrl;
          thumb.alt = '';
          thumb.loading = 'lazy';
          thumb.onerror = () => {
            const fb = document.createElement('span');
            fb.className = 'sheet-thumb sheet-thumb--fallback';
            fb.textContent = '♪';
            thumb.replaceWith(fb);
          };
        } else {
          thumb = document.createElement('span');
          thumb.className = 'sheet-thumb sheet-thumb--fallback';
          thumb.textContent = '♪';
        }

        const info = document.createElement('div');
        info.className = 'sheet-info';

        const sp = document.createElement('span');
        sp.className = 'sheet-species';
        sp.textContent = displaySpecies(d.commonName, lang);

        const meta = document.createElement('span');
        meta.className = 'sheet-meta';
        const pct = Math.round(d.confidence * 100);
        const ago = formatRelativeTime(d.timestampMs, lang);
        meta.textContent = isZh
          ? `${ago} · 置信度 ${pct}%${d.scientificName ? ` · ${d.scientificName}` : ''}`
          : `${ago} · ${pct}% conf${d.scientificName ? ` · ${d.scientificName}` : ''}`;

        info.append(sp, meta);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sheet-play-btn';
        btn.innerHTML = player.isPlaying(rowKey) ? STOP_ICON : PLAY_ICON;
        btn.setAttribute('aria-label', isZh ? `播放${sp.textContent}原声` : `Play ${sp.textContent}`);

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          player.play({
            key: rowKey,
            url: d.audioUrl,
            fallbackUrl: d.fallbackAudio,
            startTime: d.startTime,
            endTime: d.endTime,
            onProgress: () => {},
            onEnd: () => {
              li.classList.remove('is-playing');
              btn.innerHTML = PLAY_ICON;
            },
          });
          if (player.isPlaying(rowKey)) {
            li.classList.add('is-playing');
            btn.innerHTML = STOP_ICON;
          } else {
            li.classList.remove('is-playing');
            btn.innerHTML = PLAY_ICON;
          }
        });

        li.append(thumb, info, btn);
        this.listEl.appendChild(li);
      });

      this.position();
    },
  };

  const MINI_WAVE = [0.22, 0.58, 0.92, 0.44, 0.78, 1.0, 0.62, 0.34, 0.18];
  const instances = new WeakMap();

  class LiveStationChip {
    constructor(el) {
      this.el = el;
      this.stationId = el.dataset.stationId || '32061';
      this.lang = el.dataset.lang || 'zh';
      this.data = hydrateFallback(this.stationId);
      this.barRects = [];
      this.buildDom();
      this.render();
      const kick = () => this.refresh();
      if (document.readyState === 'complete') setTimeout(kick, 120);
      else window.addEventListener('load', () => setTimeout(kick, 120), { once: true });
    }

    buildDom() {
      this.trigger = document.createElement('button');
      this.trigger.type = 'button';
      this.trigger.className = 'live-station__trigger';
      this.trigger.setAttribute('aria-expanded', 'false');
      this.trigger.setAttribute('aria-controls', 'station-sheet');

      this.dot = document.createElement('span');
      this.dot.className = 'live-station__dot';
      this.dot.setAttribute('aria-hidden', 'true');

      this.speciesEl = document.createElement('span');
      this.speciesEl.className = 'live-station__species';

      this.agoEl = document.createElement('span');
      this.agoEl.className = 'live-station__ago';

      this.trigger.append(this.dot, this.speciesEl, this.agoEl);

      this.playBtn = document.createElement('button');
      this.playBtn.type = 'button';
      this.playBtn.className = 'live-station__play';
      this.playBtn.setAttribute('aria-pressed', 'false');

      const vbH = 26;
      const barW = 2.6;
      const step = 5.4;
      const padX = 1.2;
      const vbW = padX * 2 + (MINI_WAVE.length - 1) * step + barW;

      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'live-station__wave');
      svg.setAttribute('viewBox', `0 0 ${vbW.toFixed(1)} ${vbH}`);
      svg.setAttribute('aria-hidden', 'true');

      this.barRects = MINI_WAVE.map((amp, i) => {
        const h = barW + amp * (vbH - barW - 2);
        const rect = document.createElementNS(SVG_NS, 'rect');
        rect.setAttribute('class', 'live-station__bar');
        rect.setAttribute('x', (padX + i * step).toFixed(2));
        rect.setAttribute('y', ((vbH - h) * 0.5).toFixed(2));
        rect.setAttribute('width', barW.toFixed(2));
        rect.setAttribute('height', h.toFixed(2));
        rect.setAttribute('rx', (barW * 0.5).toFixed(2));
        rect.dataset.baseH = h.toFixed(2);
        svg.appendChild(rect);
        return rect;
      });

      this.playBtn.appendChild(svg);
      this.el.replaceChildren(this.trigger, this.playBtn);

      this.trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        sheet.toggleFor(this);
      });

      this.playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.playLatest();
      });
    }

    render() {
      const latest = this.data.detections[0];
      const spName = latest ? displaySpecies(latest.commonName, this.lang) : '—';
      const ago = latest ? formatRelativeTime(latest.timestampMs, this.lang) : '';

      this.el.dataset.mode = this.data.mode;
      this.speciesEl.textContent = spName;
      this.trigger.title = spName;
      this.agoEl.textContent = ago ? `· ${ago}` : '';

      const ariaPlay = this.lang === 'zh'
        ? `播放实时听鸟站刚刚录到的${spName}鸣声`
        : `Play recent ${spName} field clip`;
      const ariaOpen = this.lang === 'zh'
        ? `查看实时听鸟站记录（最新：${spName}，${ago}）`
        : `Open live station log (latest: ${spName}, ${ago})`;

      this.playBtn.setAttribute('aria-label', ariaPlay);
      this.trigger.setAttribute('aria-label', ariaOpen);
    }

    setWaveProgress(progress) {
      const n = this.barRects.length;
      const head = progress * (n - 1);
      const vbH = 26;
      const now = performance.now();

      this.barRects.forEach((rect, i) => {
        const isPlayed = progress >= 0 && i <= head;
        const isHead = progress >= 0 && Math.abs(i - head) < 0.95;
        rect.classList.toggle('is-played', isPlayed);
        rect.classList.toggle('is-head', isHead);

        const baseH = parseFloat(rect.dataset.baseH);
        let h = baseH;
        if (progress >= 0 && !reducedMotion.matches) {
          const dist = Math.abs(i - head);
          if (dist < 2.2) {
            const boost = Math.cos((dist / 2.2) * Math.PI * 0.5) * (3.2 + 2.8 * Math.sin(now * 0.025 + i));
            h = Math.min(vbH - 1, Math.max(3, baseH + boost));
          }
        }
        rect.setAttribute('height', h.toFixed(2));
        rect.setAttribute('y', ((vbH - h) * 0.5).toFixed(2));
      });
    }

    playLatest() {
      const latest = this.data.detections[0];
      if (!latest) return;
      const key = `chip:${this.stationId}:${latest.id}`;
      this.el.classList.add('is-playing');
      this.playBtn.setAttribute('aria-pressed', 'true');

      player.play({
        key,
        url: latest.audioUrl,
        fallbackUrl: latest.fallbackAudio,
        startTime: latest.startTime,
        endTime: latest.endTime,
        onProgress: (p) => this.setWaveProgress(p),
        onEnd: () => {
          this.el.classList.remove('is-playing');
          this.playBtn.setAttribute('aria-pressed', 'false');
          this.setWaveProgress(-1);
        },
      });
    }

    async switchStation(newId) {
      this.stationId = String(newId).trim();
      this.el.dataset.stationId = this.stationId;
      this.data = hydrateFallback(this.stationId);
      this.render();
      if (sheet.activeChip === this) sheet.render();
      await this.refresh();
    }

    async refresh() {
      try {
        const live = await fetchBirdWeatherStation(this.stationId);
        if (!this._lockedW) {
          const rect = this.el.getBoundingClientRect();
          if (rect.width > 0) {
            this.el.style.width = `${rect.width.toFixed(1)}px`;
            this.trigger.style.flex = '1 1 0';
            this.trigger.style.minWidth = '0';
            this.trigger.style.overflow = 'hidden';
            this._lockedW = true;
          }
        }
        this.data = live;
        this.render();
        if (sheet.activeChip === this) sheet.render();
      } catch (_) {
        this.data.mode = 'snapshot';
        this.render();
        if (sheet.activeChip === this) sheet.render();
      }
    }
  }

  function init(root = document) {
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
    const nodes = [...scope.querySelectorAll('.live-station')];
    if (!nodes.length) return;
    sheet.ensure();
    for (const el of nodes) {
      if (el.dataset.birdweatherStationMounted === '1') continue;
      el.dataset.birdweatherStationMounted = '1';
      instances.set(el, new LiveStationChip(el));
    }
  }

  function switchStation(target, stationId) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    const chip = el ? instances.get(el) : null;
    if (chip) return chip.switchStation(stationId);
    return Promise.resolve();
  }

  function refresh(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    const chip = el ? instances.get(el) : null;
    if (chip) return chip.refresh();
    return Promise.resolve();
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['live-soundscape/birdweather-station'] = {
    init,
    baseUrl: BASE_URL.href,
    switchStation,
    refresh,
    closeSheet: () => sheet.close(),
  };

  if (false) {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
})();

;

/* page:07-topo-cartography */
const root = document.documentElement;
    const themeBtn = document.getElementById('theme-cycle');
    const topoThemes = [
      { id: 'forest', mode: 0, label: '深林夜图', theme: 'dark' },
      { id: 'swiss',  mode: 1, label: '羊皮地形', theme: 'light' },
      { id: 'alpine', mode: 2, label: '高山暮色', theme: 'dark' }
    ];
    let themeIdx = 0;
    let themeMode = 0;

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        themeIdx = (themeIdx + 1) % topoThemes.length;
        const t = topoThemes[themeIdx];
        root.dataset.topoTheme = t.id;
        root.dataset.theme = t.theme;
        themeMode = t.mode;
        themeBtn.textContent = '主题 · ' + t.label;
      });
    }

    const canvas = document.getElementById('topo-canvas');
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: true });
    let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX / window.innerWidth;
      ty = e.clientY / window.innerHeight;
    }, { passive: true });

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
        uniform vec2 uMouse;
        uniform float uTime;
        uniform int uTheme;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.02;
            a *= 0.5;
          }
          return v;
        }
        float terrain(vec2 p, float t) {
          vec2 q = vec2(fbm(p + vec2(1.2, -0.7) + t * 0.02), fbm(p + vec2(-0.9, 1.8) - t * 0.015));
          return fbm(p + 0.6 * q);
        }

        void main() {
          float ar = uRes.x / uRes.y;
          vec2 p = vec2(vUv.x * 2.6 * ar, vUv.y * 2.6);
          float t = uTime;

          float h = terrain(p, t);
          // Crisp fwidth-antialiased intermediate & bold index contours
          float stepFine = h * 26.0;
          float dFine = abs(fract(stepFine - 0.5) - 0.5) / max(fwidth(stepFine), 0.0008);
          float lineFine = 1.0 - smoothstep(0.0, 1.35, dFine);

          float stepIdx = h * 5.2;
          float dIdx = abs(fract(stepIdx - 0.5) - 0.5) / max(fwidth(stepIdx), 0.0008);
          float lineIdx = 1.0 - smoothstep(0.0, 1.75, dIdx);

          // Hardware screen-space derivative NW hillshade (3x faster than 2 extra FBM lookups!)
          float hx = dFdx(h) * 42.0;
          float hy = dFdy(h) * 42.0;
          float shade = clamp(0.5 + (-hx + hy) * 2.2, 0.0, 1.0);

          // Cursor elevation ring highlight
          vec2 mp = vec2(uMouse.x * ar, 1.0 - uMouse.y);
          vec2 vp = vec2(vUv.x * ar, vUv.y);
          float md = distance(vp, mp);
          float probeGlow = smoothstep(0.24, 0.0, md);
          float probeRing = smoothstep(0.006, 0.0, abs(md - 0.055));

          vec3 bgLo, bgHi, cFine, cIdx, cProbe;
          if (uTheme == 1) {
            // Swisstopo warm parchment
            bgLo = vec3(0.91, 0.89, 0.82);
            bgHi = vec3(0.97, 0.95, 0.90);
            cFine = vec3(0.68, 0.56, 0.42);
            cIdx  = vec3(0.56, 0.30, 0.16);
            cProbe = vec3(0.62, 0.28, 0.12);
          } else if (uTheme == 2) {
            // Alpine hypsometric dusk
            bgLo = vec3(0.06, 0.10, 0.15);
            bgHi = vec3(0.13, 0.21, 0.28);
            cFine = vec3(0.32, 0.52, 0.66);
            cIdx  = vec3(0.95, 0.70, 0.40);
            cProbe = vec3(0.96, 0.72, 0.42);
          } else {
            // Deep forest cartography
            bgLo = vec3(0.065, 0.11, 0.085);
            bgHi = vec3(0.115, 0.185, 0.135);
            cFine = vec3(0.36, 0.55, 0.40);
            cIdx  = vec3(0.80, 0.90, 0.55);
            cProbe = vec3(0.82, 0.92, 0.56);
          }

          vec3 col = mix(bgLo, bgHi, smoothstep(0.25, 0.85, h) * 0.7 + shade * 0.3);
          col = mix(col, cFine, lineFine * (0.28 + probeGlow * 0.28));
          col = mix(col, cIdx,  lineIdx  * (0.58 + probeGlow * 0.35));
          col = mix(col, cProbe, probeRing * 0.55);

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
      const uMouse = gl.getUniformLocation(prog, 'uMouse');
      const uTime = gl.getUniformLocation(prog, 'uTime');
      const uTheme = gl.getUniformLocation(prog, 'uTheme');

      let _lw = 0, _lh = 0, _lastTs = 0;
      function resize(force = false) {
        const nw = window.innerWidth;
        const nh = Math.max(window.innerHeight, canvas.clientHeight || 0);
        if (!force && _lw && nw === _lw && Math.abs(nh - _lh) < 220) return false;
        _lw = nw; _lh = nh;
        const scale = Math.min(0.7, 1020 / Math.max(nw, 1));
        canvas.width = Math.max(1, Math.floor(nw * scale));
        canvas.height = Math.max(1, Math.floor(nh * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
        return true;
      }
      resize(true);
      window.addEventListener('resize', () => { if (resize(false)) { _lastTs = 0; frame(performance.now()); } });

      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
        mx += (tx - mx) * 0.08;
        my += (ty - my) * 0.08;
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uMouse, mx, my);
        gl.uniform1f(uTime, reduced ? 0 : ts * 0.001);
        gl.uniform1i(uTheme, themeMode);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        rafId = requestAnimationFrame(frame);
      }
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !rafId) rafId = requestAnimationFrame(frame);
      });
      rafId = requestAnimationFrame(frame);
    }
