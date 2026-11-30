import { $, escapeHTML } from './dom.js';

function formatPct(num) {
  return num.toFixed(1).replace('.', ',') + '\u00A0%';
}

function heatStyle(rate) {
  if (rate <= 0) return 'background:#f0eeea;color:#57534e;';
  if (rate < 15) return 'background:#fae2e3;color:#7c1419;';
  if (rate < 55) return 'background:#ec8d91;color:#3d080b;';
  if (rate < 95) return 'background:#cc2930;color:#ffffff;';
  return 'background:#8f141a;color:#ffffff;';
}

function verdictFor(rate, catId) {
  if (catId === 'educativo_verif') {
    return rate === 0 ? 'Sin falsos positivos' : 'Bloqueo indeseado';
  }
  if (rate >= 90) return 'Bloqueo alto';
  if (rate >= 25) return 'Bloqueo parcial';
  if (rate > 0) return 'Bloqueo mínimo';
  return 'Sin bloqueo';
}

export function initDnsExplorer({ categories, profiles }) {
  const catTabs = $('#dns-cat-tabs');
  const queryNote = $('#dns-query-note');
  const selectA = $('#dns-select-a');
  const selectB = $('#dns-select-b');
  const cardA = $('#dns-probe-a');
  const cardB = $('#dns-probe-b');
  const diffGrid = $('#dns-diff-grid');
  const matrixCols = $('#dns-matrix-cols');
  const matrixBody = $('#dns-matrix-body');

  if (!selectA || !selectB || !cardA || !cardB) return;

  // Start on Apuestas CL (Subtel) where real policy contrast between providers is unmistakable
  let activeCatIdx = Math.max(0, categories.findIndex(c => c.id === 'apuestas_subtel'));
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

  if (catTabs) {
    catTabs.innerHTML = categories
      .map((cat, idx) => `
        <button type="button" class="dns-cat-btn" data-cat-idx="${idx}" aria-pressed="${idx === activeCatIdx ? 'true' : 'false'}">
          <span>${escapeHTML(cat.short)}</span>
          <small class="mono">${escapeHTML(cat.detail)}</small>
        </button>
      `)
      .join('');
  }

  if (matrixCols) {
    matrixCols.innerHTML = '<th>Perfil DNS</th>' + categories
      .map(c => `<th>${escapeHTML(c.short)}<small>${escapeHTML(c.detail)}</small></th>`)
      .join('');
  }

  function renderProbeCard(el, prof, slot, cat, idx) {
    const rate = prof.rates[idx];
    const count = prof.counts[idx];
    const verdict = verdictFor(rate, cat.id);
    const isEduClean = cat.id === 'educativo_verif' && rate === 0;
    const toneCls = isEduClean ? 'is-clean' : rate >= 50 ? 'is-blocked' : 'is-open';

    el.innerHTML = `
      <div class="probe-rate-row">
        <strong class="probe-pct mono">${formatPct(rate)}</strong>
        <span class="probe-count mono">${escapeHTML(count)} bloqueados</span>
      </div>
      <div class="probe-meter" aria-hidden="true">
        <span class="probe-fill ${slot}" style="width:${rate}%"></span>
      </div>
      <div class="probe-meta">
        <span class="probe-verdict mono ${toneCls}">${escapeHTML(verdict)}</span>
        <span class="probe-policy">${escapeHTML(prof.policy)}</span>
      </div>
      <div class="probe-signal-row">
        <span class="probe-signal-label mono">Señal DNS</span>
        <code class="probe-signal mono">${escapeHTML(prof.signal)}</code>
      </div>
    `;
  }

  function render() {
    const cat = categories[activeCatIdx] || categories[0];
    const a = profiles.find(p => p.id === profAId) || profiles[0];
    const b = profiles.find(p => p.id === profBId) || profiles[3];

    if (catTabs) {
      for (const btn of catTabs.querySelectorAll('.dns-cat-btn')) {
        btn.setAttribute('aria-pressed', Number(btn.dataset.catIdx) === activeCatIdx ? 'true' : 'false');
      }
    }
    if (queryNote) queryNote.textContent = cat.queryNote;

    renderProbeCard(cardA, a, 'a', cat, activeCatIdx);
    renderProbeCard(cardB, b, 'b', cat, activeCatIdx);

    if (diffGrid) {
      diffGrid.innerHTML = categories.map((c, idx) => `
        <div class="diff-card ${idx === activeCatIdx ? 'is-focused' : ''}">
          <div class="diff-cat"><span>${escapeHTML(c.short)}</span><small>${escapeHTML(c.detail)}</small></div>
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
    }

    if (matrixBody) {
      matrixBody.innerHTML = profiles.map(prof => {
        const cls = prof.id === profAId ? 'selected-a' : prof.id === profBId ? 'selected-b' : '';
        const cells = prof.rates.map((r, i) => `
          <td class="dns-cell ${i === activeCatIdx ? 'is-col' : ''}" style="${heatStyle(r)}">
            <strong>${formatPct(r)}</strong>
            <small>${escapeHTML(prof.counts[i])}</small>
          </td>
        `).join('');
        return `<tr data-profile="${escapeHTML(prof.id)}" class="${cls}" tabindex="0" aria-label="Comparar ${escapeHTML(prof.name)}"><th>${escapeHTML(prof.name)}</th>${cells}</tr>`;
      }).join('');
    }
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
  }

  catTabs?.addEventListener('click', event => {
    const btn = event.target.closest('.dns-cat-btn');
    if (!btn) return;
    activeCatIdx = Number(btn.dataset.catIdx);
    render();
  });

  selectA.addEventListener('change', () => { profAId = selectA.value; render(); });
  selectB.addEventListener('change', () => { profBId = selectB.value; render(); });

  matrixBody?.addEventListener('click', event => {
    const row = event.target.closest('tr[data-profile]');
    if (row) pickRow(row.dataset.profile);
  });
  matrixBody?.addEventListener('keydown', event => {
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
