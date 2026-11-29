import { $, escapeHTML } from './dom.js';

function formatPct(num) {
  return num.toFixed(1).replace('.', ',') + '\u00A0%';
}

function heatStyle(rate) {
  if (rate <= 0) return 'background:rgba(255,255,255,0.04);color:#8e96a6;';
  if (rate < 15) return 'background:rgba(229,72,77,0.14);color:#fca5a5;';
  if (rate < 55) return 'background:rgba(229,72,77,0.34);color:#ffe4e6;';
  if (rate < 95) return 'background:rgba(229,72,77,0.68);color:#ffffff;';
  return 'background:#c92228;color:#ffffff;';
}

export function initDnsExplorer({ categories, profiles }) {
  const selectA = $('#dns-select-a');
  const selectB = $('#dns-select-b');
  const signalA = $('#dns-signal-a');
  const signalB = $('#dns-signal-b');
  const diffGrid = $('#dns-diff-grid');
  const matrixCols = $('#dns-matrix-cols');
  const matrixBody = $('#dns-matrix-body');

  if (!selectA || !selectB || !diffGrid || !matrixCols || !matrixBody) return;

  let profAId = profiles[0]?.id || 'dns4eu_child';
  let profBId = profiles[3]?.id || 'cloudflare_family';
  let nextSwapSlot = 'b';

  const optionsHTML = profiles
    .map(p => `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`)
    .join('');
  selectA.innerHTML = optionsHTML;
  selectB.innerHTML = optionsHTML;
  selectA.value = profAId;
  selectB.value = profBId;

  matrixCols.innerHTML = '<th>Perfil DNS</th>' + categories
    .map(c => `<th>${escapeHTML(c.short)}<small>${escapeHTML(c.detail)}</small></th>`)
    .join('');

  function render() {
    const a = profiles.find(p => p.id === profAId) || profiles[0];
    const b = profiles.find(p => p.id === profBId) || profiles[3];

    if (signalA) signalA.textContent = a.signal;
    if (signalB) signalB.textContent = b.signal;

    diffGrid.innerHTML = categories.map((cat, idx) => `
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

    matrixBody.innerHTML = profiles.map(prof => {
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
    render();
    const compareBar = selectA.closest('.dns-compare-bar');
    if (compareBar) {
      const dialog = compareBar.closest('dialog');
      if (dialog && dialog.open) {
        const dRect = dialog.getBoundingClientRect();
        const bRect = compareBar.getBoundingClientRect();
        if (bRect.top < dRect.top + 88) {
          requestAnimationFrame(() => {
            dialog.scrollBy({ top: bRect.top - (dRect.top + 96), behavior: 'smooth' });
          });
        }
      } else if (window.innerWidth <= 900) {
        const headerH = document.querySelector('.site-header')?.offsetHeight || 88;
        const top = compareBar.getBoundingClientRect().top;
        if (top < headerH) {
          const targetY = Math.max(0, window.scrollY + top - headerH - 8);
          requestAnimationFrame(() => window.scrollTo({ top: targetY, behavior: 'smooth' }));
        }
      }
    }
  }

  selectA.addEventListener('change', () => { profAId = selectA.value; render(); });
  selectB.addEventListener('change', () => { profBId = selectB.value; render(); });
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

  render();
}
