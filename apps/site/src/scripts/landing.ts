import Lenis from 'lenis';
import { startInk } from './landing-ink';
import quickstartFieldUrl from './quickstart-field.js?url&no-inline';

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let fieldRequested = false;
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const clamp = (p: number) => Math.min(1, Math.max(0, p));
const approach = (y: number, start: number, end: number) => clamp((y - start) / (end - start));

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
  const start = get('.start');
  const lenis = new Lenis({ lerp: 0.14, syncTouch: false, autoRaf: false, anchors: false });
  let raf = 0, lastTime = 0, clock = 1, dirty = true;
  let height = 0, lifeY = 0, lastBloom = -1;

  function measure() {
    const y = scrollY;
    height = innerHeight;
    lifeY = lifecycle.getBoundingClientRect().top + y;
    dirty = false;
  }

  function frame(now: number) {
    raf = 0;
    clock += lastTime ? Math.min(now - lastTime, 45) : 1000 / 60;
    lastTime = now;
    lenis.raf(clock);
    if (dirty) measure();
    const y = scrollY;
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
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('wheel', schedule, { passive: true, capture: true, signal });
  window.addEventListener('resize', () => { dirty = true; schedule(); }, { passive: true, signal });

  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
  const warmField = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || connection?.saveData) return;
    warmField.disconnect();
    fieldRequested = true;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = quickstartFieldUrl;
    document.head.append(script);
  }, { rootMargin: `${innerHeight}px 0px` });
  if (!fieldRequested && !connection?.saveData) warmField.observe(start);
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
    deal.disconnect();
    focus.disconnect();
    touchReveal.disconnect();
    lenis.destroy();
    delete header.dataset.float;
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
