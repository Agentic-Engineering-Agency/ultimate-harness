const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function bindTerminal(terminal: HTMLElement) {
  const form = terminal.querySelector<HTMLFormElement>('[data-terminal-form]');
  const input = form?.querySelector<HTMLInputElement>('input[name="command"]');
  const output = terminal.querySelector<HTMLPreElement>('[data-terminal-output]');
  const status = terminal.querySelector<HTMLElement>('[data-terminal-status]');
  if (!form || !input || !output || !status) return;

  const records = Array.from(terminal.querySelectorAll<HTMLTemplateElement>('template[data-terminal-record]'), (template) => ({
    command: template.dataset.command ?? '',
    label: template.dataset.label ?? template.dataset.command ?? '',
    text: template.content.querySelector('pre')?.textContent ?? template.content.textContent ?? '',
  }));
  const dryRun = records.find(({ command }) => command.startsWith('uh mission dry-run '));
  const controls = terminal.querySelector<HTMLElement>('.terminal-controls');
  if (!controls) return;
  const buttons = controls.querySelectorAll<HTMLButtonElement>('button[data-run-command]');
  controls.hidden = form.hidden = false;
  let frame: number | undefined;

  function stopReplay() {
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    frame = undefined;
  }

  const replay = (record: (typeof records)[number]) => {
    stopReplay();
    input.value = record.command;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(records[Number(button.dataset.runCommand)] === record));
    }
    output.scrollTop = 0;
    output.scrollLeft = 0;
    const ready = `Recorded output ready: ${record.label}.`;
    if (reducedMotion.matches) {
      output.textContent = record.text;
      status.textContent = ready;
      return;
    }

    status.textContent = `Replaying: ${record.label}.`;
    const transcript = document.createTextNode('');
    output.replaceChildren(transcript);
    const start = performance.now();
    const duration = Math.min(900, Math.max(180, record.text.length / 3));
    let cursor = 0;
    const stream = (now: number) => {
      const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
      const end = Math.floor(progress * record.text.length);
      transcript.appendData(record.text.slice(cursor, end));
      cursor = end;
      if (progress < 1) {
        frame = window.requestAnimationFrame(stream);
      } else {
        frame = undefined;
        status.textContent = ready;
      }
    };
    frame = window.requestAnimationFrame(stream);
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const command = input.value.trim();
    // PASS and FAIL used the same invocation; typing it selects the first record (PASS).
    const record = command === 'dry-run' || command === 'uh mission dry-run' ? dryRun : records.find((entry) => entry.command === command);
    if (record?.command) {
      replay(record);
      return;
    }

    stopReplay();
    for (const button of buttons) button.setAttribute('aria-pressed', 'false');
    const message = 'This demo replays recorded output only. Try uh init, dry-run, or uh verify hello-uh, or use a replay button.';
    output.textContent = message;
    status.textContent = message;
  });

  for (const button of buttons) {
    const index = button.dataset.runCommand;
    if (index === undefined || !/^\d+$/.test(index)) continue;
    const record = records[Number(index)];
    if (!record?.command) continue;
    button.addEventListener('click', (event) => {
      event.preventDefault();
      replay(record);
    });
  }
}

for (const terminal of document.querySelectorAll<HTMLElement>('[data-terminal]')) bindTerminal(terminal);
