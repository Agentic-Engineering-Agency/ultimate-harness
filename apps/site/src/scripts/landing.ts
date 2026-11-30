import Lenis from 'lenis';
import { startInk } from './landing-ink';
import quickstartFieldUrl from './quickstart-field.js?url&no-inline';
import type * as FieldModule from './quickstart-field.js';

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let fieldModule: Promise<typeof FieldModule> | undefined;
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const clamp = (p: number) => Math.min(1, Math.max(0, p));
const approach = (y: number, start: number, end: number) => clamp((y - start) / (end - start));
// Ease out: the first dots show within ~50 ms of the trigger instead of after a dead third.
const easeOutQuad = (t: number) => 1 - (1 - t) ** 2;
const revealDuration = 1100, entryDuration = 350, silkInterval = 1000 / 30;

for (const block of document.querySelectorAll('[data-copy-block]')) {
  const button = block.querySelector<HTMLButtonElement>('[data-copy]');
  const command = block.querySelector('[data-copy-source], code');
  const status = block.querySelector('[data-copy-status]');
  if (!button || !command || !status || !navigator.clipboard) continue;

  const label = document.createElement('span');
  label.textContent = button.textContent;
  const check = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  check.classList.add('copy-check');
  check.setAttribute('viewBox', '0 0 16 16');
  check.setAttribute('width', '15');
  check.setAttribute('height', '15');
  check.setAttribute('aria-hidden', 'true');
  const stroke = document.createElementNS(check.namespaceURI, 'path');
  stroke.setAttribute('d', 'M3 8.5l3 3L13 4.5');
  stroke.setAttribute('pathLength', '1');
  check.append(stroke);
  button.replaceChildren(check, label);
  button.hidden = false;
  button.addEventListener('click', async () => {
    delete button.dataset.copied;
    try {
      await navigator.clipboard.writeText(command.textContent ?? '');
      label.textContent = 'copied';
      status.textContent = 'Command copied to clipboard.';
      button.dataset.copied = '';
    } catch {
      window.getSelection()?.selectAllChildren(command);
      label.textContent = 'Copy manually';
      status.textContent = 'Clipboard access failed. The command is selected.';
    }
  });
}

const island = get<HTMLDetailsElement>('.island');
const summary = island.querySelector('summary')!;
document.addEventListener('pointerdown', e => {
  if (island.open && e.target instanceof Node && !island.contains(e.target)) island.open = false;
});
island.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !island.open) return;
  island.open = false;
  summary.focus();
});
island.querySelector('a[href="#adapters"]')?.addEventListener('click', () => { island.open = false; });

const receipt = get('.receipt');
for (const panel of receipt.querySelectorAll<HTMLElement>('.receipt-paper')) {
  const lens = panel.querySelector<HTMLElement>('.receipt-magnifier')!;
  const ring = panel.querySelector<HTMLElement>('.receipt-lens-ring')!;
  lens.querySelector('pre')!.append(panel.querySelector('.receipt-lines code')!.cloneNode(true));
  let placed = false;
  const clear = () => { lens.hidden = ring.hidden = true; placed = false; };
  const place = (x: number, y: number) => {
    const box = panel.getBoundingClientRect();
    panel.style.setProperty('--lens-x', `${x - box.left}px`);
    panel.style.setProperty('--lens-y', `${y - box.top}px`);
    lens.hidden = ring.hidden = false;
  };
  panel.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch' && fine.matches && motion.matches) place(e.clientX, e.clientY);
  }, { passive: true });
  panel.addEventListener('pointerleave', () => { if (!placed) clear(); });
  panel.addEventListener('click', e => {
    if (e.pointerType !== 'touch' || window.getSelection()?.toString()) return;
    if (placed) clear();
    else {
      place(e.clientX, e.clientY);
      placed = true;
    }
  });
  receipt.addEventListener('change', clear);
  motion.addEventListener('change', clear);
  const scene = panel.parentElement!;
  const fold = scene.querySelector('.receipt-fold')!;
  fold.addEventListener('pointermove', e => {
    if (!(e instanceof PointerEvent) || e.pointerType === 'touch') return;
    const bounds = fold.getBoundingClientRect();
    const distance = Math.hypot(bounds.right - e.clientX, e.clientY - bounds.top);
    scene.style.setProperty('--peel-depth', `${60 + 40 * clamp(distance / 65)}%`);
  }, { passive: true });
}

let glitch: Animation | undefined;
receipt.addEventListener('change', e => {
  glitch?.cancel();
  for (const details of receipt.querySelectorAll('details')) details.open = false;
  if (!(e.target instanceof HTMLInputElement) || e.target.id !== 'check-fail' || !motion.matches) return;
  const display = get('.case-fail .verdict-display');
  display.dataset.breakup = '';
  glitch = display.animate([
    { transform: 'translateX(7px) skewX(-10deg)', offset: 0 },
    { transform: 'translateX(-5px) skewX(13deg)', offset: .29 },
    { transform: 'translateX(4px) skewX(-5deg)', offset: .53 },
    { transform: 'translateX(-2px)', offset: .74 },
    { transform: 'none', offset: 1 },
  ], { duration: 340, easing: 'steps(1, end)' });
  glitch.onfinish = glitch.oncancel = () => { delete display.dataset.breakup; };
});
motion.addEventListener('change', () => glitch?.cancel());

function startMotion(signal: AbortSignal) {
  const hero = get('.hero');
  const lifecycle = get('.lifecycle');
  const cardList = get('.adapter-list');
  const header = get('.header');
  const releaseFocus = get('.release-focus');
  const start = get('#start');
  const ground = get('.start-ground');
  const narrow = matchMedia('(max-width: 700px)');
  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
  let field: FieldModule.QuickstartField | undefined;
  let fieldAttempt = 0, approaching = false;
  let geometry: FieldModule.DotGeometry;
  let state: 'armed' | 'playing' | 'finished' = 'finished';
  let startY = 0, startEnd = 0, startedAt = 0, lastY: number | undefined;
  let wasBelow = true, fieldOffset = 0;
  let lastReveal = -1, lastEntry = 0;
  let silkTimer = 0, nextSilkAt = 0, lastSilkAt = 0, silkTime = 0;
  start.dataset.reveal = state;
  const lenis = new Lenis({ lerp: 0.14, syncTouch: false, autoRaf: false, anchors: false });
  let raf = 0, lastTime = 0, clock = 1, dirty = true;
  let height = 0, lifeY = 0, lastBloom = -1;

  function measure() {
    const y = scrollY;
    height = innerHeight;
    lifeY = lifecycle.getBoundingClientRect().top + y;
    const box = start.getBoundingClientRect();
    startY = box.top + y;
    startEnd = startY + box.height;
    geometry = { width: ground.clientWidth, height: ground.clientHeight, pitch: narrow.matches ? 20 : 28 };
    start.style.setProperty('--dot-pitch', `${geometry.pitch}px`);
    dirty = false;
  }

  function pauseSilk() {
    clearTimeout(silkTimer);
    silkTimer = nextSilkAt = lastSilkAt = 0;
  }

  function setRevealState(next: typeof state) {
    if (next === state) return;
    start.dataset.reveal = state = next;
    lastReveal = -1;
    lastEntry = 0;
    if (next === 'playing') return;
    start.style.removeProperty('--start-entry');
    start.style.removeProperty('--start-label');
    header.style.removeProperty('--start-header');
    ground.style.removeProperty('--start-grain');
    ground.style.removeProperty('--start-reveal');
    delete ground.dataset.fieldMask;
    if (next === 'armed') silkTime = 0;
  }

  function finishReveal() {
    setRevealState('finished');
    schedule();
  }

  function updateQuickstart(now: number, y: number) {
    const top = startY - y, bottom = startEnd - y;
    const below = top >= height;
    const visible = !below && bottom > 0;
    const time = performance.now();
    if (lastY === undefined) {
      if (below && location.hash !== '#start') setRevealState('armed');
    } else if (below && !wasBelow) {
      setRevealState('armed');
    }
    if (state === 'armed' && !document.hidden && visible) {
      const inView = Math.min(height, bottom) - Math.max(0, top);
      const line = height * .45;
      const crossed = lastY !== undefined && top <= line && startY - lastY > line;
      if (crossed || inView >= .6 * Math.min(height, startEnd - startY)) {
        startedAt = time;
        setRevealState('playing');
      }
    }
    wasBelow = below;
    lastY = y;

    if (visible) {
      // Keep one viewport of silk behind tall content without pinning or extending the section.
      const offset = Math.min(Math.max(0, -top), Math.max(0, startEnd - startY - geometry.height));
      if (offset !== fieldOffset) {
        ground.style.transform = offset ? `translateY(${offset}px)` : '';
        fieldOffset = offset;
      }
    }

    if (state === 'playing') {
      const elapsed = time - startedAt;
      if (elapsed >= revealDuration) {
        setRevealState('finished');
      } else {
        const reveal = easeOutQuad(clamp(elapsed / revealDuration));
        const entry = clamp((elapsed - (revealDuration - entryDuration)) / entryDuration);
        if (entry !== lastEntry) {
          start.style.setProperty('--start-entry', String(entry));
          lastEntry = entry;
        }
        if (reveal !== lastReveal) {
          const label = Math.min(approach(reveal, 0, .07), approach(reveal, .86, .76));
          const stow = Math.min(approach(reveal, .04, .2), approach(reveal, .91, .76));
          start.style.setProperty('--start-label', String(label));
          ground.style.setProperty('--start-grain', String(.75 * approach(reveal, .9, .96)));
          if (stow || header.style.getPropertyValue('--start-header')) {
            if (stow) header.style.setProperty('--start-header', `${-100 * stow}%`);
            else header.style.removeProperty('--start-header');
          }
          const masked = !field && reveal < .9;
          ground.toggleAttribute('data-field-mask', masked);
          if (masked) ground.style.setProperty('--start-reveal', String(reveal));
          lastReveal = reveal;
        }
        if (visible && !document.hidden) field?.paint(reveal, geometry);
        schedule();
      }
    }

    if (state !== 'finished' || !field || !visible || document.hidden) {
      pauseSilk();
      return;
    }
    if (now >= nextSilkAt - .25) {
      if (lastSilkAt) silkTime += now - lastSilkAt;
      field.paint(1, geometry, silkTime);
      lastSilkAt = now;
      nextSilkAt = nextSilkAt && now - nextSilkAt < silkInterval ? nextSilkAt + silkInterval : now + silkInterval;
    }
    if (!silkTimer) {
      silkTimer = window.setTimeout(() => {
        silkTimer = 0;
        schedule();
      }, Math.max(0, nextSilkAt - performance.now() - 4));
    }
  }

  function prepareField() {
    const attempt = ++fieldAttempt;
    if (connection?.saveData) {
      field?.stop();
      lastReveal = -1;
      field = undefined;
      schedule();
    } else if (approaching && !field) {
      fieldModule ??= import(/* @vite-ignore */ quickstartFieldUrl);
      void fieldModule.then(({ mountQuickstartField }) => {
        if (signal.aborted || attempt !== fieldAttempt) return;
        field = mountQuickstartField(ground, () => { field = undefined; lastReveal = -1; schedule(); });
        schedule();
      }, () => { /* The still remains visible if the lazy module cannot load. */ });
    }
  }

  function frame(now: number) {
    raf = 0;
    clock += lastTime ? Math.min(now - lastTime, 45) : 1000 / 60;
    lastTime = now;
    lenis.raf(clock);
    if (dirty) measure();
    const y = scrollY;
    updateQuickstart(now, y);

    const edge = lifeY - y;
    const bloom = approach(edge, height * .94, height * .28);
    if (bloom !== lastBloom) {
      lastBloom = bloom;
      lifecycle.style.setProperty('--bloom-size', `${.52 + bloom * .63}`);
      lifecycle.style.setProperty('--bloom-opacity', `${Math.sin(Math.PI * bloom) * .36}`);
    }

    header.toggleAttribute('data-float', y > 49);
    if (lenis.isScrolling === 'smooth') schedule();
    else if (!raf) lastTime = 0;
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  const resize = new ResizeObserver(() => { dirty = true; schedule(); });
  resize.observe(document.body);
  resize.observe(hero);
  resize.observe(start);
  resize.observe(ground);
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('wheel', schedule, { passive: true, capture: true, signal });
  window.addEventListener('resize', () => { dirty = true; lastReveal = -1; schedule(); }, { passive: true, signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') finishReveal();
    else schedule();
  }, { signal });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    if (link.hash === '#start' && link.origin === location.origin &&
        link.pathname === location.pathname && link.search === location.search) finishReveal();
  }, { signal });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#start') finishReveal();
  }, { signal });
  window.addEventListener('pageshow', () => {
    const { top, bottom } = start.getBoundingClientRect();
    if (location.hash === '#start' || (top < innerHeight && bottom > 0)) finishReveal();
  }, { signal });
  start.addEventListener('focusin', finishReveal, { signal });

  const warmField = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    warmField.disconnect();
    approaching = true;
    prepareField();
  }, { rootMargin: `${innerHeight}px 0px` });
  warmField.observe(start);
  connection?.addEventListener('change', prepareField, { signal });
  const deal = new IntersectionObserver(([entry]) => {
    if (!entry || entry.intersectionRatio < .45) return;
    deal.disconnect();
    cardList.dataset.fanning = '';
  }, { threshold: .45 });
  if (!cardList.hasAttribute('data-dealt')) deal.observe(cardList);
  cardList.addEventListener('animationend', () => {
    delete cardList.dataset.fanning;
    cardList.dataset.dealt = '';
  }, { once: true, signal });
  const focus = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting || entry.intersectionRatio < .75) return;
    focus.disconnect();
    releaseFocus.dataset.focusPlayed = '';
    releaseFocus.dataset.focusing = '';
  }, { threshold: .75 });
  if (!releaseFocus.hasAttribute('data-focus-played')) focus.observe(releaseFocus);
  const touchReveal = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting || fine.matches) return;
    touchReveal.disconnect();
    const visible = receipt.querySelector<HTMLElement>(`${get<HTMLInputElement>('#check-pass').checked ? '.case-pass' : '.case-fail'}`)!;
    visible.dataset.preview = '';
    const stop = () => { delete visible.dataset.preview; };
    const timer = window.setTimeout(stop, 1320);
    signal.addEventListener('abort', () => { clearTimeout(timer); stop(); }, { once: true });
  }, { threshold: .7 });
  touchReveal.observe(receipt);

  if (!hero.hasAttribute('data-played') && scrollY < Math.max(90, innerHeight * .12)) {
    hero.dataset.played = '';
    hero.dataset.intro = '';
  }
  startInk(signal);
  schedule();
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    warmField.disconnect();
    field?.stop();
    pauseSilk();
    delete start.dataset.reveal;
    delete ground.dataset.fieldMask;
    start.removeAttribute('style');
    ground.removeAttribute('style');
    deal.disconnect();
    focus.disconnect();
    touchReveal.disconnect();
    lenis.destroy();
    delete header.dataset.float;
    header.style.removeProperty('--start-header');
    delete hero.dataset.intro;
    delete cardList.dataset.fanning;
    delete releaseFocus.dataset.focusing;
    lifecycle.removeAttribute('style');
  }, { once: true });
}

let controller: AbortController | undefined;
function applyMotion() {
  controller?.abort();
  if (!motion.matches) return;
  controller = new AbortController();
  startMotion(controller.signal);
}
applyMotion();
motion.addEventListener('change', applyMotion);
