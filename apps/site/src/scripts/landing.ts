import Lenis from 'lenis';

const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(selector));
const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const between = (value: number, start: number, end: number) => clamp((value - start) / (end - start));
const power = (value: number) => 1 - (1 - value) ** 3;
const smooth = 'cubic-bezier(.22, 1, .36, 1)';
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const narrow = matchMedia('(max-width: 700px)');

for (const block of all('[data-copy-block]')) {
  const button = block.querySelector<HTMLButtonElement>('[data-copy]');
  const command = block.querySelector('code');
  const status = block.querySelector('[data-copy-status]');
  if (!button || !command || !status || !navigator.clipboard) continue;

  const label = document.createElement('span');
  label.className = 'copy-label';
  label.textContent = button.textContent;
  const lens = document.createElement('span');
  lens.className = 'lens-code';
  lens.setAttribute('aria-hidden', 'true');
  lens.dataset.code = (command.textContent ?? '').split('\n').slice(0, 3).join('\n');
  button.replaceChildren(lens, label);
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(command.textContent ?? '');
      label.textContent = 'Copied';
      status.textContent = 'Commands copied to clipboard.';
    } catch {
      window.getSelection()?.selectAllChildren(command);
      label.textContent = 'Copy manually';
      status.textContent = 'Clipboard access failed. The commands are selected.';
    }
  });
}

// JS owns only the copies that move; the source strings remain in normal flow and accessible.
function scramble(hero: HTMLElement, signal: AbortSignal) {
  const tokens = all('[data-run-line]', hero).flatMap((line, row) => all('[data-scramble]', line).map((token, col) => {
    const text = token.textContent ?? '';
    const original = document.createElement('span');
    original.className = 'scramble-source';
    original.textContent = text;
    const overlay = document.createElement('span');
    overlay.className = 'scramble-ink';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.inlineSize = `${text.length}ch`;
    const noiseLayer = document.createElement('span');
    const noiseText = document.createTextNode(text);
    noiseLayer.append(noiseText);
    const stableLayer = document.createElement('b');
    stableLayer.textContent = text;
    overlay.append(noiseLayer, stableLayer);
    token.classList.add('scramble-token');
    token.replaceChildren(original, overlay);
    return { token, text, noiseLayer, noiseText, stableLayer, delay: 80 + row * 52 + col * 44 };
  }));
  let raf = 0;
  const started = performance.now();
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ#%?+*';
  let previous = -1;
  function restore() {
    cancelAnimationFrame(raf);
    for (const {token, text} of tokens) {
      token.textContent = text;
      token.classList.remove('scramble-token');
    }
  }
  function update(now: number) {
    const elapsed = now - started;
    if (elapsed >= 915) return restore();
    const tick = Math.floor(elapsed / 33);
    if (tick !== previous) {
      previous = tick;
      for (const {text, noiseLayer, noiseText, stableLayer, delay} of tokens) {
        const resolved = Math.floor(text.length * between(elapsed, delay, delay + 580));
        const edge = resolved / text.length * 100;
        noiseLayer.style.clipPath = `inset(0 0 0 ${edge}%)`;
        noiseLayer.style.visibility = elapsed < delay ? 'hidden' : 'visible';
        stableLayer.style.clipPath = `inset(0 ${100 - edge}% 0 0)`;
        let noise = text.slice(0, resolved);
        for (let i = resolved; i < text.length; i++) {
          const n = text.charCodeAt(i);
          noise += /[a-z\d]/i.test(text[i]!) ? alphabet[(n * 7 + i * 11 + tick * 17) % alphabet.length] : text[i];
        }
        noiseText.data = noise;
      }
    }
    raf = requestAnimationFrame(update);
  }
  update(started);
  signal.addEventListener('abort', restore, { once: true });
}

function observeMotion(signal: AbortSignal) {
  const html = document.documentElement;
  const header = get('.header');
  const main = get('main');
  const hill = get('.footer-hill');
  const hero = get('.hero');
  const verdict = get('.record-verdict');
  const camera = get('.zoom-camera');
  const timeline = get('.timeline');
  const bead = get('.trace-bead');
  const steps = all('.stages li');
  const packet = get('.mission-record');
  const keys = all('.packet-key', packet);
  const values = all('.packet-value', packet);
  const evidence = get('.evidence');
  const receipt = get('.receipt');
  const pixels = get('.receipt-pixels');
  const laser = get('.scanline');
  const runtimes = get('.runtimes');
  const list = get('.adapter-list');
  const names = all('.adapter-name');
  const rows = all('.adapter-list li');
  const preview = get('.adapter-preview');
  const typeBlock = get('[data-type-lines]');
  const typeLines = all('.type-line', typeBlock);
  const version = get('.release-version');
  const gates = all('.release-gates li');
  const parts = [hero, get('.lifecycle'), evidence, runtimes, get('.start'), get('.release')].map((el) => ({ el, offset: 0, height: 0, pin: 0, p: NaN }));
  const styles = new Set<HTMLElement>();
  const timeoutIds = new Set<number>();
  const animations = new Set<Animation>();
  const seen = (el: HTMLElement, key: string) => el.dataset[key] === 'done';
  const set = (el: HTMLElement, name: string, value: string) => {
    if (el.style.getPropertyValue(name) === value) return;
    el.style.setProperty(name, value);
    styles.add(el);
  };
  function later(run: () => void, ms: number) {
    const id = window.setTimeout(() => { timeoutIds.delete(id); run(); }, ms);
    timeoutIds.add(id);
  }
  function animate(el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) {
    const animation = el.animate(frames, options);
    animations.add(animation);
    animation.addEventListener('finish', () => animations.delete(animation), { once: true });
    animation.addEventListener('cancel', () => animations.delete(animation), { once: true });
    return animation;
  }

  const stripCount = 28;
  let pixelSize = 24;
  const strips = Array.from({ length: stripCount }, (_, i) => {
    const el = document.createElement('i');
    el.style.left = `${i * 100 / stripCount}%`;
    el.style.width = `calc(${100 / stripCount}% + 1px)`;
    if (i % 4 === 0) el.style.setProperty('--pixel-tone', '#8796b3');
    if (i % 4 === 1) el.style.setProperty('--pixel-tone', '#303546');
    pixels.append(el);
    const seed = Math.imul(i + 1, 0x45d9f3b);
    return { el, jitter: ((seed ^ (seed >>> 16)) % 13) * .25 };
  });

  html.dataset.motion = '';
  const lenis = new Lenis({ lerp: 0.14, syncTouch: false, autoRaf: false, anchors: false });
  let raf = 0, lastTime = 0, clock = 1, previousY = scrollY;
  let viewport = innerHeight, headerHeight = header.offsetHeight, width = innerWidth;
  let wordX = 0, wordY = 0, wordW = 0, wordH = 0;
  let railOffset = 0, railLength = 1, railStops: number[] = [];
  let receiptHeight = 1, adapterTop = 0, adapterSpan = 1;
  let releaseTop = 0, footerTop = 0, maxScroll = 0, packetHeight = 0;
  let centers: {x: number; y: number}[] = [];
  let listBox: DOMRect | undefined;
  let packetTop = 0;
  let velocity = 0, lastMovement = -Infinity, previousRail = NaN, previousPacket = NaN, previousPixels = NaN;
  let targetX = 0, targetY = 0, pointer = false, focused: HTMLElement | undefined;
  let currentName: HTMLElement | undefined, currentPreview: Animation | undefined;
  let needsMeasure = true, lensDirty = false;

  function offsetWithin(el: HTMLElement, ancestor: HTMLElement, axis: 'offsetLeft' | 'offsetTop') {
    let offset = 0;
    for (let node: HTMLElement | null = el; node && node !== ancestor; node = node.offsetParent as HTMLElement | null) offset += node[axis];
    return offset;
  }

  function measure() {
    // Read geometry together. Never sample elements while applying per-scroll transforms.
    const at = scrollY;
    viewport = innerHeight;
    width = innerWidth;
    headerHeight = header.offsetHeight;
    let offset = main.offsetTop;
    for (const part of parts) {
      part.offset = offset;
      part.height = part.el.offsetHeight;
      part.pin = Math.min(headerHeight, viewport - part.height);
      offset += part.height;
    }
    footerTop = offset;
    maxScroll = html.scrollHeight - viewport;
    wordX = offsetWithin(verdict, hero, 'offsetLeft');
    wordY = offsetWithin(verdict, hero, 'offsetTop');
    wordW = verdict.offsetWidth;
    wordH = verdict.offsetHeight;
    railOffset = offsetWithin(timeline, parts[1]!.el, 'offsetTop');
    packetTop = offsetWithin(packet, parts[1]!.el, 'offsetTop');
    packetHeight = packet.offsetHeight;
    railLength = narrow.matches ? timeline.offsetHeight : timeline.offsetWidth;
    railStops = steps.map(el => narrow.matches ? (el.offsetTop + el.offsetHeight / 2) / railLength : el.offsetLeft / railLength);
    receiptHeight = receipt.offsetHeight;
    pixelSize = receipt.offsetWidth / stripCount;
    adapterTop = offsetWithin(list, runtimes, 'offsetTop');
    adapterSpan = list.offsetHeight;
    centers = rows.map(el => ({x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2}));
    releaseTop = offsetWithin(version, parts[5]!.el, 'offsetTop');
    for (const part of parts) set(part.el, '--pin', `${part.pin}px`);
    set(pixels, '--pixel', `${pixelSize}px`);
    previousY = at;
    needsMeasure = false;
    lensDirty = pointer;
    previousRail = previousPacket = previousPixels = NaN;
  }

  function showName(name: HTMLElement | undefined) {
    if (name === currentName) return;
    currentPreview?.cancel();
    const direction = currentName && name && names.indexOf(name) < names.indexOf(currentName) ? -1 : 1;
    currentName = name;
    preview.hidden = !name;
    preview.textContent = name?.getAttribute('aria-description') ?? '';
    if (name) currentPreview = animate(preview, [{opacity: 0, transform: `translateY(${8 * direction}px)`}, {opacity: 1, transform: 'none'}], {duration: 280, easing: smooth});
  }

  function updateLens() {
    if (!lensDirty) return;
    lensDirty = false;
    let active = focused;
    let nearest = Infinity;
    // offset coordinates are anchored to the list, independent of the crossing/velocity transforms.
    if (pointer) listBox = list.getBoundingClientRect();
    const x = targetX - (listBox?.left ?? 0), y = targetY - (listBox?.top ?? 0);
    for (let i = 0; i < names.length; i++) {
      const center = centers[i];
      if (!center) continue;
      const name = names[i]!;
      const dx = Math.max(0, Math.abs(x - center.x) - width * .16);
      const dy = Math.abs(y - center.y);
      const distance = Math.hypot(dx, dy * 1.5);
      if (pointer && distance < nearest) { nearest = distance; active = name; }
      set(name, 'opacity', pointer ? `${(.33 + .67 * Math.exp(-distance / 90)).toFixed(3)}` : focused && name !== focused ? '.56' : '1');
    }
    showName(active);
  }

  function setRail(y: number) {
    const life = parts[1]!;
    const railTop = life.offset + railOffset - y;
    const rail = between(railTop, viewport * .92, Math.max(headerHeight + 70, railOffset + life.pin));
    if (rail !== previousRail) {
      previousRail = rail;
      const last = railStops.at(-1) ?? 1;
      const trace = rail * (last + (1 - last) * between(rail, .87, 1));
      const travel = trace * railLength;
      set(timeline, '--trace', `${trace}`);
      set(bead, '--bead-x', `${narrow.matches ? 0 : travel}px`);
      set(bead, '--bead-y', `${narrow.matches ? travel : 0}px`);
      set(bead, '--bead', rail > 0 && rail < .995 ? '1' : '0');
      steps.forEach((step, index) => {
        const stop = railStops[index] ?? 0;
        const enter = power(between(trace, stop - .07, stop + .11));
        const ring = 1 + .95 * Math.max(0, 1 - Math.abs(trace - stop) / .14);
        set(step, '--rail-rise', `${(1 - enter) * 108}%`);
        set(step, '--rail-opacity', `${enter}`);
        set(step, '--ring', `${ring}`);
      });
    }
    const stream = between(life.offset + packetTop - y, viewport * .94, Math.max(headerHeight + 16, packetTop + life.pin));
    if (stream !== previousPacket) {
      previousPacket = stream;
      set(packet, '--stream-alpha', `${Math.sin(Math.PI * stream)}`);
      set(packet, '--stream-y', `${(packetHeight - 19) * stream}px`);
      for (const [layer, begin, end] of [[keys, 0, .56], [values, .35, 1]] as const) {
        for (let i = 0; i < layer.length; i++) {
          const bias = i * .045;
          const p = power(between(stream, begin + bias, end - .17 + bias));
          const ink = layer[i]!;
          set(ink, 'opacity', `${.18 + .82 * p}`);
          set(ink, 'clip-path', `inset(0 ${(1 - p) * 70}% 0 0)`);
        }
      }
    }
  }

  function setEvidence(y: number) {
    const edge = parts[2]!.offset - y;
    const theme = between(edge, viewport * .77, Math.max(headerHeight + 20, viewport * .23));
    evidence.toggleAttribute('data-casting', theme < .75);
    set(evidence, '--theme-dark', `${1 - theme}`);
    set(evidence, '--theme-ghost', `${1 - between(theme, .42, .75)}`);
    const p = between(edge, viewport * .49, headerHeight + 1);
    if (p === previousPixels) return;
    previousPixels = p;
    pixels.hidden = p === 1;
    if (p < 1) strips.forEach(({el, jitter}) => {
      const cleared = Math.floor((p * (receiptHeight + pixelSize * 8) - pixelSize * (3 + jitter)) / pixelSize) * pixelSize;
      set(el, 'transform', `translateY(-${Math.max(0, cleared)}px)`);
    });
    const scan = between(p, .13, .93);
    set(laser, 'opacity', `${Math.sin(Math.PI * scan) ** .42}`);
    set(laser, 'transform', `translateY(${receiptHeight * (1 - scan)}px)`);
  }

  function setRelease(y: number) {
    const top = parts[5]!.offset + releaseTop - y;
    const p = between(top, viewport * .84, viewport * .34);
    version.toggleAttribute('data-parting', p > 0 && p < 1);
    set(version, '--part-gap', `${p > 0 && p < 1 ? (1 - power(between(p, .16, 1))) * Math.min(width * .107, 145) : 0}px`);
    set(version, '--parts', p > 0 && p < 1 ? '1' : '0');
    const reached = between(parts[5]!.offset - y, viewport * .56, headerHeight + 1);
    gates.forEach((gate, i) => {
      const rise = power(between(reached, i * .17, .55 + i * .20));
      set(gate, 'transform', `translateY(${(1 - rise) * 68}px)`);
      set(gate, 'clip-path', `inset(${(1 - rise) * 98}% ${(1 - rise) * 37}% 0)`);
      set(gate, 'opacity', `${rise}`);
    });
  }

  function setStack(y: number) {
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]!;
      const nextTop = parts[i + 1]?.offset ?? footerTop;
      const pinned = y >= part.offset - part.pin && y < nextTop - part.pin;
      part.el.toggleAttribute('data-pinned', pinned);
      const p = i < parts.length - 1 ? between(nextTop - y, viewport * .83, headerHeight) : 0;
      if (p === part.p) continue;
      part.p = p;
      set(part.el, '--sheet-scale', `${1 - p * .053}`);
      set(part.el, '--retreat', `${p * -19}px`);
      set(part.el, '--sheet-radius', `${p * 29}px`);
      set(part.el, '--sheet-inset', `${p * 1.15}%`);
      set(part.el, '--shade', `${p * .29}`);
      if (i + 1 < parts.length) set(parts[i + 1]!.el, '--seam', `${Math.sin(Math.PI * p)}`);
    }
  }

  function setZoom(y: number) {
    const edge = parts[1]!.offset - y;
    const p = between(edge, viewport * .89, viewport * .29);
    const active = p > 0 && p < 1 && wordW > 0;
    camera.hidden = !active;
    hero.toggleAttribute('data-zoom', active);
    set(hero, '--hero-ink', `${1 - .69 * between(p, .2, .77)}`);
    if (!active) return;
    // Camera tracks the counter of the “a”, not the box centre.
    const scale = 2 ** (p * 7.4);
    const pan = between(p, 0, .51);
    const x = wordW * .283, y0 = wordH * .60;
    const ox = wordX + x, oy = wordY + parts[0]!.pin + y0;
    set(camera, 'transform', `translate(${ox + (width * .52 - ox) * pan - x * scale}px, ${oy + (viewport * .51 - oy) * pan - y0 * scale}px) scale(${scale})`);
    set(camera, 'opacity', `${1 - between(p, .74, .98)}`);
  }

  function setAdapters(y: number, now: number) {
    const near = parts[3]!.offset - y;
    const crossed = power(between(near + adapterTop, viewport * .99, Math.max(headerHeight + 22, adapterTop + parts[3]!.pin)));
    const slip = (1 - crossed) * Math.min(width * .111, 155);
    const settle = velocity * (1 - between(now - lastMovement, 18, 260)) ** 2;
    const skew = crossed > .4 ? Math.max(-8, Math.min(8, settle * 2.15)) : 0;
    rows.forEach((row, index) => {
      set(row, 'transform', `translateX(${(index < 5 ? 1 : -1) * slip}px)`);
      set(row, 'clip-path', index < 5 ? `inset(0 ${100 * (1 - crossed)}% 0 0)` : `inset(0 0 0 ${100 * (1 - crossed)}%)`);
      set(names[index]!, 'transform', skew ? `skewX(${-skew}deg) scaleX(${1 + Math.abs(skew) * .009})` : 'none');
    });
    return near < viewport && near + adapterTop + adapterSpan > headerHeight && Math.abs(skew) > .03;
  }

  function frame(now: number) {
    raf = 0;
    const dt = lastTime ? Math.min(now - lastTime, 45) : 1000 / 60;
    clock += dt;
    lastTime = now;
    lenis.raf(clock);
    if (needsMeasure) measure();
    const y = scrollY;
    if (y !== previousY) {
      velocity = (y - previousY) / dt;
      lastMovement = now;
      if (pointer) lensDirty = true;
    }
    previousY = y;
    header.toggleAttribute('data-fold', y > (header.hasAttribute('data-fold') ? 24 : 49));
    updateLens();
    setStack(y);
    setZoom(y);
    setRail(y);
    setEvidence(y);
    const elasticType = setAdapters(y, now);
    setRelease(y);
    const hillP = between(footerTop - y, viewport * 1.55, footerTop - maxScroll + 1);
    set(hill, '--hill-alpha', `${Math.sin(Math.PI * hillP) ** .58}`);
    set(hill, '--hill-scale', `${.12 + hillP * 1.5}`);
    if (lenis.isScrolling === 'smooth' || elasticType) schedule();
    else if (!raf) lastTime = 0;
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  const resize = new ResizeObserver(() => { needsMeasure = true; schedule(); });
  for (const {el} of parts) resize.observe(el);
  resize.observe(header);
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('wheel', schedule, { passive: true, capture: true, signal });
  window.addEventListener('resize', () => { needsMeasure = true; schedule(); }, { passive: true, signal });
  for (const control of all('.glass')) {
    let rect: DOMRect;
    control.addEventListener('pointerenter', () => { rect = control.getBoundingClientRect(); }, { signal });
    control.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !finePointer.matches) return;
      rect ??= control.getBoundingClientRect();
      set(control, '--light-x', `${e.clientX - rect.left}px`);
      set(control, '--light-y', `${e.clientY - rect.top}px`);
    }, { signal });
  }
  list.addEventListener('pointermove', e => {
    if (!finePointer.matches || e.pointerType === 'touch') return;
    pointer = true;
    targetX = e.clientX;
    targetY = e.clientY;
    lensDirty = true;
    schedule();
  }, { signal });
  list.addEventListener('pointerleave', () => { pointer = false; lensDirty = true; schedule(); }, { signal });
  for (const name of names) {
    name.addEventListener('focus', () => { focused = name; lensDirty = true; schedule(); }, { signal });
    name.addEventListener('blur', () => { focused = undefined; lensDirty = true; schedule(); }, { signal });
  }

  let cleanFlap: (() => void) | undefined;
  let lastVerdict = receipt.querySelector<HTMLInputElement>('input:checked')?.id === 'check-fail' ? 'FAIL' : 'PASS';
  receipt.addEventListener('change', e => {
    if (!(e.target instanceof HTMLInputElement)) return;
    const failing = e.target.id === 'check-fail';
    const next = failing ? 'FAIL' : 'PASS';
    cleanFlap?.();
    const display = get(`.case-${failing ? 'fail' : 'pass'} .verdict-display`);
    const ink = document.createElement('span');
    ink.className = 'stamp-ink';
    ink.textContent = next;
    const deck = document.createElement('span');
    deck.className = 'flap-deck';
    const timeouts: number[] = [];
    const turns: Animation[] = [];
    const old = lastVerdict;
    lastVerdict = next;
    const cleanup = () => {
      for (const id of timeouts) { clearTimeout(id); timeoutIds.delete(id); }
      for (const a of turns) a.cancel();
      display.textContent = next;
      delete display.dataset.flapping;
      cleanFlap = undefined;
    };
    cleanFlap = cleanup;
    display.dataset.flapping = '';
    deck.append(...Array.from(next, (letter, i) => {
      const tile = document.createElement('span');
      tile.className = 'flap-tile';
      const base = document.createElement('span');
      base.className = 'flap-base';
      base.textContent = old[i]!;
      tile.append(base);
      const id = window.setTimeout(() => {
        timeoutIds.delete(id);
        const top = document.createElement('span');
        top.className = 'flap-top';
        top.textContent = old[i]!;
        tile.append(top);
        const bottom = document.createElement('span');
        bottom.className = 'flap-bottom';
        bottom.textContent = letter;
        tile.append(bottom);
        const fall = animate(top, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], {duration: 115, easing: 'ease-in', fill: 'forwards'});
        const settle = animate(bottom, [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(-9deg)', offset: .8 }, { transform: 'none' }], {delay: 115, duration: 155, easing: smooth, fill: 'both'});
        fall.onfinish = () => { base.textContent = letter; top.remove(); fall.cancel(); };
        settle.onfinish = () => { bottom.remove(); settle.cancel(); if (i === 3) cleanup(); };
        turns.push(fall, settle);
      }, i * 68);
      timeoutIds.add(id);
      timeouts.push(id);
      return tile;
    }));
    display.replaceChildren(ink, deck);
  }, { signal });

  const once = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      once.unobserve(target);
      if (target === typeBlock && !seen(typeBlock, 'typed')) {
        typeBlock.dataset.typed = 'done';
        typeLines.forEach((line, i) => {
          animate(line, [{clipPath: 'inset(0 100% 0 0)', opacity: .1}, {clipPath: 'inset(0)', opacity: 1}], {
            duration: Math.min(405, (line.textContent?.length ?? 0) * 5 + 85), delay: i * 107,
            easing: `steps(${Math.min(28, Math.max(8, line.textContent?.length ?? 0))}, end)`, fill: 'backwards',
          });
        });
      }
    }
  }, { rootMargin: '0px 0px -18% 0px' });
  once.observe(typeBlock);
  if (!seen(hero, 'played') && scrollY < Math.max(90, viewport * .12)) {
    hero.dataset.played = 'done';
    hero.dataset.intro = '';
    scramble(hero, signal);
    later(() => { delete hero.dataset.intro; }, 1400);
  }
  measure();
  schedule();
  return () => {
    cancelAnimationFrame(raf);
    once.disconnect();
    resize.disconnect();
    lenis.destroy();
    cleanFlap?.();
    for (const id of timeoutIds) clearTimeout(id);
    for (const a of animations) a.cancel();
    for (const el of styles) el.removeAttribute('style');
    for (const {el} of parts) delete el.dataset.pinned;
    delete hero.dataset.intro;
    delete hero.dataset.zoom;
    delete version.dataset.parting;
    delete header.dataset.fold;
    delete evidence.dataset.casting;
    delete html.dataset.motion;
    camera.hidden = preview.hidden = true;
    pixels.replaceChildren();
  };
}

let stop: (() => void) | undefined;
function applyMotion() {
  stop?.();
  stop = undefined;
  if (motion.matches) {
    const controller = new AbortController();
    const cleanup = observeMotion(controller.signal);
    stop = () => { controller.abort(); cleanup(); };
  }
}
applyMotion();
motion.addEventListener('change', applyMotion);
