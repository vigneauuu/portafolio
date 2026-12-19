import { DNS_DEFAULTS } from '../data.js?v=330f8310926f';
import { $, escapeHTML } from './dom.js?v=eda65346e763';

function formatPct(num) {
  return num.toFixed(1).replace('.', ',') + '\u00A0%';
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

  const comparisonLabel = $('#dns-comparison-label');
  const list = new Intl.ListFormat('es-CL');
  let activeCatIdx = categories.findIndex(c => c.id === DNS_DEFAULTS.category);

  const optionsHTML = profiles
    .map(p => `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`)
    .join('');
  selectA.innerHTML = optionsHTML;
  selectB.innerHTML = optionsHTML;
  selectA.value = DNS_DEFAULTS.a;
  selectB.value = DNS_DEFAULTS.b;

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
      .map(c => `<th scope="col"><span>${escapeHTML(c.short)}<small>${escapeHTML(c.detail)}</small></span></th>`)
      .join('');
  }

  function renderProbeCard(el, prof, slot, cat, idx) {
    const rate = prof.rates[idx];
    const count = prof.counts[idx];
    const education = cat.group === 'educativo';
    const covered = prof.covers.includes(cat.group);
    const policy = education ? 'Sin falsos positivos'
      : covered ? 'Categoría incluida' : 'Categoría no incluida';
    const tone = education ? 'is-clean' : covered ? 'is-blocked' : 'is-open';
    const topics = prof.covers.map(group => group === 'adultos' ? 'contenido adulto' : group);
    const scope = topics.length ? list.format(topics) : 'Sin filtro parental';

    el.innerHTML = `
      <div class="probe-rate-row">
        <strong class="probe-pct mono">${formatPct(rate)}</strong>
        <span class="probe-count mono">${escapeHTML(count)} bloqueados</span>
      </div>
      <div class="probe-meter" aria-hidden="true">
        <span class="probe-fill ${slot}" style="width:${rate}%"></span>
      </div>
      <div class="probe-meta">
        <span class="probe-verdict mono ${tone}">${policy}</span>
        <span class="probe-policy">${escapeHTML(scope)}</span>
      </div>
      <div class="probe-signal-row">
        <span class="probe-signal-label mono">Índice global</span>
        <code class="probe-signal mono">${prof.trust.toFixed(1).replace('.', ',')} / 100</code>
      </div>
    `;
  }

  function render() {
    const cat = categories[activeCatIdx] || categories[0];
    const a = profiles[selectA.selectedIndex];
    const b = profiles[selectB.selectedIndex];
    for (const option of selectA.options) option.disabled = option.value === b.id;
    for (const option of selectB.options) option.disabled = option.value === a.id;
    comparisonLabel.textContent = `A · ${a.name}  /  B · ${b.name}`;

    if (catTabs) {
      for (const btn of catTabs.querySelectorAll('.dns-cat-btn')) {
        btn.setAttribute('aria-pressed', Number(btn.dataset.catIdx) === activeCatIdx ? 'true' : 'false');
      }
    }
    if (queryNote) queryNote.textContent = cat.queryNote;
    for (const label of comparison.querySelectorAll('.probe-category')) {
      label.textContent = cat.short + ' · ' + cat.detail;
    }

    renderProbeCard(cardA, a, 'a', cat, activeCatIdx);
    renderProbeCard(cardB, b, 'b', cat, activeCatIdx);

    if (diffGrid) {
      diffGrid.innerHTML = categories.map((c, idx) => `
        <div class="diff-card ${idx === activeCatIdx ? 'is-focused' : ''}">
          <div class="diff-cat"><span>${escapeHTML(c.short)}</span><small>${escapeHTML(c.detail)}</small></div>
          <div class="diff-bar-row mono a">
            <span class="diff-tag">A</span>
            <div class="diff-track"><div class="diff-fill" style="width:${a.rates[idx]}%"></div></div>
            <span class="diff-val">${formatPct(a.rates[idx])}</span>
          </div>
          <div class="diff-bar-row mono b">
            <span class="diff-tag">B</span>
            <div class="diff-track"><div class="diff-fill" style="width:${b.rates[idx]}%"></div></div>
            <span class="diff-val">${formatPct(b.rates[idx])}</span>
          </div>
        </div>
      `).join('');
    }

    if (matrixBody) {
      matrixBody.innerHTML = profiles.map(prof => {
        const cls = prof.id === a.id ? 'selected-a' : prof.id === b.id ? 'selected-b' : '';
        const cells = prof.rates.map((r, i) => `
          <td class="dns-cell ${r >= 50 ? 'high' : ''} ${i === activeCatIdx ? 'is-col' : ''}" style="--rate:${r}%">
            <strong>${String(r).replace('.', ',')}<span> %</span></strong>
            <small>${escapeHTML(prof.counts[i])}</small>
          </td>
        `).join('');
        const action = cls === 'selected-a' ? 'Perfil A' : cls ? 'Perfil B' : 'Usar como perfil B';
        return `<tr class="${cls}"><th scope="row"><button type="button" data-profile="${prof.id}" ${cls ? 'disabled' : ''} aria-label="${action} · ${escapeHTML(prof.name)}">${escapeHTML(prof.name)}</button></th>${cells}</tr>`;
      }).join('');
    }
  }

  const comparison = $('#comparar-dns');
  if (location.hash === '#comparar-dns') comparison.open = true;
  // A second click on the same fragment doesn't trigger hashchange.
  $('#indice-dns a').addEventListener('click', () => {
    comparison.open = true;
    if (location.hash === '#comparar-dns') {
      requestAnimationFrame(() => comparison.scrollIntoView({ block: 'start' }));
    }
  });

  catTabs?.addEventListener('click', event => {
    const btn = event.target.closest('.dns-cat-btn');
    if (!btn) return;
    activeCatIdx = Number(btn.dataset.catIdx);
    render();
  });

  selectA.addEventListener('change', render);
  selectB.addEventListener('change', render);
  matrixBody?.addEventListener('click', event => {
    const cell = event.target.closest('td');
    const button = event.target.closest('tr')?.querySelector('button[data-profile]');
    if (!button || (button.disabled && !cell)) return;
    if (cell) activeCatIdx = cell.cellIndex - 1;
    const isA = button.dataset.profile === selectA.value;
    if (!isA) selectB.value = button.dataset.profile;
    render();
    if (!event.detail) (isA ? selectA : selectB).focus({ preventScroll: true });
    selectB.closest('.dns-compare-cards').scrollIntoView({ block: 'center' });
  });

  render();
  comparison.hidden = false;
}
