for (const block of document.querySelectorAll<HTMLElement>('[data-copy-block]')) {
  const button = block.querySelector<HTMLButtonElement>('[data-copy]');
  const command = block.querySelector('code');
  const status = block.querySelector('[data-copy-status]');
  if (!button || !command || !status || !navigator.clipboard) continue;

  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(command.textContent ?? '');
      button.textContent = 'Copied';
      status.textContent = 'Commands copied to clipboard.';
    } catch {
      window.getSelection()?.selectAllChildren(command);
      button.textContent = 'Copy manually';
      status.textContent = 'Clipboard access failed. The commands are selected.';
    }
  });
}

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
for (const control of document.querySelectorAll<HTMLElement>('.glass')) {
  control.addEventListener('pointermove', (event) => {
    if (!motion.matches || !finePointer.matches || event.pointerType === 'touch') return;
    const rect = control.getBoundingClientRect();
    // Apple Liquid Glass: a moving reflection inside the control, independent of the rim.
    control.style.setProperty('--light-x', `${event.clientX - rect.left}px`);
    control.style.setProperty('--light-y', `${event.clientY - rect.top}px`);
  });
}

function observeScrub() {
  const states = Array.from(document.querySelectorAll<HTMLElement>('[data-scrub]'), (scene) => {
    const trace = scene.querySelector<HTMLElement>('.trace-track i');
    const receipt = scene.querySelector<HTMLElement>('.receipt');
    return { scene, trace, receipt, line: receipt?.querySelector<HTMLElement>('.scanline'), value: NaN };
  });
  const visible = new Set<Element>();
  let frame = 0;

  function update() {
    frame = 0;
    let moving = false;
    const viewport = window.innerHeight;
    const lerp = finePointer.matches ? 0.14 : 1;
    for (const state of states) {
      if (!visible.has(state.scene)) continue;
      const geometry = (state.receipt ?? state.scene).getBoundingClientRect();
      const progress = state.trace
        ? (viewport * 0.84 - geometry.top) / (viewport * 0.73)
        : (viewport * 0.96 - geometry.top) / (viewport * 0.31);
      const target = Math.min(Math.max(progress, 0), 1);
      const previous = state.value;
      state.value = !Number.isFinite(previous) || Math.abs(target - previous) < 0.002
        ? target
        : previous + (target - previous) * lerp;
      if (state.value !== previous) {
        if (state.trace) state.trace.style.setProperty('--trace', String(state.value));
        if (state.line && state.receipt) {
          state.line.style.transform = `translateY(${state.value * (geometry.height - 2)}px)`;
          state.line.style.opacity = String(Math.sin(Math.PI * state.value) * 0.76);
        }
      }
      moving ||= state.value !== target;
    }
    if (moving) schedule();
  }

  function schedule() {
    if (!frame && visible.size) frame = requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else {
        visible.delete(entry.target);
        const state = states.find(({ scene }) => scene === entry.target);
        if (state) state.value = NaN;
      }
    }
    schedule();
  });
  for (const { scene } of states) observer.observe(scene);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    for (const { trace, line } of states) {
      trace?.style.removeProperty('--trace');
      line?.removeAttribute('style');
    }
  };
}

let stop: (() => void) | undefined;
function applyMotion() {
  stop?.();
  stop = motion.matches ? observeScrub() : undefined;
}
applyMotion();
motion.addEventListener('change', applyMotion);

export {};
