const ice = '#d4e2ff';
const orange = '#ff8a40';
const panel = '#151823';
const source = '#11141d';
const mono = 'ui-monospace, SFMono-Regular, Consolas, monospace';
const cipher = '0123456789ABCDEF:?#%+@*';
const limited = (n: number) => Math.max(0, Math.min(1, n));

function random(n: number) {
  const a = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
}

type Surface = { ctx: CanvasRenderingContext2D; width: number; height: number };

// A canvas can draw only inside its viewport lifetime. Paint returns true while work remains.
function surface(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  enter: ((now: number) => void) | null,
  paint: (surface: Surface, now: number, resized: boolean) => boolean,
  rest: () => void,
  maxDpr?: number,
) {
  const host = canvas.parentElement!;
  let ctx: CanvasRenderingContext2D | null = null;
  let frame = 0, visible = false, width = 0, height = 0, resized = true;
  let drawnDpr = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.hidden = true;
    rest();
  }
  function update(now: number) {
    frame = 0;
    if (!visible || document.hidden || signal.aborted) return stop();
    ctx ??= canvas.getContext('2d');
    if (!ctx) return stop();
    const dpr = maxDpr ? Math.min(devicePixelRatio, maxDpr) : 1;
    if (resized || dpr !== drawnDpr) {
      resized = true;
      drawnDpr = dpr;
      width = host.clientWidth;
      height = host.clientHeight;
      if (!width || !height) return stop();
      const density = maxDpr ? dpr : Math.min(1, 960 / width);
      canvas.width = Math.max(1, Math.round(width * density));
      canvas.height = Math.max(1, Math.round(height * density));
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    }
    if (paint({ ctx, width, height }, now, resized)) {
      resized = false;
      canvas.hidden = false;
      wake();
    } else stop();
  }
  function wake() {
    if (!frame && visible && !document.hidden && !signal.aborted) frame = requestAnimationFrame(update);
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (!visible || document.hidden) stop();
    else if (enter) { enter(performance.now()); wake(); }
  });
  intersection.observe(host);
  const resize = new ResizeObserver(() => { resized = true; if (!canvas.hidden) wake(); });
  resize.observe(host);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  }, { signal });
  signal.addEventListener('abort', () => { stop(); intersection.disconnect(); resize.disconnect(); }, { once: true });
  return wake;
}

function track(host: HTMLElement, signal: AbortSignal, change: (x: number, y: number, now: number) => void, leave: () => void) {
  host.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const bounds = host.getBoundingClientRect();
    change(e.clientX - bounds.left, e.clientY - bounds.top, performance.now());
  }, { passive: true, signal });
  host.addEventListener('pointerleave', leave, { signal });
}

type Glyph = { x: number; y: number; w: number; h: number; char: string; color: string };

// Ranges respect the actual HTML line wraps at every breakpoint, including across nested spans.
function glyphs(host: HTMLElement, elements: Iterable<Element>) {
  const { top, left } = host.getBoundingClientRect();
  const range = document.createRange();
  const result: Glyph[] = [];
  for (const element of elements) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode as Text;
      const color = getComputedStyle(text.parentElement!).color;
      for (let i = 0; i < text.length; i++) {
        const char = text.data[i]!;
        if (char === '\n') continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const box = range.getBoundingClientRect();
        if (box.width) result.push({ x: box.left - left, y: box.top - top, w: box.width, h: box.height, char, color });
      }
    }
  }
  return result;
}

function runInk(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const host = canvas.parentElement!;
  const transcript = host.querySelector('pre code')!;
  const log = transcript.textContent!.replace(/\s/g, '');
  let cells: Glyph[] = [], intro = -Infinity, rain = -Infinity;
  let x = -1000, y = -1000, previous = -Infinity;
  const wake = surface(canvas, signal, now => {
    if (!host.hasAttribute('data-decoded') && scrollY < innerHeight * .12) {
      host.dataset.decoded = '';
      intro = rain = now;
    }
  }, ({ ctx, width, height }, now, resized) => {
    if (now - rain >= 3800 && now - intro >= 1450) return false;
    if (!resized && now - previous < 33) return true;
    previous = now;
    if (resized) cells = glyphs(host, [transcript]);
    ctx.clearRect(0, 0, width, height);
    const elapsed = now - rain;
    const tail = limited((3800 - elapsed) / 900);
    const columns = width > 700 ? 14 : 8;
    ctx.textBaseline = 'middle';
    ctx.font = `11px ${mono}`;
    ctx.fillStyle = ice;
    for (let column = 0; column < columns; column++) {
      const cx = (column + .5) / columns * width;
      const distance = x - cx;
      const push = Math.sign(distance) * Math.max(0, 1 - Math.abs(distance) / 62);
      const front = (random(column + 17) * (height + 75) + now * (.033 + random(column + 8) * .022)) % (height + 75);
      for (let j = 0; j < 6; j++) {
        const cy = front - j * 12;
        if (cy < 0 || cy > height) continue;
        const shifted = cx - push * 24 * Math.max(0, 1 - Math.abs(y - cy) / 78);
        ctx.globalAlpha = (.26 - j * .032) * tail;
        ctx.fillText(log[(column * 13 + j * 17 + Math.floor(now / 105)) % log.length]!, shifted, cy);
      }
    }
    ctx.globalAlpha = 1;

    const t = limited((now - intro) / 1450);
    host.toggleAttribute('data-decrypting', t < 1);
    if (t === 1) return true;
    const tick = Math.floor((now - intro) / 72);
    for (let i = 0; i < cells.length; i++) {
      const { x: cx, y: cy, w, h, char, color } = cells[i]!;
      const wave = limited(.10 + .58 * cx / 330 + .17 * cy / Math.max(1, height) + .14 * random(i + 29));
      const locked = t > wave;
      const mark = cipher[(i * 17 + tick * 11 + Math.floor(random(i + 91) * 257)) % cipher.length]!;
      if (locked && char === ' ') continue;
      ctx.fillStyle = panel;
      ctx.fillRect(cx, cy, w + .4, h);
      ctx.fillStyle = locked ? color : Math.abs(t - wave) < .1 ? orange : ice;
      ctx.globalAlpha = !locked && char === ' ' ? .48 : 1;
      ctx.font = `${w / .6}px ${mono}`;
      ctx.fillText(locked ? char : mark, cx, cy + h * .53);
    }
    ctx.globalAlpha = 1;
    return true;
  }, () => { delete host.dataset.decrypting; intro = -Infinity; });
  track(host, signal, (px, py, now) => { x = px; y = py; rain = now; wake(); }, () => { x = y = -1000; });
}

function packetInk(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const host = canvas.parentElement!;
  const packet = host.querySelector('.mission-record pre code')!;
  const stages = host.querySelectorAll('.stages li > *');
  let mission: Glyph[] = [], steps: Glyph[] = [];
  let start = -Infinity, pointerUntil = -Infinity, x = 0, y = 0;
  const wake = surface(canvas, signal, now => {
    if (!host.hasAttribute('data-swept')) {
      host.dataset.swept = '';
      start = now;
    }
  }, ({ ctx, width, height }, now, resized) => {
    const progress = limited((now - start) / 1720);
    const cursor = limited((pointerUntil - now) / 180);
    if (progress === 1 && !cursor) return false;
    if (resized) { mission = glyphs(host, [packet]); steps = glyphs(host, stages); }
    ctx.clearRect(0, 0, width, height);
    ctx.textBaseline = 'middle';
    const sweep = progress * (height + 62);
    const symbols = 'x:+/0=.><#';
    function draw(cells: Glyph[], backdrop: string) {
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i]!;
        if (cell.char === ' ' || (!cursor && cell.y + cell.h < sweep)) continue;
        ctx.globalAlpha = progress === 1 ? cursor : 1;
        ctx.fillStyle = backdrop;
        ctx.fillRect(cell.x - .5, cell.y, cell.w + 1, cell.h + 1);
        const size = Math.min(12, Math.max(8, cell.h * .8));
        ctx.font = `${size}px ${mono}`;
        ctx.fillStyle = Math.abs(cell.y - sweep) < 26 || i % 17 === 0 ? orange : '#aeb7ca';
        for (let dx = 0; dx < cell.w - 1; dx += size * .63) {
          const count = cell.h > 23 ? 2 : 1;
          for (let row = 0; row < count; row++) {
            ctx.fillText(symbols[(i * 3 + Math.floor(dx) + row * 5) % symbols.length]!, cell.x + dx, cell.y + cell.h * (row + .5) / count);
          }
        }
      }
    }
    draw(mission, panel);
    draw(steps, source);
    ctx.globalAlpha = 1;
    if (cursor) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 74 * cursor, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(212, 226, 255, .47)';
      ctx.arc(x, y, 74 * cursor, 0, Math.PI * 2);
      ctx.stroke();
    }
    return true;
  }, () => { start = -Infinity; });
  track(host, signal, (px, py, now) => { x = px; y = py; pointerUntil = now + 600; wake(); }, () => { pointerUntil = performance.now() + 180; });
}

function releaseInk(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const host = canvas.parentElement!;
  const version = host.querySelector<HTMLElement>('.release-version')!;
  let start = -Infinity;
  let points: { x: number; y: number; dx: number; dy: number; tone: number }[] = [];
  surface(canvas, signal, now => {
    if (!host.hasAttribute('data-assembled')) {
      host.dataset.assembled = '';
      start = now;
    }
  }, ({ ctx, width, height }, now, resized) => {
    const t = limited((now - start) / 1250);
    if (t === 1) return false;
    if (resized) {
      const mask = document.createElement('canvas');
      const d = .5;
      mask.width = Math.ceil(width * d);
      mask.height = Math.ceil(height * d);
      const sample = mask.getContext('2d')!;
      const font = getComputedStyle(version);
      sample.scale(d, d);
      sample.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
      sample.letterSpacing = font.letterSpacing;
      const text = version.textContent!;
      const metrics = sample.measureText(text);
      const baseline = (height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
      sample.fillText(text, 0, baseline);
      const rgba = sample.getImageData(0, 0, mask.width, mask.height).data;
      points = [];
      for (let y = 1; y < mask.height; y += 2) {
        for (let x = 1; x < mask.width; x += 2) {
          const at = y * mask.width + x;
          if (rgba[at * 4 + 3]! < 120) continue;
          points.push({ x: x / d, y: y / d, dx: (random(at + 47) - .5) * 152, dy: (random(at + 819) - .48) * 130, tone: random(at + 337) });
        }
      }
    }
    ctx.clearRect(0, 0, width, height);
    const ease = (1 - t) ** 2.15;
    host.style.setProperty('--solid', `${limited((t - .69) / .31)}`);
    ctx.globalAlpha = limited(t * 6) * (1 - limited((t - .82) / .18));
    for (const dot of points) {
      ctx.fillStyle = dot.tone < .075 ? orange : dot.tone < .35 ? '#8796b3' : ice;
      ctx.fillRect(dot.x + dot.dx * ease, dot.y + dot.dy * ease, 1 + dot.tone * 1.75, 1 + dot.tone * 1.75);
    }
    ctx.globalAlpha = 1;
    return true;
  }, () => { host.style.removeProperty('--solid'); start = -Infinity; });
}

type Dot = { x: number; y: number; dx: number; dy: number };
type DotLayer = { color: string; points: Dot[] };

// Sample the same shape, pitch and palette used by the static SVG, in its viewBox units.
function dotLayers(ctx: CanvasRenderingContext2D, svg: SVGSVGElement) {
  const circles = svg.querySelectorAll('pattern > circle');
  const shapes = Array.from(svg.querySelectorAll<SVGPathElement>(':scope > path'), (element, index) => {
    const stroke = Number(element.getAttribute('stroke-width'));
    const inverse = element.transform.baseVal.consolidate()?.matrix.inverse();
    const path = new Path2D(element.getAttribute('d')!);
    const layer: DotLayer = { color: getComputedStyle(circles[index]!).fill, points: [] };
    const contains = (x: number, y: number) => {
      const px = inverse ? inverse.a * x + inverse.c * y + inverse.e : x;
      const py = inverse ? inverse.b * x + inverse.d * y + inverse.f : y;
      if (!stroke) return ctx.isPointInPath(path, px, py);
      ctx.lineWidth = stroke;
      return ctx.isPointInStroke(path, px, py);
    };
    return { contains, layer };
  });
  const { width, height } = svg.viewBox.baseVal;
  const pattern = svg.querySelector('pattern')!;
  const pitch = pattern.width.baseVal.value;
  const origin = pattern.querySelector('circle')!.cx.baseVal.value;
  ctx.save();
  ctx.resetTransform();
  ctx.lineCap = 'round';
  for (let y = origin; y < height; y += pitch) {
    for (let x = origin; x < width; x += pitch) {
      if (!shapes[0]!.contains(x, y)) continue;
      const layer = shapes[1]?.contains(x, y) ? shapes[1].layer : shapes[0]!.layer;
      layer.points.push({ x, y, dx: 0, dy: 0 });
    }
  }
  ctx.restore();
  return shapes.map(({ layer }) => layer);
}

function dotInk(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const host = canvas.parentElement!;
  const svg = host.querySelector('svg')!;
  const { width: viewWidth, height: viewHeight } = svg.viewBox.baseVal;
  const radius = svg.querySelector<SVGCircleElement>('pattern > circle')!.r.baseVal.value;
  let layers: DotLayer[] | undefined;
  let x = 0, y = 0, end = -Infinity, previous = 0, touchId: number | undefined;
  const wake = surface(canvas, signal, null, ({ ctx, width, height }, now) => {
    if (now >= end && !previous) return false;
    layers ??= dotLayers(ctx, svg);
    const scale = Math.min(width / viewWidth, height / viewHeight);
    const left = width - viewWidth * scale;
    const top = (height - viewHeight * scale) / 2;
    const px = (x - left) / scale, py = (y - top) / scale;
    // A fixed 32 px reach barely dents the larger hero mark; scale it with the field so both read the same.
    const range = Math.max(32, Math.min(width, height) * .22) / scale, rangeSq = range * range;
    const release = limited((end - now) / 380);
    const spring = previous ? 1 - .82 ** ((now - previous) * .06) : .18;
    previous = now;
    let moving = false;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(left, top);
    ctx.scale(scale, scale);
    for (const { color, points } of layers) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const point of points) {
        const dx = point.x - px, dy = point.y - py;
        const dSq = dx * dx + dy * dy;
        const repel = release && dSq > 0 && dSq < rangeSq ? (range / Math.sqrt(dSq) - 1) * release : 0;
        point.dx += (dx * repel - point.dx) * spring;
        point.dy += (dy * repel - point.dy) * spring;
        moving ||= (Math.abs(point.dx) + Math.abs(point.dy)) * scale > .075;
        const dotX = point.x + point.dx, dotY = point.y + point.dy;
        ctx.moveTo(dotX + radius, dotY);
        ctx.arc(dotX, dotY, radius, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
    return moving;
  }, () => {
    if (layers && previous) {
      for (const { points } of layers) for (const dot of points) dot.dx = dot.dy = 0;
    }
    previous = 0;
    end = -Infinity;
  }, 2);

  const release = () => { end = Math.min(end, performance.now() + 380); };
  const pointAt = (e: PointerEvent) => {
    const bounds = host.getBoundingClientRect();
    const px = e.clientX - bounds.left, py = e.clientY - bounds.top;
    if (px < 0 || px > bounds.width || py < 0 || py > bounds.height) return release();
    x = px;
    y = py;
    end = performance.now() + 550;
    wake();
  };
  host.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch' || e.pointerId === touchId) pointAt(e);
  }, { passive: true, signal });
  host.addEventListener('pointerleave', release, { signal });
  host.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !e.isPrimary) return;
    touchId = e.pointerId;
    pointAt(e);
  }, { passive: true, signal });
  const endTouch = (e: PointerEvent) => {
    if (e.pointerId !== touchId) return;
    touchId = undefined;
    release();
  };
  host.addEventListener('pointerup', endTouch, { signal });
  host.addEventListener('pointercancel', endTouch, { signal });
  host.dataset.dotInput = '';
  signal.addEventListener('abort', () => { delete host.dataset.dotInput; }, { once: true });
}

export function startInk(signal: AbortSignal) {
  for (const [selector, mount] of [
    ['.run-ink', runInk], ['.packet-ink', packetInk], ['.release-grit', releaseInk],
  ] as const) {
    const canvas = document.querySelector<HTMLCanvasElement>(selector);
    if (canvas) mount(canvas, signal);
  }
  for (const canvas of document.querySelectorAll<HTMLCanvasElement>('.dot-disturbance')) dotInk(canvas, signal);
}
