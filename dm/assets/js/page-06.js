/* ../../widgets/life-list/field-bloom/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/widgets/life-list/field-bloom/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const DAISY = { count: 8, length: 25, width: 7, colors: ['#f5ebce', '#fff2d7'], center: '#d59148' };
  const PINK = { count: 5, length: 24, width: 12, colors: ['#dd8295', '#efacac'], center: '#783d56' };
  const BLUE = { count: 5, length: 23, width: 11, colors: ['#7eabd9', '#adcadd'], center: '#f1cd78' };
  const GOLD = { count: 5, length: 23, width: 12, colors: ['#dd974a', '#f2bf69'], center: '#8f563c' };
  const VIOLET = { count: 4, length: 24, width: 10, colors: ['#aa96cb', '#cab6e1'], center: '#836699' };

  const MARKS = [
    { x: 2, y: 9, size: 30, tilt: 12, delay: 0, flower: DAISY },
    { x: -28, y: 17, size: 23, tilt: -14, delay: 42, flower: PINK },
    { x: 33, y: 24, size: 24, tilt: 9, delay: 76, flower: BLUE },
    { x: -10, y: 43, size: 17, tilt: 24, delay: 106, flower: GOLD },
    { x: -47, y: 4, size: 18, tilt: -22, delay: 143, flower: VIOLET },
    { x: 49, y: 4, size: 22, tilt: 19, delay: 168 },
    { x: 16, y: 42, size: 10, tilt: -11, delay: 194, flower: PINK },
    { x: -52, y: 35, size: 12, tilt: -29, delay: 222 },
  ];

  function drawFlower(context, flower) {
    context.translate(32, 32);
    context.lineWidth = 0.75;
    context.strokeStyle = '#4d364848';

    for (let petal = 0; petal < flower.count; petal++) {
      const length = flower.length * (petal % 3 === 0 ? 0.9 : 1);
      const width = flower.width;
      context.save();
      context.rotate((petal * 2 * Math.PI) / flower.count);
      const color = context.createLinearGradient(0, -4, 0, -length);
      color.addColorStop(0, flower.colors[0]);
      color.addColorStop(1, flower.colors[1]);
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(-2, 1);
      context.bezierCurveTo(-width * 0.75, -5, -width, -length * 0.67, -width * 0.62, -length * 0.88);
      context.quadraticCurveTo(-width * 0.35, -length * 1.12, 0, -length);
      context.quadraticCurveTo(width * 0.49, -length * 1.13, width * 0.72, -length * 0.83);
      context.bezierCurveTo(width, -length * 0.55, width * 0.59, -7, 2, 1);
      context.closePath();
      context.fill();
      context.stroke();
      context.restore();
    }

    context.fillStyle = flower.center;
    context.beginPath();
    context.arc(0, 0, flower.count === 8 ? 7.5 : 5.5, 0, 2 * Math.PI);
    context.fill();
    context.fillStyle = '#fbe0b9';
    for (const [x, y] of [[-2.5, -1.5], [1.5, -2], [0, 2], [3, 1]]) {
      context.beginPath();
      context.arc(x, y, 0.9, 0, 2 * Math.PI);
      context.fill();
    }
  }

  function drawLeaves(context) {
    context.strokeStyle = '#9caa77';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(12, 54);
    context.quadraticCurveTo(36, 37, 52, 15);
    context.stroke();

    for (const [x, y, angle, color] of [[26, 45, -1.06, '#7c936d'], [37, 32, 0.65, '#adba83'], [46, 23, -0.44, '#8ea278']]) {
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(0, 0);
      context.quadraticCurveTo(-11, -11, 1, -24);
      context.quadraticCurveTo(10, -12, 0, 0);
      context.fill();
      context.restore();
    }
  }

  function mount(trigger) {
    if (trigger.dataset.fieldBloomMounted === '1') return;
    trigger.dataset.fieldBloomMounted = '1';

    if (!trigger.hasAttribute('aria-pressed')) {
      trigger.setAttribute('aria-pressed', 'false');
    }

    let bloom = trigger.querySelector('.bloom');
    if (!bloom) {
      bloom = document.createElement('span');
      bloom.className = 'bloom';
      bloom.setAttribute('aria-hidden', 'true');
      trigger.appendChild(bloom);
    }

    bloom.innerHTML = '';
    for (const mark of MARKS) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 96;
      const context = canvas.getContext('2d');
      if (!context) continue;
      context.scale(1.5, 1.5);
      if (mark.flower) drawFlower(context, mark.flower);
      else drawLeaves(context);
      canvas.style.setProperty('--x', `${mark.x}px`);
      canvas.style.setProperty('--y', `${mark.y}px`);
      canvas.style.setProperty('--size', `${mark.size}px`);
      canvas.style.setProperty('--tilt', `${mark.tilt}deg`);
      canvas.style.setProperty('--delay', `${mark.delay}ms`);
      bloom.append(canvas);
    }

    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') trigger.setAttribute('data-preview', '');
    });
    trigger.addEventListener('pointerleave', () => {
      trigger.removeAttribute('data-preview');
    });
    trigger.addEventListener('click', (event) => {
      if (event.pointerType === 'mouse' && trigger.hasAttribute('data-preview')) return;
      trigger.setAttribute('aria-pressed', String(trigger.getAttribute('aria-pressed') === 'false'));
    });
    trigger.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      trigger.removeAttribute('data-preview');
      trigger.setAttribute('aria-pressed', 'false');
    });
  }

  function init(root = document) {
    const list = root.matches?.('.bloom-trigger') ? [root] : [...root.querySelectorAll('.bloom-trigger')];
    for (const el of list) mount(el);
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['life-list/field-bloom'] = {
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

/* page:06-cyanotype-sunprint */
const themeBtn = document.getElementById('theme-cycle');
    const expModes = [
      { label: '深蓝晒', val: 0.68 },
      { label: '浅日光', val: 0.34 },
      { label: '暮蓝',   val: 0.92 }
    ];
    let expIdx = 0;
    let exposure = expModes[0].val;

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        expIdx = (expIdx + 1) % expModes.length;
        exposure = expModes[expIdx].val;
        themeBtn.textContent = '主题 · ' + expModes[expIdx].label;
      });
    }

    // WebGL2 Cyanotype Photogram Shader (feather silhouettes + watercolor emulsion wash + UV beam)
    const canvas = document.getElementById('cyano-canvas');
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
        uniform vec2 uMouse;
        uniform float uTime;
        uniform float uExp;

        float hash(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm(vec2 p) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.04;
            a *= 0.5;
          }
          return v;
        }
        mat2 rot(float a) {
          float c = cos(a), s = sin(a);
          return mat2(c, -s, s, c);
        }

        // Procedural feather photogram silhouette
        float feather(vec2 p, vec2 center, float angle, float scale) {
          vec2 q = rot(angle) * ((p - center) / scale);
          // Slight natural curve of rachis
          q.x -= 0.09 * q.y * q.y;
          float y = clamp(q.y, -0.55, 0.55);
          float env = smoothstep(-0.55, -0.1, q.y) * (1.0 - smoothstep(0.1, 0.56, q.y));
          float width = 0.145 * pow(max(env, 0.0), 0.72);
          // Fine feather barb striations
          float barbs = sin(q.y * 130.0 - abs(q.x) * 45.0) * 0.5 + 0.5;
          float notch = smoothstep(0.0, 0.03, abs(q.y - 0.14) + abs(q.x) * 0.25);
          float vane = smoothstep(width, width * 0.35, abs(q.x)) * env * mix(0.75, 1.0, barbs) * mix(0.65, 1.0, notch);
          float rachis = smoothstep(0.0085, 0.002, abs(q.x)) * smoothstep(-0.68, -0.5, q.y) * (1.0 - smoothstep(0.42, 0.55, q.y));
          return clamp(vane * 0.78 + rachis * 0.95, 0.0, 1.0);
        }

        void main() {
          float ar = uRes.x / uRes.y;
          vec2 uv = vUv;
          vec2 p = vec2((uv.x - 0.5) * ar, uv.y - 0.5);
          vec2 mp = vec2((uMouse.x - 0.5) * ar, (1.0 - uMouse.y - 0.5));

          // Cotton watercolor paper grain + chemical wash unevenness
          float paper = fbm(uv * vec2(ar * 9.0, 9.0));
          float fine = hash(gl_FragCoord.xy * 0.7) * 0.045;
          float wash = fbm(uv * 3.2 + vec2(1.4, -0.8));

          // Three drifting botanical/feather photograms
          float drift = sin(uTime * 0.28) * 0.025;
          float f1 = feather(p, vec2(0.46 * ar * 0.62, 0.14 + drift), -0.46 + drift * 1.4, 0.72);
          float f2 = feather(p, vec2(-0.44 * ar * 0.64, -0.16 - drift), 0.62 - drift, 0.64);
          float f3 = feather(p, vec2(0.18 * ar * 0.5, -0.34 + drift * 0.7), -1.15, 0.48);
          float photogram = clamp(max(f1, max(f2, f3)), 0.0, 1.0);

          // Cursor UV sunbeam lamp gently intensifies chemical exposure nearby
          float beam = exp(-dot(p - mp, p - mp) * 2.8);

          // Chemical cyanotype tone curve driven by uExp slider (0.15 unexposed -> 1.0 deep Prussian)
          vec3 unexposed = vec3(0.46, 0.56, 0.54);
          vec3 midCyan   = vec3(0.13, 0.36, 0.60);
          vec3 prussian  = vec3(0.055, 0.165, 0.345);
          vec3 deepBlue  = vec3(0.028, 0.085, 0.205);

          float e = clamp(uExp + beam * 0.14 + (wash - 0.5) * 0.16, 0.0, 1.0);
          vec3 baseCol = e < 0.45
            ? mix(unexposed, midCyan, e / 0.45)
            : (e < 0.78 ? mix(midCyan, prussian, (e - 0.45) / 0.33)
                        : mix(prussian, deepBlue, (e - 0.78) / 0.22));

          // Photogram blocks UV -> leaves luminous cyan-white ghost impression
          vec3 ghostCol = mix(vec3(0.62, 0.80, 0.90), vec3(0.88, 0.95, 0.99), uExp);
          vec3 col = mix(baseCol, ghostCol, photogram * (0.38 + uExp * 0.26));

          // Soft brush vignette & paper fiber
          float edgeDist = max(abs(uv.x - 0.5), abs(uv.y - 0.5));
          float brushEdge = smoothstep(0.46, 0.52, edgeDist + (paper - 0.5) * 0.06);
          col = mix(col, col * 0.78, brushEdge * 0.55);
          col += (paper - 0.5) * 0.055 + fine - 0.02;

          fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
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
      const uExp = gl.getUniformLocation(prog, 'uExp');

      let mx = 0.5, my = 0.45, tx = 0.5, ty = 0.45;
      window.addEventListener('pointermove', (e) => {
        tx = e.clientX / window.innerWidth;
        ty = e.clientY / window.innerHeight;
      }, { passive: true });

      let _lw = 0, _lh = 0, _lastTs = 0;
      function resize(force = false) {
        const nw = window.innerWidth;
        const nh = Math.max(window.innerHeight, canvas.clientHeight || 0);
        if (!force && _lw && nw === _lw && Math.abs(nh - _lh) < 220) return false;
        _lw = nw; _lh = nh;
        const scale = Math.min(0.55, 960 / Math.max(nw, 1));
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
        mx += (tx - mx) * 0.06;
        my += (ty - my) * 0.06;
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uMouse, mx, my);
        gl.uniform1f(uTime, reduced ? 0 : ts * 0.001);
        gl.uniform1f(uExp, exposure);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        rafId = requestAnimationFrame(frame);
      }
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !rafId) rafId = requestAnimationFrame(frame);
      });
      rafId = requestAnimationFrame(frame);
    }
