/* ../../site/shared/dapple-gl.js */
/* 5-Pass WebGL2 Dappled Sunlight Engine (inspired by emilycampbell.co / Humans Since 1982)
   Passes:
     1. Skewed / rotated vignette light field
     2. Dual-axis sine wave breeze distortion
     3. 44-deg animated Worley cellular leaf-shadow displacement
     4. 24-iteration golden-angle spiral bokeh blur with highlight bloom
     5. Multiply / screen / lighten composite onto time-of-day paper base
   Plus:
     - 192x192 procedural offscreen paper grain overlay (soft-light, 0.06 opacity)
     - 4 solar palettes (morning, midday, golden, moonlight) with 0.03/frame lerp
     - Damped pointer tracking with gentle mouseleave recentering
     - Light-on overlay with 1100ms delayed RAF pause & background-tab sleep
*/
(() => {
  const canvas = document.getElementById('dapple-canvas');
  const grainEl = document.getElementById('dapple-grain');
  if (!canvas) return;

  const root = document.documentElement;
  const body = document.body;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* -------------------------------------------------------------
     1. Solar Palettes & Time-of-Day Calculator (Hangzhou default)
     ------------------------------------------------------------- */
  const PALETTES = {
    morning: {
      hexBg: '#f9dcc3',
      bg: [0.976, 0.863, 0.765],
      vignette: [0.741, 0.741, 0.741],
      output: [1.0, 0.937, 0.898],
      blendLight: 0.55,
      blendDark: 0.55,
      blendMode: 0,
      label: 'Morning',
    },
    midday: {
      hexBg: '#f9f7f6',
      bg: [0.976, 0.969, 0.965],
      vignette: [0.769, 0.694, 0.694],
      output: [1.0, 0.988, 0.980],
      blendLight: 0.08,
      blendDark: 0.16,
      blendMode: 0,
      label: 'Midday',
    },
    golden: {
      hexBg: '#fbcbbc',
      bg: [0.984, 0.796, 0.737],
      vignette: [0.161, 0.082, 0.137],
      output: [1.0, 0.969, 0.761],
      blendLight: 0.43,
      blendDark: 0.12,
      blendMode: 0,
      label: 'Golden',
    },
    moonlight: {
      hexBg: '#66718f',
      bg: [0.4, 0.443, 0.561],
      vignette: [0.031, 0.031, 0.067],
      output: [0.663, 0.69, 0.78],
      blendLight: 0.87,
      blendDark: 0.87,
      blendMode: 0,
      label: 'Moonlight',
    },
  };

  const MODE_ORDER = ['morning', 'golden', 'midday', 'moonlight'];

  // Solar sunrise/sunset calculation (Hangzhou: 30.2741 N, 120.1551 E, UTC+8)
  function computeSolarMode(lat = 30.2741, lon = 120.1551, tz = 'Asia/Shanghai') {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);

    const get = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
    const year = get('year');
    const month = get('month');
    const day = get('day');
    const hour = get('hour');
    const minute = get('minute');

    const startOfYear = Date.UTC(year, 0, 1);
    const todayUtc = Date.UTC(year, month - 1, day);
    const doy = Math.floor((todayUtc - startOfYear) / 86400000) + 1;

    const gamma = ((2 * Math.PI) / 365) * (doy - 1);
    const eqTime =
      229.18 *
      (0.000075 +
        0.001868 * Math.cos(gamma) -
        0.032077 * Math.sin(gamma) -
        0.014615 * Math.cos(2 * gamma) -
        0.040849 * Math.sin(2 * gamma));
    const decl =
      0.006918 -
      0.399912 * Math.cos(gamma) +
      0.070257 * Math.sin(gamma) -
      0.006758 * Math.cos(2 * gamma) +
      0.000907 * Math.sin(2 * gamma) -
      0.002697 * Math.cos(3 * gamma) +
      0.00148 * Math.sin(3 * gamma);

    const latRad = (lat * Math.PI) / 180;
    const zenithRad = (90.833 * Math.PI) / 180;
    const cosHa =
      Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(decl)) -
      Math.tan(latRad) * Math.tan(decl);
    const haDeg = (Math.acos(Math.max(-1, Math.min(1, cosHa))) * 180) / Math.PI;

    const utcOffsetMin = 480; // Asia/Shanghai UTC+8
    const sunriseMin = 30 * Math.round((720 - 4 * (lon + haDeg) - eqTime + utcOffsetMin) / 30);
    const sunsetMin = 30 * Math.round((720 - 4 * (lon - haDeg) - eqTime + utcOffsetMin) / 30);

    const x = hour * 60 + minute;
    if (x < sunriseMin || x >= sunsetMin) return 'moonlight';
    if (x < sunriseMin + 120) return 'morning';
    if (x < sunsetMin - 60) return 'midday';
    return 'golden';
  }

  /* -------------------------------------------------------------
     2. Procedural 192x192 Paper Grain Texture
     ------------------------------------------------------------- */
  function initGrainOverlay() {
    if (!grainEl) return;
    grainEl.style.backgroundImage = "url('../assets/shared/grain.webp')";
    requestAnimationFrame(() => {
      grainEl.classList.add('is-ready');
    });
  }

  /* -------------------------------------------------------------
     3. State Sync (dayMode & lightOn)
     ------------------------------------------------------------- */
  // Default to morning sunlight (Lin's signature dawn birding light);
  // visitors can click the clock/mode control to step through all 4 solar palettes.
  let currentMode = PALETTES[root.dataset.dayMode] ? root.dataset.dayMode : 'morning';
  let lightOn = root.dataset.lightOn === 'true';

  const cur = {
    bg: [...PALETTES[currentMode].bg],
    vignette: [...PALETTES[currentMode].vignette],
    output: [...PALETTES[currentMode].output],
    blendLight: PALETTES[currentMode].blendLight,
    blendDark: PALETTES[currentMode].blendDark,
    blendMode: PALETTES[currentMode].blendMode,
  };

  function syncDomAttributes() {
    root.dataset.dayMode = currentMode;
    body.dataset.dayMode = currentMode;
    root.dataset.theme = currentMode === 'moonlight' ? 'dark' : 'light';
    root.dataset.lightOn = String(lightOn);
    body.dataset.lightOn = String(lightOn);

    if (themeMeta) {
      const color = lightOn
        ? currentMode === 'moonlight'
          ? '#0a0d18'
          : '#ffffff'
        : PALETTES[currentMode].hexBg;
      themeMeta.setAttribute('content', color);
    }

    window.dispatchEvent(
      new CustomEvent('dapple:change', {
        detail: {
          mode: currentMode,
          label: PALETTES[currentMode].label,
          lightOn,
        },
      })
    );
  }

  /* -------------------------------------------------------------
     4. WebGL2 5-Pass Pipeline
     ------------------------------------------------------------- */
  syncDomAttributes();
  initGrainOverlay();
  // Provide immediate API before deferred WebGL boot completes
  window.dappleLight = {
    setDayMode(mode) { if (!PALETTES[mode]) return; currentMode = mode; syncDomAttributes(); },
    getDayMode: () => currentMode,
    cycleDayMode() { const next = MODE_ORDER[(MODE_ORDER.indexOf(currentMode) + 1) % MODE_ORDER.length]; this.setDayMode(next); return next; },
    setLightOn(on) { lightOn = Boolean(on); syncDomAttributes(); },
    isLightOn: () => lightOn,
    getSolarMode: () => computeSolarMode(),
    palettes: PALETTES,
  };
  function bootDappleWebGL() {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: true,
  });

  if (!gl) {
    // Graceful fallback to CSS .dapple-light
    root.dataset.webgl = 'fallback';
    initGrainOverlay();
    syncDomAttributes();
    window.dappleLight = {
      setDayMode(mode) {
        if (!PALETTES[mode]) return;
        currentMode = mode;
        syncDomAttributes();
      },
      getDayMode: () => currentMode,
      cycleDayMode() {
        const next = MODE_ORDER[(MODE_ORDER.indexOf(currentMode) + 1) % MODE_ORDER.length];
        this.setDayMode(next);
        return next;
      },
      setLightOn(on) {
        lightOn = Boolean(on);
        syncDomAttributes();
      },
      isLightOn: () => lightOn,
      getSolarMode: () => computeSolarMode(),
      palettes: PALETTES,
    };
    return;
  }

  root.dataset.webgl = 'active';
  const hasFloat = !matchMedia('(pointer: coarse)').matches && !!gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('OES_texture_float_linear');

  const VERT_SRC = `#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

  const PASS1_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uResolution;
uniform vec2 uPos;
uniform vec2 uMousePos;
uniform vec2 uTrackMouse;
uniform float uRadius;
uniform float uFalloff;
uniform float uSkew;
uniform float uAngle;
uniform vec3 uClearColor;
uniform vec3 uVignetteColor;
const float TWO_PI = 6.28318530718;
mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}
void main() {
  vec2 ar = vec2(uResolution.x / uResolution.y, 1.0);
  vec2 sk = vec2(uSkew, 1.0 - uSkew);
  float hr = uRadius * 0.5;
  float inner = hr - uFalloff * hr * 0.5;
  float outer = hr + uFalloff * hr * 0.5;
  mat2 r = rot(uAngle * TWO_PI);
  vec2 pos = uPos + (uMousePos - 0.5) * 0.15 * uTrackMouse;
  float d = distance(vUv * ar * r * sk, pos * ar * r * sk);
  fragColor = mix(vec4(uClearColor, 0.0), vec4(uVignetteColor, 1.0), smoothstep(inner, outer, d));
}`;

  const PASS2_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D tInput;
uniform vec2 uResolution;
uniform float uTime;
uniform float uFrequency;
uniform float uAmplitude;
uniform float uRotation;
uniform float uMixRadius;
uniform vec2 uPos;
uniform vec2 uMousePos;
uniform vec2 uTrackMouse;
const float PI3 = 1.04709283144;
void main() {
  vec2 uv = vUv;
  vec2 wc = uv * 2.0 - 1.0;
  float t = uTime * 0.25;
  float freq = 20.0 * uFrequency;
  float amp = uAmplitude * 0.2;
  vec2 wavePos = uPos + (uMousePos - 0.5) * 0.3 * uTrackMouse;
  float wX = sin((wc.y + wavePos.y) * freq + t * PI3) * amp;
  float wY = sin((wc.x - wavePos.x) * freq + t * PI3) * amp;
  wc += vec2(mix(wX, 0.0, uRotation), mix(0.0, wY, uRotation));
  vec2 finalUV = wc * 0.5 + 0.5;
  float ar = uResolution.x / uResolution.y;
  vec2 mPos = uPos + (uMousePos - 0.5) * uTrackMouse;
  float d = max(0.0, 1.0 - distance(uv * vec2(ar, 1.0), mPos * vec2(ar, 1.0)) * 4.0 * (1.0 - uMixRadius));
  fragColor = texture(tInput, mix(uv, finalUV, d));
}`;

  const PASS3_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D tInput;
uniform vec2 uResolution;
uniform float uTime;
uniform float uAmount;
uniform float uSpread;
uniform float uAngle;
uniform float uSkew;
uniform float uMixRadius;
uniform vec2 uPos;
uniform vec2 uMousePos;
uniform vec2 uTrackMouse;
const float TWO_PI = 6.28318530718;
mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}
vec2 random2(vec2 p) {
  return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}
void main() {
  vec2 uv = vUv;
  float ar = uResolution.x / uResolution.y;
  vec2 sk = mix(vec2(1.0), vec2(1.0, 0.0), uSkew);
  vec2 st = (uv - uPos) * vec2(ar, 1.0) * 50.0 * uAmount;
  st = st * rot(uAngle * TWO_PI) * sk;
  vec2 i_st = floor(st);
  vec2 f_st = fract(st);
  float m_dist = 15.0;
  vec2 m_point = vec2(0.0);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 neighbor = vec2(float(i), float(j));
      vec2 pt = random2(i_st + neighbor);
      pt = 0.5 + 0.5 * sin(5.0 + uTime * 0.2 + 6.2831 * pt);
      vec2 diff = neighbor + pt - f_st;
      float dist = length(diff);
      if (dist < m_dist) {
        m_dist = dist;
        m_point = pt;
      }
    }
  }
  vec2 offset = (m_point * 0.2 * uSpread * 2.0) - (uSpread * 0.2);
  vec2 mPos = uPos + (uMousePos - 0.5) * uTrackMouse;
  float d = max(0.0, 1.0 - distance(uv * vec2(ar, 1.0), mPos * vec2(ar, 1.0)) * 4.0 * (1.0 - uMixRadius));
  fragColor = texture(tInput, uv + offset * d);
}`;

  const PASS4_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D tInput;
uniform sampler2D tNoise;
uniform vec2 uResolution;
uniform vec2 uNoiseRes;
uniform float uAmount;
const float PI2 = 6.28318530718;
const float GA = 2.39996323;
const float ITERS = 24.0;
vec2 spiral(float theta, inout float r) {
  r += 1.0 / r;
  return (r - 1.0) * vec2(cos(theta), sin(theta));
}
void main() {
  vec2 uv = vUv;
  if (uAmount == 0.0) {
    fragColor = texture(tInput, uv);
    return;
  }
  float ar = uResolution.x / uResolution.y;
  vec2 px = vec2(1.0 / ar, 1.0) * 0.006 * uAmount;
  vec2 nUV = fract(vUv * uResolution / uNoiseRes);
  float nAng = texture(tNoise, nUV).r * PI2;
  mat2 rotM = mat2(cos(nAng), -sin(nAng), sin(nAng), cos(nAng));
  vec3 accC = vec3(0.0);
  vec3 accW = vec3(0.0);
  float accA = 0.0;
  float r = 1.0;
  for (float j = 0.0; j < GA * ITERS; j += GA) {
    vec2 off = spiral(j, r) * px;
    float jit = 0.05 * (sin(j * 0.1) * 0.5 + 0.5);
    off *= 1.0 + jit * sin(j * 0.7 + nAng);
    vec4 cs = texture(tInput, uv + rotM * off);
    vec3 bw = vec3(5.0) + pow(max(cs.rgb, vec3(0.0)), vec3(9.0)) * 150.0;
    accC += cs.rgb * bw;
    accW += bw;
    accA += cs.a;
  }
  fragColor = vec4(accC / accW, accA / ITERS);
}`;

  const PASS5_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D tInput;
uniform vec3 uBgColor;
uniform vec3 uOutputColor;
uniform float uBlendLight;
uniform float uBlendDark;
uniform int uBlendMode;
void main() {
  vec4 fx = texture(tInput, vUv);
  vec3 effectColor = mix(uOutputColor, fx.rgb, fx.a);
  float effectOpacity = mix(uBlendLight, uBlendDark, fx.a);
  vec3 blended;
  if (uBlendMode == 1) {
    blended = vec3(1.0) - (vec3(1.0) - uBgColor) * (vec3(1.0) - effectColor);
  } else if (uBlendMode == 2) {
    blended = max(uBgColor, effectColor);
  } else {
    blended = uBgColor * effectColor;
  }
  fragColor = vec4(mix(uBgColor, blended, effectOpacity), 1.0);
}`;

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Dapple shader compile error:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function createProgram(vs, fsSrc) {
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
    if (!fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error('Dapple program link error:', gl.getProgramInfoLog(p));
      gl.deleteProgram(p);
      return null;
    }
    return p;
  }

  const sharedVS = compileShader(gl.VERTEX_SHADER, VERT_SRC);
  const prog1 = createProgram(sharedVS, PASS1_FRAG);
  const prog2 = createProgram(sharedVS, PASS2_FRAG);
  const prog3 = createProgram(sharedVS, PASS3_FRAG);
  const prog4 = createProgram(sharedVS, PASS4_FRAG);
  const prog5 = createProgram(sharedVS, PASS5_FRAG);
  gl.deleteShader(sharedVS);

  if (!prog1 || !prog2 || !prog3 || !prog4 || !prog5) {
    root.dataset.webgl = 'fallback';
    initGrainOverlay();
    syncDomAttributes();
    return;
  }

  // Uniform location cache
  const loc = (p, names) => {
    const out = {};
    for (const n of names) out[n] = gl.getUniformLocation(p, n);
    return out;
  };

  const u1 = loc(prog1, [
    'uResolution', 'uPos', 'uMousePos', 'uTrackMouse',
    'uRadius', 'uFalloff', 'uSkew', 'uAngle',
    'uClearColor', 'uVignetteColor',
  ]);
  const u2 = loc(prog2, [
    'tInput', 'uResolution', 'uTime', 'uFrequency', 'uAmplitude',
    'uRotation', 'uMixRadius', 'uPos', 'uMousePos', 'uTrackMouse',
  ]);
  const u3 = loc(prog3, [
    'tInput', 'uResolution', 'uTime', 'uAmount', 'uSpread',
    'uAngle', 'uSkew', 'uMixRadius', 'uPos', 'uMousePos', 'uTrackMouse',
  ]);
  const u4 = loc(prog4, ['tInput', 'tNoise', 'uResolution', 'uNoiseRes', 'uAmount']);
  const u5 = loc(prog5, [
    'tInput', 'uBgColor', 'uOutputColor', 'uBlendLight', 'uBlendDark', 'uBlendMode',
  ]);

  // Fullscreen quad VAO
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  // 256x256 random RGBA noise texture for Pass 4 spiral jitter
  const noiseTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, noiseTex);
  const noiseData = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < noiseData.length; i += 1) {
    noiseData[i] = (Math.random() * 256) | 0;
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseData);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);

  // Ping-pong FBO management
  let fboA = null;
  let fboB = null;
  let width = 1;
  let height = 1;

  function createFbo(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const internalFormat = hasFloat ? gl.RGBA16F : gl.RGBA8;
    const type = hasFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, gl.RGBA, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fb, tex };
  }

  function deleteFbo(pair) {
    if (!pair) return;
    gl.deleteFramebuffer(pair.fb);
    gl.deleteTexture(pair.tex);
  }

  let _lastWinW = 0, _lastWinH = 0;
  function resize(force = false) {
    const vw = window.innerWidth;
    const vh = Math.max(window.innerHeight, canvas.clientHeight || 0);
    if (!force && _lastWinW && vw === _lastWinW && Math.abs(vh - _lastWinH) < 220 && fboA && fboB) return false;
    _lastWinW = vw;
    _lastWinH = vh;
    const scale = Math.min(0.55, 860 / Math.max(vw, 1));
    const w = Math.max(1, Math.floor(vw * scale));
    const h = Math.max(1, Math.floor(vh * scale));
    if (w === width && h === height && fboA && fboB) return false;
    width = w;
    height = h;
    canvas.width = width;
    canvas.height = height;
    deleteFbo(fboA);
    deleteFbo(fboB);
    fboA = createFbo(width, height);
    fboB = createFbo(width, height);
    gl.viewport(0, 0, width, height);
    return true;
  }

  /* -------------------------------------------------------------
     5. Pointer Physics & Render Loop
     ------------------------------------------------------------- */
  const ptr = { x: 0.5, y: 0.5, present: false };
  const vel = { x: 0, y: 0, lastX: 0.5, lastY: 0.5 };
  const seed = Math.random() * 10000;
  const TRACK_X = 0.56;
  const TRACK_Y = 0.46;

  window.addEventListener(
    'mousemove',
    (e) => {
      ptr.x = e.clientX / Math.max(1, window.innerWidth);
      ptr.y = e.clientY / Math.max(1, window.innerHeight);
      ptr.present = true;
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    ptr.present = false;
  });

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function stepPalette(snap = false) {
    const target = PALETTES[currentMode];
    const k = snap ? 1 : 0.03;
    for (let i = 0; i < 3; i += 1) {
      cur.bg[i] = lerp(cur.bg[i], target.bg[i], k);
      cur.vignette[i] = lerp(cur.vignette[i], target.vignette[i], k);
      cur.output[i] = lerp(cur.output[i], target.output[i], k);
    }
    cur.blendLight = lerp(cur.blendLight, target.blendLight, k);
    cur.blendDark = lerp(cur.blendDark, target.blendDark, k);
    cur.blendMode = target.blendMode;
  }

  function renderFrame(timestamp, snapPalette = false) {
    stepPalette(snapPalette);

    // Pointer momentum & gentle mouseleave recenter
    vel.x = vel.x * 0.89 + (ptr.x - vel.lastX) * 0.2;
    vel.y = vel.y * 0.89 + (ptr.y - vel.lastY) * 0.2;
    vel.lastX = ptr.x;
    vel.lastY = ptr.y;
    if (!ptr.present) {
      ptr.x += (0.5 - ptr.x) * 0.02;
      ptr.y += (0.5 - ptr.y) * 0.02;
    }

    const mx = ptr.x + vel.x;
    const my = ptr.y + vel.y;
    const uTime = 0.001 * timestamp * 0.95 + seed;

    gl.bindVertexArray(vao);
    gl.viewport(0, 0, width, height);

    // Pass 1 -> fboA
    gl.bindFramebuffer(gl.FRAMEBUFFER, fboA.fb);
    gl.clearColor(cur.bg[0], cur.bg[1], cur.bg[2], 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog1);
    gl.uniform2f(u1.uResolution, width, height);
    gl.uniform2f(u1.uPos, 0.603, 0.38);
    gl.uniform2f(u1.uMousePos, mx, my);
    gl.uniform2f(u1.uTrackMouse, TRACK_X, TRACK_Y);
    gl.uniform1f(u1.uRadius, 0.28);
    gl.uniform1f(u1.uFalloff, 1.26);
    gl.uniform1f(u1.uSkew, 1.0);
    gl.uniform1f(u1.uAngle, 0.0);
    gl.uniform3fv(u1.uClearColor, cur.bg);
    gl.uniform3fv(u1.uVignetteColor, cur.vignette);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Pass 2: fboA -> fboB
    gl.bindFramebuffer(gl.FRAMEBUFFER, fboB.fb);
    gl.clearColor(cur.bg[0], cur.bg[1], cur.bg[2], 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog2);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fboA.tex);
    gl.uniform1i(u2.tInput, 0);
    gl.uniform2f(u2.uResolution, width, height);
    gl.uniform1f(u2.uTime, uTime);
    gl.uniform1f(u2.uFrequency, 0.22);
    gl.uniform1f(u2.uAmplitude, 1.18);
    gl.uniform1f(u2.uRotation, 0.0);
    gl.uniform1f(u2.uMixRadius, 1.0);
    gl.uniform2f(u2.uPos, 0.5, 0.5);
    gl.uniform2f(u2.uMousePos, mx, my);
    gl.uniform2f(u2.uTrackMouse, TRACK_X, TRACK_Y);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Pass 3: fboB -> fboA
    gl.bindFramebuffer(gl.FRAMEBUFFER, fboA.fb);
    gl.clearColor(cur.bg[0], cur.bg[1], cur.bg[2], 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog3);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fboB.tex);
    gl.uniform1i(u3.tInput, 0);
    gl.uniform2f(u3.uResolution, width, height);
    gl.uniform1f(u3.uTime, uTime);
    gl.uniform1f(u3.uAmount, 0.52);
    gl.uniform1f(u3.uSpread, 1.06);
    gl.uniform1f(u3.uAngle, 44.0 / 360.0);
    gl.uniform1f(u3.uSkew, 0.84);
    gl.uniform1f(u3.uMixRadius, 1.0);
    gl.uniform2f(u3.uPos, 0.5, 0.5);
    gl.uniform2f(u3.uMousePos, mx, my);
    gl.uniform2f(u3.uTrackMouse, TRACK_X, TRACK_Y);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Pass 4: fboA + noiseTex -> fboB
    gl.bindFramebuffer(gl.FRAMEBUFFER, fboB.fb);
    gl.clearColor(cur.bg[0], cur.bg[1], cur.bg[2], 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog4);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fboA.tex);
    gl.uniform1i(u4.tInput, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.uniform1i(u4.tNoise, 1);
    gl.uniform2f(u4.uResolution, width, height);
    gl.uniform2f(u4.uNoiseRes, 256.0, 256.0);
    gl.uniform1f(u4.uAmount, 0.6);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Pass 5: fboB -> screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(prog5);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fboB.tex);
    gl.uniform1i(u5.tInput, 0);
    gl.uniform3fv(u5.uBgColor, cur.bg);
    gl.uniform3fv(u5.uOutputColor, cur.output);
    gl.uniform1f(u5.uBlendLight, cur.blendLight);
    gl.uniform1f(u5.uBlendDark, cur.blendDark);
    gl.uniform1i(u5.uBlendMode, cur.blendMode);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  let rafId = 0;
  let paused = false;
  let pauseTimer = null;


  let _scrollFreezeUntil = 0;
  const _freezeScroll = () => { _scrollFreezeUntil = performance.now() + 220; };
  window.addEventListener('scroll', _freezeScroll, { passive: true });
  window.addEventListener('touchstart', _freezeScroll, { passive: true });
  window.addEventListener('touchmove', _freezeScroll, { passive: true });
  let _lastDrawTs = 0;
  function loop(ts) {
    if (paused || document.hidden) {
      rafId = 0;
      return;
    }
    if (ts >= _scrollFreezeUntil && ts - _lastDrawTs >= 32) {
      _lastDrawTs = ts;
      renderFrame(ts, false);
    }
    if (reducedMotion.matches) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (paused || document.hidden) return;
    if (reducedMotion.matches) {
      renderFrame(performance.now(), true);
      return;
    }
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function setPaused(nextPaused) {
    clearTimeout(pauseTimer);
    if (nextPaused) {
      // Wait 1100ms until the 1000ms light overlay fade finishes
      pauseTimer = setTimeout(() => {
        paused = true;
        stopLoop();
      }, 1100);
    } else {
      paused = false;
      startLoop();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  let resizeRaf = 0;
  window.addEventListener(
    'resize',
    () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        if (resize(false)) renderFrame(performance.now(), true);
      });
    },
    { passive: true }
  );

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      stopLoop();
      renderFrame(performance.now(), true);
    } else {
      startLoop();
    }
  });

  // Boot
  resize();
  initGrainOverlay();
  syncDomAttributes();
  renderFrame(performance.now(), true);
  requestAnimationFrame(() => canvas.classList.add('is-ready'));
  if (!lightOn) startLoop();
  else setPaused(true);

  window.dappleLight = {
    setDayMode(mode) {
      if (!PALETTES[mode]) return;
      currentMode = mode;
      syncDomAttributes();
      if (reducedMotion.matches || paused) {
        renderFrame(performance.now(), true);
      }
    },
    getDayMode: () => currentMode,
    cycleDayMode() {
      const next = MODE_ORDER[(MODE_ORDER.indexOf(currentMode) + 1) % MODE_ORDER.length];
      this.setDayMode(next);
      return next;
    },
    setLightOn(on) {
      lightOn = Boolean(on);
      syncDomAttributes();
      setPaused(lightOn);
    },
    isLightOn: () => lightOn,
    getSolarMode: () => computeSolarMode(),
    palettes: PALETTES,
  };
  }
  requestAnimationFrame(() => setTimeout(bootDappleWebGL, 0));
})();

;

/* ../../site/shared/sensory.js */
/* Emily-inspired sensory engine for birding.me:
   1. Tactile micro-foley synthesizer (Web Audio API, zero external files) + Android haptics
   2. Elastic SVG pendant pull-cord (mouse + touch drag with spring snap-back)
   3. 1:1 Emily .expand-word radial fill + blur-in one-way prose reveal
   4. Mobile press-and-hold peek on portrait & city stamp
*/
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  /* -------------------------------------------------------------
     1. Micro-foley Sound & Android Haptics Engine
     ------------------------------------------------------------- */
  let audioCtx = null;
  let soundEnabled = true;

  function ensureAudio() {
    if (!soundEnabled) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function vibrate(pattern) {
    if (reducedMotion.matches) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(pattern); } catch {}
    }
  }

  function playNoiseBurst(ctx, duration, centerFreq, q, gainPeak, delay = 0) {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.35));
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, ctx.currentTime + delay);
    filter.Q.setValueAtTime(q, ctx.currentTime + delay);

    const gain = ctx.createGain();
    const t = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + duration + 0.01);
  }

  function playTone(ctx, freqStart, freqEnd, duration, gainPeak, type = 'sine', delay = 0) {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  function play(kind) {
    if (kind === 'click') vibrate(8);
    else if (kind === 'open') vibrate(10);
    else if (kind === 'close') vibrate(6);
    else if (kind === 'thud') vibrate(16);
    else if (kind === 'cord') vibrate([10, 28, 14]);
    else if (kind === 'flip') vibrate([6, 36, 6, 36, 10]);

    const ctx = ensureAudio();
    if (!ctx) return;

    if (kind === 'click') {
      playNoiseBurst(ctx, 0.028, 2200, 1.8, 0.055);
      playTone(ctx, 760, 420, 0.032, 0.035, 'triangle');
    } else if (kind === 'thud') {
      playTone(ctx, 210, 88, 0.075, 0.09, 'sine');
      playNoiseBurst(ctx, 0.035, 900, 1.2, 0.045);
    } else if (kind === 'open') {
      // Soft paper unfold + gentle rising wood tone
      playNoiseBurst(ctx, 0.055, 1650, 1.1, 0.04);
      playTone(ctx, 420, 660, 0.075, 0.04, 'sine', 0.008);
    } else if (kind === 'close') {
      playTone(ctx, 560, 340, 0.06, 0.035, 'sine');
    } else if (kind === 'key') {
      // Crisp mechanical keycap tick with subtle pitch variation
      const jitter = 0.9 + Math.random() * 0.22;
      playNoiseBurst(ctx, 0.022, 3100 * jitter, 2.4, 0.048);
      playTone(ctx, 1150 * jitter, 480 * jitter, 0.02, 0.022, 'triangle');
    } else if (kind === 'flip') {
      // Departure-board mechanical clack cascade
      for (let i = 0; i < 6; i += 1) {
        const d = i * 0.072;
        const p = 1800 + (i % 3) * 260;
        playNoiseBurst(ctx, 0.034, p, 2.1, 0.055, d);
        playTone(ctx, 520 + i * 30, 240, 0.03, 0.026, 'square', d);
      }
    } else if (kind === 'cord') {
      // Classic brass pull-chain double click ("ka-chik")
      playNoiseBurst(ctx, 0.026, 2600, 2.5, 0.07, 0);
      playTone(ctx, 980, 620, 0.028, 0.045, 'triangle', 0);
      playNoiseBurst(ctx, 0.032, 3400, 2.8, 0.08, 0.068);
      playTone(ctx, 1320, 880, 0.036, 0.05, 'triangle', 0.068);
    }
  }

  window.birderFeedback = { play };

  const soundToggle = document.getElementById('sound-toggle');
  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundToggle.setAttribute('aria-pressed', String(soundEnabled));
      soundToggle.setAttribute('aria-label', soundEnabled ? 'Mute interaction sounds' : 'Unmute interaction sounds');
      if (soundEnabled) play('click');
    });
  }

  /* -------------------------------------------------------------
     2. Elastic SVG Pendant Pull-Cord (Emily Overhead Lamp Toggle)
        & Tabular Solar Clock (Morning / Golden / Midday / Moonlight)
     ------------------------------------------------------------- */
  const lampBtn = document.getElementById('lamp-pull');
  const cordPath = document.getElementById('cord-path');
  const cordBead = document.getElementById('cord-bead');
  const solarClockBtn = document.getElementById('solar-clock');
  const solarTimeEl = document.getElementById('solar-clock-time');
  const solarModeEl = document.getElementById('solar-clock-mode');

  function updateClockReadout() {
    if (!solarTimeEl) return;
    const now = new Date();
    let h = now.getHours();
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    const hh = String(h);
    const mm = String(now.getMinutes()).padStart(2, '0');
    solarTimeEl.innerHTML = `${hh}<span class="clock-colon">:</span>${mm} ${ampm}`;
  }

  function syncLightingControls(detail) {
    const lightOn = detail ? detail.lightOn : Boolean(window.dappleLight?.isLightOn?.());
    const label = detail?.label || (window.dappleLight?.palettes?.[window.dappleLight?.getDayMode?.()]?.label) || 'Morning';

    if (lampBtn) {
      lampBtn.setAttribute('aria-pressed', String(lightOn));
      lampBtn.setAttribute(
        'aria-label',
        lightOn
          ? 'Pull cord to turn overhead lamp off and show dappled sunlight'
          : 'Pull cord to turn overhead lamp on'
      );
    }
    if (solarModeEl) {
      solarModeEl.textContent = label;
    }
  }

  function toggleLamp() {
    if (window.dappleLight) {
      window.dappleLight.setLightOn(!window.dappleLight.isLightOn());
    } else {
      const next = document.body.dataset.lightOn === 'true' ? 'false' : 'true';
      root.dataset.lightOn = next;
      document.body.dataset.lightOn = next;
      syncLightingControls({ lightOn: next === 'true' });
    }
    play('cord');
  }

  window.addEventListener('dapple:change', (e) => syncLightingControls(e.detail));
  updateClockReadout();
  setInterval(updateClockReadout, 15000);
  syncLightingControls();

  if (solarClockBtn) {
    solarClockBtn.addEventListener('click', () => {
      if (window.dappleLight) {
        if (window.dappleLight.isLightOn()) {
          window.dappleLight.setLightOn(false);
        }
        window.dappleLight.cycleDayMode();
      }
      play('click');
    });
  }

  if (lampBtn && cordPath && cordBead) {
    const restX = 24;
    const restY = 48;
    const topY = 21;
    let curX = restX;
    let curY = restY;
    let velX = 0;
    let velY = 0;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let maxPull = 0;
    let springRaf = null;

    function renderCord(x, y) {
      const midX = restX + (x - restX) * 0.42;
      const midY = topY + (y - topY) * 0.56;
      cordPath.setAttribute('d', `M ${restX} ${topY} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
      cordBead.setAttribute('cx', x.toFixed(1));
      cordBead.setAttribute('cy', y.toFixed(1));
    }

    function animateSpringBack() {
      if (springRaf) cancelAnimationFrame(springRaf);
      if (reducedMotion.matches) {
        curX = restX;
        curY = restY;
        renderCord(curX, curY);
        return;
      }
      const stiffness = 0.22;
      const damping = 0.72;
      function step() {
        velX = (velX + (restX - curX) * stiffness) * damping;
        velY = (velY + (restY - curY) * stiffness) * damping;
        curX += velX;
        curY += velY;
        renderCord(curX, curY);
        if (Math.abs(restX - curX) > 0.15 || Math.abs(restY - curY) > 0.15 || Math.abs(velY) > 0.15) {
          springRaf = requestAnimationFrame(step);
        } else {
          curX = restX;
          curY = restY;
          renderCord(curX, curY);
          springRaf = null;
        }
      }
      springRaf = requestAnimationFrame(step);
    }

    lampBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      maxPull = 0;
      startX = e.clientX;
      startY = e.clientY;
      lampBtn.classList.add('is-pulling');
      if (springRaf) {
        cancelAnimationFrame(springRaf);
        springRaf = null;
      }
      lampBtn.setPointerCapture(e.pointerId);
    });

    lampBtn.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = Math.max(-16, Math.min(16, (e.clientX - startX) * 0.45));
      const dy = Math.max(-4, Math.min(34, (e.clientY - startY) * 0.72));
      maxPull = Math.max(maxPull, dy);
      curX = restX + dx;
      curY = restY + dy;
      renderCord(curX, curY);
    });

    function endPull(e) {
      if (!dragging) return;
      dragging = false;
      lampBtn.classList.remove('is-pulling');
      if (e && lampBtn.hasPointerCapture(e.pointerId)) {
        lampBtn.releasePointerCapture(e.pointerId);
      }
      // Either a quick tap OR a downward tug toggles the overhead lamp
      if (maxPull < 5) {
        // Give a crisp visual tug on simple tap
        curY = restY + 14;
        renderCord(curX, curY);
        toggleLamp();
      } else if (maxPull >= 12) {
        toggleLamp();
      }
      animateSpringBack();
    }

    lampBtn.addEventListener('pointerup', endPull);
    lampBtn.addEventListener('pointercancel', endPull);
    lampBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        curY = restY + 14;
        renderCord(curX, curY);
        toggleLamp();
        animateSpringBack();
      }
    });
  }

  /* -------------------------------------------------------------
     3. Mobile Press-and-Hold Peek for Portrait & City Stamp
        (Inline expand-word is handled by proto/primitives/expand-text/inline-unfold/component.js)
     ------------------------------------------------------------- */
  function attachTouchPeek(el, onState) {
    if (!el) return;
    let holdTimer = null;
    let holding = false;
    let suppressNextClick = false;

    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      holdTimer = setTimeout(() => {
        holding = true;
        play('thud');
        onState(true);
      }, 170);
    });

    const release = () => {
      clearTimeout(holdTimer);
      if (holding) {
        holding = false;
        suppressNextClick = true;
        onState(false);
        setTimeout(() => { suppressNextClick = false; }, 350);
      }
    };

    el.addEventListener('click', (e) => {
      if (!suppressNextClick) return;
      suppressNextClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);

    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  }

  const portraitBtn = document.getElementById('portrait-trigger');
  attachTouchPeek(portraitBtn, (on) => {
    portraitBtn?.setAttribute('aria-pressed', String(on));
  });

  const stampBtn = document.querySelector('.stamp');
  attachTouchPeek(stampBtn, (on) => {
    stampBtn?.setAttribute('aria-pressed', String(on));
  });
})();

;

/* ../../primitives/transform-text/scatter/component.js */
(() => {
  const SCRIPT_URL = new URL("../assets/primitives/transform-text/scatter/component.js", location.href).href || '';
  const BASE_URL = SCRIPT_URL ? new URL('./', SCRIPT_URL) : new URL('./', window.location.href);
  const asset = (rel) => new URL(rel, BASE_URL).href;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function mountScatter(el) {
    if (el.dataset.scatterMounted === '1') return;
    const text = el.textContent.trim();
    if (!text) return;
    el.dataset.scatterMounted = '1';

    el.setAttribute('aria-label', text);
    el.textContent = '';

    const tokens = text.split(/(\s+)/);
    for (const token of tokens) {
      if (/^\s+$/.test(token)) {
        el.append(document.createTextNode(' '));
        continue;
      }
      const wordSpan = document.createElement('span');
      wordSpan.className = 'scatter-word';
      wordSpan.setAttribute('aria-hidden', 'true');
      for (const ch of token) {
        const letter = document.createElement('span');
        letter.className = 'scatter-letter';
        letter.textContent = ch;
        wordSpan.append(letter);
      }
      el.append(wordSpan);
    }

    const letters = [...el.querySelectorAll('.scatter-letter')];
    let burstTimer = null;

    const reset = () => {
      clearTimeout(burstTimer);
      el.classList.remove('is-scattering');
      for (const letter of letters) letter.style.transform = '';
    };

    el.addEventListener('pointermove', (event) => {
      if (reducedMotion.matches || event.pointerType === 'touch') return;
      clearTimeout(burstTimer);
      el.classList.add('is-scattering');
      const radius = 120;
      letters.forEach((letter, idx) => {
        const box = letter.getBoundingClientRect();
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        const vx = cx - event.clientX;
        const vy = cy - event.clientY;
        const dist = Math.hypot(vx, vy) || 1;
        if (dist >= radius) {
          letter.style.transform = '';
          return;
        }
        const force = Math.pow(1 - dist / radius, 1.35);
        const pushX = (vx / dist) * force * 24;
        const pushY = (vy / dist) * force * 20;
        const tilt = ((idx % 2 === 0 ? 1 : -1) * force * 18) + (vx / radius) * 8;
        letter.style.transform = `translate(${pushX.toFixed(1)}px, ${pushY.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
      });
    });

    el.addEventListener('pointerleave', reset);
    el.addEventListener('blur', reset);

    el.addEventListener('click', () => {
      if (reducedMotion.matches) return;
      clearTimeout(burstTimer);
      el.classList.remove('is-scattering');
      letters.forEach((letter, idx) => {
        const angle = ((idx * 137.5) % 360) * (Math.PI / 180);
        const px = Math.cos(angle) * 14;
        const py = Math.sin(angle) * 12 - 5;
        const tilt = (idx % 2 === 0 ? 1 : -1) * (10 + (idx % 4) * 4);
        letter.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${tilt}deg)`;
      });
      burstTimer = window.setTimeout(reset, 380);
    });
  }

  function init(root = document) {
    if (!root || !root.querySelectorAll) return;
    for (const el of root.querySelectorAll('[data-scatter]')) {
      mountScatter(el);
    }
  }

  window.BirderComponents = window.BirderComponents || {};
  window.BirderComponents['transform-text/scatter'] = {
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

/* page:01-dappled-editorial */
(() => { const _run = () => {
      const btn = document.getElementById('theme-cycle');
      const modes = ['morning', 'midday', 'golden', 'moonlight'];
      const labels = { morning: '晨光', midday: '正午', golden: '日落', moonlight: '月夜' };
      const themes = { morning: '#f9dcc3', midday: '#f9f7f6', golden: '#fbcbbc', moonlight: '#66718f' };

      function syncUI(mode) {
        const cur = labels[mode] ? mode : 'morning';
        if (btn) btn.textContent = '主题 · ' + labels[cur];
        document.documentElement.dataset.theme = cur === 'moonlight' ? 'dark' : 'light';
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta && themes[cur]) meta.content = themes[cur];
      }

      if (btn) {
        btn.addEventListener('click', () => {
          const cur = document.body.dataset.dayMode || 'morning';
          const next = modes[(modes.indexOf(cur) + 1) % modes.length];
          if (window.dappleLight?.setDayMode) {
            if (window.dappleLight.isLightOn?.()) window.dappleLight.setLightOn(false);
            window.dappleLight.setDayMode(next);
          } else {
            document.documentElement.dataset.dayMode = next;
            document.body.dataset.dayMode = next;
            document.documentElement.dataset.lightOn = 'false';
            document.body.dataset.lightOn = 'false';
          }
          if (window.__dappleGL?.setMode) window.__dappleGL.setMode(next);
          syncUI(next);
        });
      }

      window.addEventListener('dapple:change', (e) => {
        syncUI(e.detail?.dayMode || document.body.dataset.dayMode || 'morning');
      });
      new MutationObserver(() => {
        syncUI(document.body.dataset.dayMode || 'morning');
      }).observe(document.body, { attributes: true, attributeFilter: ['data-day-mode'] });
      syncUI(document.body.dataset.dayMode || 'morning');
    }; if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', _run, { once: true }); else _run(); })();
