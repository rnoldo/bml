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

/* page:09-radar-nocturne */
const root = document.documentElement;
    const themeBtn = document.getElementById('theme-cycle');
    const modes = [
      { label: '终端体', casl: '0.15', mono: '0.85', slnt: '0.0', crt: 'on' },
      { label: '手写体', casl: '1.00', mono: '0.00', slnt: '-6.0', crt: 'off' }
    ];
    let modeIdx = 0;

    function applyMode(idx) {
      const m = modes[idx];
      root.style.setProperty('--axis-casl', m.casl);
      root.style.setProperty('--axis-mono', m.mono);
      root.style.setProperty('--axis-slnt', m.slnt);
      root.dataset.crt = m.crt;
      if (themeBtn) themeBtn.textContent = '主题 · ' + m.label;
    }
    applyMode(0);
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        modeIdx = (modeIdx + 1) % modes.length;
        applyMode(modeIdx);
      });
    }

    // Canvas Doppler NEXRAD Radar Sweep + Pre-rendered Static Grid + Cached ASCII Wind Field
    const canvas = document.getElementById('radar-canvas');
    const ctx = canvas.getContext('2d');
    const gridCache = document.createElement('canvas');
    const gCtx = gridCache.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, rafId = 0;

    // 48 migrating nocturnal bird echoes moving slowly SSE across radar
    const flocks = Array.from({ length: 48 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.14 + Math.random() * 0.78,
      size: 2.2 + Math.random() * 5.2,
      speed: 0.00018 + Math.random() * 0.00028,
      amber: Math.random() < 0.24,
      glow: 0
    }));

    const asciiChars = ['.', ':', '-', '~', '/'];

    function buildStaticGrid() {
      gridCache.width = w;
      gridCache.height = h;
      gCtx.fillStyle = '#060e0a';
      gCtx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.hypot(w, h) * 0.54;

      // Subtle background ASCII wind grid baked into static backdrop
      gCtx.font = '11px ui-monospace, monospace';
      gCtx.fillStyle = 'rgba(82, 240, 156, 0.075)';
      const step = 48;
      for (let y = 24; y < h; y += step) {
        for (let x = 22; x < w; x += step) {
          const wave = Math.sin(x * 0.012) + Math.cos(y * 0.015);
          const idx = Math.floor(((wave + 2) / 4) * asciiChars.length) % asciiChars.length;
          gCtx.fillText(asciiChars[idx], x, y);
        }
      }

      // Concentric range rings & azimuth crosshairs baked ONCE
      gCtx.strokeStyle = 'rgba(82, 240, 156, 0.11)';
      gCtx.lineWidth = 1;
      for (let i = 1; i <= 5; i++) {
        gCtx.beginPath();
        gCtx.arc(cx, cy, (maxR / 5) * i, 0, Math.PI * 2);
        gCtx.stroke();
      }
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        gCtx.beginPath();
        gCtx.moveTo(cx, cy);
        gCtx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
        gCtx.stroke();
      }
    }

    let _lw = 0, _lh = 0, _lastTs = 0;
    function resize() {
      const nw = window.innerWidth;
      const nh = Math.max(window.innerHeight, canvas.clientHeight || 0);
      if (_lw && nw === _lw && Math.abs(nh - _lh) < 220) return;
      _lw = nw; _lh = nh;
      w = nw;
      h = nh;
      canvas.width = w;
      canvas.height = h;
      buildStaticGrid();
    }
    requestAnimationFrame(resize);
    window.addEventListener('resize', resize);

    let sweep = 0, lastFluxTick = -1;

    function draw(ts) {
      if (document.hidden) { rafId = 0; return; }
      if (ts - _lastTs < 32 && !reduced) { rafId = requestAnimationFrame(draw); return; }
      _lastTs = ts;
      const t = (ts || 0) * 0.001;
      if (!reduced) sweep = (t * 0.62) % (Math.PI * 2);

      ctx.drawImage(gridCache, 0, 0);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.hypot(w, h) * 0.54;

      // Rotating phosphor sweep wedge
      const wedgeArc = 0.75;
      for (let s = 0; s < 12; s++) {
        const frac = s / 12;
        const a0 = sweep - frac * wedgeArc;
        const a1 = sweep - (frac + 1 / 12) * wedgeArc;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR, a1, a0);
        ctx.closePath();
        ctx.fillStyle = `rgba(82, 240, 156, ${(1 - frac) * 0.07})`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweep) * maxR, cy + Math.sin(sweep) * maxR);
      ctx.strokeStyle = 'rgba(130, 255, 185, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Migrating nocturnal bird flock echoes
      let activeCount = 0;
      for (let i = 0; i < flocks.length; i++) {
        const f = flocks[i];
        if (!reduced) {
          f.angle += f.speed * 0.4;
          f.dist = 0.14 + ((f.dist - 0.14 + f.speed * 0.12) % 0.78);
        }
        const diff = (sweep - f.angle + Math.PI * 4) % (Math.PI * 2);
        if (diff < 0.22) f.glow = 1;
        else f.glow = Math.max(0.08, f.glow * 0.985);
        if (f.glow > 0.35) activeCount++;

        const fx = cx + Math.cos(f.angle) * (f.dist * maxR);
        const fy = cy + Math.sin(f.angle) * (f.dist * maxR);
        const grad = ctx.createRadialGradient(fx, fy, 0, fx, fy, f.size * 3.2);
        const rgb = f.amber ? '244, 189, 90' : '82, 240, 156';
        grad.addColorStop(0, `rgba(${rgb}, ${f.glow * 0.85})`);
        grad.addColorStop(0.45, `rgba(${rgb}, ${f.glow * 0.3})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx, fy, f.size * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) rafId = requestAnimationFrame(draw);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reduced && !rafId) rafId = requestAnimationFrame(draw);
    });
    draw(0);
