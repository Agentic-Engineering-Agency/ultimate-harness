// @ts-check
// Self-contained native module: fetching it on approach needs no first-screen preload helper.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;

in vec2 uv;
out vec4 color;
uniform vec4 crop;
uniform vec2 orbit;

void main() {
  vec2 p = crop.xy + uv * crop.zw;
  float y = p.y - .5;
  // The crest bends and changes pitch as it rolls across the warm side of the fold.
  float bend = sin(5.4 * p.y + 1.45 * orbit.x);
  float crest = .75 - .43 * orbit.y - .52 * y + .34 * y * y + .075 * bend;
  float across = (p.x - crest) / (.17 + .09 * p.y + .025 * orbit.x);
  float distance = abs(across);

  const vec3 forge = vec3(14., 15., 23.) / 255.;
  const vec3 red = vec3(245., 101., 32.) / 255.;
  const vec3 orange = vec3(255., 138., 64.) / 255.;
  const vec3 lilac = vec3(224., 173., 213.) / 255.;
  const vec3 ice = vec3(212., 226., 255.) / 255.;
  float shoulder = smoothstep(-.9, 1.5, across + .48 * bend + .42 * y);
  vec3 silk = mix(red, orange, shoulder);
  float trough = 1. - smoothstep(.12, .96, abs(across + 1.68 + .40 * bend));
  silk = mix(silk, mix(orange, forge, .17), trough);

  float hem = 1. - smoothstep(.25, 1.13, distance);
  silk = mix(silk, lilac, hem);
  float sheen = 1. - smoothstep(.06, .53, distance);
  silk = mix(silk, mix(ice, vec3(.98, .97, 1.), .28 + .34 * p.y), sheen);
  color = vec4(silk, 1.);
}`;

const frameInterval = 1000 / 30;
const cycle = 26_000;
// Match the baked frame and its CSS object-position when cropping to cover.
const fieldAspect = 1600 / 960;
const fieldAnchor = .72;

/** @type {string | undefined} */
let grain;

function grainTile() {
  // A fixed screen-space tile keeps grain at one CSS pixel without a full-resolution GL pass.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const ctx = tile.getContext('2d');
  if (!ctx) return;
  const { width, height } = tile;
  const image = ctx.createImageData(width, height);
  let seed = 1;
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const value = seed / 0x1_0000_0000 - .5;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = value < 0 ? 0 : 255;
    image.data[i + 3] = Math.round(Math.abs(value) * 64);
  }
  ctx.putImageData(image, 0, 0);
  return `url("${tile.toDataURL()}")`;
}

/** @param {WebGL2RenderingContext} gl */
function makeProgram(gl) {
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of /** @type {const} */ ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]])) {
    const shader = gl.createShader(type);
    if (!shader) break;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
}

/** @param {HTMLElement} section */
function mountQuickstartField(section) {
  const still = section.querySelector('img.start-field');
  if (!still) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: false, stencil: false,
    failIfMajorPerformanceCaveat: true, powerPreference: 'low-power',
  });
  if (!context) return;
  const gl = context;
  const release = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  if (/swiftshader|llvmpipe|softpipe|software|basic render driver/i.test(renderer)) {
    release();
    return;
  }
  const linked = makeProgram(gl);
  if (!linked) {
    release();
    return;
  }
  const program = linked;
  gl.useProgram(program);
  const crop = gl.getUniformLocation(program, 'crop');
  const orbit = gl.getUniformLocation(program, 'orbit');
  canvas.className = 'start-field';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  grain ??= grainTile();
  if (grain) section.style.setProperty('--field-grain', grain);
  still.after(canvas);

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let visible = false, dirty = true;
  let width = 0, height = 0;
  let raf = 0, last = 0, elapsed = 0;

  /** @param {number} now */
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if ((last && now - last < frameInterval) || !width || !height) return;
    if (dirty) {
      const scale = .5 * Math.min(devicePixelRatio, 1);
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      gl.viewport(0, 0, w, h);
      const ratio = width / height / fieldAspect;
      const x = Math.min(1, ratio), y = Math.min(1, 1 / ratio);
      gl.uniform4f(crop, (1 - x) * fieldAnchor, (1 - y) * .5, x, y);
      dirty = false;
    }
    if (last) elapsed = (elapsed + now - last) % cycle;
    last = now;
    const angle = elapsed * (2 * Math.PI / cycle);
    gl.uniform2f(orbit, Math.cos(angle), Math.sin(angle));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (canvas.hidden) canvas.hidden = false;
  }

  function sync() {
    if (visible && !document.hidden) {
      if (!raf) raf = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(raf);
      raf = last = 0;
    }
  }

  const resize = new ResizeObserver(([{ contentRect }]) => {
    ({ width, height } = contentRect);
    dirty = true;
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  function stop() {
    if (listeners.signal.aborted) return;
    listeners.abort();
    resize.disconnect();
    intersection.disconnect();
    cancelAnimationFrame(raf);
    canvas.remove();
    if (!gl.isContextLost()) {
      gl.deleteProgram(program);
      release();
    }
  }
  document.addEventListener('visibilitychange', sync, options);
  canvas.addEventListener('webglcontextlost', stop, options);
  resize.observe(section);
  intersection.observe(section);
  return stop;
}

const section = document.querySelector('#start');
if (section instanceof HTMLElement) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const connection = /** @type {Navigator & { connection?: EventTarget & { saveData?: boolean } }} */ (navigator).connection;
  /** @type {(() => void) | undefined} */
  let stop;
  const syncPreferences = () => {
    if (motion.matches && !connection?.saveData) stop ??= mountQuickstartField(section);
    else {
      stop?.();
      stop = undefined;
    }
  };
  motion.addEventListener('change', syncPreferences);
  connection?.addEventListener('change', syncPreferences);
  syncPreferences();
}
