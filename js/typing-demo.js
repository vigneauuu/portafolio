import { $, escapeHTML } from './dom.js?v=eda65346e763';

export function initTypingDemo({ lines, kbRows, stripAccent, fingerMap, fingerSlots = [] }) {
  const input = $('#typing-input');
  const lineEl = $('#typing-line');
  const wpmEl = $('#typing-wpm');
  const accEl = $('#typing-acc');
  const fingerEl = $('#typing-finger');
  const fingerGuideEl = $('#finger-guide');
  const statusEl = $('#typing-status');
  const progressEl = $('#typing-progress');
  const keyboardEl = $('#mini-keyboard');
  const resetBtn = $('#typing-reset');
  const nextBtn = $('#typing-next');

  if (!input || !lineEl || !lines.length) return;

  if (fingerGuideEl && fingerSlots.length) {
    const left = fingerSlots.filter(f => f.hand === 'left');
    const thumb = fingerSlots.filter(f => f.hand === 'thumb');
    const right = fingerSlots.filter(f => f.hand === 'right');
    const renderSlot = slot => `
      <span class="fg-finger fg-${slot.hand}" data-finger="${escapeHTML(slot.id)}" style="--fh:${slot.height}px">
        <i class="fg-bar" aria-hidden="true"></i>
        <em class="fg-label mono">${escapeHTML(slot.short)}</em>
      </span>`;
    fingerGuideEl.innerHTML = `
      <div class="fg-hand" aria-label="Mano izquierda">${left.map(renderSlot).join('')}</div>
      <div class="fg-thumb">${thumb.map(renderSlot).join('')}</div>
      <div class="fg-hand" aria-label="Mano derecha">${right.map(renderSlot).join('')}</div>
    `;
  }

  if (keyboardEl) {
    keyboardEl.innerHTML = kbRows.map(row => `<div class="kb-row">${
      row.map(key => {
        const cls = key === ' ' ? 'kb-key space' : (key === 'f' || key === 'j') ? 'kb-key anchor' : 'kb-key';
        const label = key === ' ' ? 'espacio' : key;
        return `<span class="${cls}" data-key="${escapeHTML(key)}">${escapeHTML(label)}</span>`;
      }).join('')
    }</div>`).join('');

    keyboardEl.addEventListener('click', () => input.focus());
  }

  let lineIndex = 0;
  let startTime = 0;
  let totalKeystrokes = 0;
  let correctKeystrokes = 0;
  let prevLen = 0;

  const currentTarget = () => lines[lineIndex];
  const fingerFor = char => (char ? (fingerMap[char.toLowerCase()] || 'Teclado') : 'Listo');

  function highlightKey(char, fingerName) {
    if (keyboardEl) {
      const lower = (char || '').toLowerCase();
      const base = stripAccent[lower] || lower;
      for (const el of keyboardEl.querySelectorAll('.kb-key')) {
        el.classList.toggle('active', Boolean(base) && el.dataset.key === base);
      }
    }
    if (fingerGuideEl) {
      for (const el of fingerGuideEl.querySelectorAll('.fg-finger')) {
        el.classList.toggle('active', Boolean(fingerName) && el.dataset.finger === fingerName);
      }
    }
  }

  function render() {
    const target = currentTarget();
    const typed = input.value.slice(0, target.length);
    if (input.value.length > target.length) input.value = typed;

    let html = '';
    for (let i = 0; i < target.length; i++) {
      const ch = escapeHTML(target[i]);
      if (i < typed.length) {
        const ok = typed[i] === target[i];
        html += `<span class="${ok ? 'ch-ok' : 'ch-err'}">${ch}</span>`;
      } else if (i === typed.length) {
        html += `<span class="ch-cur">${ch}</span>`;
      } else {
        html += ch;
      }
    }
    lineEl.innerHTML = html;

    const done = typed.length >= target.length;
    const nextChar = target[typed.length];
    const nextFinger = done ? '' : fingerFor(nextChar);

    if (progressEl) {
      const pct = target.length ? Math.round((typed.length / target.length) * 100) : 0;
      progressEl.style.width = `${pct}%`;
    }
    if (fingerEl) fingerEl.textContent = done ? 'Completado' : nextFinger;
    highlightKey(done ? '' : nextChar, nextFinger);

    if (typed.length === 0) {
      if (wpmEl) wpmEl.textContent = '0';
      if (accEl) accEl.textContent = '100%';
      if (statusEl) statusEl.textContent = '18 clases progresivas, test libre y duelos 1v1.';
      return;
    }

    const minutes = Math.max((performance.now() - startTime) / 60000, 1 / 120);
    let matched = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === target[i]) matched++;
    }
    const wpm = Math.min(Math.round((matched / 5) / minutes), 240);
    const acc = totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;
    if (wpmEl) wpmEl.textContent = String(wpm);
    if (accEl) accEl.textContent = `${acc}%`;

    if (statusEl) {
      statusEl.textContent = done
        ? `Línea lista: ${wpm} ppm · ${acc}% de precisión.`
        : `En curso · ${typed.length}/${target.length}`;
    }
  }

  function reset(nextPhrase = false) {
    if (nextPhrase) lineIndex = (lineIndex + 1) % lines.length;
    input.value = '';
    startTime = 0;
    totalKeystrokes = 0;
    correctKeystrokes = 0;
    prevLen = 0;
    render();
  }

  input.addEventListener('input', () => {
    const target = currentTarget();
    const val = input.value;
    if (!startTime && val.length > 0) startTime = performance.now();
    if (val.length > prevLen) {
      const idx = val.length - 1;
      if (idx < target.length) {
        totalKeystrokes++;
        if (val[idx] === target[idx]) correctKeystrokes++;
      }
    }
    prevLen = Math.min(val.length, target.length);
    render();
  });

  resetBtn?.addEventListener('click', () => { reset(false); input.focus(); });
  nextBtn?.addEventListener('click', () => { reset(true); input.focus(); });
  render();
}
