import { $, escapeHTML } from './dom.js';
import { createParticleField } from '../molecules.js';

export function initParticlesUI(forms) {
  const heroCanvas = $('#hero-field');
  const tabsEl = $('#form-tabs');
  const announceEl = $('#field-announce');
  const barEl = $('.screen-bar');
  const prevBtn = $('#field-prev');
  const nextBtn = $('#field-next');

  if (heroCanvas && tabsEl && forms.length) {
    const heroField = createParticleField(heroCanvas, forms[0]);
    let formIndex = 0;

    tabsEl.innerHTML = forms.map((form, i) => `
      <button type="button" class="form-tab" data-index="${i}" aria-pressed="${i === 0}">
        <span class="tab-num">0${i + 1}</span><span>${escapeHTML(form.name)}</span>
      </button>
    `).join('');

    function selectForm(index) {
      formIndex = (index + forms.length) % forms.length;
      const form = forms[formIndex];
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
    prevBtn?.addEventListener('click', () => selectForm(formIndex - 1));
    nextBtn?.addEventListener('click', () => selectForm(formIndex + 1));
    barEl?.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        selectForm(formIndex + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
  }

  const horizonCanvas = $('#horizon-field');
  if (horizonCanvas) {
    createParticleField(horizonCanvas, { shape: 'horizon' });
  }
}
