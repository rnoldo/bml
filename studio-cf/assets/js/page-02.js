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

/* ../../widgets/badges/reviewer-mark/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/badges/reviewer-mark/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const DEFAULT_SHEETS = {
    zh: {
      title: '观鸟记录本 · 2024–25',
      count: '标红 3 条',
      rows: [
        { red: false, species: '北红尾鸲', meta: '10.18 · 3 只' },
        { red: true, species: '白喉林莺', sub: '2024.10.18 · 浙江舟山', tag: '国新' },
        { red: false, species: '黑水鸡', meta: '11.09 · 5 只' },
        { red: true, species: '白鹤', sub: '2024.11.09 · 钱塘江口', tag: '省新' },
        { red: true, species: '彩鹮', sub: '2025.04.12 · 杭州西溪', tag: '市新' },
        { red: false, species: '白头鹎', meta: '04.12 · 8 只' },
      ],
    },
    en: {
      title: 'FIELD LOG · 2024–25',
      count: '3 marked in red',
      rows: [
        { red: false, species: 'Daurian Redstart', meta: 'Oct 18 · ×3' },
        { red: true, species: 'Lesser Whitethroat', sub: '2024.10.18 · Zhoushan Coast', tag: 'NAT’L' },
        { red: false, species: 'Eurasian Moorhen', meta: 'Nov 09 · ×5' },
        { red: true, species: 'Siberian Crane', sub: '2024.11.09 · Qiantang Estuary', tag: 'PROV' },
        { red: true, species: 'Glossy Ibis', sub: '2025.04.12 · Xixi Wetland', tag: 'CITY' },
        { red: false, species: 'Light-vented Bulbul', meta: 'Apr 12 · ×8' },
      ],
    },
  };

  const CHECK_SVG = `<svg class="sheet-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5 L6.2 12.2 L13.5 4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  let svgUid = 0;
  function buildNotebookSvg(uid) {
    return `<svg class="nb-svg" viewBox="0 0 118 102" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}-cover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8b6240"/>
          <stop offset="100%" stop-color="#644228"/>
        </linearGradient>
        <linearGradient id="${uid}-paper" x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stop-color="#fcf9f0"/>
          <stop offset="100%" stop-color="#f2ead7"/>
        </linearGradient>
        <linearGradient id="${uid}-spine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#533620"/>
          <stop offset="45%" stop-color="#7d5636"/>
          <stop offset="100%" stop-color="#4c301b"/>
        </linearGradient>
      </defs>
      <rect x="11" y="10" width="99" height="86" rx="5.5" fill="rgba(0,0,0,0.28)" transform="translate(2 3)"/>
      <path d="M84 91 L84 101 L88.5 97.4 L93 101 L93 91 Z" fill="#c9362b"/>
      <rect x="8" y="6" width="102" height="88" rx="5.5" fill="url(#${uid}-cover)"/>
      <rect x="19" y="10" width="88" height="81" rx="2.5" fill="#ddd4bf"/>
      <rect x="18" y="9" width="87" height="80" rx="2.5" fill="#eae2ce"/>
      <rect x="17" y="8" width="86" height="79" rx="2.2" fill="url(#${uid}-paper)"/>
      <path d="M8 11.5 A5.5 5.5 0 0 1 13.5 6 L19.5 6 L19.5 94 L13.5 94 A5.5 5.5 0 0 1 8 88.5 Z" fill="url(#${uid}-spine)"/>
      <line x1="17.5" y1="7" x2="17.5" y2="93" stroke="rgba(255,244,226,0.22)" stroke-width="0.9"/>
      <line x1="19.5" y1="7" x2="19.5" y2="93" stroke="rgba(35,18,8,0.38)" stroke-width="1"/>
      <g stroke="#d4d7d2" stroke-width="0.75">
        <line x1="20" y1="20.5" x2="100" y2="20.5"/>
        <line x1="20" y1="31.5" x2="100" y2="31.5"/>
        <line x1="20" y1="42.5" x2="100" y2="42.5"/>
        <line x1="20" y1="53.5" x2="100" y2="53.5"/>
        <line x1="20" y1="64.5" x2="100" y2="64.5"/>
        <line x1="20" y1="75.5" x2="100" y2="75.5"/>
      </g>
      <line x1="33.5" y1="8.5" x2="33.5" y2="86.5" stroke="#e4a49c" stroke-width="0.85"/>
      <line x1="38" y1="14.5" x2="56" y2="14.5" stroke="#a6a194" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
      <circle cx="94" cy="14.5" r="1.4" fill="#c73529" opacity="0.75"/>
      <path d="M38 26.2 Q50 25.6 64 26.3" fill="none" stroke="#928e82" stroke-width="2" stroke-linecap="round" opacity="0.52"/>
      <line x1="84" y1="26.2" x2="94" y2="26.2" stroke="#a7a396" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
      <rect x="35.5" y="33.2" width="62" height="7.6" rx="1.6" fill="rgba(208,52,40,0.11)"/>
      <path class="nb-tick nb-tick--1" d="M23.5 37.2 L26.1 39.7 L31.2 33.8" fill="none" stroke="#c92e23" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="nb-redline nb-redline--1" d="M38.5 37.1 Q56 36.4 76 37.2" fill="none" stroke="#c92e23" stroke-width="2.4" stroke-linecap="round"/>
      <path class="nb-under nb-under--1" d="M38 40.3 Q58 39.8 77.5 40.2" fill="none" stroke="#d84a3c" stroke-width="0.95" stroke-linecap="round"/>
      <circle cx="92.5" cy="37.1" r="2.1" fill="#c92e23"/>
      <path d="M38 48.2 Q53 47.7 69 48.3" fill="none" stroke="#928e82" stroke-width="2" stroke-linecap="round" opacity="0.48"/>
      <line x1="86" y1="48.2" x2="95" y2="48.2" stroke="#a7a396" stroke-width="1.4" stroke-linecap="round" opacity="0.42"/>
      <rect x="35.5" y="55.2" width="62" height="7.6" rx="1.6" fill="rgba(208,52,40,0.11)"/>
      <path class="nb-tick nb-tick--2" d="M23.5 59.1 L26.1 61.6 L31.2 55.8" fill="none" stroke="#c92e23" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="nb-redline nb-redline--2" d="M38.5 59.1 Q52 58.5 67 59.2" fill="none" stroke="#c92e23" stroke-width="2.4" stroke-linecap="round"/>
      <path class="nb-under nb-under--2" d="M38 62.3 Q54 61.8 68.5 62.2" fill="none" stroke="#d84a3c" stroke-width="0.95" stroke-linecap="round"/>
      <circle cx="92.5" cy="59.1" r="2.1" fill="#c92e23"/>
      <rect x="35.5" y="66.2" width="62" height="7.6" rx="1.6" fill="rgba(208,52,40,0.11)"/>
      <path class="nb-tick nb-tick--3" d="M23.5 70.1 L26.1 72.6 L31.2 66.8" fill="none" stroke="#c92e23" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="nb-redline nb-redline--3" d="M38.5 70.1 Q54 69.5 71 70.2" fill="none" stroke="#c92e23" stroke-width="2.4" stroke-linecap="round"/>
      <path class="nb-under nb-under--3" d="M38 73.3 Q56 72.8 72.5 73.2" fill="none" stroke="#d84a3c" stroke-width="0.95" stroke-linecap="round"/>
      <circle cx="92.5" cy="70.1" r="2.1" fill="#c92e23"/>
      <path d="M38 81.1 Q49 80.7 61 81.2" fill="none" stroke="#928e82" stroke-width="1.9" stroke-linecap="round" opacity="0.44"/>
      <path d="M95.5 87 L103 79.5 L103 84.8 A2.2 2.2 0 0 1 100.8 87 Z" fill="#e2d9c2"/>
      <path d="M95.5 87 L95.5 81.2 A1.7 1.7 0 0 1 97.2 79.5 L103 79.5 Z" fill="#f7f1e1"/>
    </svg>`;
  }

  let sheet = null;
  let sheetTitle = null;
  let sheetCount = null;
  let sheetLines = null;
  let activeBtn = null;
  let hideTimer = null;
  let lockedByClick = false;
  let globalsBound = false;

  function ensureSheet() {
    if (sheet && document.body.contains(sheet)) return sheet;
    sheet = document.getElementById('notebook-sheet');
    if (!sheet) {
      sheet = document.createElement('aside');
      sheet.id = 'notebook-sheet';
      sheet.className = 'notebook-sheet';
      sheet.setAttribute('role', 'tooltip');
      sheet.setAttribute('aria-hidden', 'true');
      sheet.innerHTML = `
        <div class="sheet-paper">
          <div class="sheet-head">
            <span class="sheet-title"></span>
            <span class="sheet-count"></span>
          </div>
          <ul class="sheet-lines" aria-live="polite"></ul>
        </div>
        <span class="sheet-notch" aria-hidden="true"></span>`;
      document.body.appendChild(sheet);
    }
    sheetTitle = sheet.querySelector('.sheet-title');
    sheetCount = sheet.querySelector('.sheet-count');
    sheetLines = sheet.querySelector('.sheet-lines');
    return sheet;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function resolveSheetData(btn) {
    if (btn.dataset.sheetId) {
      const dataEl = document.getElementById(btn.dataset.sheetId);
      if (dataEl) {
        try {
          return JSON.parse(dataEl.textContent);
        } catch (err) {
          console.error('[reviewer-mark] Invalid sheet JSON:', err);
        }
      }
    }
    if (btn.dataset.sheet) {
      try {
        return JSON.parse(btn.dataset.sheet);
      } catch (err) {
        console.error('[reviewer-mark] Invalid data-sheet JSON:', err);
      }
    }
    const lang = btn.dataset.lang || 'zh';
    return DEFAULT_SHEETS[lang] || DEFAULT_SHEETS.zh;
  }

  function renderSheet(btn) {
    ensureSheet();
    const data = resolveSheetData(btn);
    if (!data) return;
    if (sheetTitle) sheetTitle.textContent = data.title || '';
    if (sheetCount) sheetCount.textContent = data.count || '';
    if (sheetLines) {
      sheetLines.innerHTML = (data.rows || []).map((r) => {
        if (!r.red) {
          return `
            <li class="sheet-row sheet-row--normal">
              <span class="sheet-margin" aria-hidden="true"></span>
              <span class="sheet-body"><span class="sheet-species">${escapeHtml(r.species)}</span></span>
              <span class="sheet-meta">${escapeHtml(r.meta)}</span>
            </li>`;
        }
        return `
          <li class="sheet-row sheet-row--red">
            <span class="sheet-margin">${CHECK_SVG}</span>
            <span class="sheet-body">
              <span class="sheet-species">${escapeHtml(r.species)}</span>
              <span class="sheet-sub">${escapeHtml(r.sub)}</span>
            </span>
            <span class="sheet-tag">${escapeHtml(r.tag)}</span>
          </li>`;
      }).join('');
    }
  }

  function positionSheet(btn) {
    if (!sheet) return;
    const rect = btn.getBoundingClientRect();
    const sw = sheet.offsetWidth;
    const sh = sheet.offsetHeight;
    const margin = 12;
    const gap = 14;

    const cx = rect.left + rect.width / 2;
    let tx = cx - sw / 2;
    tx = Math.max(margin, Math.min(window.innerWidth - sw - margin, tx));

    let ty = rect.top - sh - gap;
    let isBelow = false;
    if (ty < margin) {
      ty = rect.bottom + gap;
      isBelow = true;
    }

    const ax = Math.max(24, Math.min(sw - 24, cx - tx));
    sheet.classList.toggle('is-below', isBelow);
    sheet.style.setProperty('--tx', `${Math.round(tx)}px`);
    sheet.style.setProperty('--ty', `${Math.round(ty)}px`);
    sheet.style.setProperty('--ax', `${Math.round(ax)}px`);
  }

  function openSheet(btn, { lock = false } = {}) {
    ensureSheet();
    clearTimeout(hideTimer);
    if (activeBtn && activeBtn !== btn) {
      activeBtn.classList.remove('is-open');
      activeBtn.setAttribute('aria-expanded', 'false');
    }
    activeBtn = btn;
    lockedByClick = lock;
    btn.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');

    renderSheet(btn);
    sheet.setAttribute('aria-hidden', 'false');
    positionSheet(btn);
    sheet.classList.add('is-open');
  }

  function closeSheet(delay = 0) {
    clearTimeout(hideTimer);
    const run = () => {
      if (activeBtn) {
        activeBtn.classList.remove('is-open');
        activeBtn.setAttribute('aria-expanded', 'false');
        activeBtn = null;
      }
      lockedByClick = false;
      if (sheet) {
        sheet.classList.remove('is-open');
        sheet.setAttribute('aria-hidden', 'true');
      }
    };
    if (delay > 0) hideTimer = setTimeout(run, delay);
    else run();
  }

  function bindGlobals() {
    if (globalsBound) return;
    globalsBound = true;
    document.addEventListener('click', (e) => {
      if (activeBtn && !e.target.closest('.field-notebook')) closeSheet(0);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeBtn) closeSheet(0);
    });
    window.addEventListener('scroll', () => {
      if (activeBtn) positionSheet(activeBtn);
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (activeBtn) positionSheet(activeBtn);
    });
  }

  function mount(btn) {
    if (btn.dataset.reviewerMarkMounted === '1') return;
    btn.dataset.reviewerMarkMounted = '1';

    ensureSheet();
    bindGlobals();

    if (!btn.querySelector('.nb-svg')) {
      svgUid += 1;
      btn.innerHTML = buildNotebookSvg(`nb-${svgUid}`);
    }
    if (!btn.hasAttribute('aria-controls')) btn.setAttribute('aria-controls', 'notebook-sheet');
    if (!btn.hasAttribute('aria-expanded')) btn.setAttribute('aria-expanded', 'false');

    btn.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      openSheet(btn, { lock: false });
    });
    btn.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch' || lockedByClick) return;
      closeSheet(90);
    });
    btn.addEventListener('focus', () => openSheet(btn, { lock: false }));
    btn.addEventListener('blur', () => {
      if (!lockedByClick) closeSheet(60);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeBtn === btn && lockedByClick) closeSheet(0);
      else openSheet(btn, { lock: true });
    });
  }

  function init(root = document) {
    const list = root.matches?.('.field-notebook') ? [root] : [...root.querySelectorAll('.field-notebook')];
    for (const el of list) mount(el);
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['badges/reviewer-mark'] = {
    init,
    close: () => closeSheet(0),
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

/* page:02-audubon-tufte */
(() => { const tile = document.getElementById('paper-fiber'); if (tile) tile.style.backgroundImage = "url('../assets/shared/grain.webp')"; })();

    const root = document.documentElement;
    const themeBtn = document.getElementById('theme-cycle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const warm = root.dataset.paperTone === 'lamp';
        if (warm) {
          delete root.dataset.paperTone;
          themeBtn.textContent = '主题 · 棉纸';
        } else {
          root.dataset.paperTone = 'lamp';
          themeBtn.textContent = '主题 · 暖纸';
        }
      });
    }
