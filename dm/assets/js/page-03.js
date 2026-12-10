/* page:03-tategaki-washi */
// Responsive default: horizontal on narrow phones, vertical-rl on wider screens
    const root = document.documentElement;
    const themeBtn = document.getElementById('theme-cycle');
    const stage = document.getElementById('scroll-stage');

    function setWriting(mode) {
      root.dataset.writing = mode;
      if (themeBtn) themeBtn.textContent = mode === 'vertical' ? '排式 · 竖排' : '排式 · 横排';
    }

    setWriting(window.innerWidth < 680 ? 'horizontal' : 'vertical');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        setWriting(root.dataset.writing === 'vertical' ? 'horizontal' : 'vertical');
      });
    }

    // Smooth wheel-to-horizontal scroll when in vertical-rl mode
    stage.addEventListener('wheel', (e) => {
      if (root.dataset.writing !== 'vertical') return;
      if (stage.scrollWidth <= stage.clientWidth + 4) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        stage.scrollLeft -= e.deltaY;
      }
    }, { passive: false });

    (() => { const tile = document.getElementById('washi-grain'); if (tile) tile.style.backgroundImage = "url('../assets/shared/grain.webp')"; })();

    // Pre-rendered Sumi-e ink-wash ridges (drawn ONCE on resize) + ultra-lightweight drifting mist
    const canvas = document.getElementById('sumie-canvas');
    const ctx = canvas.getContext('2d');
    const ridgeCache = document.createElement('canvas');
    const rCtx = ridgeCache.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, rafId = 0, lastDraw = 0;

    function drawRidgeTo(target, baseY, amp, freq, phase, color, blurPx) {
      target.save();
      if (blurPx) target.filter = `blur(${blurPx}px)`;
      target.beginPath();
      target.moveTo(-20, h + 20);
      for (let x = -20; x <= w + 20; x += 24) {
        const y = baseY
          + Math.sin(x * freq + phase) * amp
          + Math.sin(x * freq * 2.3 - phase * 0.7) * (amp * 0.42)
          + Math.cos(x * freq * 0.55 + phase * 1.4) * (amp * 0.35);
        target.lineTo(x, y);
      }
      target.lineTo(w + 20, h + 20);
      target.closePath();
      target.fillStyle = color;
      target.fill();
      target.restore();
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
      ridgeCache.width = w;
      ridgeCache.height = h;
      rCtx.clearRect(0, 0, w, h);
      drawRidgeTo(rCtx, h * 0.78, 34, 0.0032, 0.6, 'rgba(72, 82, 76, 0.055)', 6);
      drawRidgeTo(rCtx, h * 0.85, 26, 0.0046, 2.2, 'rgba(54, 62, 58, 0.07)', 3);
      drawRidgeTo(rCtx, h * 0.92, 18, 0.0062, 4.1, 'rgba(42, 48, 44, 0.085)', 1.5);
    }
    requestAnimationFrame(resize);
    window.addEventListener('resize', resize);

    function render(ts) {
      if (document.hidden) { rafId = 0; return; }
      if (!reduced && ts && ts - lastDraw < 33) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDraw = ts || 0;
      const t = lastDraw * 0.00018;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(ridgeCache, 0, 0);

      for (let i = 0; i < 3; i++) {
        const mx = ((t * 140 * (i + 1) + i * 380) % (w + 520)) - 260;
        const my = h * (0.76 + i * 0.07);
        const grad = ctx.createRadialGradient(mx, my, 10, mx, my, 240);
        grad.addColorStop(0, 'rgba(250, 245, 232, 0.65)');
        grad.addColorStop(1, 'rgba(250, 245, 232, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(mx - 240, my - 120, 480, 240);
      }

      if (!reduced) rafId = requestAnimationFrame(render);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reduced && !rafId) rafId = requestAnimationFrame(render);
    });
    render(0);
