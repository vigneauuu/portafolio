import {
  PARTICLE_FORMS,
  TYPING_LINES,
  FINGER_MAP,
  DNS_CATEGORIES,
  DNS_PROFILES,
  ORSAY_VIEWS
} from './data.js';
import { createParticleField } from './molecules.js';

const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

/* 1. Particle Fields (Hero + Horizon Ribbon + Closing Monogram) */
const heroCanvas = $('#hero-field');
const heroField = createParticleField(heroCanvas, PARTICLE_FORMS[0]);
const tabsEl = $('#form-tabs');
const announceEl = $('#field-announce');
let formIndex = 0;

tabsEl.innerHTML = PARTICLE_FORMS.map((form, i) => `
  <button type="button" class="form-tab" data-index="${i}" aria-pressed="${i === 0}">
    <span class="tab-num">0${i + 1}</span><span>${escapeHTML(form.name)}</span>
  </button>
`).join('');

function selectForm(index) {
  formIndex = (index + PARTICLE_FORMS.length) % PARTICLE_FORMS.length;
  const form = PARTICLE_FORMS[formIndex];
  heroField.setForm(form);
  for (const btn of tabsEl.querySelectorAll('.form-tab')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.index) === formIndex));
  }
  if (announceEl) announceEl.textContent = `Forma activa: ${form.name}`;
}

tabsEl.addEventListener('click', event => {
  const btn = event.target.closest('.form-tab');
  if (btn) selectForm(Number(btn.dataset.index));
});
$('#field-prev').addEventListener('click', () => selectForm(formIndex - 1));
$('#field-next').addEventListener('click', () => selectForm(formIndex + 1));

$('.screen-bar').addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    selectForm(formIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

// Subtle full-width horizon wave and closing Vigneau V crest
createParticleField($('#horizon-field'), { shape: 'horizon' });
createParticleField($('#closing-field'), { shape: 'vmark' });

/* 2. Teclea.io Live 1-line Micro-Demo */
const typingInput = $('#typing-input');
const typingLineEl = $('#typing-line');
const typingWpmEl = $('#typing-wpm');
const typingAccEl = $('#typing-acc');
const typingFingerEl = $('#typing-finger');
const typingStatusEl = $('#typing-status');
const miniKeyboardEl = $('#mini-keyboard');

const KB_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  [' ']
];
const STRIP_ACCENT = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u' };

if (miniKeyboardEl) {
  miniKeyboardEl.innerHTML = KB_ROWS.map(row => `<div class="kb-row">${
    row.map(k => {
      const cls = k === ' ' ? 'kb-key space' : (k === 'f' || k === 'j') ? 'kb-key anchor' : 'kb-key';
      const label = k === ' ' ? 'espacio' : k;
      return `<span class="${cls}" data-key="${escapeHTML(k)}">${escapeHTML(label)}</span>`;
    }).join('')
  }</div>`).join('');
}

let lineIndex = 0;
let startTime = 0;
let totalKeystrokes = 0;
let correctKeystrokes = 0;

function currentTarget() {
  return TYPING_LINES[lineIndex];
}

function fingerFor(char) {
  if (!char) return 'Listo';
  return FINGER_MAP[char.toLowerCase()] || 'Teclado';
}

function highlightKey(char) {
  if (!miniKeyboardEl) return;
  const lower = (char || '').toLowerCase();
  const base = STRIP_ACCENT[lower] || lower;
  for (const el of miniKeyboardEl.querySelectorAll('.kb-key')) {
    el.classList.toggle('active', Boolean(base) && el.dataset.key === base);
  }
}

function renderTyping() {
  const target = currentTarget();
  const typed = typingInput.value.slice(0, target.length);
  if (typingInput.value.length > target.length) typingInput.value = typed;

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
  typingLineEl.innerHTML = html;

  const nextChar = target[typed.length];
  typingFingerEl.textContent = typed.length >= target.length ? 'Completado' : fingerFor(nextChar);
  highlightKey(typed.length >= target.length ? '' : nextChar);

  if (typed.length === 0) {
    typingWpmEl.textContent = '0';
    typingAccEl.textContent = '100%';
    typingStatusEl.textContent = '18 clases progresivas, test libre y salas 1v1 por código.';
    return;
  }

  const minutes = Math.max((performance.now() - startTime) / 60000, 1 / 120);
  let matched = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) matched++;
  }
  const wpm = Math.round((matched / 5) / minutes);
  const acc = totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;
  typingWpmEl.textContent = String(Math.min(wpm, 240));
  typingAccEl.textContent = `${acc}%`;

  if (typed.length === target.length) {
    typingStatusEl.textContent = `Línea lista: ${Math.min(wpm, 240)} ppm con ${acc}% de precisión.`;
  } else {
    typingStatusEl.textContent = `En curso · ${typed.length}/${target.length} caracteres`;
  }
}

let prevLen = 0;
typingInput.addEventListener('input', () => {
  const target = currentTarget();
  const val = typingInput.value;
  if (!startTime && val.length > 0) startTime = performance.now();
  if (val.length > prevLen) {
    const idx = val.length - 1;
    if (idx < target.length) {
      totalKeystrokes++;
      if (val[idx] === target[idx]) correctKeystrokes++;
    }
  }
  prevLen = Math.min(val.length, target.length);
  renderTyping();
});

function resetTyping(nextPhrase = false) {
  if (nextPhrase) lineIndex = (lineIndex + 1) % TYPING_LINES.length;
  typingInput.value = '';
  startTime = 0;
  totalKeystrokes = 0;
  correctKeystrokes = 0;
  prevLen = 0;
  renderTyping();
}

$('#typing-reset').addEventListener('click', () => {
  resetTyping(false);
  typingInput.focus();
});
$('#typing-next').addEventListener('click', () => {
  resetTyping(true);
  typingInput.focus();
});
renderTyping();

/* 3. DNS Protector Interactive Evidence Explorer */
const selectA = $('#dns-select-a');
const selectB = $('#dns-select-b');
const signalA = $('#dns-signal-a');
const signalB = $('#dns-signal-b');
const diffGrid = $('#dns-diff-grid');
const matrixCols = $('#dns-matrix-cols');
const matrixBody = $('#dns-matrix-body');

let profAId = 'dns4eu_child';
let profBId = 'cloudflare_family';
let nextSwapSlot = 'b';

const optionsHTML = DNS_PROFILES.map(p => `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`).join('');
selectA.innerHTML = optionsHTML;
selectB.innerHTML = optionsHTML;
selectA.value = profAId;
selectB.value = profBId;

function formatPct(num) {
  return num.toFixed(1).replace('.', ',') + '\u00A0%';
}

function heatStyle(rate) {
  if (rate <= 0) return 'background:#f3f1ee;color:#5f5a54;';
  if (rate < 15) return 'background:#fae2e3;color:#7c1419;';
  if (rate < 55) return 'background:#ec8d91;color:#3d080b;';
  if (rate < 95) return 'background:#cc2930;color:#ffffff;';
  return 'background:#8f141a;color:#ffffff;';
}

matrixCols.innerHTML = '<th>Perfil DNS</th>' + DNS_CATEGORIES.map(c =>
  `<th>${escapeHTML(c.short)}<small>${escapeHTML(c.detail)}</small></th>`
).join('');

function renderDNS() {
  const a = DNS_PROFILES.find(p => p.id === profAId) || DNS_PROFILES[0];
  const b = DNS_PROFILES.find(p => p.id === profBId) || DNS_PROFILES[3];

  signalA.textContent = a.signal;
  signalB.textContent = b.signal;

  diffGrid.innerHTML = DNS_CATEGORIES.map((cat, idx) => `
    <div class="diff-card">
      <div class="diff-cat"><span>${escapeHTML(cat.short)}</span><small>${escapeHTML(cat.detail)}</small></div>
      <div class="diff-bar-row mono">
        <span class="diff-tag">A</span>
        <div class="diff-track"><div class="diff-fill a" style="width:${a.rates[idx]}%"></div></div>
        <span class="diff-val">${formatPct(a.rates[idx])}</span>
      </div>
      <div class="diff-bar-row mono">
        <span class="diff-tag">B</span>
        <div class="diff-track"><div class="diff-fill b" style="width:${b.rates[idx]}%"></div></div>
        <span class="diff-val">${formatPct(b.rates[idx])}</span>
      </div>
    </div>
  `).join('');

  matrixBody.innerHTML = DNS_PROFILES.map(prof => {
    const cls = prof.id === profAId ? 'selected-a' : prof.id === profBId ? 'selected-b' : '';
    const cells = prof.rates.map((r, i) => `
      <td class="dns-cell" style="${heatStyle(r)}">
        <strong>${formatPct(r)}</strong>
        <small>${escapeHTML(prof.counts[i])}</small>
      </td>
    `).join('');
    return `<tr data-profile="${escapeHTML(prof.id)}" class="${cls}" tabindex="0" aria-label="Comparar ${escapeHTML(prof.name)}"><th>${escapeHTML(prof.name)}</th>${cells}</tr>`;
  }).join('');
}

selectA.addEventListener('change', () => { profAId = selectA.value; renderDNS(); });
selectB.addEventListener('change', () => { profBId = selectB.value; renderDNS(); });

function pickRow(id) {
  if (!id || id === profAId || id === profBId) return;
  if (nextSwapSlot === 'b') {
    profBId = id;
    selectB.value = id;
    nextSwapSlot = 'a';
  } else {
    profAId = id;
    selectA.value = id;
    nextSwapSlot = 'b';
  }
  renderDNS();
}

matrixBody.addEventListener('click', event => {
  const row = event.target.closest('tr[data-profile]');
  if (row) pickRow(row.dataset.profile);
});
matrixBody.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    const row = event.target.closest('tr[data-profile]');
    if (row) {
      event.preventDefault();
      pickRow(row.dataset.profile);
    }
  }
});
renderDNS();

/* 4. Samsung Orsay Remote Screen Toggle */
const orsayImg = $('#orsay-image');
const orsaySwitch = $('.remote-switch');

// Warm preload alternate screen view
const preloadOrsay = new Image();
preloadOrsay.src = ORSAY_VIEWS.idioma.src;

orsaySwitch.addEventListener('click', event => {
  const btn = event.target.closest('[data-orsay]');
  if (!btn) return;
  const key = btn.dataset.orsay;
  const view = ORSAY_VIEWS[key];
  if (!view) return;
  orsayImg.src = view.src;
  orsayImg.alt = view.alt;
  for (const item of orsaySwitch.querySelectorAll('[data-orsay]')) {
    item.setAttribute('aria-pressed', String(item.dataset.orsay === key));
  }
});

/* 5. Copy Helpers (Email & Discord with trailing dot preserved) */
function bindCopy(button, source, status, success, fallback) {
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      status.textContent = success;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = fallback;
    }
    timer = setTimeout(() => { status.textContent = ''; }, 3200);
  });
}

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado para copiar');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado para copiar');
