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
uniform float uReveal;
uniform vec2 orbit;
uniform vec2 pxPerSample;
uniform float cssHeight;
uniform float pitch;
uniform vec3 origin; // x/y position and distance to the farthest corner

float hash(vec2 p) {
  vec3 h = fract(p.xyx * .1031);
  h += dot(h, h.yzx + 33.33);
  return fract((h.x + h.y) * h.z);
}

float valueNoise(vec2 p) {
  vec2 cell = floor(p), t = fract(p);
  t = t * t * (3. - 2. * t);
  return mix(mix(hash(cell), hash(cell + vec2(1., 0.)), t.x),
    mix(hash(cell + vec2(0., 1.)), hash(cell + 1.), t.x), t.y);
}

const vec3 forge = vec3(14., 15., 23.) / 255.;
const vec3 orange = vec3(255., 138., 64.) / 255.;
const vec3 ice = vec3(212., 226., 255.) / 255.;

void main() {
  float mask = 1.;
  vec2 px = gl_FragCoord.xy * pxPerSample;
  px.y = cssHeight - px.y;
  if (uReveal < 1.) {
    vec2 grid = px / pitch - .5;
    vec2 cell = floor(grid + .5);
    vec2 center = (cell + .5) * pitch;
    float radial = min(1., length(center - origin.xy) / origin.z);
    float delay = radial * .53 + valueNoise(cell * .23 + 11.) * .045;
    float t = clamp((uReveal - delay) / .35, 0., 1.);
    // Seed a legible circle before widening it enough to cover square-cell corners.
    float radius = .21 * smoothstep(0., .105, t) + .65 * smoothstep(0., 1., t);
    float d = length(grid - cell);
    float aa = clamp(.5 * fwidth(d), .015, .07);
    mask = (1. - smoothstep(radius - aa, radius + aa, d)) * smoothstep(0., .10, t);
    if (mask == 0.) { color = vec4(forge, 1.); return; }
  }
  vec2 p = crop.xy + uv * crop.zw;
  float y = p.y - .5;
  // The crest bends and changes pitch as it rolls across the warm side of the fold.
  float bend = sin(5.4 * p.y + 1.45 * orbit.x);
  float crest = .75 - .43 * orbit.y - .52 * y + .34 * y * y + .075 * bend;
  float across = (p.x - crest) / (.17 + .09 * p.y + .025 * orbit.x);
  float distance = abs(across);

  const vec3 red = vec3(245., 101., 32.) / 255.;
  const vec3 lilac = vec3(224., 173., 213.) / 255.;
  float shoulder = smoothstep(-.9, 1.5, across + .48 * bend + .42 * y);
  vec3 silk = mix(red, orange, shoulder);
  float trough = 1. - smoothstep(.12, .96, abs(across + 1.68 + .40 * bend));
  silk = mix(silk, mix(orange, forge, .17), trough);

  float hem = 1. - smoothstep(.25, 1.13, distance);
  silk = mix(silk, lilac, hem);
  float sheen = 1. - smoothstep(.06, .53, distance);
  silk = mix(silk, mix(ice, vec3(.98, .97, 1.), .28 + .34 * p.y), sheen);
  color = vec4(mix(forge, silk, mask), 1.);
}`;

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

/** @typedef {{ width: number, height: number, pitch: number }} DotGeometry */
/** @typedef {{ paint: (reveal: number, geometry: DotGeometry, silkTime?: number) => void, stop: () => void }} QuickstartField */

/**
 * @param {HTMLElement} ground
 * @param {() => void} onLost
 * @returns {QuickstartField | undefined}
 */
export function mountQuickstartField(ground, onLost) {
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
  const uReveal = gl.getUniformLocation(program, 'uReveal');
  const orbit = gl.getUniformLocation(program, 'orbit');
  const pxPerSample = gl.getUniformLocation(program, 'pxPerSample');
  const cssHeight = gl.getUniformLocation(program, 'cssHeight');
  const pitchUniform = gl.getUniformLocation(program, 'pitch');
  const origin = gl.getUniformLocation(program, 'origin');
  canvas.className = 'start-field';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  grain ??= grainTile();
  if (grain) ground.style.setProperty('--field-grain', grain);
  ground.append(canvas);

  /** @type {DotGeometry | undefined} */
  let previousGeometry;
  let lastReveal = -1;
  let lastSilkTime = -1;

  /**
   * @param {number} reveal
   * @param {DotGeometry} geometry
   * @param {number} [silkTime]
   */
  function paint(reveal, geometry, silkTime = 0) {
    const { width, height, pitch } = geometry;
    const progress = reveal < .9 ? reveal : 1;
    const scale = .5;
    const resized = geometry !== previousGeometry;
    if (!resized && progress === lastReveal && silkTime === lastSilkTime) return;
    if (resized) {
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      gl.viewport(0, 0, w, h);
      const ratio = width / height / fieldAspect;
      const x = Math.min(1, ratio), y = Math.min(1, 1 / ratio);
      gl.uniform4f(crop, (1 - x) * fieldAnchor, (1 - y) * .5, x, y);
      gl.uniform2f(pxPerSample, width / w, height / h);
      gl.uniform1f(cssHeight, height);
      gl.uniform1f(pitchUniform, pitch);
      gl.uniform3f(origin, width * .5, height * .57, Math.hypot(width * .5, height * .57));
      previousGeometry = geometry;
    }
    lastReveal = progress;
    gl.uniform1f(uReveal, progress);
    if (silkTime !== lastSilkTime) {
      const angle = (silkTime % 26_000) * (2 * Math.PI / 26_000);
      gl.uniform2f(orbit, Math.cos(angle), Math.sin(angle));
      lastSilkTime = silkTime;
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (canvas.hidden) {
      canvas.hidden = false;
      ground.dataset.fieldLive = '';
    }
  }

  function stop() {
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.remove();
    delete ground.dataset.fieldLive;
    ground.style.removeProperty('--field-grain');
    if (!gl.isContextLost()) {
      gl.deleteProgram(program);
      release();
    }
  }
  function lost() {
    stop();
    onLost();
  }
  canvas.addEventListener('webglcontextlost', lost);
  return { paint, stop };
}
