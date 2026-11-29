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

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float simplexCorner(vec2 cell, vec2 p) {
  float m = max(.5 - dot(p, p), 0.);
  m *= m;
  // Eight gradient directions, without trig in the noise kernel.
  vec2 g = vec2(hash(cell), hash(cell + 17.));
  return m * m * dot(p, sign(g - .5) * mix(vec2(1., .414), vec2(.414, 1.), step(.5, fract(g.x * 2.))));
}

float simplex(vec2 p) {
  const float skew = .366025404;
  const float unskew = .211324865;
  vec2 i = floor(p + (p.x + p.y) * skew);
  vec2 a = p - i + (i.x + i.y) * unskew;
  vec2 corner = a.x > a.y ? vec2(1., 0.) : vec2(0., 1.);
  return 68. * (simplexCorner(i, a) + simplexCorner(i + corner, a - corner + unskew)
    + simplexCorner(i + 1., a - 1. + 2. * unskew));
}

void main() {
  vec2 st = crop.xy + uv * crop.zw;
  vec2 p = vec2(st.x * 2.6, st.y * 1.5) + orbit * .38;
  // Warp a sweeping ridge in a shallow perspective: folds tighten toward the far edge.
  float warp = simplex(p + vec2(7.6, 3.2));
  float warpY = simplex(p.yx + vec2(4.8, 11.4));
  float y = st.y + .12 * warpY;
  float spine = .65 + .17 * y + .095 * sin(5.5 * y - .9) + .047 * orbit.y;
  float across = (st.x - spine) * (5.0 + 2.6 * y) + .58 * warp;
  float height = cos(across * 1.65) + .16 * (warp - warpY);

  // Screen derivatives of the warped height field give a directional normal in one pass.
  vec2 pixel = fwidth(st);
  vec2 slope = vec2(dFdx(height), dFdy(height)) / pixel;
  vec3 normal = normalize(vec3(-.105 * slope, 1.));
  float light = max(dot(normal, vec3(-.61, .39, .69)), 0.);
  float sheen2 = light * light;
  float sheen = sheen2 * sheen2 * light;
  float ridge = smoothstep(-.72, .36, height) * smoothstep(-2.4, -.6, across);
  float iceBand = smoothstep(.08, 1.06, height + .26 * sheen) * ridge;
  float warmFold = smoothstep(-2.3, -1.40, across) * (1. - smoothstep(-1.29, -.50, across));
  warmFold *= smoothstep(-.19, .68, y + warpY * .23) * (.69 + .31 * light);

  const vec3 forge = vec3(14., 15., 23.) / 255.;
  const vec3 blue = vec3(73., 104., 156.) / 255.;
  const vec3 ice = vec3(212., 226., 255.) / 255.;
  const vec3 orange = vec3(255., 138., 64.) / 255.;
  vec3 silk = mix(forge, blue, ridge * (.47 + .46 * light));
  silk = mix(silk, ice, iceBand * (.42 + .39 * sheen));
  silk = mix(silk, orange, warmFold * .84);
  float vignette = dot((st - vec2(.60, .52)) * vec2(1., .64), (st - vec2(.60, .52)) * vec2(1., .64));
  silk *= 1. - .49 * smoothstep(.05, .44, vignette);
  vec2 grainCell = floor(gl_FragCoord.xy);
  float grain = (hash(grainCell) + hash(grainCell + 47.) - 1.) * (.075 + .13 * max(iceBand, warmFold));
  color = vec4(silk + grain, 1.);
}`;

const frameInterval = 1000 / 30;
const cycle = 26_000;
// Match the baked frame and its CSS object-position when cropping to cover.
const fieldAspect = 1600 / 960;
const fieldAnchor = .72;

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
